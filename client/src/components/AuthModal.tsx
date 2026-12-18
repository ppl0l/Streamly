import React, { useState, useEffect } from 'react';
import {
  X,
  LogIn,
  UserPlus,
  KeyRound,
  Mail,
  User as UserIcon,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { apiClient } from '../api/client.js';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialResetToken?: string | null;
}

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialResetToken,
}) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialResetToken) {
      setResetToken(initialResetToken);
      setMode('reset');
      setError(null);
      setSuccessMsg(null);
    }
  }, [initialResetToken]);

  if (!isOpen) return null;

  const resetFeedback = () => {
    setError(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFeedback();
    setLoading(true);

    try {
      if (mode === 'register') {
        await register({ username, email, password, role: 'viewer' });
        if (onSuccess) onSuccess();
        onClose();
      } else if (mode === 'login') {
        await login({ email, password });
        if (onSuccess) onSuccess();
        onClose();
      } else if (mode === 'forgot') {
        const res = await apiClient.forgotPassword(resetEmail.trim());
        setSuccessMsg(res.message || 'Password reset link has been sent. Please check your email.');
        setResetEmail('');
      } else if (mode === 'reset') {
        if (newPassword.length < 6) {
          setError('Password must be at least 6 characters');
          setLoading(false);
          return;
        }
        if (newPassword !== confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }
        const res = await apiClient.resetPassword(resetToken, newPassword);
        setSuccessMsg(res.message || 'Password has been updated successfully. You can now sign in.');
        setNewPassword('');
        setConfirmPassword('');
        setPassword('');
        setMode('login');
        if (window.location.search.includes('resetToken')) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  const headerTitle =
    mode === 'register'
      ? 'Sign Up'
      : mode === 'forgot'
      ? 'Reset Password'
      : mode === 'reset'
      ? 'New Password'
      : 'Sign In';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="relative w-full max-w-sm bg-[#121212] border border-[#2A2A2A] rounded-3xl p-6 sm:p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-400 hover:text-white p-1 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {(mode === 'forgot' || mode === 'reset') && (
          <button
            type="button"
            onClick={() => {
              resetFeedback();
              setMode('login');
            }}
            className="absolute top-5 left-5 text-neutral-400 hover:text-white p-1 rounded-full transition-colors"
            title="Back to Sign In"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-[#E50914] items-center justify-center text-white mb-2 shadow-lg shadow-[#E50914]/20">
            {mode === 'register' ? (
              <UserPlus className="w-6 h-6" />
            ) : mode === 'forgot' || mode === 'reset' ? (
              <KeyRound className="w-6 h-6" />
            ) : (
              <LogIn className="w-6 h-6" />
            )}
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">{headerTitle}</h2>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-950/80 border border-red-800 rounded-xl text-red-300 text-xs text-center font-medium">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-950/70 border border-emerald-700/70 rounded-xl text-emerald-300 text-xs text-center font-medium">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Unique Username"
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#E50914] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#E50914] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
                />
              </div>
            </>
          )}

          {mode === 'login' && (
            <div className="relative">
              <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email or Username"
                className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#E50914] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
              />
            </div>
          )}

          {mode === 'forgot' && (
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#E50914] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
              />
            </div>
          )}

          {(mode === 'login' || mode === 'register') && (
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#E50914] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
              />
            </div>
          )}

          {mode === 'reset' && (
            <>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password (min 6 chars)"
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#E50914] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#E50914] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
                />
              </div>
            </>
          )}

          {mode === 'login' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  resetFeedback();
                  setResetEmail('');
                  setMode('forgot');
                }}
                className="text-xs text-neutral-400 hover:text-[#E50914] transition-colors"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#E50914] hover:bg-[#b80710] disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-lg shadow-[#E50914]/25 flex items-center justify-center gap-2 mt-2"
          >
            {loading
              ? '...'
              : mode === 'register'
              ? 'Create Account'
              : mode === 'forgot'
              ? 'Send Reset Link'
              : mode === 'reset'
              ? 'Update Password'
              : 'Sign In'}
          </button>
        </form>

        {(mode === 'login' || mode === 'register') && (
          <div className="text-center mt-5">
            <button
              type="button"
              onClick={() => {
                resetFeedback();
                setMode(mode === 'register' ? 'login' : 'register');
              }}
              className="text-xs text-neutral-400 hover:text-white transition-colors"
            >
              {mode === 'register'
                ? 'Already have an account? Sign In'
                : "Don't have an account? Sign Up"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
