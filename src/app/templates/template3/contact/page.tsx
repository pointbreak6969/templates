import { Template3ContactPage } from "@/templates/template3/Template3ContactPage";
import { getTemplate3ContactData } from "@/templates/template3/umarella-data";

export default async function Template3ContactRoutePage() {
  const { chrome, restaurant, whatsapp, faq } =
    await getTemplate3ContactData();

  return (
    <Template3ContactPage
      chrome={chrome}
      restaurant={restaurant}
      whatsapp={whatsapp}
      faq={faq}
    />
  );
}
