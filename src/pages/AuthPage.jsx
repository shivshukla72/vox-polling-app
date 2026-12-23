import { useState, useEffect } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function VoxLogoMark() {
	return (
		<div className='vox:flex vox:items-center vox:gap-2.5'>
			<div
				className='vox:flex vox:h-10 vox:w-10 vox:shrink-0 vox:items-center vox:justify-center vox:rounded-xl vox:bg-(--primary) vox:text-white'
				aria-hidden='true'
			>
				<svg
					width='20'
					height='20'
					viewBox='0 0 24 24'
					fill='none'
					xmlns='http://www.w3.org/2000/svg'
				>
					<path
						d='M11 5L6 9H3C2.44772 9 2 9.44772 2 10V14C2 14.5523 2.44772 15 3 15H6L11 19V5Z'
						fill='currentColor'
					/>
					<path
						d='M15.54 8.46C16.4774 9.39764 17.004 10.6692 17.004 11.995C17.004 13.3208 16.4774 14.5924 15.54 15.53'
						stroke='currentColor'
						strokeWidth='2'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
					<path
						d='M18.36 5.64C20.0472 7.32775 20.9951 9.61662 20.9951 12.003C20.9951 14.3894 20.0472 16.6783 18.36 18.366'
						stroke='currentColor'
						strokeWidth='2'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
			</div>
			<span className='vox:font-(family-name:--heading) vox:text-2xl vox:font-black vox:tracking-tight vox:text-(--text-h)'>
				Vox
			</span>
		</div>
	);
}

