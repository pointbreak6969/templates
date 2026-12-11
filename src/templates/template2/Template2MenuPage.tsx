"use client";

import { useState } from "react";
import Link from "next/link";
import { Flame, Leaf, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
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
    <div className="flex min-h-screen w-full flex-col bg-white text-[#231E41]">
      <Template2Header data={data.chrome} />

      {/* Grayish banner section with centered Menu heading and right breadcrumb */}
      <section
        aria-label="Menu header"
        className="w-full border-b border-[#E5E8F0] bg-[#F3F4F8]"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-4 px-6 py-12 sm:px-10 sm:py-16 md:grid-cols-[1fr_auto_1fr] lg:px-12">
          <div className="hidden md:block" aria-hidden="true" />

          <div className="text-center md:justify-self-center">
            <h1 className="text-4xl font-extrabold tracking-[-0.02em] text-[#231E41] sm:text-5xl">
              {data.title}
            </h1>
          </div>

          <Breadcrumb className="justify-self-center md:justify-self-end">
            <BreadcrumbList className="bg-white px-4 py-2 text-xs font-medium text-[#6F6F87] shadow-[0_6px_20px_rgba(35,30,65,0.05)] sm:text-sm">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link
                    href={data.chrome.homeHref}
                    className="text-[#6F6F87] hover:text-[#231E41]"
                  >
                    Home
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="text-[#9EA0B3]" />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold text-[#231E41]">
                  {data.title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-10 sm:py-16 lg:px-12">
        <Tabs
          value={selectedBranchId}
          onValueChange={(value) => {
            setSelectedBranchId(value);
            setSelectedCategory("all");
          }}
          className="w-full"
        >
          {data.branches.length > 1 && (
            <div className="flex flex-col items-start justify-between gap-4 border-b border-[#ECEEF4] pb-6 sm:flex-row sm:items-center">
              <TabsList className="h-auto flex-wrap gap-2 bg-[#F3F4F8] p-1.5">
                {data.branches.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    className="rounded-none px-4 py-2 text-sm font-semibold text-[#6F6F87] data-active:bg-[#F5C332] data-active:text-[#231E41] data-active:shadow-none"
                  >
                    {branch.name.replace(`${data.chrome.brandName} `, "")}
                  </TabsTrigger>
                ))}
              </TabsList>

              <p className="text-xs text-[#6F6F87] sm:text-sm">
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
                {/* Category jump/filter buttons */}
                <div
                  role="group"
                  aria-label="Menu categories"
                  className="flex flex-wrap items-center gap-2.5"
                >
                  <Button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    variant={selectedCategory === "all" ? "default" : "outline"}
                    className={cn(
                      "h-10 rounded-none px-5 text-sm font-semibold shadow-none",
                      selectedCategory === "all"
                        ? "bg-[#F5C332] text-[#231E41] hover:bg-[#e7b524]"
                        : "border-[#E2E5EE] bg-white text-[#231E41] hover:bg-[#F3F4F8]"
                    )}
                  >
                    All Categories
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
                        "h-10 rounded-none px-5 text-sm font-semibold shadow-none",
                        selectedCategory === cat.key
                          ? "bg-[#F5C332] text-[#231E41] hover:bg-[#e7b524]"
                          : "border-[#E2E5EE] bg-white text-[#231E41] hover:bg-[#F3F4F8]"
                      )}
                    >
                      {cat.title} ({cat.items.length})
                    </Button>
                  ))}
                </div>

                {/* Divided sections: Appetizers, Main Course, Desserts, Drinks */}
                <div className="mt-12 flex flex-col gap-16">
                  {visibleCategories.map((category) => (
                    <section
                      key={category.key}
                      id={category.key}
                      aria-label={category.title}
                      className="flex flex-col gap-8"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="h-6 w-1.5 bg-[#F5C332]"
                          />
                          <h2 className="text-2xl font-extrabold tracking-tight text-[#231E41] sm:text-3xl">
                            {category.title}
                          </h2>
                          <Badge
                            variant="secondary"
                            className="ml-1 rounded-sm bg-[#F3F4F8] px-2.5 py-0.5 text-xs font-semibold text-[#231E41] tabular-nums"
                          >
                            {category.items.length}
                          </Badge>
                        </div>
                        <p className="text-sm text-[#6F6F87]">
                          {category.subtitle}
                        </p>
                        <Separator className="mt-2 bg-[#ECEEF4]" />
                      </div>

                      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {category.items.map((item) => (
                          <Card
                            key={item.id}
                            className={cn(
                              "group gap-0 rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0 transition-shadow hover:shadow-[0_16px_40px_rgba(35,30,65,0.08)]",
                              item.soldOut && "opacity-75"
                            )}
                          >
                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4F8]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                loading="lazy"
                                className="block size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                              />

                              {item.badge && (
                                <Badge
                                  className={cn(
                                    "absolute top-3 left-3 h-auto gap-1 rounded-none px-2.5 py-1 text-xs font-semibold",
                                    item.badge.tone === "hot" &&
                                      "bg-[#F04438] text-white",
                                    item.badge.tone === "vegan" &&
                                      "bg-[#78B833] text-white",
                                    item.badge.tone === "offer" &&
                                      "bg-[#F5C332] text-[#231E41]",
                                    item.badge.tone === "soldOut" &&
                                      "bg-[#231E41] text-white"
                                  )}
                                >
                                  {item.badge.tone === "hot" && (
                                    <Flame className="size-3.5 fill-current" />
                                  )}
                                  {item.badge.tone === "vegan" && (
                                    <Leaf className="size-3.5" />
                                  )}
                                  {item.badge.tone === "offer" && (
                                    <Tag className="size-3.5" />
                                  )}
                                  <span>{item.badge.label}</span>
                                </Badge>
                              )}
                            </div>

                            {/* Title + yellow price split bar */}
                            <div className="flex items-stretch justify-between bg-[#F3F4F8]">
                              <h3 className="min-w-0 flex-1 truncate px-4 py-3.5 text-base font-bold text-[#231E41]">
                                {item.name}
                              </h3>
                              <div className="flex shrink-0 items-center gap-1.5 bg-[#F5C332] px-4 py-3.5 text-sm font-bold text-[#231E41] tabular-nums">
                                {item.originalPrice && (
                                  <span className="text-xs font-medium text-[#231E41]/65 line-through">
                                    {item.originalPrice}
                                  </span>
                                )}
                                <span>{item.price}</span>
                              </div>
                            </div>

                            <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                              <p className="text-sm leading-relaxed text-[#6F6F87]">
                                {item.description}
                              </p>

                              {item.dietary.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {item.dietary.map((label) => (
                                    <Badge
                                      key={label}
                                      variant="outline"
                                      className="rounded-none border-[#E2E5EE] px-2 py-0.5 text-[11px] font-medium text-[#6F6F87]"
                                    >
                                      {label}
                                    </Badge>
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
