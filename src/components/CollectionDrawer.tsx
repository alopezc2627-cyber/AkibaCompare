import React from 'react';
import { Store, Trash2, X } from 'lucide-react';
import { formatEUR, getOverallLowestPrice } from '../data/catalog';
import { CatalogItem, CollectionEntry } from '../types/catalog';
import { ProductArtwork } from './ProductArtwork';
import { PWAInstallButton } from './PWAInstallButton';

interface CollectionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entries: CollectionEntry[];
  items: CatalogItem[];
  onRemoveEntry: (uid: string) => void;
  onSelectItem: (item: CatalogItem) => void;
}

export const CollectionDrawer: React.FC<CollectionDrawerProps> = ({
  isOpen,
  onClose,
  entries,
  items,
  onRemoveEntry,
  onSelectItem,
}) => {
  if (!isOpen) return null;

  const resolvedEntries = entries
    .map((entry) => ({
      entry,
      item: items.find((i) => i.id === entry.itemId),
    }))
    .filter((pair): pair is { entry: CollectionEntry; item: CatalogItem } => Boolean(pair.item));

  const totalMarketValue = resolvedEntries.reduce(
    (sum, { item }) => sum + getOverallLowestPrice(item),
    0
  );

  const sourceText = (src: CollectionEntry['source']) => {
    if (src === 'gacha') return 'Obtenido en Gacha';
    if (src === 'ruleta') return 'Premio de Ruleta';
    return 'Guardado en Comparador';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Mi Colección"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md bg-white max-h-[86vh] sm:max-h-full sm:h-full flex flex-col rounded-t-2xl sm:rounded-none border-t sm:border-t-0 sm:border-l border-[#E4E4E0]">
        {/* Mobile sheet drag handle */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-[#DCDCD6]" aria-hidden="true" />
        </div>

        <div className="px-5 py-4 sm:p-5 border-b border-[#E4E4E0] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#141413]">
              Mi Colección ({resolvedEntries.length})
            </h2>
            <p className="text-xs text-[#6B6B66]">
              Objetos guardados, deseos de Gacha y premios de Ruleta
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Mi Colección"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#52524E] hover:text-[#141413] hover:bg-[#F4F4F0] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#EFEFE9]">
          {resolvedEntries.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#141413]">
                Tu vitrina está vacía
              </p>
              <p className="text-xs text-[#6B6B66]">
                Guarda Funko Pops o figuras desde el catálogo, o consigue objetos en el
                apartado Gacha y la Ruleta.
              </p>
            </div>
          ) : (
            resolvedEntries.map(({ entry, item }) => (
              <div key={entry.uid} className="p-4 flex gap-3.5 items-start">
                <div className="w-20 h-16 rounded-lg bg-[#EFEFE9] overflow-hidden shrink-0">
                  <ProductArtwork item={item} className="w-full h-full" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="text-[11px] text-[#6B6B66]">
                    {item.franchise} · {sourceText(entry.source)}
                  </div>
                  <h3 className="text-sm font-semibold text-[#141413] truncate">
                    {item.name}
                  </h3>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold text-[#141413] font-mono-tabular">
                      Desde {formatEUR(getOverallLowestPrice(item))}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectItem(item);
                          onClose();
                        }}
                        className="min-h-[36px] px-2 text-xs font-medium text-[#E04F26] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Store className="w-3.5 h-3.5" aria-hidden="true" />
                        Comparar
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveEntry(entry.uid)}
                        aria-label={`Eliminar ${item.name}`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#6B6B66] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-5 pb-safe border-t border-[#E4E4E0] bg-[#F7F7F5] space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#52524E]">Valor mínimo estimado (Idealo)</span>
            <span className="text-lg font-bold text-[#141413] font-mono-tabular">
              {formatEUR(totalMarketValue)}
            </span>
          </div>
          <p className="text-[11px] text-[#6B6B66]">
            Calculado usando el precio más bajo disponible en tiendas comparadas.
          </p>
          <div className="pt-1">
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </div>
    </div>
  );
};
