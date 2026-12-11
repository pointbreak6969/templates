import { redirect } from "next/navigation";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";

export default function Template3EventsRedirectPage() {
  redirect(`${TEMPLATE3_BASE_PATH}/private-events`);
}
