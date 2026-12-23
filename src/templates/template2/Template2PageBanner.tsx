import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Template2PageBannerProps {
  title: string;
  homeHref: string;
  breadcrumbLabel?: string;
  parentCrumb?: {
    label: string;
    href: string;
  };
}

/**
 * Shared warm porcelain subpage header with editorial Newsreader title and hairline breadcrumb.
 */
export function Template2PageBanner({
  title,
  homeHref,
  breadcrumbLabel = title,
  parentCrumb,
}: Template2PageBannerProps) {
  return (
    <section
      aria-label={`${title} header`}
      className="w-full border-b border-[var(--t2-border-subtle)] bg-[var(--t2-surface-soft)]"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 px-6 py-10 sm:flex-row sm:items-end sm:px-8 sm:py-12 lg:px-12">
        <h1 className="template2-display text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.08] font-normal tracking-[-0.025em] text-[var(--t2-ink)]">
          {title}
        </h1>

        <Breadcrumb>
          <BreadcrumbList className="rounded-[8px] border border-[var(--t2-border-subtle)] bg-[var(--t2-surface)] px-3 py-1.5 text-sm font-normal text-[var(--t2-ink-secondary)] shadow-[var(--t2-shadow-resting)]">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link
                  href={homeHref}
                  className="t2-press text-[var(--t2-ink-secondary)] hover:text-[var(--t2-ink)]"
                >
                  Home
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-[var(--t2-ink-secondary)]" />
            {parentCrumb && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      href={parentCrumb.href}
                      className="t2-press text-[var(--t2-ink-secondary)] hover:text-[var(--t2-ink)]"
                    >
                      {parentCrumb.label}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-[var(--t2-ink-secondary)]" />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium text-[var(--t2-ink)]">
                {breadcrumbLabel}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </section>
  );
}
