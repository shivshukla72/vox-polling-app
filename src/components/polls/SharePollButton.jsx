import { useState, useEffect, useRef } from 'react';
import { getPollShareUrl, copyTextToClipboard } from '../../utils/sharePoll';

/**
 * Reusable button that copies a poll's shareable link to the clipboard.
 */
export default function SharePollButton({
	pollId,
	variant = 'solid',
	label = 'Copy link',
	className = '',
}) {
	const [copyStatus, setCopyStatus] = useState('idle');
	const resetTimerRef = useRef(null);

	useEffect(() => {
		return () => {
			if (resetTimerRef.current) {
				clearTimeout(resetTimerRef.current);
			}
		};
	}, []);

	if (!pollId) return null;

	const shareUrl = getPollShareUrl(pollId);

	async function handleCopy() {
		if (resetTimerRef.current) {
			clearTimeout(resetTimerRef.current);
		}

		const didCopy = await copyTextToClipboard(shareUrl);
		setCopyStatus(didCopy ? 'copied' : 'error');

		resetTimerRef.current = setTimeout(() => {
			setCopyStatus('idle');
			resetTimerRef.current = null;
		}, 2000);
	}

	const isCopied = copyStatus === 'copied';
	const isError = copyStatus === 'error';

	const variantClasses =
		variant === 'outline'
			? isCopied
				? 'vox:border-(--secondary) vox:bg-teal-50 vox:text-(--secondary) vox:px-3.5 vox:py-2 vox:text-xs vox:sm:text-sm'
				: isError
					? 'vox:border-red-300 vox:bg-red-50 vox:text-red-700 vox:px-3.5 vox:py-2 vox:text-xs vox:sm:text-sm'
					: 'vox:border-(--border) vox:bg-white vox:text-(--text-h) hover:vox:border-(--text)/40 vox:px-3.5 vox:py-2 vox:text-xs vox:sm:text-sm'
			: isError
				? 'vox:bg-red-700 vox:text-white vox:px-4 vox:py-2.5 vox:text-sm hover:vox:opacity-90'
				: 'vox:bg-(--text-h) vox:text-white vox:px-4 vox:py-2.5 vox:text-sm hover:vox:opacity-90';

	const outlineBorderClass =
		variant === 'outline' ? 'vox:border' : '';

	return (
		<button
			type='button'
			onClick={handleCopy}
			aria-live='polite'
			aria-label={
				isCopied
					? 'Poll link copied to clipboard'
					: isError
						? 'Unable to copy poll link'
						: 'Copy shareable poll link'
			}
			className={`vox:inline-flex vox:shrink-0 vox:items-center vox:justify-center vox:gap-2 vox:rounded-xl vox:font-bold vox:transition ${outlineBorderClass} ${variantClasses} ${className}`.trim()}
		>
			{isCopied ? (
				<svg
					xmlns='http://www.w3.org/2000/svg'
					width='15'
					height='15'
					viewBox='0 0 24 24'
					fill='none'
					stroke='currentColor'
					strokeWidth='2.25'
					strokeLinecap='round'
					strokeLinejoin='round'
					aria-hidden='true'
				>
					<polyline points='20 6 9 17 4 12' />
				</svg>
			) : (
				<svg
					xmlns='http://www.w3.org/2000/svg'
					width='15'
					height='15'
					viewBox='0 0 24 24'
					fill='none'
					stroke='currentColor'
					strokeWidth='2'
					strokeLinecap='round'
					strokeLinejoin='round'
					aria-hidden='true'
				>
					<rect x='9' y='9' width='13' height='13' rx='2' ry='2' />
					<path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
				</svg>
			)}
			{isCopied ? 'Copied!' : isError ? 'Copy failed' : label}
		</button>
	);
}
