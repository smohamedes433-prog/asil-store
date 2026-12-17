import { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { ASIL_CONTACT, EGYPT_GOVERNORATES } from '../data/products';
import type {
  CartItem,
  CustomerDetails,
  OrderConfirmation,
  PriceMap,
  Product,
} from '../types/store';
import {
  buildOrderConfirmation,
  buildWhatsAppOrderMessage,
  calculateCartTotals,
  CheckoutErrors,
  formatPrice,
  resolveProductPrice,
  validateCustomerDetails,
} from '../utils/storeLogic';

interface CheckoutModalProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  priceMap: PriceMap;
  onClose: () => void;
  onOrderConfirmed: () => void;
}

const INITIAL_CUSTOMER: CustomerDetails = {
  fullName: '',
  phone: '',
  governorate: 'Cairo',
  address: '',
  notes: '',
};

export function CheckoutModal({
  open,
  cart,
  products,
  priceMap,
  onClose,
  onOrderConfirmed,
}: CheckoutModalProps) {
  const [customer, setCustomer] = useState<CustomerDetails>(INITIAL_CUSTOMER);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(null);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCustomerDetails(customer);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const order = buildOrderConfirmation(cart, products, priceMap, customer);
    setConfirmedOrder(order);
    onOrderConfirmed();
  };

  const handleCloseModal = () => {
    setConfirmedOrder(null);
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      onClick={handleCloseModal}
    >
      <div
        className="animate-modal-reveal relative max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#E6DCCA]/20 bg-[#111111] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E6DCCA]/12 pb-5">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#E6DCCA]/65">
              ASIL Atelier Checkout
            </p>
            <h2
              id="checkout-title"
              className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#F4EFE6] sm:text-3xl"
            >
              {confirmedOrder ? 'Order Confirmed' : 'Shipping & Contact Details'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseModal}
            aria-label="Close checkout"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#E6DCCA]/20 text-[#E6DCCA] hover:border-[#E6DCCA]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="mt-8 space-y-6">
            <div className="flex items-start gap-4 border border-[#E6DCCA]/20 bg-[#161616] p-5">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#E6DCCA]" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-[family-name:var(--font-mono)] text-sm font-medium text-[#F4EFE6]">
                  Order {confirmedOrder.orderNumber} Confirmed — Preparing Shipment
                </p>
                <p className="text-sm text-[#E6DCCA]/75">
                  Thank you, {confirmedOrder.customer.fullName}. Our team will contact{' '}
                  {confirmedOrder.customer.phone} to confirm delivery to{' '}
                  {confirmedOrder.customer.governorate}.
                </p>
              </div>
            </div>

            <div className="border border-[#E6DCCA]/15 bg-[#141414] p-5">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#E6DCCA]/65">
                Order Summary
              </p>
              <ul className="mt-4 divide-y divide-[#E6DCCA]/10 text-sm">
                {confirmedOrder.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.color}-${item.size}`}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="font-medium text-[#F4EFE6]">{item.name}</p>
                      <p className="text-xs text-[#E6DCCA]/65">
                        {item.color} · Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-[family-name:var(--font-mono)] tabular-nums text-[#F4EFE6]">
                      {item.unitPrice === null
                        ? 'Price TBD'
                        : formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between border-t border-[#E6DCCA]/15 pt-4 text-sm font-semibold">
                <span className="text-[#E6DCCA]">Subtotal</span>
                <span className="font-[family-name:var(--font-mono)] tabular-nums text-[#F4EFE6]">
                  {confirmedOrder.pricedSubtotal > 0
                    ? `${new Intl.NumberFormat('en-EG').format(confirmedOrder.pricedSubtotal)} EGP${
                        confirmedOrder.hasUnpricedItems ? ' (+ TBD)' : ''
                      }`
                    : 'Price TBD'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`${ASIL_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                  buildWhatsAppOrderMessage(confirmedOrder),
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#7A1F2E] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#F4EFE6] transition-colors hover:bg-[#912638]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send Order via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleCloseModal}
                className="border border-[#E6DCCA]/25 px-6 py-3 text-xs font-medium tracking-[0.14em] uppercase text-[#E6DCCA] hover:border-[#E6DCCA]"
              >
                Back to Store
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Contact Details Form */}
            <div className="space-y-4 lg:col-span-7">
              <div>
                <label htmlFor="checkout-name" className="block text-xs font-medium tracking-wider uppercase text-[#E6DCCA]/80">
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customer.fullName}
                  onChange={(e) => {
                    setCustomer((c) => ({ ...c, fullName: e.target.value }));
                    if (errors.fullName) setErrors((err) => ({ ...err, fullName: undefined }));
                  }}
                  placeholder="e.g. Kareem El-Sayed"
                  className="mt-1.5 w-full border border-[#E6DCCA]/22 bg-[#161616] px-3.5 py-2.5 text-sm text-[#F4EFE6] placeholder:text-[#E6DCCA]/35 focus:border-[#E6DCCA] focus:outline-none"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-xs text-[#E57373]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium tracking-wider uppercase text-[#E6DCCA]/80">
                    Mobile / WhatsApp *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) => {
                      setCustomer((c) => ({ ...c, phone: e.target.value }));
                      if (errors.phone) setErrors((err) => ({ ...err, phone: undefined }));
                    }}
                    placeholder="01055502873"
                    className="mt-1.5 w-full border border-[#E6DCCA]/22 bg-[#161616] px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm text-[#F4EFE6] placeholder:text-[#E6DCCA]/35 focus:border-[#E6DCCA] focus:outline-none"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1 text-xs text-[#E57373]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-gov" className="block text-xs font-medium tracking-wider uppercase text-[#E6DCCA]/80">
                    Governorate *
                  </label>
                  <select
                    id="checkout-gov"
                    value={customer.governorate}
                    onChange={(e) => {
                      setCustomer((c) => ({ ...c, governorate: e.target.value }));
                      if (errors.governorate) setErrors((err) => ({ ...err, governorate: undefined }));
                    }}
                    className="mt-1.5 w-full border border-[#E6DCCA]/22 bg-[#161616] px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#E6DCCA] focus:outline-none"
                  >
                    {EGYPT_GOVERNORATES.map((gov) => (
                      <option key={gov} value={gov}>
                        {gov}
                      </option>
                    ))}
                  </select>
                  {errors.governorate && (
                    <p role="alert" className="mt-1 text-xs text-[#E57373]">
                      {errors.governorate}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-medium tracking-wider uppercase text-[#E6DCCA]/80">
                  Delivery Address *
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  required
                  value={customer.address}
                  onChange={(e) => {
                    setCustomer((c) => ({ ...c, address: e.target.value }));
                    if (errors.address) setErrors((err) => ({ ...err, address: undefined }));
                  }}
                  placeholder="District, Street Name, Building No., Floor & Apartment"
                  className="mt-1.5 w-full border border-[#E6DCCA]/22 bg-[#161616] px-3.5 py-2.5 text-sm text-[#F4EFE6] placeholder:text-[#E6DCCA]/35 focus:border-[#E6DCCA] focus:outline-none"
                />
                {errors.address && (
                  <p role="alert" className="mt-1 text-xs text-[#E57373]">
                    {errors.address}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-notes" className="block text-xs font-medium tracking-wider uppercase text-[#E6DCCA]/80">
                  Order Notes (Optional)
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  value={customer.notes}
                  onChange={(e) => setCustomer((c) => ({ ...c, notes: e.target.value }))}
                  placeholder="Preferred delivery window or sizing question"
                  className="mt-1.5 w-full border border-[#E6DCCA]/22 bg-[#161616] px-3.5 py-2.5 text-sm text-[#F4EFE6] placeholder:text-[#E6DCCA]/35 focus:border-[#E6DCCA] focus:outline-none"
                />
              </div>
            </div>

            {/* Order Summary Column */}
            <div className="flex flex-col justify-between border border-[#E6DCCA]/15 bg-[#151515] p-5 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E6DCCA]/70">
                  Order Summary ({totals.totalItems})
                </p>

                <ul className="mt-4 divide-y divide-[#E6DCCA]/10 text-sm">
                  {cart.map((item) => {
                    const product = products.find((p) => p.id === item.productId);
                    if (!product) return null;
                    const unitPrice = resolveProductPrice(product, priceMap);
                    return (
                      <li key={item.key} className="flex items-start justify-between gap-3 py-3">
                        <div>
                          <p className="font-medium text-[#F4EFE6]">{product.name}</p>
                          <p className="text-xs text-[#E6DCCA]/65">
                            {item.color} · {item.size} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#F4EFE6]">
                          {unitPrice === null
                            ? 'TBD'
                            : formatPrice(unitPrice * item.quantity)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-6 space-y-4 border-t border-[#E6DCCA]/15 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#E6DCCA]/75">Payment Method</span>
                  <span className="font-medium text-[#F4EFE6]">Cash on Delivery (COD)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#E6DCCA]">Subtotal</span>
                  <span className="font-[family-name:var(--font-mono)] text-lg font-semibold tabular-nums text-[#F4EFE6]">
                    {totals.pricedSubtotal > 0
                      ? `${new Intl.NumberFormat('en-EG').format(totals.pricedSubtotal)} EGP`
                      : 'Price TBD'}
                  </span>
                </div>

                {totals.hasUnpricedItems && (
                  <p className="text-xs text-[#E6DCCA]/60">
                    Unpriced items (TBD) will be finalized with you via phone or WhatsApp before dispatch.
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#7A1F2E] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#F4EFE6] transition-colors hover:bg-[#912638]"
                >
                  Confirm Order
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
