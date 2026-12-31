import {anchors,parts,palette,at} from "./parts.js"

export function layout(s) {
  const p=anchors[s.role]
  const [left,top,right,bottom]=p.bounds
  const boxes=[p.bounds]
  if(s.head) {
    const [x,y]=p.head
    boxes.push([x-34,y-[0,58,43,42,44,52][s.head],x+44,y+8])
  }
  if(s.hand) {
    const [x,y]=p.hand
    boxes.push([x-22,y-[0,56,61,78,49][s.hand],x+[0,29,38,32,35][s.hand],y+17])
  }
  if(s.eyes) boxes.push([p.eyes[0][0]-25,34,p.eyes[1][0]+25,101])
  const x=(left+Math.max(...boxes.map(b=>b[2])))/2
  const above=Math.min(...boxes.map(b=>b[1]))
  const width=s.role?194:150
  const height=s.role?47:38
  const bubble=above-height-12
  if(s.text) boxes.push([x-width/2-2,bubble-2,x+width/2+2,above])
  const y=(Math.min(...boxes.map(b=>b[1]))+bottom)/2
  const radius=Math.max(...boxes.map(([l,t,r,b])=>{
    const dx=Math.max(x-l,r-x),dy=Math.max(y-t,b-y)
    return s.format?Math.max(dx,dy)+9:Math.hypot(dx,dy)+2
  }))
  return {x,y,radius,width,height,bubble}
}

function background(i) {
  if (!i) return ""
  if (i!==2) return `<rect width="100%" height="100%" fill="${palette[[0,3,0,1,0][i]]}"/>`
  return `<defs><linearGradient id="sky" x2="0" y2="1">
    <stop stop-color="#8ad8d8"/><stop offset="1" stop-color="white"/></linearGradient>
    <pattern id="stars" width="48" height="48" patternUnits="userSpaceOnUse">
    <path fill="white" d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0M36 29Q36 36 43 36Q36 36 36 43Q36 36 29 36Q36 36 36 29"/></pattern></defs>
    <rect width="100%" height="100%" fill="url(#sky)"/><rect width="100%" height="100%" fill="url(#stars)"/>`
}
const escapeText = str => str.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;")

export function compose(s,omitText=false) {
  const {x,y,radius,width,height,bubble}=layout(s)
  const size=s.format?512:1024
  const w=width/2,h=height
  const speech=s.text?at([x,bubble],`<path stroke="#414141" stroke-width="4" fill="white" stroke-linejoin="round"
    d="M${12-w} 0H${w-12}q12 0 12 12V${h-12}q0 12-12 12H18l-16 10 2-10H${12-w}q-12 0-12-12V12q0-12 12-12Z"/>
    ${omitText?"":`<text x="0" y="${h*.69}" text-anchor="middle" font-size="${Math.min(h*.62,(width-18)/Array.from(s.text).length)}" font-weight="700" fill="#414141">${escapeText(s.text)}</text>`}`):""
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    ${s.format?`<defs><filter id="edge" x="-25%" y="-25%" width="150%" height="150%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="rim"/>
      <feFlood flood-color="white"/><feComposite in2="rim" operator="in" />
      <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`:background(s.bg)}
    <g transform="translate(${size/2} ${size/2}) scale(${size/(radius*2)}) translate(${-x} ${-y})">
      <g ${s.format?'filter="url(#edge)"':""}>${parts(s)}${speech}</g>
    </g></svg>`
}
