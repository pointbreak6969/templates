import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Template7PageBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  homeHref: string;
  parentCrumb?: { label: string; href: string };
}

export function Template7PageBanner({
  eyebrow,
  title,
  subtitle,
  imageUrl,
  homeHref,
  parentCrumb,
}: Template7PageBannerProps) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex min-h-[320px] w-full items-center justify-center overflow-hidden bg-[#050709] px-6 pt-28 pb-16 text-center sm:min-h-[380px] sm:px-10 lg:min-h-[440px] lg:px-12"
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
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/55" />

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        {eyebrow && (
          <span className="mb-3 rounded-full border border-[#d4a762] bg-white/10 px-4 py-1 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-sm">
            {eyebrow}
          </span>
        )}
        <h1 className="t7-script text-4xl leading-[1.1] text-white sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            {subtitle}
          </p>
        )}

        <Breadcrumb className="mt-6">
          <BreadcrumbList className="justify-center text-xs font-semibold tracking-wider text-white/75 uppercase">
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className="text-white/75 transition-colors hover:text-[#d4a762]"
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
                    className="text-white/75 transition-colors hover:text-[#d4a762]"
                  >
                    <Link href={parentCrumb.href}>{parentCrumb.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator className="text-white/45" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-[#d4a762]">
                {title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </section>
  );
}
