import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Template4PageBannerProps {
  title: string;
  subtitle?: string;
  imageUrl: string;
  homeHref: string;
  parentCrumb?: { label: string; href: string };
}

export function Template4PageBanner({
  title,
  subtitle,
  imageUrl,
  homeHref,
  parentCrumb,
}: Template4PageBannerProps) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex min-h-[340px] w-full items-end overflow-hidden bg-[#1a1a1a] px-6 pt-36 pb-14 text-center sm:min-h-[400px] sm:px-10 sm:pb-16 lg:px-12"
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
        className="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/50 to-black/75"
      />

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        <h1 className="text-4xl leading-[1.15] font-black tracking-tight text-white sm:text-5xl">
          {title}
        </h1>

        {subtitle && (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
            {subtitle}
          </p>
        )}

        <Breadcrumb className="mt-5">
          <BreadcrumbList className="justify-center text-xs font-medium tracking-wider text-white/75 uppercase">
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className="text-white/80 transition-colors hover:text-[#e52b34]"
              >
                <Link href={homeHref}>Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {parentCrumb && (
              <>
                <BreadcrumbSeparator className="text-white/50" />
                <BreadcrumbItem>
                  <BreadcrumbLink
                    asChild
                    className="text-white/80 transition-colors hover:text-[#e52b34]"
                  >
                    <Link href={parentCrumb.href}>{parentCrumb.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator className="text-white/50" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-white">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </section>
  );
}
