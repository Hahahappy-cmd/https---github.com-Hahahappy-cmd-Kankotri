/** Resolve public assets under either a domain root or a GitHub Pages subpath. */
export function assetUrl(path: string): string {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) return path;
  return new URL(path.replace(/^\/+/, ''), new URL(import.meta.env.BASE_URL, document.baseURI))
    .href;
}
