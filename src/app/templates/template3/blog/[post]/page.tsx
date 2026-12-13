import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Template3PostPage } from "@/templates/template3/Template3PostPage";
import {
  getTemplate3BlogPostData,
  getUmarellaPosts,
} from "@/templates/template3/umarella-data";

export async function generateStaticParams() {
  const postsData = await getUmarellaPosts();
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const data = await getTemplate3BlogPostData(slug);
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

export default function Template3PostRoutePage({
  params,
}: PageProps<"/templates/template3/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4EBDD]" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
