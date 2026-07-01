import { useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LogOut } from 'lucide-react';
import { GUEST_EMAIL, type AuthUser } from '../lib/authSession';
import { useClickOutside } from '../hooks/useClickOutside';

interface MemberMenuProps {
  user: AuthUser;
  onLogout: () => void;
}

export default function MemberMenu({ user, onLogout }: MemberMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const isGuest = user.email === GUEST_EMAIL;

  const handleClose = useCallback(() => setOpen(false), []);
  useClickOutside(rootRef, open, handleClose);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`min-h-11 min-w-11 rounded-full bg-zen-circle flex items-center justify-center font-semibold text-zen-dark border border-white shadow-sm text-sm uppercase active:scale-95 transition-all ${
          open ? 'ring-2 ring-zen-dark/15' : ''
        }`}
        title={user.displayName}
        aria-label="會員資訊"
        aria-expanded={open}
        aria-haspopup="true"
      >
        {user.displayName.charAt(0)}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 z-50 w-64 rounded-2xl bg-white border border-zen-circle shadow-lg overflow-hidden"
          >
            <div className="px-4 pt-4 pb-3 flex items-center gap-3 border-b border-zen-circle/60">
              <div className="w-11 h-11 rounded-full bg-zen-circle flex items-center justify-center font-semibold text-zen-dark text-base uppercase shrink-0">
                {user.displayName.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-zen-dark truncate">{user.displayName}</p>
                <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
              </div>
            </div>

            <div className="px-4 py-2.5">
              <span className="inline-block text-[10px] font-medium tracking-wide text-gray-500 bg-[#F5F2EB] px-2.5 py-1 rounded-full">
                {isGuest ? '訪客模式 · MVP 演示' : 'MVP 演示帳號'}
              </span>
            </div>

            <div className="px-3 pb-3">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 active:scale-[0.98] transition-colors"
              >
                <LogOut className="h-4 w-4" />
                登出
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
