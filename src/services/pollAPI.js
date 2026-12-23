import { supabase } from './supabaseClient';

let pollsListCache = null;
const pollByIdCache = new Map();
const userVotesCache = new Map();

export function getCachedPolls() {
	return pollsListCache;
}

export function getCachedPoll(id) {
	return id ? (pollByIdCache.get(id) ?? null) : null;
}

export function getCachedUserVotes(userId) {
	return userId ? (userVotesCache.get(userId) ?? null) : null;
}

export function clearPollCache() {
	pollsListCache = null;
	pollByIdCache.clear();
	userVotesCache.clear();
}

function syncPollIntoCaches(poll) {
	if (!poll?.id) return;
	pollByIdCache.set(poll.id, poll);

	if (Array.isArray(pollsListCache)) {
		const index = pollsListCache.findIndex((item) => item.id === poll.id);
		if (index >= 0) {
			pollsListCache = pollsListCache.map((item, idx) =>
				idx === index ? poll : item,
			);
		} else {
			pollsListCache = [poll, ...pollsListCache];
		}
	}
}

const POLL_SELECT = `
	id,
	question,
	description,
	status,
	closed_time,
	last_voted_at,
	created_by,
	created_at,
	poll_options (
		id,
		text,
		votes,
		position
	)
`;

function mapPollFromDB(row) {
	if (!row) return null;

	const sortedOptions = [...(row.poll_options ?? [])]
		.sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
		.map((option) => ({
			id: option.id,
			text: option.text,
			votes: option.votes ?? 0,
		}));

	return {
		id: row.id,
		pollId: row.id,
		question: row.question,
		description: row.description ?? '',
		status: row.status,
		closedTime: row.closed_time,
		lastVotedAt: row.last_voted_at ?? '',
		createdBy: row.created_by ?? null,
		createdAt: row.created_at,
		options: sortedOptions,
	};
}

function mapVoteFromDB(row) {
	return {
		id: row.id,
		pollId: row.poll_id,
		optionId: row.option_id,
		userId: row.user_id,
		createdAt: row.created_at,
	};
}

export async function getPolls() {
	const { data, error } = await supabase
		.from('polls')
		.select(POLL_SELECT)
		.order('created_at', { ascending: false });

	if (error) {
		throw new Error(error.message || 'Failed to fetch polls');
	}

	const polls = (data ?? []).map(mapPollFromDB);
	pollsListCache = polls;
	polls.forEach((poll) => {
		pollByIdCache.set(poll.id, poll);
	});

	return polls;
}

export async function getPoll(id) {
	const { data, error } = await supabase
		.from('polls')
		.select(POLL_SELECT)
		.eq('id', id)
		.maybeSingle();

	if (error) {
		// Treat malformed UUID route params as "not found"
		if (error.code === '22P02') {
			return null;
		}
		throw new Error(error.message || 'Failed to fetch poll');
	}

	const poll = mapPollFromDB(data);
	if (poll) {
		syncPollIntoCaches(poll);
	} else if (id) {
		pollByIdCache.delete(id);
	}

	return poll;
}

export async function createPoll(pollData) {
	const {
		data: { user },
		error: authError,
	} = await supabase.auth.getUser();

	if (authError || !user) {
		throw new Error('You must be signed in to create a poll.');
	}

	const closedTimeIso = new Date(pollData.closedTime).toISOString();

	const { data: insertedPoll, error: pollError } = await supabase
		.from('polls')
		.insert({
			id: pollData.id,
			question: pollData.question.trim(),
			description: (pollData.description ?? '').trim(),
			status: pollData.status || 'active',
			closed_time: closedTimeIso,
			created_by: user.id,
		})
		.select('id')
		.single();

	if (pollError) {
		throw new Error(pollError.message || 'Failed to create poll');
	}

	const optionsToInsert = (pollData.options ?? []).map((option, index) => ({
		id: option.id,
		poll_id: insertedPoll.id,
		text: option.text.trim(),
		votes: 0,
		position: index,
	}));

	const { error: optionsError } = await supabase
		.from('poll_options')
		.insert(optionsToInsert);

	if (optionsError) {
		// Clean up parent poll if inserting options fails
		await supabase.from('polls').delete().eq('id', insertedPoll.id);
		throw new Error(optionsError.message || 'Failed to create poll options');
	}

	return getPoll(insertedPoll.id);
}

