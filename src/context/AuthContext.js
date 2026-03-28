import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  auth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from '../firebase';
import { initializeUser } from '../services/UserService';

const AuthContext = createContext(null);
const USER_PROFILE_KEY = '@kurdish_okey_user_profile';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Safety timeout — if Firebase Auth never responds (e.g. COOP/network issues on web),
  // force isLoading=false so the app doesn't stay permanently blank
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsLoading((prev) => {
        if (prev) {
          console.warn('[Auth] Timeout: auth state never resolved, forcing isLoading=false');
        }
        return false;
      });
    }, 4000);
    return () => clearTimeout(timeout);
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        if (firebaseUser) {
          const profile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Player',
            photoURL: firebaseUser.photoURL,
            provider: firebaseUser.providerData?.[0]?.providerId || 'unknown',
          };
          // Set user IMMEDIATELY — don't block on database operations
          setUser(profile);
          AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile)).catch(() => {});

          // Sync to RTDB in background — if RTDB is down, the app still works
          initializeUser(firebaseUser).catch((dbErr) => {
            console.warn('Failed to initialize user in DB:', dbErr);
          });
        } else {
          setUser(null);
          AsyncStorage.removeItem(USER_PROFILE_KEY).catch(() => {});
        }
        setIsLoading(false);
      },
      (authError) => {
        // Auth itself errored — don't leave the app blank
        console.warn('[Auth] onAuthStateChanged error:', authError);
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // Sign in with email/password
  const signInWithEmail = async (email, password) => {
    setError(null);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (err) {
      const msg = getFirebaseErrorMessage(err.code);
      setError(msg);
      throw new Error(msg);
    }
  };

  // Sign up with email/password
  const signUpWithEmail = async (email, password, displayName) => {
    setError(null);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        await updateProfile(result.user, { displayName });
      }
      return result.user;
    } catch (err) {
      const msg = getFirebaseErrorMessage(err.code);
      setError(msg);
      throw new Error(msg);
    }
  };

  // Sign in with Google (using idToken from expo-auth-session on native)
  const signInWithGoogle = async (idToken) => {
    setError(null);
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      const result = await signInWithCredential(auth, credential);
      return result.user;
    } catch (err) {
      const msg = getFirebaseErrorMessage(err.code);
      setError(msg);
      throw new Error(msg);
    }
  };

  // Sign in with Google — uses signInWithPopup on all platforms.
  // The COOP "window.closed" warning is COSMETIC ONLY: it means Firebase can't
  // detect if the user cancelled by closing the popup, but auth via postMessage
  // still completes correctly. signInWithRedirect fails on localhost dev because
  // Firebase requires getRedirectResult + the session often doesn't survive the
  // full redirect chain through firebaseapp.com in the Expo dev server.
  const signInWithGooglePopup = async () => {
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (err) {
      if (err.code === 'auth/popup-closed-by-user') return null;
      if (err.code === 'auth/cancelled-popup-request') return null;
      const msg = getFirebaseErrorMessage(err.code);
      setError(msg);
      throw new Error(msg);
    }
  };

  // Sign out
  const signOut = async () => {
    setError(null);
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      setError('Failed to sign out');
    }
  };

  const clearError = () => setError(null);

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signInWithGooglePopup,
    signOut,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// Convert Firebase error codes to user-friendly messages
function getFirebaseErrorMessage(code) {
  switch (code) {
    case 'auth/invalid-email':
      return 'Invalid email address';
    case 'auth/user-disabled':
      return 'This account has been disabled';
    case 'auth/user-not-found':
      return 'No account found with this email';
    case 'auth/wrong-password':
      return 'Incorrect password';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection';
    case 'auth/too-many-requests':
      return 'Too many attempts. Try again later';
    case 'auth/invalid-credential':
      return 'Invalid credentials. Please try again';
    case 'auth/configuration-not-found':
      return 'Auth not configured. Enable it in Firebase Console';
    default:
      return 'Authentication failed. Please try again';
  }
}

export default AuthContext;
