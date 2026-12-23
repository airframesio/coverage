import { discovery, meta } from '@/lib/discovery';
import { Directory } from './shared';
export const metadata=meta('/guides',discovery.name+' guides',discovery.intro);
export default Directory;
