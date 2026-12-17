import { ASIL_CONTACT } from '../data/products';

export function Footer() {
  return (
    <footer className="bg-[#0A0A0A] py-12 text-[#E6DCCA]/75">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-[#E6DCCA]/12 pb-10 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-baseline gap-2.5">
              <span lang="ar" className="text-2xl font-bold text-[#E6DCCA]">
                آصيل
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-[0.26em] uppercase text-[#F4EFE6]">
                ASIL
              </span>
            </div>
            <p className="mt-2 text-xs text-[#E6DCCA]/60">
              Minimalist Egyptian Luxury Streetwear · Wear Your Identity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs tracking-wider uppercase">
            <a href="#collection" className="transition-colors hover:text-[#F4EFE6]">
              Collection
            </a>
            <a href="#craft" className="transition-colors hover:text-[#F4EFE6]">
              Craft
            </a>
            <a
              href={ASIL_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#F4EFE6]"
            >
              WhatsApp ({ASIL_CONTACT.phoneDisplay})
            </a>
            <a
              href={ASIL_CONTACT.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#F4EFE6]"
            >
              TikTok
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-[#E6DCCA]/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ASIL (آصيل). Crafted in Egypt.</p>
          <p lang="ar" dir="rtl">
            مش مجرد لبس.. دي هويتك.
          </p>
        </div>
      </div>
    </footer>
  );
}
