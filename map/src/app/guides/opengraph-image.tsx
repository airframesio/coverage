import { discovery } from '@/lib/discovery';
import { card } from './card';
export const dynamic='force-static';
export const size={width:1200,height:630};
export const contentType='image/png';
export const alt=discovery.name+' guides';
export default function Image(){return card(alt,'Understand the observations, layers and tools.');}
