import React, { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useLocalStorage';
import {
  Panel,
  FieldLabel,
  TextInput,
  SelectInput,
  SegmentedTabs,
  CopyActionButton,
} from '../../components/ToolUI';

type UnitCat = 'length' | 'weight' | 'temp' | 'volume' | 'speed' | 'data';

const UNITS: Record<Exclude<UnitCat, 'temp'>, { key: string; label: string; factor: number }[]> = {
  length: [
    { key: 'mm', label: 'Millimètres (mm)', factor: 0.001 },
    { key: 'cm', label: 'Centimètres (cm)', factor: 0.01 },
    { key: 'm', label: 'Mètres (m)', factor: 1 },
    { key: 'km', label: 'Kilomètres (km)', factor: 1000 },
    { key: 'in', label: 'Pouces (in)', factor: 0.0254 },
    { key: 'ft', label: 'Pieds (ft)', factor: 0.3048 },
    { key: 'mi', label: 'Miles (mi)', factor: 1609.344 },
  ],
  weight: [
    { key: 'mg', label: 'Milligrammes (mg)', factor: 0.000001 },
    { key: 'g', label: 'Grammes (g)', factor: 0.001 },
    { key: 'kg', label: 'Kilogrammes (kg)', factor: 1 },
    { key: 't', label: 'Tonnes (t)', factor: 1000 },
    { key: 'oz', label: 'Onces (oz)', factor: 0.0283495 },
    { key: 'lb', label: 'Livres (lb)', factor: 0.453592 },
  ],
  volume: [
    { key: 'ml', label: 'Millilitres (mL)', factor: 0.001 },
    { key: 'cl', label: 'Centilitres (cL)', factor: 0.01 },
    { key: 'l', label: 'Litres (L)', factor: 1 },
    { key: 'm3', label: 'Mètres cubes (m³)', factor: 1000 },
    { key: 'gal', label: 'Gallons US (gal)', factor: 3.78541 },
  ],
  speed: [
    { key: 'ms', label: 'Mètres/seconde (m/s)', factor: 1 },
    { key: 'kmh', label: 'Kilomètres/heure (km/h)', factor: 1 / 3.6 },
    { key: 'mph', label: 'Miles/heure (mph)', factor: 0.44704 },
    { key: 'kn', label: 'Nœuds (kt)', factor: 0.514444 },
  ],
  data: [
    { key: 'b', label: 'Octets (o)', factor: 1 },
    { key: 'kb', label: 'Kilo-octets (Ko)', factor: 1024 },
    { key: 'mb', label: 'Méga-octets (Mo)', factor: 1024 ** 2 },
    { key: 'gb', label: 'Giga-octets (Go)', factor: 1024 ** 3 },
    { key: 'tb', label: 'Téra-octets (To)', factor: 1024 ** 4 },
  ],
};

const TEMP_UNITS = [
  { key: 'c', label: 'Celsius (°C)' },
  { key: 'f', label: 'Fahrenheit (°F)' },
  { key: 'k', label: 'Kelvin (K)' },
];

function convertTemp(value: number, from: string, to: string): number {
  let c = value;
  if (from === 'f') c = ((value - 32) * 5) / 9;
  if (from === 'k') c = value - 273.15;
  if (to === 'c') return c;
  if (to === 'f') return (c * 9) / 5 + 32;
  return c + 273.15;
}

const fmt = (n: number) =>
  Number.isFinite(n)
    ? n.toLocaleString('fr-FR', { maximumFractionDigits: 6 })
    : '—';

export const UnitConverter: React.FC = () => {
  const [category, setCategory] = useState<UnitCat>('length');
  const [value, setValue] = useState('10');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');
  const { copiedKey, copy } = useCopyToClipboard();

  const unitList = category === 'temp' ? TEMP_UNITS : UNITS[category];

  const switchCategory = (next: UnitCat) => {
    setCategory(next);
    const list = next === 'temp' ? TEMP_UNITS : UNITS[next];
    setFromUnit(list[0].key);
    setToUnit(list[Math.min(1, list.length - 1)].key);
  };

  const numVal = Number(value);

  const result = useMemo(() => {
    if (!Number.isFinite(numVal)) return NaN;
    if (category === 'temp') return convertTemp(numVal, fromUnit, toUnit);
    const list = UNITS[category];
    const from = list.find((u) => u.key === fromUnit);
    const to = list.find((u) => u.key === toUnit);
    if (!from || !to) return NaN;
    return (numVal * from.factor) / to.factor;
  }, [category, numVal, fromUnit, toUnit]);

  const swap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <div className="space-y-6">
      <SegmentedTabs<UnitCat>
        value={category}
        onChange={switchCategory}
        options={[
          { value: 'length', label: 'Longueur' },
          { value: 'weight', label: 'Poids' },
          { value: 'temp', label: 'Température' },
          { value: 'volume', label: 'Volume' },
          { value: 'speed', label: 'Vitesse' },
          { value: 'data', label: 'Données' },
        ]}
      />

      <Panel className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-end">
          <div className="md:col-span-5 space-y-3">
            <div>
              <FieldLabel htmlFor="uc-val">Valeur</FieldLabel>
              <TextInput
                id="uc-val"
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="font-mono text-lg tabular-nums"
              />
            </div>
            <div>
              <FieldLabel htmlFor="uc-from">De</FieldLabel>
              <SelectInput id="uc-from" value={fromUnit} onChange={(e) => setFromUnit(e.target.value)}>
                {unitList.map((u) => (
                  <option key={u.key} value={u.key}>{u.label}</option>
                ))}
              </SelectInput>
            </div>
          </div>

          <div className="md:col-span-1 flex justify-center pb-1">
            <button
              type="button"
              onClick={swap}
              aria-label="Inverser les unités"
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          <div className="md:col-span-5 space-y-3">
            <div>
              <FieldLabel>Résultat</FieldLabel>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-violet-200 dark:border-violet-800/70 bg-violet-50/50 dark:bg-violet-950/30 px-3 py-2">
                <span className="font-mono text-lg font-semibold text-violet-700 dark:text-violet-300 tabular-nums truncate">
                  {fmt(result)}
                </span>
                <CopyActionButton copied={copiedKey === 'uc-res'} onClick={() => copy(fmt(result), 'uc-res')} />
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="uc-to">Vers</FieldLabel>
              <SelectInput id="uc-to" value={toUnit} onChange={(e) => setToUnit(e.target.value)}>
                {unitList.map((u) => (
                  <option key={u.key} value={u.key}>{u.label}</option>
                ))}
              </SelectInput>
            </div>
          </div>
        </div>
      </Panel>

      <Panel className="p-5">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
          Toutes les équivalences pour {value || 0} {fromUnit}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {unitList.map((u) => {
            const eq =
              category === 'temp'
                ? convertTemp(numVal, fromUnit, u.key)
                : ((numVal * (UNITS[category].find((x) => x.key === fromUnit)?.factor ?? 1)) /
                    (UNITS[category].find((x) => x.key === u.key)?.factor ?? 1));
            return (
              <div key={u.key} className="flex items-baseline justify-between gap-2 py-2 px-3 rounded-lg bg-slate-50 dark:bg-[#0D111A]">
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{u.label}</span>
                <span className="font-mono text-sm font-medium text-slate-900 dark:text-white tabular-nums shrink-0">
                  {fmt(eq)}
                </span>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
};
