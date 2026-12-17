import { useEffect, useState } from 'react';
import { Box, Image as ImageIcon, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import type { ColorName, GarmentSize, Product } from '../types/store';
import { Crewneck3DViewer } from './Crewneck3DViewer';
import { GarmentVisual } from './GarmentVisual';
import { PriceControl } from './PriceControl';

interface ProductDetailModalProps {
  product: Product | null;
  initialColor: ColorName;
  price: number | null;
  onClose: () => void;
  onSavePrice: (productId: string, price: number | null) => void;
  onAddToCart: (
    productId: string,
    color: ColorName,
    size: GarmentSize,
    quantity: number,
  ) => void;
}

export function ProductDetailModal({
  product,
  initialColor,
  price,
  onClose,
  onSavePrice,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState<ColorName>(initialColor);
  const [selectedSize, setSelectedSize] = useState<GarmentSize>('L');
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');

  useEffect(() => {
    if (!product) return;
    setSelectedColor(
      product.colors.some((c) => c.name === initialColor)
        ? initialColor
        : product.colors[0].name,
    );
    setSelectedSize(product.sizes.includes('L') ? 'L' : product.sizes[0]);
    setQuantity(1);
    setViewMode('3d');
  }, [product, initialColor]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.colors.find((c) => c.name === selectedColor) ?? product.colors[0];

  const handleAdd = () => {
    onAddToCart(product.id, selectedColor, selectedSize, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-reveal relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-[#E6DCCA]/20 bg-[#111111]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center border border-[#E6DCCA]/20 bg-[#0D0D0D]/90 text-[#E6DCCA] transition-colors hover:border-[#E6DCCA] hover:text-[#F4EFE6]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Interactive 3D Garment Viewport & Studio Photo Toggle */}
          <div className="flex flex-col border-b border-[#E6DCCA]/12 bg-[#161616] p-5 sm:p-7 lg:col-span-6 lg:border-r lg:border-b-0">
            {/* Mode Switcher */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div
                className="inline-flex bg-[#0D0D0D] p-1"
                role="group"
                aria-label="Product visual mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  aria-pressed={viewMode === '3d'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-wider uppercase transition-colors ${
                    viewMode === '3d'
                      ? 'bg-[#7A1F2E] text-[#F4EFE6]'
                      : 'text-[#E6DCCA]/70 hover:text-[#F4EFE6]'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>3D View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  aria-pressed={viewMode === 'photo'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-wider uppercase transition-colors ${
                    viewMode === 'photo'
                      ? 'bg-[#7A1F2E] text-[#F4EFE6]'
                      : 'text-[#E6DCCA]/70 hover:text-[#F4EFE6]'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Studio Photo</span>
                </button>
              </div>

              <span className="text-[11px] font-medium text-[#E6DCCA]/65">
                {activeVariant.name} · {activeVariant.arabicName}
              </span>
            </div>

            <div className="aspect-[4/5] w-full overflow-hidden border border-[#E6DCCA]/15">
              {viewMode === '3d' ? (
                <Crewneck3DViewer variant={activeVariant} />
              ) : (
                <GarmentVisual
                  category={product.category}
                  productName={product.name}
                  variant={activeVariant}
                />
              )}
            </div>

            {/* Colorway Thumbnail Strip */}
            <div className="mt-4 grid grid-cols-4 gap-2.5">
              {product.colors.map((variant) => {
                const active = variant.name === selectedColor;
                return (
                  <button
                    key={variant.name}
                    type="button"
                    onClick={() => setSelectedColor(variant.name)}
                    aria-label={`Preview ${variant.name} variant`}
                    aria-pressed={active}
                    className={`flex flex-col items-center gap-1.5 border p-2 transition-colors ${
                      active
                        ? 'border-[#E6DCCA] bg-[#1F1F1F]'
                        : 'border-[#E6DCCA]/15 bg-[#121212] hover:border-[#E6DCCA]/45'
                    }`}
                  >
                    <span
                      className="h-5 w-full border border-white/15"
                      style={{ backgroundColor: variant.hex }}
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-medium text-[#E6DCCA]">
                      {variant.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#E6DCCA]/65">
                <span>{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{product.fitLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{product.fabricWeight}</span>
              </div>

              <div>
                <h2
                  id="pdp-title"
                  className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#F4EFE6]"
                >
                  {product.name}
                </h2>
                <p lang="ar" className="mt-1 text-sm text-[#E6DCCA]/75">
                  {product.arabicName}
                </p>
              </div>

              <div className="border-y border-[#E6DCCA]/12 py-4">
                <PriceControl
                  productId={product.id}
                  productName={product.name}
                  price={price}
                  compareAtPrice={product.compareAtPrice}
                  onSavePrice={onSavePrice}
                />
                {price !== null && product.compareAtPrice && product.compareAtPrice > price && (
                  <p lang="ar" className="mt-1 text-xs text-[#E6DCCA]/65">
                    السعر الحالي {price} ج.م بدل {product.compareAtPrice} ج.م
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-sm leading-relaxed text-[#E6DCCA]/85">
                  {product.description}
                </p>
                <p lang="ar" dir="rtl" className="text-right text-sm text-[#E6DCCA]/70">
                  {product.arabicDescription}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="tracking-wider uppercase text-[#E6DCCA]/65">
                    Color Shade
                  </span>
                  <span className="font-medium text-[#F4EFE6]">
                    {activeVariant.name} · {activeVariant.arabicName}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((variant) => {
                    const active = variant.name === selectedColor;
                    return (
                      <button
                        key={variant.name}
                        type="button"
                        onClick={() => setSelectedColor(variant.name)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#E6DCCA] bg-[#1E1E1E] text-[#F4EFE6]'
                            : 'border-[#E6DCCA]/20 text-[#E6DCCA]/75 hover:border-[#E6DCCA]/50'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 border border-white/25"
                          style={{ backgroundColor: variant.hex }}
                          aria-hidden="true"
                        />
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="tracking-wider uppercase text-[#E6DCCA]/65">Size</span>
                  <span className="font-[family-name:var(--font-mono)] text-[#F4EFE6]">
                    {selectedSize}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {product.sizes.map((size) => {
                    const active = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={active}
                        className={`py-2.5 font-[family-name:var(--font-mono)] text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#E6DCCA] text-[#0D0D0D]'
                            : 'border border-[#E6DCCA]/20 text-[#E6DCCA]/80 hover:border-[#E6DCCA]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <div className="inline-flex h-12 items-center justify-between border border-[#E6DCCA]/25 px-2 sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-9 w-9 items-center justify-center text-[#E6DCCA] hover:text-[#F4EFE6]"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="font-[family-name:var(--font-mono)] text-sm tabular-nums text-[#F4EFE6]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="inline-flex h-9 w-9 items-center justify-center text-[#E6DCCA] hover:text-[#F4EFE6]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2.5 bg-[#7A1F2E] px-6 text-xs font-semibold tracking-[0.14em] uppercase text-[#F4EFE6] transition-colors hover:bg-[#912638]"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Add to Bag</span>
                </button>
              </div>
            </div>

            <div className="border-t border-[#E6DCCA]/12 pt-5">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#E6DCCA]/65">
                Garment Construction
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#E6DCCA]/80">
                {product.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#7A1F2E]" aria-hidden="true" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
