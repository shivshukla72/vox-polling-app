function StepElement({ text, step, isActive, isStepCompleted }) {
	return (
		<div className='vox-step__grp vox:flex vox:items-center vox:gap-2.5'>
			<span
				aria-current={isActive ? 'step' : undefined}
				className={`vox:inline-flex vox:h-8 vox:w-8 vox:shrink-0 vox:items-center vox:justify-center vox:rounded-full vox:text-xs vox:font-black vox:transition-all ${
					isStepCompleted
						? 'vox:bg-(--secondary) vox:text-white'
						: isActive
							? 'vox:bg-(--primary) vox:text-white vox:ring-4 vox:ring-(--primary)/15'
							: 'vox:bg-(--accent-bg-2) vox:text-(--text)'
				}`}
			>
				{isStepCompleted ? (
					<svg
						width='14'
						height='14'
						viewBox='0 0 24 24'
						fill='none'
						xmlns='http://www.w3.org/2000/svg'
						aria-hidden='true'
					>
						<path
							d='M5 13L9 17L19 7'
							stroke='currentColor'
							strokeWidth='3'
							strokeLinecap='round'
							strokeLinejoin='round'
						/>
					</svg>
				) : (
					step
				)}
			</span>

			<span
				className={`vox:text-xs vox:sm:text-sm vox:font-bold vox:transition-colors ${
					isActive || isStepCompleted ? 'vox:text-(--text-h)' : 'vox:text-(--text)'
				}`}
			>
				{text}
			</span>
		</div>
	);
}

export default function StepIndicator({
	currentStep = 1,
	isFirstStepCompleted,
	isSecondStepCompleted,
	isThirdStepCompleted,
}) {
	return (
		<nav
			aria-label='Poll creation steps'
			className='vox:flex vox:flex-wrap vox:items-center vox:gap-3 vox:sm:gap-5 vox:border-b vox:border-(--border) vox:pb-5'
		>
			<StepElement
				text='Question'
				step={1}
				isActive={currentStep === 1}
				isStepCompleted={isFirstStepCompleted}
			/>

			<span
				aria-hidden='true'
				className='vox:hidden vox:sm:inline-block vox:h-px vox:w-5 vox:bg-(--border)'
			/>

			<StepElement
				text='Options'
				step={2}
				isActive={currentStep === 2}
				isStepCompleted={isSecondStepCompleted}
			/>

			<span
				aria-hidden='true'
				className='vox:hidden vox:sm:inline-block vox:h-px vox:w-5 vox:bg-(--border)'
			/>

			<StepElement
				text='Launch'
				step={3}
				isActive={currentStep === 3}
				isStepCompleted={isThirdStepCompleted}
			/>
		</nav>
	);
}
