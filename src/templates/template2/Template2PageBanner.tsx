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
 * Shared warm limestone subpage header with page title and hairline breadcrumb.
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
      className="w-full border-b border-[#30262D]/8 bg-[#EFE4DF]/55"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 px-6 py-10 sm:flex-row sm:items-center sm:px-8 sm:py-12 lg:px-12">
        <h1 className="text-4xl leading-[1.15] font-medium tracking-[-0.02em] text-[#30262D] sm:text-5xl">
          {title}
        </h1>

        <Breadcrumb>
          <BreadcrumbList className="rounded-[8px] border border-[#30262D]/8 bg-[#FCF9F7] px-3 py-1.5 text-sm font-normal text-[#79576D]">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link
                  href={homeHref}
                  className="text-[#79576D] transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#30262D]"
                >
                  Home
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-[#79576D]" />
            {parentCrumb && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      href={parentCrumb.href}
                      className="text-[#79576D] transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#30262D]"
                    >
                      {parentCrumb.label}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-[#79576D]" />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium text-[#30262D]">
                {breadcrumbLabel}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </section>
  );
}
