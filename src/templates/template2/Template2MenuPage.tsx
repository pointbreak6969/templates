"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type {
  Template2MenuCategoryKey,
  Template2MenuPageData,
} from "./data";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2PageBanner } from "./Template2PageBanner";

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

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f7f4ee] text-[#1f1b16]">
      <Template2Header data={data.chrome} />

      <Template2PageBanner
        title={data.title}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12">
        <Tabs
          value={selectedBranchId}
          onValueChange={(value) => {
            setSelectedBranchId(value);
            setSelectedCategory("all");
          }}
          className="w-full"
        >
          {data.branches.length > 1 && (
            <div className="flex flex-col items-start justify-between gap-4 border-b border-[#1f1b16]/8 pb-6 sm:flex-row sm:items-center">
              <TabsList className="h-auto flex-wrap gap-1 rounded-[8px] border border-[#1f1b16]/8 bg-[#efe9df] p-1 group-data-horizontal/tabs:h-auto">
                {data.branches.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    className="h-10 rounded-[6px] px-4 text-base font-medium text-[#5e554a] transition-colors duration-150 ease-[var(--t2-ease)] data-active:bg-[#fdfbf7] data-active:text-[#1f1b16] data-active:shadow-[0_1px_2px_rgba(31,27,22,0.06)]"
                  >
                    {branch.name.replace(`${data.chrome.brandName} `, "")}
                  </TabsTrigger>
                ))}
              </TabsList>

              <p className="text-sm text-[#70675c] sm:text-base">
                {
                  data.branches.find((b) => b.id === selectedBranchId)
                    ?.addressLine
                }
              </p>
            </div>
          )}

          {data.branches.map((branch) => {
            const visibleCategories =
              selectedCategory === "all"
                ? branch.categories
                : branch.categories.filter((c) => c.key === selectedCategory);

            return (
              <TabsContent
                key={branch.id}
                value={branch.id}
                className="mt-8 w-full"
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
                      "h-10 rounded-[8px] px-4 text-base font-medium shadow-none transition-colors duration-150 ease-[var(--t2-ease)]",
                      selectedCategory === "all"
                        ? "bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#342d25]"
                        : "border-[#1f1b16]/12 bg-[#fdfbf7] text-[#1f1b16] hover:bg-[#efe9df]"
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
                        "h-10 rounded-[8px] px-4 text-base font-medium tabular-nums shadow-none transition-colors duration-150 ease-[var(--t2-ease)]",
                        selectedCategory === cat.key
                          ? "bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#342d25]"
                          : "border-[#1f1b16]/12 bg-[#fdfbf7] text-[#1f1b16] hover:bg-[#efe9df]"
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
                          <h2 className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#1f1b16]">
                            {category.title}
                          </h2>
                          <span className="text-sm text-[#70675c] tabular-nums">
                            {category.items.length}{" "}
                            {category.items.length === 1 ? "item" : "items"}
                          </span>
                        </div>
                        <p className="text-base text-[#5e554a]">
                          {category.subtitle}
                        </p>
                        <Separator className="mt-2 bg-[#1f1b16]/8" />
                      </div>

                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {category.items.map((item) => (
                          <Card
                            key={item.id}
                            className={cn(
                              "flex h-full flex-col gap-0 rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-2 shadow-[0_1px_2px_rgba(31,27,22,0.04)] ring-0 transition-colors duration-150 ease-[var(--t2-ease)] hover:border-[#1f1b16]/16",
                              item.soldOut && "opacity-70"
                            )}
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-[#efe9df]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                loading="lazy"
                                className="block size-full object-cover"
                              />
                            </div>

                            <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
                              <div className="flex items-baseline justify-between gap-3">
                                <h3 className="min-w-0 flex-1 truncate text-lg font-medium text-[#1f1b16]">
                                  {item.name}
                                </h3>
                                <div className="flex shrink-0 items-baseline gap-2 text-base tabular-nums">
                                  {item.originalPrice && (
                                    <span className="text-sm text-[#70675c] line-through">
                                      {item.originalPrice}
                                    </span>
                                  )}
                                  <span className="font-medium text-[#1f1b16]">
                                    {item.price}
                                  </span>
                                </div>
                              </div>

                              <p className="text-base leading-[1.55] text-[#5e554a]">
                                {item.description}
                              </p>

                              {(item.badge || item.dietary.length > 0) && (
                                <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-2 text-sm text-[#70675c]">
                                  {item.badge && (
                                    <span className="inline-flex items-center gap-1.5 font-medium text-[#1f1b16]">
                                      <span
                                        aria-hidden="true"
                                        className={cn(
                                          "size-1.5 rounded-full",
                                          item.badge.tone === "hot" &&
                                            "bg-[#b04320]",
                                          item.badge.tone === "vegan" &&
                                            "bg-[#236b43]",
                                          item.badge.tone === "offer" &&
                                            "bg-[#b04320]",
                                          item.badge.tone === "soldOut" &&
                                            "bg-[#70675c]"
                                        )}
                                      />
                                      <span>{item.badge.label}</span>
                                    </span>
                                  )}

                                  {item.dietary.map((label) => (
                                    <span
                                      key={label}
                                      className="rounded-[4px] border border-[#1f1b16]/8 bg-[#f7f4ee] px-2 py-0.5 text-sm text-[#5e554a]"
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
        </Tabs>
      </main>

      <Template2Footer data={data.chrome} />
    </div>
  );
}
