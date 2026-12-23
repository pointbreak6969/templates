"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type {
  Template2MenuCategoryKey,
  Template2MenuPageData,
} from "./data";
import { prefersReducedMotion, T2_EASE_OUT } from "./motion";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2Motion, Template2TabIndicator } from "./Template2Motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

interface Template2MenuPageProps {
  data: Template2MenuPageData;
}

/**
 * Restaurant menu ledger: bold upright Fraunces category titles, clean hairline-divided
 * rows with upfront prices right-aligned (no repetitive card boxes).
 */
export function Template2MenuPage({ data }: Template2MenuPageProps) {
  const [selectedBranchId, setSelectedBranchId] = useState(
    data.branches[0]?.id ?? ""
  );
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | Template2MenuCategoryKey
  >("all");
  const listRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = listRef.current;
      if (!container || prefersReducedMotion()) return;
      const rows = container.querySelectorAll<HTMLElement>("[data-t2-menu-card]");
      if (rows.length === 0) return;
      gsap.fromTo(
        rows,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          stagger: { amount: 0.14, from: "start" },
          ease: T2_EASE_OUT,
          overwrite: "auto",
          clearProps: "transform,opacity",
        }
      );
    },
    { dependencies: [selectedBranchId, selectedCategory], scope: listRef }
  );

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      <Template2Header data={data.chrome} />

      <Template2Motion>
        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-8 sm:py-14 lg:px-12"
        >
          <h1 className="template2-display text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.02] font-medium tracking-[-0.03em] text-[var(--t2-ink)]">
            {data.title}
          </h1>

          <Tabs
            value={selectedBranchId}
            onValueChange={(value) => {
              setSelectedBranchId(value);
              setSelectedCategory("all");
            }}
            className="mt-8 w-full"
          >
            {data.branches.length > 1 && (
              <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--t2-border-subtle)] pb-6 sm:flex-row sm:items-center">
                <TabsList className="relative h-auto flex-wrap gap-1 rounded-[8px] border border-[var(--t2-border-subtle)] bg-[var(--t2-raised)] p-1 group-data-horizontal/tabs:h-auto">
                  <Template2TabIndicator />
                  {data.branches.map((branch) => (
                    <TabsTrigger
                      key={branch.id}
                      value={branch.id}
                      className="t2-press relative z-10 min-h-10 rounded-[6px] bg-transparent px-4 py-2 text-[15px] font-medium text-[var(--t2-ink-secondary)] data-active:bg-transparent data-active:text-[var(--t2-ink)] data-active:shadow-none group-data-[variant=default]/tabs-list:data-active:shadow-none"
                    >
                      {branch.name.replace(`${data.chrome.brandName} `, "")}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <p className="text-sm text-[var(--t2-ink-secondary)]">
                  {
                    data.branches.find((b) => b.id === selectedBranchId)
                      ?.addressLine
                  }
                </p>
              </div>
            )}

            <div ref={listRef} className="w-full">
              {data.branches.map((branch) => {
                const visibleCategories =
                  selectedCategory === "all"
                    ? branch.categories
                    : branch.categories.filter((c) => c.key === selectedCategory);

                return (
                  <TabsContent
                    key={branch.id}
                    value={branch.id}
                    className="t2-tab-panel mt-8 w-full"
                  >
                    {/* Category filters */}
                    <div
                      role="group"
                      aria-label="Menu categories"
                      className="flex flex-wrap items-center gap-2"
                    >
                      <Button
                        type="button"
                        onClick={() => setSelectedCategory("all")}
                        variant={selectedCategory === "all" ? "default" : "outline"}
                        className={cn(
                          "min-h-10 rounded-[8px] px-4 py-2 text-sm font-medium shadow-none",
                          selectedCategory === "all"
                            ? "t2-btn-primary border-0"
                            : "t2-btn-outline"
                        )}
                      >
                        All
                      </Button>
                      {branch.categories.map((cat) => (
                        <Button
                          key={cat.key}
                          type="button"
                          onClick={() => setSelectedCategory(cat.key)}
                          variant={
                            selectedCategory === cat.key ? "default" : "outline"
                          }
                          className={cn(
                            "min-h-10 rounded-[8px] px-4 py-2 text-sm font-medium shadow-none",
                            selectedCategory === cat.key
                              ? "t2-btn-primary border-0"
                              : "t2-btn-outline"
                          )}
                        >
                          {cat.title}
                        </Button>
                      ))}
                    </div>

                    {/* Hairline-ruled category ledgers */}
                    <div className="mt-14 flex flex-col gap-16">
                      {visibleCategories.map((category) => (
                        <section
                          key={category.key}
                          id={category.key}
                          aria-label={category.title}
                          className="flex flex-col"
                        >
                          <div className="flex items-baseline justify-between gap-4 pb-4">
                            <h2 className="template2-display text-[clamp(1.875rem,3vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.02em] text-[var(--t2-ink)]">
                              {category.title}
                            </h2>
                          </div>
                          <Separator className="bg-[var(--t2-border-subtle)]" />

                          <div className="grid grid-cols-1 gap-x-14 lg:grid-cols-2">
                            {category.items.map((item) => (
                              <article
                                key={item.id}
                                data-t2-menu-card
                                className={cn(
                                  "flex items-start gap-4 border-b border-[var(--t2-border-subtle)] py-5",
                                  item.soldOut && "opacity-55"
                                )}
                              >
                                {item.imageUrl && (
                                  <div className="size-16 shrink-0 overflow-hidden rounded-[6px] bg-[var(--t2-surface)]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={item.imageUrl}
                                      alt={item.name}
                                      loading="lazy"
                                      decoding="async"
                                      className="block size-full object-cover"
                                    />
                                  </div>
                                )}

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-baseline justify-between gap-4">
                                    <h3 className="template2-display line-clamp-2 text-xl leading-[1.2] font-medium tracking-[-0.015em] text-[var(--t2-ink)]">
                                      {item.name}
                                    </h3>
                                    <div className="flex shrink-0 items-baseline gap-2 text-lg tabular-nums">
                                      {item.originalPrice && (
                                        <span className="text-sm text-[var(--t2-ink-secondary)] line-through">
                                          {item.originalPrice}
                                        </span>
                                      )}
                                      {item.price && (
                                        <span className="font-medium text-[var(--t2-ink)]">
                                          {item.price}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {item.description && (
                                    <p className="mt-1 line-clamp-2 text-sm leading-[1.55] text-[var(--t2-ink-secondary)]">
                                      {item.description}
                                    </p>
                                  )}

                                  {(item.badge || item.dietary.length > 0) && (
                                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--t2-ink-secondary)]">
                                      {item.badge && (
                                        <span className="inline-flex items-center gap-1.5 text-[var(--t2-ink)]">
                                          <span
                                            aria-hidden="true"
                                            className={cn(
                                              "size-1.5 rounded-full",
                                              item.badge.tone === "hot" &&
                                                "bg-[var(--t2-accent)]",
                                              item.badge.tone === "vegan" &&
                                                "bg-[var(--t2-positive)]",
                                              item.badge.tone === "offer" &&
                                                "bg-[var(--t2-accent)]",
                                              item.badge.tone === "soldOut" &&
                                                "bg-[var(--t2-ink-secondary)]"
                                            )}
                                          />
                                          <span>{item.badge.label}</span>
                                        </span>
                                      )}
                                      {item.dietary.map((label) => (
                                        <span key={label}>{label}</span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </article>
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  </TabsContent>
                );
              })}
            </div>
          </Tabs>
        </main>
      </Template2Motion>

      <Template2Footer data={data.chrome} />
    </div>
  );
}
