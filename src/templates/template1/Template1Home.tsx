import type { Template1HomeData } from "./data";
import { Template1Carousel } from "./Template1Carousel";
import { Template1Footer } from "./Template1Footer";
import { Template1Gallery } from "./Template1Gallery";
import { Template1Header } from "./Template1Header";
import { Template1Hero } from "./Template1Hero";
import { Template1Marquee } from "./Template1Marquee";
import { Template1MenuShowcase } from "./Template1MenuShowcase";
import { Template1SplitSection } from "./Template1SplitSection";
import { Template1Statement } from "./Template1Statement";
import { Template1Testimonials } from "./Template1Testimonials";

interface Template1HomeProps {
  data: Template1HomeData;
}

export function Template1Home({ data }: Template1HomeProps) {
  const headline = data.welcomeSubjectPrefix
    ? `${data.welcomeSubjectPrefix} ${data.brandName}`
    : data.brandName;
  const subhead =
    data.heroTitle && data.heroTitle !== data.brandName
      ? `${data.heroTitle} — ${data.heroSubtitle}`
      : data.heroSubtitle;

  const fallbackTestimonialImages = (data.gallery?.items ?? [])
    .filter((item): item is typeof item & { imageSrc: string } =>
      Boolean(item.imageSrc)
    )
    .map((item) => ({ src: item.imageSrc, alt: item.imageAlt ?? item.title }));

  return (
    <div id="top" className="template1-scope min-h-screen bg-[#f8f6f2] text-neutral-900">
      <Template1Header data={data.chrome} />

      <main className="w-full max-w-full overflow-x-clip">
        <Template1Hero
          welcomePrefix={data.welcomePrefix}
          headline={headline}
          subhead={subhead}
          heroImage={data.heroImage}
          menuHref={data.menuHref}
          viewMenuLabel={data.viewMenuButtonLabel}
          reserveHref={data.reserveHref ?? data.chrome.reserveHref}
          reserveLabel={data.reserveButtonLabel ?? data.chrome.reserveButtonLabel}
        />

        {data.marqueeItems && data.marqueeItems.length > 0 && (
          <Template1Marquee items={data.marqueeItems} />
        )}

        {data.menuCategories.length > 0 && (
          <Template1MenuShowcase
            categories={data.menuCategories}
            viewMenuLabel={data.viewMenuButtonLabel}
            menuHref={data.menuHref}
          />
        )}

        {data.statement && <Template1Statement data={data.statement} />}

        {data.carouselItems.length > 0 && (
          <Template1Carousel
            items={data.carouselItems}
            menuHref={data.menuHref}
            viewMenuLabel={data.viewMenuButtonLabel}
          />
        )}

        {data.privateEvents && (
          <Template1SplitSection
            data={data.privateEvents}
            imagePosition="left"
            surface="white"
          />
        )}

        {data.reserveNow && (
          <Template1SplitSection
            data={data.reserveNow}
            imagePosition="right"
            surface="alabaster"
          />
        )}

        {data.customSections.map((section, idx) => (
          <Template1SplitSection
            key={section.id}
            data={section}
            imagePosition={idx % 2 === 0 ? "left" : "right"}
            surface={idx % 2 === 0 ? "white" : "alabaster"}
          />
        ))}

        {data.testimonials && data.testimonials.length > 0 && (
          <Template1Testimonials
            items={data.testimonials}
            reviewsMeta={data.reviewsMeta}
            fallbackImages={fallbackTestimonialImages}
          />
        )}

        {data.gallery && (
          <Template1Gallery
            eyebrow={data.gallery.eyebrow}
            title={data.gallery.title}
            description={data.gallery.description}
            items={data.gallery.items}
          />
        )}
      </main>

      <Template1Footer data={data.chrome} />
    </div>
  );
}
