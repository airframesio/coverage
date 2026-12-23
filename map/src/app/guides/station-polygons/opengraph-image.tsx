import { discovery } from '@/lib/discovery';
import { card } from '../card';
const guide=discovery.guides[1];
export const dynamic='force-static';
export const size={width:1200,height:630};
export const contentType='image/png';
export const alt=guide.title;
export default function Image(){return card(guide.title,guide.description);}
