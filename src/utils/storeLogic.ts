import type {
  CartItem,
  ColorName,
  CustomerDetails,
  GarmentSize,
  OrderConfirmation,
  PriceMap,
  Product,
  ProductCategory,
} from '../types/store';

export function makeCartKey(productId: string, color: ColorName, size: GarmentSize): string {
  return `${productId}::${color}::${size}`;
}

export function filterProducts(
  products: Product[],
  category: 'all' | ProductCategory,
  color: 'all' | ColorName,
): Product[] {
  return products.filter((product) => {
    const matchesCategory = category === 'all' || product.category === category;
    const matchesColor =
      color === 'all' || product.colors.some((variant) => variant.name === color);
    return matchesCategory && matchesColor;
  });
}

export function resolveProductPrice(product: Product, priceMap: PriceMap): number | null {
  if (Object.prototype.hasOwnProperty.call(priceMap, product.id)) {
    return priceMap[product.id];
  }
  return product.price;
}

export function formatPrice(price: number | null): string {
  if (price === null || !Number.isFinite(price) || price < 0) {
    return 'Price TBD';
  }
  return `${new Intl.NumberFormat('en-EG').format(price)} EGP`;
}

export function parseEditablePrice(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const numeric = Number(trimmed);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return null;
  }
  return Math.round(numeric * 100) / 100;
}

export function addToCart(
  cart: CartItem[],
  productId: string,
  color: ColorName,
  size: GarmentSize,
  quantity = 1,
): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const key = makeCartKey(productId, color, size);
  const existing = cart.find((item) => item.key === key);
  if (existing) {
    return cart.map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + safeQty } : item,
    );
  }
  return [...cart, { key, productId, color, size, quantity: safeQty }];
}

export function updateCartQuantity(cart: CartItem[], key: string, delta: number): CartItem[] {
  return cart
    .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(cart: CartItem[], key: string): CartItem[] {
  return cart.filter((item) => item.key !== key);
}

export function getCartCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export interface CartTotals {
  pricedSubtotal: number;
  hasUnpricedItems: boolean;
  totalItems: number;
}

export function calculateCartTotals(
  cart: CartItem[],
  products: Product[],
  priceMap: PriceMap,
): CartTotals {
  let pricedSubtotal = 0;
  let hasUnpricedItems = false;
  let totalItems = 0;

  for (const item of cart) {
    totalItems += item.quantity;
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    const price = resolveProductPrice(product, priceMap);
    if (price === null) {
      hasUnpricedItems = true;
    } else {
      pricedSubtotal += price * item.quantity;
    }
  }

  return { pricedSubtotal, hasUnpricedItems, totalItems };
}

export type CheckoutErrors = Partial<Record<keyof CustomerDetails, string>>;

export function validateCustomerDetails(details: CustomerDetails): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (details.fullName.trim().length < 3) {
    errors.fullName = 'Please enter your full name (at least 3 characters).';
  }

  const normalizedPhone = details.phone.replace(/[\s\-()]/g, '');
  if (!/^(\+?20|0)?1[0125]\d{8}$/.test(normalizedPhone) && normalizedPhone.length < 10) {
    errors.phone = 'Enter a valid mobile number (e.g. 01055502873).';
  }

  if (!details.governorate.trim()) {
    errors.governorate = 'Please select your governorate / city.';
  }

  if (details.address.trim().length < 8) {
    errors.address = 'Please enter your street, building, and apartment details.';
  }

  return errors;
}

export function buildOrderConfirmation(
  cart: CartItem[],
  products: Product[],
  priceMap: PriceMap,
  customer: CustomerDetails,
): OrderConfirmation {
  const totals = calculateCartTotals(cart, products, priceMap);
  const items = cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    const unitPrice = product ? resolveProductPrice(product, priceMap) : null;
    return {
      productId: item.productId,
      name: product?.name ?? item.productId,
      arabicName: product?.arabicName ?? '',
      color: item.color,
      size: item.size,
      quantity: item.quantity,
      unitPrice,
    };
  });

  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return {
    orderNumber: `ASIL-${randomSuffix}`,
    createdAt: new Date().toISOString(),
    customer: { ...customer },
    items,
    pricedSubtotal: totals.pricedSubtotal,
    hasUnpricedItems: totals.hasUnpricedItems,
  };
}

export function buildWhatsAppOrderMessage(order: OrderConfirmation): string {
  const lines = [
    `ASIL Order Request (${order.orderNumber})`,
    `Name: ${order.customer.fullName}`,
    `Phone: ${order.customer.phone}`,
    `Location: ${order.customer.governorate} - ${order.customer.address}`,
    '',
    'Items:',
    ...order.items.map(
      (item) =>
        `- ${item.name} | Color: ${item.color} | Size: ${item.size} | Qty: ${item.quantity} | Price: ${formatPrice(item.unitPrice)}`,
    ),
    '',
    `Subtotal (priced items): ${new Intl.NumberFormat('en-EG').format(order.pricedSubtotal)} EGP${
      order.hasUnpricedItems ? ' (+ TBD items)' : ''
    }`,
  ];
  if (order.customer.notes.trim()) {
    lines.push(`Notes: ${order.customer.notes.trim()}`);
  }
  return lines.join('\n');
}
