import { describe, expect, it } from 'vitest';
import {
	calculatePollResults,
	getTotalVotes,
	normalizeVotes,
} from '../pollResults';

describe('normalizeVotes', () => {
	it('returns 0 for negative, null, undefined, or non-finite values', () => {
		expect(normalizeVotes(-5)).toBe(0);
		expect(normalizeVotes(null)).toBe(0);
		expect(normalizeVotes(undefined)).toBe(0);
		expect(normalizeVotes(Number.NaN)).toBe(0);
	});

	it('returns positive finite numbers unchanged', () => {
		expect(normalizeVotes(7)).toBe(7);
	});
});

describe('getTotalVotes', () => {
	it('returns 0 when poll or options are missing', () => {
		expect(getTotalVotes(null)).toBe(0);
		expect(getTotalVotes({})).toBe(0);
	});

	it('sums normalized option votes', () => {
		expect(
			getTotalVotes({
				options: [{ votes: 3 }, { votes: null }, { votes: 5 }],
			}),
		).toBe(8);
	});
});

describe('calculatePollResults', () => {
	it('handles empty or missing polls safely', () => {
		expect(calculatePollResults(null)).toEqual({
			totalVotes: 0,
			isTie: false,
			tiedOptions: [],
			leader: null,
			leadMargin: 0,
			options: [],
		});
	});

	it('returns 0% for all options when total votes is 0', () => {
		const result = calculatePollResults({
			options: [
				{ id: 'a', text: 'React', votes: 0 },
				{ id: 'b', text: 'Vue', votes: 0 },
			],
		});

		expect(result.totalVotes).toBe(0);
		expect(result.leader).toBeNull();
		expect(result.isTie).toBe(false);
		expect(result.options.map((o) => o.percentage)).toEqual([0, 0]);
	});

	it('uses largest-remainder rounding so percentages sum to 100%', () => {
		const poll = {
			options: [
				{ id: 'a', text: 'React', votes: 1 },
				{ id: 'b', text: 'Vue', votes: 1 },
				{ id: 'c', text: 'Svelte', votes: 1 },
			],
		};

		const result = calculatePollResults(poll);
		const sum = result.options.reduce((acc, opt) => acc + opt.percentage, 0);

		expect(sum).toBe(100);
		expect(result.isTie).toBe(true);
		expect(result.leader).toBeNull();
		expect(result.tiedOptions).toHaveLength(3);
	});

	it('identifies leader, leadMargin, and sorts options descending without mutating input', () => {
		const poll = {
			options: [
				{ id: 'b', text: 'Vue', votes: 2 },
				{ id: 'a', text: 'React', votes: 6 },
				{ id: 'c', text: 'Svelte', votes: 2 },
			],
		};
		const snapshot = structuredClone(poll);

		const result = calculatePollResults(poll);

		expect(result.totalVotes).toBe(10);
		expect(result.isTie).toBe(false);
		expect(result.leader?.id).toBe('a');
		expect(result.leadMargin).toBe(4);
		expect(result.options.map((o) => o.id)).toEqual(['a', 'b', 'c']);
		expect(result.options.map((o) => o.percentage)).toEqual([60, 20, 20]);
		expect(poll).toEqual(snapshot);
	});
});
