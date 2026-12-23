import {useEffect,useRef,useState,PointerEvent} from 'react'
import {createRoot} from 'react-dom/client'
import {profile,projects,skillGroups,social} from './portfolio'
import {ink,startEngine} from './engine'
import Contact from './Contact'
import Pen from './Pen'
import NavLine from './NavLine'
import './styles.css'
const Stroke=({d,v='0 0 300 20',c=''}:{d:string;v?:string;c?:string})=><svg className={c} viewBox={v} aria-hidden><path data-ink d={d} pathLength={1}/></svg>
const under='M4 12C70 4 190 18 296 8',ring='M62 8C20 0 2 40 10 66C22 100 82 102 93 62C102 28 80 6 46 12',tick='M12 55L38 80L90 18'
const Note=({children,c=''}:{children:string;c?:string})=><aside className={'sticky '+c}>{children}</aside>
const Head=({t}:{t:string})=><h2><span data-ink>{t}</span><Stroke d={under} c="under"/></h2>
const NAV=[['about','About'],['skills','Skills'],['process','Process'],['work','Work'],['contact','Contact']]
const STEPS=[['Explore','Understand the problem and the real user need.'],['Design','Plan the experience, architecture and interactions.'],['Build','Develop with clean, maintainable code.'],['Refine','Test, fix, speed up and polish.']]
const ICONS=['M20 45a25 25 0 1 0 50 0a25 25 0 1 0-50 0M63 63L90 90','M15 85L25 60L70 15L85 30L40 75Z','M35 20L10 50L35 80M65 20L90 50L65 80','M50 10L60 40L90 50L60 60L50 90L40 60L10 50L40 40Z']
const STATUS={completed:'Completed','in-development':'Experimental, in development',concept:'Concept',unspecified:'Status to be confirmed'}
function App(){
  const canvas=useRef<HTMLCanvasElement>(null),pen=useRef<HTMLDivElement>(null),pad=useRef<HTMLCanvasElement>(null)
  const [done,setDone]=useState(false),[active,setActive]=useState(''),[menu,setMenu]=useState(false),[draw,setDraw]=useState(false),[tray,setTray]=useState(false)
  useEffect(()=>{let stop=()=>{},off=false;const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms))
    /* the pen starts only once fonts are ready (4s at most), after at least 1.4s of loader */
    Promise.all([Promise.race([document.fonts.ready,wait(4000)]),wait(1400)]).then(()=>{if(off)return;document.getElementById('loader')?.classList.add('gone');stop=startEngine(canvas.current!,pen.current!,(d,a)=>{setDone(d);setActive(a)})})
    return()=>{off=true;stop()}},[])
  const sketch=(e:PointerEvent<HTMLCanvasElement>)=>{const c=pad.current!,r=c.getBoundingClientRect(),g=c.getContext('2d')!,x=e.clientX-r.left,y=e.clientY-r.top
    if(e.type==='pointerdown'){if(c.width!==Math.round(r.width)){c.width=r.width;c.height=r.height}c.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(x,y)}else if(e.buttons){g.strokeStyle=ink.color;g.lineWidth=2.5;g.lineCap='round';g.lineTo(x,y);g.stroke()}}
  return <>
    <nav className={done?'on':''}><a href="#top" className="mark">{profile.name}</a><button className="menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>Menu</button>
      <div className={menu?'links open':'links'}>{NAV.map(([id,l])=><a key={id} href={'#'+id} aria-current={active===id} onClick={()=>setMenu(false)}>{l}</a>)}<NavLine active={active} open={menu}/></div><a className="talk" href="#contact">Let’s talk</a></nav>
    <div className="pen" ref={pen} aria-hidden><Pen/></div>
    <main id="top">
      <header className="hero"><Note c="side left">{"📚 currently learning:\nDSA, databases, AI"}</Note><Note c="side right pink">{"🎓 B.Tech CSE\nSVNIT Surat, 2029"}</Note><h1 className="sr">Hi, I’m Shubham Aghera.</h1><canvas ref={canvas} className="word" aria-hidden/>
        <div className={done?'intro show':'intro'}><p className="lead">Building ideas into meaningful digital experiences.</p><p>Computer Science student. Developer. Curious builder.</p><a className="btn" href="#work">Explore my work</a><a className="btn" href="#contact">Let’s connect</a></div>
        <canvas ref={pad} className={draw?'pad on':'pad'} onPointerDown={sketch} onPointerMove={sketch}/>
        <div className="tools"><button className="bottle" aria-label="Choose ink colour" onClick={()=>{setTray(!tray);ink.dip=performance.now()+900;ink.wake()}}><i/></button><span>dip your pen</span>
          {tray&&[['Midnight blue','#1B2560'],['Burgundy','#6E1F35'],['Forest green','#1F4D36'],['Black','#111114']].map(([n,c])=><button key={c} className="dot" style={{background:c}} aria-label={n} title={n} onClick={()=>{ink.color=c;document.documentElement.style.setProperty('--chosen',c);ink.wake()}}/>)}
          <button onClick={()=>setDraw(!draw)}>{draw?'Stop drawing':'Draw on the page'}</button><button onClick={()=>pad.current!.getContext('2d')!.clearRect(0,0,9999,9999)}>Clear</button></div>
      </header>
      <section id="about"><Head t="A little about me"/><Note c="">{"☕ always curious,\nalways building"}</Note><div className="two"><figure><img src={profile.photo} alt={profile.photoAlt} loading="lazy"/><figcaption>always building</figcaption></figure>
        <div><p className="lead">{profile.aboutParagraphs[0]}</p><dl>{[['Name','Shubham Aghera'],['Role',profile.role],...profile.facts.map(f=>[f.label,f.value])].map(([a,b])=><div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div></div></section>
      <section id="skills"><Head t="Tools I work with"/><Note c="green">{"📌 revise: DSA,\nOOP and DBMS"}</Note>{skillGroups.map(g=><div className="row" key={g.id}><h3>{g.title}</h3><ul>{g.items.map(i=><li key={i}>{i}</li>)}</ul><Stroke d={under} c="rule"/></div>)}</section>
      <section id="process"><Head t="How I build"/><Note c="pink">{"✅ to do:\nexplore → refine"}</Note><ol>{STEPS.map(([n,d],i)=><li key={n}><div className="num">0{i+1}<Stroke d={ring} v="0 0 100 100"/></div><div><h3>{n}</h3><p>{d}</p></div><Stroke d={ICONS[i]} v="0 0 100 100" c="icon"/>{i<3&&<Stroke d="M50 0C90 30 10 65 50 100" v="0 0 100 100" c="link"/>}</li>)}</ol></section>
      <section id="work"><Head t="Things I’ve been building"/><Note c="blue">{"🧪 learning by\nmaking things"}</Note>{projects.map((p,i)=><article key={p.id}>{(()=>{const pic=p.thumbnail?<img src={p.thumbnail} alt={p.name+' screenshot'} loading="lazy"/>:<><b>{p.name.split(' —')[0]}</b><small>Placeholder, screenshot not added yet</small></>,c=p.thumbnail?'shot has':'shot'
          return p.liveUrl?<a className={c} href={p.liveUrl} target="_blank" rel="noreferrer" aria-label={'Open '+p.name+' website'}>{pic}</a>:<div className={c}>{pic}</div>})()}
        <div><span className="num">0{i+1}<Stroke d={p.status==='completed'?tick:ring} v="0 0 100 100"/></span><h3>{p.name}</h3><Stroke d={under} c="under"/><p>{p.description}</p>{p.id.toLowerCase().includes('heritage')&&<p className="muted">Team project by Gujju Coders.</p>}<p className="muted">{p.technologies.join(', ')||'Stack not listed yet'}</p>{p.status!=='unspecified'&&<p className="note">{STATUS[p.status]}</p>}
        {p.githubUrl&&<a className="btn" href={p.githubUrl}>GitHub</a>}{p.liveUrl&&<a className="btn" href={p.liveUrl}>Live demo</a>}{!p.githubUrl&&!p.liveUrl&&<p className="muted">Links not added yet.</p>}</div></article>)}</section>
      <section id="contact"><Head t="Have something in mind?"/><Note c="">{"✉️ drop me\na note!"}</Note><div className="cta"><span>Let’s talk</span><Stroke d="M150 8C40 0 0 30 10 55C30 105 270 105 292 52C305 12 210 2 110 14" v="0 0 300 100"/></div><Contact/>
        {Object.entries({Email:social.email&&'mailto:'+social.email,GitHub:social.github,LinkedIn:social.linkedin}).filter(([,u])=>u).map(([n,u])=><a className="btn" key={n} href={u}>{n}</a>)}</section>
    </main>
    <footer><p><span data-ink>Thank you</span></p><Stroke c="heart" v="0 0 100 100" d="M50 85C10 55 5 30 25 18C40 10 50 25 50 35C50 25 60 10 75 18C95 30 90 55 50 85"/><p><span data-ink>Shubham</span></p></footer>
  </>}
createRoot(document.getElementById('root')!).render(<App/>)
