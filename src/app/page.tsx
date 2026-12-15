import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
        {TEMPLATES.map((template) => (
          <Card key={template.id}>
            <CardHeader>
              <CardTitle>{template.name}</CardTitle>
              <CardDescription className="font-mono text-xs">
                /templates/{template.id}
              </CardDescription>
            </CardHeader>
            <CardContent />
            <CardFooter>
              <Button asChild size="sm">
                <Link href={`/templates/${template.id}`}>
                  Open
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </main>
  );
}
