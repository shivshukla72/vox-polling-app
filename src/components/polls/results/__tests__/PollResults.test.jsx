import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import PollResults from '../PollResults';

describe('PollResults', () => {
	it('renders zero-vote empty state when no votes have been cast', () => {
		render(
			<PollResults
				poll={{
					id: 'poll-1',
					options: [
						{ id: 'o1', text: 'React', votes: 0 },
						{ id: 'o2', text: 'Vue', votes: 0 },
					],
				}}
			/>,
		);

		expect(screen.getByText('No votes recorded yet')).toBeInTheDocument();
	});

	it('renders leading option card and breakdown when there is a clear leader', () => {
		render(
			<PollResults
				poll={{
					id: 'poll-2',
					options: [
						{ id: 'o1', text: 'React', votes: 7 },
						{ id: 'o2', text: 'Vue', votes: 3 },
					],
				}}
				isClosed={false}
			/>,
		);

		expect(screen.getByText('In the lead')).toBeInTheDocument();
		expect(screen.getByText(/React pulling ahead/i)).toBeInTheDocument();
		expect(screen.getByText('Vote Breakdown')).toBeInTheDocument();
	});

	it('renders tied badges and tie summary when top options are tied', () => {
		render(
			<PollResults
				poll={{
					id: 'poll-3',
					options: [
						{ id: 'o1', text: 'React', votes: 4 },
						{ id: 'o2', text: 'Vue', votes: 4 },
					],
				}}
			/>,
		);

		expect(screen.queryByText('In the lead')).not.toBeInTheDocument();
		expect(screen.getAllByText('Tied')).toHaveLength(2);
		expect(screen.getByText(/Tied at 4 votes each/i)).toBeInTheDocument();
	});
});
