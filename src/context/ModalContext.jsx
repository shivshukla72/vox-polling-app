import {
	createContext,
	useContext,
	useState,
	useRef,
	useCallback,
	useEffect,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const ModalContext = createContext();
const MODAL_ANIMATION_MS = 220;

export function ModalProvider({ children }) {
	const [isOpen, setIsOpen] = useState(false);
	const [isRendered, setIsRendered] = useState(false);
	const [isVisible, setIsVisible] = useState(false);
	const closeTimerRef = useRef(null);
	const frameRef = useRef(null);

	const { isAuthenticated, isAuthLoading } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	const openModal = useCallback(() => {
		if (isAuthLoading) return;

		if (!isAuthenticated) {
			navigate('/login', {
				state: { from: `${location.pathname}${location.search}` },
			});
			return;
		}

		clearTimeout(closeTimerRef.current);
		cancelAnimationFrame(frameRef.current);

		setIsOpen(true);
		setIsRendered(true);

		frameRef.current = requestAnimationFrame(() => {
			frameRef.current = requestAnimationFrame(() => {
				setIsVisible(true);
			});
		});
	}, [
		isAuthLoading,
		isAuthenticated,
		navigate,
		location.pathname,
		location.search,
	]);

	const closeModal = useCallback(() => {
		clearTimeout(closeTimerRef.current);
		cancelAnimationFrame(frameRef.current);

		setIsOpen(false);
		setIsVisible(false);

		closeTimerRef.current = setTimeout(() => {
			setIsRendered(false);
		}, MODAL_ANIMATION_MS);
	}, []);

	useEffect(() => {
		return () => {
			clearTimeout(closeTimerRef.current);
			cancelAnimationFrame(frameRef.current);
		};
	}, []);

	return (
		<ModalContext
			value={{
				isOpen,
				isRendered,
				isVisible,
				openModal,
				closeModal,
			}}
		>
			{children}
		</ModalContext>
	);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useModal() {
	return useContext(ModalContext);
}
