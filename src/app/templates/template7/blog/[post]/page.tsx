import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import {
  contextFromSiteContext,
  fetchUmarellaPosts,
} from "@/shared/umarella-client";
import { Template7PostPage } from "@/templates/template7/Template7PostPage";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import { getTemplate7BlogPostData } from "@/templates/template7/umarella-data";

export async function generateStaticParams() {
  const postsData = await fetchUmarellaPosts(
    contextFromSiteContext(demoContext(TEMPLATE7_BASE_PATH))
  );
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate7BlogPostData(
    slug,
    demoContext(TEMPLATE7_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template7PostPage
      chrome={data.chrome}
      bannerImageUrl={data.bannerImageUrl}
      post={data.post}
      prevPost={data.prevPost}
      nextPost={data.nextPost}
      sidebar={data.sidebar}
    />
  );
}

export default function Template7PostRoute({
  params,
}: PageProps<"/templates/template7/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
