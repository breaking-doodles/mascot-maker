// 檢查 compose.js 組出的 SVG、parts.js 的原稿和 state.js 的選項處理。
import {test} from "node:test"
import assert from "node:assert/strict"
import {spawnSync} from "node:child_process"
import {readFileSync} from "node:fs"
import {compose,layout} from "../compose.js"
import {choices,anchors,palette} from "../parts.js"
import {defaults,encode,decode,shorten,randomize} from "../state.js"

test("逐一解析兩種格式、角色、表情與三類配件的所有組合",()=>{
  const list=[]
  for(const format of choices.format.keys())
  for(const role of choices.role.keys())
  for(const face of choices.face.keys())
  for(const head of choices.head.keys())
  for(const eyes of choices.eyes.keys())
  for(const hand of choices.hand.keys()) {
    const svg=compose({...defaults,format,role,face,head,eyes,hand,color:face===0?2:list.length%5,bg:head%5,text:"<&熊🎨"})
    assert.doesNotMatch(svg,/NaN|undefined|Infinity/)
    list.push(svg)
  }
  // 兩種格式 × 兩隻角色 × 八種表情 × 六種頭飾 × 四種眼鏡 × 五種手邊選項。
  assert.equal(list.length,3840)
  // 用同一個根元素包住整批 SVG，交給 Python 一次解析。檢查路徑時也要沿用上層的填色和線色。
  const result=spawnSync("python",["-c",`import sys, xml.etree.ElementTree as ET
root=ET.fromstring(sys.stdin.buffer.read())
assert len(root)==3840
for svg in root:
    assert svg.tag=="{http://www.w3.org/2000/svg}svg"
    def check(node,fill=None,stroke=None):
        fill=node.get("fill",fill)
        stroke=node.get("stroke",stroke)
        d=node.get("d","")
        if d and not d.lower().endswith("z") and node.get("fill")!="white":
            assert fill=="none",d
        if svg.get("width")=="1024" and d in ("M0 8V-54","M0 9C-12-8 18-13 8-31","M0 0Q7-11 0-17","M0-5Q-19-27 7-38","M23-30V-46 M15-38H31"):
            assert stroke=="#414141",d
        for child in node: check(child,fill,stroke)
    check(svg)
    assert svg.find(".//{*}text").text=="<&熊\\U0001f3a8"`],{input:"<all>"+list.join("")+"</all>",timeout:25000})
  assert.equal(result.status,0,result.error?.message||result.stderr?.toString())
})
test("兩隻角色的身體和原本五官保留原始路徑",()=>{
  for(const role of [0,1]) {
    const raw=readFileSync(new URL("../assets/mascots/"+choices.role[role].toLowerCase()+"-sticker.svg",import.meta.url),"utf8")
    const svg=compose({...defaults,role})
    for(const [tag] of raw.matchAll(/<(?:circle|path) [^>]+>/g)) assert.ok(svg.includes(tag))
  }
})
test("對話只會是純文字，組合字不拆開",()=>{
  assert.match(compose({...defaults,text:"<>&'\""}),/&lt;&gt;&amp;&apos;&quot;/)
  assert.equal(shorten("1234567👨‍👩‍👧‍👦9"),"1234567👨‍👩‍👧‍👦")
  assert.equal(shorten("1234567🇹🇼9"),"1234567🇹🇼")
  assert.equal(shorten("1234567é9"),"1234567é")
})
test("網址可往返，損壞或選項越界就整組重設",()=>{
  const s={...defaults,role:1,text:"<&👩🏽‍🎨#"}
  assert.deepEqual(decode(encode(s)),s)
  for(const bad of ["","#%","#null","#{}","#[]",...[
    {face:8},{head:-1},{color:1.2},{hand:"1"},{text:null},{text:"123456789"},{format:2}
  ].map(v=>encode({...s,...v}))]) assert.deepEqual(decode(bad),defaults)
})
test("隨機一定改變，保留格式，貼圖不換背景",()=>{
  for(const format of [0,1]) {
    let s={...defaults,format,bg:0,color:0}
    for(let i=0;i<1000;i++) {
      // 前兩輪固定抽第 0 項。起始選項也都是第 0 項，所以第一輪就能測到重複時的處理。
      const next=randomize(s,i<2?()=>0:Math.random)
      assert.notDeepEqual(next,s)
      assert.equal(next.format,format)
      if(format) assert.equal(next.bg,0)
      assert.deepEqual(decode(encode(next)),next)
      s=next
    }
  }
})

test("空白對話不占位置，組合表情算一字",()=>{
  for(const format of [0,1]) {
    const s={...defaults,format}
    assert.equal(compose({...s,text:" 　"}),compose(s))
  }
  const size=text=>compose({...defaults,text}).match(/font-size="([^"]+)"/)[1]
  assert.equal(size("👨‍👩‍👧‍👦"),size("嗨"))
})

