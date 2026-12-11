import type { Template2HomeData } from "./data";
import { Template2AboutSection } from "./Template2AboutSection";
import { Template2DiagonalBackdrop } from "./Template2DiagonalBackdrop";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2Hero } from "./Template2Hero";
import { Template2MasonryGallery } from "./Template2MasonryGallery";
import { Template2PopularDishesSection } from "./Template2PopularDishesSection";

interface Template2HomeProps {
  data: Template2HomeData;
}

export function Template2Home({ data }: Template2HomeProps) {
  return (
    <Template2DiagonalBackdrop>
      <Template2Header data={data.chrome} />
      <main className="flex flex-1 flex-col">
        <Template2Hero data={data} />
        <Template2AboutSection data={data.about} />
        <Template2PopularDishesSection data={data.popularDishes} />
        <Template2MasonryGallery data={data.gallery} />
      </main>
      <Template2Footer data={data.chrome} />
    </Template2DiagonalBackdrop>
  );
}
