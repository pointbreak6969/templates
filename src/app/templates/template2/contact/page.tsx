import type { Metadata } from "next";
import { Template2ContactPage } from "@/templates/template2/Template2ContactPage";
import { getTemplate2ContactData } from "@/templates/template2/umarella-data";

export const metadata: Metadata = {
  title: "Contact · Casa Demo",
  description:
    "Send a message, check opening hours, and find Casa Demo locations in Lisboa and Porto.",
};

export default async function Template2ContactRoute() {
  const { chrome, restaurant, whatsapp, faq } =
    await getTemplate2ContactData();

  return (
    <Template2ContactPage
      chrome={chrome}
      restaurant={restaurant}
      whatsapp={whatsapp}
      faq={faq}
    />
  );
}
