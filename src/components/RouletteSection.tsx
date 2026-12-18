import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Dices,
  MapPin,
  RefreshCw,
  Store,
} from 'lucide-react';
import { formatEUR, getOverallLowestPrice } from '../data/catalog';
import { CatalogItem, RouletteHistoryEntry } from '../types/catalog';
import { ProductArtwork } from './ProductArtwork';

interface RouletteSectionProps {
  items: CatalogItem[];
  onSelectItem: (item: CatalogItem) => void;
  collectionIds: Set<string>;
  onAddToCollection: (item: CatalogItem, source: 'ruleta') => void;
  history: RouletteHistoryEntry[];
  onRecordHistory: (item: CatalogItem) => void;
}

type WheelScope = 'all' | 'figures_funko' | 'gear_apparel';

const SLICE_COLORS = [
  '#141413',
  '#E04F26',
  '#2E4057',
  '#B45309',
  '#374151',
  '#991B1B',
  '#0F766E',
  '#5B21B6',
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

function shortWheelLabel(item: CatalogItem): string {
  if (item.id === 'tg-funko-kaneki') return 'Pop! Kaneki';
  if (item.id === 'eva-kit-01') return 'Kit EVA-01';
  if (item.id === 'kny-katana-rengoku') return 'Katana Rengoku';
  if (item.id === 'jjk-figure-gojo') return 'Figura Gojo';
  if (item.id === 'gi-keychain-vision') return 'Visión Hydro';
  if (item.id === 'cote-figure-ayanokoji') return 'Ayanokoji';
  if (item.id === 'kny-funko-nezuko') return 'Pop! Nezuko';
  if (item.id === 'eva-weapon-longinus') return 'Lanza Longinus';
  if (item.id === 'tg-hoodie-anteiku') return 'Sudadera TG';
  if (item.id === 'jjk-keychain-sukuna') return 'Dedo Sukuna';
  if (item.id === 'cote-poster-white-room') return 'Póster COTE';
  if (item.id === 'kny-haori-tanjiro') return 'Haori Tanjiro';
  if (item.id === 'eva-kit-asuka-02') return 'Kit EVA-02';
  if (item.id === 'gi-figure-raiden') return 'Shogun Raiden';
  if (item.id === 'tg-weapon-quinque') return 'Quinque IXA';
  if (item.id === 'jjk-funko-yuji') return 'Pop! Yuji';
  if (item.id === 'kny-poster-hashira') return 'Póster Pilares';
  if (item.id === 'gi-hoodie-zhongli') return 'Sudadera Morax';
  return item.category;
}

export const RouletteSection: React.FC<RouletteSectionProps> = ({
  items,
  onSelectItem,
  collectionIds,
  onAddToCollection,
  history,
  onRecordHistory,
}) => {
  const [scope, setScope] = useState<WheelScope>('all');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wonItem, setWonItem] = useState<CatalogItem | null>(null);

  const wheelItems = useMemo(() => {
    const filtered = items.filter((item) => {
      if (scope === 'figures_funko') {
        return item.category === 'Funko Pop!' || item.category === 'Figuras';
      }
      if (scope === 'gear_apparel') {
        return (
          item.category === 'Armas Réplica' ||
          item.category === 'Kits Armables' ||
          item.category === 'Ropa' ||
          item.category === 'Llaveros' ||
          item.category === 'Pósters'
        );
      }
      return true;
    });

    const source = filtered.length >= 4 ? filtered : items;
    const rotated = [...source];
    const offset = shuffleSeed % rotated.length;
    const shifted = [...rotated.slice(offset), ...rotated.slice(0, offset)];
    return shifted.slice(0, Math.min(8, shifted.length));
  }, [items, scope, shuffleSeed]);

  const sliceAngle = 360 / wheelItems.length;

  const handleSpin = () => {
    if (isSpinning || wheelItems.length === 0) return;
    setIsSpinning(true);

    const targetIndex = Math.floor(Math.random() * wheelItems.length);
    const sliceCenterDeg = targetIndex * sliceAngle + sliceAngle / 2;
    // Rotate wheel so sliceCenterDeg aligns with 0deg (top pointer)
    const desiredMod = (360 - sliceCenterDeg) % 360;
    const currentMod = ((rotationDeg % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const extraSpins = 360 * 5;
    const nextRotation = rotationDeg + extraSpins + deltaMod;

    setRotationDeg(nextRotation);

    window.setTimeout(() => {
      const winner = wheelItems[targetIndex];
      setWonItem(winner);
      setIsSpinning(false);
      onRecordHistory(winner);
    }, 3900);
  };

  return (
    <div className="space-y-10">
      <section className="bg-white border border-[#E4E4E0] rounded-xl p-5 sm:p-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFEFE9]">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#6B6B66]">
              Ruleta aleatoria · Premios reales del catálogo
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#141413] tracking-tight">
              Ruleta de Coleccionables
            </h1>
            <p className="text-sm text-[#52524E]">
              Gira la ruleta para que te toque un objeto aleatorio del catálogo, añádelo a tu
              colección o consulta dónde comprarlo más barato.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSpinning}
              onClick={() => setShuffleSeed((s) => s + 3)}
              className="w-full sm:w-auto min-h-[44px] px-3.5 py-2 text-xs font-medium bg-[#F4F4F0] hover:bg-[#EAEAE4] text-[#141413] rounded-lg inline-flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Cambiar objetos de la ruleta
            </button>
          </div>
        </div>

        {/* Scope selector (horizontally swipeable on mobile) */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
          <span className="text-xs font-medium text-[#6B6B66] mr-1 whitespace-nowrap shrink-0">
            Modo:
          </span>
          {(
            [
              { id: 'all', label: 'Todo el catálogo' },
              { id: 'figures_funko', label: 'Funko Pop! y Figuras' },
              { id: 'gear_apparel', label: 'Armas, Kits, Ropa y Pósters' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={isSpinning}
              onClick={() => {
                setScope(opt.id);
                setWonItem(null);
              }}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                scope === opt.id
                  ? 'bg-[#141413] text-white'
                  : 'bg-[#F4F4F0] text-[#52524E] hover:text-[#141413]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Wheel + Result Two-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Precision SVG Wheel */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center gap-5 sm:gap-6 py-1">
            <div className="relative w-full max-w-[290px] sm:max-w-[380px] aspect-square flex items-center justify-center">
              {/* Top Pointer */}
              <div
                className="absolute -top-2 left-1/2 -translate-x-1/2 z-20"
                aria-hidden="true"
              >
                <svg width="28" height="28" viewBox="0 0 28 28">
                  <polygon
                    points="14,26 2,4 26,4"
                    fill="#E04F26"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                </svg>
              </div>

              {/* Rotating Wheel */}
              <div
                className="w-full h-full rounded-full border-4 border-[#141413] bg-white overflow-hidden"
                style={{
                  transform: `rotate(${rotationDeg}deg)`,
                  transition: isSpinning
                    ? 'transform 3.9s cubic-bezier(0.16, 1, 0.3, 1)'
                    : 'none',
                }}
              >
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  {wheelItems.map((item, idx) => {
                    const startAngle = idx * sliceAngle;
                    const endAngle = startAngle + sliceAngle;
                    const midAngle = startAngle + sliceAngle / 2;
                    const path = createSlicePath(200, 200, 200, startAngle, endAngle);
                    const color = SLICE_COLORS[idx % SLICE_COLORS.length];

                    return (
                      <g key={item.id}>
                        <path d={path} fill={color} stroke="#FFFFFF" strokeWidth="2" />
                        <text
                          x="200"
                          y="200"
                          fill="#FFFFFF"
                          fontSize="12"
                          fontWeight="600"
                          textAnchor="end"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle - 90} 200 200) translate(178 0)`}
                        >
                          {shortWheelLabel(item)}
                        </text>
                      </g>
                    );
                  })}
                  <circle
                    cx="200"
                    cy="200"
                    r="28"
                    fill="#FFFFFF"
                    stroke="#141413"
                    strokeWidth="4"
                  />
                  <circle cx="200" cy="200" r="8" fill="#E04F26" />
                </svg>
              </div>
            </div>

            <button
              type="button"
              disabled={isSpinning}
              onClick={handleSpin}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 bg-[#E04F26] hover:bg-[#C9411B] disabled:opacity-50 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Dices className="w-4 h-4" aria-hidden="true" />
              {isSpinning ? 'Girando ruleta...' : 'Girar ruleta'}
            </button>
          </div>

          {/* Right: Won Item Card or Wheel Preview List */}
          <div className="lg:col-span-6">
            {wonItem ? (
              <div className="bg-[#F7F7F5] border border-[#E4E4E0] rounded-xl overflow-hidden">
                <div className="p-4 border-b border-[#E4E4E0] bg-white flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#E04F26]">
                    Objeto ganador de la ruleta
                  </span>
                  <span className="text-xs text-[#6B6B66] truncate">
                    {wonItem.franchise} · {wonItem.category}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#EFEFE9]">
                    <ProductArtwork item={wonItem} className="w-full h-full" />
                  </div>
                  <div className="sm:col-span-7 p-4 sm:p-5 space-y-4">
                    <div className="space-y-1.5">
                      <h2 className="text-lg font-bold text-[#141413] leading-snug">
                        {wonItem.name}
                      </h2>
                      <p className="text-xs text-[#52524E] leading-relaxed">
                        {wonItem.description}
                      </p>
                    </div>

                    <div className="flex items-baseline justify-between pt-2 border-t border-[#E4E4E0]">
                      <div>
                        <span className="text-xs text-[#6B6B66] mr-1.5">Mejor precio</span>
                        <span className="text-xl font-bold text-[#141413] font-mono-tabular">
                          {formatEUR(getOverallLowestPrice(wonItem))}
                        </span>
                      </div>
                      <div className="text-xs text-[#52524E] flex items-center gap-2">
                        <span className="inline-flex items-center gap-1">
                          <Store className="w-3.5 h-3.5" aria-hidden="true" />
                          {wonItem.onlineOffers.length}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                          {wonItem.physicalOffers.length}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onAddToCollection(wonItem, 'ruleta')}
                        className="min-h-[44px] py-2 px-3 rounded-lg text-xs font-medium bg-[#141413] hover:bg-[#2A2A27] text-white inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        {collectionIds.has(wonItem.id) ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            En Colección
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                            Guardar premio
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectItem(wonItem)}
                        className="min-h-[44px] py-2 px-3 rounded-lg text-xs font-medium bg-white border border-[#141413] text-[#141413] hover:bg-[#EFEFE9] cursor-pointer whitespace-nowrap"
                      >
                        Comparar precios
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[#F7F7F5] border border-[#E4E4E0] rounded-xl p-5 sm:p-6 space-y-4">
                <h2 className="text-base font-bold text-[#141413]">
                  Objetos cargados en esta ruleta ({wheelItems.length})
                </h2>
                <ul className="divide-y divide-[#E4E4E0] text-sm">
                  {wheelItems.map((item, idx) => (
                    <li
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="text-left hover:text-[#E04F26] transition-colors truncate cursor-pointer min-h-[36px]"
                      >
                        <span className="text-xs font-mono-tabular text-[#6B6B66] mr-2">
                          0{idx + 1}.
                        </span>
                        <span className="font-medium text-[#141413]">{item.name}</span>
                      </button>
                      <span className="text-xs font-mono-tabular text-[#52524E] shrink-0">
                        {formatEUR(getOverallLowestPrice(item))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Roulette History */}
      {history.length > 0 && (
        <section className="bg-white border border-[#E4E4E0] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#141413]">
            Historial reciente de la ruleta ({history.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {history.slice(0, 8).map((entry) => {
              const found = items.find((i) => i.id === entry.itemId);
              if (!found) return null;
              return (
                <button
                  key={entry.uid}
                  type="button"
                  onClick={() => onSelectItem(found)}
                  className="p-3 bg-[#F7F7F5] border border-[#E4E4E0] rounded-lg text-left hover:border-[#141413] transition-colors cursor-pointer"
                >
                  <div className="text-[11px] text-[#6B6B66]">
                    {found.franchise} · {entry.spunAt}
                  </div>
                  <div className="text-xs font-semibold text-[#141413] truncate mt-0.5">
                    {found.name}
                  </div>
                  <div className="text-xs font-mono-tabular text-[#E04F26] mt-1">
                    Desde {formatEUR(entry.lowestPrice)}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
