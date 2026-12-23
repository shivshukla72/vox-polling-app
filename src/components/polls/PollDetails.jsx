import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
	getPoll,
	getCachedPoll,
	hasUserVoted,
	castVote,
	subscribeToPollUpdates,
} from '../../services/pollAPI';
import { useAuth } from '../../context/AuthContext';
import {
	isPollClosed,
	formatClosedTimeLabel,
} from '../../utils/pollLifecycle';
import PollResults from './results/PollResults';
import SharePollButton from './SharePollButton';

function PollDetailsSkeleton() {
	return (
		<div
			className='vox:mx-auto vox:max-w-2xl vox:space-y-5 vox:py-6 vox:animate-pulse'
			aria-busy='true'
			aria-label='Loading poll'
		>
			<div className='vox:h-4 vox:w-24 vox:rounded vox:bg-(--accent-bg-2)' />
			<div className='vox:flex vox:gap-3'>
				<div className='vox:h-7 vox:w-28 vox:rounded-full vox:bg-(--accent-bg-2)' />
				<div className='vox:h-7 vox:w-44 vox:rounded-full vox:bg-(--accent-bg-2)' />
			</div>
			<div className='vox:h-12 vox:w-4/5 vox:rounded-xl vox:bg-(--accent-bg-2)' />
			<div className='vox:space-y-3 vox:pt-4'>
				<div className='vox:h-16 vox:rounded-xl vox:bg-white' />
				<div className='vox:h-16 vox:rounded-xl vox:bg-white' />
				<div className='vox:h-16 vox:rounded-xl vox:bg-white' />
			</div>
		</div>
	);
}

