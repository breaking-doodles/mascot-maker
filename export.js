// 把 compose.js 排好的圖畫成 PNG，回傳給 app.js 預覽、下載和分享。
import {compose,layout} from "./compose.js"

// 等字型載入再量字。這裡會改動畫布座標和縮放比例，所以文字放在最後畫。
async function drawText(ctx,s,size) {
  const {radius,y,width,height,bubble}=layout(s)
  const scale=size/(2*radius)
  const font='700 96px "GenSekiGothic TW", sans-serif'
  await document.fonts.load(font,s.text)
  ctx.font=font
  const m=ctx.measureText(s.text)
  const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
  const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
  // 先用 96 像素量字，再取最小的縮放比例。框內左右各留 9 單位，上下各留 5 單位。
  const factor=scale*Math.min(height*.65/96,(width-18)/Math.max(1,w),(height-10)/Math.max(1,h))
  ctx.translate(size/2,size/2+(bubble+height/2-y)*scale)
  ctx.scale(factor,factor)
  ctx.fillStyle="#414141"
  ctx.fillText(s.text,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
    (m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
}

// Safari 對 SVG 呼叫 decode() 可能失敗，改等 onload。
function loadImage(src) {
  return new Promise((resolve,reject)=>{
    const image=new Image()
    image.onload=()=>resolve(image)
    image.onerror=()=>reject(Error("圖案載入失敗"))
    image.src=src
  })
}

// 每次用新畫布，完成後回傳帶有下載檔名的 File。
export async function render(s) {
  const image=await loadImage("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(compose(s,true)))
  const canvas=document.createElement("canvas")
  const size=s.format?512:1024
  canvas.width=canvas.height=size
  const ctx=canvas.getContext("2d")
  ctx.drawImage(image,0,0,size,size)
  if(s.text.trim()) await drawText(ctx,s,canvas.width)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"))
  if(!blob) throw Error("無法產生圖片")
  return new File([blob],`breaking-doodles-${s.format?"sticker":"avatar"}.png`,{type:blob.type})
}
