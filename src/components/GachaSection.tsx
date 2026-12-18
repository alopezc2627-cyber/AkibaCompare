import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Coins,
  RotateCcw,
  Sparkles,
  Store,
} from 'lucide-react';
import { formatEUR, getOverallLowestPrice } from '../data/catalog';
import { CatalogItem, GachaRarity } from '../types/catalog';
import { ProductArtwork } from './ProductArtwork';

interface GachaSectionProps {
  items: CatalogItem[];
  onSelectItem: (item: CatalogItem) => void;
  collectionIds: Set<string>;
  onAddToCollection: (item: CatalogItem, source: 'gacha') => void;
}

interface BannerConfig {
  id: string;
  title: string;
  subtitle: string;
  featuredIds: string[];
  poolIds: string[];
}

const BANNERS: BannerConfig[] = [
  {
    id: 'teyvat',
    title: 'Estandarte de Teyvat — Genshin Impact',
    subtitle: 'Probabilidad aumentada en figura Shogun Raiden 1/7, set Visión Hydro y réplicas coleccionables.',
    featuredIds: ['gi-figure-raiden', 'gi-keychain-vision', 'kny-katana-rengoku'],
    poolIds: [
      'gi-figure-raiden',
      'gi-keychain-vision',
      'kny-katana-rengoku',
      'cote-poster-white-room',
      'tg-hoodie-anteiku',
    ],
  },
  {
    id: 'shonen',
    title: 'Hechiceros y Pilares — Jujutsu & Kimetsu',
    subtitle: 'Objetos destacados de Satoru Gojo, Katana Nichirin de Rengoku, Nezuko Pop y Ayanokoji.',
    featuredIds: ['jjk-figure-gojo', 'kny-katana-rengoku', 'kny-funko-nezuko'],
    poolIds: [
      'jjk-figure-gojo',
      'kny-katana-rengoku',
      'kny-funko-nezuko',
      'cote-figure-ayanokoji',
      'cote-poster-white-room',
    ],
  },
  {
    id: 'eva-ghoul',
    title: 'Instrumentalidad y Distrito 20 — EVA & Tokyo Ghoul',
    subtitle: 'Kit armable EVA-01, Lanza de Longinus, Funko Kaneki y sudadera Anteiku.',
    featuredIds: ['eva-kit-01', 'eva-weapon-longinus', 'tg-funko-kaneki'],
    poolIds: [
      'eva-kit-01',
      'eva-weapon-longinus',
      'tg-funko-kaneki',
      'tg-hoodie-anteiku',
      'gi-keychain-vision',
    ],
  },
];

interface PullResult {
  uid: string;
  item: CatalogItem;
  rarity: GachaRarity;
}

