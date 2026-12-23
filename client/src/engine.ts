import {LINES} from './glyphs'
type P={x:number;y:number;w:number;t:number;lift:boolean;c?:string}
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
/* bigger number = slower pen */
const SPEED=1
export const ink={color:'#1B2560',dip:0,wake:()=>{}}
function sample(){const pts:P[]=[];let t=0,last:P|undefined
  for(const [src,s,dx,dy] of LINES)for(const d of src.split(/(?=M)/)){const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('d',d);const len=el.getTotalLength(),n=Math.max(2,Math.ceil(len*s/2.5))
    for(let i=0;i<=n;i++){const a=el.getPointAtLength(len*i/n),b=el.getPointAtLength(Math.min(len,len*i/n+1));const ang=Math.atan2(b.y-a.y,b.x-a.x)
      const p={x:a.x*s+dx,y:a.y*s+dy,w:(1.6+4.6*Math.abs(Math.sin(ang+0.7)))*Math.sqrt(s),t:0,lift:i===0};t+=last?Math.hypot(p.x-last.x,p.y-last.y)*(p.lift?1.4:1)+(p.lift?12:0):0;p.t=t;pts.push(p);last=p}}
  pts.forEach(p=>p.t/=t);return pts}
export function startEngine(canvas:HTMLCanvasElement,pen:HTMLElement,onState:(done:boolean,active:string)=>void){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,pts=sample(),ctx=canvas.getContext('2d')!
  type Item={el:HTMLElement|SVGPathElement;path:boolean;x:number;y:number;w:number;h:number;len:number;vb:number;p:number}
  let items:Item[]=[],tops:[string,number][]=[],box={x:0,y:0,w:1},raf=0,drawn=-1
  let last=0,clock=scrollY>innerHeight*.6?9000:0,free=0,px=0,py=0,pageEnd=0
  const paint=(hp:number)=>{const k=box.w/880,dpr=canvas.width/box.w;ctx.setTransform(dpr*k,0,0,dpr*k,0,0);ctx.clearRect(0,0,880,560);ctx.lineCap='round'
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(b.t>hp){b.c=undefined;continue}b.c??=ink.color;if(b.lift)continue;ctx.strokeStyle=b.c;ctx.lineWidth=b.w;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
  const layout=()=>{const sy=scrollY,c=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);box={x:c.left,y:c.top+sy,w:c.width};canvas.width=c.width*dpr;canvas.height=c.width*560/880*dpr;drawn=-1
    items=[...document.querySelectorAll<HTMLElement|SVGPathElement>('[data-ink]')].map((el,i)=>{const path=el instanceof SVGPathElement,host=path?el.ownerSVGElement!:el,r=host.getBoundingClientRect();return{el,path,x:r.left,y:r.top+sy,w:r.width,h:r.height,len:path?(el as SVGPathElement).getTotalLength():0,vb:path?(host as SVGSVGElement).viewBox.baseVal.width:1,p:items[i]?.p??0}})
    pageEnd=document.documentElement.scrollHeight-innerHeight-4
    tops=[...document.querySelectorAll('section[id]')].map(s=>[s.id,s.getBoundingClientRect().top+sy]);wake()}
  const frame=(now:number)=>{raf=0;const dt=Math.min(.05,last?(now-last)/1000:0);last=now;const sy=scrollY
    clock+=dt*1000*(sy>40?3:1);const hp=reduced?1:clamp((clock-700)/7600)
    if(hp!==drawn){paint(hp);drawn=hp}
    const end=sy>=pageEnd,want=(it:Item)=>reduced||end||it.y-sy<innerHeight*.5?1:0
    for(const it of items)if(reduced||it.y-sy<50||now<free)it.p=want(it)
    const cur=hp<1?undefined:items.find(i=>i.p<want(i))??[...items].reverse().find(i=>i.p>want(i))
    if(cur){const queue=items.filter(i=>i.p!==want(i)).length,rush=(1+(queue-1)*.7)*(want(cur)&&cur.y-sy<innerHeight*.25?2.5:1)
      const step=dt*rush/((cur.path?.45:.8)*SPEED);cur.p=want(cur)?Math.min(1,cur.p+step):Math.max(0,cur.p-step)}
    let tip:{x:number;y:number}|undefined,shown:Item|undefined
    for(const it of items){const p=it.p;if(p>0&&!it.el.dataset.c){it.el.dataset.c='1';it.el.style.setProperty(it.path?'stroke':'color',ink.color)}if(!p)delete it.el.dataset.c
      if(it.path){it.el.style.strokeDashoffset=String(1-p);it.el.style.opacity=p?'1':'0'}else it.el.style.clipPath=p>=1?'none':`inset(-20% ${(1-p)*100}% -20% -5%)`
      if(p>0)shown=it}
    const at=cur??shown
    if(hp>=1&&at){const p=at.p;if(at.path){const q=(at.el as SVGPathElement).getPointAtLength(at.len*p),k=at.w/at.vb;tip={x:at.x+q.x*k,y:at.y+q.y*k}}else tip={x:at.x+at.w*p,y:at.y+at.h*(.65+(p<1?.12*Math.sin(p*40):0))}}
    if(!tip){const k=box.w/880;let i=pts.findIndex(p=>p.t>=hp);if(i<0)i=pts.length-1;const b=pts[i],a=pts[i-1]??b,f=clamp((hp-a.t)/(b.t-a.t||1));tip={x:box.x+(a.x+(b.x-a.x)*f)*k,y:box.y+(a.y+(b.y-a.y)*f-(b.lift?Math.sin(f*Math.PI)*18:0))*k}
      if(!reduced&&clock<700){const q=1-clock/700;tip.x+=q*q*innerWidth}}
    const dipping=now<ink.dip,bottle=document.querySelector('.bottle')
    if(dipping&&bottle){const r=bottle.getBoundingClientRect();tip={x:r.left+r.width/2,y:r.top+sy+10}}
    /* glide between separate strokes; stay exactly on the nib while writing */
    const gap=Math.hypot(tip.x-px,tip.y-py),glide=hp>=1&&gap>30&&gap<innerHeight&&!reduced
    if(glide){const k=Math.min(1,dt*16);px+=(tip.x-px)*k;py+=(tip.y-py)*k}else{px=tip.x;py=tip.y}
    tip={x:px,y:py}
    const y=tip.y-sy;pen.style.transform=`translate(${tip.x}px,${y}px) rotate(${38+Math.sin(tip.x/45)*4}deg)`;pen.style.opacity=reduced||y<-20||y>innerHeight+40?'0':cur||hp<1||dipping?'1':'.5';pen.style.setProperty('--ink',ink.color)
    let active='';for(const [id,t] of tops)if(sy+innerHeight*0.4>=t)active=id;onState(hp>=1,active)
    if(!reduced&&(hp<1||cur||dipping||glide))wake()}
  function wake(){raf||=requestAnimationFrame(frame)}
  /* the page is never blocked: the pen speeds up to keep pace instead */
  const click=(ev:Event)=>{if((ev.target as Element).closest('a[href^="#"]')){free=performance.now()+1600;clock=9000;wake()}}
  const on:[string,EventListener][]=[['scroll',wake],['click',click],['resize',layout]]
  on.forEach(([n,f])=>addEventListener(n,f,{passive:true}))
  ink.wake=wake;const ro=new ResizeObserver(layout);ro.observe(document.body);document.fonts.ready.then(layout)
  return()=>{ro.disconnect();cancelAnimationFrame(raf);on.forEach(([n,f])=>removeEventListener(n,f))}}
