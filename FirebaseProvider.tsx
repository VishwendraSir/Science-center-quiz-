import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  signInWithGooglePopup,
  signOutFirebase,
  testConnection,
} from './firebaseClient';
import { checkIsAdminUser } from './firestoreSync';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  cloudOnline: boolean;
  lastError: string | null;
  signIn: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  clearError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  authReady: false,
  isAdmin: false,
  cloudOnline: true,
  lastError: null,
  signIn: async () => null,
  signOutUser: async () => {},
  clearError: () => {},
});

export function useFirebase(): FirebaseContextValue {
  return useContext(FirebaseContext);
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cloudOnline, setCloudOnline] = useState(true);
  const [lastError, setLastError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    testConnection().then((res) => {
      if (active) setCloudOnline(res.online);
    });

    if (!auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (!active) return;
      setUser(u);
      if (u) {
        const adminFlag = await checkIsAdminUser(u);
        if (active) setIsAdmin(adminFlag);
      } else {
        setIsAdmin(false);
      }
      if (active) setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signIn = async () => {
    try {
      setLastError(null);
      const u = await signInWithGooglePopup();
      return u;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed';
      setLastError(msg);
      return null;
    }
  };

  const signOutUser = async () => {
    try {
      await signOutFirebase();
    } catch (err) {
      setLastError(err instanceof Error ? err.message : 'Sign-out failed');
    }
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        cloudOnline,
        lastError,
        signIn,
        signOutUser,
        clearError: () => setLastError(null),
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export class FirestoreErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
          <div className="max-w-lg rounded-xl border border-red-200 dark:border-red-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="text-lg font-bold text-red-700 dark:text-red-400">
              Application Recovery Guard
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 break-words">
              {this.state.errorMsg}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMsg: '' })}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
            >
              Continue Offline / Retry
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
