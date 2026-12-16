import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template10AboutData } from "./data";
import { Template10Footer } from "./Template10Footer";
import { Template10Header } from "./Template10Header";
import { Template10PageBanner } from "./Template10PageBanner";

interface Template10AboutPageProps {
  data: Template10AboutData;
}

export function Template10AboutPage({ data }: Template10AboutPageProps) {
  const cleanHtml = sanitizeRichHtml(data.story.contentHtml);

  return (
    <div
      id="top"
      className="t10-root flex min-h-screen w-full flex-col bg-[#f2efe7]"
    >
      <Template10Header data={data.chrome} transparent />

      <Template10PageBanner
        eyebrow="Our Story"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex-1">
        {/* Story Split */}
        <section className="mx-auto max-w-5xl px-6 py-20 sm:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#e5dfd2]">
                {data.story.imageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={data.story.imageUrl}
                    alt={data.story.title}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="t10-eyebrow">{data.story.eyebrow}</p>
              <h2 className="t10-serif mt-2.5 text-3xl leading-[1.15] font-normal text-[#1e1b18] sm:text-[42px]">
                {data.story.title}
              </h2>

              {data.story.excerpt && (
                <p className="mt-5 border-l-2 border-[#3b332c] pl-4 text-[17px] leading-relaxed font-medium text-[#1e1b18]">
                  {data.story.excerpt}
                </p>
              )}

              <div
                className="mt-5 space-y-4 text-base leading-[1.85] text-[#4a433b] [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:text-[#1e1b18] [&_li]:ml-5 [&_li]:list-disc"
                dangerouslySetInnerHTML={{ __html: cleanHtml }}
              />
            </div>
          </div>
        </section>

        {/* Culinary & Cellar Team */}
        {data.chefs.members.length > 0 && (
          <section className="border-t border-[#ddd6c8] bg-[#eae4d7]/55 py-20 lg:py-24">
            <div className="mx-auto max-w-5xl px-6 sm:px-8">
              <div className="text-center">
                <p className="t10-eyebrow">{data.chefs.eyebrow}</p>
                <h2 className="t10-serif mt-2.5 text-3xl font-normal text-[#1e1b18] sm:text-[42px]">
                  {data.chefs.title}
                </h2>
              </div>

              <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {data.chefs.members.map((member) => (
                  <Card
                    key={member.name}
                    className="overflow-hidden rounded-none border-[#ddd6c8] bg-[#f2efe7] p-0 shadow-none"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden bg-[#e5dfd2]">
                      {member.imageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={member.imageUrl}
                          alt={member.name}
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="t10-serif flex size-full items-center justify-center text-4xl text-[#7a7065]">
                          {member.initials}
                        </div>
                      )}
                    </div>
                    <CardContent className="p-6">
                      <h3 className="t10-serif text-2xl font-normal text-[#1e1b18]">
                        {member.name}
                      </h3>
                      {member.role && (
                        <p className="t10-eyebrow mt-1">{member.role}</p>
                      )}
                      {member.bio && (
                        <p className="mt-3 text-[15px] leading-relaxed text-[#4a433b]">
                          {member.bio}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Visit Info Banner */}
        <section className="mx-auto max-w-5xl px-6 py-20 sm:px-8">
          <div className="border border-[#ddd6c8] bg-[#eae4d7]/50 px-8 py-12 text-center sm:px-14">
            <p className="t10-eyebrow">Hospitality</p>
            <h2 className="t10-serif mt-2.5 text-3xl font-normal text-[#1e1b18] sm:text-4xl">
              {data.contactBanner.title}
            </h2>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[15px] text-[#4a433b]">
              {data.contactBanner.address && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4 text-[#7a7065]" />
                  {data.contactBanner.address}
                </span>
              )}
              {data.contactBanner.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-4 text-[#7a7065]" />
                  {data.contactBanner.phone}
                </span>
              )}
              {data.contactBanner.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-4 text-[#7a7065]" />
                  {data.contactBanner.email}
                </span>
              )}
              {data.contactBanner.hours[0] && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4 text-[#7a7065]" />
                  {data.contactBanner.hours[0].label}:{" "}
                  {data.contactBanner.hours[0].value}
                </span>
              )}
            </div>

            {data.contactBanner.cta && (
              <Button
                asChild
                className="t10-btn-espresso mt-8 h-11 px-7 shadow-none"
              >
                <Link href={data.contactBanner.cta.href}>
                  {data.contactBanner.cta.label}
                </Link>
              </Button>
            )}
          </div>
        </section>
      </main>

      <Template10Footer data={data.chrome} />
    </div>
  );
}