function PollDetails({ id }) {
	const [poll, setPoll] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [reloadKey, setReloadKey] = useState(0);

	const location = useLocation();
	const { user, isAuthenticated, isAuthLoading } = useAuth();
	const userId = user?.id ?? null;
	const returnTo = `${location.pathname}${location.search}`;

	const [selectedOption, setSelectedOption] = useState('');
	const [hasVoted, setHasVoted] = useState(false);
	const [latestVoteAt, setLatestVoteAt] = useState('');

	const [isCheckingVote, setIsCheckingVote] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);

	// Error states
	const [fetchError, setFetchError] = useState('');
	const [voteCheckError, setVoteCheckError] = useState('');
	const [voteError, setVoteError] = useState('');

	const handleRetry = useCallback(() => {
		setReloadKey((prev) => prev + 1);
	}, []);

	useEffect(() => {
		let ignore = false;
		const cachedPoll = reloadKey === 0 ? getCachedPoll(id) : null;

		async function fetchPoll() {
			if (cachedPoll) {
				setPoll(cachedPoll);
				setLatestVoteAt(cachedPoll.lastVotedAt || '');
				setIsLoading(false);
			} else {
				setIsLoading(true);
				setPoll(null);
				setLatestVoteAt('');
			}

			setHasVoted(false);
			setSelectedOption('');
			setFetchError('');
			setVoteCheckError('');
			setVoteError('');

			try {
				const data = await getPoll(id);
				if (!ignore) {
					setPoll(data);
					setLatestVoteAt(data?.lastVotedAt || '');
				}
			} catch (error) {
				if (!ignore && !cachedPoll) {
					setFetchError(`Failed to load poll: ${error.message}`);
				}
			} finally {
				if (!ignore) {
					setIsLoading(false);
				}
			}
		}

		fetchPoll();

		return () => {
			ignore = true;
		};
	}, [id, reloadKey]);

	const pollId = poll?.id ?? null;
	const closed = isPollClosed(poll);

	useEffect(() => {
		if (!pollId) return;

		let ignore = false;

		async function checkVoteStatus() {
			if (isAuthLoading && !closed) {
				setIsCheckingVote(true);
				return;
			}

			setVoteCheckError('');

			if (!userId) {
				setHasVoted(false);
				setSelectedOption('');
				setIsCheckingVote(false);
				return;
			}

			setIsCheckingVote(true);

			try {
				const alreadyVoted = await hasUserVoted(id, userId);
				if (ignore) return;

				setHasVoted(alreadyVoted);
			} catch (error) {
				if (!ignore && !closed) {
					setVoteCheckError(
						`Unable to verify your voting status: ${error.message}`,
					);
				}
			} finally {
				if (!ignore) {
					setIsCheckingVote(false);
				}
			}
		}

		checkVoteStatus();

		return () => {
			ignore = true;
		};
	}, [id, pollId, closed, userId, isAuthLoading, reloadKey]);

	useEffect(() => {
		if (!pollId || closed || !hasVoted) return undefined;

		let ignore = false;
		const unsubscribe = subscribeToPollUpdates(pollId, async (updatedPoll) => {
			try {
				const freshPoll = await getPoll(pollId);
				if (!ignore && freshPoll) {
					setPoll(freshPoll);
					setLatestVoteAt(
						updatedPoll?.last_voted_at ||
							freshPoll.lastVotedAt ||
							new Date().toISOString(),
					);
				}
			} catch {
				// Ignore transient realtime refresh errors
			}
		});

		return () => {
			ignore = true;
			unsubscribe();
		};
	}, [pollId, closed, hasVoted]);

	useEffect(() => {
		if (poll?.question) {
			document.title = `${poll.question} · Vox`;
		} else if (fetchError) {
			document.title = 'Unable to load poll · Vox';
		} else {
			document.title = 'Poll · Vox';
		}
	}, [poll?.question, fetchError]);

	async function handleVoteSubmit(e) {
		e.preventDefault();

		if (
			!isAuthenticated ||
			!userId ||
			!selectedOption ||
			!poll ||
			hasVoted ||
			isSubmitting ||
			isCheckingVote ||
			voteCheckError ||
			closed
		) {
			return;
		}

		setIsSubmitting(true);
		setVoteError('');

		const voteData = {
			id: crypto.randomUUID(),
			pollId: poll.id,
			optionId: selectedOption,
			userId,
			createdAt: new Date().toISOString(),
		};

		try {
			const result = await castVote(voteData);

			// Keep the loader visible briefly for a smoother experience
			await new Promise((resolve) => setTimeout(resolve, 700));

			setPoll(result.poll);
			setHasVoted(true);
			setLatestVoteAt(result.vote?.createdAt || voteData.createdAt);
			setSelectedOption('');
		} catch (error) {
			setVoteError(error.message || 'Failed to submit vote.');
		} finally {
			setIsSubmitting(false);
		}
	}

	if (isLoading) {
		return <PollDetailsSkeleton />;
	}

	if (fetchError) {
		return (
			<div
				role='alert'
				className='vox:mx-auto vox:max-w-2xl vox:rounded-2xl vox:border vox:border-red-200 vox:bg-white vox:p-6 vox:text-center vox:my-6'
			>
				<p className='vox:text-base vox:font-bold vox:text-(--text-h) vox:mb-2'>
					Unable to load poll
				</p>
				<p className='vox:text-sm vox:text-(--text) vox:mb-5'>{fetchError}</p>
				<div className='vox:flex vox:justify-center vox:gap-3'>
					<Link to='/' className='vox-btn'>
						All polls
					</Link>
					<button
						type='button'
						onClick={handleRetry}
						className='vox-btn btn--primary'
					>
						Try again
					</button>
				</div>
			</div>
		);
	}

	if (!poll) {
		return (
			<div className='vox:mx-auto vox:max-w-2xl vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-8 vox:text-center vox:my-6'>
				<p className='vox:text-lg vox:font-bold vox:text-(--text-h) vox:mb-2'>
					Poll not found
				</p>
				<Link to='/' className='vox-btn btn--primary vox:mt-2'>
					Back to all polls
				</Link>
			</div>
		);
	}

	const isVotingView =
		!closed && !isCheckingVote && !voteCheckError && !hasVoted;

	return (
		<div className='vox:mx-auto vox:max-w-2xl vox:pb-16 vox:pt-2'>
			<div className='vox:flex vox:items-center vox:justify-between vox:gap-3 vox:mb-6'>
				<Link
					to='/'
					className='vox:inline-flex vox:items-center vox:gap-2 vox:text-sm vox:font-bold vox:text-(--text) hover:vox:text-(--text-h) vox:transition-colors'
				>
					<svg
						xmlns='http://www.w3.org/2000/svg'
						width='16'
						height='16'
						viewBox='0 0 16 16'
						fill='none'
						aria-hidden='true'
					>
						<path
							d='M12.6666 8.00001H3.33325M7.99992 12.6667L3.33325 8.00001L7.99992 3.33334'
							stroke='currentColor'
							strokeWidth='1.66667'
							strokeLinecap='round'
						/>
					</svg>
					All polls
				</Link>

				{isVotingView && (
					<SharePollButton
						pollId={poll.id}
						variant='outline'
						label='Share link'
					/>
				)}
			</div>

			{isVotingView ? (
				<>
					{/* Voting status & closing time row */}
					<div className='vox:flex vox:flex-wrap vox:items-center vox:justify-between vox:gap-3 vox:mb-6'>
						<span className='vox:inline-flex vox:items-center vox:gap-2 vox:text-xs vox:font-extrabold vox:tracking-wider vox:uppercase vox:text-(--secondary)'>
							<span
								aria-hidden='true'
								className='vox:h-2 vox:w-2 vox:rounded-full vox:bg-(--secondary)'
							/>
							Voting is open
						</span>

						<span className='vox:text-xs vox:sm:text-sm vox:font-medium vox:text-(--text)'>
							{formatClosedTimeLabel(poll.closedTime, false)}
						</span>
					</div>

					{/* Invite eyebrow + question + instruction */}
					<div className='vox:mb-7'>
						<p className='vox:text-sm vox:font-bold vox:text-(--primary) vox:mb-2'>
							You&apos;ve been invited to vote
						</p>
						<h1 className='vox:text-4xl vox:sm:text-5xl vox:font-black vox:leading-[1.1] vox:tracking-tight vox:text-(--text-h) vox:mb-4'>
							{poll.question}
						</h1>
						<p className='vox:text-sm vox:sm:text-base vox:text-(--text)'>
							{isAuthenticated
								? "Choose one option. Your choice can't be changed after you submit."
								: 'Sign in to choose an option and cast your vote.'}
						</p>
					</div>
				</>
			) : (
				<>
					{/* Results status pill + closing schedule */}
					<div className='vox:flex vox:flex-wrap vox:items-center vox:gap-3 vox:mb-4'>
						{closed ? (
							<span className='vox:inline-flex vox:items-center vox:rounded-full vox:bg-(--accent-bg-2) vox:px-3.5 vox:py-1 vox:text-xs vox:font-bold vox:text-(--text)'>
								Voting closed
							</span>
						) : (
							<span className='vox:inline-flex vox:items-center vox:gap-1.5 vox:rounded-full vox:bg-(--secondary) vox:px-3.5 vox:py-1 vox:text-xs vox:font-bold vox:text-white'>
								<span
									aria-hidden='true'
									className='vox:h-1.5 vox:w-1.5 vox:rounded-full vox:bg-white'
								/>
								Voting open
							</span>
						)}

						<div className='vox:inline-flex vox:items-center vox:gap-1.5 vox:text-xs vox:sm:text-sm vox:font-semibold vox:text-(--text)'>
							<svg
								xmlns='http://www.w3.org/2000/svg'
								width='14'
								height='14'
								viewBox='0 0 13 13'
								fill='none'
								aria-hidden='true'
							>
								<path
									d='M6.49992 11.9167C9.49146 11.9167 11.9166 9.49154 11.9166 6.5C11.9166 3.50845 9.49146 1.08333 6.49992 1.08333C3.50838 1.08333 1.08325 3.50845 1.08325 6.5C1.08325 9.49154 3.50838 11.9167 6.49992 11.9167Z'
									stroke='currentColor'
									strokeWidth='1.15'
									strokeLinecap='round'
								/>
								<path
									d='M6.5 3.25V6.5L8.66667 7.58333'
									stroke='currentColor'
									strokeWidth='1.15'
									strokeLinecap='round'
								/>
							</svg>
							<span>{formatClosedTimeLabel(poll.closedTime, closed)}</span>
						</div>
					</div>

					{/* Question & description */}
					<div className='vox:mb-6'>
						<h1 className='vox:text-3xl vox:sm:text-4xl vox:font-black vox:tracking-tight vox:text-(--text-h) vox:mb-2'>
							{poll.question}
						</h1>
						{poll.description && (
							<p className='vox:text-base vox:text-(--text)'>
								{poll.description}
							</p>
						)}
					</div>
				</>
			)}

			{/* Main view: Closed polls always show results; active polls show results after voting */}
			{closed ? (
				<PollResults
					poll={poll}
					latestVoteAt={latestVoteAt}
					isClosed={true}
				/>
			) : isCheckingVote ? (
				<div
					role='status'
					className='vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-6 vox:text-sm vox:font-semibold vox:text-(--text)'
				>
					Checking your voting status...
				</div>
			) : voteCheckError ? (
				<div
					role='alert'
					className='vox:rounded-2xl vox:border vox:border-red-200 vox:bg-white vox:p-6'
				>
					<p className='vox:text-sm vox:font-semibold vox:text-red-700 vox:mb-3'>
						{voteCheckError}
					</p>
					<button
						type='button'
						onClick={handleRetry}
						className='vox-btn btn--primary'
					>
						Retry
					</button>
				</div>
			) : hasVoted ? (
				<PollResults
					poll={poll}
					latestVoteAt={latestVoteAt}
					isClosed={false}
				/>
			) : (
				<form onSubmit={handleVoteSubmit} className='vox:space-y-4'>
					<fieldset
						className='vox:space-y-3'
						disabled={!isAuthenticated || isSubmitting}
						aria-describedby={voteError ? 'vote-submit-error' : undefined}
					>
						<legend className='vox:sr-only'>{poll.question}</legend>
						{poll.options.map((item) => {
							const isSelected = isAuthenticated && selectedOption === item.id;
							return (
								<label
									key={item.id}
									htmlFor={item.id}
									className={`vox-radio-label vox:flex vox:items-center vox:gap-4 vox:rounded-2xl vox:border-2 vox:px-5 vox:py-4 vox:transition ${
										!isAuthenticated
											? 'vox:cursor-default vox:border-(--border) vox:bg-white/80'
											: isSelected
												? 'vox:cursor-pointer vox:border-(--primary) vox:bg-(--accent-bg-1)'
												: 'vox:cursor-pointer vox:border-(--border) vox:bg-white hover:vox:border-(--text)/40'
									} ${isSubmitting ? 'vox:opacity-70 vox:cursor-not-allowed' : ''}`}
								>
									<input
										id={item.id}
										type='radio'
										name='poll-option'
										value={item.id}
										checked={isSelected}
										onChange={() => setSelectedOption(item.id)}
										className='vox:sr-only'
									/>

									{/* Custom radio circle on the left */}
									<span
										aria-hidden='true'
										className={`vox:flex vox:h-6 vox:w-6 vox:shrink-0 vox:items-center vox:justify-center vox:rounded-full vox:border-2 vox:transition ${isSelected
												? 'vox:border-(--primary) vox:bg-(--primary)'
												: 'vox:border-(--border) vox:bg-white'
											}`}
									>
										{isSelected && (
											<span className='vox:h-2.5 vox:w-2.5 vox:rounded-full vox:bg-white' />
										)}
									</span>

									<div className='vox:min-w-0'>
										<span className='vox:block vox:text-base vox:font-bold vox:text-(--text-h)'>
											{item.text}
										</span>
										{item.suggestedBy && (
											<span className='vox:block vox:text-xs vox:text-(--text) vox:mt-0.5'>
												Suggested by {item.suggestedBy}
											</span>
										)}
									</div>
								</label>
							);
						})}
					</fieldset>

					{voteError && (
						<p
							id='vote-submit-error'
							role='alert'
							className='vox:rounded-xl vox:border vox:border-red-200 vox:bg-red-50 vox:px-4 vox:py-3 vox:text-sm vox:font-semibold vox:text-red-700'
						>
							{voteError}
						</p>
					)}

					{isAuthenticated ? (
						<div className='vox:pt-2'>
							<button
								type='submit'
								disabled={!selectedOption || isSubmitting}
								className={`vox:w-full vox:rounded-2xl vox:px-6 vox:py-4 vox:text-base vox:font-extrabold vox:text-white vox:transition ${
									!selectedOption || isSubmitting
										? 'vox:bg-(--primary)/50 vox:cursor-not-allowed'
										: 'vox:bg-(--primary) hover:vox:opacity-95'
								}`}
							>
								{isSubmitting ? 'Submitting...' : 'Submit my vote'}
							</button>
						</div>
					) : (
						<div className='vox:mt-4 vox:rounded-2xl vox:border vox:border-(--border) vox:bg-white vox:p-5 vox:flex vox:flex-col vox:sm:flex-row vox:sm:items-center vox:justify-between vox:gap-4'>
							<div>
								<p className='vox:text-sm vox:font-extrabold vox:text-(--text-h)'>
									Sign in required to vote
								</p>
								<p className='vox:text-xs vox:text-(--text) vox:mt-0.5'>
									Create an account or sign in to cast your vote on this poll.
								</p>
							</div>
							<div className='vox:flex vox:items-center vox:gap-2.5 vox:shrink-0'>
								<Link
									to='/login'
									state={{ from: returnTo }}
									className='vox:rounded-xl vox:bg-(--primary) vox:px-5 vox:py-2.5 vox:text-sm vox:font-bold vox:text-white hover:vox:opacity-95 vox:transition'
								>
									Sign in to vote
								</Link>
								<Link
									to='/register'
									state={{ from: returnTo }}
									className='vox:rounded-xl vox:border vox:border-(--border) vox:bg-white vox:px-4 vox:py-2.5 vox:text-sm vox:font-bold vox:text-(--text-h) hover:vox:border-(--text)/40 vox:transition'
								>
									Create account
								</Link>
							</div>
						</div>
					)}

					{/* Voting footer */}
					<div className='vox:mt-8 vox:flex vox:flex-wrap vox:items-center vox:justify-between vox:gap-2 vox:border-t vox:border-(--border) vox:pt-5 vox:text-xs'>
						<span className='vox:text-(--text)'>One person, one vote.</span>
						<span className='vox:font-bold vox:text-(--text-h)'>
							Every voice, one decision.
						</span>
					</div>
				</form>
			)}
		</div>
	);
}

export default PollDetails;
