/**
 * Horizontal result row for non-leading options (or all options during a tie).
 */
export default function OptionResultRow({ option, isTiedTop = false }) {
	return (
		<div className='vox:flex vox:flex-col vox:sm:flex-row vox:sm:items-center vox:justify-between vox:gap-3 vox:rounded-xl vox:border vox:border-(--border) vox:bg-white vox:px-5 vox:py-4 vox:shadow-xs'>
			<div className='vox:flex vox:items-center vox:gap-2.5'>
				<span className='vox:text-base vox:font-semibold vox:text-(--text-h)'>
					{option.text}
				</span>
				{isTiedTop && (
					<span className='vox:rounded-full vox:bg-(--tertiary)/25 vox:px-2.5 vox:py-0.5 vox:text-sm vox:font-extrabold vox:uppercase vox:tracking-wide vox:text-(--text-h)'>
						Tied
					</span>
				)}
			</div>

			<div className='vox:flex vox:items-center vox:gap-4 vox:sm:w-1/2 vox:justify-end'>
				<div
					className='vox:h-2.5 vox:flex-1 vox:max-w-44 vox:overflow-hidden vox:rounded-full vox:bg-(--accent-bg-2)'
					role='progressbar'
					aria-valuenow={option.percentage}
					aria-valuemin={0}
					aria-valuemax={100}
					aria-label={`${option.text}: ${option.percentage}%`}
				>
					<div
						className='vox:h-full vox:rounded-full vox:bg-(--secondary) vox:transition-all vox:duration-500'
						style={{ width: `${option.percentage}%` }}
					/>
				</div>

				<div className='vox:min-w-18 vox:text-right vox:tabular-nums'>
					<span className='vox:text-sm vox:font-extrabold vox:text-(--text-h)'>
						{option.percentage}%
					</span>{' '}
					<span className='vox:text-xs vox:font-semibold vox:text-(--text)'>
						{option.votes}v
					</span>
				</div>
			</div>
		</div>
	);
}
