import { discovery } from '@/lib/discovery';
import { card } from '../../card';
const guide=discovery.guides[3];
export const dynamic='force-static';
export function GET(){return card(guide.title,guide.description);}
