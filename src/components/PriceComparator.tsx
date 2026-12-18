import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import {
  CITIES,
  formatEUR,
  getLowestOnlineTotal,
  getLowestPhysicalPrice,
  getMaxSavings,
  getSortedOnlineOffers,
  getSortedPhysicalOffers,
} from '../data/catalog';
import {
  CatalogItem,
  CityName,
  OnlineOffer,
  PhysicalStoreOffer,
} from '../types/catalog';
import { ProductArtwork } from './ProductArtwork';

interface PriceComparatorProps {
  item: CatalogItem;
  allItems: CatalogItem[];
  onSelectItem: (item: CatalogItem) => void;
  onBackToCatalog: () => void;
  inCollection: boolean;
  onToggleCollection: (item: CatalogItem) => void;
}

export const PriceComparator: React.FC<PriceComparatorProps> = ({
  item,
  allItems,
  onSelectItem,
  onBackToCatalog,
  inCollection,
  onToggleCollection,
}) => {
  const [includeShipping, setIncludeShipping] = useState(true);
  const [cityFilter, setCityFilter] = useState<CityName | 'Todas'>('Todas');
  const [selectedPhysicalId, setSelectedPhysicalId] = useState<string | null>(null);
  const [reservedStoreIds, setReservedStoreIds] = useState<Record<string, string>>({});
  const [activeOnlinePreview, setActiveOnlinePreview] = useState<OnlineOffer | null>(null);

  const sortedOnline = useMemo(
    () => getSortedOnlineOffers(item, includeShipping),
    [item, includeShipping]
  );

  const sortedPhysical = useMemo(
    () => getSortedPhysicalOffers(item, cityFilter),
    [item, cityFilter]
  );

  const activePhysicalStore: PhysicalStoreOffer | undefined = useMemo(() => {
    if (sortedPhysical.length === 0) return undefined;
    return (
      sortedPhysical.find((s) => s.id === selectedPhysicalId) ?? sortedPhysical[0]
    );
  }, [sortedPhysical, selectedPhysicalId]);

  const lowestOnline = getLowestOnlineTotal(item);
  const lowestPhysical = getLowestPhysicalPrice(item);
  const maxSavings = getMaxSavings(item);

  const handleReservePickup = (store: PhysicalStoreOffer) => {
    const code = `AKB-${store.city.slice(0, 3).toUpperCase()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    setReservedStoreIds((prev) => ({ ...prev, [store.id]: code }));
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb & Quick Product Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#E4E4E0]">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[#52524E] hover:text-[#141413] transition-colors cursor-pointer whitespace-nowrap self-start"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Volver al catálogo
        </button>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <label
            htmlFor="quick-compare-select"
            className="text-xs font-medium text-[#6B6B66] whitespace-nowrap"
          >
            Producto:
          </label>
          <select
            id="quick-compare-select"
            value={item.id}
            onChange={(e) => {
              const found = allItems.find((x) => x.id === e.target.value);
              if (found) {
                setSelectedPhysicalId(null);
                setActiveOnlinePreview(null);
                onSelectItem(found);
              }
            }}
            className="flex-1 sm:max-w-[300px] min-h-[44px] py-2 px-3 text-xs font-medium bg-white border border-[#E4E4E0] rounded-lg text-[#141413] truncate focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E04F26] cursor-pointer"
          >
            {allItems.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.franchise} — {prod.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main 2-Column Idealo Comparison Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Sticky Column: Product Showcase & Specs */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E4E4E0] rounded-xl overflow-hidden">
          <div className="aspect-[4/3] bg-[#EFEFE9] border-b border-[#E4E4E0]">
            <ProductArtwork item={item} className="w-full h-full" />
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6B66]">
                <span>{item.franchise}</span>
                <span aria-hidden="true">·</span>
                <span>{item.category}</span>
                <span aria-hidden="true">·</span>
                <span>{item.manufacturer}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#141413] leading-snug text-balance">
                {item.name}
              </h1>
              <p className="text-sm text-[#52524E] leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Price Summary Box */}
            <div className="bg-[#F7F7F5] border border-[#E4E4E0] rounded-lg p-4 grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-[#6B6B66]">Mejor precio online</div>
                <div className="text-xl sm:text-2xl font-bold text-[#E04F26] font-mono-tabular mt-0.5">
                  {formatEUR(lowestOnline)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B6B66]">En tienda física desde</div>
                <div className="text-xl sm:text-2xl font-bold text-[#141413] font-mono-tabular mt-0.5">
                  {lowestPhysical !== null ? formatEUR(lowestPhysical) : 'Solo online'}
                </div>
              </div>
              {maxSavings > 0 && (
                <div className="col-span-2 pt-2 border-t border-[#E4E4E0] text-xs text-[#15803D] font-medium">
                  Diferencia detectada de hasta {formatEUR(maxSavings)} entre tiendas comparadas.
                </div>
              )}
            </div>

            {/* Specifications */}
            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold tracking-wide text-[#6B6B66]">
                Ficha del coleccionable
              </h2>
              <dl className="divide-y divide-[#EFEFE9] text-sm">
                <div className="py-2 flex justify-between gap-4">
                  <dt className="text-[#6B6B66]">Tamaño / Escala</dt>
                  <dd className="font-medium text-[#141413] text-right">{item.scaleOrSize}</dd>
                </div>
                {item.specs.map((spec) => (
                  <div key={spec.label} className="py-2 flex justify-between gap-4">
                    <dt className="text-[#6B6B66]">{spec.label}</dt>
                    <dd className="font-medium text-[#141413] text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <button
              type="button"
              onClick={() => onToggleCollection(item)}
              className={`w-full min-h-[44px] py-2.5 px-4 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                inCollection
                  ? 'bg-[#F4F4F0] text-[#141413] border border-[#141413]'
                  : 'bg-[#141413] hover:bg-[#2A2A27] text-white'
              }`}
            >
              {inCollection ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Guardado en Mi Colección
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  Guardar en Mi Colección
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Right Column: Online Offers + Physical Stores (Sorted Lowest to Highest) */}
        <div className="lg:col-span-7 space-y-6 lg:space-y-8">
          {/* SECTION 1: ONLINE STORES */}
          <section className="bg-white border border-[#E4E4E0] rounded-xl overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#E4E4E0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#141413] flex items-center gap-2">
                  <Store className="w-5 h-5 text-[#E04F26]" aria-hidden="true" />
                  Tiendas Online ({sortedOnline.length})
                </h2>
                <p className="text-xs text-[#6B6B66] mt-0.5">
                  Ordenadas automáticamente de menor a mayor precio
                </p>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-1 p-1 bg-[#F4F4F0] rounded-lg w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setIncludeShipping(true)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    includeShipping
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#52524E] hover:text-[#141413]'
                  }`}
                >
                  Total + envío
                </button>
                <button
                  type="button"
                  onClick={() => setIncludeShipping(false)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    !includeShipping
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#52524E] hover:text-[#141413]'
                  }`}
                >
                  Solo producto
                </button>
              </div>
            </div>

            {/* Online Offer Rows */}
            <div className="divide-y divide-[#EFEFE9]">
              {sortedOnline.map((offer, idx) => {
                const total = offer.price + offer.shipping;
                const isBest = idx === 0;
                const isPreviewed = activeOnlinePreview?.id === offer.id;

                return (
                  <div
                    key={offer.id}
                    className={`p-4 sm:p-5 transition-colors ${
                      isBest ? 'bg-[#FFF9F6]' : 'bg-white hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono-tabular text-[#6B6B66]">
                            #{idx + 1}
                          </span>
                          <h3 className="text-base font-semibold text-[#141413]">
                            {offer.storeName}
                          </h3>
                          {isBest && (
                            <span className="text-xs font-semibold text-[#E04F26]">
                              · Mejor precio
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#52524E]">
                          <span>{offer.storeDomain}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                            {offer.rating.toFixed(1)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5 text-[#6B6B66]" aria-hidden="true" />
                            {offer.deliveryTime}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#15803D] font-medium">{offer.stockNote}</span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between sm:justify-end gap-3 sm:gap-5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#EFEFE9]">
                        <div className="flex sm:block items-baseline justify-between text-left sm:text-right">
                          <div className="text-lg font-bold text-[#141413] font-mono-tabular">
                            {formatEUR(includeShipping ? total : offer.price)}
                          </div>
                          <div className="text-xs text-[#6B6B66] font-mono-tabular">
                            {offer.shipping === 0
                              ? 'Envío gratis'
                              : `${formatEUR(offer.price)} + ${formatEUR(offer.shipping)} envío`}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setActiveOnlinePreview(isPreviewed ? null : offer)
                          }
                          className={`w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isBest
                              ? 'bg-[#E04F26] hover:bg-[#C9411B] text-white'
                              : 'bg-[#141413] hover:bg-[#2A2A27] text-white'
                          }`}
                        >
                          {isPreviewed ? 'Cerrar ficha' : 'Ir a la tienda'}
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {isPreviewed && (
                      <div className="mt-4 pt-4 border-t border-[#E4E4E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-white p-3.5 rounded-lg border">
                        <div className="space-y-0.5 text-[#52524E]">
                          <p className="font-semibold text-[#141413]">
                            Enlace verificado en {offer.storeName} ({offer.condition})
                          </p>
                          <p className="break-all">
                            https://{offer.storeDomain}/producto/{item.id} · Total final:{' '}
                            <span className="font-semibold text-[#141413] font-mono-tabular">
                              {formatEUR(total)}
                            </span>
                          </p>
                        </div>
                        <span className="text-[#15803D] font-semibold whitespace-nowrap">
                          Disponibilidad confirmada
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* SECTION 2: PHYSICAL STORES + INTERACTIVE LOCATION MAP */}
          <section className="bg-white border border-[#E4E4E0] rounded-xl overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#E4E4E0] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#141413] flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#E04F26]" aria-hidden="true" />
                    Tiendas Físicas con Stock ({sortedPhysical.length})
                  </h2>
                  <p className="text-xs text-[#6B6B66] mt-0.5">
                    Ordenadas de menor a mayor precio · Recogida en tienda o reserva 24h
                  </p>
                </div>
              </div>

              {/* City filter (horizontally swipeable on mobile) */}
              <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setCityFilter('Todas');
                    setSelectedPhysicalId(null);
                  }}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cityFilter === 'Todas'
                      ? 'bg-[#141413] text-white'
                      : 'bg-[#F4F4F0] text-[#52524E] hover:text-[#141413]'
                  }`}
                >
                  Todas las ciudades
                </button>
                {CITIES.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      setCityFilter(city);
                      setSelectedPhysicalId(null);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cityFilter === city
                        ? 'bg-[#141413] text-white'
                        : 'bg-[#F4F4F0] text-[#52524E] hover:text-[#141413]'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            {sortedPhysical.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-sm font-medium text-[#141413]">
                  Sin stock físico en {cityFilter} para este artículo ahora mismo.
                </p>
                <p className="text-xs text-[#6B6B66]">
                  Selecciona &ldquo;Todas las ciudades&rdquo; para ver otras tiendas físicas
                  disponibles.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Physical Store List */}
                <div className="md:col-span-7 divide-y divide-[#EFEFE9]">
                  {sortedPhysical.map((store, idx) => {
                    const isSelected = activePhysicalStore?.id === store.id;
                    const reservationCode = reservedStoreIds[store.id];

                    return (
                      <div
                        key={store.id}
                        className={`p-4 sm:p-5 transition-colors ${
                          isSelected ? 'bg-[#F7F7F5]' : 'bg-white hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono-tabular text-[#6B6B66]">
                                #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedPhysicalId(store.id)}
                                className="text-left text-base font-semibold text-[#141413] hover:text-[#E04F26] cursor-pointer"
                              >
                                {store.storeName}
                              </button>
                            </div>
                            <p className="text-xs text-[#52524E]">
                              {store.address} · {store.district}, {store.city}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B6B66] pt-0.5">
                              <span className="inline-flex items-center gap-1">
                                <Navigation className="w-3 h-3" aria-hidden="true" />
                                Metro {store.metro}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" aria-hidden="true" />
                                {store.hours}
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-lg font-bold text-[#141413] font-mono-tabular">
                              {formatEUR(store.price)}
                            </div>
                            <div className="text-xs text-[#15803D] font-medium">
                              {store.stockUnits} uds. · {store.pickupReady}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedPhysicalId(store.id)}
                            className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#141413] bg-white text-[#141413]'
                                : 'border-[#E4E4E0] text-[#52524E] hover:border-[#141413]'
                            }`}
                          >
                            Ver en el mapa
                          </button>

                          {reservationCode ? (
                            <span className="min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-1.5 text-xs font-semibold text-[#15803D]">
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Reservado ({reservationCode})
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleReservePickup(store)}
                              className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#141413] hover:bg-[#2A2A27] text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                              Reservar recogida
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Stylized Interactive Store District Map */}
                <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-[#E4E4E0] bg-[#EFEFE9] p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#52524E] mb-3">
                      <span className="font-semibold text-[#141413]">
                        Ubicación en {activePhysicalStore?.city}
                      </span>
                      <span className="tabular-nums">
                        A {activePhysicalStore?.distanceKm.toFixed(1)} km del centro
                      </span>
                    </div>

                    {/* Clean Vector Map */}
                    <div className="relative aspect-[4/3] bg-[#F7F7F5] border border-[#DCDCD6] rounded-lg overflow-hidden">
                      <svg viewBox="0 0 200 150" className="w-full h-full">
                        {/* Subtle city blocks & streets */}
                        <rect width="200" height="150" fill="#F4F4F0" />
                        <path
                          d="M0 35 H200 M0 75 H200 M0 115 H200 M40 0 V150 M95 0 V150 M150 0 V150"
                          stroke="#E4E4E0"
                          strokeWidth="6"
                        />
                        <path
                          d="M18 140 L180 15"
                          stroke="#D6D6CE"
                          strokeWidth="4"
                          strokeDasharray="6 4"
                        />
                        {/* Parks */}
                        <rect x="104" y="82" width="38" height="26" rx="3" fill="#DDE8DB" />
                        <rect x="10" y="10" width="24" height="18" rx="3" fill="#DDE8DB" />

                        {/* Store Pins */}
                        {sortedPhysical.map((store) => {
                          const cx = (store.mapCoords.x / 100) * 180 + 10;
                          const cy = (store.mapCoords.y / 100) * 130 + 10;
                          const selected = activePhysicalStore?.id === store.id;
                          return (
                            <g
                              key={store.id}
                              onClick={() => setSelectedPhysicalId(store.id)}
                              className="cursor-pointer"
                            >
                              <circle
                                cx={cx}
                                cy={cy}
                                r={selected ? 11 : 7}
                                fill={selected ? '#E04F26' : '#141413'}
                                opacity={selected ? 0.2 : 0.12}
                              />
                              <circle
                                cx={cx}
                                cy={cy}
                                r={selected ? 6 : 4.5}
                                fill={selected ? '#E04F26' : '#141413'}
                                stroke="#FFFFFF"
                                strokeWidth="1.5"
                              />
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>

                  {activePhysicalStore && (
                    <div className="bg-white border border-[#E4E4E0] rounded-lg p-3.5 space-y-1 text-xs">
                      <div className="font-semibold text-[#141413]">
                        {activePhysicalStore.storeName}
                      </div>
                      <div className="text-[#52524E]">
                        {activePhysicalStore.address} ({activePhysicalStore.district})
                      </div>
                      <div className="text-[#6B6B66]">
                        Metro: {activePhysicalStore.metro} · {activePhysicalStore.hours}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
