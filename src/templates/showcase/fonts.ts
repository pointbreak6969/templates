import { cormorantGaramond } from "@/templates/template1/fonts";
import { template2FontClassName } from "@/templates/template2/fonts";
import { template3Serif } from "@/templates/template3/fonts";
import { template4FontClassName } from "@/templates/template4/fonts";
import { template5FontClassName } from "@/templates/template5/fonts";

/**
 * Re-use the exact font declarations already loaded by templates 1–5 so each
 * showcase preview carries the same typographic personality as its template.
 */
export const showcaseTheme1FontClassName = cormorantGaramond.variable;
export const showcaseTheme2FontClassName = template2FontClassName;
export const showcaseTheme3FontClassName = template3Serif.variable;
export const showcaseTheme4FontClassName = template4FontClassName;
export const showcaseTheme5FontClassName = template5FontClassName;

export const showcaseTheme1FontFamily = "var(--font-template1-serif)";
export const showcaseTheme2DisplayFamily = "var(--font-template2-display)";
export const showcaseTheme3FontFamily = "var(--font-template3-serif)";
export const showcaseTheme4FontFamily = "var(--font-template4-sans)";
export const showcaseTheme4ScriptFamily = "var(--font-template4-script)";
export const showcaseTheme5HeadingFamily = "var(--font-template5-heading)";
export const showcaseTheme5BodyFamily = "var(--font-template5-body)";
