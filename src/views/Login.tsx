import { useState, useEffect } from 'react';
import { Lock, User, Eye, EyeOff, Hotel, ArrowRight, Shield, Sparkles } from 'lucide-react';
import { loginAdmin } from '../utils/storage';

interface LoginProps {
  onLogin: () => void;
}

export function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      if (loginAdmin(username, password)) {
        onLogin();
      } else {
        setError('Invalid username or password');
      }
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950" />

      {/* Animated Orbs */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
      <div
        className="absolute bottom-1/4 -right-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse"
        style={{ animationDelay: '1s' }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-3xl animate-pulse"
        style={{ animationDelay: '2s' }}
      />

      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/20 rounded-full animate-float"
            style={{
              left: `${15 + i * 15}%`,
              top: `${10 + i * 12}%`,
              animationDuration: `${3 + i * 1.5}s`,
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo Section */}
        <div
          className={`text-center mb-10 transition-all duration-1000 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-8'
          }`}
        >
          <div className="relative inline-flex items-center justify-center mb-6 group">
            {/* Logo Glow */}
            <div className="absolute inset-0 w-24 h-24 bg-blue-500/30 rounded-3xl blur-xl group-hover:bg-blue-500/40 transition-all duration-500 -m-2" />
            <div className="relative w-20 h-20 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 rounded-2xl shadow-2xl shadow-blue-500/30 flex items-center justify-center transform group-hover:scale-105 group-hover:rotate-3 transition-all duration-500">
              <Hotel className="w-10 h-10 text-white" />
              {/* Shine effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white tracking-tight">
            Hotel
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Manager
            </span>
          </h1>
          <div className="flex items-center justify-center gap-2 mt-3">
            <div className="h-px w-8 bg-gradient-to-r from-transparent to-blue-500/50" />
            <p className="text-blue-300/60 text-sm font-medium tracking-widest uppercase">
              Admin Portal
            </p>
            <div className="h-px w-8 bg-gradient-to-l from-transparent to-blue-500/50" />
          </div>
        </div>

        {/* Login Card */}
        <div
          className={`transition-all duration-1000 delay-300 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="relative group">
            {/* Card Glow Border */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/50 via-indigo-500/50 to-purple-500/50 rounded-3xl opacity-20 group-hover:opacity-40 blur-sm transition-opacity duration-500" />

            <div className="relative bg-white/[0.07] backdrop-blur-2xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
              {/* Card Header Gradient */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />

              <div className="p-8 sm:p-10">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      Welcome back
                    </h2>
                    <p className="text-blue-200/50 text-sm mt-1">
                      Sign in to your account
                    </p>
                  </div>
                  <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
                    <Shield className="w-5 h-5 text-blue-400" />
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl backdrop-blur-sm animate-shake">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                      <p className="text-sm text-red-300 font-medium">
                        {error}
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Username Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="username"
                      className="block text-sm font-medium text-blue-200/70 tracking-wide"
                    >
                      Username
                    </label>
                    <div
                      className={`relative group/input transition-all duration-300 ${
                        focusedField === 'username' ? 'transform scale-[1.02]' : ''
                      }`}
                    >
                      {/* Input Glow */}
                      <div
                        className={`absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl opacity-0 blur-sm transition-opacity duration-300 ${
                          focusedField === 'username' ? 'opacity-50' : ''
                        }`}
                      />
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <User
                            className={`h-5 w-5 transition-colors duration-300 ${
                              focusedField === 'username'
                                ? 'text-blue-400'
                                : 'text-white/30'
                            }`}
                          />
                        </div>
                        <input
                          id="username"
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          onFocus={() => setFocusedField('username')}
                          onBlur={() => setFocusedField(null)}
                          className="block w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-blue-500/50 focus:bg-white/[0.08] transition-all duration-300"
                          placeholder="Enter your username"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-blue-200/70 tracking-wide"
                    >
                      Password
                    </label>
                    <div
                      className={`relative group/input transition-all duration-300 ${
                        focusedField === 'password' ? 'transform scale-[1.02]' : ''
                      }`}
                    >
                      {/* Input Glow */}
                      <div
                        className={`absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl opacity-0 blur-sm transition-opacity duration-300 ${
                          focusedField === 'password' ? 'opacity-50' : ''
                        }`}
                      />
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Lock
                            className={`h-5 w-5 transition-colors duration-300 ${
                              focusedField === 'password'
                                ? 'text-blue-400'
                                : 'text-white/30'
                            }`}
                          />
                        </div>
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          onFocus={() => setFocusedField('password')}
                          onBlur={() => setFocusedField(null)}
                          className="block w-full pl-12 pr-12 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-blue-500/50 focus:bg-white/[0.08] transition-all duration-300"
                          placeholder="Enter your password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center group/eye"
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5 text-white/30 group-hover/eye:text-blue-400 transition-colors duration-200" />
                          ) : (
                            <Eye className="h-5 w-5 text-white/30 group-hover/eye:text-blue-400 transition-colors duration-200" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="relative w-full group/btn overflow-hidden"
                    >
                      {/* Button Glow */}
                      <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 rounded-xl opacity-70 group-hover/btn:opacity-100 blur transition-opacity duration-300" />

                      <div className="relative flex items-center justify-center gap-2.5 py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-white font-semibold tracking-wide shadow-lg shadow-blue-500/25 group-hover/btn:shadow-blue-500/40 transition-all duration-300 group-hover/btn:from-blue-500 group-hover/btn:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isLoading ? (
                          <div className="flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Authenticating...</span>
                          </div>
                        ) : (
                          <>
                            <span>Sign In</span>
                            <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform duration-300" />
                          </>
                        )}

                        {/* Shimmer Effect */}
                        <div className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                      </div>
                    </button>
                  </div>
                </form>
              </div>

              {/* Footer */}
              <div className="px-8 sm:px-10 py-5 bg-white/[0.03] border-t border-white/5">
                <div className="flex items-center justify-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400/70" />
                  <p className="text-xs text-center text-blue-200/40">
                    Default credentials:{' '}
                    <span className="font-semibold text-blue-300/60 bg-white/5 px-2 py-0.5 rounded-md">
                      admin
                    </span>
                    {' / '}
                    <span className="font-semibold text-blue-300/60 bg-white/5 px-2 py-0.5 rounded-md">
                      admin123
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Text */}
        <p
          className={`text-center text-sm text-blue-200/30 mt-8 transition-all duration-1000 delay-700 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          Demo application · Data stored locally in your browser
        </p>
      </div>

      {/* Custom Styles */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) scale(1);
            opacity: 0.2;
          }
          50% {
            transform: translateY(-30px) scale(1.5);
            opacity: 0.5;
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }

        .animate-float {
          animation: float ease-in-out infinite;
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}