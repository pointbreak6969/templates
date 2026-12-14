import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { fetchUmarellaPosts, contextFromSiteContext } from "@/shared/umarella-client";
import { Template5PostPage } from "@/templates/template5/Template5PostPage";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import { getTemplate5BlogPostData } from "@/templates/template5/umarella-data";

export async function generateStaticParams() {
  const postsData = await fetchUmarellaPosts(
    contextFromSiteContext(demoContext(TEMPLATE5_BASE_PATH))
  );
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate5BlogPostData(
    slug,
    demoContext(TEMPLATE5_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template5PostPage
      chrome={data.chrome}
      bannerImageUrl={data.bannerImageUrl}
      post={data.post}
      prevPost={data.prevPost}
      nextPost={data.nextPost}
      sidebar={data.sidebar}
    />
  );
}

export default function Template5PostRoute({
  params,
}: PageProps<"/templates/template5/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
