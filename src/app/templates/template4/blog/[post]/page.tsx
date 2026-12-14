import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Template4PostPage } from "@/templates/template4/Template4PostPage";
import {
  fetchUmarellaPosts,
  getTemplate4BlogPostData,
} from "@/templates/template4/umarella-data";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { demoContext } from "@/shared/site-context";
import { contextFromSiteContext } from "@/shared/umarella-client";

export async function generateStaticParams() {
  const postsData = await fetchUmarellaPosts(
    contextFromSiteContext(demoContext(TEMPLATE4_BASE_PATH))
  );
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate4BlogPostData(
    slug,
    demoContext(TEMPLATE4_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template4PostPage
      chrome={data.chrome}
      bannerImageUrl={data.bannerImageUrl}
      post={data.post}
      prevPost={data.prevPost}
      nextPost={data.nextPost}
      sidebar={data.sidebar}
    />
  );
}

export default function Template4PostRoute({
  params,
}: PageProps<"/templates/template4/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fafafa]" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
