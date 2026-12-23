import { describe, expect, it } from 'vitest';
import {
	formatClosedTimeLabel,
	formatRelativeTime,
	getEffectivePollStatus,
	isPollClosed,
} from '../pollLifecycle';

describe('isPollClosed', () => {
	const now = new Date('2026-12-14T12:00:00Z').getTime();

	it('treats missing or non-active polls as closed', () => {
		expect(isPollClosed(null, now)).toBe(true);
		expect(isPollClosed({ status: 'closed' }, now)).toBe(true);
	});

	it('treats active polls as closed once closedTime passes', () => {
		expect(
			isPollClosed({ status: 'active', closedTime: '2026-12-14T11:59:00Z' }, now),
		).toBe(true);
		expect(
			isPollClosed({ status: 'active', closedTime: '2026-12-14T13:00:00Z' }, now),
		).toBe(false);
	});

	it('maps effective poll status correctly', () => {
		expect(
			getEffectivePollStatus(
				{ status: 'active', closedTime: '2026-12-14T13:00:00Z' },
				now,
			),
		).toBe('active');
	});
});

describe('formatClosedTimeLabel & formatRelativeTime', () => {
	it('handles missing or invalid closing timestamps', () => {
		expect(formatClosedTimeLabel('', true)).toBe('Voting closed');
		expect(formatClosedTimeLabel('', false)).toBe('No closing time');
		expect(formatClosedTimeLabel('not-a-date', false)).toBe('Scheduled');
	});

	it('formats relative times across seconds, minutes, hours, and days', () => {
		const now = new Date('2026-12-14T12:00:00Z').getTime();

		expect(formatRelativeTime('2026-12-14T11:59:45Z', now)).toBe('just now');
		expect(formatRelativeTime('2026-12-14T11:55:00Z', now)).toBe('5 min ago');
		expect(formatRelativeTime('2026-12-14T10:00:00Z', now)).toBe('2 hrs ago');
		expect(formatRelativeTime('2026-12-12T12:00:00Z', now)).toBe('2 days ago');
	});
});
