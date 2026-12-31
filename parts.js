// 提供 app.js 的選項清單，也把角色和配件畫成 SVG 片段交給 compose.js。
// 除了對話以外，state.js 都用陣列索引存選項。改順序會讓舊網址選到別的圖。
export const choices = {
  role: ["Bezier", "Clipdrop"],
  face: ["原本","開心","驚訝","生氣","想睡","眨眼","愛心眼","暈頭轉向"],
  head: ["不戴","派對帽","毛帽","皇冠","花","天線"],
  eyes: ["不戴","圓眼鏡","墨鏡","星星眼鏡"],
  hand: ["不拿","畫筆","旗子","氣球","星芒"],
  text: ["","亂入!","畫一筆","嗨","借過"],
  bg: ["透明","霧白","青白網點","粉紅","青"],
  color: ["青","粉紅","炭灰","霧白","墨青"],
  format: ["頭貼","貼圖"]
}
export const palette = ["#40c2c2","#e35097","#414141","#f6f8f7","#006f73"]
// 定位點沿用角色原稿的座標。頭部第三個數字是旋轉角度，bounds 依序是左、上、右、下。
export const anchors = [
  {eyes:[[55,75],[135,63]], mouth:[97,73], head:[55,46,21], hand:[168,100], ink:"#414141", bounds:[7,0,172,143]},
  {eyes:[[88,61.5],[175.8,59.5]], mouth:[132,69], head:[133,14,0], hand:[257,78], ink:"#fff", bounds:[2,1,275,121]}
]

const path = d => `<path d="${d}"/>`
const line = d => `<path fill="none" d="${d}"/>`
const dot = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
// 把圖案的原點對準定位點，圖案繞自己的原點旋轉。
export const at = ([x,y,a=0],art) => `<g transform="translate(${x} ${y}) rotate(${a})">${art}</g>`

// 帽子和手邊配件都以定位點為原點。第 0 項留空，對應不戴或不拿。
const hats = ["",
  path("M-23 1 0-46 23 1Q0 8-23 1Z")+line("M-15-13 9-27 M-21-4 14-20")+dot(0,-46,6),
  dot(0,-32,7)+path("M-23-5C-22-40 22-40 23-5Z")+line("M-9-5Q-10-21 0-26Q10-21 9-5")+ '<rect x="-26" y="-9" width="52" height="13" rx="5"/>',
  path("M-22 2-29-26-10-15 0-34 11-15 29-26 22 2Z")+line("M-21-5H21")+dot(0,-32,3),
  line("M0 0Q7-11 0-17")+at([0,-17],Array.from({length:5},(_,i)=>at([0,0,i*72],dot(0,-11,9))).join("")+'<circle r="7" fill="white"/>'),
  path("M-15 2Q0-13 15 2Z")+line("M0-5Q-19-27 7-38")+dot(7,-38,9)
]
const hands = ["",
  path("M-5 8Q-8 15-10 9L6-29 15-25Z M6-29Q1-39 22-52Q28-26 15-25Z")+line("M4-22 12-18"),
  line("M0 8V-54")+path("M0-51Q13-60 34-43L0-26Z")+dot(0,-54,3),
  '<path fill="none" d="M0 9C-12-8 18-13 8-31"/>'+path("M8-36 3-28H14Z")+dot(8,-54,20)+'<path stroke="white" fill="none" d="M-5-54Q-5-62 2-65"/>',
  path("M0 7Q2-14-19-16Q2-18 0-42Q4-18 21-16Q4-14 0 7Z")+line("M23-30V-46 M15-38H31")
]
// 這裡只畫替換用的五官。選「原本」時，parts 直接取用原稿。
function face(n,p) {
  const eye = ["","M-8 1Q0-12 8 1","M0-5V4","M-8-7 6-1 M0 0V4","M-8 0Q0 6 8 0","M-7-5 6 0-7 5","","M10 4C15-13-13-15-9 2S12 7 4 0Q0-5-2 1"]
  const lips = ["","M-8-1Q0 9 8-1","","M-6 3Q0-4 6 3","M-4 1H4","M-6 0Q0 6 6-1","M-7 0Q0 7 7 0","M-7 1L-3-2 2 2 7-1"]
  return `<g stroke="${p.ink}" stroke-width="${n===7?3:4}" fill="none">`+
    p.eyes.map((pos,i)=>at(pos,n===6 ? '<path fill="#e35097" stroke="white" stroke-width="2" d="M0 10C-24-4-7-16 0-7C8-16 23-4 0 10Z"/>' :
      n===5 && i ? dot(0,0,2) : line(n===3 && i?"M8-7-6-1 M0 0V4":eye[n]))).join("")+
    at(p.mouth,n===2?dot(0,1,4):line(lips[n]))+"</g>"
}
// 兩眼可能不等高，鏡橋兩端要分別對準鏡框。rim 模式只畫貼圖底層的白邊。
function glasses(n,[left,right],color,rim=false) {
  const lens = ["",dot(0,0,17),path("M-18-10H18Q18 16 0 14Q-18 15-18-10Z"),
    path("M0-21 6-7 21-6 10 4 13 19 0 11-13 19-10 4-21-6-6-7Z")][n]
  const dx=[0,17,18,13][n], dy=n===2?-8:0
  const bridge=line(`M${left[0]+dx} ${left[1]+dy}Q${(left[0]+right[0])/2} ${right[1]+dy-11} ${right[0]-dx} ${right[1]+dy}`)
  const frame=bridge+at(left,lens)+at(right,lens)
  if(rim) return `<g fill="none" stroke="white" stroke-width="25">${frame}</g>`
  const shine='<path fill="none" stroke="white" stroke-width="3" d="M-9 1L-3-5"/>'
  return [7,4].map(w=>`<g fill="${n===2?'#414141':'none'}" stroke="${w===4?color:'#414141'}" stroke-width="${w}">${frame}</g>`).join("")+
    (n===2?at(left,shine)+at(right,shine):"")
}
// 對話去掉頭尾空白剛好是「乖乖」時，手邊改拿綠色零食包。
export const isSnack = s => s.text.trim()==="乖乖"

