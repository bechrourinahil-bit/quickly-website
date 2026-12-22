import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import { useLocalStorage, useCopyToClipboard } from '../../hooks/useLocalStorage';
import {
  Panel,
  TextInput,
  SelectInput,
  PrimaryButton,
  CopyActionButton,
} from '../../components/ToolUI';

const AISLES = [
  'Fruits & Légumes',
  'Produits frais',
  'Épicerie',
  'Boissons',
  'Boulangerie',
  'Hygiène & Maison',
  'Autre',
] as const;

type Aisle = (typeof AISLES)[number];

interface ShoppingItem {
  id: string;
  name: string;
  qty: string;
  aisle: Aisle;
  checked: boolean;
}

const DEFAULT_ITEMS: ShoppingItem[] = [
  { id: 's1', name: 'Tomates cerises', qty: '1 barquette', aisle: 'Fruits & Légumes', checked: false },
  { id: 's2', name: 'Yaourts nature', qty: 'x8', aisle: 'Produits frais', checked: false },
  { id: 's3', name: 'Pâtes complètes', qty: '500 g', aisle: 'Épicerie', checked: true },
  { id: 's4', name: 'Pain au levain', qty: '1', aisle: 'Boulangerie', checked: false },
];

export const ShoppingList: React.FC = () => {
  const [items, setItems] = useLocalStorage<ShoppingItem[]>('quickly_shopping_list', DEFAULT_ITEMS);
  const [name, setName] = useState('');
  const [qty, setQty] = useState('1');
  const [aisle, setAisle] = useState<Aisle>('Fruits & Légumes');
  const { copiedKey, copy } = useCopyToClipboard();

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setItems((prev) => [
      ...prev,
      { id: `s-${Date.now()}`, name: name.trim(), qty: qty.trim() || '1', aisle, checked: false },
    ]);
    setName('');
    setQty('1');
  };

  const toggle = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, checked: !it.checked } : it)));
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const clearChecked = () => {
    setItems((prev) => prev.filter((it) => !it.checked));
  };

  const grouped = useMemo(() => {
    return AISLES.map((a) => ({
      aisle: a,
      items: items.filter((i) => i.aisle === a),
    })).filter((g) => g.items.length > 0);
  }, [items]);

  const remaining = items.filter((i) => !i.checked).length;

  const exportText = grouped
    .map(
      (g) =>
        `${g.aisle}\n${g.items
          .map((i) => `${i.checked ? '✓' : '•'} ${i.name} (${i.qty})`)
          .join('\n')}`
    )
    .join('\n\n');

  return (
    <div className="space-y-5">
      <Panel className="p-4 sm:p-5">
        <form onSubmit={addItem} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <TextInput
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Article (ex : Avocats, Lait, Riz...)"
              aria-label="Nom de l'article"
            />
          </div>
          <div className="md:col-span-2">
            <TextInput
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Quantité"
              aria-label="Quantité"
            />
          </div>
          <div className="md:col-span-3">
            <SelectInput value={aisle} onChange={(e) => setAisle(e.target.value as Aisle)} aria-label="Rayon">
              {AISLES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </SelectInput>
          </div>
          <div className="md:col-span-2">
            <PrimaryButton type="submit" className="w-full">
              <Plus className="w-4 h-4" />
              Ajouter
            </PrimaryButton>
          </div>
        </form>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <span className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
          {remaining} article{remaining > 1 ? 's' : ''} restant{remaining > 1 ? 's' : ''} sur {items.length}
        </span>
        <div className="flex items-center gap-3">
          {items.some((i) => i.checked) && (
            <button
              type="button"
              onClick={clearChecked}
              className="text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
            >
              Supprimer cochés
            </button>
          )}
          <CopyActionButton
            copied={copiedKey === 'shop-export'}
            onClick={() => copy(exportText, 'shop-export')}
            label="Copier la liste"
          />
        </div>
      </div>

      {grouped.length === 0 ? (
        <Panel className="p-10 text-center text-sm text-slate-500">
          Votre liste de courses est vide. Ajoutez un premier article ci-dessus.
        </Panel>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {grouped.map((g) => (
            <Panel key={g.aisle} className="p-4 sm:p-5">
              <div className="flex items-baseline justify-between mb-3">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  {g.aisle}
                </h3>
                <span className="text-xs text-slate-400 tabular-nums">{g.items.length}</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {g.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggle(item.id)}
                      className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <span
                        className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          item.checked
                            ? 'bg-violet-600 border-violet-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {item.checked && <Check className="w-3 h-3" />}
                      </span>
                      <span
                        className={`text-sm truncate ${
                          item.checked ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.name}
                      </span>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
};