export default function AuthPage({ mode = 'login' }) {
	const isRegister = mode === 'register';

	const { isAuthenticated, isAuthLoading, signIn, signUp } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	const rawFrom = location.state?.from;
	const redirectPath =
		typeof rawFrom === 'string' && rawFrom.startsWith('/') ? rawFrom : '/';

	const [fullName, setFullName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState('');
	const [infoMessage, setInfoMessage] = useState('');

	useEffect(() => {
		document.title = isRegister
			? 'Create account · Vox'
			: 'Sign in · Vox';
	}, [isRegister]);

	if (!isAuthLoading && isAuthenticated) {
		return <Navigate to={redirectPath} replace />;
	}

	function handleModeSwitch(targetMode) {
		if (targetMode === mode || isSubmitting) return;

		setErrorMessage('');
		setInfoMessage('');
		setPassword('');

		navigate(targetMode === 'register' ? '/register' : '/login', {
			replace: true,
			state: location.state,
		});
	}

	async function handleSubmit(event) {
		event.preventDefault();
		if (isSubmitting) return;

		setErrorMessage('');
		setInfoMessage('');

		if (isRegister && !fullName.trim()) {
			setErrorMessage('Please enter your name.');
			return;
		}

		setIsSubmitting(true);

		try {
			if (isRegister) {
				const result = await signUp({ email, password, fullName });

				if (result.needsEmailConfirmation) {
					setInfoMessage(
						'Account created! Check your email to confirm your address before signing in.',
					);
					setPassword('');
					return;
				}
			} else {
				await signIn({ email, password });
			}

			navigate(redirectPath, { replace: true });
		} catch (error) {
			setErrorMessage(error.message || 'Authentication failed. Please try again.');
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<main
			id='main-content'
			className='vox:min-h-screen vox:flex vox:flex-col vox:items-center vox:justify-center vox:px-4 vox:py-10'
		>
			<h1 className='vox:sr-only'>
				{isRegister ? 'Create your Vox account' : 'Sign in to Vox'}
			</h1>
			<div className='vox:w-full vox:max-w-[420px] vox:rounded-3xl vox:border vox:border-(--border) vox:bg-white vox:p-7 vox:sm:p-8 vox:shadow-[0_20px_50px_-15px_rgba(45,35,24,0.12)]'>
				<Link to='/' className='vox:inline-block' aria-label='Back to Vox polls'>
					<VoxLogoMark />
				</Link>
				<p className='vox:mt-2 vox:text-xs vox:font-medium vox:text-(--text)'>
					Every voice, one decision.
				</p>

				{/* Mode switcher */}
				<div
					className='vox:mt-6 vox:mb-5 vox:grid vox:grid-cols-2 vox:rounded-xl vox:bg-(--accent-bg-2) vox:p-1'
					role='group'
					aria-label='Authentication mode'
				>
					<button
						type='button'
						aria-pressed={isRegister}
						onClick={() => handleModeSwitch('register')}
						className={`vox:rounded-lg vox:py-2 vox:text-sm vox:transition ${
							isRegister
								? 'vox:bg-white vox:font-bold vox:text-(--text-h) vox:shadow-xs'
								: 'vox:font-semibold vox:text-(--text) hover:vox:text-(--text-h)'
						}`}
					>
						Create account
					</button>
					<button
						type='button'
						aria-pressed={!isRegister}
						onClick={() => handleModeSwitch('login')}
						className={`vox:rounded-lg vox:py-2 vox:text-sm vox:transition ${
							!isRegister
								? 'vox:bg-white vox:font-bold vox:text-(--text-h) vox:shadow-xs'
								: 'vox:font-semibold vox:text-(--text) hover:vox:text-(--text-h)'
						}`}
					>
						Sign in
					</button>
				</div>

				{errorMessage && (
					<div
						id='auth-form-error'
						role='alert'
						className='vox:mb-4 vox:rounded-xl vox:border vox:border-red-200 vox:bg-red-50 vox:px-3.5 vox:py-2.5 vox:text-sm vox:font-semibold vox:text-red-700'
					>
						{errorMessage}
					</div>
				)}

				{infoMessage && (
					<div
						role='status'
						className='vox:mb-4 vox:rounded-xl vox:border vox:border-teal-200 vox:bg-teal-50 vox:px-3.5 vox:py-2.5 vox:text-xs vox:font-semibold vox:text-(--secondary)'
					>
						{infoMessage}
					</div>
				)}

				<form onSubmit={handleSubmit} className='vox:space-y-4'>
					{isRegister && (
						<div>
							<label
								htmlFor='auth-full-name'
								className='vox:mb-1.5 vox:block vox:text-xs vox:font-bold vox:text-(--text-h)'
							>
								Your name
							</label>
							<input
								id='auth-full-name'
								type='text'
								autoComplete='name'
								placeholder='Alex Chen'
								value={fullName}
								onChange={(e) => setFullName(e.target.value)}
								disabled={isSubmitting}
								required
								className='vox:bg-white vox:text-sm vox:text-(--text-h) focus:vox:border-(--text-h)/50'
							/>
						</div>
					)}

					<div>
						<label
							htmlFor='auth-email'
							className='vox:mb-1.5 vox:block vox:text-xs vox:font-bold vox:text-(--text-h)'
						>
							Email
						</label>
						<input
							id='auth-email'
							type='email'
							autoComplete='email'
							placeholder='you@example.com'
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							disabled={isSubmitting}
							required
							className='vox:bg-white vox:text-sm vox:text-(--text-h) focus:vox:border-(--text-h)/50'
						/>
					</div>

					<div>
						<label
							htmlFor='auth-password'
							className='vox:mb-1.5 vox:block vox:text-xs vox:font-bold vox:text-(--text-h)'
						>
							Password
						</label>
						<input
							id='auth-password'
							type='password'
							autoComplete={isRegister ? 'new-password' : 'current-password'}
							placeholder='••••••••'
							minLength={6}
							aria-invalid={Boolean(errorMessage) || undefined}
							aria-describedby={errorMessage ? 'auth-form-error' : undefined}
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							disabled={isSubmitting}
							required
							className='vox:bg-white vox:text-sm vox:text-(--text-h) focus:vox:border-(--text-h)/50'
						/>
					</div>

					<button
						type='submit'
						disabled={isSubmitting || isAuthLoading}
						className='vox:mt-2 vox:w-full vox:rounded-xl vox:bg-(--text-h) vox:px-4 vox:py-3.5 vox:text-sm vox:font-bold vox:text-white vox:transition hover:vox:opacity-95 disabled:vox:cursor-not-allowed disabled:vox:opacity-50'
					>
						{isSubmitting
							? isRegister
								? 'Creating account...'
								: 'Signing in...'
							: isRegister
								? 'Create account'
								: 'Sign in'}
					</button>
				</form>

				<p className='vox:mt-5 vox:text-center vox:text-xs vox:text-(--text)'>
					{isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
					<button
						type='button'
						onClick={() => handleModeSwitch(isRegister ? 'login' : 'register')}
						disabled={isSubmitting}
						className='vox:font-bold vox:text-(--primary) hover:vox:underline'
					>
						{isRegister ? 'Sign in' : 'Create account'}
					</button>
				</p>
			</div>

			<Link
				to='/'
				className='vox:mt-5 vox:text-xs vox:font-semibold vox:text-(--text) hover:vox:text-(--text-h) vox:transition-colors'
			>
				← Back to polls
			</Link>
		</main>
	);
}
