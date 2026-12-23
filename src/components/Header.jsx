import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Logo from '../assets/images/vox-logo.png';
import NewPollButton from './NewPollButton';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

function getDisplayName(user) {
	if (!user) return '';
	const fullName = user.user_metadata?.full_name;
	if (typeof fullName === 'string' && fullName.trim()) {
		return fullName.trim();
	}
	return user.email || 'Account';
}

export default function Header() {
	const location = useLocation();
	const [searchParams] = useSearchParams();
	const { user, isAuthenticated, isAuthLoading, signOut } = useAuth();
	const { closeModal } = useModal();
	const [isSigningOut, setIsSigningOut] = useState(false);

	const isHome = location.pathname === '/';
	const statusFilter = searchParams.get('status');
	const isClosedActive = isHome && statusFilter === 'closed';
	const isMyPollsActive = isHome && statusFilter !== 'closed';

	const returnTo = `${location.pathname}${location.search}`;
	const displayName = getDisplayName(user);
	const initial = displayName ? displayName.charAt(0).toUpperCase() : 'U';

	async function handleSignOut() {
		if (isSigningOut) return;
		setIsSigningOut(true);

		try {
			closeModal();
			await signOut();
		} catch (error) {
			console.error('Sign out failed:', error);
		} finally {
			setIsSigningOut(false);
		}
	}

	return (
		<header className='vox:flex vox:flex-wrap vox:items-center vox:justify-between vox:gap-4 vox:py-5 vox:mb-4'>
			<div className='vox:flex vox:items-center vox:gap-4 vox:sm:gap-6'>
				<Link to='/' className='vox-logo__wrap vox:shrink-0' aria-label='Vox home'>
					<img src={Logo} alt='Vox' className='vox:w-24 vox:sm:w-28' />
				</Link>

				<nav className='vox-nav' aria-label='Main navigation'>
					<ul className='vox-nav__list vox:flex vox:items-center vox:gap-2'>
						<li className='vox-nav__list-item'>
							<Link
								to='/'
								className={`vox-nav__list-item-btn vox:inline-block ${isMyPollsActive ? 'active' : 'vox:text-(--text) hover:vox:text-(--text-h)'
									}`}
							>
								Polls
							</Link>
						</li>
						<li className='vox-nav__list-item'>
							<Link
								to='/?status=closed'
								className={`vox-nav__list-item-btn vox:inline-block ${isClosedActive ? 'active' : 'vox:text-(--text) hover:vox:text-(--text-h)'
									}`}
							>
								Closed
							</Link>
						</li>
					</ul>
				</nav>
			</div>

			<div className='vox:flex vox:items-center vox:gap-2.5 vox:sm:gap-3'>
				{isAuthLoading ? (
					<div
						className='vox:h-10 vox:w-36 vox:rounded-full vox:bg-(--accent-bg-2) vox:animate-pulse'
						aria-hidden='true'
					/>
				) : isAuthenticated ? (
					<>
						<div className='vox:hidden vox:md:inline-flex vox:items-center vox:gap-2 vox:rounded-full vox:border vox:border-(--border) vox:bg-white vox:px-3 vox:py-1.5'>
							<span
								className='vox:flex vox:h-6 vox:w-6 vox:items-center vox:justify-center vox:rounded-full vox:bg-(--accent-bg-1) vox:text-xs vox:font-extrabold vox:text-(--primary)'
								aria-hidden='true'
							>
								{initial}
							</span>
							<span className='vox:max-w-[160px] vox:truncate vox:text-xs vox:font-bold vox:text-(--text-h)'>
								{displayName}
							</span>
						</div>

						<NewPollButton />

						<button
							type='button'
							onClick={handleSignOut}
							disabled={isSigningOut}
							className='vox:rounded-full vox:border vox:border-(--border) vox:bg-white vox:px-3.5 vox:py-2 vox:text-xs vox:font-bold vox:text-(--text) hover:vox:border-(--text)/40 hover:vox:text-(--text-h) disabled:vox:opacity-50 vox:transition'
						>
							{isSigningOut ? 'Signing out...' : 'Sign out'}
						</button>
					</>
				) : (
					<>
						<Link
							to='/login'
							state={{ from: returnTo }}
							className='vox:px-3 vox:py-2 vox:text-sm vox:font-bold vox:text-(--text) hover:vox:text-(--text-h) vox:transition-colors'
						>
							Sign in
						</Link>
						<Link
							to='/register'
							state={{ from: returnTo }}
							className='vox-btn--new-poll vox:text-sm'
						>
							Create account
						</Link>
					</>
				)}
			</div>
		</header>
	);
}
