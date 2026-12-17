import { useEffect, useState } from 'react';
import { ASIL_PRODUCTS } from './data/products';
import type { CartItem, ColorName, GarmentSize, PriceMap, Product } from './types/store';
import {
  addToCart,
  getCartCount,
  removeFromCart,
  resolveProductPrice,
  updateCartQuantity,
} from './utils/storeLogic';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { BrandStory } from './components/BrandStory';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';

const CART_STORAGE_KEY = 'asil_store_cart_v1';
const PRICE_STORAGE_KEY = 'asil_store_prices_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => readStoredJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [priceMap, setPriceMap] = useState<PriceMap>(() =>
    readStoredJson<PriceMap>(PRICE_STORAGE_KEY, {}),
  );

  const [activeProduct, setActiveProduct] = useState<{
    product: Product;
    initialColor: ColorName;
  } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PRICE_STORAGE_KEY, JSON.stringify(priceMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [priceMap]);

  const handleSavePrice = (productId: string, price: number | null) => {
    setPriceMap((prev) => ({ ...prev, [productId]: price }));
  };

  const handleAddToCart = (
    productId: string,
    color: ColorName,
    size: GarmentSize,
    quantity = 1,
  ) => {
    setCart((prev) => addToCart(prev, productId, color, size, quantity));
    setCartOpen(true);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) => updateCartQuantity(prev, key, delta));
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => removeFromCart(prev, key));
  };

  const handleOpenCheckout = () => {
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleOrderConfirmed = () => {
    setCart([]);
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F4EFE6]">
      <Navbar cartCount={getCartCount(cart)} onOpenCart={() => setCartOpen(true)} />

      <main>
        <Hero
          crewneckPrice={resolveProductPrice(ASIL_PRODUCTS[0], priceMap)}
          onSelectProduct={(product, initialColor) =>
            setActiveProduct({ product, initialColor })
          }
        />
        <ProductGrid
          products={ASIL_PRODUCTS}
          priceMap={priceMap}
          onSavePrice={handleSavePrice}
          onAddToCart={(productId, color, size) => handleAddToCart(productId, color, size, 1)}
          onSelectProduct={(product, initialColor) =>
            setActiveProduct({ product, initialColor })
          }
        />
        <BrandStory />
        <ContactSection />
      </main>

      <Footer />

      <ProductDetailModal
        product={activeProduct?.product ?? null}
        initialColor={activeProduct?.initialColor ?? 'Black'}
        price={
          activeProduct ? resolveProductPrice(activeProduct.product, priceMap) : null
        }
        onClose={() => setActiveProduct(null)}
        onSavePrice={handleSavePrice}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        products={ASIL_PRODUCTS}
        priceMap={priceMap}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleOpenCheckout}
      />

      <CheckoutModal
        open={checkoutOpen}
        cart={cart}
        products={ASIL_PRODUCTS}
        priceMap={priceMap}
        onClose={() => setCheckoutOpen(false)}
        onOrderConfirmed={handleOrderConfirmed}
      />
    </div>
  );
}
