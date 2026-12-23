import StepIndicator from './steps/StepIndicator';
import PollQuestionStep from './steps/PollQuestionStep';
import PollOptionsStep from './steps/PollOptionsStep';
import PollReviewStep from './steps/PollReviewStep';
import { useState } from 'react';

export default function CreatePollForm() {
	const [currentStep, setCurrentStep] = useState(1);
	const [isFirstStepCompleted, setFirstStepCompleted] = useState(false);
	const [isSecondStepCompleted, setSecondStepCompleted] = useState(false);
	const [isThirdStepCompleted, setThirdStepCompleted] = useState(false);

	function createInitialFormData() {
		const id = crypto.randomUUID();
		return {
			id,
			pollId: id,
			question: '',
			description: '',
			status: 'active',
			options: [
				{
					id: crypto.randomUUID(),
					text: '',
					votes: 0,
				},
				{
					id: crypto.randomUUID(),
					text: '',
					votes: 0,
				},
			],
		};
	}

	const [formData, setFormData] = useState(createInitialFormData);

	return (
		<>
			<StepIndicator
				currentStep={currentStep}
				isFirstStepCompleted={isFirstStepCompleted}
				isSecondStepCompleted={isSecondStepCompleted}
				isThirdStepCompleted={isThirdStepCompleted}
			/>
			<form className='vox-poll__form' onSubmit={(e) => e.preventDefault()}>
				{currentStep === 1 && (
					<PollQuestionStep
						data={formData}
						onSetFormData={setFormData}
						setCurrentStep={setCurrentStep}
						setFirstStepCompleted={setFirstStepCompleted}
					/>
				)}
				{isFirstStepCompleted && currentStep === 2 && (
					<PollOptionsStep
						data={formData}
						onSetFormData={setFormData}
						setCurrentStep={setCurrentStep}
						setFirstStepCompleted={setFirstStepCompleted}
						setSecondStepCompleted={setSecondStepCompleted}
					/>
				)}
				{isFirstStepCompleted && isSecondStepCompleted && currentStep === 3 && (
					<PollReviewStep
						data={formData}
						onSetFormData={setFormData}
						setCurrentStep={setCurrentStep}
						setSecondStepCompleted={setSecondStepCompleted}
						setThirdStepCompleted={setThirdStepCompleted}
					/>
				)}
			</form>
		</>
	);
}
