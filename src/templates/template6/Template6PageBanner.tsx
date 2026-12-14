import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Template6PageBannerProps {
  scriptEyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  homeHref: string;
  parentCrumb?: { label: string; href: string };
}

export function Template6PageBanner({
  scriptEyebrow,
  title,
  subtitle,
  imageUrl,
  homeHref,
  parentCrumb,
}: Template6PageBannerProps) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex min-h-[340px] w-full items-center justify-center overflow-hidden bg-[#111111] px-6 pt-36 pb-16 text-center sm:min-h-[420px] sm:px-10 lg:min-h-[480px] lg:px-12"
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
        className="absolute inset-0 -z-10 bg-black/55"
      />

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        {scriptEyebrow && (
          <span className="t6-script mb-2 text-2xl text-[#ec1d25] sm:text-3xl">
            {scriptEyebrow}
          </span>
        )}
        <h1 className="t6-display text-3xl leading-[1.15] font-bold tracking-[0.14em] text-white uppercase sm:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            {subtitle}
          </p>
        )}

        <Breadcrumb className="mt-6">
          <BreadcrumbList className="justify-center text-xs font-medium tracking-widest text-white/75 uppercase">
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className="text-white/75 transition-colors hover:text-[#ec1d25]"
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
                    className="text-white/75 transition-colors hover:text-[#ec1d25]"
                  >
                    <Link href={parentCrumb.href}>{parentCrumb.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator className="text-white/45" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-[#ec1d25]">
                {title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </section>
  );
}
