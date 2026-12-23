import type { MetadataRoute } from 'next';
import { discovery, guidePath } from '@/lib/discovery';
export const dynamic='force-static';
export default function sitemap(): MetadataRoute.Sitemap {
 return [ '/', '/guides', ...discovery.guides.map(g=>guidePath(g.slug))].map(path=>({url:discovery.origin+path}));
}
