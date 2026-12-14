import type { Template3HomeData } from "./data";
import { Template3Experiences } from "./Template3Experiences";
import { Template3FeaturedDishes } from "./Template3FeaturedDishes";
import { Template3Footer } from "./Template3Footer";
import { Template3Header } from "./Template3Header";
import { Template3Hero } from "./Template3Hero";
import { Template3MenuBanner } from "./Template3MenuBanner";
import { Template3ReserveShowcase } from "./Template3ReserveShowcase";
import { Template3Testimonials } from "./Template3Testimonials";
import { Template3VideoStory } from "./Template3VideoStory";

interface Template3HomeProps {
  data: Template3HomeData;
}

export function Template3Home({ data }: Template3HomeProps) {
  return (
    <div id="top" className="min-h-screen bg-[#F4EBDD] text-[#183D32]">
      <Template3Header data={data.chrome} />

      <main className="flex w-full flex-col">
        <Template3Hero data={data.hero} />

        {data.featuredDishes && (
          <Template3FeaturedDishes
            eyebrow={data.featuredDishes.eyebrow}
            title={data.featuredDishes.title}
            items={data.featuredDishes.items}
          />
        )}

        {data.videoStory && <Template3VideoStory data={data.videoStory} />}

        {data.experiences && (
          <Template3Experiences
            eyebrow={data.experiences.eyebrow}
            title={data.experiences.title}
            items={data.experiences.items}
          />
        )}

        {data.menuBanner && <Template3MenuBanner data={data.menuBanner} />}

        {data.testimonials && (
          <Template3Testimonials data={data.testimonials} />
        )}

        {data.reserveShowcase && (
          <Template3ReserveShowcase data={data.reserveShowcase} />
        )}
      </main>

      <Template3Footer data={data.chrome} />
    </div>
  );
}
