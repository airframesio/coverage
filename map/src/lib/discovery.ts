import type { Metadata } from 'next';
import data from './discovery.json';
export const discovery = data;
export type Guide = typeof data.guides[number];
export const guidePath = (slug: string) => '/guides/' + slug;
export const numGuides = data.guides.length;
export function meta(path: string, title: string, description: string): Metadata {
 const url = data.origin + path;
 const image = {url: url + (path === '/about' ? '/../guides/og-image.png' : '/og-image.png'), width:1200, height:630,alt:title};
 if (path === '/about') image.url = data.origin+'/guides/og-image.png';
 return {title, description, alternates:{canonical:url}, robots:{index:true,follow:true},
   openGraph:{type:'website',siteName:data.name,title,description,url,images:[image]},
   twitter:{card:'summary_large_image',title,description,images:[image]}};
}
export function schema(path: string, title: string, description: string, article=false) {
 const url=data.origin+path;
 const org='https://airframes.io/#organization';
 return {'@context':'https://schema.org','@graph':[
 {'@type':'Organization','@id':org,name:'Airframes',url:'https://airframes.io/'},
 {'@type':'WebSite','@id':data.origin+'/#website',name:data.name,url:data.origin+'/',publisher:{'@id':org}},
 {'@type':'WebApplication','@id':data.origin+'/#app',name:data.name,url:data.origin+'/',description:data.intro,applicationCategory:'ReferenceApplication',operatingSystem:'Web browser'},
 {'@type':article?'TechArticle':'WebPage','@id':url+'#page',name:title,headline:title,description,url,isPartOf:{'@id':data.origin+'/#website'},about:{'@id':data.origin+'/#app'},publisher:{'@id':org}},
 ...(article?[{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:data.name,item:data.origin+'/'},{'@type':'ListItem',position:2,name:'Guides',item:data.origin+'/guides'},{'@type':'ListItem',position:3,name:title,item:url}]}]:[])
 ]};
}
