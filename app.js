// 串起 index.html 的操作、state.js 的選項和 export.js 的成品。縮圖由 compose.js 產生。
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
let typing=false, sharing=false
// 連續打字只記下輸入前的狀態。離開輸入框或改選其他項目後，再另記一步。
function change(next,fromInput=false) {
  if(!fromInput) typing=false
  if(encode(next)===encode(state)) return
  if(!typing) undo.push(state)
  typing=fromInput
  if(undo.length>100) undo.shift()
  update(next)
}
for(const [key,label] of Object.entries(tabs)) {
  button($("tabs"),label,()=>{
    if(tab===key) return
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
// 依目前分頁更新按鈕和縮圖。同一分頁沿用原按鈕，切換分頁才清空。
function controls() {
  for(const b of $("tabs").children) pressed(b,b.value===tab)
  for(const k of ["format","color"])
    Array.from($(k).children).forEach((b,i)=>pressed(b,state[k]===i))
  $("colors").hidden=!["head","eyes","hand"].includes(tab)
  $("dialogue").hidden=tab!=="text"
  $("options").classList.toggle("duo",tab==="role")
  $("options").hidden=tab==="bg" && !!state.format
  $("bgNote").hidden=!$("options").hidden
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
    // 縮圖最後才套用候選值，這樣背景和對話也能各自試排。表情預覽先拿掉眼鏡。
    const sample={...state,format:0,bg:0,text:"",[tab]:value}
    if(tab==="face") sample.eyes=0
    if(tab==="role") Object.assign(sample,defaults,{role:i,bg:0})
    const src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(compose(sample))
    if(b.firstChild.getAttribute("src")!==src) b.firstChild.src=src
  })
}
function dataURL(blob) {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=()=>reject(reader.error)
    reader.readAsDataURL(blob)
  })
}
// 同步網址和畫面，等新圖做好才開放存圖與分享。
function update(next) {
  state=next
  history.replaceState(null,"",encode(state))
  $("undo").disabled=!undo.length
  if($("words").value!==state.text) $("words").value=state.text
  controls()
  // 取消計時器只能擋下還沒開始的工作。已經在畫的舊圖靠版號辨認，完成後就略過。
  const id=++revision
  clearTimeout(timer)
  file=null
  $("save").disabled=$("share").disabled=true
  message(inApp?"長按圖片儲存":"")
  timer=setTimeout(async()=>{
    try {
      const result=await render(next)
      const preview=inApp?await dataURL(result):null
      if(id!==revision) return
      file=result
      // 把舊網址當參數傳進去，一分鐘後只釋放這一張圖。
      if(url?.startsWith("blob:")) setTimeout(old=>URL.revokeObjectURL(old),60000,url)
      url=preview??URL.createObjectURL(file)
      $("preview").src=url
      $("preview").alt=[choices.role[next.role],choices.face[next.face],next.text].join(" ")
      $("save").disabled=false
      $("share").disabled=sharing
    } catch {
      if(id===revision) message("圖片製作失敗，請重新整理。")
    }
  },40)
}
$("random").onclick=()=>change(randomize(state))
$("reset").onclick=()=>change({...defaults})
$("undo").onclick=()=>{typing=false; update(undo.pop())}
$("words").onblur=()=>{typing=false}
function input() {
  const value=shorten($("words").value)
  if($("words").value!==value) $("words").value=value
  change({...state,text:value},true)
}
// 注音等輸入法還在選字時，先不要截字或改寫輸入框。
$("words").oninput=e=>{if(!e.isComposing) input()}
$("words").oncompositionend=input
$("save").onclick=()=>{
  if(inApp) return message("請長按上方圖片儲存，或用 Safari、Chrome 開啟。")
  const a=document.createElement("a")
  a.href=url
  a.download=file.name
  document.body.append(a)
  a.click()
  a.remove()
  message("若沒有下載，請長按圖片儲存。")
}
$("share").onclick=async()=>{
  if(sharing || !file) return
  sharing=$("share").disabled=true
  const files=[file]
  try {
    if(!navigator.share || !navigator.canShare?.({files}))
      return message(inApp?"請長按圖片儲存，再分享。":"請先存圖片，再到其他 App 分享。")
    await navigator.share({files})
  } catch(error) {
    // 使用者關掉分享選單也可能收到 AbortError，不用顯示失敗訊息。
    if(error.name!=="AbortError") message(inApp?"分享失敗，請長按上方圖片儲存。":"分享失敗，請先存圖片。")
  } finally {
    sharing=false
    $("share").disabled=!file
  }
}
window.onhashchange=()=>change(decode(location.hash))
update(state)
