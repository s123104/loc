import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Lock, Mail, ChevronRight } from 'lucide-react';
import DemoNotice from './DemoNotice';
import { loginDemo, type AuthUser } from '../../lib/authSession';

interface LoginPageProps {
  onBack: () => void;
  onSuccess: (user: AuthUser) => void;
  onGoRegister: () => void;
}

export default function LoginPage({ onBack, onSuccess, onGoRegister }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    try {
      const user = loginDemo(email, password);
      onSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : '登入失敗');
    }
  };

  return (
    <div className="min-h-screen bg-zen-beige flex flex-col font-sans select-none max-w-md mx-auto w-full">
      <header className="px-6 pt-8 pb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回"
          className="min-h-11 min-w-11 rounded-full bg-white flex items-center justify-center text-gray-600 border border-zen-circle shadow-sm active:scale-95 transition-transform"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-light tracking-wide text-zen-dark">登入</h1>
          <p className="text-[10px] text-gray-400 tracking-wider">Welcome back</p>
        </div>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 px-6 pb-10 space-y-6"
      >
        <DemoNotice />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">
              <Mail className="h-5 w-5" />
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="電子郵件"
              aria-label="電子郵件"
              autoComplete="email"
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-zen-circle/60 focus:ring-2 focus:ring-zen-dark rounded-xl text-zen-dark placeholder-gray-400 text-sm"
            />
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-4 flex items-center text-gray-400">
              <Lock className="h-5 w-5" />
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密碼"
              aria-label="密碼"
              autoComplete="current-password"
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-zen-circle/60 focus:ring-2 focus:ring-zen-dark rounded-xl text-zen-dark placeholder-gray-400 text-sm"
            />
          </div>

          {error && <p role="alert" className="text-red-500 text-xs text-center">{error}</p>}

          <button
            type="submit"
            className="w-full bg-zen-dark text-white py-3.5 rounded-xl font-medium tracking-wide hover:bg-opacity-90 active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span>演示登入</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-xs text-gray-500">
          還沒有帳號？{' '}
          <button type="button" onClick={onGoRegister} className="font-semibold text-zen-dark underline underline-offset-4">
            註冊
          </button>
        </p>
      </motion.main>
    </div>
  );
}