// 零食包顏色固定，貼圖白邊寬度換算成縮放前的座標（9 × 2 ÷ 0.375 = 48）。
const snack=(pos,rim=false)=>at(pos,`<g transform="translate(-8 -62) scale(0.375)">${
  rim?`<path fill="white" stroke="white" stroke-width="48" d="${snackOutline}"/>`:snackBody
}</g>`)

// 排版和繪圖共用這個位置，移動配件時外框也會跟著移動。
export function handPosition(s) {
  const [x,y]=anchors[s.role].hand
  if(isSnack(s)) return [x,y]
  // 星芒和氣球向左伸出，旗桿則要靠近身體。
  return [x+(s.role?[0,0,0,1,5]:[0,0,-3,5,10])[s.hand],y]
}
// SVG 後畫的圖會蓋住前面的圖，所以眼鏡要排在五官之後。
export function parts(s) {
  const p=anchors[s.role], color=palette[s.color], bag=isSnack(s)
  const gear=at(p.head,hats[s.head])+(bag?"":at(handPosition(s),hands[s.hand]))
  // 白邊先畫在底層，粗細為原線寬加上兩側各 9 單位。
  const rim=s.format?`<g stroke="white" stroke-width="22" fill="white">${gear}
    ${s.eyes?glasses(s.eyes,p.eyes,color,true):""}</g>${bag?snack(handPosition(s),true):""}`:""
  let body=original[s.role].body
  if(s.format) {
    // 原稿第一條是身體輪廓，其餘白線包住腿和動作線。
    let first=true
    body=body.replace(/stroke-width="(?:18|20)"/g,tag=>{
      if(!first) return `stroke-width="${s.role?28:25.5}"`
      first=false
      return tag
    })
  }
  return `<g stroke-linecap="round" stroke-linejoin="round">${rim}${body}
    ${s.face?face(s.face,p):original[s.role].face}
    ${s.eyes?glasses(s.eyes,p.eyes,color):""}
    <g stroke="#414141" stroke-width="4" fill="${color}">${gear}</g>${bag?snack(handPosition(s)):""}</g>`
}

// 沿用 assets/mascots/snack-bag.svg（168 × 208）的路徑，不重畫。
const snackOutline=`M12 7l12 8 12-8 12 8 12-8 12 8 12-8 12 8 12-8 12 8 12-8 12 8 12-8
         L150 31Q172 104 150 177L156 201
         l-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8
         L18 177Q-4 104 18 31Z`
