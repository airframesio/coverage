import { discovery } from '@/lib/discovery';
import { card } from '../card';
export const dynamic='force-static';
const alt=discovery.name+' guides';
export function GET(){return card(alt,'Understand the observations, layers and tools.');}
