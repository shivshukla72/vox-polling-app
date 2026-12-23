import { Component } from 'react';
import { Link } from 'react-router-dom';

/**
 * Catches unexpected runtime rendering errors in child component trees
 * and renders a recoverable fallback UI instead of a blank screen.
 */
export default class ErrorBoundary extends Component {
	constructor(props) {
		super(props);
		this.state = { hasError: false, error: null };
	}

	static getDerivedStateFromError(error) {
		return { hasError: true, error };
	}

	componentDidCatch(error, errorInfo) {
		console.error('Uncaught UI error:', error, errorInfo);
	}

	handleReset = () => {
		this.setState({ hasError: false, error: null });
		if (typeof this.props.onReset === 'function') {
			this.props.onReset();
		}
	};

	render() {
		if (!this.state.hasError) {
			return this.props.children;
		}

		if (this.props.fallback) {
			return this.props.fallback;
		}

		return (
			<div
				role='alert'
				className='vox:mx-auto vox:max-w-xl vox:my-12 vox:rounded-2xl vox:border vox:border-red-200 vox:bg-white vox:p-8 vox:text-center vox:shadow-xs'
			>
				<h2 className='vox:text-2xl vox:font-black vox:text-(--text-h) vox:mb-2'>
					Something went wrong
				</h2>
				<p className='vox:text-sm vox:text-(--text) vox:mb-6'>
					{this.state.error?.message ||
						'An unexpected error occurred while rendering this view.'}
				</p>
				<div className='vox:flex vox:flex-wrap vox:justify-center vox:gap-3'>
					<button
						type='button'
						onClick={this.handleReset}
						className='vox-btn btn--primary'
					>
						Try again
					</button>
					<Link
						to='/'
						onClick={this.handleReset}
						className='vox-btn'
					>
						Back to polls
					</Link>
				</div>
			</div>
		);
	}
}
