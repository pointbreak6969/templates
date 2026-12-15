import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import {
  contextFromSiteContext,
  fetchUmarellaPosts,
} from "@/shared/umarella-client";
import { Template10PostPage } from "@/templates/template10/Template10PostPage";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import { getTemplate10BlogPostData } from "@/templates/template10/umarella-data";

export async function generateStaticParams() {
  const postsData = await fetchUmarellaPosts(
    contextFromSiteContext(demoContext(TEMPLATE10_BASE_PATH))
  );
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate10BlogPostData(
    slug,
    demoContext(TEMPLATE10_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template10PostPage
      chrome={data.chrome}
      bannerImageUrl={data.bannerImageUrl}
      post={data.post}
      prevPost={data.prevPost}
      nextPost={data.nextPost}
    />
  );
}

export default function Template10PostRoute({
  params,
}: PageProps<"/templates/template10/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f2efe7]" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
