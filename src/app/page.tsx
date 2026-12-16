import Link from "next/link";
import Image from "next/image";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const TEMPLATES = [
  { id: "template1", name: "Template 1" },
  { id: "template2", name: "Template 2" },
  { id: "template3", name: "Template 3" },
  { id: "template4", name: "Template 4" },
  { id: "template5", name: "Template 5" },
  { id: "template6", name: "Template 6" },
  { id: "template7", name: "Template 7" },
  { id: "template8", name: "Template 8" },
  { id: "template9", name: "Template 9" },
  { id: "template10", name: "Template 10" },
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
