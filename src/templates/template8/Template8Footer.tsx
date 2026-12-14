"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Template8ChromeData } from "./data";

interface Template8FooterProps {
  data: Template8ChromeData;
}

export function Template8Footer({ data }: Template8FooterProps) {
  const { brandName, footer } = data;
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="w-full bg-[#1c1a18] pt-20 pb-8 text-[#a9a9a9]">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link
              href={data.homeHref}
              className="t8-serif inline-block text-3xl font-bold text-white"
            >
              {brandName}
            </Link>
            {footer.tagline && (
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#a9a9a9]">
                {footer.tagline}
              </p>
            )}
            <div className="mt-6 space-y-1.5 text-sm">
              {footer.location?.phone && (
                <p>
                  <a
                    href={`tel:${footer.location.phone}`}
                    className="text-[#a9a9a9] tabular-nums transition-colors hover:text-[#d6ad86]"
                  >
                    {footer.location.phone}
                  </a>
                </p>
              )}
              {footer.location?.email && (
                <p>
                  <a
                    href={`mailto:${footer.location.email}`}
                    className="text-[#d6ad86] transition-colors hover:text-white"
                  >
                    {footer.location.email}
                  </a>
                </p>
              )}
            </div>
            {footer.socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-4 text-xs font-medium tracking-wider uppercase">
                {footer.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white transition-colors hover:text-[#d6ad86]"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-4">
            <h4 className="t8-serif mb-6 text-xl font-bold text-white">
              Quick Links
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {footer.quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#a9a9a9] transition-colors hover:text-[#d6ad86]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="t8-serif mb-6 text-xl font-bold text-white">
              Subscribe Newsletter
            </h4>
            <form onSubmit={handleSubscribe} className="flex">
              <Input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email Address"
                aria-label="Email Address"
                className="h-11 rounded-none border-0 bg-white px-4 text-xs text-[#2c3033] placeholder:text-[#999999] focus-visible:ring-1 focus-visible:ring-[#d6ad86]"
              />
              <Button
                type="submit"
                aria-label="Subscribe"
                className="h-11 w-12 shrink-0 rounded-none bg-[#d6ad86] text-white shadow-none hover:bg-[#ffb830]"
              >
                <Send className="size-4" />
              </Button>
            </form>
            {subscribed ? (
              <p className="mt-3 text-xs text-[#d6ad86]">
                Thank you for subscribing to {brandName} updates.
              </p>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-[#a9a9a9]">
                Subscribe to receive seasonal menu announcements and dining offers.
              </p>
            )}
            {footer.hours.length > 0 && (
              <div className="mt-6 space-y-1 border-t border-white/10 pt-4 text-xs text-[#a9a9a9]">
                {footer.hours.slice(0, 2).map((row) => (
                  <p key={row.label} className="flex justify-between gap-4">
                    <span className="text-white/80">{row.label}</span>
                    <span className="tabular-nums">{row.value}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-6 text-center text-xs text-[#777777]">
          <p>{footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
