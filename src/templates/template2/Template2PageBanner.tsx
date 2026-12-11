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
 * Shared Template 2 grayish sub-page banner with centered page title
 * and right-aligned shadcn/ui breadcrumb.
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
      className="w-full border-b border-[#E5E8F0] bg-[#F3F4F8]"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-4 px-6 py-12 sm:px-10 sm:py-16 md:grid-cols-[1fr_auto_1fr] lg:px-12">
        <div className="hidden md:block" aria-hidden="true" />

        <div className="text-center md:justify-self-center">
          <h1 className="text-4xl font-extrabold tracking-[-0.02em] text-[#231E41] sm:text-5xl">
            {title}
          </h1>
        </div>

        <Breadcrumb className="justify-self-center md:justify-self-end">
          <BreadcrumbList className="bg-white px-4 py-2 text-xs font-medium text-[#6F6F87] shadow-[0_6px_20px_rgba(35,30,65,0.05)] sm:text-sm">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link
                  href={homeHref}
                  className="text-[#6F6F87] hover:text-[#231E41]"
                >
                  Home
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-[#9EA0B3]" />
            {parentCrumb && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      href={parentCrumb.href}
                      className="text-[#6F6F87] hover:text-[#231E41]"
                    >
                      {parentCrumb.label}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-[#9EA0B3]" />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold text-[#231E41]">
                {breadcrumbLabel}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </section>
  );
}
