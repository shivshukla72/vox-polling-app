import { supabase } from './supabaseClient';

/**
 * Registers a new user with email and password.
 * Returns whether email confirmation is still required before a session exists.
 */
export async function signUpWithEmail({ email, password, fullName }) {
	const trimmedName = fullName?.trim();

	const { data, error } = await supabase.auth.signUp({
		email: email.trim(),
		password,
		options: trimmedName
			? {
					data: {
						full_name: trimmedName,
					},
				}
			: undefined,
	});

	if (error) {
		throw new Error(error.message || 'Failed to create account.');
	}

	return {
		user: data.user,
		session: data.session,
		needsEmailConfirmation: Boolean(data.user && !data.session),
	};
}

/**
 * Signs in an existing user using email and password.
 */
export async function signInWithEmail({ email, password }) {
	const { data, error } = await supabase.auth.signInWithPassword({
		email: email.trim(),
		password,
	});

	if (error) {
		throw new Error(error.message || 'Invalid email or password.');
	}

	return {
		user: data.user,
		session: data.session,
	};
}

/**
 * Signs out the current authenticated user.
 */
export async function signOutUser() {
	const { error } = await supabase.auth.signOut();

	if (error) {
		throw new Error(error.message || 'Failed to sign out.');
	}
}

/**
 * Subscribes to Supabase auth lifecycle events (INITIAL_SESSION, SIGNED_IN, SIGNED_OUT, etc.).
 * Returns the subscription object so callers can unsubscribe on unmount.
 */
export function subscribeToAuthChanges(callback) {
	const {
		data: { subscription },
	} = supabase.auth.onAuthStateChange((event, session) => {
		callback(event, session);
	});

	return subscription;
}
