import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { DoormatFooterColumn, DoormatFooterLink } from "@/shared/umarella-helpers";
import type { Template1ChromeData } from "./data";

function FooterLinkItem({ item }: { item: DoormatFooterLink }) {
  const linkClass =
    "inline-flex items-center gap-2 text-sm font-medium text-neutral-900 transition-colors duration-150 hover:text-[#3f5973] sm:text-[15px]";

  const content = (
    <>
      <span>{item.label}</span>
      {item.badge && (
        <Badge className="h-5 rounded-full bg-[#3f5973] px-2.5 text-[11px] font-semibold text-white">
          {item.badge}
        </Badge>
      )}
    </>
  );

  if (item.external) {
    const isHttp = item.href.startsWith("https:");
    return (
      <a
        href={item.href}
        {...(isHttp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={linkClass}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={item.href} className={linkClass}>
      {content}
    </Link>
  );
}

function FooterColumnGroup({ columns }: { columns: DoormatFooterColumn[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 md:grid-cols-4 lg:gap-x-12">
      {columns.map((column) => (
        <div key={column.title} className="flex flex-col gap-4">
          <h3 className="text-xs font-medium text-neutral-500">
            {column.title}
          </h3>
          <ul className="flex flex-col gap-3">
            {column.items.map((item) => (
              <li key={`${column.title}-${item.label}-${item.href}`}>
                <FooterLinkItem item={item} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

interface Template1FooterProps {
  data: Template1ChromeData;
}

export function Template1Footer({ data }: Template1FooterProps) {
  const { doormatFooter } = data;

  return (
    <footer
      id="footer"
      className="w-full border-t border-neutral-900/8 bg-white text-neutral-900"
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
        <nav aria-label="Footer navigation" className="flex flex-col gap-14">
          <FooterColumnGroup columns={doormatFooter.topColumns} />
          <FooterColumnGroup columns={doormatFooter.bottomColumns} />
        </nav>

        <Separator className="mt-16 bg-neutral-900/8" />

        <div className="flex flex-col gap-4 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>{doormatFooter.copyright}</p>

          <nav
            aria-label="Legal and social links"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            {doormatFooter.bottomLinks.map((link) =>
              link.external ? (
                <a
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors duration-150 hover:text-neutral-900"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  className="transition-colors duration-150 hover:text-neutral-900"
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>
        </div>
      </div>
    </footer>
  );
}
