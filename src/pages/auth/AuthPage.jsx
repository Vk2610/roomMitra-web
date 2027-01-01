import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import React, { useEffect, useState } from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as api from '../../features/auth/api/authApi';
import { GOOGLE_CLIENT_ID } from '../../lib/env';
import { ApiError } from '../../lib/graphqlClient';
import { isValidIndianPhone, sanitizeIndianPhone } from '../../lib/validation';
function getPasswordStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
}
export function AuthPage() {
  const {
    city,
    user,
    authMode,
    setAuthMode,
    authDraft,
    setAuthDraft,
    completeAuth,
    updateLocalUser,
    handleLocalSessionClear,
    runWithLoader,
    navigateBack,
    navigateTo,
    showToast,
  } = useAppState();
  // 'auth' | 'verify-email' | 'forgot-step1' | 'forgot-step2'
  const [view, setView] = useState(() => (authMode === 'verify-email' ? 'verify-email' : 'auth'));
  const fullName = authDraft.fullName;
  const phone = authDraft.phone;
  const email = authDraft.email;
  const password = authDraft.password;
  const acceptedTerms = Boolean(authDraft.acceptedTerms);
  const acceptedPrivacy = Boolean(authDraft.acceptedPrivacy);
  const allConsentsAccepted = acceptedTerms && acceptedPrivacy;
  const setDraftField = (field, value) =>
    setAuthDraft((prev) => ({ ...prev, [field]: value }));
  const setFullName = (val) => setDraftField('fullName', val);
  const setPhone = (val) => setDraftField('phone', val);
  const setEmail = (val) => setDraftField('email', val);
  const setPassword = (val) => setDraftField('password', val);
  const setAcceptedTerms = (val) => setDraftField('acceptedTerms', Boolean(val));
  const setAcceptedPrivacy = (val) => setDraftField('acceptedPrivacy', Boolean(val));
  const [pendingEmail, setPendingEmail] = useState(() => authDraft.email || '');
  const [showPass, setShowPass] = useState(false);
  // Email OTP (6 digits)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [emailCooldown, setEmailCooldown] = useState(0);
  // Forgot Password (6-digit email OTP)
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [resetCooldown, setResetCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [duplicateEmailHint, setDuplicateEmailHint] = useState(false);
  const isSignUp = authMode === 'signup';
  useEffect(() => {
    if (authMode === 'verify-email') {
      setView('verify-email');
      if (user?.email) {
        setPendingEmail(user.email);
      }
      setOtpDigits(['', '', '', '', '', '']);
      setEmailCooldown(60);
    }
  }, [authMode, user?.email]);
  useEffect(() => {
    if (emailCooldown <= 0) return;
    const t = setTimeout(() => setEmailCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [emailCooldown]);
  useEffect(() => {
    if (resetCooldown <= 0) return;
    const t = setTimeout(() => setResetCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [resetCooldown]);
  const applyOtpDigits = (rawValue, startIndex = 0) => {
    const cleanDigits = String(rawValue || '')
      .replace(/\D/g, '')
      .slice(0, 6);
    if (!cleanDigits) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[startIndex] = '';
        return next;
      });
      return;
    }
    if (cleanDigits.length > 1) {
      setOtpDigits(Array.from({ length: 6 }, (_, i) => cleanDigits[i] || ''));
      const nextFocus = Math.min(cleanDigits.length - 1, 5);
      document.getElementById(`otp-box-${nextFocus}`)?.focus();
      return;
    }
    setOtpDigits((prev) => {
      const next = [...prev];
      next[startIndex] = cleanDigits;
      return next;
    });
    if (startIndex < 5) {
      document.getElementById(`otp-box-${startIndex + 1}`)?.focus();
    }
  };
  const handleOtpChange = (index, val) => {
    applyOtpDigits(val, index);
  };
  const handleOtpPaste = (index, e) => {
    const pasted = e.clipboardData?.getData('text') || '';
    const digitsOnly = pasted.replace(/\D/g, '');
    if (!digitsOnly) return;
    e.preventDefault();
    if (digitsOnly.length >= 2 || index === 0) {
      const clipped = digitsOnly.slice(0, 6);
      setOtpDigits(Array.from({ length: 6 }, (_, i) => clipped[i] || ''));
      const focusIdx = Math.min(clipped.length - 1, 5);
      document.getElementById(`otp-box-${focusIdx}`)?.focus();
    } else {
      applyOtpDigits(digitsOnly, index);
    }
  };
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      const prevEl = document.getElementById(`otp-box-${index - 1}`);
      if (prevEl) prevEl.focus();
    }
  };
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setDuplicateEmailHint(false);
    if (isSignUp) {
      if (fullName.trim().length < 2 || fullName.trim().length > 120) {
        setErrorMsg('Full name must be between 2 and 120 characters.');
        return;
      }
      const cleanPhone = sanitizeIndianPhone(phone);
      if (!isValidIndianPhone(cleanPhone)) {
        setErrorMsg('Enter a valid 10-digit Indian mobile number starting with 6–9.');
        return;
      }
      if (password.length < 8 || password.length > 72) {
        setErrorMsg('Password must be 8 to 72 characters.');
        return;
      }
      if (!acceptedTerms || !acceptedPrivacy) {
        setErrorMsg(
          'Please tick both checkboxes to confirm you are 18+, agree to the Terms of Use, and have read the Privacy Policy.',
        );
        return;
      }
    }
    setLoading(true);
    try {
      if (isSignUp) {
        const cleanPhone = sanitizeIndianPhone(phone);
        const cleanEmail = email.trim().toLowerCase();
        // Registration auto-dispatches Welcome Email + initial 6-digit Email Verification OTP
        const payload = await runWithLoader(
          () =>
            api.registerAccount({
              name: fullName.trim(),
              email: cleanEmail,
              phone: cleanPhone,
              password,
              profilePictureUrl: null,
            }),
          450,
        );
        const alreadyVerified = Boolean(payload?.user?.emailVerified);
        await completeAuth(
          payload,
          alreadyVerified
            ? `Welcome to RoomMitra, ${payload.user.name}!`
            : `Account created! We sent a verification code & welcome email to ${payload.user.email || cleanEmail}.`,
          { stayOnAuth: !alreadyVerified },
        );
        if (!alreadyVerified) {
          setPendingEmail(payload.user.email || cleanEmail);
          setOtpDigits(['', '', '', '', '', '']);
          setEmailCooldown(60);
          setView('verify-email');
        }
      } else {
        const cleanEmail = email.trim().toLowerCase();
        const payload = await runWithLoader(
          () => api.loginUser(cleanEmail, password),
          450,
        );
        const alreadyVerified = Boolean(payload?.user?.emailVerified);
        await completeAuth(
          payload,
          alreadyVerified
            ? `Welcome back, ${payload.user.name}!`
            : 'Please verify your email address to continue.',
          { stayOnAuth: !alreadyVerified },
        );
        if (!alreadyVerified) {
          setPendingEmail(payload.user.email || cleanEmail);
          setOtpDigits(['', '', '', '', '', '']);
          setEmailCooldown(0);
          setView('verify-email');
        }
      }
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === 'DUPLICATE_REQUEST') {
        setDuplicateEmailHint(true);
      }
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };
  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setErrorMsg('Enter the complete 6-digit verification code.');
      return;
    }
    setLoading(true);
    try {
      await runWithLoader(() => api.verifyEmailOtp(code), 400);
      if (user) {
        updateLocalUser({ ...user, emailVerified: true });
      }
      showToast('Email verified successfully!');
      navigateTo('home', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid or expired verification code.');
      setOtpDigits(['', '', '', '', '', '']);
      document.getElementById('otp-box-0')?.focus();
    } finally {
      setLoading(false);
    }
  };
  const handleResendEmailOtp = async () => {
    if (emailCooldown > 0) return;
    setErrorMsg('');
    setLoading(true);
    try {
      await api.requestEmailOtp();
      setEmailCooldown(60);
      showToast(`Verification code resent to ${pendingEmail || email || user?.email || 'your email'}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not resend verification code.');
    } finally {
      setLoading(false);
    }
  };
  const handleForgotStep1 = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!resetEmail.trim().includes('@')) {
      setErrorMsg('Enter your registered email address.');
      return;
    }
    setLoading(true);
    try {
      await runWithLoader(() => api.requestPasswordReset(resetEmail.trim().toLowerCase()), 400);
      setResetCooldown(60);
      setView('forgot-step2');
      showToast('If an account exists, a 6-digit reset OTP was sent.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not send reset OTP.');
    } finally {
      setLoading(false);
    }
  };
  const handleForgotStep2 = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!/^\d{6}$/.test(resetOtp.trim())) {
      setErrorMsg('Enter the 6-digit reset code.');
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 72) {
      setErrorMsg('New password must be 8 to 72 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await runWithLoader(
        () => api.resetPassword(resetEmail.trim().toLowerCase(), resetOtp.trim(), newPassword),
        450,
      );
      if (user) {
        handleLocalSessionClear?.('LOGOUT', true);
      }
      setAuthMode('signin');
      setEmail(resetEmail.trim().toLowerCase());
      setPassword('');
      setResetOtp('');
      setNewPassword('');
      setConfirmNewPassword('');
      setView('auth');
      showToast('Password updated! All active sessions signed out—please log in.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };
  const handleGoogleSuccess = async (credentialResponse) => {
    setErrorMsg('');
    setDuplicateEmailHint(false);
    if (isSignUp && !allConsentsAccepted) {
      setErrorMsg(
        'Please tick both checkboxes above to agree to the Terms of Use and Privacy Policy before continuing with Google.',
      );
      return;
    }
    const idToken = credentialResponse?.credential;
    if (!idToken) {
      setErrorMsg('Google did not return an ID token. Please try again.');
      return;
    }
    setLoading(true);
    try {
      const payload = await runWithLoader(() => api.continueWithGoogle(idToken), 450);
      await completeAuth(
        payload,
        `Welcome to RoomMitra, ${payload.user.name}!`,
        { stayOnAuth: false },
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const handleGoogleError = () => {
    setErrorMsg('Google Sign-In was cancelled or failed. Please try again.');
  };
  const openLegalPolicy = (e, screen) => {
    e.preventDefault();
    e.stopPropagation();
    navigateTo(screen);
  };
  const strength = getPasswordStrength(view === 'forgot-step2' ? newPassword : password);
  return (
    <div className="workspace">
      <div className="market-width auth-layout">
        <div className="auth-nav">
          <button type="button" onClick={navigateBack} className="market-link">
            <ArrowLeft size={18} /> Back
          </button>
          <span>{city ? `${city} · Verified` : 'Verified'}</span>
        </div>
        <div className="auth-guide">
          <p>One account for Web &amp; Mobile App</p>
          <div className="space-y-2.5">
            <h1 className="text-2xl font-bold tracking-tight">
              {view === 'verify-email'
                ? 'Verify your email address.'
                : view.startsWith('forgot')
                  ? 'Recover your RoomMitra account.'
                  : isSignUp
                    ? 'Join RoomMitra and skip brokers forever.'
                    : 'Welcome back to verified student stays.'}
            </h1>
            <p className="text-sm text-[#525c59] leading-relaxed">
              One flexible role-free account: browse rooms, post as Owner or Tenant per listing,
              schedule visits, and chat live.
            </p>
          </div>
          <div className="space-y-3 pt-2">
            {[
              'Zero brokerage — connect directly with owners & tenants',
              'Instant site-visit alerts & real-time STOMP Inbox',
              'Post rooms as Owner/Tenant or list a Mess per post',
            ].map((pt) => (
              <div key={pt} className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-lg bg-white text-[#1c2423] flex items-center justify-center shrink-0 mt-0.5">
                  <Check size={16} />
                </span>
                <p className="text-sm text-[#525c59]">{pt}</p>
              </div>
            ))}
          </div>
          <div className="auth-verification">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-white text-[#1c2423] flex items-center justify-center shrink-0">
                <ShieldCheck size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold">Electricity-Bill Verified</p>
                <p className="text-xs text-[#606866]">
                  Owner verification bills are stored privately
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-white text-[#0f513c] text-[11px] font-bold shrink-0">
              Verified Host Docs
            </span>
          </div>
        </div>
        <div className="auth-fields">
          <div className="space-y-5">
            {view === 'auth' && (
              <>
                <div className="line-tabs">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setAuthMode('signin');
                      setErrorMsg('');
                      setDuplicateEmailHint(false);
                    }}
                    aria-pressed={!isSignUp}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setAuthMode('signup');
                      setErrorMsg('');
                      setDuplicateEmailHint(false);
                    }}
                    aria-pressed={isSignUp}
                  >
                    Sign Up
                  </button>
                </div>
                <div>
                  <h2 className="text-[22px] sm:text-[24px] font-bold text-[#1c2423] tracking-tight">
                    {isSignUp ? 'Create your RoomMitra account' : 'Log in to RoomMitra'}
                  </h2>
                  <p className="text-[14px] text-[#606866] mt-0.5">
                    {isSignUp
                      ? 'Role-free & city-free — choose Owner or Tenant per listing later'
                      : 'Access your saved rooms, visits, and live Inbox'}
                  </p>
                </div>
                {errorMsg && (
                  <div role="alert" className="form-error">
                    <p>{errorMsg}</p>
                    {duplicateEmailHint && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('signin');
                          setErrorMsg('');
                          setDuplicateEmailHint(false);
                        }}
                        className="text-[13px] font-bold underline text-[#1c2423]"
                      >
                        Switch to Log In with {email} <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                )}
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {isSignUp && (
                    <div>
                      <label className="block text-[14px] font-semibold text-[#1c2423] mb-1.5">
                        Full Name *
                      </label>
                      <div className="h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus-within:border-brand flex items-center gap-2">
                        <UserRound size={17} className="text-[#606866] shrink-0" />
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Rohan Kulkarni"
                          className="flex-1 bg-transparent text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="block text-[14px] font-semibold text-[#1c2423] mb-1.5">
                      Email Address *
                    </label>
                    <div className="h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus-within:border-brand flex items-center gap-2">
                      <Mail size={17} className="text-[#606866] shrink-0" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="flex-1 bg-transparent text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  {isSignUp && (
                    <div>
                      <label className="block text-[14px] font-semibold text-[#1c2423] mb-1.5">
                        Mobile Number (+91) *
                      </label>
                      <div className="h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus-within:border-brand flex items-center gap-2">
                        <Phone size={17} className="text-[#606866] shrink-0" />
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="9822011223"
                          className="flex-1 bg-transparent text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[14px] font-semibold text-[#1c2423]">
                        Password *
                      </label>
                      {!isSignUp && (
                        <button
                          type="button"
                          onClick={() => {
                            setResetEmail(email);
                            setErrorMsg('');
                            setView('forgot-step1');
                          }}
                          className="text-[13px] font-semibold text-[#525c59] underline hover:text-[#1c2423]"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus-within:border-brand flex items-center gap-2">
                      <LockKeyhole size={17} className="text-[#606866] shrink-0" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={isSignUp ? 8 : 1}
                        maxLength={72}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isSignUp ? 'Min 8 characters' : 'Enter your password'}
                        className="flex-1 bg-transparent text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((p) => !p)}
                        aria-label="Toggle password visibility"
                        aria-pressed={showPass}
                        className="text-[#606866] hover:text-[#1c2423]"
                      >
                        {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {isSignUp && password.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <div className="grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 4].map((bar) => (
                            <div
                              key={bar}
                              className={`h-1.5 rounded-lg transition-colors ${
                                strength >= bar ? 'bg-brand' : 'bg-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[12px] text-[#606866]">
                          {strength <= 1
                            ? 'Weak — use 8+ chars with numbers & symbols'
                            : strength <= 3
                              ? 'Good — add uppercase or symbol for stronger security'
                              : 'Strong password'}
                        </p>
                      </div>
                    )}
                  </div>
                  {isSignUp && (
                    <div className="auth-consent-list">
                      <div className="auth-consent-item">
                        <input
                          id="auth-terms-consent"
                          type="checkbox"
                          checked={acceptedTerms}
                          onChange={(e) => {
                            setAcceptedTerms(e.target.checked);
                            if (e.target.checked && acceptedPrivacy && errorMsg) {
                              setErrorMsg('');
                            }
                          }}
                          aria-required="true"
                          aria-invalid={Boolean(errorMsg && !acceptedTerms)}
                        />
                        <label htmlFor="auth-terms-consent">
                          I am 18 or older and I agree to the{' '}
                          <button type="button" onClick={(e) => openLegalPolicy(e, 'terms')}>
                            Terms of Use
                          </button>
                          .
                        </label>
                      </div>
                      <div className="auth-consent-item">
                        <input
                          id="auth-privacy-consent"
                          type="checkbox"
                          checked={acceptedPrivacy}
                          onChange={(e) => {
                            setAcceptedPrivacy(e.target.checked);
                            if (acceptedTerms && e.target.checked && errorMsg) {
                              setErrorMsg('');
                            }
                          }}
                          aria-required="true"
                          aria-invalid={Boolean(errorMsg && !acceptedPrivacy)}
                        />
                        <label htmlFor="auth-privacy-consent">
                          I have read the{' '}
                          <button type="button" onClick={(e) => openLegalPolicy(e, 'privacy')}>
                            Privacy Policy
                          </button>
                          .
                        </label>
                      </div>
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover active:scale-[0.98] transition-all disabled:opacity-60"
                  >
                    {loading
                      ? 'Please wait…'
                      : isSignUp
                        ? 'Create Account'
                        : 'Log In'}
                  </button>
                </form>
                {GOOGLE_CLIENT_ID && (
                  <>
                    <div className="relative flex items-center py-1">
                      <div className="flex-1 border-t border-[#e3e6e5]" />
                      <span className="px-3 text-[12px] font-semibold uppercase tracking-wider text-[#606866]">
                        or
                      </span>
                      <div className="flex-1 border-t border-[#e3e6e5]" />
                    </div>
                    <div className="relative w-full flex justify-center">
                      <div
                        className={
                          loading || (isSignUp && !allConsentsAccepted)
                            ? 'pointer-events-none opacity-60'
                            : ''
                        }
                      >
                        <GoogleLogin
                          onSuccess={handleGoogleSuccess}
                          onError={handleGoogleError}
                          text={isSignUp ? 'signup_with' : 'continue_with'}
                          shape="rectangular"
                          size="large"
                          width="360"
                        />
                      </div>
                      {isSignUp && !allConsentsAccepted && !loading && (
                        <button
                          type="button"
                          onClick={() =>
                            setErrorMsg(
                              'Please tick both checkboxes above to agree to the Terms of Use and Privacy Policy before signing up with Google.',
                            )
                          }
                          aria-label="Agree to the Terms of Use and Privacy Policy before signing up with Google"
                          className="absolute inset-0 z-10 cursor-pointer bg-transparent"
                        />
                      )}
                    </div>
                    {isSignUp ? (
                      !allConsentsAccepted && (
                        <p className="text-center text-[12px] text-[#606866]">
                          Tick both checkboxes above to enable email or Google sign-up.
                        </p>
                      )
                    ) : (
                      <p className="text-center text-[12px] leading-relaxed text-[#606866]">
                        Continuing with Google may create a new account if you don&apos;t have one.
                        By continuing, you confirm you are 18 or older, agree to the{' '}
                        <button
                          type="button"
                          onClick={(e) => openLegalPolicy(e, 'terms')}
                          className="font-semibold text-[#0f513c] underline underline-offset-2 hover:text-[#093927]"
                        >
                          Terms of Use
                        </button>{' '}
                        and have read the{' '}
                        <button
                          type="button"
                          onClick={(e) => openLegalPolicy(e, 'privacy')}
                          className="font-semibold text-[#0f513c] underline underline-offset-2 hover:text-[#093927]"
                        >
                          Privacy Policy
                        </button>
                        .
                      </p>
                    )}
                  </>
                )}
              </>
            )}
            {/* 6-DIGIT EMAIL OTP VERIFICATION (SIGNUP / PROFILE VERIFY) */}
            {view === 'verify-email' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[22px] sm:text-[24px] font-bold text-[#1c2423] tracking-tight">
                    Verify Your Email
                  </h2>
                  <p className="text-[14px] text-[#606866] mt-1 leading-relaxed">
                    We sent a 6-digit verification code to{' '}
                    <span className="font-semibold text-[#1c2423]">
                      {pendingEmail || email || user?.email || 'your email'}
                    </span>
                    . Check Spam/Promotions if you don&apos;t see it.
                  </p>
                  <p className="text-[12px] text-[#606866] mt-1">Code expires in 15 minutes.</p>
                </div>
                {errorMsg && (
                  <div role="alert" className="form-error">
                    {errorMsg}
                  </div>
                )}
                <form onSubmit={handleVerifyEmailOtp} className="space-y-5">
                  <div className="grid grid-cols-6 gap-2 sm:gap-3">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        aria-label={`Verification code digit ${idx + 1}`}
                        id={`otp-box-${idx}`}
                        type="text"
                        inputMode="numeric"
                        autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                        maxLength={6}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onPaste={(e) => handleOtpPaste(idx, e)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="h-12 py-3 text-center text-[20px] font-bold text-[#1c2423] bg-[#f7f8f8] border-2 border-[#c6cfcb] focus:border-brand rounded-lg focus:outline-none"
                      />
                    ))}
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover disabled:opacity-60"
                  >
                    {loading ? 'Verifying…' : 'Verify Email'}
                  </button>
                </form>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[13px]">
                    <button
                      type="button"
                      disabled={emailCooldown > 0 || loading}
                      onClick={handleResendEmailOtp}
                      className="font-semibold text-[#1c2423] underline disabled:opacity-40"
                    >
                      {emailCooldown > 0 ? `Resend Code in ${emailCooldown}s` : 'Resend Code'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleLocalSessionClear?.('LOGOUT', true);
                      setAuthMode('signin');
                      setView('auth');
                    }}
                    className="w-full h-10 text-[13px] font-semibold text-[#525c59] hover:text-[#1c2423]"
                  >
                    Use a different account
                  </button>
                </div>
              </div>
            )}
            {/* FORGOT PASSWORD STEP 1: REQUEST EMAIL OTP */}
            {view === 'forgot-step1' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[22px] sm:text-[24px] font-bold text-[#1c2423] tracking-tight">
                    Forgot Password
                  </h2>
                  <p className="text-[14px] text-[#606866] mt-1">
                    We will send a 6-digit reset OTP to your registered email.
                  </p>
                </div>
                {errorMsg && (
                  <div role="alert" className="form-error">
                    {errorMsg}
                  </div>
                )}
                <form onSubmit={handleForgotStep1} className="space-y-4">
                  <div className="h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus-within:border-brand flex items-center gap-2">
                    <Mail size={17} className="text-[#606866] shrink-0" />
                    <input
                      type="email"
                      required
                      aria-label="Registered email address"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="Registered email address"
                      className="flex-1 bg-transparent text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover disabled:opacity-60"
                  >
                    {loading ? 'Sending…' : 'Send 6-Digit Reset OTP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setView('auth');
                    }}
                    className="w-full h-10 text-[14px] font-semibold text-[#525c59] hover:text-[#1c2423]"
                  >
                    Back to Log In
                  </button>
                </form>
              </div>
            )}
            {/* FORGOT PASSWORD STEP 2: VERIFY EMAIL OTP + NEW PASSWORD */}
            {view === 'forgot-step2' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[22px] sm:text-[24px] font-bold text-[#1c2423] tracking-tight">
                    Reset Password
                  </h2>
                  <p className="text-[14px] text-[#606866] mt-1">
                    If an account exists for{' '}
                    <span className="font-semibold text-[#1c2423]">{resetEmail}</span>, a 6-digit
                    OTP was sent. Check Spam/Promotions if you don&apos;t see it.
                  </p>
                  <p className="text-[12px] text-[#606866] mt-1">
                    All active sessions will be signed out once your password is changed.
                  </p>
                </div>
                {errorMsg && (
                  <div role="alert" className="form-error">
                    {errorMsg}
                  </div>
                )}
                <form onSubmit={handleForgotStep2} className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[13px] font-semibold text-[#1c2423]">
                        6-Digit Email OTP *
                      </label>
                      <button
                        type="button"
                        disabled={resetCooldown > 0 || loading}
                        onClick={handleForgotStep1}
                        className="text-[12px] font-semibold text-gray-700 underline disabled:opacity-40"
                      >
                        {resetCooldown > 0 ? `Resend in ${resetCooldown}s` : 'Resend OTP'}
                      </button>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={resetOtp}
                      onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456"
                      className="w-full h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus:border-brand text-[16px] font-bold tracking-widest text-[#1c2423] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#1c2423] mb-1.5">
                      New Password *
                    </label>
                    <div className="h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus-within:border-brand flex items-center gap-2">
                      <LockKeyhole size={17} className="text-[#606866] shrink-0" />
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        required
                        minLength={8}
                        maxLength={72}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 8 characters"
                        className="flex-1 bg-transparent text-[15px] font-medium text-[#1c2423] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Toggle new password visibility"
                        aria-pressed={showNewPass}
                        onClick={() => setShowNewPass((p) => !p)}
                        className="text-[#606866] hover:text-[#1c2423]"
                      >
                        {showNewPass ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {newPassword.length > 0 && (
                      <div className="grid grid-cols-4 gap-1.5 mt-2">
                        {[1, 2, 3, 4].map((bar) => (
                          <div
                            key={bar}
                            className={`h-1.5 rounded-lg ${
                              strength >= bar ? 'bg-brand' : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#1c2423] mb-1.5">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus:border-brand text-[15px] font-medium text-[#1c2423] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover disabled:opacity-60"
                  >
                    {loading ? 'Updating…' : 'Reset Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setView('auth');
                    }}
                    className="w-full h-10 text-[14px] font-semibold text-[#525c59] hover:text-[#1c2423]"
                  >
                    Back to Log In
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
