function OptionItem({ optionNumber, option, onChange, onDelete }) {
	return (
		<div className='vox:flex vox:items-center vox:gap-3'>
			<span className='vox:inline-flex vox:h-8 vox:w-8 vox:shrink-0 vox:items-center vox:justify-center vox:rounded-full vox:bg-(--accent-bg-2) vox:text-xs vox:font-black vox:text-(--text-h)'>
				{optionNumber}
			</span>

			<div className='vox:flex-1'>
				<input
					type='text'
					value={option.text}
					onChange={(e) => onChange(option.id, e.target.value)}
					placeholder={`Option ${optionNumber}`}
					aria-label={`Option ${optionNumber}`}
					className='vox:bg-white vox:text-sm vox:font-semibold vox:text-(--text-h) focus:vox:border-(--primary) vox:transition-colors'
				/>
			</div>

			{optionNumber > 2 && (
				<button
					type='button'
					onClick={() => onDelete(option.id)}
					aria-label={`Remove option ${optionNumber}`}
					className='vox:inline-flex vox:h-9 vox:w-9 vox:shrink-0 vox:items-center vox:justify-center vox:rounded-full vox:border vox:border-(--border) vox:bg-white vox:text-(--text) hover:vox:border-red-200 hover:vox:bg-red-50 hover:vox:text-red-600 vox:transition'
				>
					<svg
						width='15'
						height='15'
						viewBox='0 0 24 24'
						fill='none'
						xmlns='http://www.w3.org/2000/svg'
						aria-hidden='true'
					>
						<path
							d='M18 6L6 18M6 6L18 18'
							stroke='currentColor'
							strokeWidth='2'
							strokeLinecap='round'
							strokeLinejoin='round'
						/>
					</svg>
				</button>
			)}
		</div>
	);
}

export default function PollOptionsStep({
	data,
	onSetFormData,
	setCurrentStep,
	setFirstStepCompleted,
	setSecondStepCompleted,
}) {
	const nextButtonEnabled =
		data.options.length >= 2 &&
		data.options.every((option) => option.text.trim().length > 0);

	const handleOptionChange = (optionId, value) => {
		onSetFormData((prevData) => ({
			...prevData,
			options: prevData.options.map((option) =>
				option.id === optionId ? { ...option, text: value } : option,
			),
		}));
	};

	const handleInsert = () => {
		onSetFormData((prevData) => ({
			...prevData,
			options: [
				...prevData.options,
				{
					id: crypto.randomUUID(),
					text: '',
					votes: 0,
				},
			],
		}));
	};

	const handleDelete = (optionId) => {
		onSetFormData((prevData) => ({
			...prevData,
			options: prevData.options.filter((option) => option.id !== optionId),
		}));
	};

	const goNextStep = () => {
		if (!nextButtonEnabled) return;
		setCurrentStep(3);
		setSecondStepCompleted(true);
	};

	const goBack = () => {
		setCurrentStep(1);
		setFirstStepCompleted(false);
		setSecondStepCompleted(false);
	};

	return (
		<div className='vox-poll__form-step--2 vox-step-enter vox:pt-6'>
			<h2
				id='create-poll-dialog-title'
				className='vox:text-2xl vox:sm:text-3xl vox:font-black vox:text-(--text-h) vox:mb-1.5'
			>
				What are the choices?
			</h2>
			<p className='vox:text-sm vox:text-(--text) vox:mb-6'>
				Add at least 2 options for your crew to choose from.
			</p>

			<div className='vox:space-y-3 vox:mb-4 vox:max-h-64 vox:overflow-y-auto vox:pr-1'>
				{data.options.map((option, index) => (
					<OptionItem
						key={option.id}
						option={option}
						optionNumber={index + 1}
						onChange={handleOptionChange}
						onDelete={handleDelete}
					/>
				))}
			</div>

			<button
				type='button'
				onClick={handleInsert}
				className='vox:mb-6 vox:flex vox:w-full vox:items-center vox:justify-center vox:gap-2 vox:rounded-xl vox:border-2 vox:border-dashed vox:border-(--border) vox:bg-white/60 vox:px-4 vox:py-3 vox:text-sm vox:font-bold vox:text-(--text-h) hover:vox:border-(--primary)/50 hover:vox:bg-(--accent-bg-1)/60 vox:transition'
			>
				<span aria-hidden='true' className='vox:text-base vox:leading-none'>
					+
				</span>
				Add another option
			</button>

			<div className='vox:flex vox:flex-col-reverse vox:sm:flex-row vox:gap-3'>
				<button
					type='button'
					onClick={goBack}
					className='vox:rounded-xl vox:border vox:border-(--border) vox:bg-white vox:px-5 vox:py-3 vox:text-sm vox:font-bold vox:text-(--text-h) hover:vox:bg-(--accent-bg-2) vox:transition'
				>
					← Back
				</button>
				<button
					type='button'
					onClick={goNextStep}
					disabled={!nextButtonEnabled}
					className={`vox:flex-1 vox:rounded-xl vox:px-6 vox:py-3 vox:text-sm vox:font-extrabold vox:text-white vox:transition ${
						nextButtonEnabled
							? 'vox:bg-(--text-h) hover:vox:opacity-90'
							: 'vox:bg-(--text-h)/35 vox:cursor-not-allowed'
					}`}
				>
					Next: Settings →
				</button>
			</div>
		</div>
	);
}
