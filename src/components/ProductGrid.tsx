import { useState } from 'react';
import { Box, Check, Plus } from 'lucide-react';
import { COLOR_OPTIONS } from '../data/products';
import type { ColorName, GarmentSize, PriceMap, Product } from '../types/store';
import { formatPrice, resolveProductPrice } from '../utils/storeLogic';
import { GarmentVisual } from './GarmentVisual';
import { PriceControl } from './PriceControl';

interface ProductGridProps {
  products: Product[];
  priceMap: PriceMap;
  onSavePrice: (productId: string, price: number | null) => void;
  onAddToCart: (productId: string, color: ColorName, size: GarmentSize) => void;
  onSelectProduct: (product: Product, initialColor: ColorName) => void;
}

export function ProductGrid({
  products,
  priceMap,
  onSavePrice,
  onAddToCart,
  onSelectProduct,
}: ProductGridProps) {
  const [selectedColor, setSelectedColor] = useState<'all' | ColorName>('all');
  const [selectedSizes, setSelectedSizes] = useState<Record<ColorName, GarmentSize>>({
    Black: 'L',
    Gray: 'L',
    Beige: 'L',
    Burgundy: 'L',
  });
  const [addedRackKey, setAddedRackKey] = useState<string | null>(null);

  const crewneckProduct = products[0];
  const crewneckRackVariants = crewneckProduct
    ? crewneckProduct.colors.filter(
        (c) => selectedColor === 'all' || c.name === selectedColor,
      )
    : [];

  const crewneckPrice = crewneckProduct
    ? resolveProductPrice(crewneckProduct, priceMap)
    : null;

  const handleQuickRackAdd = (color: ColorName) => {
    if (!crewneckProduct) return;
    const size = selectedSizes[color] ?? 'L';
    onAddToCart(crewneckProduct.id, color, size);
    setAddedRackKey(color);
    window.setTimeout(() => setAddedRackKey(null), 1200);
  };

  return (
    <section
      id="collection"
      className="border-b border-[#E6DCCA]/12 bg-[#0D0D0D] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E6DCCA]/12 pb-8 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#E6DCCA]/65">
              Signature Drop · ASIL
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[#F4EFE6] sm:text-4xl">
              The Crewneck Rack — 4 Real Shades on Hanger
            </h2>
            <p className="max-w-2xl text-sm text-[#E6DCCA]/70">
              Click any hanging crewneck below to open its interactive{' '}
              <strong className="font-medium text-[#F4EFE6]">3D 360° view</strong>, choose your
              size, and inspect fabric construction details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {crewneckProduct && (
              <PriceControl
                productId={crewneckProduct.id}
                productName={crewneckProduct.name}
                price={crewneckPrice}
                compareAtPrice={crewneckProduct.compareAtPrice}
                onSavePrice={onSavePrice}
                compact
              />
            )}
            <p className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#E6DCCA]/65">
              Showing {crewneckRackVariants.length} of 4 shades
            </p>
          </div>
        </div>

        {/* Shade Filter */}
        <div
          id="silhouettes"
          className="mt-8 flex flex-wrap items-center justify-between gap-4"
        >
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by color"
          >
            {COLOR_OPTIONS.map((color) => {
              const active = selectedColor === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setSelectedColor(color.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-[#E6DCCA] bg-[#1E1E1E] text-[#F4EFE6]'
                      : 'border-[#E6DCCA]/18 text-[#E6DCCA]/70 hover:border-[#E6DCCA]/45 hover:text-[#F4EFE6]'
                  }`}
                >
                  {color.hex && (
                    <span
                      className="h-3 w-3 border border-white/25"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{color.label}</span>
                  <span lang="ar" className="text-[11px] text-[#E6DCCA]/60">
                    {color.arabicLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <p lang="ar" dir="rtl" className="text-xs text-[#E6DCCA]/65">
            اضغط على أي قطعة على الشماعة لعرضها <bdi dir="ltr">3D</bdi> وتفاصيلها
          </p>
        </div>

        {/* 4-Column Crewneck Hanger Rack */}
        {crewneckProduct && crewneckRackVariants.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {crewneckRackVariants.map((variant) => {
              const isAdded = addedRackKey === variant.name;
              const activeSize = selectedSizes[variant.name] ?? 'L';

              return (
                <article
                  key={variant.name}
                  className="group flex flex-col border border-[#E6DCCA]/14 bg-[#141414] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#E6DCCA]/38"
                >
                  {/* Clickable Garment on Hanger -> Opens 3D + Details */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[#E6DCCA]/10">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(crewneckProduct, variant.name)}
                      aria-label={`Inspect ${crewneckProduct.name} ${variant.name} in 3D`}
                      className="block h-full w-full text-left"
                    >
                      <GarmentVisual
                        category={crewneckProduct.category}
                        productName={crewneckProduct.name}
                        variant={variant}
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-[11px] text-[#E6DCCA]/60">
                        <span>Crewneck</span>
                        <span aria-hidden="true">·</span>
                        <span>460 GSM Fleece</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(crewneckProduct, variant.name)}
                        className="group/title flex w-full items-start justify-between gap-2 text-left"
                      >
                        <div>
                          <h3 className="text-[15px] font-semibold text-[#F4EFE6] transition-colors group-hover/title:text-[#E6DCCA]">
                            {variant.name} Edition
                          </h3>
                          <p lang="ar" className="text-xs text-[#E6DCCA]/70">
                            {variant.arabicName} · سويت شيرت آصيل
                          </p>
                        </div>
                        <Box
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#E6DCCA]/60 transition-colors group-hover/title:text-[#F4EFE6]"
                          aria-hidden="true"
                        />
                      </button>

                      {/* Price: 550 EGP instead of 600 EGP */}
                      <div className="flex items-baseline gap-2 pt-0.5">
                        <span className="font-[family-name:var(--font-mono)] text-base font-semibold tabular-nums text-[#F4EFE6]">
                          {formatPrice(crewneckPrice)}
                        </span>
                        {crewneckPrice !== null &&
                          crewneckProduct.compareAtPrice &&
                          crewneckProduct.compareAtPrice > crewneckPrice && (
                            <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#E6DCCA]/50 line-through">
                              {formatPrice(crewneckProduct.compareAtPrice)}
                            </span>
                          )}
                        <span lang="ar" className="text-[11px] text-[#E6DCCA]/65">
                          بدل ٦٠٠
                        </span>
                      </div>
                    </div>

                    {/* Size Picker + 3D/Cart Actions */}
                    <div className="space-y-3 border-t border-[#E6DCCA]/10 pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[#E6DCCA]/65">Size</span>
                        <div
                          className="flex flex-wrap items-center gap-1"
                          role="group"
                          aria-label={`Sizes for ${variant.name} crewneck`}
                        >
                          {crewneckProduct.sizes.map((size) => {
                            const active = size === activeSize;
                            return (
                              <button
                                key={size}
                                type="button"
                                onClick={() =>
                                  setSelectedSizes((prev) => ({ ...prev, [variant.name]: size }))
                                }
                                aria-label={`Select size ${size} for ${variant.name}`}
                                aria-pressed={active}
                                className={`min-w-[26px] px-1.5 py-1 font-[family-name:var(--font-mono)] text-[11px] transition-colors ${
                                  active
                                    ? 'bg-[#E6DCCA] font-medium text-[#0D0D0D]'
                                    : 'border border-[#E6DCCA]/15 text-[#E6DCCA]/75 hover:border-[#E6DCCA]/45 hover:text-[#F4EFE6]'
                                }`}
                              >
                                {size}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-5 gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickRackAdd(variant.name)}
                          className={`col-span-3 inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 text-[11px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap transition-colors ${
                            isAdded
                              ? 'bg-[#E6DCCA] text-[#0D0D0D]'
                              : 'bg-[#7A1F2E] text-[#F4EFE6] hover:bg-[#912638]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Add to Cart</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(crewneckProduct, variant.name)}
                          className="col-span-2 inline-flex items-center justify-center gap-1 border border-[#E6DCCA]/25 px-2 py-2.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#E6DCCA] whitespace-nowrap transition-colors hover:border-[#E6DCCA] hover:text-[#F4EFE6]"
                        >
                          <Box className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>3D View</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
