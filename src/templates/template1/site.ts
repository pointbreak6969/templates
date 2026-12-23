/**
 * Tenant-facing entry point for template1 (consumed by `src/templates/registry.ts`).
 * The JSX render tree lives in `site-render.tsx` because plain `.ts` files
 * cannot contain JSX.
 */
import "./theme.css";
export { template1Site } from "./site-render";
