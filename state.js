import {choices} from "./parts.js"
export const defaults = {role:0,face:0,head:0,eyes:0,hand:0,text:"",bg:2,color:1,format:0}
export const segmenter = new Intl.Segmenter("zh-TW",{granularity:"grapheme"})
export function shorten(value) {
  let out="", count=0
  for (const {segment} of segmenter.segment(value.replace(/[\ud800-\udfff]/gu,"�").replace(/[\x00-\x1f\ufffe\uffff]/g,""))) {
    if (++count>8 || out.length+segment.length>512) break
    out+=segment
  }
  return out
}
export function encode(s) {
  return "#"+encodeURIComponent(JSON.stringify(Object.keys(defaults).map(k=>s[k])))
}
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
export function randomize(s,random=Math.random) {
  const next={...s}
  for (const k of Object.keys(defaults)) {
    if (k==="format" || (s.format && k==="bg")) continue
    const i=Math.floor(random()*choices[k].length)
    next[k]=k==="text"?choices.text[i]:i
  }
  if (["role","face","head","eyes","hand","text","bg"].every(k=>next[k]===s[k]))
    next.face=(s.face+1)%choices.face.length
  return next
}
