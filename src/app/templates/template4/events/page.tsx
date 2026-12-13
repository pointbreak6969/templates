import { redirect } from "next/navigation";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";

export default function Template4EventsRedirectPage() {
  redirect(`${TEMPLATE4_BASE_PATH}/private-events`);
}
