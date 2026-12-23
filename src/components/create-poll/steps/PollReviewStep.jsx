import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPoll } from '../../../services/pollAPI';
import { useModal } from '../../../context/ModalContext';

export default function PollReviewStep({
	data,
	onSetFormData,
	setCurrentStep,
	setSecondStepCompleted,
	setThirdStepCompleted,
}) {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState(null);

	const navigate = useNavigate();
	const { closeModal } = useModal();

	const getDateTimeLocalValue = (date) => {
		const offset = date.getTimezoneOffset();
		const localDate = new Date(date.getTime() - offset * 60 * 1000);

		return localDate.toISOString().slice(0, 16);
	};

	useEffect(() => {
		if (!data.closedTime) {
			const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);

			onSetFormData((prevData) => ({
				...prevData,
				closedTime: getDateTimeLocalValue(tomorrow),
			}));
		}
	}, [data.closedTime, onSetFormData]);

	const now = new Date();
	const minDateTime = getDateTimeLocalValue(now);
	const maxDate = new Date(now);
	maxDate.setDate(maxDate.getDate() + 7);
	const maxDateTime = getDateTimeLocalValue(maxDate);

	const addclosedTime = (closedTime) => {
		onSetFormData((prevData) => ({
			...prevData,
			closedTime,
		}));
	};

	const goBack = () => {
		setCurrentStep(2);
		setSecondStepCompleted(false);
		setThirdStepCompleted(false);
	};

	async function handleSubmit(e) {
		e.preventDefault();
		try {
			setIsSubmitting(true);
			setSubmitError(null);

			const result = await createPoll(data);

			closeModal();
			navigate(`/polls/${result.id}`);
		} catch (error) {
			setSubmitError(error.message || 'Failed to launch poll.');
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<div className='vox-poll__form-step--3 vox-step-enter vox:pt-6'>
			<h2
				id='create-poll-dialog-title'
				className='vox:text-2xl vox:sm:text-3xl vox:font-black vox:text-(--text-h) vox:mb-1.5'
			>
				Settings &amp; launch
			</h2>

			<p className='vox:text-sm vox:text-(--text) vox:mb-6'>
				Review your poll and set when voting closes, then launch it.
			</p>

			{/* Branded VOX preview card */}
			<div className='vox:relative vox:overflow-hidden vox:rounded-2xl vox:bg-(--primary) vox:p-5 vox:text-white vox:shadow-sm vox:mb-5'>
				<span className='vox:inline-block vox:rounded-full vox:bg-(--tertiary) vox:px-3 vox:py-0.5 vox:text-sm vox:font-black vox:tracking-wider vox:uppercase vox:text-(--text-h) vox:mb-3'>
					Poll preview
				</span>

				<h3 className='vox:text-lg vox:sm:text-xl vox:font-extrabold vox:text-white vox:mb-3'>
					{data.question}
				</h3>

				<ul className='vox:flex vox:flex-wrap vox:gap-2'>
					{data.options.map((option) => (
						<li
							key={option.id}
							className='vox:rounded-full vox:bg-black/20 vox:px-3 vox:py-1 vox:text-xs vox:font-semibold vox:text-white'
						>
							{option.text}
						</li>
					))}
				</ul>
			</div>

			{/* Closing time card */}
			<div className='vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-5 vox:mb-6'>
				<label
					htmlFor='poll-closed-time'
					className='vox:block vox:text-xs vox:font-bold vox:uppercase vox:tracking-wider vox:text-(--text) vox:mb-2'
				>
					Voting closes at
				</label>
				<input
					id='poll-closed-time'
					type='datetime-local'
					aria-describedby='poll-closed-time-hint'
					className='vox:block vox:w-full vox:max-w-sm vox:mb-2 vox:bg-(--bg)/60 vox:text-sm vox:font-semibold vox:text-(--text-h) focus:vox:border-(--primary) vox:appearance-auto'
					value={data.closedTime || ''}
					min={minDateTime}
					max={maxDateTime}
					onChange={(e) => addclosedTime(e.target.value)}
				/>
				<p id='poll-closed-time-hint' className='vox:text-xs vox:text-(--text)'>
					Choose a date and time within the next 7 days.
				</p>
			</div>

			{submitError && (
				<p
					role='alert'
					className='vox:mb-4 vox:rounded-xl vox:border vox:border-red-200 vox:bg-red-50 vox:px-4 vox:py-3 vox:text-sm vox:font-semibold vox:text-red-700'
				>
					{submitError}
				</p>
			)}

			<div className='vox:flex vox:flex-col-reverse vox:sm:flex-row vox:gap-3'>
				<button
					type='button'
					onClick={goBack}
					disabled={isSubmitting}
					className='vox:rounded-xl vox:border vox:border-(--border) vox:bg-white vox:px-5 vox:py-3 vox:text-sm vox:font-bold vox:text-(--text-h) hover:vox:bg-(--accent-bg-2) vox:transition disabled:vox:opacity-50'
				>
					← Back
				</button>

				<button
					type='submit'
					onClick={handleSubmit}
					disabled={isSubmitting}
					className='vox:flex-1 vox:rounded-xl vox:bg-(--primary) vox:px-6 vox:py-3 vox:text-sm vox:font-extrabold vox:text-white hover:vox:opacity-95 vox:transition disabled:vox:opacity-60'
				>
					{isSubmitting ? 'Launching...' : 'Launch poll'}
				</button>
			</div>
		</div>
	);
}
