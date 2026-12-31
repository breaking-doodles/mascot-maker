// 把 parts.js 的角色和配件排成 SVG，供 app.js 畫縮圖、export.js 製作成品。
import {segmenter} from "./state.js"
import {anchors,handPosition,isSnack,parts,palette,at} from "./parts.js"

// 用原稿座標算出構圖中心、半徑和對話框位置。匯出時也靠這組數字對齊文字。
export function layout(s) {
  const p=anchors[s.role]
  const [left,top,right,bottom]=p.bounds
  // 每個外框依序記左、上、右、下。配件伸出多少，按 parts.js 的選項編號查表。
  const boxes=[p.bounds]
  if(s.head) {
    const [x,y]=p.head
    boxes.push([x-34,y-[0,58,43,42,44,52][s.head],x+44,y+8])
  }
  if(isSnack(s)) {
    const [x,y]=handPosition(s)
    boxes.push([x-8,y-62,x+55,y+16])
  } else if(s.hand) {
    const [x,y]=handPosition(s)
    boxes.push([x-[0,13,6,15,22][s.hand],y-[0,55,60,77,49][s.hand],x+[0,31,37,31,34][s.hand],y+[0,18,11,12,10][s.hand]])
  }
  if(s.eyes) boxes.push([p.eyes[0][0]-25,34,p.eyes[1][0]+25,101])
  const x=(left+Math.max(...boxes.map(b=>b[2])))/2
  const above=Math.min(...boxes.map(b=>b[1]))
  const width=s.role?194:150
  const height=s.role?47:38
  // 從最高點往上留 12 單位，對話框下方的尖角占其中 10 單位。
  const bubble=above-height-12
  if(s.text.trim()) boxes.push([x-width/2-2,bubble-2,x+width/2+2,above])
  const y=(Math.min(...boxes.map(b=>b[1]))+bottom)/2
  const radius=Math.max(...boxes.map(([l,t,r,b])=>{
    const dx=Math.max(x-l,r-x),dy=Math.max(y-t,b-y)
    // 方形貼圖取較長的方向，再留白邊空間。圓形頭貼要量到外框最遠的角。
    return s.format?Math.max(dx,dy)+12:Math.hypot(dx,dy)+2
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
// 對話可能來自別人分享的網址。先清掉控制字元，再跳脫特殊符號，避免被當成 SVG 標籤。
const escapeText = str => str.replace(/[\x00-\x1f\ufffe\uffff]/g,"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;")

// 匯出時設為 omitText，保留對話框，讓畫布另用網頁字型補字。
export function compose(s,omitText=false) {
  const {x,y,radius,width,height,bubble}=layout(s)
  const size=s.format?512:1024
  const w=width/2,h=height
  const outline=`d="M${12-w} 0H${w-12}q12 0 12 12V${h-12}q0 12-12 12H18l-16 10 2-10H${12-w}q-12 0-12-12V12q0-12 12-12Z" stroke-linejoin="round" fill="white"`
  const speech=s.text.trim()?at([x,bubble],`${s.format?`<path ${outline} stroke="white" stroke-width="22"/>`:""}
    <path ${outline} stroke="#414141" stroke-width="4"/>
    ${omitText?"":`<text x="0" y="${h*.69}" text-anchor="middle" font-size="${Math.min(h*.62,(width-18)/Array.from(segmenter.segment(s.text)).length)}" font-weight="700" fill="#414141">${escapeText(s.text)}</text>`}`):""
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    ${s.format?"":background(s.bg)}
    <g transform="translate(${size/2} ${size/2}) scale(${size/(radius*2)}) translate(${-x} ${-y})">
      ${parts(s)}${speech}
    </g></svg>`
}
