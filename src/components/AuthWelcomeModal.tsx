import React, { useState } from 'react';
import { LogIn, UserPlus, Copy, Check, ArrowRight, KeyRound, X } from 'lucide-react';
import { UserProfile } from '../chess/types';
import {
  createAccount,
  generateUserId,
  getSavedAccounts,
  loginAsGuest,
  loginWithUserId,
  normalizeUserId,
} from '../chess/userStore';
import { sounds } from '../audio/soundEffects';

interface AuthWelcomeModalProps {
  isOpen: boolean;
  onAuthenticated: (user: UserProfile, isReturning: boolean) => void;
  onClose?: () => void;
  allowClose?: boolean;
}

export const AuthWelcomeModal: React.FC<AuthWelcomeModalProps> = ({
  isOpen,
  onAuthenticated,
  onClose,
  allowClose = false,
}) => {
  const savedAccounts = getSavedAccounts();
  const [view, setView] = useState<'welcome' | 'signup' | 'login'>(
    savedAccounts.length > 0 ? 'welcome' : 'welcome'
  );

  // New user form
  const [displayName, setDisplayName] = useState<string>('');
  const [customUserId, setCustomUserId] = useState<string>(() => generateUserId());
  const [email, setEmail] = useState<string>('');
  const [copiedNewId, setCopiedNewId] = useState<boolean>(false);

  // Returning user form
  const [loginIdInput, setLoginIdInput] = useState<string>('');
  const [loginError, setLoginError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleNameChange = (val: string) => {
    setDisplayName(val);
    if (val.trim().length >= 2) {
      setCustomUserId(generateUserId(val));
    }
  };

  const handleCopyId = () => {
    navigator.clipboard?.writeText(normalizeUserId(customUserId));
    setCopiedNewId(true);
    sounds.playClick();
    setTimeout(() => setCopiedNewId(false), 1800);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playStart();
    const profile = createAccount({
      displayName: displayName.trim() || 'Chess Player',
      customUserId: customUserId.trim(),
      email: email.trim() || undefined,
    });
    onAuthenticated(profile, false);
  };

  const handleReturningLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = loginWithUserId(loginIdInput);
    if (res.ok) {
      sounds.playStart();
      onAuthenticated(res.user, true);
    } else {
      sounds.playClick();
      setLoginError(res.error);
    }
  };

  const handleQuickSavedLogin = (userId: string) => {
    const res = loginWithUserId(userId);
    if (res.ok) {
      sounds.playStart();
      onAuthenticated(res.user, true);
    }
  };

  const handleClaimMissingId = () => {
    const normalized = normalizeUserId(loginIdInput) || generateUserId();
    sounds.playStart();
    const profile = createAccount({
      displayName: loginIdInput.trim() || normalized,
      customUserId: normalized,
    });
    onAuthenticated(profile, true);
  };

  const handleGuest = () => {
    sounds.playClick();
    const guest = loginAsGuest();
    onAuthenticated(guest, false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="relative w-full max-w-md bg-[#302e2b] border border-white/10 rounded-2xl shadow-2xl overflow-hidden text-neutral-100">
        {/* Top Bar (Matches screenshot: Brand + Log In toggle) */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex items-center gap-2">
            {/* Green Chess Pawn Emblem */}
            <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" aria-hidden="true">
              <circle cx="18" cy="10" r="5.5" fill="#81b64c" />
              <path
                d="M12.5 16.5C12.5 15 14 14.2 18 14.2C22 14.2 23.5 15 23.5 16.5C23.5 17.5 22.3 18.2 21.4 18.5C22.4 22 24.5 25.5 26 28.5H10C11.5 25.5 13.6 22 14.6 18.5C13.7 18.2 12.5 17.5 12.5 16.5Z"
                fill="#81b64c"
              />
              <rect x="8.5" y="29" width="19" height="3.5" rx="1.5" fill="#69983b" />
            </svg>
            <span className="font-bold text-lg tracking-tight text-white">
              Grandmaster 3D
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setLoginError(null);
                setView(view === 'login' ? 'welcome' : 'login');
              }}
              className="text-sm font-semibold text-neutral-200 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            >
              {view === 'login' ? 'Back' : 'Log In'}
            </button>
            {allowClose && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* VIEW 1: WELCOME HUB (First link entry & Returning Log In options) */}
        {view === 'welcome' && (
          <div className="px-6 pb-6 pt-2 flex flex-col items-center">
            {/* Hero Pawn Graphic on dark board perspective */}
            <div className="relative w-full h-36 flex items-center justify-center mb-3 overflow-hidden rounded-xl bg-[#262421]">
              <svg viewBox="0 0 260 120" className="w-full h-full" aria-hidden="true">
                <polygon points="30,120 95,70 165,70 230,120" fill="#2c2a26" />
                <polygon points="65,120 110,70 150,70 195,120" fill="#383530" />
                <ellipse cx="130" cy="96" rx="34" ry="8" fill="rgba(0,0,0,0.45)" />
                {/* Stylized Green 3D Pawn */}
                <circle cx="130" cy="30" r="14" fill="#81b64c" />
                <circle cx="125" cy="25" r="4" fill="#a4d473" opacity="0.7" />
                <rect x="112" y="45" width="36" height="7" rx="3.5" fill="#72a341" />
                <path
                  d="M119 52 C119 68, 108 82, 102 92 L158 92 C152 82, 141 68, 141 52 Z"
                  fill="#81b64c"
                />
                <rect x="98" y="90" width="64" height="10" rx="4" fill="#649236" />
              </svg>
            </div>

            <h2 className="text-2xl font-extrabold text-white text-center leading-tight mb-5">
              Play. Learn.
              <br />
              Have Fun!
            </h2>

            {/* Returning User Quick Pick if saved accounts exist */}
            {savedAccounts.length > 0 && (
              <div className="w-full mb-4 bg-[#262421] border border-white/10 rounded-xl p-3">
                <span className="text-xs font-semibold text-neutral-300 block mb-2">
                  Welcome back — Tap your saved User ID to sign in:
                </span>
                <div className="flex flex-col gap-1.5 max-h-28 overflow-y-auto">
                  {savedAccounts.slice(0, 3).map((acc) => (
                    <button
                      key={acc.userId}
                      type="button"
                      onClick={() => handleQuickSavedLogin(acc.userId)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#383531] hover:bg-[#45423d] border border-white/10 text-left transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-md bg-[#81b64c] text-neutral-950 font-black text-xs flex items-center justify-center shrink-0">
                          {acc.displayName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="truncate">
                          <div className="text-sm font-bold text-white truncate">
                            {acc.displayName}
                          </div>
                          <div className="text-[11px] font-mono text-[#a3d160]">
                            ID: {acc.userId} · Blitz {acc.ratings.blitz}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-neutral-300 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary CTA: New Player */}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setView('signup');
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#81b64c] hover:bg-[#93c85c] text-white font-bold text-sm shadow-lg transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>New Player — Create User ID &amp; Enter</span>
            </button>

            <div className="flex items-center gap-3 w-full my-3">
              <div className="h-px flex-1 bg-white/15" />
              <span className="text-xs font-bold text-neutral-400">OR</span>
              <div className="h-px flex-1 bg-white/15" />
            </div>

            {/* Returning Player CTA */}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setLoginError(null);
                setView('login');
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#403d39] hover:bg-[#4d4944] text-white font-semibold text-sm border border-white/10 transition cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-[#81b64c]" />
              <span>Returning Player — Sign In with Old User ID</span>
            </button>

            {/* Guest Entry */}
            <button
              type="button"
              onClick={handleGuest}
              className="mt-4 py-2 px-4 text-sm font-semibold text-neutral-300 hover:text-white transition cursor-pointer"
            >
              Play as Guest
            </button>
          </div>
        )}

        {/* VIEW 2: NEW PLAYER CREATE USER ID */}
        {view === 'signup' && (
          <form onSubmit={handleCreateAccount} className="px-6 pb-6 pt-3 flex flex-col gap-3.5">
            <div>
              <h3 className="text-lg font-extrabold text-white">Create Your Chess User ID</h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Save your User ID so you can sign right back in on your next visit with all your ratings and game history.
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-neutral-300">Your Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Enter your name (e.g. Aarav)"
                required
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#262421] border border-white/15 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#81b64c]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-neutral-300">
                  Your Login User ID (save this!)
                </label>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="flex items-center gap-1 text-[11px] font-semibold text-[#a3d160] hover:underline cursor-pointer"
                >
                  {copiedNewId ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedNewId ? 'Copied!' : 'Copy ID'}</span>
                </button>
              </div>
              <input
                type="text"
                value={customUserId}
                onChange={(e) => setCustomUserId(e.target.value.toUpperCase())}
                placeholder="e.g. GM-4829"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#262421] border border-[#81b64c]/60 font-mono font-bold text-sm text-[#a3d160] focus:outline-none focus:border-[#81b64c]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-neutral-300">
                Email (optional, for login lookup)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#262421] border border-white/15 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#81b64c]"
              />
            </div>

            <button
              type="submit"
              className="w-full mt-1 py-3 px-4 rounded-xl bg-[#81b64c] hover:bg-[#93c85c] text-white font-bold text-sm shadow-lg transition cursor-pointer"
            >
              Create User ID &amp; Enter Website
            </button>

            <button
              type="button"
              onClick={() => setView('welcome')}
              className="text-xs font-semibold text-neutral-400 hover:text-white py-1 cursor-pointer"
            >
              Back to options
            </button>
          </form>
        )}

        {/* VIEW 3: RETURNING PLAYER SIGN IN WITH OLD USER ID */}
        {view === 'login' && (
          <form onSubmit={handleReturningLogin} className="px-6 pb-6 pt-3 flex flex-col gap-3.5">
            <div>
              <h3 className="text-lg font-extrabold text-white">Sign In with Old User ID</h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Enter the Login User ID or Email from your earlier visit to restore your account.
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-neutral-300">
                Login User ID or Email
              </label>
              <input
                type="text"
                value={loginIdInput}
                onChange={(e) => {
                  setLoginIdInput(e.target.value);
                  setLoginError(null);
                }}
                placeholder="e.g. GM-4829"
                required
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#262421] border border-white/15 font-mono text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#81b64c]"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex flex-col gap-2">
                <span>{loginError}</span>
                {loginIdInput.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={handleClaimMissingId}
                    className="self-start px-3 py-1.5 rounded-lg bg-[#81b64c] hover:bg-[#93c85c] text-white font-bold text-xs cursor-pointer"
                  >
                    Activate &amp; Sign In with &ldquo;{normalizeUserId(loginIdInput)}&rdquo;
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#81b64c] hover:bg-[#93c85c] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In &amp; Enter</span>
            </button>

            {savedAccounts.length > 0 && (
              <div className="pt-2 border-t border-white/10">
                <span className="text-[11px] font-semibold text-neutral-400 block mb-2">
                  Saved on this browser:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {savedAccounts.map((acc) => (
                    <button
                      key={acc.userId}
                      type="button"
                      onClick={() => handleQuickSavedLogin(acc.userId)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#262421] hover:bg-[#3d3a36] border border-white/10 text-xs text-neutral-200 font-mono cursor-pointer"
                    >
                      {acc.displayName} ({acc.userId})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setView('welcome')}
              className="text-xs font-semibold text-neutral-400 hover:text-white py-1 cursor-pointer"
            >
              Back to options
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
