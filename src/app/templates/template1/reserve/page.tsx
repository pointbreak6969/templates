import { Suspense } from "react";
import { Template1ReservePage } from "@/templates/template1/Template1ReservePage";
import {
  getTemplate1ChromeData,
  getTemplate1DishesOfDay,
  getTemplate1Testimonials,
  getUmarellaInitialAvailability,
  getUmarellaRestaurant,
} from "@/templates/template1/umarella-data";

async function ReserveContent({
  searchParams,
}: {
  searchParams?: Promise<{ branch?: string }>;
}) {
  const resolvedSearch = searchParams ? await searchParams : undefined;
  const [chrome, restaurant, initialAvailability, dishesOfDay, testimonials] =
    await Promise.all([
      getTemplate1ChromeData(),
      getUmarellaRestaurant(),
      getUmarellaInitialAvailability(),
      getTemplate1DishesOfDay(),
      getTemplate1Testimonials(),
    ]);

  return (
    <Template1ReservePage
      chrome={chrome}
      restaurant={restaurant}
      initialAvailability={initialAvailability}
      dishesOfDay={dishesOfDay}
      testimonials={testimonials}
      initialBranchSlug={resolvedSearch?.branch}
    />
  );
}

export default function Template1ReserveRoutePage({
  searchParams,
}: PageProps<"/templates/template1/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
