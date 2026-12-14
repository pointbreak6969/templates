"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Template4ChromeData } from "./data";

interface Template4FooterProps {
  data: Template4ChromeData;
}

export function Template4Footer({ data }: Template4FooterProps) {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <footer className="w-full bg-[#1a1a1a] pt-20 text-sm text-white/70">
      <div className="mx-auto max-w-6xl px-6 pb-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Socials */}
          <div>
            <h2 className="mb-6 text-lg font-bold tracking-wider text-white uppercase">
              {data.brandName}
            </h2>
            {data.footer.tagline && (
              <p className="leading-relaxed text-white/70">
                {data.footer.tagline}
              </p>
            )}

            {data.footer.socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {data.footer.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="inline-flex h-10 items-center gap-1 rounded-full bg-[#e52b34] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#c82028]"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight className="size-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Column 2: Open Hours */}
          {data.footer.hours.length > 0 && (
            <div>
              <h2 className="mb-6 text-lg font-bold tracking-wider text-white uppercase">
                Open Hours
              </h2>
              <ul className="space-y-2.5">
                {data.footer.hours.map((entry) => (
                  <li
                    key={entry.label}
                    className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2 text-sm last:border-b-0"
                  >
                    <span className="font-semibold text-white/85">
                      {entry.label}
                    </span>
                    <span className="text-white/65 tabular-nums">
                      {entry.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Column 3: Gallery / Instagram strip */}
          {data.footer.galleryImages.length > 0 && (
            <div>
              <h2 className="mb-6 text-lg font-bold tracking-wider text-white uppercase">
                Gallery
              </h2>
              <div className="grid grid-cols-3 gap-1">
                {data.footer.galleryImages.slice(0, 6).map((img, idx) => (
                  <Link
                    key={idx}
                    href={data.menuHref ?? data.homeHref}
                    className="group block aspect-square overflow-hidden bg-black/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Column 4: Newsletter & Location */}
          <div>
            <h2 className="mb-6 text-lg font-bold tracking-wider text-white uppercase">
              Newsletter
            </h2>
            <p className="leading-relaxed text-white/70">
              Seasonal menu drops, wine dinners, and special Sunday tables
              {data.footer.location.branchName
                ? ` from ${data.footer.location.branchName}.`
                : "."}
            </p>

            {subscribed ? (
              <div className="mt-4 flex items-center gap-2 rounded-[2px] bg-white/10 px-4 py-3 text-xs text-white">
                <CheckCircle2 className="size-4 shrink-0 text-[#e52b34]" />
                <span>You are on the list. See you at the grill.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2">
                <Input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter email address"
                  aria-label="Email address for newsletter"
                  className="h-12 rounded-[2px] border-0 bg-white/10 text-center text-sm text-white placeholder:text-white/60 focus-visible:ring-1 focus-visible:ring-[#e52b34]"
                />
                <Button
                  type="submit"
                  className="h-12 w-full rounded-[2px] border-0 bg-[#e52b34] text-sm font-medium text-white shadow-none transition-colors hover:bg-[#c82028]"
                >
                  Subscribe
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Crimson Strip */}
      <div className="w-full bg-[#e52b34] px-6 py-4 text-center text-xs text-white/95">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
          <p>{data.footer.copyright}</p>
          <div className="flex items-center gap-4">
            {data.footer.privacyHref && (
              <Link
                href={data.footer.privacyHref}
                className="underline-offset-4 hover:underline"
              >
                Privacy Policy
              </Link>
            )}
            {data.footer.contactHref && (
              <Link
                href={data.footer.contactHref}
                className="underline-offset-4 hover:underline"
              >
                Contact
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
