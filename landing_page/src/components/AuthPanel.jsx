import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/useAuth';

export default function AuthPanel({
  title = 'Sign In to SportIQ',
  subtitle = 'Choose Google, Email & Password, or Phone OTP to continue.',
  embedded = false,
  onSuccess,
}) {
  const {
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    createRecaptchaVerifier,
    sendPhoneOtp,
    confirmPhoneOtp,
  } = useAuth();

  const [mode, setMode] = useState('google'); // 'google' | 'email' | 'phone'
  const [isSignUp, setIsSignUp] = useState(false);
  const [busy, setBusy] = useState(false);

  const [emailForm, setEmailForm] = useState({ name: '', email: '', password: '' });
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);

  const recaptchaContainerRef = useRef(null);
  const recaptchaVerifierRef = useRef(null);

  const cleanupRecaptcha = () => {
    if (recaptchaVerifierRef.current) {
      try {
        recaptchaVerifierRef.current.clear();
      } catch {
        // Ignore cleanup errors if DOM element was already removed
      }
      recaptchaVerifierRef.current = null;
    }
  };

  useEffect(() => {
    return () => cleanupRecaptcha();
  }, []);

  const switchMode = (nextMode) => {
    clearAuthError();
    if (nextMode !== 'phone') {
      cleanupRecaptcha();
      setConfirmationResult(null);
      setOtpCode('');
    }
    setMode(nextMode);
  };

  const handleGoogle = async () => {
    setBusy(true);
    const signedInUser = await signInWithGoogle();
    setBusy(false);
    if (signedInUser && onSuccess) onSuccess(signedInUser);
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const signedInUser = isSignUp
      ? await signUpWithEmail(emailForm.email, emailForm.password, emailForm.name)
      : await signInWithEmail(emailForm.email, emailForm.password);
    setBusy(false);
    if (signedInUser && onSuccess) onSuccess(signedInUser);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!recaptchaContainerRef.current) return;

    setBusy(true);
    cleanupRecaptcha();
    const verifier = await createRecaptchaVerifier(recaptchaContainerRef.current);
    recaptchaVerifierRef.current = verifier;

    const result = verifier ? await sendPhoneOtp(phoneNumber, verifier) : null;
    setBusy(false);

    if (result) {
      setConfirmationResult(result);
    } else {
      cleanupRecaptcha();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    const signedInUser = await confirmPhoneOtp(confirmationResult, otpCode);
    setBusy(false);
    if (signedInUser) {
      cleanupRecaptcha();
      if (onSuccess) onSuccess(signedInUser);
    }
  };

  return (
    <div
      className={
        embedded
          ? 'w-full space-y-5'
          : 'bg-white max-w-md w-full p-8 rounded-3xl shadow-xl border border-slate-200 space-y-5'
      }
    >
      <div className="text-center space-y-1.5">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
          <span className="material-symbols-outlined text-2xl">verified_user</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900">{title}</h2>
        <p className="text-slate-500 text-sm">{subtitle}</p>
      </div>

      {/* Method Selector Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100">
        {[
          { id: 'google', label: 'Google' },
          { id: 'email', label: 'Email' },
          { id: 'phone', label: 'Phone' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchMode(tab.id)}
            className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              mode === tab.id
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {authError && (
        <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
          {authError}
        </div>
      )}

      {mode === 'google' && (
        <div className="space-y-3 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogle}
            className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">login</span>
            {busy ? 'Signing in...' : 'Continue with Google'}
          </button>
        </div>
      )}

      {mode === 'email' && (
        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {isSignUp && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={emailForm.name}
                onChange={(e) => setEmailForm({ ...emailForm, name: e.target.value })}
                placeholder="Your name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={emailForm.email}
              onChange={(e) => setEmailForm({ ...emailForm, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={emailForm.password}
              onChange={(e) => setEmailForm({ ...emailForm, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            {busy ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In with Email'}
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => {
                clearAuthError();
                setIsSignUp((prev) => !prev);
              }}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
            </button>
          </div>
        </form>
      )}

      {mode === 'phone' && (
        <div className="space-y-3.5">
          {!confirmationResult ? (
            <form onSubmit={handleSendOtp} className="space-y-3.5">
              <div>
                <label htmlFor="auth-phone" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Phone Number (with country code)
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+919876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                {busy ? 'Sending OTP...' : 'Send Verification Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-3.5">
              <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
                OTP sent to <span className="font-semibold text-slate-900">{phoneNumber}</span>
              </div>
              <div>
                <label htmlFor="auth-otp" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  6-Digit Verification Code
                </label>
                <input
                  id="auth-otp"
                  type="text"
                  inputMode="numeric"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                {busy ? 'Verifying...' : 'Verify & Sign In'}
              </button>

              <button
                type="button"
                onClick={() => {
                  clearAuthError();
                  cleanupRecaptcha();
                  setConfirmationResult(null);
                  setOtpCode('');
                }}
                className="w-full text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Use a different phone number
              </button>
            </form>
          )}

          <div ref={recaptchaContainerRef} />
        </div>
      )}
    </div>
  );
}
