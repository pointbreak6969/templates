"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Link2, Loader2, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { RestaurantShowcaseData } from "./restaurant-showcase";
import { ShowcasePage } from "./ShowcasePage";
import { SHOWCASE_THEMES } from "./theme-data";

const DEMO_SWATCHES: Record<string, string[]> = {
  template1: ["#ffffff", "#3f5973", "#171717"],
  template2: ["#F7F0ED", "#513449", "#C9A6A8"],
  template3: ["#F4EBDD", "#183D32", "#C6A15B"],
  template4: ["#ffffff", "#c82028", "#1a1a1a"],
};

interface HomeShowcaseBuilderProps {
  initialUrl?: string;
  initialData?: RestaurantShowcaseData | null;
  initialError?: string | null;
}

export function HomeShowcaseBuilder({
  initialUrl = "",
  initialData = null,
  initialError = null,
}: HomeShowcaseBuilderProps) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [data, setData] = useState<RestaurantShowcaseData | null>(initialData);
  const [error, setError] = useState<string | null>(initialError);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setError("Please paste a restaurant link first.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/showcase?url=${encodeURIComponent(trimmed)}`,
        { headers: { Accept: "application/json" } }
      );
      const body = (await response.json().catch(() => null)) as {
        data?: RestaurantShowcaseData;
        error?: string;
      } | null;

      if (!response.ok || !body?.data) {
        setData(null);
        setError(body?.error ?? "Could not load restaurant data from that link.");
        return;
      }

      setData(body.data);
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("url", trimmed);
      window.history.replaceState(null, "", nextUrl.toString());
    } catch {
      setData(null);
      setError("Network error while fetching that link. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setUrlInput("");
    setData(null);
    setError(null);
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.delete("url");
    window.history.replaceState(null, "", nextUrl.toString());
  }

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <section className="mx-auto w-full max-w-6xl px-6 py-14 sm:px-10 lg:py-20">
        <div className="max-w-2xl">
          <Badge variant="outline" className="mb-4 rounded-full px-3 py-1">
            Restaurant Templates
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Demo templates
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Explore the built-in template demos below, or paste a live
            restaurant link underneath to generate all four previews from its
            data.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE_THEMES.map((theme) => {
            const swatches = DEMO_SWATCHES[theme.key] ?? [];
            return (
              <Card
                key={theme.key}
                className="flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium tabular-nums text-muted-foreground">
                      {theme.index}
                    </span>
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {swatches.map((hex) => (
                        <span
                          key={hex}
                          className="size-3 rounded-full ring-1 ring-border"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <CardTitle className="mt-2 text-lg">{theme.name}</CardTitle>
                  <CardDescription className="text-xs font-mono">
                    {theme.demoPath}
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {theme.summary}
                  </p>
                </CardContent>

                <CardFooter className="justify-between">
                  <span className="text-xs text-muted-foreground">
                    Demo data
                  </span>
                  <Button asChild size="sm" variant="default">
                    <Link href={theme.demoPath}>
                      Open demo
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        <div className="mt-5">
          <Card size="sm" className="border-dashed">
            <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base">Template 5</CardTitle>
                  <Badge variant="secondary">Placeholder</Badge>
                </div>
                <CardDescription className="mt-0.5 font-mono text-xs">
                  /templates/template5
                </CardDescription>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/templates/template5">
                  View route
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </Button>
            </CardHeader>
          </Card>
        </div>

        <Separator className="my-12" />

        <Card className="bg-muted/30">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-muted-foreground" />
              <CardTitle className="text-xl">
                Build templates from a restaurant link
              </CardTitle>
            </div>
            <CardDescription>
              Share a restaurant API URL or website link. We&apos;ll fetch the
              response and render all four template previews below with live
              preview links.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-2">
                <Label htmlFor="restaurant-link-input">Restaurant link</Label>
                <div className="relative">
                  <Link2
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="restaurant-link-input"
                    type="text"
                    value={urlInput}
                    onChange={(event) => setUrlInput(event.target.value)}
                    placeholder="https://api.umarella.cloud/v1/public/restaurants/..."
                    className="h-10 bg-background pl-9 pr-9"
                    disabled={loading}
                  />
                  {urlInput && !loading && (
                    <button
                      type="button"
                      onClick={handleClear}
                      aria-label="Clear link"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-10 px-6 sm:shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Fetching...
                  </>
                ) : (
                  "Generate templates"
                )}
              </Button>
            </form>

            {error && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                {error}
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      {data && <ShowcasePage data={data} />}
    </div>
  );
}
