import { Suspense } from "react";
import { Template3BlogPage } from "@/templates/template3/Template3BlogPage";
import { getTemplate3BlogIndexData } from "@/templates/template3/umarella-data";

export default async function Template3BlogRoutePage() {
  const data = await getTemplate3BlogIndexData();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4EBDD]" />}>
      <Template3BlogPage data={data} />
    </Suspense>
  );
}
