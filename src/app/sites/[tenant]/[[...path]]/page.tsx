import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { FAKE_TENANTS, type TemplateKey } from "@/shared/fake-tenants";
import { tenantContext } from "@/shared/site-context";
import { umarella } from "@/shared/umarella-demo";
import type { UmarellaSiteResponse } from "@/shared/umarella-types";
import { TEMPLATE_SITES } from "@/templates/registry";

/** Asks the (fake) API which restaurant lives on this subdomain and which theme it picked. */
async function resolveTenantSite(
  tenant: string
): Promise<UmarellaSiteResponse | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "website", `tenant:${tenant}`);
  try {
    return await umarella<UmarellaSiteResponse>(
      `/v1/public/sites/resolve?host=${encodeURIComponent(tenant)}.localhost`
    );
  } catch {
    return null;
  }
}

async function loadTenant(tenant: string) {
  const site = await resolveTenantSite(tenant);
  const template =
    site && TEMPLATE_SITES[site.website.template.key as TemplateKey];
  if (!site || !template) return null;
  return { template, ctx: tenantContext(site.restaurant.slug) };
}

// Prerender each known restaurant's home page; other paths render on demand.
export async function generateStaticParams() {
  return Object.keys(FAKE_TENANTS).map((tenant) => ({ tenant, path: [] }));
}

export async function generateMetadata({
  params,
}: PageProps<"/sites/[tenant]/[[...path]]">): Promise<Metadata> {
  const { tenant, path = [] } = await params;
  const loaded = await loadTenant(tenant);
  if (!loaded) return {};
  return loaded.template.metadata(loaded.ctx, path);
}

async function TenantPage({
  params,
  searchParams,
}: PageProps<"/sites/[tenant]/[[...path]]">) {
  const { tenant, path = [] } = await params;
  const loaded = await loadTenant(tenant);
  if (!loaded) notFound();
  const { template, ctx } = loaded;
  const page = await template.render(ctx, path, searchParams);
  return <template.Shell>{page}</template.Shell>;
}

export default function TenantSiteRoute(
  props: PageProps<"/sites/[tenant]/[[...path]]">
) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <TenantPage {...props} />
    </Suspense>
  );
}
