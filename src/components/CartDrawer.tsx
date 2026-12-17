import { useEffect } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, PriceMap, Product } from '../types/store';
import { calculateCartTotals, formatPrice, resolveProductPrice } from '../utils/storeLogic';
import { GarmentVisual } from './GarmentVisual';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  priceMap: PriceMap;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  cart,
  products,
  priceMap,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const totals = calculateCartTotals(cart, products, priceMap);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <aside
        className="animate-drawer-in flex h-full w-full max-w-md flex-col border-l border-[#E6DCCA]/15 bg-[#111111]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6DCCA]/12 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#E6DCCA]" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="text-sm font-semibold tracking-[0.16em] uppercase text-[#F4EFE6]"
            >
              Your Bag ({totals.totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="inline-flex h-9 w-9 items-center justify-center border border-[#E6DCCA]/20 text-[#E6DCCA] hover:border-[#E6DCCA]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-[family-name:var(--font-display)] text-2xl text-[#F4EFE6]">
                Your bag is empty
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#E6DCCA]/65">
                Select a cut, colorway, and size from the ASIL collection to begin your order.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 bg-[#7A1F2E] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#F4EFE6] hover:bg-[#912638]"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E6DCCA]/12">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const variant =
                  product.colors.find((c) => c.name === item.color) ?? product.colors[0];
                const unitPrice = resolveProductPrice(product, priceMap);

                return (
                  <li key={item.key} className="flex gap-4 py-5 first:pt-0">
                    <div className="h-24 w-20 shrink-0 overflow-hidden border border-[#E6DCCA]/15">
                      <GarmentVisual
                        category={product.category}
                        productName={product.name}
                        variant={variant}
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#F4EFE6]">{product.name}</p>
                          <p className="mt-0.5 text-xs text-[#E6DCCA]/70">
                            {item.color} · Size {item.size}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${product.name} (${item.color}, ${item.size})`}
                          className="p-1 text-[#E6DCCA]/50 transition-colors hover:text-[#F4EFE6]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E6DCCA]/20">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#E6DCCA] hover:bg-[#1C1C1C]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-[28px] text-center font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#F4EFE6]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#E6DCCA] hover:bg-[#1C1C1C]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="font-[family-name:var(--font-mono)] text-sm tabular-nums text-[#F4EFE6]">
                          {unitPrice === null
                            ? 'Price TBD'
                            : formatPrice(unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && (
          <div className="border-t border-[#E6DCCA]/15 bg-[#151515] px-6 py-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#E6DCCA]/75">Subtotal</span>
                <span className="font-[family-name:var(--font-mono)] text-base font-medium tabular-nums text-[#F4EFE6]">
                  {totals.pricedSubtotal > 0
                    ? `${new Intl.NumberFormat('en-EG').format(totals.pricedSubtotal)} EGP`
                    : 'Price TBD'}
                </span>
              </div>
              {totals.hasUnpricedItems && (
                <p className="text-xs text-[#E6DCCA]/60">
                  Items marked Price TBD will be confirmed upon order review or once prices are set.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 bg-[#7A1F2E] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#F4EFE6] transition-colors hover:bg-[#912638]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
