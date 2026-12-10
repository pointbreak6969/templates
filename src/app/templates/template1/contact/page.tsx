import { Template1ContactPage } from "@/templates/template1/Template1ContactPage";
import { getTemplate1ContactData } from "@/templates/template1/umarella-data";

export default async function Template1ContactRoutePage() {
  const { chrome, restaurant, whatsapp, faq } =
    await getTemplate1ContactData();

  return (
    <Template1ContactPage
      chrome={chrome}
      restaurant={restaurant}
      whatsapp={whatsapp}
      faq={faq}
    />
  );
}
