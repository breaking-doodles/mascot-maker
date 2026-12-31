// 暫時在本機頁面加入量測程式，瀏覽器結束後關閉伺服器。
// 用 Chrome 操作 index.html，檢查 app.js 的互動和 export.js 輸出的圖片。
import {createServer} from "node:http"
import {readFile} from "node:fs/promises"
import {execFile} from "node:child_process"
import {promisify} from "node:util"
import {extname,resolve,sep} from "node:path"
import {fileURLToPath} from "node:url"
import assert from "node:assert/strict"

// 伺服器只把這個函式轉成文字送進瀏覽器，所以頁面用的模組要在函式裡載入。
async function check() {
  const $=id=>document.getElementById(id)
  const report=[]
  const ensure=(condition,name)=>{if(!condition) throw Error(name)}
  try {
    const {render}=await import("./export.js")
    const {defaults,decode}=await import("./state.js")
    await document.fonts.ready
    const click=(id,n)=>$(id).children[n].click()
    for(let i=0;i<7;i++) {
      click("tabs",i)
      ensure(document.documentElement.scrollWidth<=innerWidth,"溢出 "+i)
      for(const b of document.querySelectorAll("button")) {
        if(b.offsetWidth) ensure(b.offsetWidth>=44&&b.offsetHeight>=44,b.textContent)
      }
      click("options",1)
    }
    ensure(decode(location.hash).text==="亂入!","對話")
    $("undo").click()
    ensure(decode(location.hash).bg===2,"復原")
    $("reset").click()
    ensure(decode(location.hash).role===0,"重來")
    click("tabs",5)
    // 輸入自訂對話時，現成短句的縮圖不該改變。用觀察器記下圖片來源是否被改寫。
    const observer=new MutationObserver(()=>{})
    observer.observe($("options"),{subtree:true,attributes:true,attributeFilter:["src"]})
    for(const value of ["畫","畫一","畫一筆"]) {
      $("words").value=value
      $("words").dispatchEvent(new Event("input"))
    }
    ensure(!observer.takeRecords().length,"重寫縮圖")
    observer.disconnect()
    ensure(decode(location.hash).text==="畫一筆","打字")
    $("undo").click()
    ensure(decode(location.hash).text==="","連續打字只復原一次")
    click("tabs",6)
    click("format",1)
    ensure($("options").hidden && !$("bgNote").hidden,"透明")
    for(const role of [0,1]) for(const format of [0,1]) for(const head of [0,1,3,5]) {
      const s={...defaults,role,format,head,bg:0,eyes:head?3:0,hand:head?3:0,text:head?"亂入👩‍🎨12345":""}
      const file=await render(s)
      ensure(file.name==="breaking-doodles-"+(format?"sticker":"avatar")+".png" && file.type==="image/png","檔名")
      const img=await createImageBitmap(file)
      const n=format?512:1024
      ensure(img.width===n&&img.height===n,"尺寸")
      const c=document.createElement("canvas")
      c.width=c.height=n
      const ctx=c.getContext("2d")
      ctx.drawImage(img,0,0)
      const pixels=ctx.getImageData(0,0,n,n).data
      let extent=0
      // 每個像素占四格，第四格是透明度。只量透明度數值大於 10 的像素。
      for(let i=3;i<pixels.length;i+=4) if(pixels[i]>10) {
        const x=Math.abs((i>>2)%n-n/2),y=Math.abs(Math.floor((i>>2)/n)-n/2)
        // 頭貼量到圓心的距離，貼圖取水平和垂直距離中較大的值，對應方形裁切。
        extent=Math.max(extent,format?Math.max(x,y):Math.sqrt(x*x+y*y))
      }
      ensure(extent<n/2-1 && extent>n*(format?.42:.22),"裁切 "+[role,format,head,extent])
      report.push(Math.round(extent))
    }
    await $("preview").decode()
    ensure(!$("save").disabled && $("preview").naturalWidth===512,"預覽 "+$("status").textContent)
    let shared
    // 模擬使用者取消分享，檢查傳入的檔案和提示，不開啟系統選單。
    Object.defineProperties(navigator,{
      canShare:{value:()=>true},
      share:{value:async ({files})=>{
        shared=files[0]
        throw new DOMException("取消","AbortError")
      }}
    })
    await $("share").onclick()
    ensure(shared?.name==="breaking-doodles-sticker.png" && !$("status").textContent,"取消分享")
    new Image().src="/report?PASS "+innerWidth+" "+report.join(",")
  } catch(e) {
    new Image().src="/report?FAIL "+encodeURIComponent(e.stack)
  }
}
const root=fileURLToPath(new URL("../",import.meta.url))
let reports=0
const pending=[]
const server=createServer(async(req,res)=>{
  try {
    // 先讓隱藏圖片等著，收到三種寬度的報告後才一起結束載入。
    if(req.url==="/wait") {pending.push(res);return}
    if(req.url.startsWith("/report?")) {
      const result=decodeURIComponent(req.url.slice(8))
      console.log(result)
      if(!result.startsWith("PASS")) process.exitCode=1
      if(++reports===3) for(const waiting of pending) waiting.end()
      return res.end()
    }
    if(req.url.startsWith("/?")) {
      const width=Number(req.url.slice(2))
      return res.writeHead(200,{"Content-Type":"text/html"}).end('<iframe width="'+width+'" height="820" src="/"></iframe>')
    }
    const name=req.url.slice(1)||"index.html"
    const path=resolve(root,name)
    if(!path.startsWith(resolve(root)+sep)) throw Error()
    // 量測腳本和修改過的首頁只在回應裡組合，不寫回專案。
    const data=name==="measure.js"?"("+check.toString()+")()":await readFile(path)
    res.setHeader("Content-Type",({".js":"text/javascript",".html":"text/html; charset=utf-8",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2"})[extname(name)]||"application/octet-stream")
    res.end(name==="index.html"?data.toString().replace("</body>",'<img hidden src="/wait"><script type="module" src="measure.js"></script></body>'):data)
  } catch {res.writeHead(404).end()}
})
await new Promise(done=>server.listen(0,"127.0.0.1",done))
try {
  await Promise.all([320,390,1280].map(async width=>{
    await promisify(execFile)(process.env.CHROME||"C:/Program Files/Google/Chrome/Application/chrome.exe",
      ["--headless","--disable-background-networking","--no-first-run","--disable-gpu","--hide-scrollbars","--window-size="+width+",820","--dump-dom","http://127.0.0.1:"+server.address().port+"/?"+width],
      {windowsHide:true,timeout:44000,maxBuffer:4000000})
  }))
  assert.equal(reports,3)
} finally { server.close(); server.closeAllConnections() }

