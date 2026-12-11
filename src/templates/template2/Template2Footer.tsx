import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import type {
  DoormatFooterColumn,
  DoormatFooterLink,
} from "@/shared/umarella-helpers";
import type { Template2ChromeData } from "./data";

function FooterLinkItem({ item }: { item: DoormatFooterLink }) {
  const linkClass =
    "inline-flex items-center gap-2 text-base font-normal text-[#1f1b16] transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#b04320]";

  const content = (
    <>
      <span>{item.label}</span>
      {item.badge && (
        <span className="text-sm font-medium text-[#b04320]">
          {item.badge}
        </span>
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
        <div key={column.title} className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-[#70675c]">{column.title}</h3>
          <ul className="flex flex-col gap-2.5">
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

interface Template2FooterProps {
  data: Template2ChromeData;
}

export function Template2Footer({ data }: Template2FooterProps) {
  const { doormatFooter } = data;

  return (
    <footer
      id="footer"
      className="w-full border-t border-[#1f1b16]/8 bg-[#fdfbf7] text-[#1f1b16]"
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-8 sm:py-20 lg:px-12">
        <nav aria-label="Footer navigation" className="flex flex-col gap-12">
          <FooterColumnGroup columns={doormatFooter.topColumns} />
          <FooterColumnGroup columns={doormatFooter.bottomColumns} />
        </nav>

        <Separator className="mt-14 bg-[#1f1b16]/8" />

        <div className="flex flex-col gap-4 pt-6 text-sm text-[#70675c] sm:flex-row sm:items-center sm:justify-between">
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
                  className="transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#1f1b16]"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  className="transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#1f1b16]"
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
