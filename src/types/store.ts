export type ProductCategory = 'crewneck';

export type ColorName = 'Black' | 'Beige' | 'Gray' | 'Burgundy';

export type GarmentSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ColorVariant {
  name: ColorName;
  arabicName: string;
  hex: string;
  logoHex: string;
  imageUrl?: string;
  isActualPhoto: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  arabicName: string;
  category: ProductCategory;
  categoryLabel: string;
  fitLabel: string;
  fabricWeight: string;
  description: string;
  arabicDescription: string;
  price: number | null;
  compareAtPrice?: number | null;
  sizes: GarmentSize[];
  colors: ColorVariant[];
  details: string[];
  featured?: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  color: ColorName;
  size: GarmentSize;
  quantity: number;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  governorate: string;
  address: string;
  notes: string;
}

export interface OrderConfirmation {
  orderNumber: string;
  createdAt: string;
  customer: CustomerDetails;
  items: Array<{
    productId: string;
    name: string;
    arabicName: string;
    color: ColorName;
    size: GarmentSize;
    quantity: number;
    unitPrice: number | null;
  }>;
  pricedSubtotal: number;
  hasUnpricedItems: boolean;
}

export type PriceMap = Record<string, number | null>;
