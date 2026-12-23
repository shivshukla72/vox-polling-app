import { calculatePollResults } from '../../../utils/pollResults';
import { formatRelativeTime } from '../../../utils/pollLifecycle';
import LeadingOptionCard from './LeadingOptionCard';
import OptionResultRow from './OptionResultRow';
import VoteBreakdownCard from './VoteBreakdownCard';
import SharePollBar from './SharePollBar';

const AVATAR_COLORS = ['#D1430D', '#0F766E', '#FBBF24', '#8B5CF6'];

/**
 * Full Poll Results & Analytics view rendered after a user has voted.
 */
export default function PollResults({ poll, latestVoteAt = '', isClosed = false }) {
	const { totalVotes, isTie, tiedOptions, leader, leadMargin, options } =
		calculatePollResults(poll);

	const otherOptions = leader ? options.slice(1) : options;
	const lastVoteLabel = formatRelativeTime(latestVoteAt);
	const badgeCount = Math.min(totalVotes, AVATAR_COLORS.length);

	return (
		<section aria-label='Poll results' className='vox:space-y-6'>
			{/* Voter activity summary */}
			<div className='vox:flex vox:flex-wrap vox:items-center vox:gap-3'>
				{badgeCount > 0 && (
					<div className='vox:flex vox:-space-x-2' aria-hidden='true'>
						{Array.from({ length: badgeCount }, (_, idx) => (
							<span
								key={idx}
								className='vox:inline-flex vox:h-7 vox:w-7 vox:items-center vox:justify-center vox:rounded-full vox:border-2 vox:border-(--bg) vox:text-sm vox:font-extrabold vox:text-white'
								style={{ backgroundColor: AVATAR_COLORS[idx] }}
							>
								V
							</span>
						))}
					</div>
				)}

				<p className='vox:text-sm vox:text-(--text)'>
					<span className='vox:font-bold vox:text-(--text-h)'>
						{totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
					</span>{' '}
					cast
					{lastVoteLabel ? ` · last one ${lastVoteLabel}` : ''}
				</p>
			</div>

			{/* Empty state if poll has 0 votes */}
			{totalVotes === 0 ? (
				<div className='vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-8 vox:text-center'>
					<p className='vox:text-base vox:font-bold vox:text-(--text-h) vox:mb-1'>
						No votes recorded yet
					</p>
					<p className='vox:text-sm vox:text-(--text)'>
						Share the link below to start collecting responses.
					</p>
				</div>
			) : (
				<>
					{/* Ranked option cards */}
					<div className='vox:space-y-3'>
						{leader && (
							<LeadingOptionCard
								option={leader}
								totalVotes={totalVotes}
								leadMargin={leadMargin}
							/>
						)}

						{otherOptions.map((option) => (
							<OptionResultRow
								key={option.id}
								option={option}
								isTiedTop={
									isTie &&
									tiedOptions.some((tied) => tied.id === option.id)
								}
							/>
						))}
					</div>

					{/* Summary status line */}
					<p className='vox:text-sm vox:font-semibold vox:text-(--text-h)'>
						{totalVotes} {totalVotes === 1 ? 'vote' : 'votes'} in —{' '}
						{leader ? (
							<span className='vox:text-(--primary) vox:font-bold'>
								{leader.text} {isClosed ? 'finished ahead' : 'pulling ahead'}
							</span>
						) : (
							<span className='vox:text-(--primary) vox:font-bold'>
								Tied at {tiedOptions[0]?.votes ?? 0}{' '}
								{tiedOptions[0]?.votes === 1 ? 'vote' : 'votes'} each
							</span>
						)}
					</p>

					{/* Donut breakdown chart */}
					<VoteBreakdownCard options={options} totalVotes={totalVotes} />
				</>
			)}

			{/* Share bar */}
			<SharePollBar pollId={poll.id} isClosed={isClosed} />
		</section>
	);
}
