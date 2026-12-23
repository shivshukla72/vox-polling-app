import { RESULT_CHART_COLORS } from '../../../utils/pollResults';

const RADIUS = 50;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Displays a segmented SVG donut chart alongside a color-coded option legend.
 */
export default function VoteBreakdownCard({ options, totalVotes }) {
	const nonZeroCount = options.filter((opt) => opt.votes > 0).length;
	const segmentGap = nonZeroCount > 1 ? 3 : 0;

	// Build cumulative arc offsets without mutating options
	const segments = options.reduce((acc, option, index) => {
		const color = RESULT_CHART_COLORS[index % RESULT_CHART_COLORS.length];

		if (totalVotes === 0 || option.votes === 0) {
			acc.push({
				...option,
				color,
				dashLength: 0,
				offset: 0,
			});
			return acc;
		}

		const rawLength = (option.votes / totalVotes) * CIRCUMFERENCE;
		const dashLength = Math.max(0, rawLength - segmentGap);
		const prevConsumed = acc.reduce(
			(sum, item) => sum + item.rawLength,
			0,
		);

		acc.push({
			...option,
			color,
			rawLength,
			dashLength,
			offset: -prevConsumed,
		});
		return acc;
	}, []);

	return (
		<div className='vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-6 vox:shadow-xs'>
			<h2 className='vox:mb-5 vox:text-xs vox:font-bold vox:tracking-widest vox:text-(--text) vox:uppercase'>
				Vote Breakdown
			</h2>

			<div className='vox:flex vox:flex-col vox:sm:flex-row vox:items-center vox:gap-6 vox:sm:gap-10'>
				{/* Donut ring */}
				<div className='vox:relative vox:flex vox:h-32 vox:w-32 vox:shrink-0 vox:items-center vox:justify-center'>
					<svg
						viewBox='0 0 128 128'
						className='vox:h-full vox:w-full vox:-rotate-90'
						role='img'
						focusable='false'
						aria-label={`Vote breakdown across ${options.length} options, ${totalVotes} total votes`}
					>
						<title>
							{`Vote breakdown across ${options.length} options, ${totalVotes} total votes`}
						</title>
						<circle
							cx='64'
							cy='64'
							r={RADIUS}
							fill='none'
							stroke='#F0EAE0'
							strokeWidth='14'
						/>
						{segments.map(
							(segment) =>
								segment.dashLength > 0 && (
									<circle
										key={segment.id}
										cx='64'
										cy='64'
										r={RADIUS}
										fill='none'
										stroke={segment.color}
										strokeWidth='14'
										strokeDasharray={`${segment.dashLength} ${CIRCUMFERENCE}`}
										strokeDashoffset={segment.offset}
									/>
								),
						)}
					</svg>

					<div className='vox:absolute vox:inset-0 vox:flex vox:flex-col vox:items-center vox:justify-center vox:text-center'>
						<span className='vox:text-2xl vox:font-black vox:leading-none vox:text-(--text-h)'>
							{totalVotes}
						</span>
						<span className='vox:mt-1 vox:text-sm vox:font-bold vox:tracking-widest vox:text-(--text) vox:uppercase'>
							{totalVotes === 1 ? 'Vote' : 'Votes'}
						</span>
					</div>
				</div>

				{/* Legend */}
				<ul className='vox:w-full vox:flex-1 vox:space-y-3'>
					{segments.map((segment) => (
						<li
							key={segment.id}
							className='vox:flex vox:items-center vox:justify-between vox:gap-4'
						>
							<div className='vox:flex vox:items-center vox:gap-2.5 vox:min-w-0'>
								<span
									aria-hidden='true'
									className='vox:h-2.5 vox:w-2.5 vox:shrink-0 vox:rounded-full'
									style={{ backgroundColor: segment.color }}
								/>
								<span className='vox:truncate vox:text-sm vox:font-medium vox:text-(--text-h)'>
									{segment.text}
								</span>
							</div>

							<span className='vox:text-sm vox:font-extrabold vox:text-(--text-h) vox:tabular-nums'>
								{segment.percentage}%
							</span>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}
