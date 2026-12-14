import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { contextFromSiteContext, fetchUmarellaPosts } from "@/shared/umarella-client";
import { Template6PostPage } from "@/templates/template6/Template6PostPage";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import { getTemplate6BlogPostData } from "@/templates/template6/umarella-data";

export async function generateStaticParams() {
  const postsData = await fetchUmarellaPosts(
    contextFromSiteContext(demoContext(TEMPLATE6_BASE_PATH))
  );
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate6BlogPostData(
    slug,
    demoContext(TEMPLATE6_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template6PostPage
      chrome={data.chrome}
      bannerImageUrl={data.bannerImageUrl}
      post={data.post}
      prevPost={data.prevPost}
      nextPost={data.nextPost}
      sidebar={data.sidebar}
    />
  );
}

export default function Template6PostRoute({
  params,
}: PageProps<"/templates/template6/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
