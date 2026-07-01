import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface SplashProps {
  onStart: () => void;
  onLoginClick: () => void;
  onRegisterClick: () => void;
}

export default function Splash({ onStart, onLoginClick, onRegisterClick }: SplashProps) {
  return (
    <div className="relative bg-zen-beige min-h-screen w-full overflow-hidden flex flex-col font-sans select-none">
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute rounded-full bg-zen-circle w-[400px] h-[400px] -top-[50px] -left-[150px] opacity-60 animate-pulse-slow" />
        <div className="absolute rounded-full bg-zen-circle w-[350px] h-[350px] -bottom-[100px] -right-[100px] opacity-50" />
        <div className="absolute rounded-full bg-zen-circle w-[200px] h-[200px] bottom-[15%] -left-[50px] opacity-40 animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      <main className="relative z-10 flex-grow flex flex-col items-center justify-between px-8 py-16 max-w-md mx-auto w-full">
        <div className="h-4" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="flex flex-col items-center text-center mt-8"
        >
          <div className="relative w-20 h-20 mb-8 flex items-center justify-center">
            <div className="absolute inset-0 bg-zen-circle rounded-full blur-md opacity-40 scale-110" />
            <div className="w-16 h-16 border-2 border-zen-dark rounded-full border-r-transparent -rotate-45" />
            <div className="absolute w-3 h-3 bg-zen-dark rounded-full top-[42%] left-[42%]" />
          </div>

          <h1 className="text-5xl font-light tracking-[0.25em] text-zen-dark mb-4">LOC</h1>
          <p className="text-xs tracking-[0.2em] text-gray-500 font-medium">LIFE. ORGANIZED. CLOSER.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full flex flex-col items-center space-y-4 mb-8"
        >
          <button
            type="button"
            onClick={onStart}
            className="w-full bg-zen-dark hover:bg-opacity-90 active:scale-95 text-white py-4.5 px-8 rounded-full flex items-center justify-between transition-all duration-300 shadow-md group"
          >
            <span className="flex-grow text-center text-lg font-medium tracking-wide pl-5">訪客體驗</span>
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={onLoginClick}
            className="w-full bg-white border border-zen-circle text-zen-dark py-3.5 rounded-full text-sm font-medium tracking-wide hover:bg-zen-circle/30 transition-colors"
          >
            登入
          </button>

          <button
            type="button"
            onClick={onRegisterClick}
            className="text-sm text-gray-500 hover:text-zen-dark transition-colors tracking-wide"
          >
            還沒有帳號？ <span className="font-semibold underline underline-offset-4">註冊</span>
          </button>
        </motion.div>
      </main>
    </div>
  );
}
