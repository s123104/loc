import { Info } from 'lucide-react';

export default function DemoNotice() {
  return (
    <div className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 flex gap-3">
      <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
      <div className="text-[11px] leading-relaxed text-amber-900/90">
        <p className="font-semibold tracking-wide mb-1">MVP 演示頁面</p>
        <p>
          登入／註冊尚未連接後端。正式開發需實作身份驗證 API、密碼雜湊、Session／JWT 與帳號安全策略。
        </p>
      </div>
    </div>
  );
}
