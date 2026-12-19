import { pageFor, pageMetadata } from "./site";

// The initial HTML already contains the tags. Keep them in sync on React Router navigation.
export function updatePageMetadata(pathname: string) {
  const page = pageFor(pathname);
  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  document.title = page.title;
  if (!canonical) return;

  const metadata = pageMetadata(page, new URL(canonical.href).origin);
  canonical.href = metadata.canonical;
  for (const attribute of ["name", "property"] as const) {
    for (const [key, content] of Object.entries(metadata[attribute])) {
      const tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (tag && tag.content !== content) tag.content = content;
    }
  }
  const schema = document.getElementById("page-schema");
  if (schema) schema.textContent = metadata.schema;
}
