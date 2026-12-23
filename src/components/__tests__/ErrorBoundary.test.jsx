import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ErrorBoundary from '../ErrorBoundary';

function ThrowingComponent({ shouldThrow }) {
	if (shouldThrow) {
		throw new Error('Boom during render');
	}
	return <p>All good</p>;
}

describe('ErrorBoundary', () => {
	it('renders children when no error occurs', () => {
		render(
			<MemoryRouter>
				<ErrorBoundary>
					<ThrowingComponent shouldThrow={false} />
				</ErrorBoundary>
			</MemoryRouter>,
		);

		expect(screen.getByText('All good')).toBeInTheDocument();
	});

	it('renders fallback alert on error and recovers when clicking Try again', () => {
		const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

		function Wrapper() {
			const [shouldThrow, setShouldThrow] = useState(true);

			return (
				<MemoryRouter>
					<ErrorBoundary onReset={() => setShouldThrow(false)}>
						<ThrowingComponent shouldThrow={shouldThrow} />
					</ErrorBoundary>
				</MemoryRouter>
			);
		}

		render(<Wrapper />);

		expect(screen.getByRole('alert')).toBeInTheDocument();
		expect(screen.getByText('Boom during render')).toBeInTheDocument();

		fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
		expect(screen.getByText('All good')).toBeInTheDocument();

		consoleSpy.mockRestore();
	});
});
