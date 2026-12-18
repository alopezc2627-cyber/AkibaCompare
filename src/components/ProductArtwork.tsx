import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { CatalogItem } from '../types/catalog';

interface ProductArtworkProps {
  item: CatalogItem;
  className?: string;
}

export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  item,
  className = 'w-full h-full',
}) => {
  const [imgError, setImgError] = useState(false);

  if (item.imageUrl && !imgError) {
    return (
      <img
        src={item.imageUrl}
        alt={item.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-cover`}
      />
    );
  }

  return (
    <div
      className={`${className} relative flex flex-col items-center justify-center bg-[#EFEFE9] p-6 text-center select-none`}
    >
      <Package className="w-8 h-8 text-[#6B6B66] mb-2" aria-hidden="true" />
      <span className="text-xs font-medium text-[#52524E]">{item.franchise}</span>
      <span className="text-xs text-[#6B6B66] mt-0.5 line-clamp-2 max-w-[200px]">
        {item.name}
      </span>
    </div>
  );
};
