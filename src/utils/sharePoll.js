/**
 * Builds the canonical shareable URL for a poll.
 */
export function getPollShareUrl(pollId) {
	if (!pollId) return '';

	return typeof window !== 'undefined'
		? `${window.location.origin}/polls/${pollId}`
		: `/polls/${pollId}`;
}

/**
 * Copies text to the clipboard using the Clipboard API with an execCommand fallback.
 */
export async function copyTextToClipboard(text) {
	if (!text) return false;

	if (navigator.clipboard?.writeText) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// Fall back to execCommand when Clipboard API is blocked or unavailable
		}
	}

	if (typeof document === 'undefined') return false;

	const textarea = document.createElement('textarea');
	textarea.value = text;
	textarea.setAttribute('readonly', '');
	textarea.style.position = 'fixed';
	textarea.style.opacity = '0';
	textarea.style.pointerEvents = 'none';

	document.body.appendChild(textarea);
	textarea.select();

	try {
		return document.execCommand('copy');
	} catch {
		return false;
	} finally {
		document.body.removeChild(textarea);
	}
}
