import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Link, Outlet, useLocation } from 'react-router-dom';
import Header from './components/Header';
import ErrorBoundary from './components/ErrorBoundary';
import { useModal } from './context/ModalContext';
import { useAuth } from './context/AuthContext';

const PollListPage = lazy(() => import('./pages/PollListPage'));
const PollDetailsPage = lazy(() => import('./pages/PollDetailsPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const CreatePollModal = lazy(
	() => import('./components/create-poll/CreatePollModal'),
);

function RouteFallback() {
	return (
		<div
			role='status'
			aria-live='polite'
			className='vox:mx-auto vox:max-w-4xl vox:py-12 vox:text-center'
		>
			<p className='vox:text-sm vox:font-semibold vox:text-(--text)'>
				Loading...
			</p>
		</div>
	);
}

function NotFoundPage() {
	useEffect(() => {
		document.title = 'Page not found · Vox';
	}, []);

	return (
		<div className='vox:mx-auto vox:max-w-xl vox:my-12 vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-8 vox:text-center'>
			<h1 className='vox:text-2xl vox:font-black vox:text-(--text-h) vox:mb-2'>
				Page not found
			</h1>
			<p className='vox:text-sm vox:text-(--text) vox:mb-5'>
				The page you are looking for does not exist.
			</p>
			<Link to='/' className='vox-btn btn--primary'>
				Back to polls
			</Link>
		</div>
	);
}

function MainLayout() {
	const { isRendered } = useModal();
	const { isAuthenticated } = useAuth();
	const location = useLocation();

	return (
		<div className='vox-container vox:min-h-screen'>
			<a href='#main-content' className='vox-skip-link'>
				Skip to main content
			</a>

			<Header />

			<main id='main-content' tabIndex={-1}>
				<ErrorBoundary key={location.pathname}>
					<Suspense fallback={<RouteFallback />}>
						<Outlet />
					</Suspense>
				</ErrorBoundary>
			</main>

			{isRendered && isAuthenticated && (
				<Suspense fallback={null}>
					<CreatePollModal />
				</Suspense>
			)}
		</div>
	);
}

function App() {
	return (
		<ErrorBoundary>
			<Suspense fallback={<RouteFallback />}>
				<Routes>
					<Route path='/login' element={<AuthPage mode='login' />} />
					<Route path='/register' element={<AuthPage mode='register' />} />

					<Route element={<MainLayout />}>
						<Route path='/' element={<PollListPage />} />
						<Route path='/polls/:pollId' element={<PollDetailsPage />} />
						<Route path='*' element={<NotFoundPage />} />
					</Route>
				</Routes>
			</Suspense>
		</ErrorBoundary>
	);
}

export default App;
