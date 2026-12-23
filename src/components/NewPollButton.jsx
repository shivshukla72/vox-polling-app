import { useModal } from '../context/ModalContext';

export default function NewPollButton() {
	const { openModal } = useModal();
	return (
		<>
			<button className='vox-btn--new-poll' onClick={openModal}>
				<span className='vox:inline-block'>+</span>
				<span className='vox:inline-block vox:pl-1'>New Poll</span>
			</button>
		</>
	);
}
