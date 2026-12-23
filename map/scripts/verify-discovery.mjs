import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const site=JSON.parse(await readFile('src/lib/discovery.json','utf8'));
const sitemap=await readFile('out/sitemap.xml','utf8');
const hashes=new Set();
const home=await readFile('out/index.html','utf8');
assert.match(home,/<h1(?:>|\s)[^>]*>Airframes Coverage/);
for(const slug of ['',...site.guides.map(g=>'/'+g.slug)]) {
 const path='/guides'+slug;
 const html=await readFile('out'+path+'.html','utf8');
 const image=html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
 assert.ok(image&&image.startsWith(site.origin+path+'/og-image.png'),path+' unique OG image');
 const png=await readFile('out'+new URL(image).pathname);
 assert.equal(png.readUInt32BE(16),1200);
 assert.equal(png.readUInt32BE(20),630);
 assert.ok(html.includes('<link rel="canonical" href="'+site.origin+path+'"'));
 assert.ok(html.includes('<h1>')&&html.includes('application/ld+json'));
 assert.ok(sitemap.includes('<loc>'+site.origin+path+'</loc>'));
 hashes.add(png.toString('base64'));
}
assert.equal(hashes.size,site.guides.length+1);
console.log('Verified '+hashes.size+' static guide pages and unique social cards');
