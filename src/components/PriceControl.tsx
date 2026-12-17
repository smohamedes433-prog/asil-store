import { useEffect, useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { formatPrice, parseEditablePrice } from '../utils/storeLogic';

interface PriceControlProps {
  productId: string;
  productName: string;
  price: number | null;
  compareAtPrice?: number | null;
  onSavePrice: (productId: string, price: number | null) => void;
  compact?: boolean;
}

export function PriceControl({
  productId,
  productName,
  price,
  compareAtPrice,
  onSavePrice,
  compact = false,
}: PriceControlProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(price !== null ? String(price) : '');

  useEffect(() => {
    setDraft(price !== null ? String(price) : '');
  }, [price]);

  const handleSave = () => {
    const parsed = parseEditablePrice(draft);
    onSavePrice(productId, parsed);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <label htmlFor={`price-input-${productId}`} className="sr-only">
          Price in EGP for {productName}
        </label>
        <input
          id={`price-input-${productId}`}
          type="number"
          min="0"
          step="10"
          placeholder="EGP"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') setEditing(false);
          }}
          className="w-24 border border-[#E6DCCA]/40 bg-[#0D0D0D] px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#F4EFE6] focus:border-[#E6DCCA] focus:outline-none"
          autoFocus
        />
        <button
          type="button"
          onClick={handleSave}
          aria-label={`Save price for ${productName}`}
          className="inline-flex h-7 w-7 items-center justify-center bg-[#7A1F2E] text-[#F4EFE6] transition-colors hover:bg-[#912638]"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          aria-label={`Cancel price edit for ${productName}`}
          className="inline-flex h-7 w-7 items-center justify-center border border-[#E6DCCA]/20 text-[#E6DCCA]/80 hover:text-[#F4EFE6]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const showDiscount =
    price !== null &&
    compareAtPrice !== null &&
    compareAtPrice !== undefined &&
    compareAtPrice > price;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex items-baseline gap-2">
        <span
          className={`font-[family-name:var(--font-mono)] tabular-nums ${
            compact ? 'text-sm' : 'text-lg'
          } ${price === null ? 'text-[#E6DCCA]/65' : 'font-semibold text-[#F4EFE6]'}`}
        >
          {formatPrice(price)}
        </span>
        {showDiscount && (
          <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#E6DCCA]/50 line-through">
            {formatPrice(compareAtPrice)}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setEditing(true);
        }}
        aria-label={`Edit price for ${productName}`}
        className="inline-flex items-center gap-1 border-b border-dotted border-[#E6DCCA]/35 pb-0.5 text-[11px] font-medium tracking-wider uppercase text-[#E6DCCA]/70 transition-colors hover:border-[#E6DCCA] hover:text-[#F4EFE6]"
      >
        <Pencil className="h-3 w-3" aria-hidden="true" />
        <span>{price === null ? 'Set Price' : 'Edit'}</span>
      </button>
    </div>
  );
}
