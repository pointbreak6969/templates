import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { Template3BlogPage } from "@/templates/template3/Template3BlogPage";
import { getTemplate3BlogIndexData } from "@/templates/template3/umarella-data";

export default async function Template3BlogRoutePage() {
  const data = await getTemplate3BlogIndexData(
    demoContext(TEMPLATE3_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4EBDD]" />}>
      <Template3BlogPage data={data} />
    </Suspense>
  );
}
