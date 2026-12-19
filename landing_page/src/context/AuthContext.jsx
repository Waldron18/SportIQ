import { useEffect, useState } from 'react';
import { isFirebaseConfigured } from '../config/firebaseConfig';
import { AuthContext } from './useAuth';

// The Firebase SDK (~600 kB) is only needed to show the signed-in user and for team
// registration, so it is loaded on demand instead of in the marketing pages' entry chunk.
let firebaseAuthPromise = null;
function loadFirebaseAuth() {
  if (!firebaseAuthPromise) {
    firebaseAuthPromise = Promise.all([import('firebase/auth'), import('../firebase')]).then(
      ([sdk, app]) => ({ ...sdk, auth: app.auth })
    );
  }
  return firebaseAuthPromise;
}

function formatAuthError(error) {
  const code = error?.code || '';
  const rawMessage = error?.message || '';
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not authorized in Firebase Console (Authentication → Settings → Authorized domains). Add "localhost" for local dev or your Vercel domain.';
  }
  if (code === 'auth/operation-not-allowed') {
    if (rawMessage.toLowerCase().includes('region')) {
      return `Phone Auth blocked by SMS Region Policy (${rawMessage}). Enable your country in Firebase Console → Authentication → Settings → SMS region policy.`;
    }
    return `Operation not allowed (${rawMessage || code}). Check Sign-in method, SMS region policy, and restart "npm run dev" if .env changed.`;
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in popup was closed before completing.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters.';
  }
  if (code === 'auth/invalid-phone-number') {
    return 'Enter a valid phone number with country code (e.g. +919876543210).';
  }
  if (code === 'auth/invalid-verification-code') {
    return 'Invalid OTP code. Please double-check and try again.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a bit before trying again.';
  }
  return error?.message || 'Authentication failed. Please try again.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    let unsubscribe = () => {};
    let cancelled = false;
    loadFirebaseAuth()
      .then(({ onAuthStateChanged, auth }) => {
        if (cancelled || !auth) return;
        unsubscribe = onAuthStateChanged(
          auth,
          (nextUser) => {
            setUser(nextUser);
            setAuthLoading(false);
          },
          (error) => {
            setAuthError(formatAuthError(error));
            setAuthLoading(false);
          }
        );
      })
      .catch((error) => {
        setAuthError(formatAuthError(error));
        setAuthLoading(false);
      });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Resolves the lazily loaded SDK, or null (with an error set) if Firebase is not configured.
  const ensureConfigured = async () => {
    if (!isFirebaseConfigured) {
      setAuthError('Firebase is not configured. Add your project keys to .env first.');
      return null;
    }
    const fb = await loadFirebaseAuth();
    return fb.auth ? fb : null;
  };

  const signInWithGoogle = async () => {
    setAuthError('');
    const fb = await ensureConfigured();
    if (!fb) return null;

    try {
      const provider = new fb.GoogleAuthProvider();
      const result = await fb.signInWithPopup(fb.auth, provider);
      return result.user;
    } catch (error) {
      setAuthError(formatAuthError(error));
      return null;
    }
  };

  const signInWithEmail = async (email, password) => {
    setAuthError('');
    const fb = await ensureConfigured();
    if (!fb) return null;

    try {
      const result = await fb.signInWithEmailAndPassword(fb.auth, email.trim(), password);
      return result.user;
    } catch (error) {
      setAuthError(formatAuthError(error));
      return null;
    }
  };

  const signUpWithEmail = async (email, password, displayName = '') => {
    setAuthError('');
    const fb = await ensureConfigured();
    if (!fb) return null;

    try {
      const result = await fb.createUserWithEmailAndPassword(fb.auth, email.trim(), password);
      if (displayName.trim()) {
        await fb.updateProfile(result.user, { displayName: displayName.trim() });
      }
      return result.user;
    } catch (error) {
      setAuthError(formatAuthError(error));
      return null;
    }
  };

  const createRecaptchaVerifier = async (containerOrId) => {
    const fb = await ensureConfigured();
    if (!fb) return null;
    return new fb.RecaptchaVerifier(fb.auth, containerOrId, { size: 'invisible' });
  };

  const sendPhoneOtp = async (phoneNumber, verifier) => {
    setAuthError('');
    const fb = await ensureConfigured();
    if (!fb) return null;

    try {
      return await fb.signInWithPhoneNumber(fb.auth, phoneNumber.trim(), verifier);
    } catch (error) {
      setAuthError(formatAuthError(error));
      return null;
    }
  };

  const confirmPhoneOtp = async (confirmationResult, code) => {
    setAuthError('');
    if (!confirmationResult) {
      setAuthError('Verification session expired. Request a new OTP.');
      return null;
    }

    try {
      const result = await confirmationResult.confirm(code.trim());
      return result.user;
    } catch (error) {
      setAuthError(formatAuthError(error));
      return null;
    }
  };

  const signOutUser = async () => {
    setAuthError('');
    if (!isFirebaseConfigured) return;
    try {
      const { signOut, auth } = await loadFirebaseAuth();
      if (auth) await signOut(auth);
    } catch (error) {
      setAuthError(formatAuthError(error));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        authError,
        clearAuthError: () => setAuthError(''),
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        createRecaptchaVerifier,
        sendPhoneOtp,
        confirmPhoneOtp,
        signOutUser,
        isFirebaseConfigured,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
