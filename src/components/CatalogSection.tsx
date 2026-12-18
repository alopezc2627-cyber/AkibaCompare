import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Bookmark,
  Check,
  MapPin,
  Search,
  Store,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  FRANCHISES,
  HERO_SHOWCASE_IMAGE,
  formatEUR,
  getMaxSavings,
  getOverallLowestPrice,
} from '../data/catalog';
import { CatalogItem, Franchise, ProductCategory } from '../types/catalog';
import { ProductArtwork } from './ProductArtwork';
import { PWAInstallButton } from './PWAInstallButton';

interface CatalogSectionProps {
  items: CatalogItem[];
  onSelectItem: (item: CatalogItem) => void;
  collectionIds: Set<string>;
  onToggleCollection: (item: CatalogItem) => void;
  onGoToGacha: () => void;
  onGoToRoulette: () => void;
}

type SortOption = 'price_asc' | 'price_desc' | 'savings_desc';

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  items,
  onSelectItem,
  collectionIds,
  onToggleCollection,
  onGoToGacha,
  onGoToRoulette,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFranchise, setSelectedFranchise] = useState<Franchise | 'Todas'>('Todas');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'Todas'>('Todas');
  const [sortBy, setSortBy] = useState<SortOption>('price_asc');
  const [heroImgError, setHeroImgError] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      const matchesFranchise =
        selectedFranchise === 'Todas' || item.franchise === selectedFranchise;
      const matchesCategory =
        selectedCategory === 'Todas' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.franchise.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q);
      return matchesFranchise && matchesCategory && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price_asc') {
        return getOverallLowestPrice(a) - getOverallLowestPrice(b);
      }
      if (sortBy === 'price_desc') {
        return getOverallLowestPrice(b) - getOverallLowestPrice(a);
      }
      return getMaxSavings(b) - getMaxSavings(a);
    });
  }, [items, searchQuery, selectedFranchise, selectedCategory, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedFranchise('Todas');
    setSelectedCategory('Todas');
    setSortBy('price_asc');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedFranchise !== 'Todas' ||
    selectedCategory !== 'Todas';

  return (
    <div className="space-y-8 md:space-y-12">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 items-stretch bg-white border border-[#E4E4E0] rounded-xl overflow-hidden">
        <div className="lg:col-span-6 p-5 sm:p-8 lg:p-12 flex flex-col justify-between gap-5 order-2 lg:order-1">
          <div className="space-y-3 sm:space-y-4">
            <p className="text-xs font-medium tracking-wide text-[#6B6B66]">
              Comparador de coleccionables · Tiendas online y físicas
            </p>
            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#141413] leading-[1.15] text-balance">
              Encuentra el mejor precio para tu vitrina de anime y Funko Pop.
            </h1>
            <p className="text-sm sm:text-[15px] text-[#52524E] leading-relaxed max-w-xl">
              Compara al instante ofertas ordenadas de menor a mayor en tiendas
              online y comercios físicos de España. Desde figuras escala y kits
              EVA armables hasta katanas réplica, ropa y pósters.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            <a
              href="#catalogo-grid"
              className="col-span-2 sm:col-span-1 min-h-[44px] flex items-center justify-center px-5 py-2.5 bg-[#E04F26] hover:bg-[#C9411B] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Explorar catálogo
            </a>
            <button
              type="button"
              onClick={onGoToGacha}
              className="min-h-[44px] flex items-center justify-center px-4 py-2.5 bg-[#F4F4F0] hover:bg-[#EAEAE4] text-[#141413] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Apartado Gacha
            </button>
            <button
              type="button"
              onClick={onGoToRoulette}
              className="min-h-[44px] flex items-center justify-center px-4 py-2.5 border border-[#DCDCD6] hover:border-[#141413] text-[#141413] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Probar ruleta
            </button>
            <PWAInstallButton />
          </div>
        </div>

        <div className="lg:col-span-6 relative h-48 sm:h-64 lg:h-auto lg:min-h-[380px] bg-[#EFEFE9] order-1 lg:order-2">
          {!heroImgError ? (
            <img
              src={HERO_SHOWCASE_IMAGE}
              alt="Estantería con figuras Funko Pop, kit armable Evangelion, katana Nichirin y llaveros anime"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-sm text-[#6B6B66]">
              Vitrina de coleccionables AkibaCompare
            </div>
          )}
        </div>
      </section>

      {/* Idealo-Style Search, Franchise & Category Filters */}
      <section id="catalogo-grid" className="space-y-5 sm:space-y-6">
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-4 sm:p-5 space-y-4 sm:space-y-5">
          <div className="flex flex-col md:flex-row gap-3 md:gap-4 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#6B6B66] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar figura, Funko Pop, katana, Kaneki..."
                aria-label="Buscar productos en el catálogo"
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm bg-[#F7F7F5] border border-[#E4E4E0] rounded-lg text-[#141413] placeholder:text-[#787872] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E04F26]"
              />
            </div>

            {/* Sort Control (Default: Menor a mayor) */}
            <div className="flex items-center gap-2 shrink-0">
              <ArrowUpDown className="w-4 h-4 text-[#6B6B66]" aria-hidden="true" />
              <label htmlFor="catalog-sort" className="text-xs font-medium text-[#52524E] whitespace-nowrap">
                Ordenar:
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="flex-1 md:flex-none min-h-[44px] py-2 px-3 text-sm font-medium bg-[#F7F7F5] border border-[#E4E4E0] rounded-lg text-[#141413] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E04F26] cursor-pointer"
              >
                <option value="price_asc">Precio: menor a mayor</option>
                <option value="price_desc">Precio: mayor a menor</option>
                <option value="savings_desc">Mayor ahorro comparado</option>
              </select>
            </div>
          </div>

          {/* Franchise Filter Tabs (horizontally swipeable on mobile) */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#6B6B66]">Franquicia / Anime</div>
            <div className="flex flex-nowrap md:flex-wrap gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedFranchise('Todas')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedFranchise === 'Todas'
                    ? 'bg-[#141413] text-white'
                    : 'bg-[#F4F4F0] text-[#52524E] hover:text-[#141413] hover:bg-[#EAEAE4]'
                }`}
              >
                Todas las series
              </button>
              {FRANCHISES.map((franchise) => (
                <button
                  key={franchise}
                  type="button"
                  onClick={() => setSelectedFranchise(franchise)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedFranchise === franchise
                      ? 'bg-[#141413] text-white'
                      : 'bg-[#F4F4F0] text-[#52524E] hover:text-[#141413] hover:bg-[#EAEAE4]'
                  }`}
                >
                  {franchise}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Tabs (horizontally swipeable on mobile) */}
          <div className="space-y-2 pt-1 border-t border-[#EFEFE9]">
            <div className="text-xs font-medium text-[#6B6B66] pt-2">Categoría de objeto</div>
            <div className="flex flex-nowrap md:flex-wrap gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('Todas')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'Todas'
                    ? 'bg-[#E04F26] text-white'
                    : 'bg-[#F4F4F0] text-[#52524E] hover:text-[#141413] hover:bg-[#EAEAE4]'
                }`}
              >
                Todo el catálogo
              </button>
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === category
                      ? 'bg-[#E04F26] text-white'
                      : 'bg-[#F4F4F0] text-[#52524E] hover:text-[#141413] hover:bg-[#EAEAE4]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Result summary row */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <p className="text-xs sm:text-sm text-[#52524E]">
            Mostrando{' '}
            <span className="font-semibold text-[#141413] tabular-nums">
              {filteredItems.length}
            </span>{' '}
            {filteredItems.length === 1 ? 'producto' : 'productos'} ordenados{' '}
            {sortBy === 'price_asc'
              ? 'de menor a mayor precio'
              : sortBy === 'price_desc'
              ? 'de mayor a menor precio'
              : 'por mayor diferencia de precio'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-[#E04F26] hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Catalog Product Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-[#E4E4E0] rounded-xl p-10 text-center space-y-3">
            <p className="text-base font-semibold text-[#141413]">
              No hay objetos que coincidan con tu búsqueda
            </p>
            <p className="text-sm text-[#6B6B66]">
              Prueba a quitar alguno de los filtros de anime o categoría para ver todo el catálogo.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 min-h-[44px] px-5 py-2.5 bg-[#141413] text-white text-sm font-medium rounded-lg cursor-pointer"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredItems.map((item) => {
              const lowestPrice = getOverallLowestPrice(item);
              const maxSavings = getMaxSavings(item);
              const inCollection = collectionIds.has(item.id);

              return (
                <article
                  key={item.id}
                  className="group bg-white border border-[#E4E4E0] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {/* Visual Showcase */}
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="relative aspect-[4/3] w-full bg-[#EFEFE9] overflow-hidden text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E04F26]"
                  >
                    <ProductArtwork
                      item={item}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  {/* Product Metadata & Idealo Price Summary */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs text-[#6B6B66]">
                        <span className="truncate">{item.franchise}</span>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap">{item.category}</span>
                      </div>

                      <h2 className="text-[16px] font-semibold text-[#141413] leading-snug line-clamp-2">
                        <button
                          type="button"
                          onClick={() => onSelectItem(item)}
                          className="text-left hover:text-[#E04F26] transition-colors cursor-pointer"
                        >
                          {item.name}
                        </button>
                      </h2>
                    </div>

                    <div className="pt-3 border-t border-[#EFEFE9] space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="text-xs text-[#6B6B66] mr-1.5">Desde</span>
                          <span className="text-xl font-bold text-[#141413] font-mono-tabular">
                            {formatEUR(lowestPrice)}
                          </span>
                        </div>
                        {maxSavings >= 3 && (
                          <span className="text-xs font-medium text-[#15803D] tabular-nums">
                            Ahorra {formatEUR(maxSavings)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-[#52524E]">
                        <span className="inline-flex items-center gap-1">
                          <Store className="w-3.5 h-3.5 text-[#6B6B66]" aria-hidden="true" />
                          {item.onlineOffers.length} online
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#6B6B66]" aria-hidden="true" />
                          {item.physicalOffers.length} físicas
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onSelectItem(item)}
                          className="flex-1 min-h-[44px] py-2 px-3 bg-[#141413] hover:bg-[#2A2A27] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Comparar precios
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleCollection(item)}
                          aria-label={
                            inCollection
                              ? `Quitar ${item.name} de mi colección`
                              : `Guardar ${item.name} en mi colección`
                          }
                          className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                            inCollection
                              ? 'border-[#141413] bg-[#F4F4F0] text-[#141413]'
                              : 'border-[#E4E4E0] text-[#52524E] hover:border-[#141413] hover:text-[#141413]'
                          }`}
                        >
                          {inCollection ? (
                            <Check className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Bookmark className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
