import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#collection', label: 'Collection' },
  { href: '#silhouettes', label: 'Silhouettes' },
  { href: '#craft', label: 'Craft' },
  { href: '#contact', label: 'Contact' },
] as const;

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DCCA]/12 bg-[#0D0D0D]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex items-baseline gap-2.5 text-[#F4EFE6] whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
          aria-label="ASIL Home"
        >
          <span className="text-xl font-bold tracking-normal text-[#E6DCCA]" lang="ar">
            آصيل
          </span>
          <span
            className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-[0.22em] uppercase text-[#F4EFE6]"
          >
            ASIL
          </span>
        </a>

        {/* Zone 2: 4 Single-line Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 text-sm font-medium tracking-wide text-[#E6DCCA]/80 whitespace-nowrap shrink-0 transition-colors hover:text-[#F4EFE6] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#7A1F2E] after:transition-all after:duration-200 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (+ mobile menu trigger on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className="inline-flex items-center gap-2 border border-[#E6DCCA]/25 bg-[#171717] px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase text-[#F4EFE6] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#7A1F2E] hover:bg-[#7A1F2E]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-[family-name:var(--font-mono)] tabular-nums text-[#E6DCCA]">
              ({cartCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#E6DCCA]/20 text-[#E6DCCA] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E6DCCA]/12 bg-[#121212] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium tracking-wide text-[#E6DCCA] transition-colors hover:text-[#F4EFE6]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
