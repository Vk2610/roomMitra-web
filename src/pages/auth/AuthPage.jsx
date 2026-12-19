import React, { useEffect, useState } from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as api from '../../features/auth/api/authApi';
import { ApiError } from '../../lib/graphqlClient';
import { AnimatedLogoSlot } from '../../components/ui/RoomVisual';
import {
  ArrowLeftIcon,
  CheckIcon,
  EyeIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  ShieldIcon,
  UserIcon,
} from '../../components/ui/Icons';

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
    completeAuth,
    updateLocalUser,
    runWithLoader,
    navigateBack,
    navigateTo,
    showToast,
  } = useAppState();

  // 'auth' | 'verify-phone' | 'forgot-step1' | 'forgot-step2'
  const [view, setView] = useState(() => (authMode === 'verify-phone' ? 'verify-phone' : 'auth'));
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Phone OTP (6 digits)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [phoneCooldown, setPhoneCooldown] = useState(0);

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
    if (authMode === 'verify-phone') {
      setView('verify-phone');
      if (user?.phone) setPhone(user.phone);
      setPhoneCooldown(60);
    } else if (view === 'verify-phone' && authMode !== 'verify-phone') {
      setView('auth');
    }
  }, [authMode, user?.phone]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phoneCooldown <= 0) return;
    const t = setTimeout(() => setPhoneCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [phoneCooldown]);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const t = setTimeout(() => setResetCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [resetCooldown]);

  const handleOtpChange = (index, val) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (clean && index < 5) {
      const nextEl = document.getElementById(`otp-box-${index + 1}`);
      if (nextEl) nextEl.focus();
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
      const cleanPhone = phone.replace(/\s+/g, '');
      if (!/^(\+91)?[6-9][0-9]{9}$/.test(cleanPhone)) {
        setErrorMsg('Enter a valid 10-digit Indian mobile number starting with 6–9.');
        return;
      }
      if (password.length < 8 || password.length > 72) {
        setErrorMsg('Password must be 8 to 72 characters.');
        return;
      }
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const cleanPhone = phone.replace(/\s+/g, '');
        const payload = await runWithLoader(
          () =>
            api.registerAccount({
              name: fullName.trim(),
              email: email.trim().toLowerCase(),
              phone: cleanPhone,
              password,
              profilePictureUrl: null,
            }),
          450
        );
        // Registration auto-issues 6-digit phone OTP -> keep on AuthPage to verify phone
        await completeAuth(
          payload,
          `Account created! Verify the 6-digit OTP sent to ${payload.user.phone || cleanPhone}.`,
          { stayOnAuth: true }
        );
        setPhone(payload.user.phone || cleanPhone);
        setOtpDigits(['', '', '', '', '', '']);
        setPhoneCooldown(60);
        setView('verify-phone');
      } else {
        const payload = await runWithLoader(
          () => api.loginUser(email.trim().toLowerCase(), password),
          450
        );
        await completeAuth(payload, `Welcome back, ${payload.user.name}!`);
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

  const handleVerifyPhoneOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setErrorMsg('Enter the complete 6-digit OTP.');
      return;
    }
    const targetPhone = phone || user?.phone || '';
    setLoading(true);
    try {
      await runWithLoader(() => api.verifyPhoneOtp(targetPhone, code), 400);
      if (user) {
        updateLocalUser({ ...user, phoneVerified: true });
      }
      showToast('Phone verified successfully!');
      navigateTo('home', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid or expired OTP.');
      setOtpDigits(['', '', '', '', '', '']);
      document.getElementById('otp-box-0')?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendPhoneOtp = async () => {
    if (phoneCooldown > 0) return;
    setErrorMsg('');
    setLoading(true);
    try {
      await api.requestPhoneOtp(phone || user?.phone || undefined);
      setPhoneCooldown(60);
      showToast('A 6-digit OTP has been sent.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not resend OTP.');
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
        450
      );
      setAuthMode('signin');
      setEmail(resetEmail.trim().toLowerCase());
      setPassword('');
      setResetOtp('');
      setNewPassword('');
      setConfirmNewPassword('');
      setView('auth');
      showToast('Password updated! Log in with your new password.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(view === 'forgot-step2' ? newPassword : password);

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-70px)] w-full px-3.5 sm:px-6 lg:px-8 xl:px-12 py-6 sm:py-10 flex items-center justify-center">
      <div className="w-full bg-white rounded-[28px] border border-gray-200 shadow-[0_20px_54px_-18px_rgba(24,24,27,0.14)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN: ARCHITECTURAL BRAND & TRUST PANEL */}
        <div className="lg:col-span-5 bg-gray-900 text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 12px)',
            }}
          />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={navigateBack}
                className="h-10 px-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <ArrowLeftIcon size={16} />
                <span>Back</span>
              </button>

              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[12px] font-semibold text-gray-200">
                {city} · Verified
              </span>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <AnimatedLogoSlot size="md" />
              <div>
                <p className="text-[20px] font-extrabold tracking-tight leading-none">RoomMitra</p>
                <p className="text-[12.5px] text-gray-400 mt-1">
                  One account for Web &amp; Mobile App
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-[26px] sm:text-[32px] font-extrabold tracking-tight leading-[1.12]">
                {view === 'verify-phone'
                  ? 'Verify your mobile number.'
                  : view.startsWith('forgot')
                  ? 'Recover your RoomMitra account.'
                  : isSignUp
                  ? 'Join RoomMitra and skip brokers forever.'
                  : 'Welcome back to verified student stays.'}
              </h1>
              <p className="text-[14px] text-gray-300 leading-relaxed">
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
                <div key={pt} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-white text-gray-900 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckIcon size={12} />
                  </span>
                  <p className="text-[13.5px] text-gray-200">{pt}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 hidden sm:block">
            <div className="float-banner rounded-[20px] bg-white/10 backdrop-blur border border-white/20 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-white text-gray-900 flex items-center justify-center shrink-0">
                  <ShieldIcon size={20} />
                </span>
                <div>
                  <p className="text-[14px] font-bold text-white">Electricity-Bill Verified</p>
                  <p className="text-[12px] text-gray-300">
                    Owner verification bills are stored privately
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white text-gray-900 text-[11px] font-bold shrink-0">
                ★ 4.8
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: INTERACTIVE AUTHENTICATION FORM */}
        <div className="lg:col-span-7 p-5 sm:p-8 lg:p-12 flex flex-col justify-center">
          <div className="w-full max-w-[520px] mx-auto space-y-5">
            {view === 'auth' && (
              <>
                <div className="p-1.5 rounded-full bg-gray-100 border border-gray-200 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setErrorMsg('');
                      setDuplicateEmailHint(false);
                    }}
                    className={`h-11 rounded-full text-[14px] font-semibold transition-all ${
                      !isSignUp
                        ? 'bg-gray-900 text-white shadow-sm'
                        : 'text-gray-700 hover:text-gray-900'
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setErrorMsg('');
                      setDuplicateEmailHint(false);
                    }}
                    className={`h-11 rounded-full text-[14px] font-semibold transition-all ${
                      isSignUp
                        ? 'bg-gray-900 text-white shadow-sm'
                        : 'text-gray-700 hover:text-gray-900'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                <div>
                  <h2 className="text-[22px] sm:text-[24px] font-bold text-gray-900 tracking-tight">
                    {isSignUp ? 'Create your RoomMitra account' : 'Log in to RoomMitra'}
                  </h2>
                  <p className="text-[13.5px] text-gray-500 mt-0.5">
                    {isSignUp
                      ? 'Role-free & city-free — choose Owner or Tenant per listing later'
                      : 'Access your saved rooms, visits, and live Inbox'}
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3.5 rounded-[16px] bg-gray-100 border border-gray-900 text-[13px] font-semibold text-gray-900 space-y-2">
                    <p>{errorMsg}</p>
                    {duplicateEmailHint && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('signin');
                          setErrorMsg('');
                          setDuplicateEmailHint(false);
                        }}
                        className="text-[12.5px] font-bold underline text-gray-900"
                      >
                        Switch to Log In with {email} →
                      </button>
                    )}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {isSignUp && (
                    <div>
                      <label className="block text-[13.5px] font-semibold text-gray-900 mb-1.5">
                        Full Name *
                      </label>
                      <div className="h-12 px-4 rounded-full bg-gray-50 border border-gray-300 focus-within:border-gray-900 flex items-center gap-2.5">
                        <UserIcon size={17} className="text-gray-500 shrink-0" />
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Rohan Kulkarni"
                          className="flex-1 bg-transparent text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[13.5px] font-semibold text-gray-900 mb-1.5">
                      Email Address *
                    </label>
                    <div className="h-12 px-4 rounded-full bg-gray-50 border border-gray-300 focus-within:border-gray-900 flex items-center gap-2.5">
                      <MailIcon size={17} className="text-gray-500 shrink-0" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="flex-1 bg-transparent text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {isSignUp && (
                    <div>
                      <label className="block text-[13.5px] font-semibold text-gray-900 mb-1.5">
                        Mobile Number (+91) *
                      </label>
                      <div className="h-12 px-4 rounded-full bg-gray-50 border border-gray-300 focus-within:border-gray-900 flex items-center gap-2.5">
                        <PhoneIcon size={17} className="text-gray-500 shrink-0" />
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="9822011223"
                          className="flex-1 bg-transparent text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[13.5px] font-semibold text-gray-900">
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
                          className="text-[12.5px] font-semibold text-gray-600 underline hover:text-gray-900"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="h-12 px-4 rounded-full bg-gray-50 border border-gray-300 focus-within:border-gray-900 flex items-center gap-2.5">
                      <LockIcon size={17} className="text-gray-500 shrink-0" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={isSignUp ? 8 : 1}
                        maxLength={72}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isSignUp ? 'Min 8 characters' : 'Enter your password'}
                        className="flex-1 bg-transparent text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((p) => !p)}
                        aria-label="Toggle password visibility"
                        className="text-gray-500 hover:text-gray-900"
                      >
                        <EyeIcon size={17} />
                      </button>
                    </div>

                    {isSignUp && password.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <div className="grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 4].map((bar) => (
                            <div
                              key={bar}
                              className={`h-1.5 rounded-full transition-colors ${
                                strength >= bar ? 'bg-gray-900' : 'bg-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[11.5px] text-gray-500">
                          {strength <= 1
                            ? 'Weak — use 8+ chars with numbers & symbols'
                            : strength <= 3
                            ? 'Good — add uppercase or symbol for stronger security'
                            : 'Strong password'}
                        </p>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-60"
                  >
                    {loading
                      ? 'Please wait…'
                      : isSignUp
                      ? 'Create Account & Verify Phone'
                      : 'Log In'}
                  </button>
                </form>
              </>
            )}

            {/* 6-DIGIT PHONE OTP VERIFICATION */}
            {view === 'verify-phone' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[22px] sm:text-[24px] font-bold text-gray-900 tracking-tight">
                    Verify Mobile Number
                  </h2>
                  <p className="text-[13.5px] text-gray-500 mt-1">
                    Enter the 6-digit OTP sent to{' '}
                    <span className="font-semibold text-gray-900">
                      {phone || user?.phone || 'your mobile'}
                    </span>
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3.5 rounded-[16px] bg-gray-100 border border-gray-900 text-[13px] font-semibold text-gray-900">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleVerifyPhoneOtp} className="space-y-5">
                  <div className="grid grid-cols-6 gap-2 sm:gap-3">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        id={`otp-box-${idx}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="h-13 py-3 text-center text-[20px] font-bold text-gray-900 bg-gray-50 border-2 border-gray-300 focus:border-gray-900 rounded-[14px] focus:outline-none"
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 disabled:opacity-60"
                  >
                    {loading ? 'Verifying…' : 'Verify & Continue'}
                  </button>
                </form>

                <div className="flex items-center justify-between text-[13px]">
                  <button
                    type="button"
                    disabled={phoneCooldown > 0 || loading}
                    onClick={handleResendPhoneOtp}
                    className="font-semibold text-gray-900 underline disabled:opacity-40"
                  >
                    {phoneCooldown > 0 ? `Resend OTP in ${phoneCooldown}s` : 'Resend OTP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('home', { replace: true })}
                    className="font-semibold text-gray-500 hover:text-gray-900"
                  >
                    Skip for now →
                  </button>
                </div>
              </div>
            )}

            {/* FORGOT PASSWORD STEP 1: REQUEST EMAIL OTP */}
            {view === 'forgot-step1' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[22px] sm:text-[24px] font-bold text-gray-900 tracking-tight">
                    Forgot Password
                  </h2>
                  <p className="text-[13.5px] text-gray-500 mt-1">
                    We will send a 6-digit reset OTP to your registered email.
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3.5 rounded-[16px] bg-gray-100 border border-gray-900 text-[13px] font-semibold text-gray-900">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleForgotStep1} className="space-y-4">
                  <div className="h-12 px-4 rounded-full bg-gray-50 border border-gray-300 focus-within:border-gray-900 flex items-center gap-2.5">
                    <MailIcon size={17} className="text-gray-500 shrink-0" />
                    <input
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="Registered email address"
                      className="flex-1 bg-transparent text-[14.5px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 disabled:opacity-60"
                  >
                    {loading ? 'Sending…' : 'Send 6-Digit Reset OTP'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setView('auth');
                    }}
                    className="w-full h-10 text-[13.5px] font-semibold text-gray-600 hover:text-gray-900"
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
                  <h2 className="text-[22px] sm:text-[24px] font-bold text-gray-900 tracking-tight">
                    Reset Password
                  </h2>
                  <p className="text-[13.5px] text-gray-500 mt-1">
                    If an account exists for <span className="font-semibold text-gray-900">{resetEmail}</span>, a 6-digit OTP was sent.
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3.5 rounded-[16px] bg-gray-100 border border-gray-900 text-[13px] font-semibold text-gray-900">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleForgotStep2} className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[13px] font-semibold text-gray-900">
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
                      className="w-full h-12 px-4 rounded-full bg-gray-50 border border-gray-300 focus:border-gray-900 text-[16px] font-bold tracking-widest text-gray-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-gray-900 mb-1.5">
                      New Password *
                    </label>
                    <div className="h-12 px-4 rounded-full bg-gray-50 border border-gray-300 focus-within:border-gray-900 flex items-center gap-2.5">
                      <LockIcon size={17} className="text-gray-500 shrink-0" />
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        required
                        minLength={8}
                        maxLength={72}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 8 characters"
                        className="flex-1 bg-transparent text-[14.5px] font-medium text-gray-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass((p) => !p)}
                        className="text-gray-500 hover:text-gray-900"
                      >
                        <EyeIcon size={17} />
                      </button>
                    </div>
                    {newPassword.length > 0 && (
                      <div className="grid grid-cols-4 gap-1.5 mt-2">
                        {[1, 2, 3, 4].map((bar) => (
                          <div
                            key={bar}
                            className={`h-1.5 rounded-full ${
                              strength >= bar ? 'bg-gray-900' : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-gray-900 mb-1.5">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full h-12 px-4 rounded-full bg-gray-50 border border-gray-300 focus:border-gray-900 text-[14.5px] font-medium text-gray-900 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-full bg-gray-900 text-white text-[15px] font-semibold hover:bg-gray-800 disabled:opacity-60"
                  >
                    {loading ? 'Updating…' : 'Reset Password'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setView('auth');
                    }}
                    className="w-full h-10 text-[13.5px] font-semibold text-gray-600 hover:text-gray-900"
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
