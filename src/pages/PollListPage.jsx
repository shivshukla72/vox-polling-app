import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PollCard from '../components/polls/PollCard';
import {
	getPolls,
	getUserVotes,
	getCachedPolls,
	getCachedUserVotes,
	subscribeToPollsListUpdates,
} from '../services/pollAPI';
import { isPollClosed } from '../utils/pollLifecycle';
import { useModal } from '../context/ModalContext';
import { useAuth } from '../context/AuthContext';

const BASE_FILTERS = [
	{ key: 'all', label: 'All polls' },
	{ key: 'open', label: 'Open' },
	{ key: 'closed', label: 'Closed' },
];

const MY_POLLS_FILTER = { key: 'mine', label: 'My polls' };

function PollListSkeleton() {
	return (
		<div
			className='vox:space-y-3 vox:animate-pulse'
			aria-busy='true'
			aria-label='Loading polls'
		>
			{[1, 2, 3].map((item) => (
				<div
					key={item}
					className='vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-5 vox:space-y-3'
				>
					<div className='vox:flex vox:justify-between'>
						<div className='vox:h-5 vox:w-24 vox:rounded-full vox:bg-(--accent-bg-2)' />
						<div className='vox:h-4 vox:w-32 vox:rounded vox:bg-(--accent-bg-2)' />
					</div>
					<div className='vox:h-6 vox:w-3/4 vox:rounded vox:bg-(--accent-bg-2)' />
					<div className='vox:h-4 vox:w-1/2 vox:rounded vox:bg-(--accent-bg-2)' />
				</div>
			))}
		</div>
	);
}

