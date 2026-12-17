export function BrandStory() {
  return (
    <section
      id="craft"
      className="border-b border-[#E6DCCA]/12 bg-[#121212] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#E6DCCA]/65">
                Identity & Craftsmanship
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight text-[#F4EFE6] sm:text-4xl [text-wrap:balance]">
                Rooted in Egyptian Heritage. Tailored for Modern Streets.
              </h2>
              <p className="text-sm leading-relaxed text-[#E6DCCA]/78 sm:text-[15px]">
                Every ASIL crewneck begins with dense, custom-milled 460 GSM Egyptian cotton fleece
                cut in relaxed drop-shoulder proportions. Refined shades of black, slate gray, sand
                beige, and deep burgundy anchored by the Arabic wordmark.
              </p>
              <p lang="ar" dir="rtl" className="text-right text-base leading-relaxed text-[#E6DCCA]">
                في آصيل، كل تفصيلة معمولة عشان تعيش وتعبر عنك. خامة قطن مصري تقيل ٤٦٠ جرام، قصّة
                عصرية مريحة، وألوان هادية بلمسة فخامة.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 border-t border-[#E6DCCA]/12 pt-6">
              <div>
                <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#F4EFE6]">
                  460 GSM
                </p>
                <p className="mt-1 text-xs text-[#E6DCCA]/65">
                  Heavyweight brushed cotton fleece
                </p>
              </div>
              <div>
                <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#F4EFE6]">
                  550 EGP
                </p>
                <p className="mt-1 text-xs text-[#E6DCCA]/65">
                  Launch price (instead of 600 EGP)
                </p>
              </div>
            </div>
          </div>

          {/* Real ASIL Crewneck Photography Spread (Burgundy + Beige) */}
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-7">
            <div className="overflow-hidden border border-[#E6DCCA]/15 bg-[#1B1B1B]">
              <img
                src="/assets/aistudio/___________________________b39cf47e.png"
                alt="ASIL Signature Crewneck in Burgundy with black آصيل chest calligraphy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden border border-[#E6DCCA]/15 bg-[#1B1B1B]">
              <img
                src="/assets/aistudio/___________________________cb456964.png"
                alt="ASIL Signature Crewneck in Sand Beige with black آصيل chest calligraphy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
