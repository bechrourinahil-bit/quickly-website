import React from 'react';
import { Check, Copy } from 'lucide-react';

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`rounded-xl bg-white dark:bg-[#111520] border border-slate-200/80 dark:border-slate-800/90 ${className}`}
  >
    {children}
  </div>
);

export const FieldLabel: React.FC<{
  htmlFor?: string;
  children: React.ReactNode;
  hint?: string;
}> = ({ htmlFor, children, hint }) => (
  <div className="flex items-baseline justify-between gap-2 mb-1.5">
    <label
      htmlFor={htmlFor}
      className="text-[13px] font-medium text-slate-700 dark:text-slate-300"
    >
      {children}
    </label>
    {hint && (
      <span className="text-[12px] text-slate-400 dark:text-slate-500 tabular-nums">
        {hint}
      </span>
    )}
  </div>
);

export const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({
  className = '',
  ...props
}) => (
  <input
    {...props}
    className={`w-full rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0D111A] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 transition-colors ${className}`}
  />
);

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  className = '',
  ...props
}) => (
  <textarea
    {...props}
    className={`w-full rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0D111A] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 transition-colors resize-y ${className}`}
  />
);

export const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <select
    {...props}
    className={`w-full rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0D111A] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 transition-colors ${className}`}
  >
    {children}
  </select>
);

export const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <button
    type="button"
    {...props}
    className={`inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 active:bg-violet-800 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 text-sm font-medium text-white shadow-sm shadow-violet-600/15 transition-all cursor-pointer whitespace-nowrap shrink-0 ${className}`}
  >
    {children}
  </button>
);

export const SecondaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <button
    type="button"
    {...props}
    className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151A28] hover:bg-slate-50 dark:hover:bg-[#1C2233] disabled:opacity-50 disabled:cursor-not-allowed px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${className}`}
  >
    {children}
  </button>
);

export const CopyActionButton: React.FC<{
  copied: boolean;
  onClick: () => void;
  label?: string;
  copiedLabel?: string;
  className?: string;
}> = ({
  copied,
  onClick,
  label = 'Copier',
  copiedLabel = 'Copié',
  className = '',
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
      copied
        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151A28] text-slate-700 dark:text-slate-200 hover:border-violet-300 dark:hover:border-violet-600 hover:text-violet-700 dark:hover:text-violet-300'
    } ${className}`}
  >
    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
    {copied ? copiedLabel : label}
  </button>
);

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#0D111A] p-1 border border-slate-200/70 dark:border-slate-800 ${className}`}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              active
                ? 'bg-white dark:bg-[#1B2133] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
