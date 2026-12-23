import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template2PostPage } from "@/templates/template2/Template2BlogPage";
import {
  getTemplate2BlogPostData,
  getTemplate2Posts,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export async function generateStaticParams() {
  const postsData = await getTemplate2Posts(ctx);
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate2BlogPostData(slug, ctx);

  if (!data) notFound();
  return <Template2PostPage chrome={data.chrome} post={data.post} />;
}

export default function Template2PostRoute({
  params,
}: PageProps<"/templates/template2/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--t2-bg)]" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
