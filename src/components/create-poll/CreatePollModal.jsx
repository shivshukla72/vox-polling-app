import { useEffect, useRef } from 'react';
import CreatePollForm from './CreatePollForm';
import { useModal } from '../../context/ModalContext';

const FOCUSABLE_SELECTOR =
	'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function CreatePollModal() {
	const { isVisible, closeModal } = useModal();
	const dialogRef = useRef(null);

	useEffect(() => {
		const previousFocusedElement = document.activeElement;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const dialogNode = dialogRef.current;
		if (dialogNode && !dialogNode.contains(document.activeElement)) {
			const firstFocusable = dialogNode.querySelector(FOCUSABLE_SELECTOR);
			if (firstFocusable instanceof HTMLElement) {
				firstFocusable.focus();
			} else {
				dialogNode.focus();
			}
		}

		function handleKeyDown(event) {
			if (event.key === 'Escape') {
				closeModal();
				return;
			}

			if (event.key !== 'Tab' || !dialogRef.current) return;

			const focusables = Array.from(
				dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR),
			).filter(
				(el) => el instanceof HTMLElement && el.offsetParent !== null,
			);

			if (focusables.length === 0) {
				event.preventDefault();
				dialogRef.current.focus();
				return;
			}

			const first = focusables[0];
			const last = focusables[focusables.length - 1];

			if (event.shiftKey) {
				if (
					document.activeElement === first ||
					!dialogRef.current.contains(document.activeElement)
				) {
					event.preventDefault();
					last.focus();
				}
			} else if (
				document.activeElement === last ||
				!dialogRef.current.contains(document.activeElement)
			) {
				event.preventDefault();
				first.focus();
			}
		}

		window.addEventListener('keydown', handleKeyDown);

		return () => {
			document.body.style.overflow = previousOverflow;
			window.removeEventListener('keydown', handleKeyDown);
			if (
				previousFocusedElement instanceof HTMLElement &&
				previousFocusedElement.isConnected
			) {
				previousFocusedElement.focus();
			}
		};
	}, [closeModal]);

	return (
		<div
			role='dialog'
			aria-modal='true'
			aria-labelledby='create-poll-dialog-title'
			onClick={(e) => {
				if (e.target === e.currentTarget) {
					closeModal();
				}
			}}
			className={`vox:fixed vox:inset-0 vox:z-50 vox:flex vox:items-start vox:justify-center vox:overflow-y-auto vox:px-4 vox:py-8 vox:sm:py-14 vox:bg-[#2d2318]/50 vox:backdrop-blur-[3px] vox:transition-opacity vox:duration-200 vox:ease-out ${
				isVisible ? 'vox:opacity-100' : 'vox:opacity-0'
			}`}
		>
			<div
				ref={dialogRef}
				tabIndex={-1}
				className={`vox:relative vox:w-full vox:max-w-xl vox:overflow-hidden vox:rounded-3xl vox:border vox:border-(--border) vox:bg-(--bg) vox:shadow-2xl vox:transition-all vox:duration-200 vox:ease-out ${
					isVisible
						? 'vox:opacity-100 vox:translate-y-0 vox:scale-100'
						: 'vox:opacity-0 vox:translate-y-4 vox:scale-95'
				}`}
			>
				<div className='vox:p-6 vox:sm:p-8'>
					{/* Top modal header */}
					<div className='vox:flex vox:items-center vox:justify-between vox:gap-3 vox:mb-6'>
						<span className='vox:inline-flex vox:items-center vox:gap-2 vox:rounded-full vox:bg-(--primary) vox:px-3.5 vox:py-1 vox:text-xs vox:font-extrabold vox:tracking-wide vox:uppercase vox:text-white vox:shadow-xs'>
							<span
								aria-hidden='true'
								className='vox:h-1.5 vox:w-1.5 vox:rounded-full vox:bg-(--tertiary)'
							/>
							New Poll
						</span>

						<button
							type='button'
							aria-label='Close modal'
							onClick={closeModal}
							className='vox:inline-flex vox:h-9 vox:w-9 vox:items-center vox:justify-center vox:rounded-full vox:border vox:border-(--border) vox:bg-white vox:text-(--text) hover:vox:border-(--text)/40 hover:vox:text-(--text-h) vox:transition'
						>
							<svg
								width='16'
								height='16'
								viewBox='0 0 24 24'
								fill='none'
								xmlns='http://www.w3.org/2000/svg'
								aria-hidden='true'
							>
								<path
									d='M18 6L6 18M6 6L18 18'
									stroke='currentColor'
									strokeWidth='2.25'
									strokeLinecap='round'
									strokeLinejoin='round'
								/>
							</svg>
						</button>
					</div>

					<CreatePollForm />
				</div>
			</div>
		</div>
	);
}
