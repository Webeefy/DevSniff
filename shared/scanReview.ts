export interface ScanReview {
  id: number;
  run: string;
  origin: string;
  domain: string;
  scannedAt: string;
  status: string;
  http: number | null;
  elapsed: number;
  page: string | null;
  image?: string;
  skipped: Record<string, number>;
  technologies: {
    slug: string;
    name: string;
    icon?: string;
    version: string | null;
    sources: string[];
  }[];
}
