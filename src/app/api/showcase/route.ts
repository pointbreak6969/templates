import { NextResponse } from "next/server";
import { fetchRestaurantShowcase } from "@/templates/showcase/restaurant-showcase";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url") ?? "";
  const result = await fetchRestaurantShowcase(rawUrl);

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error ?? "Failed to fetch restaurant data." },
      { status: 400 }
    );
  }

  return NextResponse.json({ data: result.data });
}
