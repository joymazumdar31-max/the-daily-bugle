import { Info } from 'lucide-react';

interface ProviderNoticeProps {
  message: string;
  tone?: 'info' | 'warning';
}

export function ProviderNotice({ message, tone = 'info' }: ProviderNoticeProps) {
  const styles =
    tone === 'warning'
      ? 'border-amber-300/80 bg-amber-50/70 text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200'
      : 'border-bugle-border bg-white text-bugle-ink dark:border-slate-800 dark:bg-[#112031] dark:text-slate-200';

  return (
    <div
      role="status"
      className={`mb-6 flex items-start gap-3 border px-4 py-3 text-xs leading-relaxed ${styles}`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-bugle-blue dark:text-blue-400" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
