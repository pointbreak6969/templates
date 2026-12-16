import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Template10PageBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  homeHref: string;
  parentCrumb?: { label: string; href: string };
}

export function Template10PageBanner({
  eyebrow,
  title,
  subtitle,
  imageUrl,
  homeHref,
  parentCrumb,
}: Template10PageBannerProps) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex min-h-[300px] w-full items-center justify-center overflow-hidden bg-[#1f1b18] px-6 pt-28 pb-16 text-center sm:min-h-[360px] sm:px-10 sm:pt-32 sm:pb-20"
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
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/50" />

      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        <Breadcrumb>
          <BreadcrumbList className="justify-center text-[13px] font-medium tracking-[0.2em] text-white/80 uppercase">
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className="text-white/80 transition-colors hover:text-white"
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
                    className="text-white/80 transition-colors hover:text-white"
                  >
                    <Link href={parentCrumb.href}>{parentCrumb.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator className="text-white/45" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-white">
                {eyebrow || title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <h1 className="t10-serif mt-4 text-4xl leading-tight font-normal text-white sm:text-6xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed font-normal text-white/85 sm:text-lg">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
