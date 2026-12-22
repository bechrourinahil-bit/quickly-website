import React, { useEffect, useState } from 'react';
import { Delete, Trash2 } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useLocalStorage';
import { Panel, CopyActionButton } from '../../components/ToolUI';

interface HistoryItem {
  expression: string;
  result: string;
}

// Safe recursive-descent arithmetic evaluator (supports +, -, *, /, ^, %, parentheses, decimals)
function safeEvaluate(raw: string): number {
  const expr = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');

  if (!expr) throw new Error('Vide');
  let pos = 0;

  const parseExpression = (): number => {
    let val = parseTerm();
    while (pos < expr.length && (expr[pos] === '+' || expr[pos] === '-')) {
      const op = expr[pos++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (pos < expr.length && (expr[pos] === '*' || expr[pos] === '/')) {
      const op = expr[pos++];
      const right = parsePower();
      if (op === '/') {
        if (right === 0) throw new Error('Division par zéro');
        val /= right;
      } else {
        val *= right;
      }
    }
    return val;
  };

  const parsePower = (): number => {
    let val = parseUnary();
    while (pos < expr.length && expr[pos] === '^') {
      pos++;
      const exp = parseUnary();
      val = Math.pow(val, exp);
    }
    return val;
  };

  const parseUnary = (): number => {
    if (expr[pos] === '+') {
      pos++;
      return parseUnary();
    }
    if (expr[pos] === '-') {
      pos++;
      return -parseUnary();
    }
    return parsePostfix();
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (pos < expr.length && expr[pos] === '%') {
      pos++;
      val /= 100;
    }
    return val;
  };

  const parsePrimary = (): number => {
    if (expr[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (expr[pos] !== ')') throw new Error('Parenthèse manquante');
      pos++;
      return val;
    }
    const start = pos;
    while (pos < expr.length && /[0-9.]/.test(expr[pos])) pos++;
    if (pos === start) throw new Error('Syntaxe invalide');
    const num = Number(expr.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Nombre invalide');
    return num;
  };

  const result = parseExpression();
  if (pos !== expr.length || !Number.isFinite(result)) {
    throw new Error('Syntaxe invalide');
  }
  return result;
}

function formatResult(num: number): string {
  const rounded = Math.round(num * 1e10) / 1e10;
  return String(rounded);
}

export const CalculatorTool: React.FC = () => {
  const [expr, setExpr] = useState('125 * 4 + 50');
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const { copiedKey, copy } = useCopyToClipboard();

  const preview = (() => {
    try {
      return formatResult(safeEvaluate(expr));
    } catch {
      return null;
    }
  })();

  const append = (token: string) => {
    setError(null);
    setExpr((prev) => prev + token);
  };

  const clear = () => {
    setError(null);
    setExpr('');
  };

  const backspace = () => {
    setError(null);
    setExpr((prev) => prev.slice(0, -1));
  };

  const compute = () => {
    if (!expr.trim()) return;
    try {
      const value = formatResult(safeEvaluate(expr));
      setHistory((prev) => [{ expression: expr, result: value }, ...prev].slice(0, 12));
      setExpr(value);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    }
  };

  const applySqrt = () => {
    try {
      const val = safeEvaluate(expr);
      if (val < 0) {
        setError('Racine négative');
        return;
      }
      const res = formatResult(Math.sqrt(val));
      setHistory((prev) => [{ expression: `√(${expr})`, result: res }, ...prev].slice(0, 12));
      setExpr(res);
      setError(null);
    } catch {
      setError('Syntaxe invalide');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (/^[0-9+\-*/().%^]$/.test(e.key)) {
        e.preventDefault();
        append(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        compute();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (e.key === 'Escape') {
        clear();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const keys: { label: string; action: () => void; style?: string }[] = [
    { label: 'C', action: clear, style: 'text-rose-600 dark:text-rose-400 bg-slate-100 dark:bg-slate-800/70' },
    { label: '(', action: () => append('('), style: 'bg-slate-100 dark:bg-slate-800/70' },
    { label: ')', action: () => append(')'), style: 'bg-slate-100 dark:bg-slate-800/70' },
    { label: '÷', action: () => append('/'), style: 'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40' },

    { label: '7', action: () => append('7') },
    { label: '8', action: () => append('8') },
    { label: '9', action: () => append('9') },
    { label: '×', action: () => append('*'), style: 'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40' },

    { label: '4', action: () => append('4') },
    { label: '5', action: () => append('5') },
    { label: '6', action: () => append('6') },
    { label: '−', action: () => append('-'), style: 'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40' },

    { label: '1', action: () => append('1') },
    { label: '2', action: () => append('2') },
    { label: '3', action: () => append('3') },
    { label: '+', action: () => append('+'), style: 'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40' },

    { label: '√', action: applySqrt, style: 'bg-slate-100 dark:bg-slate-800/70' },
    { label: '0', action: () => append('0') },
    { label: '.', action: () => append('.') },
    { label: '=', action: compute, style: 'bg-violet-600 hover:bg-violet-700 text-white' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Panel className="lg:col-span-7 p-5 sm:p-6 space-y-4">
        <div className="rounded-xl bg-slate-50 dark:bg-[#0D111A] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-400">Expression (clavier supporté)</span>
            <div className="flex items-center gap-2">
              {preview && (
                <CopyActionButton
                  copied={copiedKey === 'calc-res'}
                  onClick={() => copy(preview, 'calc-res')}
                  label="Copier"
                />
              )}
              <button
                type="button"
                onClick={backspace}
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Effacer le dernier caractère"
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>
          </div>
          <input
            type="text"
            value={expr}
            onChange={(e) => {
              setError(null);
              setExpr(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                compute();
              }
            }}
            placeholder="0"
            className="w-full bg-transparent text-right font-mono text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white focus:outline-none tabular-nums"
          />
          <div className="h-6 text-right font-mono text-sm tabular-nums">
            {error ? (
              <span className="text-rose-600 dark:text-rose-400">{error}</span>
            ) : (
              preview !== null && expr.trim() && (
                <span className="text-slate-500 dark:text-slate-400">= {preview}</span>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {keys.map((k) => (
            <button
              key={k.label}
              type="button"
              onClick={k.action}
              className={`h-13 rounded-xl font-mono text-lg font-medium transition-colors cursor-pointer border border-transparent ${
                k.style ||
                'bg-white dark:bg-[#161B2B] border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-[#1D2438]'
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => append('%')}
            className="flex-1 py-2 rounded-lg bg-slate-100 dark:bg-slate-800/70 text-xs font-mono font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            % (Pourcentage)
          </button>
          <button
            type="button"
            onClick={() => append('^')}
            className="flex-1 py-2 rounded-lg bg-slate-100 dark:bg-slate-800/70 text-xs font-mono font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            ^ (Puissance)
          </button>
        </div>
      </Panel>

      <Panel className="lg:col-span-5 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Historique
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Effacer
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Tes calculs validés apparaîtront ici.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-96 overflow-y-auto">
            {history.map((item, i) => (
              <button
                key={`${i}-${item.expression}`}
                type="button"
                onClick={() => setExpr(item.result)}
                className="w-full py-2.5 text-right hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-2 transition-colors cursor-pointer"
              >
                <div className="font-mono text-xs text-slate-400 tabular-nums truncate">
                  {item.expression}
                </div>
                <div className="font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums">
                  = {item.result}
                </div>
              </button>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
};