export const GachaSection: React.FC<GachaSectionProps> = ({
  items,
  onSelectItem,
  collectionIds,
  onAddToCollection,
}) => {
  const [activeBannerId, setActiveBannerId] = useState<string>(BANNERS[0].id);
  const [crystals, setCrystals] = useState<number>(3200);
  const [pityCount, setPityCount] = useState<number>(0);
  const [lastPulls, setLastPulls] = useState<PullResult[]>([]);
  const [savedPullIds, setSavedPullIds] = useState<Set<string>>(new Set());

  const activeBanner = useMemo(
    () => BANNERS.find((b) => b.id === activeBannerId) ?? BANNERS[0],
    [activeBannerId]
  );

  const bannerPool = useMemo(
    () => items.filter((item) => activeBanner.poolIds.includes(item.id)),
    [items, activeBanner]
  );

  const genshinCatalogItems = useMemo(
    () =>
      items
        .filter((i) => i.franchise === 'Genshin Impact')
        .sort((a, b) => getOverallLowestPrice(a) - getOverallLowestPrice(b)),
    [items]
  );

  const runPulls = (count: 1 | 10) => {
    const cost = count * 160;
    if (crystals < cost) return;

    let currentPity = pityCount;
    const results: PullResult[] = [];

    const fiveStars = bannerPool.filter((i) => i.rarity === 5);
    const fourStars = bannerPool.filter((i) => i.rarity === 4);
    const threeStars = bannerPool.filter((i) => i.rarity === 3);

    for (let i = 0; i < count; i++) {
      currentPity += 1;
      const roll = Math.random();
      let chosen: CatalogItem;

      if (currentPity >= 10 || roll < 0.14) {
        const pool = fiveStars.length > 0 ? fiveStars : bannerPool;
        chosen = pool[Math.floor(Math.random() * pool.length)];
        currentPity = 0;
      } else if (roll < 0.58 || (count === 10 && i === 9 && !results.some((r) => r.rarity >= 4))) {
        const pool = fourStars.length > 0 ? fourStars : bannerPool;
        chosen = pool[Math.floor(Math.random() * pool.length)];
      } else {
        const pool = threeStars.length > 0 ? threeStars : bannerPool;
        chosen = pool[Math.floor(Math.random() * pool.length)];
      }

      results.push({
        uid: `${chosen.id}-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        item: chosen,
        rarity: chosen.rarity,
      });
    }

    setCrystals((prev) => prev - cost);
    setPityCount(currentPity);
    setLastPulls(results);
  };

  const handleSavePull = (pull: PullResult) => {
    onAddToCollection(pull.item, 'gacha');
    setSavedPullIds((prev) => {
      const next = new Set(prev);
      next.add(pull.uid);
      return next;
    });
  };

  const getRarityLabel = (rarity: GachaRarity) => {
    if (rarity === 5) return '5★ Legendario';
    if (rarity === 4) return '4★ Épico';
    return '3★ Raro';
  };

  const getRarityAccent = (rarity: GachaRarity) => {
    if (rarity === 5) return 'text-[#B45309]';
    if (rarity === 4) return 'text-[#6D28D9]';
    return 'text-[#0369A1]';
  };

  return (
    <div className="space-y-12">
      {/* Header & Banner Switcher */}
      <section className="bg-white border border-[#E4E4E0] rounded-xl p-5 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-[#EFEFE9]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#6B6B66]">
              Apartado Gacha · Inspirado en Genshin Impact y banners de colección
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#141413] tracking-tight text-balance">
              Simulador de Deseos y Catálogo Gacha
            </h1>
            <p className="text-sm text-[#52524E] leading-relaxed">
              Elige un estandarte activo, prueba tiradas x1 o x10 con contador de Pity
              asegurado y compara en tiendas reales cualquier objeto que te toque.
            </p>
          </div>

          {/* Crystal Balance & Pity Telemetry */}
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-4 bg-[#F7F7F5] border border-[#E4E4E0] rounded-xl p-4 shrink-0">
            <div>
              <div className="text-xs text-[#6B6B66]">Cristales</div>
              <div className="text-lg font-bold text-[#141413] font-mono-tabular flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
                {crystals.toLocaleString('es-ES')}
              </div>
            </div>
            <div className="h-8 w-px bg-[#E4E4E0]" aria-hidden="true" />
            <div>
              <div className="text-xs text-[#6B6B66]">Pity 5★</div>
              <div className="text-lg font-bold text-[#141413] font-mono-tabular">
                {pityCount} / 10
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCrystals((c) => c + 1600)}
              className="w-full sm:w-auto min-h-[40px] px-3 py-2 text-xs font-medium bg-white border border-[#DCDCD6] hover:border-[#141413] rounded-lg text-[#141413] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              +1.600 cristales
            </button>
          </div>
        </div>

        {/* Banner Selector Tabs (horizontally scrollable on mobile) */}
        <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
          {BANNERS.map((banner) => (
            <button
              key={banner.id}
              type="button"
              onClick={() => {
                setActiveBannerId(banner.id);
                setLastPulls([]);
              }}
              className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeBannerId === banner.id
                  ? 'bg-[#141413] text-white'
                  : 'bg-[#F4F4F0] text-[#52524E] hover:text-[#141413]'
              }`}
            >
              {banner.title}
            </button>
          ))}
        </div>

        {/* Active Banner Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#F7F7F5] border border-[#E4E4E0] rounded-xl p-4 sm:p-6">
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#B45309]">
                Estandarte activo · Pity 5★ cada 10 deseos
              </div>
              <h2 className="text-xl font-bold text-[#141413] text-balance">
                {activeBanner.title}
              </h2>
              <p className="text-sm text-[#52524E] leading-relaxed">
                {activeBanner.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                disabled={crystals < 160}
                onClick={() => runPulls(1)}
                className="min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-medium bg-white border border-[#141413] text-[#141413] hover:bg-[#EFEFE9] disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
              >
                Tirar x1 · 160 cristales
              </button>
              <button
                type="button"
                disabled={crystals < 1600}
                onClick={() => runPulls(10)}
                className="min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium bg-[#E04F26] hover:bg-[#C9411B] text-white disabled:opacity-40 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Tirar x10 · 1.600 cristales
              </button>
            </div>
          </div>

          {/* 3 Featured Banner Items */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {activeBanner.featuredIds.map((fid) => {
              const prod = items.find((i) => i.id === fid);
              if (!prod) return null;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => onSelectItem(prod)}
                  className="bg-white border border-[#E4E4E0] rounded-lg overflow-hidden text-left flex flex-col hover:-translate-y-0.5 transition-transform cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full bg-[#EFEFE9]">
                    <ProductArtwork item={prod} className="w-full h-full" />
                  </div>
                  <div className="p-3 space-y-1">
                    <div className={`text-[11px] font-semibold ${getRarityAccent(prod.rarity)}`}>
                      {getRarityLabel(prod.rarity)}
                    </div>
                    <div className="text-xs font-semibold text-[#141413] line-clamp-2">
                      {prod.name}
                    </div>
                    <div className="text-xs text-[#6B6B66] font-mono-tabular">
                      Desde {formatEUR(getOverallLowestPrice(prod))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pull Results Grid */}
        {lastPulls.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#141413]">
                Resultado de tu invocación ({lastPulls.length}{' '}
                {lastPulls.length === 1 ? 'objeto' : 'objetos'})
              </h3>
              <button
                type="button"
                onClick={() => {
                  lastPulls.forEach((p) => handleSavePull(p));
                }}
                className="min-h-[36px] text-xs font-medium text-[#E04F26] hover:underline cursor-pointer"
              >
                Guardar todos en Mi Colección
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {lastPulls.map((pull) => {
                const isSaved =
                  savedPullIds.has(pull.uid) || collectionIds.has(pull.item.id);
                return (
                  <div
                    key={pull.uid}
                    className={`bg-white rounded-lg border overflow-hidden flex flex-col justify-between ${
                      pull.rarity === 5
                        ? 'border-[#B45309]'
                        : pull.rarity === 4
                        ? 'border-[#7C3AED]'
                        : 'border-[#E4E4E0]'
                    }`}
                  >
                    <div>
                      <div className="aspect-[4/3] bg-[#EFEFE9]">
                        <ProductArtwork item={pull.item} className="w-full h-full" />
                      </div>
                      <div className="p-3 space-y-1">
                        <div className={`text-xs font-bold ${getRarityAccent(pull.rarity)}`}>
                          {getRarityLabel(pull.rarity)}
                        </div>
                        <div className="text-xs font-semibold text-[#141413] line-clamp-2">
                          {pull.item.name}
                        </div>
                        <div className="text-[11px] text-[#6B6B66] font-mono-tabular">
                          {formatEUR(getOverallLowestPrice(pull.item))}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 pt-0 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectItem(pull.item)}
                        className="flex-1 min-h-[38px] py-1.5 px-2 bg-[#141413] text-white text-[11px] font-medium rounded-md hover:bg-[#2A2A27] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Comparar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSavePull(pull)}
                        aria-label={`Guardar ${pull.item.name} en colección`}
                        className={`min-w-[38px] min-h-[38px] flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
                          isSaved
                            ? 'border-[#15803D] text-[#15803D] bg-[#F0FDF4]'
                            : 'border-[#E4E4E0] text-[#52524E] hover:border-[#141413]'
                        }`}
                      >
                        {isSaved ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Dedicated Genshin Impact Merch Price Comparison List */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-[#141413]">
            Catálogo Gacha y Genshin Impact (menor a mayor precio)
          </h2>
          <p className="text-sm text-[#52524E]">
            Todos los productos oficiales de Genshin Impact disponibles en el comparador de tiendas online y físicas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {genshinCatalogItems.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#E4E4E0] rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="aspect-[4/3] w-full bg-[#EFEFE9] block cursor-pointer"
                >
                  <ProductArtwork item={item} className="w-full h-full" />
                </button>
                <div className="p-5 space-y-2">
                  <div className="text-xs text-[#6B6B66]">
                    {item.franchise} · {item.category}
                  </div>
                  <h3 className="text-base font-semibold text-[#141413] leading-snug">
                    {item.name}
                  </h3>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center justify-between border-t border-[#EFEFE9] mt-2 pt-4">
                <div>
                  <span className="text-xs text-[#6B6B66] mr-1">Desde</span>
                  <span className="text-lg font-bold text-[#141413] font-mono-tabular">
                    {formatEUR(getOverallLowestPrice(item))}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="px-3.5 py-2 bg-[#141413] hover:bg-[#2A2A27] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  Ver tiendas
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
