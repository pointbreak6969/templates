import type { Template2HomeData } from "./data";
import { Template2AboutSection } from "./Template2AboutSection";
import { Template2DiagonalBackdrop } from "./Template2DiagonalBackdrop";
import { Template2Header } from "./Template2Header";
import { Template2Hero } from "./Template2Hero";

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
      </main>
    </Template2DiagonalBackdrop>
  );
}
