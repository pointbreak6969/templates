import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import {
  contextFromSiteContext,
  fetchUmarellaPosts,
} from "@/shared/umarella-client";
import { Template9PostPage } from "@/templates/template9/Template9PostPage";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import { getTemplate9BlogPostData } from "@/templates/template9/umarella-data";

export async function generateStaticParams() {
  const postsData = await fetchUmarellaPosts(
    contextFromSiteContext(demoContext(TEMPLATE9_BASE_PATH))
  );
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate9BlogPostData(
    slug,
    demoContext(TEMPLATE9_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template9PostPage
      chrome={data.chrome}
      bannerImageUrl={data.bannerImageUrl}
      post={data.post}
      prevPost={data.prevPost}
      nextPost={data.nextPost}
      sidebar={data.sidebar}
    />
  );
}

export default function Template9PostRoute({
  params,
}: PageProps<"/templates/template9/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
