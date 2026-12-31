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
export const anchors = [
  {eyes:[[55,75],[135,63]], mouth:[97,73], head:[55,46,21], hand:[158,103], ink:"#414141", bounds:[7,0,172,143]},
  {eyes:[[88,61.5],[175.8,59.5]], mouth:[132,69], head:[133,14,0], hand:[229,83], ink:"#fff", bounds:[2,1,275,121]}
]

const path = d => `<path d="${d}"/>`
const dot = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
export const at = ([x,y,a=0],art) => `<g transform="translate(${x} ${y}) rotate(${a})">${art}</g>`

const hats = ["",
  path("M-23 1 0-46 23 1Q0 8-23 1Z M-15-13 9-27 M-21-4 14-20")+dot(0,-46,6),
  dot(0,-32,7)+path("M-23-5C-22-40 22-40 23-5 M-9-5Q-10-21 0-26Q10-21 9-5")+ '<rect x="-26" y="-9" width="52" height="13" rx="5"/>',
  path("M-22 2-29-26-10-15 0-34 11-15 29-26 22 2Z M-21-5H21")+dot(0,-32,3),
  path("M0 0Q7-11 0-17")+at([0,-17],Array.from({length:5},(_,i)=>at([0,0,i*72],dot(0,-11,9))).join("")+'<circle r="7" fill="white"/>'),
  path("M-15 2Q0-13 15 2Z M0-5Q-19-27 7-38")+dot(7,-38,9)
]
const hands = ["",
  path("M-5 8Q-8 15-10 9L6-29 15-25Z M6-29Q1-39 22-52Q28-26 15-25Z M4-22 12-18"),
  path("M0 8V-54 M0-51Q13-60 34-43L0-26Z")+dot(0,-54,3),
  '<path fill="none" d="M0 9C-12-8 18-13 8-31"/>'+path("M8-36 3-28H14Z")+dot(8,-54,20)+'<path stroke="white" fill="none" d="M-5-54Q-5-62 2-65"/>',
  path("M0 7Q2-14-19-16Q2-18 0-42Q4-18 21-16Q4-14 0 7Z M23-30V-46 M15-38H31")
]
function face(n,p) {
  const eye = ["","M-8 1Q0-12 8 1","M0-5V4","M-8-7 6-1 M0 0V4","M-8 0Q0 6 8 0","M-7-5 6 0-7 5","","M10 4C15-13-13-15-9 2S12 7 4 0Q0-5-2 1"]
  const lips = ["","M-8-1Q0 9 8-1","","M-6 3Q0-4 6 3","M-4 1H4","M-6 0Q0 6 6-1","M-7 0Q0 7 7 0","M-7 1L-3-2 2 2 7-1"]
  return `<g stroke="${p.ink}" stroke-width="${n===7?3:4}" fill="none">`+
    p.eyes.map((pos,i)=>at(pos,n===6 ? '<path fill="#e35097" stroke="white" stroke-width="2" d="M0 10C-24-4-7-16 0-7C8-16 23-4 0 10Z"/>' :
      n===5 && i ? dot(0,0,2) : path(eye[n]))).join("")+
    at(p.mouth,n===2?dot(0,1,4):path(lips[n]))+"</g>"
}
function glasses(n,[left,right],color) {
  const lens = ["",dot(0,0,17),path("M-18-10H18Q18 16 0 14Q-18 15-18-10Z")+'<path stroke="white" d="M-9 1L-3-5"/>',
    path("M0-21 6-7 21-6 10 4 13 19 0 11-13 19-10 4-21-6-6-7Z")][n]
  const frame = path(`M${left[0]+17} ${left[1]}Q${(left[0]+right[0])/2} ${right[1]-11} ${right[0]-17} ${right[1]}`)+at(left,lens)+at(right,lens)
  return [7,4].map(w=>`<g fill="${n===2?'#414141':'none'}" stroke="${w===4?color:'#414141'}" stroke-width="${w}">${frame}</g>`).join("")
}
export function parts(s) {
  const p=anchors[s.role], color=palette[s.color]
  return `<g stroke-linecap="round" stroke-linejoin="round">${original[s.role].body}
    ${s.face?face(s.face,p):original[s.role].face}
    ${s.eyes?glasses(s.eyes,p.eyes,color):""}
    <g stroke="${s.color===2?'#fff':'#414141'}" stroke-width="4" fill="${color}">
    ${at(p.head,hats[s.head])}${at(p.hand,hands[s.hand])}</g></g>`
}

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

