import { useEffect, useMemo, useState } from 'react';
import { Dices, LayoutGrid, Scale, Sparkles } from 'lucide-react';
import { BrandIcon } from './components/BrandIcon';
import { CatalogSection } from './components/CatalogSection';
import { CollectionDrawer } from './components/CollectionDrawer';
import { GachaSection } from './components/GachaSection';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PriceComparator } from './components/PriceComparator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RouletteSection } from './components/RouletteSection';
import { CATALOG_ITEMS, getOverallLowestPrice } from './data/catalog';
import {
  CatalogItem,
  CollectionEntry,
  RouletteHistoryEntry,
} from './types/catalog';

type ActiveSection = 'catalogo' | 'comparador' | 'gacha' | 'ruleta';

const STORAGE_COLLECTION_KEY = 'akibacompare_collection_v1';
const STORAGE_HISTORY_KEY = 'akibacompare_roulette_history_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('catalogo');
  const [selectedItem, setSelectedItem] = useState<CatalogItem>(CATALOG_ITEMS[0]);
  const [isCollectionOpen, setIsCollectionOpen] = useState(false);

  const [collection, setCollection] = useState<CollectionEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COLLECTION_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage read error
    }
    return [
      {
        uid: 'init-1',
        itemId: 'tg-funko-kaneki',
        source: 'comparador',
        addedAt: 'Hoy',
      },
    ];
  });

  const [rouletteHistory, setRouletteHistory] = useState<RouletteHistoryEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage read error
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COLLECTION_KEY, JSON.stringify(collection));
    } catch {
      // ignore storage write error
    }
  }, [collection]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(rouletteHistory));
    } catch {
      // ignore storage write error
    }
  }, [rouletteHistory]);

  const collectionIds = useMemo(
    () => new Set(collection.map((entry) => entry.itemId)),
    [collection]
  );

  const handleSelectSection = (section: ActiveSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectItemForComparison = (item: CatalogItem) => {
    setSelectedItem(item);
    setActiveSection('comparador');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCollection = (item: CatalogItem) => {
    setCollection((prev) => {
      const exists = prev.some((e) => e.itemId === item.id);
      if (exists) {
        return prev.filter((e) => e.itemId !== item.id);
      }
      return [
        {
          uid: `${item.id}-${Date.now()}`,
          itemId: item.id,
          source: 'comparador',
          addedAt: new Date().toLocaleDateString('es-ES'),
        },
        ...prev,
      ];
    });
  };

  const handleAddToCollection = (
    item: CatalogItem,
    source: 'gacha' | 'ruleta'
  ) => {
    setCollection((prev) => [
      {
        uid: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        itemId: item.id,
        source,
        addedAt: new Date().toLocaleDateString('es-ES'),
      },
      ...prev,
    ]);
  };

  const handleRemoveEntry = (uid: string) => {
    setCollection((prev) => prev.filter((e) => e.uid !== uid));
  };

  const handleRecordRouletteHistory = (item: CatalogItem) => {
    const entry: RouletteHistoryEntry = {
      uid: `spin-${Date.now()}`,
      itemId: item.id,
      spunAt: new Date().toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      lowestPrice: getOverallLowestPrice(item),
    };
    setRouletteHistory((prev) => [entry, ...prev].slice(0, 16));
  };

  const navItems: {
    id: ActiveSection;
    label: string;
    icon: typeof LayoutGrid;
  }[] = [
    { id: 'catalogo', label: 'Catálogo', icon: LayoutGrid },
    { id: 'comparador', label: 'Comparador', icon: Scale },
    { id: 'gacha', label: 'Gacha', icon: Sparkles },
    { id: 'ruleta', label: 'Ruleta', icon: Dices },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#141413]">
      {/* Top Bar: Compact non-sticky on mobile (saves vertical space), sticky 3-zone on desktop */}
      <header className="md:sticky md:top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#E4E4E0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand Icon + Wordmark */}
          <button
            type="button"
            onClick={() => handleSelectSection('catalogo')}
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#141413] whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
          >
            <BrandIcon className="w-7 h-7 shrink-0 rounded-md" />
            <span>AkibaCompare</span>
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((nav) => {
              const isActive = activeSection === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => handleSelectSection(nav.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#E04F26] text-[#141413] font-semibold'
                      : 'border-transparent text-[#52524E] hover:text-[#141413] hover:border-[#DCDCD6]'
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsCollectionOpen(true)}
              className="px-3.5 sm:px-4 min-h-[40px] py-2 text-xs font-medium text-white bg-[#141413] hover:bg-[#2A2A27] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              Mi Colección ({collection.length})
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 md:py-10">
        {activeSection === 'catalogo' && (
          <CatalogSection
            items={CATALOG_ITEMS}
            onSelectItem={handleSelectItemForComparison}
            collectionIds={collectionIds}
            onToggleCollection={handleToggleCollection}
            onGoToGacha={() => handleSelectSection('gacha')}
            onGoToRoulette={() => handleSelectSection('ruleta')}
          />
        )}

        {activeSection === 'comparador' && (
          <PriceComparator
            item={selectedItem}
            allItems={CATALOG_ITEMS}
            onSelectItem={setSelectedItem}
            onBackToCatalog={() => handleSelectSection('catalogo')}
            inCollection={collectionIds.has(selectedItem.id)}
            onToggleCollection={handleToggleCollection}
          />
        )}

        {activeSection === 'gacha' && (
          <GachaSection
            items={CATALOG_ITEMS}
            onSelectItem={handleSelectItemForComparison}
            collectionIds={collectionIds}
            onAddToCollection={handleAddToCollection}
          />
        )}

        {activeSection === 'ruleta' && (
          <RouletteSection
            items={CATALOG_ITEMS}
            onSelectItem={handleSelectItemForComparison}
            collectionIds={collectionIds}
            onAddToCollection={handleAddToCollection}
            history={rouletteHistory}
            onRecordHistory={handleRecordRouletteHistory}
          />
        )}
      </main>

      {/* Quiet Editorial Footer (extra bottom padding on mobile for fixed tab bar) */}
      <footer className="border-t border-[#E4E4E0] bg-white mt-8 md:mt-12 pb-20 md:pb-0">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B6B66]">
          <div className="flex items-center gap-3">
            <BrandIcon className="w-6 h-6 shrink-0 rounded-md" />
            <div className="space-y-0.5">
              <p className="font-semibold text-[#141413]">AkibaCompare</p>
              <p>
                Comparador de coleccionables anime, Funko Pop, tiendas físicas, Gacha y ruleta.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 whitespace-nowrap">
            {navItems.map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => handleSelectSection(nav.id)}
                className="hidden sm:inline-block hover:text-[#141413] cursor-pointer"
              >
                {nav.label}
              </button>
            ))}
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      {/* Mobile Thumb-Zone Fixed Bottom Tab Bar (Single sticky surface on mobile, <=10% height) */}
      <nav
        aria-label="Navegación inferior móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E4E0] pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {navItems.map((nav) => {
            const Icon = nav.icon;
            const isActive = activeSection === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => handleSelectSection(nav.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] transition-colors cursor-pointer ${
                  isActive ? 'text-[#E04F26]' : 'text-[#52524E]'
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium mt-1 whitespace-nowrap">
                  {nav.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Collection Drawer / Mobile Bottom Sheet */}
      <CollectionDrawer
        isOpen={isCollectionOpen}
        onClose={() => setIsCollectionOpen(false)}
        entries={collection}
        items={CATALOG_ITEMS}
        onRemoveEntry={handleRemoveEntry}
        onSelectItem={handleSelectItemForComparison}
      />
    </div>
  );
}
