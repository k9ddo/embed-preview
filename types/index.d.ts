export interface PreviewModel {
  sourceUrl: string;
  url: string;
  domain: string;
  title: string;
  description: string;
  image: string;
  themeColor: string;
  twitterCard: string;
  tags: Record<string, string>;
  missing: string[];
  fixSnippet: string;
  score: number;
}

export function resolveUrl(maybeRelative: string, baseUrl?: string): string;
export function buildPreviewModel(html: string, sourceUrl?: string): PreviewModel;
