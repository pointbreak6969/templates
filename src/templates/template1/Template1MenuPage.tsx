"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { template1Data } from "./data";
import { Template1Footer } from "./Template1Footer";
import { Template1Header } from "./Template1Header";

export function Template1MenuPage() {
  const { menuPage } = template1Data;

  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header />

      <main className="mx-auto flex w-full max-w-7xl flex-col items-center px-6 pb-24 sm:px-10 sm:pb-32 lg:px-12">
        <section
          aria-label="Menu overview"
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="flex min-h-[40svh] w-full flex-col items-center justify-center py-12 text-center sm:min-h-[46svh]"
        >
          <h1 className="w-full text-center text-7xl leading-[0.95] font-semibold tracking-[-0.02em] text-neutral-900 sm:text-[120px] md:text-[160px] lg:text-[196px]">
            {menuPage.title}
          </h1>
          <p className="mt-6 max-w-xl font-sans text-base leading-relaxed text-neutral-600 sm:text-lg">
            {menuPage.subtitle}
          </p>
        </section>

        <Tabs defaultValue={menuPage.periods[0].id} className="w-full">
          <div className="flex w-full justify-center border-b border-neutral-200">
            <TabsList
              variant="line"
              aria-label="Menu meal periods"
              className="flex h-auto w-full max-w-2xl items-center justify-center gap-6 bg-transparent p-0 sm:gap-14"
            >
              {menuPage.periods.map((period) => (
                <TabsTrigger
                  key={period.id}
                  value={period.id}
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="relative h-auto flex-none rounded-none border-0 bg-transparent px-2 pt-2 pb-4 text-2xl font-normal tracking-[-0.01em] text-neutral-400 shadow-none transition-colors duration-200 ease-[var(--ease-out)] after:bg-[#3f5973] group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-[2px] data-active:bg-transparent data-active:text-neutral-900 data-active:shadow-none sm:text-3xl md:text-4xl [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-700"
                >
                  {period.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {menuPage.periods.map((period) => (
            <TabsContent
              key={period.id}
              value={period.id}
              className="mt-10 w-full animate-in fade-in-0 duration-300 ease-[var(--ease-out)] motion-reduce:animate-none sm:mt-14"
            >
              <p className="text-center text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase sm:text-sm">
                {period.serviceHours}
              </p>

              <div className="mt-12 flex flex-col gap-16 sm:mt-16 sm:gap-20">
                {period.sections.map((section) => (
                  <section
                    key={section.id}
                    aria-labelledby={`section-${section.id}`}
                    className="w-full"
                  >
                    <div className="flex flex-col items-baseline justify-between gap-2 border-b border-neutral-200 pb-4 sm:flex-row">
                      <h2
                        id={`section-${section.id}`}
                        style={{ fontFamily: "var(--font-template1-serif)" }}
                        className="text-3xl font-normal tracking-[-0.01em] text-neutral-900 sm:text-4xl"
                      >
                        {section.title}
                      </h2>
                      {section.subtitle && (
                        <span className="text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
                          {section.subtitle}
                        </span>
                      )}
                    </div>

                    <ul className="grid grid-cols-1 gap-x-14 gap-y-8 pt-7 md:grid-cols-2">
                      {section.items.map((item) => (
                        <li
                          key={item.name}
                          className="flex flex-col gap-1.5 border-b border-neutral-200/70 pb-6"
                        >
                          <div className="flex items-baseline justify-between gap-4">
                            <div className="flex flex-wrap items-baseline gap-2.5">
                              <h3
                                style={{
                                  fontFamily: "var(--font-template1-serif)",
                                }}
                                className="text-2xl font-medium tracking-[-0.01em] text-neutral-900 sm:text-[26px]"
                              >
                                {item.name}
                              </h3>
                              {item.note && (
                                <span className="text-[11px] font-medium tracking-[0.12em] text-[#4b6a88] uppercase">
                                  {item.note}
                                </span>
                              )}
                            </div>

                            <span className="shrink-0 text-base font-medium tabular-nums text-neutral-900">
                              {item.price}
                            </span>
                          </div>

                          <p className="max-w-lg text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                            {item.description}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </main>

      <Template1Footer />
    </div>
  );
}
