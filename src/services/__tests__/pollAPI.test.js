import { describe, expect, it, vi, beforeEach } from 'vitest';

const {
	mockRemoveChannel,
	mockSubscribe,
	mockOn,
	mockChannel,
	handlers,
} = vi.hoisted(() => {
	const collectedHandlers = [];
	const removeChannel = vi.fn();
	const subscribe = vi.fn();
	const channelObj = {
		on: vi.fn((_type, filterConfig, cb) => {
			collectedHandlers.push({ filterConfig, cb });
			return channelObj;
		}),
		subscribe: vi.fn(() => {
			subscribe();
			return channelObj;
		}),
	};

	return {
		mockRemoveChannel: removeChannel,
		mockSubscribe: subscribe,
		mockOn: channelObj.on,
		mockChannel: vi.fn(() => channelObj),
		handlers: collectedHandlers,
	};
});

vi.mock('../supabaseClient', () => ({
	supabase: {
		channel: mockChannel,
		removeChannel: mockRemoveChannel,
	},
}));

import {
	subscribeToPollUpdates,
	subscribeToPollsListUpdates,
} from '../pollAPI';

describe('pollAPI realtime subscriptions', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		handlers.length = 0;
	});

	it('subscribeToPollUpdates subscribes to polls UPDATE filtered by pollId and cleans up', () => {
		const onUpdate = vi.fn();
		const unsubscribe = subscribeToPollUpdates('poll-123', onUpdate);

		expect(mockChannel).toHaveBeenCalledWith('poll-updates:poll-123');
		expect(mockOn).toHaveBeenCalledWith(
			'postgres_changes',
			{
				event: 'UPDATE',
				schema: 'public',
				table: 'polls',
				filter: 'id=eq.poll-123',
			},
			expect.any(Function),
		);
		expect(mockSubscribe).toHaveBeenCalledTimes(1);

		const updatedRow = {
			id: 'poll-123',
			last_voted_at: '2026-12-14T17:00:00Z',
		};
		handlers[0].cb({ new: updatedRow });
		expect(onUpdate).toHaveBeenCalledWith(updatedRow);

		unsubscribe();
		expect(mockRemoveChannel).toHaveBeenCalledTimes(1);
	});

	it('subscribeToPollUpdates returns a no-op cleanup when arguments are invalid', () => {
		const unsubMissingId = subscribeToPollUpdates('', vi.fn());
		const unsubMissingCb = subscribeToPollUpdates('poll-123', null);

		expect(typeof unsubMissingId).toBe('function');
		expect(typeof unsubMissingCb).toBe('function');
		unsubMissingId();
		unsubMissingCb();
		expect(mockChannel).not.toHaveBeenCalled();
	});

	it('subscribeToPollsListUpdates subscribes to all polls table changes and cleans up', () => {
		const onListChange = vi.fn();
		const unsubscribe = subscribeToPollsListUpdates(onListChange);

		expect(mockChannel).toHaveBeenCalledWith('polls-list-updates');
		expect(mockOn).toHaveBeenCalledWith(
			'postgres_changes',
			{
				event: '*',
				schema: 'public',
				table: 'polls',
			},
			expect.any(Function),
		);
		expect(mockSubscribe).toHaveBeenCalledTimes(1);

		const payload = { eventType: 'INSERT', new: { id: 'poll-new' } };
		handlers[0].cb(payload);
		expect(onListChange).toHaveBeenCalledWith(payload);

		unsubscribe();
		expect(mockRemoveChannel).toHaveBeenCalledTimes(1);
	});
});
