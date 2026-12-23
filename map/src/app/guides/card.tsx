import { ImageResponse } from 'next/og';
import { discovery } from '@/lib/discovery';

// Build-time, topic-specific PNG. The grid is decorative; not a live map.
export function card(title: string, description: string) {
 return new ImageResponse(
  <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',background:'#081727',color:'#f3f7fb',padding:64,position:'relative'}}>
   <div style={{display:'flex',fontSize:30,color:discovery.accent,fontWeight:700}}>{discovery.name.toUpperCase()}</div>
   <div style={{display:'flex',maxWidth:780,fontSize:59,lineHeight:1.13,marginTop:62,fontWeight:700}}>{title}</div>
   <div style={{display:'flex',maxWidth:785,fontSize:28,lineHeight:1.35,color:'#c4d5e5',marginTop:35}}>{description}</div>
   <svg width="270" height="350" viewBox="0 0 270 350" style={{position:'absolute',right:34,top:150}}><g stroke={discovery.accent} fill="none" strokeWidth="3" opacity="0.65"><circle cx="135" cy="175" r="125"/><ellipse cx="135" cy="175" rx="60" ry="125"/><ellipse cx="135" cy="175" rx="125" ry="64"/><path d="M10 175h250M135 50v250"/><circle cx="190" cy="112" r="9" fill={discovery.accent}/><circle cx="82" cy="220" r="7" fill={discovery.accent}/></g></svg>
   <div style={{display:'flex',position:'absolute',bottom:50,left:64,fontSize:25,color:'#a8bfd2'}}>{new URL(discovery.origin).host}</div>
  </div>,{width:1200,height:630});
}
