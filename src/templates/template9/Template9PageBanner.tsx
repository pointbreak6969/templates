import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface Template9PageBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  homeHref: string;
  parentCrumb?: { label: string; href: string };
}

export function Template9PageBanner({
  eyebrow,
  title,
  subtitle,
  imageUrl,
  homeHref,
  parentCrumb,
}: Template9PageBannerProps) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex min-h-[280px] w-full items-center justify-center overflow-hidden bg-[#130d08] px-6 py-20 text-center sm:min-h-[340px] sm:px-10 sm:py-24"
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
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/65" />

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        <Breadcrumb>
          <BreadcrumbList className="justify-center text-xs font-medium tracking-[1.5px] text-[#fb6e14] uppercase">
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className="text-white/80 transition-colors hover:text-[#fb6e14]"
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
                    className="text-white/80 transition-colors hover:text-[#fb6e14]"
                  >
                    <Link href={parentCrumb.href}>{parentCrumb.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator className="text-white/45" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-[#fb6e14]">
                {eyebrow || title}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <h1 className="t9-serif t9-heading-underline mt-5 text-4xl leading-tight font-bold italic text-white sm:text-6xl">
          {title}
        </h1>
        {subtitle && (
          <p className="t9-body mt-6 max-w-2xl text-sm leading-relaxed font-light text-white/80 sm:text-lg">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
