import MapClient from './MapClient';
import { Schema } from './guides/shared';
import { discovery } from '@/lib/discovery';
export default function Home(){return <><MapClient/><Schema path="/" title={discovery.name} description={discovery.intro}/></>;}
