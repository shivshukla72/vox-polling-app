import { useModal } from '../../../context/ModalContext';

export default function PollDetailsStep({
	data,
	onSetFormData,
	setCurrentStep,
	setFirstStepCompleted,
}) {
	const { closeModal } = useModal();

	const addQuestion = (ques) => {
		onSetFormData((prev) => ({
			...prev,
			question: ques,
		}));
	};

	const goNextStep = () => {
		if (!data.question.trim()) return;
		setCurrentStep(2);
		setFirstStepCompleted(true);
	};

	const canProceed = data.question.trim().length > 0;

	return (
		<div className='vox-poll__form-step--1 vox-step-enter vox:pt-6'>
			<h2
				id='create-poll-dialog-title'
				className='vox:text-2xl vox:sm:text-3xl vox:font-black vox:text-(--text-h) vox:mb-1.5'
			>
				What&apos;s the question?
			</h2>
			<p className='vox:text-sm vox:text-(--text) vox:mb-6'>
				Keep it short so your crew knows exactly what they&apos;re deciding.
			</p>

			<div className='vox:mb-7'>
				<label
					htmlFor='poll-question-input'
					className='vox:block vox:text-xs vox:font-bold vox:uppercase vox:tracking-wider vox:text-(--text) vox:mb-2'
				>
					Poll question
				</label>
				<input
					id='poll-question-input'
					type='text'
					autoFocus
					value={data.question}
					onChange={(e) => addQuestion(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === 'Enter') {
							e.preventDefault();
							goNextStep();
						}
					}}
					placeholder='e.g. Where should we hold the Q4 offsite?'
					className='vox:bg-white vox:text-base vox:font-semibold vox:text-(--text-h) focus:vox:border-(--primary) vox:transition-colors'
				/>
			</div>

			<div className='vox:flex vox:flex-col-reverse vox:sm:flex-row vox:gap-3'>
				<button
					type='button'
					onClick={closeModal}
					className='vox:rounded-xl vox:border vox:border-(--border) vox:bg-white vox:px-5 vox:py-3 vox:text-sm vox:font-bold vox:text-(--text-h) hover:vox:bg-(--accent-bg-2) vox:transition'
				>
					Cancel
				</button>
				<button
					type='button'
					onClick={goNextStep}
					disabled={!canProceed}
					className={`vox:flex-1 vox:rounded-xl vox:px-6 vox:py-3 vox:text-sm vox:font-extrabold vox:text-white vox:transition ${
						canProceed
							? 'vox:bg-(--text-h) hover:vox:opacity-90'
							: 'vox:bg-(--text-h)/35 vox:cursor-not-allowed'
					}`}
				>
					Next: Add Options →
				</button>
			</div>
		</div>
	);
}
