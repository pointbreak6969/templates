import { redirect } from "next/navigation";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";

export default function Template3BookAliasPage() {
  redirect(`${TEMPLATE3_BASE_PATH}/reserve`);
}