test("乖乖彩蛋：路徑與原檔一致、取代手邊且顏色固定",()=>{
  const raw=readFileSync(new URL("../assets/mascots/snack-bag.svg",import.meta.url),"utf8")
  const tags=[...raw.matchAll(/<(?:circle|path) [\s\S]+?\/>/g)].map(m=>m[0])
  assert.ok(tags.length>=7)
  // 不可放進選項清單，也不改動原本網址格式。
  assert.ok(!Object.values(choices).flat().some(v=>v.includes("乖")||v.includes("零食")))
  const saved={...defaults,hand:3,text:"乖乖"}
  assert.deepEqual(decode(encode(saved)),saved)

  // 前後空白一樣觸發，但不是剛好「乖乖」就不觸發。
  const base=compose({...defaults,hand:0,text:"乖乖"})
  for(const tag of tags) assert.ok(base.includes(tag),tag)
  for(const hand of choices.hand.keys()) {
    assert.equal(compose({...defaults,hand,text:"乖乖"}),base)
    assert.deepEqual(layout({...defaults,hand,text:"乖乖"}),layout({...defaults,hand:0,text:"乖乖"}))
  }
  assert.ok(compose({...defaults,text:" 　乖乖\t"}).includes("#45c64b"))
  for(const text of ["","乖","要乖","乖乖!","乖 乖","亂入!"]) {
    assert.ok(!compose({...defaults,hand:2,text}).includes("#45c64b"),text)
  }
  // 改掉文字後恢復原本手邊配件。
  assert.notEqual(compose({...defaults,hand:2,text:"乖乖!"}),compose({...defaults,hand:0,text:"乖乖!"}))

  // 顏色不受配件顏色影響，且零食包不在配件填色群組裡。
  const snackSlice=svg=>svg.slice(svg.indexOf("scale(0.375)"))
  for(const color of choices.color.keys()) {
    const svg=compose({...defaults,head:0,eyes:0,color,text:"乖乖"})
    assert.equal(snackSlice(svg),snackSlice(base))
    assert.ok(svg.includes(`fill="${palette[color]}"><g transform="translate(55 46) rotate(21)"></g></g><g transform="translate(168 100)`))
  }

  // 網頁畫面上不提示觸發方式。
  for(const file of ["../index.html","../app.js"]) {
    assert.ok(!readFileSync(new URL(file,import.meta.url),"utf8").includes("乖乖"),file)
  }
})

test("乖乖彩蛋：兩隻角色與兩種格式皆為合法 SVG、白邊完整且不裁切",()=>{
  const list=[]
  for(const role of choices.role.keys())
  for(const format of choices.format.keys()) {
    const plain=layout({...defaults,role,format,hand:0,text:"嗨嗨"})
    const withBag=layout({...defaults,role,format,hand:0,text:"乖乖"})
    // 外框須納入右側零食包，中心點與半徑都要跟著調整。
    assert.ok(withBag.x>plain.x && withBag.radius>plain.radius)
    // 檢查零食包（含貼圖白邊）完全落在畫布與圓形頭貼範圍內，且不擋到右眼。
    const [hx,hy]=anchors[role].hand
    const rightEye=anchors[role].eyes[1][0]
    assert.ok(hx-8>rightEye)
    const size=format?512:1024, scale=size/(withBag.radius*2), pad=format?9:2
    for(const [px,py] of [[hx-6-pad,hy-60-pad],[hx+53+pad,hy-60-pad],[hx-6-pad,hy+14+pad],[hx+53+pad,hy+14+pad]]) {
      const dx=Math.abs(px-withBag.x)*scale, dy=Math.abs(py-withBag.y)*scale
      assert.ok((format?Math.max(dx,dy):Math.hypot(dx,dy))<size/2-1)
    }
    const svg=compose({...defaults,role,format,head:1,eyes:3,hand:3,text:"乖乖"})
    assert.doesNotMatch(svg,/NaN|undefined|Infinity/)
    assert.equal(svg.includes('stroke-width="48"'),Boolean(format))
    list.push(svg)
  }
  const result=spawnSync("python",["-c",`import sys, xml.etree.ElementTree as ET
root=ET.fromstring(sys.stdin.buffer.read())
assert len(root)==4
for svg in root:
    assert svg.tag=="{http://www.w3.org/2000/svg}svg"
    def check(node,fill=None):
        fill=node.get("fill",fill)
        d=node.get("d","")
        if d and not d.lower().endswith("z") and node.get("fill")!="white":
            assert fill=="none",d
        for child in node: check(child,fill)
    check(svg)
    assert svg.find(".//{*}text").text=="乖乖"`],{input:"<all>"+list.join("")+"</all>",timeout:15000})
  assert.equal(result.status,0,result.error?.message||result.stderr?.toString())
})