export async function hasUserVoted(pollId, userId) {
	if (!userId) return false;

	const { data, error } = await supabase
		.from('votes')
		.select('id')
		.eq('poll_id', pollId)
		.eq('user_id', userId)
		.maybeSingle();

	if (error) {
		if (error.code === '22P02') {
			return false;
		}
		throw new Error(error.message || 'Failed to check voting status');
	}

	return Boolean(data);
}

export async function getPollVotes(pollId) {
	const { data, error } = await supabase
		.from('votes')
		.select('id, poll_id, option_id, user_id, created_at')
		.eq('poll_id', pollId);

	if (error) {
		throw new Error(error.message || 'Failed to fetch poll votes');
	}

	return (data ?? []).map(mapVoteFromDB);
}

export async function getUserVotes(userId) {
	if (!userId) return [];

	const { data, error } = await supabase
		.from('votes')
		.select('id, poll_id, option_id, user_id, created_at')
		.eq('user_id', userId);

	if (error) {
		throw new Error(error.message || 'Failed to fetch user votes');
	}

	const votes = (data ?? []).map(mapVoteFromDB);
	userVotesCache.set(userId, votes);
	return votes;
}

export async function castVote(voteData) {
	const { data: vote, error } = await supabase.rpc('cast_vote', {
		p_poll_id: voteData.pollId,
		p_option_id: voteData.optionId,
	});

	if (error) {
		throw new Error(error.message || 'Failed to submit vote');
	}

	const updatedPoll = await getPoll(voteData.pollId);

	if (voteData.userId && userVotesCache.has(voteData.userId)) {
		const existing = userVotesCache.get(voteData.userId);
		const alreadyTracked = existing.some(
			(item) => item.pollId === voteData.pollId,
		);
		if (!alreadyTracked) {
			userVotesCache.set(voteData.userId, [
				...existing,
				{
					id: vote?.id ?? voteData.id,
					pollId: voteData.pollId,
					optionId: voteData.optionId,
					userId: voteData.userId,
					createdAt: vote?.created_at ?? voteData.createdAt,
				},
			]);
		}
	}

	return {
		vote,
		poll: updatedPoll,
	};
}

/**
 * Subscribes to live updates for a given poll using Supabase Realtime.
 * Listens to `public.polls` updates (e.g. `last_voted_at`, `status`) so
 * voter privacy on `public.votes` remains intact under RLS.
 * Returns a cleanup function to unsubscribe when the component unmounts.
 */
export function subscribeToPollUpdates(pollId, onPollUpdated) {
	if (!pollId || typeof onPollUpdated !== 'function') {
		return () => {};
	}

	const channel = supabase
		.channel(`poll-updates:${pollId}`)
		.on(
			'postgres_changes',
			{
				event: 'UPDATE',
				schema: 'public',
				table: 'polls',
				filter: `id=eq.${pollId}`,
			},
			(payload) => {
				onPollUpdated(payload.new);
			},
		)
		.subscribe();

	return () => {
		supabase.removeChannel(channel);
	};
}

/**
 * Subscribes to live poll list changes (new polls, vote activity, status updates)
 * using Supabase Realtime. Returns a cleanup function to unsubscribe.
 */
export function subscribeToPollsListUpdates(onPollsChanged) {
	if (typeof onPollsChanged !== 'function') {
		return () => {};
	}

	const channel = supabase
		.channel('polls-list-updates')
		.on(
			'postgres_changes',
			{
				event: '*',
				schema: 'public',
				table: 'polls',
			},
			(payload) => {
				onPollsChanged(payload);
			},
		)
		.subscribe();

	return () => {
		supabase.removeChannel(channel);
	};
}
