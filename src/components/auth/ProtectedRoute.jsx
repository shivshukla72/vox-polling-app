import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children }) {
	const { isAuthenticated, isAuthLoading } = useAuth();
	const location = useLocation();

	if (isAuthLoading) {
		return (
			<div
				className='vox:mx-auto vox:max-w-md vox:my-12 vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-8 vox:text-center'
				role='status'
				aria-live='polite'
			>
				<p className='vox:text-sm vox:font-semibold vox:text-(--text)'>
					Checking your session...
				</p>
			</div>
		);
	}

	if (!isAuthenticated) {
		return (
			<Navigate
				to='/login'
				replace
				state={{ from: `${location.pathname}${location.search}` }}
			/>
		);
	}

	return children ?? <Outlet />;
}
