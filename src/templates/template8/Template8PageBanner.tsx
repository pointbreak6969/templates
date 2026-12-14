import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Template8PageBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  homeHref: string;
  parentCrumb?: { label: string; href: string };
}

export function Template8PageBanner({
  eyebrow,
  title,
  subtitle,
  imageUrl,
  homeHref,
  parentCrumb,
}: Template8PageBannerProps) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex min-h-[340px] w-full items-center justify-center overflow-hidden bg-[#1c1a18] px-6 pt-32 pb-20 text-center sm:min-h-[400px] sm:px-10 sm:pt-36 sm:pb-24 lg:min-h-[440px] lg:px-12"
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
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/60" />

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        <Breadcrumb>
          <BreadcrumbList className="justify-center text-xs font-medium tracking-wider text-[#d6ad86] uppercase">
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className="text-white/80 transition-colors hover:text-[#d6ad86]"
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
                    className="text-white/80 transition-colors hover:text-[#d6ad86]"
                  >
                    <Link href={parentCrumb.href}>{parentCrumb.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator className="text-white/45" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-[#d6ad86]">
                {eyebrow || title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <h1 className="t8-serif mt-4 text-4xl leading-[1.15] font-medium text-white capitalize sm:text-5xl lg:text-[64px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
