import Link from "next/link";
import Image from "next/image";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const TEMPLATES = [
  {
    id: "template1",
    name: "Alabaster",
    style: "Editorial serif, slate accents & dark showcase chapters",
  },
  {
    id: "template2",
    name: "Rosewood",
    style: "Soft linen & plum modern bistro",
  },
  {
    id: "template3",
    name: "Veranda",
    style: "Deep forest green & warm gold cream classic",
  },
  {
    id: "template4",
    name: "Brasserie",
    style: "Crimson & charcoal script with inline booking",
  },
  {
    id: "template5",
    name: "Ember",
    style: "Bold dark grill with flame-orange geometric type",
  },
  {
    id: "template6",
    name: "Trattoria",
    style: "Classic dark hero with red & script accents",
  },
  {
    id: "template7",
    name: "Saffron",
    style: "Warm gold catering & events collage",
  },
  {
    id: "template8",
    name: "Noir",
    style: "Midnight fine dining with warm sand serif",
  },
  {
    id: "template9",
    name: "Hearth",
    style: "Dark wood & amber italic editorial",
  },
  {
    id: "template10",
    name: "Harbor",
    style: "Coastal linen & serene seaside editorial",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">
        Restaurant templates
      </h1>
      <p className="mt-2 text-muted-foreground">
        Open a template with demo data, or append a restaurant slug to preview
        live data, e.g.{" "}
        <code className="font-mono text-sm">/templates/template1/&lt;slug&gt;</code>.
      </p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((template, index) => (
          <Link
            key={template.id}
            href={`/templates/${template.id}`}
            aria-label={`Preview ${template.name}`}
            className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card className="h-full transition-shadow hover:shadow-md">
              <div className="relative -mt-6 aspect-[16/10] overflow-hidden border-b bg-muted">
                <Image
                  src={`/previews/${template.id}.png`}
                  alt={`${template.name} preview`}
                  fill
                  loading={index < 3 ? "eager" : undefined}
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover object-top transition-transform duration-500 group-hover/card:scale-[1.03]"
                />
              </div>
              <CardHeader>
                <CardTitle>{template.name}</CardTitle>
                <CardDescription>{template.style}</CardDescription>
                <CardDescription className="font-mono text-xs">
                  /templates/{template.id}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
