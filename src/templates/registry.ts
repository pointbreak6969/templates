import type { TemplateKey } from "@/shared/fake-tenants";
import type { TemplateSite } from "@/shared/site-context";
import { template1Site } from "./template1/site";
import { template2Site } from "./template2/site";
import { template3Site } from "./template3/site";
import { template4Site } from "./template4/site";
import { template5Site } from "./template5/site";

/** website.template.key (chosen by the restaurant) → the template that renders it. */
export const TEMPLATE_SITES: Record<TemplateKey, TemplateSite> = {
  template1: template1Site,
  template2: template2Site,
  template3: template3Site,
  template4: template4Site,
  template5: template5Site,
};
