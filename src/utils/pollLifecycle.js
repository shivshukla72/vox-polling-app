/**
 * Determines whether a poll is effectively closed based on its explicit status
 * or whether its scheduled closing time has passed.
 */
export function isPollClosed(poll, now = Date.now()) {
	if (!poll) return true;

	if (poll.status !== 'active') {
		return true;
	}

	if (!poll.closedTime) {
		return false;
	}

	const closedTimestamp = new Date(poll.closedTime).getTime();
	return Number.isFinite(closedTimestamp) && closedTimestamp <= now;
}

/**
 * Returns the effective lifecycle status ('active' | 'closed') of a poll.
 */
export function getEffectivePollStatus(poll, now = Date.now()) {
	return isPollClosed(poll, now) ? 'closed' : 'active';
}

/**
 * Formats a poll's closing timestamp into a readable label, e.g.:
 * "Closes Sep 5 at 9:00 AM" or "Closed Nov 20 at 6:00 PM".
 */
export function formatClosedTimeLabel(closedTime, closed = false) {
	if (!closedTime) {
		return closed ? 'Voting closed' : 'No closing time';
	}

	const date = new Date(closedTime);
	if (Number.isNaN(date.getTime())) {
		return closed ? 'Voting closed' : 'Scheduled';
	}

	const datePart = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
	}).format(date);

	const timePart = new Intl.DateTimeFormat('en-US', {
		hour: 'numeric',
		minute: '2-digit',
	}).format(date);

	const prefix = closed ? 'Closed' : 'Closes';
	return `${prefix} ${datePart} at ${timePart}`;
}

/**
 * Formats an ISO timestamp into a concise relative string, e.g. "2 min ago".
 */
export function formatRelativeTime(isoDate, now = Date.now()) {
	if (!isoDate) return '';

	const timestamp = new Date(isoDate).getTime();
	if (!Number.isFinite(timestamp)) return '';

	const diffSeconds = Math.max(0, Math.floor((now - timestamp) / 1000));

	if (diffSeconds < 60) return 'just now';

	const diffMinutes = Math.floor(diffSeconds / 60);
	if (diffMinutes < 60) return `${diffMinutes} min ago`;

	const diffHours = Math.floor(diffMinutes / 60);
	if (diffHours < 24) {
		return `${diffHours} ${diffHours === 1 ? 'hr' : 'hrs'} ago`;
	}

	const diffDays = Math.floor(diffHours / 24);
	return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
}
