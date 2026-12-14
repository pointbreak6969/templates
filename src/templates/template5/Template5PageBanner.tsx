import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Template5PageBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  homeHref: string;
  parentCrumb?: { label: string; href: string };
}

export function Template5PageBanner({
  eyebrow,
  title,
  subtitle,
  imageUrl,
  homeHref,
  parentCrumb,
}: Template5PageBannerProps) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex min-h-[300px] w-full items-center overflow-hidden bg-[#16161a] px-6 pt-32 pb-16 sm:min-h-[380px] sm:px-10 lg:min-h-[430px] lg:px-12"
    >
      {imageUrl && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#16161a]/88 via-[#16161a]/72 to-[#16161a]/55"
      />

      <div className="mx-auto w-full max-w-7xl">
        {eyebrow && (
          <div className="mb-4 flex items-center gap-4">
            <span
              aria-hidden="true"
              className="h-[3px] w-14 bg-[#ff5600] sm:w-[75px]"
            />
            <span className="text-sm font-semibold tracking-wide text-white sm:text-base">
              {eyebrow}
            </span>
          </div>
        )}

        <h1 className="t5-heading max-w-3xl text-4xl leading-[1.12] font-semibold text-white sm:text-5xl lg:text-[54px]">
          {title}
        </h1>

        {subtitle && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            {subtitle}
          </p>
        )}

        <Breadcrumb className="mt-6">
          <BreadcrumbList className="text-xs font-medium tracking-wider text-white/75 uppercase">
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className="text-white/75 transition-colors hover:text-[#ff5600]"
              >
                <Link href={homeHref}>Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {parentCrumb && (
              <>
                <BreadcrumbSeparator className="text-white/45" />
                <BreadcrumbItem>
                  <BreadcrumbLink
                    asChild
                    className="text-white/75 transition-colors hover:text-[#ff5600]"
                  >
                    <Link href={parentCrumb.href}>{parentCrumb.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator className="text-white/45" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-[#ff5600]">
                {title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </section>
  );
}
