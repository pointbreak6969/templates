import type { Metadata } from "next";
import { Template4ContactPage } from "@/templates/template4/Template4ContactPage";
import { getTemplate4ContactData } from "@/templates/template4/umarella-data";

export const metadata: Metadata = {
  title: "Contact · Casa Demo",
  description: "Locations, opening hours, interactive maps, and contact form.",
};

export default async function Template4ContactRoute() {
  const { chrome, restaurant, whatsapp, faq } =
    await getTemplate4ContactData();

  return (
    <Template4ContactPage
      chrome={chrome}
      restaurant={restaurant}
      whatsapp={whatsapp}
      faq={faq}
    />
  );
}
