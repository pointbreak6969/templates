import { redirect } from "next/navigation";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";

export default function Template4BookAliasPage() {
  redirect(`${TEMPLATE4_BASE_PATH}/reserve`);
}
