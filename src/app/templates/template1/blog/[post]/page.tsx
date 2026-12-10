import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Template1PostPage } from "@/templates/template1/Template1BlogPage";
import {
  getTemplate1ChromeData,
  getUmarellaPost,
  getUmarellaPosts,
} from "@/templates/template1/umarella-data";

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
  const [chrome, post] = await Promise.all([
    getTemplate1ChromeData(),
    getUmarellaPost(slug),
  ]);

  if (!post) notFound();
  return <Template1PostPage chrome={chrome} post={post} />;
}

export default function Template1PostRoutePage({
  params,
}: PageProps<"/templates/template1/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