function PollListPage() {
	const [searchParams, setSearchParams] = useSearchParams();
	const { openModal } = useModal();
	const { user, isAuthenticated, isAuthLoading } = useAuth();
	const userId = user?.id ?? null;

	const [polls, setPolls] = useState(() => getCachedPolls() ?? []);
	const [votedPollIds, setVotedPollIds] = useState(() => {
		const cachedVotes = getCachedUserVotes(userId);
		return new Set(cachedVotes ? cachedVotes.map((vote) => vote.pollId) : []);
	});
	const [searchQuery, setSearchQuery] = useState('');
	const [isLoading, setIsLoading] = useState(() => !getCachedPolls());
	const [fetchError, setFetchError] = useState('');
	const [reloadKey, setReloadKey] = useState(0);

	const rawStatus = searchParams.get('status');
	const activeFilter =
		rawStatus === 'open' || rawStatus === 'closed'
			? rawStatus
			: rawStatus === 'mine' && isAuthenticated
				? 'mine'
				: 'all';

	const visibleFilters = isAuthenticated
		? [...BASE_FILTERS, MY_POLLS_FILTER]
		: BASE_FILTERS;

	useEffect(() => {
		const pageTitle =
			activeFilter === 'closed'
				? 'Closed Polls · Vox'
				: activeFilter === 'open'
					? 'Open Polls · Vox'
					: activeFilter === 'mine'
						? 'My Polls · Vox'
						: 'All Polls · Vox';
		document.title = pageTitle;
	}, [activeFilter]);

	const handleRetry = useCallback(() => {
		setReloadKey((prev) => prev + 1);
	}, []);

	useEffect(() => {
		let ignore = false;
		const hasCached = Boolean(getCachedPolls());

		async function loadPolls() {
			if (!hasCached) {
				setIsLoading(true);
			}
			setFetchError('');

			try {
				const pollsData = await getPolls();

				if (ignore) return;

				setPolls(Array.isArray(pollsData) ? pollsData : []);
			} catch (error) {
				if (!ignore && !hasCached) {
					setFetchError(error.message || 'Failed to load polls.');
				}
			} finally {
				if (!ignore) {
					setIsLoading(false);
				}
			}
		}

		loadPolls();

		return () => {
			ignore = true;
		};
	}, [reloadKey]);

	useEffect(() => {
		let ignore = false;
		let refreshTimer = null;

		const unsubscribe = subscribeToPollsListUpdates(() => {
			if (refreshTimer) {
				clearTimeout(refreshTimer);
			}

			// Coalesce rapid updates and wait briefly for poll_options rows on creation
			refreshTimer = setTimeout(async () => {
				try {
					const freshPolls = await getPolls();
					if (!ignore && Array.isArray(freshPolls)) {
						setPolls(freshPolls);
					}
				} catch {
					// Ignore transient realtime refresh errors
				}
			}, 250);
		});

		return () => {
			ignore = true;
			if (refreshTimer) {
				clearTimeout(refreshTimer);
			}
			unsubscribe();
		};
	}, []);

	useEffect(() => {
		if (isAuthLoading || !userId) return;

		let ignore = false;

		async function loadUserVotes() {
			try {
				const userVotesData = await getUserVotes(userId);
				if (ignore) return;

				setVotedPollIds(
					new Set(
						Array.isArray(userVotesData)
							? userVotesData.map((vote) => vote.pollId)
							: [],
					),
				);
			} catch {
				if (!ignore) {
					setVotedPollIds(new Set());
				}
			}
		}

		loadUserVotes();

		return () => {
			ignore = true;
		};
	}, [userId, isAuthLoading, reloadKey]);

	const activeVotedPollIds = userId ? votedPollIds : new Set();

	const trimmedQuery = searchQuery.trim();
	const normalizedQuery = trimmedQuery.toLowerCase();

	const openPollsCount = polls.filter((poll) => !isPollClosed(poll)).length;
	const closedPollsCount = polls.length - openPollsCount;
	const myPollsCount = userId
		? polls.filter((poll) => poll.createdBy === userId).length
		: 0;

	const filteredPolls = polls.filter((poll) => {
		if (activeFilter === 'mine') {
			if (!userId || poll.createdBy !== userId) return false;
		} else {
			const closed = isPollClosed(poll);
			if (activeFilter === 'open' && closed) return false;
			if (activeFilter === 'closed' && !closed) return false;
		}

		if (!normalizedQuery) return true;

		const matchesQuestion = poll.question
			?.toLowerCase()
			.includes(normalizedQuery);
		const matchesDescription = poll.description
			?.toLowerCase()
			.includes(normalizedQuery);
		const matchesOption = Array.isArray(poll.options)
			? poll.options.some((option) =>
					option.text?.toLowerCase().includes(normalizedQuery),
				)
			: false;

		return Boolean(matchesQuestion || matchesDescription || matchesOption);
	});

	function handleFilterChange(filterKey) {
		if (filterKey === 'all') {
			setSearchParams({});
		} else {
			setSearchParams({ status: filterKey });
		}
	}

	function getCountForFilter(key) {
		if (key === 'open') return openPollsCount;
		if (key === 'closed') return closedPollsCount;
		if (key === 'mine') return myPollsCount;
		return polls.length;
	}

	return (
		<div className='vox:mx-auto vox:max-w-4xl vox:pb-16'>
			<div className='vox:flex vox:flex-col vox:md:flex-row vox:md:items-end vox:justify-between vox:gap-4 vox:mb-6'>
				<div>
					<h1 className='vox:text-3xl vox:sm:text-4xl vox:font-black vox:tracking-tight vox:text-(--text-h)'>
						{activeFilter === 'closed'
							? 'Closed Polls'
							: activeFilter === 'open'
								? 'Open Polls'
								: activeFilter === 'mine'
									? 'My Polls'
									: 'All Polls'}
					</h1>
					<p className='vox:mt-1 vox:text-sm vox:text-(--text)'>
						{activeFilter === 'mine'
							? 'Polls you have created, whether open or closed.'
							: 'Vote on active polls or view final results from closed polls.'}
					</p>
				</div>

				{/* Filter pills */}
				<div
					className='vox:inline-flex vox:flex-wrap vox:md:flex-nowrap vox:md:shrink-0 vox:self-start vox:rounded-2xl vox:sm:rounded-full vox:bg-(--accent-bg-2) vox:p-1'
					role='group'
					aria-label='Filter polls by status'
				>
					{visibleFilters.map((filter) => {
						const isActive = activeFilter === filter.key;
						return (
							<button
								key={filter.key}
								type='button'
								aria-pressed={isActive}
								onClick={() => handleFilterChange(filter.key)}
								className={`vox:rounded-full vox:px-3.5 vox:py-1.5 vox:text-sm vox:font-bold vox:transition ${
									isActive
										? 'vox:bg-white vox:text-(--text-h) vox:shadow-xs'
										: 'vox:text-(--text) hover:vox:text-(--text-h)'
								}`}
							>
								{filter.label} ({getCountForFilter(filter.key)})
							</button>
						);
					})}
				</div>
			</div>

			{/* Poll search bar */}
			<div className='vox:mb-5'>
				<label htmlFor='poll-search' className='vox:sr-only'>
					Search polls
				</label>
				<div className='vox:relative'>
					<svg
						xmlns='http://www.w3.org/2000/svg'
						width='18'
						height='18'
						viewBox='0 0 24 24'
						fill='none'
						stroke='currentColor'
						strokeWidth='2.25'
						strokeLinecap='round'
						strokeLinejoin='round'
						aria-hidden='true'
						className='vox:pointer-events-none vox:absolute vox:left-3.5 vox:top-1/2 vox:-translate-y-1/2 vox:text-(--text)'
					>
						<circle cx='11' cy='11' r='8' />
						<path d='m21 21-4.3-4.3' />
					</svg>

					<input
						id='poll-search'
						type='text'
						inputMode='search'
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder='Search polls by question, description, or option...'
						style={{
							paddingLeft: '2.75rem',
							paddingRight: searchQuery ? '4.5rem' : '1rem',
						}}
						className='vox:bg-white vox:text-sm vox:font-medium vox:text-(--text-h) focus:vox:border-(--text-h)/50'
					/>

					{searchQuery && (
						<button
							type='button'
							onClick={() => setSearchQuery('')}
							aria-label='Clear search'
							className='vox:absolute vox:right-2.5 vox:top-1/2 vox:-translate-y-1/2 vox:rounded-lg vox:px-2.5 vox:py-1 vox:text-xs vox:font-bold vox:text-(--text) hover:vox:bg-(--accent-bg-2) hover:vox:text-(--text-h) vox:transition'
						>
							Clear
						</button>
					)}
				</div>

				{!isLoading && !fetchError && trimmedQuery && (
					<p
						className='vox:mt-2 vox:text-xs vox:font-semibold vox:text-(--text)'
						aria-live='polite'
					>
						{filteredPolls.length}{' '}
						{filteredPolls.length === 1 ? 'matching poll' : 'matching polls'}
					</p>
				)}
			</div>

			{isLoading ? (
				<PollListSkeleton />
			) : fetchError ? (
				<div
					role='alert'
					className='vox:rounded-2xl vox:border vox:border-red-200 vox:bg-white vox:p-6 vox:text-center'
				>
					<p className='vox:text-base vox:font-bold vox:text-(--text-h) vox:mb-1'>
						Could not load polls
					</p>
					<p className='vox:text-sm vox:text-(--text) vox:mb-4'>{fetchError}</p>
					<button
						type='button'
						onClick={handleRetry}
						className='vox-btn btn--primary'
					>
						Try again
					</button>
				</div>
			) : filteredPolls.length === 0 ? (
				trimmedQuery ? (
					<div className='vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-10 vox:text-center'>
						<p className='vox:text-lg vox:font-extrabold vox:text-(--text-h) vox:mb-1'>
							No polls match &ldquo;{trimmedQuery}&rdquo;
						</p>
						<p className='vox:text-sm vox:text-(--text) vox:mb-5'>
							Try another keyword or clear your search to see all polls in this view.
						</p>
						<button
							type='button'
							onClick={() => setSearchQuery('')}
							className='vox-btn btn--primary'
						>
							Clear search
						</button>
					</div>
				) : (
					<div className='vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-10 vox:text-center'>
						<p className='vox:text-lg vox:font-extrabold vox:text-(--text-h) vox:mb-1'>
							{activeFilter === 'closed'
								? 'No closed polls yet'
								: activeFilter === 'open'
									? 'No open polls right now'
									: activeFilter === 'mine'
										? "You haven't created any polls yet"
										: 'No polls created yet'}
						</p>
						<p className='vox:text-sm vox:text-(--text) vox:mb-5'>
							{activeFilter === 'closed'
								? 'Polls will appear here once they close or reach their scheduled end time.'
								: activeFilter === 'mine'
									? 'Create your first poll to start gathering votes.'
									: 'Launch a new poll to gather votes from your team.'}
						</p>
						{activeFilter !== 'closed' &&
							(isAuthenticated ? (
								<button
									type='button'
									onClick={openModal}
									className='vox-btn btn--primary'
								>
									+ New Poll
								</button>
							) : (
								<Link
									to='/login'
									state={{ from: '/' }}
									className='vox-btn btn--primary'
								>
									Sign in to create a poll
								</Link>
							))}
					</div>
				)
			) : (
				<ul className='vox:space-y-3'>
					{filteredPolls.map((poll) => (
						<li key={poll.id}>
							<PollCard
								poll={poll}
								hasVoted={activeVotedPollIds.has(poll.id)}
							/>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

export default PollListPage;
