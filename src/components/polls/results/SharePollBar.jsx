import SharePollButton from '../SharePollButton';
import { getPollShareUrl } from '../../../utils/sharePoll';

/**
 * Displays the shareable poll link with one-click clipboard copy feedback.
 */
export default function SharePollBar({ pollId, isClosed = false }) {
	const shareUrl = getPollShareUrl(pollId);

	return (
		<div className='vox:flex vox:flex-col vox:sm:flex-row vox:sm:items-center vox:justify-between vox:gap-3 vox:rounded-xl vox:bg-(--accent-bg-2) vox:px-5 vox:py-3.5'>
			<p className='vox:text-sm vox:text-(--text) vox:min-w-0'>
				{isClosed
					? 'Share poll results:'
					: 'Anyone with the link can vote:'}{' '}
				<span className='vox:font-bold vox:text-(--text-h) vox:break-all'>
					{shareUrl}
				</span>
			</p>

			<SharePollButton pollId={pollId} />
		</div>
	);
}
