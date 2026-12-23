import {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	useMemo,
} from 'react';
import {
	signUpWithEmail,
	signInWithEmail,
	signOutUser,
	subscribeToAuthChanges,
} from '../services/authAPI';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	const [session, setSession] = useState(null);
	const [isAuthLoading, setIsAuthLoading] = useState(true);

	useEffect(() => {
		const subscription = subscribeToAuthChanges((_event, nextSession) => {
			setSession(nextSession);
			setIsAuthLoading(false);
		});

		return () => {
			subscription.unsubscribe();
		};
	}, []);

	const signUp = useCallback(async (credentials) => {
		return signUpWithEmail(credentials);
	}, []);

	const signIn = useCallback(async (credentials) => {
		return signInWithEmail(credentials);
	}, []);

	const signOut = useCallback(async () => {
		await signOutUser();
	}, []);

	const user = session?.user ?? null;

	const value = useMemo(
		() => ({
			user,
			session,
			isAuthenticated: Boolean(user),
			isAuthLoading,
			signUp,
			signIn,
			signOut,
		}),
		[user, session, isAuthLoading, signUp, signIn, signOut],
	);

	return <AuthContext value={value}>{children}</AuthContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error('useAuth must be used inside an AuthProvider.');
	}

	return context;
}