const snackBody=`<path fill="#45c64b" stroke="#ffffff" stroke-width="10" paint-order="stroke"
      d="${snackOutline}" />
    <g fill="none" stroke="#ffffff">
      <path stroke-width="3.5" d="M17 30Q84 35 151 30M17 178Q84 173 151 178" />
      <g stroke-width="5.8">
        <path d="M29 48H76M45 48V69M60 48V69M31 57H74V69H31Z
                 M26 79H79M47 73L37 86Q55 89 74 99M66 79Q59 97 30 99" />
        <path d="M132 44Q117 49 94 50M88 61H141M114 48V99
                 M103 69V91M90 76H103M89 96L103 88
                 M125 68V90Q125 95 131 95H136Q141 95 141 88M139 72L125 80" />
      </g>
    </g>
    <g fill="#414141">
      <circle cx="48" cy="132" r="8" />
      <circle cx="120" cy="132" r="8" />
      <path fill="none" stroke="#414141" stroke-width="8" d="M68 141C73 159 95 159 100 141" />
    </g>`

// 沿用貼紙原稿，最後一組五官可單獨替換。
const original = [
  {
    "body": "<g fill=\"none\" stroke=\"#ffffff\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n    <path d=\"M17 37c-1.6-4.5 1.7-7.5 5.8-5.8L91 60c2.3 1 4.8.4 6.5-1.4l44.2-47.4c3.4-3.7 7.2-2.2 7.8 2.4l12.8 93.5c.7 4.8-2.2 6.7-6.4 4.6l-53-26.3c-2.3-1.2-4.4-.9-6.4.7l-45 37.8c-3.3 2.8-6.5 1.9-7.7-2Z\" stroke-width=\"18\" />\n    <path d=\"m83 91-6 36 18 6.5\" stroke-width=\"18\" />\n    <path d=\"M122 88l5 33.5h12.5\" stroke-width=\"18\" />\n  </g>\n  <g fill=\"none\" stroke=\"#006f73\" stroke-width=\"7.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <path d=\"m83 91-6 36 18 6.5\" />\n    <path d=\"M122 88l5 33.5h12.5\" />\n  </g>\n  <path fill=\"#40c2c2\" d=\"M17 37c-1.6-4.5 1.7-7.5 5.8-5.8L91 60c2.3 1 4.8.4 6.5-1.4l44.2-47.4c3.4-3.7 7.2-2.2 7.8 2.4l12.8 93.5c.7 4.8-2.2 6.7-6.4 4.6l-53-26.3c-2.3-1.2-4.4-.9-6.4.7l-45 37.8c-3.3 2.8-6.5 1.9-7.7-2Z\" />\n  ",
    "face": "<g fill=\"#414141\">\n    <circle cx=\"55\" cy=\"75\" r=\"4.7\" />\n    <circle cx=\"135\" cy=\"63\" r=\"4.6\" />\n    <path d=\"M91.5 74.4q7 3.4 11-2\" fill=\"none\" stroke=\"#414141\" stroke-width=\"5.6\" stroke-linecap=\"round\" />\n  </g>\n"
  },
  {
    "body": "<g fill=\"none\" stroke=\"#ffffff\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n    <path d=\"M99 11.8h105.5A38 38 0 0 1 236 71c-1.6 2.8 2.6 8.4 6.4 11.3 5.2 3.9 13.9 4.2 21.3 2.6 1.8-.4 2.2.9.7 1.9-14 9.6-31.8 9.2-42.4 1.9l-5-3.2a37 37 0 0 1-12.5 2.4H99a38.05 38.05 0 0 1 0-76.1Z\" stroke-width=\"18\" />\n    <path d=\"M16.5 28.2 40 41.1M13 70.6l24-6.5M129.3 84v19.8l-13.7 3.1M155.9 84v23l16 3.3\" stroke-width=\"20\" />\n  </g>\n  <path d=\"M16.5 28.2 40 41.1M13 70.6l24-6.5M129.3 84v19.8l-13.7 3.1M155.9 84v23l16 3.3\" fill=\"none\" stroke=\"#e35097\" stroke-width=\"10\" stroke-linecap=\"round\" />\n  <path fill=\"#e35097\" d=\"M99 11.8h105.5A38 38 0 0 1 236 71c-1.6 2.8 2.6 8.4 6.4 11.3 5.2 3.9 13.9 4.2 21.3 2.6 1.8-.4 2.2.9.7 1.9-14 9.6-31.8 9.2-42.4 1.9l-5-3.2a37 37 0 0 1-12.5 2.4H99a38.05 38.05 0 0 1 0-76.1Z\" />\n  ",
    "face": "<g fill=\"#ffffff\">\n    <circle cx=\"88\" cy=\"61.5\" r=\"3.8\" />\n    <circle cx=\"175.8\" cy=\"59.5\" r=\"3.8\" />\n    <path d=\"m108.8 65.4 7.6 7.8 7.9-7.4 7.7 8.3 8-7.6 7.7 6.8 7.2-7.9\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />\n  </g>\n"
  }
]

