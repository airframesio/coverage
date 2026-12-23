import MapClient from './MapClient';
import { Schema } from './guides/shared';
import { discovery } from '@/lib/discovery';
export default function Home(){return <><h1 className="sr-only">Airframes Coverage — receiver network and reception maps</h1><MapClient/><Schema path="/" title={discovery.name} description={discovery.intro}/></>;}
