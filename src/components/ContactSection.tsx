import { ArrowUpRight, Phone } from 'lucide-react';
import { ASIL_CONTACT } from '../data/products';

function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.07c-.24.68-1.42 1.31-1.97 1.39-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.29-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .39.01.56.01.18 0 .42-.07.66.51.24.59.83 2.04.9 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.13.65-.08.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.07.12.07.7-.17 1.38z" />
    </svg>
  );
}

function TikTokIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2 6.34 6.34 0 0 0 9.49 21.5a6.34 6.34 0 0 0 6.34-6.34V8.71a8.21 8.21 0 0 0 4.76 1.52V6.78c-.34 0-.67-.03-1-.09z" />
    </svg>
  );
}

export function ContactSection() {
  return (
    <section
      id="contact"
      className="border-b border-[#E6DCCA]/12 bg-[#0D0D0D] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#E6DCCA]/65">
              Direct Concierge & Social
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#F4EFE6] sm:text-4xl">
              Connect With ASIL
            </h2>
            <p className="text-sm leading-relaxed text-[#E6DCCA]/75">
              Need sizing guidance, custom drop inquiries, or direct WhatsApp ordering? Reach our
              studio directly or follow upcoming releases on TikTok.
            </p>
            <div className="inline-flex items-center gap-2.5 pt-2 text-sm text-[#E6DCCA]">
              <Phone className="h-4 w-4 text-[#7A1F2E]" aria-hidden="true" />
              <span className="font-[family-name:var(--font-mono)] tabular-nums">
                {ASIL_CONTACT.phoneDisplay}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            {/* WhatsApp Card */}
            <a
              href={ASIL_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-8 border border-[#E6DCCA]/18 bg-[#151515] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7A1F2E]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center bg-[#7A1F2E] text-[#F4EFE6]">
                  <WhatsAppIcon className="h-5 w-5" />
                </div>
                <ArrowUpRight
                  className="h-5 w-5 text-[#E6DCCA]/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F4EFE6]"
                  aria-hidden="true"
                />
              </div>

              <div>
                <p className="text-xs tracking-[0.16em] uppercase text-[#E6DCCA]/60">
                  WhatsApp Direct
                </p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-medium tabular-nums text-[#F4EFE6]">
                  {ASIL_CONTACT.phoneDisplay}
                </p>
                <p className="mt-2 text-xs text-[#E6DCCA]/70">
                  Message us instantly for orders, size advice, and nationwide delivery updates.
                </p>
              </div>
            </a>

            {/* TikTok Card */}
            <a
              href={ASIL_CONTACT.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-8 border border-[#E6DCCA]/18 bg-[#151515] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E6DCCA]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center border border-[#E6DCCA]/25 bg-[#0D0D0D] text-[#E6DCCA]">
                  <TikTokIcon className="h-5 w-5" />
                </div>
                <ArrowUpRight
                  className="h-5 w-5 text-[#E6DCCA]/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F4EFE6]"
                  aria-hidden="true"
                />
              </div>

              <div>
                <p className="text-xs tracking-[0.16em] uppercase text-[#E6DCCA]/60">
                  TikTok Official
                </p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-medium text-[#F4EFE6]">
                  {ASIL_CONTACT.tiktokHandle}
                </p>
                <p className="mt-2 text-xs text-[#E6DCCA]/70">
                  Behind-the-scenes fittings, fabric tests, and upcoming ASIL drop previews.
                </p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
