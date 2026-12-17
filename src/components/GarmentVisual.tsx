import { useState } from 'react';
import type { ColorVariant, ProductCategory } from '../types/store';

interface GarmentVisualProps {
  category: ProductCategory;
  productName: string;
  variant: ColorVariant;
  className?: string;
}

export function GarmentVisual({
  productName,
  variant,
  className = '',
}: GarmentVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant.imageUrl && !imgFailed) {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-[#4E5052] ${className}`}>
        <img
          src={variant.imageUrl}
          alt={`${productName} — ${variant.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-[#1A1A1C] p-6 text-center ${className}`}
    >
      <span lang="ar" className="text-3xl font-bold text-[#E6DCCA]">
        آصيل
      </span>
      <p className="mt-2 text-xs uppercase tracking-widest text-[#E6DCCA]/70">
        {productName} · {variant.name}
      </p>
    </div>
  );
}
