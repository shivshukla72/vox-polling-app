/**
 * Hero card displaying the current leading option, percentage, vote margin,
 * and a segmented progress bar matching the VOX results design.
 */
export default function LeadingOptionCard({ option, totalVotes, leadMargin }) {
	const segmentCount = totalVotes > 0 && totalVotes <= 20 ? totalVotes : 20;
	const filledSegments =
		totalVotes > 0 && totalVotes <= 20
			? option.votes
			: Math.round((option.percentage / 100) * segmentCount);

	return (
		<div className='vox:relative vox:overflow-hidden vox:rounded-2xl vox:bg-(--primary) vox:p-6 vox:text-white vox:shadow-sm'>
			{/* Diagonal corner ribbon */}
			<div
				aria-hidden='true'
				className='vox:absolute vox:top-5 vox:-right-12 vox:w-44 vox:rotate-45 vox:bg-(--tertiary) vox:py-1 vox:text-center vox:text-sm vox:font-black vox:tracking-wider vox:text-(--text-h) vox:uppercase vox:shadow-xs'
			>
				In the lead
			</div>

			<h2 className='vox:pr-20 vox:text-xl vox:sm:text-2xl vox:font-extrabold vox:text-white vox:mb-5'>
				{option.text}
			</h2>

			<div className='vox:flex vox:flex-wrap vox:items-end vox:justify-between vox:gap-3 vox:mb-5'>
				<div className='vox:flex vox:items-baseline vox:gap-0.5'>
					<span className='vox:text-5xl vox:sm:text-6xl vox:font-black vox:leading-none vox:tracking-tight'>
						{option.percentage}
					</span>
					<span className='vox:text-2xl vox:font-extrabold'>%</span>
				</div>

				<div className='vox:rounded-full vox:bg-black/25 vox:px-3.5 vox:py-1.5 vox:text-xs vox:sm:text-sm vox:font-semibold vox:text-white/95'>
					{option.votes} of {totalVotes}{' '}
					{totalVotes === 1 ? 'vote' : 'votes'}
					{leadMargin > 0 ? ` · ahead by ${leadMargin}` : ''}
				</div>
			</div>

			{/* Segmented progress bar */}
			<div
				className='vox:flex vox:gap-1.5'
				role='progressbar'
				aria-valuenow={option.percentage}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-label={`${option.text}: ${option.percentage}%`}
			>
				{Array.from({ length: segmentCount }, (_, idx) => (
					<span
						key={idx}
						className={`vox:h-2 vox:flex-1 vox:rounded-full vox:transition-colors ${
							idx < filledSegments ? 'vox:bg-(--tertiary)' : 'vox:bg-white/25'
						}`}
					/>
				))}
			</div>
		</div>
	);
}
