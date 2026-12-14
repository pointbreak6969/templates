import "./theme.css";
import type { RestaurantShowcaseData } from "./restaurant-showcase";
import { ShowcaseFooter } from "./ShowcaseFooter";
import { ShowcaseIntro } from "./ShowcaseIntro";
import { Theme1Preview } from "./Theme1Preview";
import { Theme2Preview } from "./Theme2Preview";
import { Theme3Preview } from "./Theme3Preview";
import { Theme4Preview } from "./Theme4Preview";
import { Theme5Preview } from "./Theme5Preview";

export function ShowcasePage({ data }: { data: RestaurantShowcaseData }) {
  return (
    <div id="generated-showcase" className="showcase-root bg-[#0e0e0f]">
      <ShowcaseIntro data={data} />
      <div>
        <Theme1Preview data={data} />
        <Theme2Preview data={data} />
        <Theme3Preview data={data} />
        <Theme4Preview data={data} />
        <Theme5Preview data={data} />
      </div>
      <ShowcaseFooter data={data} />
    </div>
  );
}
