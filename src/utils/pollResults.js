export const RESULT_CHART_COLORS = [
	'#0F766E', // teal (secondary)
	'#D1430D', // burnt orange (primary)
	'#FBBF24', // amber (tertiary)
	'#6366F1', // indigo
	'#EC4899', // pink
	'#8B5CF6', // violet
];

/**
 * Normalizes an option's vote count to a non-negative finite integer.
 */
export function normalizeVotes(votes) {
	return Number.isFinite(votes) && votes > 0 ? votes : 0;
}

/**
 * Returns total votes cast across a poll's options.
 */
export function getTotalVotes(poll) {
	if (!poll || !Array.isArray(poll.options)) return 0;

	return poll.options.reduce(
		(sum, option) => sum + normalizeVotes(option.votes),
		0,
	);
}

/**
 * Derives sorted poll results, percentages, leader state, and margin from a poll object.
 * Pure function: does not mutate `poll` or `poll.options`.
 */
export function calculatePollResults(poll) {
    if (!poll || !Array.isArray(poll.options) || poll.options.length === 0) {
        return {
            totalVotes: 0,
            isTie: false,
            tiedOptions: [],
            leader: null,
            leadMargin: 0,
            options: [],
        };
    }

    // 1. Normalize votes so missing, null, or invalid values safely default to 0
    const normalized = poll.options.map((option, index) => ({
        ...option,
        votes: normalizeVotes(option.votes),
        originalIndex: index,
    }));

    // 2. Total votes across all options
    const totalVotes = normalized.reduce((sum, option) => sum + option.votes, 0);

    // 3. Calculate percentages using the largest-remainder method so totals sum to 100%
    const withPercentages = normalized.map((option) => {
        if (totalVotes === 0) {
            return { ...option, percentage: 0 };
        }

        const exact = (option.votes / totalVotes) * 100;
        return {
            ...option,
            percentage: Math.floor(exact),
        };
    });

    if (totalVotes > 0) {
        const flooredSum = withPercentages.reduce(
            (sum, option) => sum + option.percentage,
            0,
        );
        const remaining = 100 - flooredSum;

        // Distribute remaining percentage points to options with the largest decimals
        const byRemainder = withPercentages
            .map((option) => {
                const exact = (option.votes / totalVotes) * 100;
                return {
                    option,
                    remainder: exact - option.percentage,
                };
            })
            .sort(
                (a, b) =>
                    b.remainder - a.remainder ||
                    b.option.votes - a.option.votes ||
                    a.option.originalIndex - b.option.originalIndex,
            );

        for (let i = 0; i < remaining; i += 1) {
            byRemainder[i].option.percentage += 1;
        }
    }

    // 4. Sort descending by votes without internal helper properties
    const sortedOptions = withPercentages
        .map((option) => {
            const cleaned = { ...option };
            delete cleaned.originalIndex;
            return cleaned;
        })
        .sort((a, b) => b.votes - a.votes);

    // 5. Determine leader, tie state, and lead margin
    const highestVotes = sortedOptions[0]?.votes ?? 0;
    const tiedOptions =
        highestVotes > 0
            ? sortedOptions.filter((option) => option.votes === highestVotes)
            : [];

    const isTie = tiedOptions.length > 1;
    const leader = !isTie && highestVotes > 0 ? sortedOptions[0] : null;
    const runnerUpVotes = sortedOptions[1]?.votes ?? 0;
    const leadMargin = leader ? leader.votes - runnerUpVotes : 0;

    return {
        totalVotes,
        isTie,
        tiedOptions,
        leader,
        leadMargin,
        options: sortedOptions,
    };
}