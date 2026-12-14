import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { contextFromSiteContext, fetchUmarellaPosts } from "@/shared/umarella-client";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { Template3PostPage } from "@/templates/template3/Template3PostPage";
import { getTemplate3BlogPostData } from "@/templates/template3/umarella-data";

export async function generateStaticParams() {
  const posts = await fetchUmarellaPosts(
    contextFromSiteContext(demoContext(TEMPLATE3_BASE_PATH))
  );
  return posts.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({ slug }: { slug: string }) {
  const data = await getTemplate3BlogPostData(
    slug,
    demoContext(TEMPLATE3_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template3PostPage
      chrome={data.chrome}
      bannerImageUrl={data.bannerImageUrl}
      post={data.post}
      prevPost={data.prevPost}
      nextPost={data.nextPost}
      sidebar={data.sidebar}
    />
  );
}

export default async function Template3PostRoutePage({
  params,
}: PageProps<"/templates/template3/blog/[post]">) {
  const { post } = await params;

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4EBDD]" />}>
      <PostContent slug={post} />
    </Suspense>
  );
}
