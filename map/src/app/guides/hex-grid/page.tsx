import { discovery, guidePath, meta } from '@/lib/discovery';
import { GuideContent } from '../shared';
const guide=discovery.guides[0];
export const metadata=meta(guidePath(guide.slug),guide.title+' | '+discovery.name,guide.description);
export default function Page(){return <GuideContent guide={guide}/>;}
