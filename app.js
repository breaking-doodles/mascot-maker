import {choices,palette} from "./parts.js"
import {defaults,decode,encode,randomize,shorten} from "./state.js"
import {compose} from "./compose.js"
import {render} from "./export.js"

const $=id=>document.getElementById(id)
const inApp=/\bLine\/|FBA[NV]|Instagram/i.test(navigator.userAgent)
const tabs={role:"角色",face:"表情",head:"頭上",eyes:"眼睛",hand:"手邊",text:"對話",bg:"背景"}
const undo=[]
let state=decode(location.hash), tab="role", file, revision=0, timer, url
const message=text=>$("status").textContent=text
const pressed=(button,on)=>button.setAttribute("aria-pressed",on)
function button(parent,label,action) {
  const b=document.createElement("button")
  b.textContent=label
  b.onclick=action
  parent.append(b)
  return b
}
function change(next) {
  if(encode(next)===encode(state)) return
  undo.push(state)
  if(undo.length>100) undo.shift()
  update(next)
}
for(const [key,label] of Object.entries(tabs)) {
  button($("tabs"),label,()=>{
    tab=key
    $("options").replaceChildren()
    controls()
  }).value=key
}
for (const key of ["format","color"]) {
  choices[key].forEach((name,i)=>{
    const b=button($(key),name,()=>change({...state,[key]:i}))
    if(key==="color") {
      b.style.setProperty("--swatch",palette[i])
      b.setAttribute("aria-label",name)
      b.title=name
    }
  })
}
function controls() {
  for(const b of $("tabs").children) pressed(b,b.value===tab)
  for(const k of ["format","color"])
    Array.from($(k).children).forEach((b,i)=>pressed(b,state[k]===i))
  $("colors").hidden=!["head","eyes","hand"].includes(tab)
  $("dialogue").hidden=tab!=="text"
  $("options").classList.toggle("duo",tab==="role")
  $("options").hidden=tab==="bg" && !!state.format
  $("hint").textContent=state.format?"貼圖固定透明背景 · 512 × 512":"頭貼 · 1024 × 1024"
  if($("options").hidden) return
  choices[tab].forEach((label,i)=>{
    const value=tab==="text"?label:i
    let b=$("options").children[i]
    if(!b) {
      b=button($("options"),label||"不放",()=>change({...state,[tab]:value}))
      const img=new Image()
      img.alt=""
      b.prepend(img)
    }
    pressed(b,value===state[tab])
    const sample={...state,format:0,bg:0,text:"",[tab]:value}
    if(tab==="face") sample.eyes=0
    if(tab==="role") Object.assign(sample,defaults,{role:i,bg:0})
    b.firstChild.src="data:image/svg+xml,"+encodeURIComponent(compose(sample))
  })
}
function update(next) {
  state=next
  history.replaceState(null,"",encode(state))
  $("undo").disabled=!undo.length
  if($("words").value!==state.text) $("words").value=state.text
  controls()
  const id=++revision
  clearTimeout(timer)
  file=null
  $("save").disabled=$("share").disabled=true
  message(inApp?"長按圖片儲存":"")
  timer=setTimeout(async()=>{
    try {
      const result=await render(next)
      if(id!==revision) return
      file=result
      if(url) URL.revokeObjectURL(url)
      url=URL.createObjectURL(file)
      $("preview").src=url
      $("preview").alt=[choices.role[next.role],choices.face[next.face],next.text].join(" ")
      $("save").disabled=$("share").disabled=false
    } catch {
      if(id===revision) message("圖片製作失敗，請重新整理。")
    }
  },40)
}
$("random").onclick=()=>change(randomize(state))
$("reset").onclick=()=>change({...defaults})
$("undo").onclick=()=>update(undo.pop())
function input() {
  const value=shorten($("words").value)
  if($("words").value!==value) $("words").value=value
  change({...state,text:value})
}
$("words").oninput=e=>{if(!e.isComposing) input()}
$("words").oncompositionend=input
$("save").onclick=()=>{
  if(inApp) return message("請長按上方圖片儲存，或用 Safari、Chrome 開啟。")
  const a=document.createElement("a")
  a.href=url
  a.download=file.name
  a.click()
  message("若沒有下載，請長按圖片儲存。")
}
$("share").onclick=async()=>{
  const files=[file]
  try {
    if(!navigator.share || !navigator.canShare?.({files}))
      return message(inApp?"請長按圖片儲存，再分享。":"請先存圖片，再到其他 App 分享。")
    await navigator.share({files})
  } catch(error) {
    if(error.name!=="AbortError") message("分享失敗，請先存圖片。")
  }
}
window.onhashchange=()=>change(decode(location.hash))
update(state)
