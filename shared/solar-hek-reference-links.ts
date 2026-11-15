/** A HEK-declared navigation reference, not authenticated media evidence. */
export type SolarHekReference = {
  name: string | null;
  type: 'movie' | 'image' | 'thumbnail' | 'html' | 'unknown';
  url: string;
};

/** HER currently returns objects; older fixtures and mirrors may return URLs. */
export function solarHekReferences(raw: unknown): SolarHekReference[] {
  const entries = Array.isArray(raw) ? raw : [raw];
  const references: SolarHekReference[] = [];
  for (const entry of entries) {
    const record = entry && typeof entry === 'object' && !Array.isArray(entry)
      ? entry as Record<string, unknown> : null;
    const rawUrl = typeof entry === 'string' ? entry : record?.ref_url ?? record?.url;
    if (typeof rawUrl !== 'string' || rawUrl.length > 2048 || /[\r\n\u0000-\u001f]/.test(rawUrl)) continue;
    const candidate = rawUrl.trim();
    if (!candidate) continue;
    try {
      const parsed = new URL(candidate);
      if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) continue;
      if (references.some((reference) => reference.url === parsed.href)) continue;
      const declaredType = record?.ref_type ?? record?.type;
      const rawType = typeof declaredType === 'string' ? declaredType.toLowerCase() : '';
      const type = ['movie', 'image', 'thumbnail', 'html'].includes(rawType)
        ? rawType as SolarHekReference['type'] : 'unknown';
      const rawName = record?.ref_name ?? record?.name;
      const name = typeof rawName === 'string' && rawName.length <= 120 &&
        !/[\r\n\u0000-\u001f]/.test(rawName) ? rawName.trim() || null : null;
      references.push({ name, type, url: parsed.href });
      if (references.length === 8) break;
    } catch { /* HER can include N/A and other non-links. */ }
  }
  return references;
}

/** Backward-compatible URL projection for older callers. */
export function solarHekReferenceUrls(raw: unknown): string[] {
  return solarHekReferences(raw).map((reference) => reference.url);
}
