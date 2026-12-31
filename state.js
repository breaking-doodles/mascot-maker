// 替 app.js 處理網址、對話和隨機選擇。選項範圍以 parts.js 為準。
import {choices} from "./parts.js"
// 網址只存值，欄位順序由這裡決定。調換順序會改變舊網址的意思。
export const defaults = {role:0,face:0,head:0,eyes:0,hand:0,text:"",bg:2,color:1,format:0}
export const segmenter = new Intl.Segmenter("zh-TW",{granularity:"grapheme"})
// 以看得見的一個字為單位切分，整組 emoji 一起保留或捨去。
export function shorten(value) {
  let out="", count=0
  for (const {segment} of segmenter.segment(value.replace(/[\ud800-\udfff]/gu,"�").replace(/[\x00-\x1f\ufffe\uffff]/g,""))) {
    // 一個字可能由很多符號組成，所以除了 8 字上限，也限制總長度為 512 個 UTF-16 單位。
    if (++count>8 || out.length+segment.length>512) break
    out+=segment
  }
  return out
}
export function encode(s) {
  return "#"+encodeURIComponent(JSON.stringify(Object.keys(defaults).map(k=>s[k])))
}
// 網址可由任何人改寫。只要有一欄不合規格，就整組回到預設值。
export function decode(hash) {
  try {
    const values=JSON.parse(decodeURIComponent(hash.slice(1)))
    const keys=Object.keys(defaults)
    if (hash.startsWith("#") && Array.isArray(values) && values.length===keys.length &&
      values.every((v,i)=>keys[i]==="text" ? typeof v==="string" && shorten(v)===v :
        Number.isInteger(v) && v>=0 && v<choices[keys[i]].length))
      return Object.fromEntries(keys.map((k,i)=>[k,values[i]]))
  } catch {}
  return {...defaults}
}
// 保留輸出格式，做貼圖時也保留原本的頭貼背景。測試可傳入固定的亂數函式。
export function randomize(s,random=Math.random) {
  const next={...s}
  for (const k of Object.keys(defaults)) {
    if (k==="format" || (s.format && k==="bg")) continue
    const i=Math.floor(random()*choices[k].length)
    next[k]=k==="text"?choices.text[i]:i
  }
  // 只換顏色時，沒戴配件就看不出差別。其他項目都相同時，讓表情往後跳一格。
  if (["role","face","head","eyes","hand","text","bg"].every(k=>next[k]===s[k]))
    next.face=(s.face+1)%choices.face.length
  return next
}
