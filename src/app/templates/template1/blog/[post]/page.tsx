import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template1PostPage } from "@/templates/template1/Template1BlogPage";
import {
  getTemplate1BlogPostData,
  getTemplate1PostSlugs,
} from "@/templates/template1/umarella-data";

const SITE_CTX = demoContext("/templates/template1");

export async function generateStaticParams() {
  const slugs = await getTemplate1PostSlugs(SITE_CTX);
  return slugs.map((post) => ({ post }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate1BlogPostData(slug, SITE_CTX);

  if (!data) notFound();
  return <Template1PostPage chrome={data.chrome} post={data.post} />;
}

export default function Template1PostRoutePage({
  params,
}: PageProps<"/templates/template1/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
