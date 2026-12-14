import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import {
  contextFromSiteContext,
  fetchUmarellaPosts,
} from "@/shared/umarella-client";
import { Template8PostPage } from "@/templates/template8/Template8PostPage";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import { getTemplate8BlogPostData } from "@/templates/template8/umarella-data";

export async function generateStaticParams() {
  const postsData = await fetchUmarellaPosts(
    contextFromSiteContext(demoContext(TEMPLATE8_BASE_PATH))
  );
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate8BlogPostData(
    slug,
    demoContext(TEMPLATE8_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template8PostPage
      chrome={data.chrome}
      bannerImageUrl={data.bannerImageUrl}
      post={data.post}
      prevPost={data.prevPost}
      nextPost={data.nextPost}
      sidebar={data.sidebar}
    />
  );
}

export default function Template8PostRoute({
  params,
}: PageProps<"/templates/template8/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
