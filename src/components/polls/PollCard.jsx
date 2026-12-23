import { Link } from 'react-router-dom';
import {
	isPollClosed,
	formatClosedTimeLabel,
} from '../../utils/pollLifecycle';
import { getTotalVotes } from '../../utils/pollResults';

export default function PollCard({ poll, hasVoted = false }) {
	const closed = isPollClosed(poll);
	const totalVotes = getTotalVotes(poll);
	const optionCount = Array.isArray(poll.options) ? poll.options.length : 0;

	return (
		<Link
			to={`/polls/${poll.id}`}
			className='vox:block vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-5 vox:transition hover:vox:border-(--text)/40 hover:vox:shadow-sm'
		>
			<div className='vox:flex vox:flex-wrap vox:items-center vox:justify-between vox:gap-2 vox:mb-3'>
				<div className='vox:flex vox:flex-wrap vox:items-center vox:gap-2'>
					{closed ? (
						<span className='vox:rounded-full vox:bg-(--accent-bg-2) vox:px-3 vox:py-0.5 vox:text-xs vox:font-bold vox:text-(--text)'>
							Voting closed
						</span>
					) : (
						<span className='vox:inline-flex vox:items-center vox:gap-1.5 vox:rounded-full vox:bg-(--secondary) vox:px-3 vox:py-0.5 vox:text-xs vox:font-bold vox:text-white'>
							<span
								aria-hidden='true'
								className='vox:h-1.5 vox:w-1.5 vox:rounded-full vox:bg-white'
							/>
							Voting open
						</span>
					)}

					{hasVoted && (
						<span className='vox:rounded-full vox:bg-(--accent-bg-1) vox:px-3 vox:py-0.5 vox:text-xs vox:font-bold vox:text-(--primary)'>
							Voted
						</span>
					)}
				</div>

				<span className='vox:text-xs vox:font-semibold vox:text-(--text)'>
					{formatClosedTimeLabel(poll.closedTime, closed)}
				</span>
			</div>

			<h2 className='vox:text-lg vox:sm:text-xl vox:font-extrabold vox:text-(--text-h) vox:mb-1.5'>
				{poll.question}
			</h2>

			{poll.description && (
				<p className='vox:text-sm vox:text-(--text) vox:line-clamp-2 vox:mb-4'>
					{poll.description}
				</p>
			)}

			<div className='vox:flex vox:items-center vox:justify-between vox:gap-3 vox:pt-3 vox:mt-3 vox:border-t vox:border-(--border)'>
				<span className='vox:text-xs vox:font-semibold vox:text-(--text)'>
					{optionCount} {optionCount === 1 ? 'option' : 'options'} ·{' '}
					{totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
				</span>

				<span className='vox:text-xs vox:font-bold vox:text-(--primary)'>
					{hasVoted || closed ? 'View results →' : 'Vote now →'}
				</span>
			</div>
		</Link>
	);
}
