"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { Template2PageBanner } from "./Template2PageBanner";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

interface Template2MenuPageProps {
  data: Template2MenuPageData;
}

export function Template2MenuPage({ data }: Template2MenuPageProps) {
  const [selectedBranchId, setSelectedBranchId] = useState(
    data.branches[0]?.id ?? ""
  );
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | Template2MenuCategoryKey
  >("all");
  const gridRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = gridRef.current;
      if (!container || prefersReducedMotion()) return;
      const cards = container.querySelectorAll<HTMLElement>("[data-t2-menu-card]");
      if (cards.length === 0) return;
      gsap.fromTo(
        cards,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: { amount: 0.16, from: "start" },
          ease: T2_EASE_OUT,
          overwrite: "auto",
          clearProps: "transform,opacity",
        }
      );
    },
    { dependencies: [selectedBranchId, selectedCategory], scope: gridRef }
  );

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      <Template2Header data={data.chrome} />

      <Template2PageBanner
        title={data.title}
        homeHref={data.chrome.homeHref}
      />

      <Template2Motion>
        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          <Tabs
            value={selectedBranchId}
            onValueChange={(value) => {
              setSelectedBranchId(value);
              setSelectedCategory("all");
            }}
            className="w-full"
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

                <p className="text-sm text-[var(--t2-ink-secondary)] sm:text-[15px]">
                  {
                    data.branches.find((b) => b.id === selectedBranchId)
                      ?.addressLine
                  }
                </p>
              </div>
            )}

            <div ref={gridRef} className="w-full">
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
                          "min-h-10 rounded-[8px] px-4 py-2 text-[15px] font-medium shadow-none",
                          selectedCategory === "all"
                            ? "t2-btn-primary border-0"
                            : "t2-btn-outline"
                        )}
                      >
                        All categories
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
                            "min-h-10 rounded-[8px] px-4 py-2 text-[15px] font-medium tabular-nums shadow-none",
                            selectedCategory === cat.key
                              ? "t2-btn-primary border-0"
                              : "t2-btn-outline"
                          )}
                        >
                          {cat.title} ({cat.items.length})
                        </Button>
                      ))}
                    </div>

                    {/* Divided sections */}
                    <div className="mt-12 flex flex-col gap-16">
                      {visibleCategories.map((category) => (
                        <section
                          key={category.key}
                          id={category.key}
                          aria-label={category.title}
                          className="flex flex-col gap-6"
                        >
                          <div className="flex flex-col gap-2">
                            <div className="flex items-baseline justify-between gap-4">
                              <h2 className="template2-display text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.12] font-normal tracking-[-0.02em] text-[var(--t2-ink)]">
                                {category.title}
                              </h2>
                              <span className="text-sm text-[var(--t2-ink-secondary)] tabular-nums">
                                {category.items.length}{" "}
                                {category.items.length === 1 ? "item" : "items"}
                              </span>
                            </div>
                            <p className="text-base text-[var(--t2-ink-secondary)]">
                              {category.subtitle}
                            </p>
                            <Separator className="mt-2 bg-[var(--t2-border-subtle)]" />
                          </div>

                          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {category.items.map((item) => (
                              <Card
                                key={item.id}
                                data-t2-menu-card
                                className={cn(
                                  "group t2-card t2-card-interactive flex h-full flex-col gap-0 rounded-[16px] p-2 ring-0",
                                  item.soldOut && "opacity-70"
                                )}
                              >
                                {item.imageUrl && (
                                  <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-[var(--t2-raised)]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={item.imageUrl}
                                      alt={item.name}
                                      loading="lazy"
                                      decoding="async"
                                      className="t2-media-zoom block size-full object-cover"
                                    />
                                  </div>
                                )}

                                <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
                                  <div className="flex items-start justify-between gap-3">
                                    <h3 className="line-clamp-2 min-w-0 flex-1 text-[17px] leading-[1.3] font-medium text-[var(--t2-ink)]">
                                      {item.name}
                                    </h3>
                                    <div className="flex shrink-0 items-baseline gap-2 text-[15px] leading-[1.4] tabular-nums">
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

                                  <p className="text-[15px] leading-[1.58] text-[var(--t2-ink-secondary)]">
                                    {item.description}
                                  </p>

                                  {(item.badge || item.dietary.length > 0) && (
                                    <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-2 text-sm text-[var(--t2-ink-secondary)]">
                                      {item.badge && (
                                        <span className="inline-flex items-center gap-1.5 font-medium text-[var(--t2-ink)]">
                                          <span
                                            aria-hidden="true"
                                            className={cn(
                                              "size-1.5 rounded-full",
                                              item.badge.tone === "hot" &&
                                                "bg-[var(--t2-accent-line)]",
                                              item.badge.tone === "vegan" &&
                                                "bg-[var(--t2-positive)]",
                                              item.badge.tone === "offer" &&
                                                "bg-[var(--t2-accent-line)]",
                                              item.badge.tone === "soldOut" &&
                                                "bg-[var(--t2-ink-secondary)]"
                                            )}
                                          />
                                          <span>{item.badge.label}</span>
                                        </span>
                                      )}

                                      {item.dietary.map((label) => (
                                        <span
                                          key={label}
                                          className="rounded-[4px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] px-2 py-0.5 text-xs text-[var(--t2-ink-secondary)]"
                                        >
                                          {label}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </Card>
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
