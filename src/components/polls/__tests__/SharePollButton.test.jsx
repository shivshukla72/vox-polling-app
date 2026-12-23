import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SharePollButton from '../SharePollButton';
import { getPollShareUrl } from '../../../utils/sharePoll';
import PollDetails from '../PollDetails';

vi.mock('../../../services/pollAPI', () => ({
	getPoll: vi.fn(),
	getCachedPoll: vi.fn(() => null),
	hasUserVoted: vi.fn(async () => false),
	castVote: vi.fn(),
	subscribeToPollUpdates: vi.fn(() => () => {}),
}));

vi.mock('../../../context/AuthContext', () => ({
	useAuth: () => ({
		user: { id: 'user-1' },
		isAuthenticated: true,
		isAuthLoading: false,
	}),
}));

import { getPoll } from '../../../services/pollAPI';

describe('SharePollButton', () => {
	const originalClipboard = navigator.clipboard;
	const originalExecCommand = document.execCommand;

	beforeEach(() => {
		vi.clearAllMocks();
	});

	afterEach(() => {
		vi.useRealTimers();
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: originalClipboard,
		});
		document.execCommand = originalExecCommand;
	});

	it('builds the shareable URL from window.location.origin', () => {
		expect(getPollShareUrl('abc-123')).toBe(
			`${window.location.origin}/polls/abc-123`,
		);
		expect(getPollShareUrl('')).toBe('');
	});

	it('renders nothing when pollId is omitted', () => {
		const { container } = render(<SharePollButton pollId='' />);
		expect(container).toBeEmptyDOMElement();
	});

	it('copies the poll link using Clipboard API and resets after 2 seconds', async () => {
		vi.useFakeTimers();
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: { writeText },
		});

		render(<SharePollButton pollId='poll-42' label='Share link' />);

		const button = screen.getByRole('button', {
			name: 'Copy shareable poll link',
		});
		expect(button).toHaveTextContent('Share link');

		await act(async () => {
			fireEvent.click(button);
		});

		expect(writeText).toHaveBeenCalledWith(
			`${window.location.origin}/polls/poll-42`,
		);
		expect(button).toHaveTextContent('Copied!');

		act(() => {
			vi.advanceTimersByTime(2000);
		});

		expect(button).toHaveTextContent('Share link');
	});

	it('falls back to execCommand when Clipboard API rejects', async () => {
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: {
				writeText: vi.fn().mockRejectedValue(new Error('Permission denied')),
			},
		});
		document.execCommand = vi.fn().mockReturnValue(true);

		render(<SharePollButton pollId='poll-99' />);
		const button = screen.getByRole('button', {
			name: 'Copy shareable poll link',
		});

		await act(async () => {
			fireEvent.click(button);
		});

		expect(document.execCommand).toHaveBeenCalledWith('copy');
		expect(button).toHaveTextContent('Copied!');
	});

	it('shows error feedback when all copy methods fail', async () => {
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: undefined,
		});
		document.execCommand = vi.fn().mockReturnValue(false);

		render(<SharePollButton pollId='poll-err' />);
		const button = screen.getByRole('button', {
			name: 'Copy shareable poll link',
		});

		await act(async () => {
			fireEvent.click(button);
		});

		expect(button).toHaveTextContent('Copy failed');
	});
});

describe('PollDetails share link button', () => {
	it('renders the Share link button on the voting view for an open poll', async () => {
		getPoll.mockResolvedValue({
			id: 'poll-open-1',
			question: 'Best runtime?',
			description: '',
			status: 'active',
			closedTime: new Date(Date.now() + 86400000).toISOString(),
			lastVotedAt: '',
			options: [
				{ id: 'o1', text: 'Node', votes: 0 },
				{ id: 'o2', text: 'Deno', votes: 0 },
			],
		});

		render(
			<MemoryRouter>
				<PollDetails id='poll-open-1' />
			</MemoryRouter>,
		);

		await waitFor(() => {
			expect(
				screen.getByRole('button', { name: 'Copy shareable poll link' }),
			).toHaveTextContent('Share link');
		});
	});

	it('shows SharePollBar instead of duplicating the top Share link button when poll is closed', async () => {
		getPoll.mockResolvedValue({
			id: 'poll-closed-1',
			question: 'Closed poll?',
			description: '',
			status: 'closed',
			closedTime: new Date(Date.now() - 86400000).toISOString(),
			lastVotedAt: '',
			options: [
				{ id: 'o1', text: 'Yes', votes: 2 },
				{ id: 'o2', text: 'No', votes: 1 },
			],
		});

		render(
			<MemoryRouter>
				<PollDetails id='poll-closed-1' />
			</MemoryRouter>,
		);

		await waitFor(() => {
			expect(screen.getByText('Share poll results:')).toBeInTheDocument();
		});

		const shareButtons = screen.getAllByRole('button', {
			name: 'Copy shareable poll link',
		});
		expect(shareButtons).toHaveLength(1);
		expect(shareButtons[0]).toHaveTextContent('Copy link');
	});
});
