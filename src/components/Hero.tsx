import { useState } from 'react';
import { ArrowDownRight, Box } from 'lucide-react';
import { ASIL_PRODUCTS } from '../data/products';
import type { ColorName, Product } from '../types/store';
import { formatPrice } from '../utils/storeLogic';
import { GarmentVisual } from './GarmentVisual';

interface HeroProps {
  crewneckPrice: number | null;
  onSelectProduct: (product: Product, initialColor: ColorName) => void;
}

const CREWNECK = ASIL_PRODUCTS[0];

export function Hero({ crewneckPrice, onSelectProduct }: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeVariant = CREWNECK.colors[activeIndex] ?? CREWNECK.colors[0];
  const compareAt = CREWNECK.compareAtPrice;
  const showCompare =
    crewneckPrice !== null &&
    compareAt !== null &&
    compareAt !== undefined &&
    compareAt > crewneckPrice;

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#E6DCCA]/12 bg-[#0D0D0D]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(230, 220, 202, 0.06) 1px, transparent 1px)',
          backgroundSize: '25% 100%',
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-18">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Identity & Headline Column */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-6 lg:py-4 animate-fade-up">
            <div className="space-y-8">
              <div className="inline-flex flex-col items-start border-b border-[#7A1F2E] pb-4">
                <span
                  lang="ar"
                  className="text-4xl font-bold leading-none text-[#E6DCCA] sm:text-5xl"
                >
                  آصيل
                </span>
                <span className="mt-2 font-[family-name:var(--font-display)] text-sm font-semibold tracking-[0.42em] uppercase text-[#F4EFE6]/90">
                  ASIL
                </span>
              </div>

              <div className="space-y-5">
                <h1
                  lang="ar"
                  dir="rtl"
                  className="max-w-xl text-left text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.2] text-[#F4EFE6] [text-wrap:balance]"
                >
                  مش مجرد لبس.. دي هويتك.
                </h1>
                <p className="font-[family-name:var(--font-display)] text-2xl font-medium italic tracking-wide text-[#E6DCCA] sm:text-3xl">
                  ASIL — Wear Your Identity.
                </p>
                <p className="max-w-lg text-[15px] leading-relaxed text-[#E6DCCA]/75 sm:text-base">
                  Egyptian minimalist luxury streetwear crafted from 460 GSM brushed cotton fleece,
                  featuring chest Arabic calligraphy and an interactive 3D hanger showcase.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2.5 bg-[#7A1F2E] px-7 py-3.5 text-sm font-semibold tracking-[0.14em] uppercase text-[#F4EFE6] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#922537] active:scale-[0.99]"
                >
                  <span>Shop Now</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => onSelectProduct(CREWNECK, activeVariant.name)}
                  className="inline-flex items-center gap-2 border border-[#E6DCCA]/25 px-6 py-3.5 text-sm font-medium tracking-[0.12em] uppercase text-[#E6DCCA] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#E6DCCA] hover:text-[#F4EFE6]"
                >
                  <Box className="h-4 w-4" aria-hidden="true" />
                  <span>Inspect in 3D</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 border-t border-[#E6DCCA]/12 pt-6 text-xs text-[#E6DCCA]/75">
              <div>
                <p className="font-semibold tracking-wider uppercase text-[#F4EFE6]">Egyptian Fleece</p>
                <p className="mt-1 text-[#E6DCCA]/65">460 GSM heavyweight cotton</p>
              </div>
              <div>
                <p className="font-semibold tracking-wider uppercase text-[#F4EFE6]">4 Shades</p>
                <p className="mt-1 text-[#E6DCCA]/65">Black · Gray · Beige · Burgundy</p>
              </div>
              <div>
                <p className="font-semibold tracking-wider uppercase text-[#F4EFE6]">3D Hanger View</p>
                <p className="mt-1 text-[#E6DCCA]/65">Click any piece to inspect 360°</p>
              </div>
            </div>
          </div>

          {/* Right Column: Hanging Crewneck Spotlight (Click for 3D) + All 4 Colors */}
          <div className="flex flex-col gap-3 lg:col-span-6">
            <div className="group relative flex-1 overflow-hidden border border-[#E6DCCA]/15 bg-[#171717]">
              <button
                type="button"
                onClick={() => onSelectProduct(CREWNECK, activeVariant.name)}
                aria-label={`Inspect ASIL Signature Crewneck in ${activeVariant.name} in 3D`}
                className="block aspect-[4/5] w-full text-left lg:h-[560px] lg:aspect-auto"
              >
                <GarmentVisual
                  category={CREWNECK.category}
                  productName={CREWNECK.name}
                  variant={activeVariant}
                />
              </button>

              <div className="pointer-events-none absolute top-4 left-4 inline-flex items-center gap-1.5 bg-[#0D0D0D]/82 px-3 py-1.5 text-[11px] font-medium tracking-wider uppercase text-[#E6DCCA]">
                <Box className="h-3.5 w-3.5 text-[#7A1F2E]" aria-hidden="true" />
                <span>Click Garment for 3D View</span>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/88 via-black/45 to-transparent p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs tracking-[0.16em] uppercase text-[#E6DCCA]/80">
                      Crewneck on Hanger · {activeVariant.name} ({activeVariant.arabicName})
                    </p>
                    <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#F4EFE6]">
                      ASIL Signature Crewneck
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="flex items-baseline gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-xl font-semibold tabular-nums text-[#F4EFE6]">
                        {formatPrice(crewneckPrice)}
                      </span>
                      {showCompare && (
                        <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#E6DCCA]/60 line-through">
                          {formatPrice(compareAt)}
                        </span>
                      )}
                    </div>
                    <p lang="ar" dir="rtl" className="text-[11px] text-[#E6DCCA]/75">
                      ٥٥٠ بدل ٦٠٠ · اضغط لعرض <bdi dir="ltr">3D</bdi>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* All 4 Real Colorways Visible Simultaneously Below Spotlight */}
            <div className="grid grid-cols-4 gap-2.5" role="group" aria-label="Preview all 4 crewneck colors">
              {CREWNECK.colors.map((variant, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={variant.name}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show ${variant.name} crewneck`}
                    aria-pressed={isActive}
                    className={`flex items-center gap-2 border px-2.5 py-2 text-left transition-colors ${
                      isActive
                        ? 'border-[#E6DCCA] bg-[#1F1F1F] text-[#F4EFE6]'
                        : 'border-[#E6DCCA]/15 bg-[#141414] text-[#E6DCCA]/75 hover:border-[#E6DCCA]/45'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 border border-white/25"
                      style={{ backgroundColor: variant.hex }}
                      aria-hidden="true"
                    />
                    <span className="truncate text-xs font-medium">{variant.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
