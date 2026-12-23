import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PollDetails from '../PollDetails';

const { realtimeListeners } = vi.hoisted(() => ({
	realtimeListeners: [],
}));

vi.mock('../../../services/pollAPI', () => ({
	getPoll: vi.fn(),
	getCachedPoll: vi.fn(() => null),
	hasUserVoted: vi.fn(async () => true),
	castVote: vi.fn(),
	subscribeToPollUpdates: vi.fn((_pollId, callback) => {
		realtimeListeners.push(callback);
		return () => {};
	}),
}));

vi.mock('../../../context/AuthContext', () => ({
	useAuth: () => ({
		user: { id: 'user-1' },
		isAuthenticated: true,
		isAuthLoading: false,
	}),
}));

import { getPoll, subscribeToPollUpdates } from '../../../services/pollAPI';

describe('PollDetails live vote updates', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		realtimeListeners.length = 0;
	});

	it('updates vote counts on the results view when a realtime poll update arrives', async () => {
		const futureClose = new Date(Date.now() + 86400000).toISOString();

		getPoll
			.mockResolvedValueOnce({
				id: 'poll-live-1',
				question: 'Live test poll',
				description: '',
				status: 'active',
				closedTime: futureClose,
				lastVotedAt: '2026-12-14T16:00:00Z',
				options: [
					{ id: 'o1', text: 'React', votes: 1 },
					{ id: 'o2', text: 'Vue', votes: 0 },
				],
			})
			.mockResolvedValueOnce({
				id: 'poll-live-1',
				question: 'Live test poll',
				description: '',
				status: 'active',
				closedTime: futureClose,
				lastVotedAt: '2026-12-14T16:05:00Z',
				options: [
					{ id: 'o1', text: 'React', votes: 1 },
					{ id: 'o2', text: 'Vue', votes: 2 },
				],
			});

		render(
			<MemoryRouter>
				<PollDetails id='poll-live-1' />
			</MemoryRouter>,
		);

		await waitFor(() => {
			expect(screen.getByText('1 vote')).toBeInTheDocument();
			expect(subscribeToPollUpdates).toHaveBeenCalledWith(
				'poll-live-1',
				expect.any(Function),
			);
		});
		expect(realtimeListeners).toHaveLength(1);

		await act(async () => {
			await realtimeListeners[0]({ last_voted_at: '2026-12-14T16:05:00Z' });
		});

		await waitFor(() => {
			expect(screen.getByText('3 votes')).toBeInTheDocument();
			expect(screen.getByText(/Vue pulling ahead/i)).toBeInTheDocument();
		});
	});
});
