import Link from 'next/link';
import { discovery, guidePath, schema, type Guide } from '@/lib/discovery';

export function Schema({path,title,description,article=false}:{path:string; title:string; description:string; article?:boolean}) {
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema(path,title,description,article)).replace(/</g,'\u003c')}} />;
}
export function Directory() {
 const title=discovery.name+' guides';
 return <main className="discovery-page">
  <nav><Link href="/">{discovery.name}</Link> / Guides</nav>
  <h1>{title}</h1><p>{discovery.intro}</p>
  <ul>{discovery.guides.map(g=><li key={g.slug}><Link href={guidePath(g.slug)}>{g.title}</Link><p>{g.description}</p></li>)}</ul>
  <p><Link href="/">Open the interactive map</Link></p>
  <Schema path="/guides" title={title} description={discovery.intro}/>
 </main>;
}
export function GuideContent({guide:g}:{guide:Guide}) {
 return <main className="discovery-page">
  <nav><Link href="/">{discovery.name}</Link> / <Link href="/guides">Guides</Link></nav>
  <h1>{g.title}</h1><p>{g.description}</p>
  <h2>How to use it</h2><p>{g.answer}</p>
  <p><Link className="discovery-open" href="/">Open the interactive map</Link></p>
  <h2>What the observations mean</h2><p>{g.limitations}</p>
  <h2>Further reading</h2><p><a href={g.source}>Airframes documentation and related tools</a></p>
  <h2>Related guides</h2><ul>{discovery.guides.filter(x=>x.slug!==g.slug).map(x=><li key={x.slug}><Link href={guidePath(x.slug)}>{x.title}</Link></li>)}</ul>
  <Schema path={guidePath(g.slug)} title={g.title} description={g.description} article/>
 </main>;
}
