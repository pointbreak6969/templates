import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Template2PostPage } from "@/templates/template2/Template2BlogPage";
import {
  getTemplate2ChromeData,
  getTemplate2Post,
  getTemplate2Posts,
} from "@/templates/template2/umarella-data";

export async function generateStaticParams() {
  const postsData = await getTemplate2Posts();
  return postsData.data.map((entry) => ({ post: entry.slug }));
}

async function PostContent({
  params,
}: {
  params: Promise<{ post: string }>;
}) {
  const { post: slug } = await params;
  const [chrome, post] = await Promise.all([
    getTemplate2ChromeData(),
    getTemplate2Post(slug),
  ]);

  if (!post) notFound();
  return <Template2PostPage chrome={chrome} post={post} />;
}

export default function Template2PostRoute({
  params,
}: PageProps<"/templates/template2/blog/[post]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f4ee]" />}>
      <PostContent params={params} />
    </Suspense>
  );
}
