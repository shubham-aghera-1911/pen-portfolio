import {useEffect,useRef} from 'react'
/* the menu underline: rubbed out by an eraser, then redrawn under the new section, in the direction of travel */
export default function NavLine({active,open}:{active:string;open:boolean}){
  const line=useRef<HTMLSpanElement>(null),rub=useRef<HTMLSpanElement>(null),want=useRef(active),at=useRef(''),busy=useRef(false)
  const link=(id:string)=>id?line.current!.parentElement!.querySelector<HTMLElement>(`a[href="#${id}"]`):null
  const place=(a:HTMLElement)=>Object.assign(line.current!.style,{left:a.offsetLeft+'px',top:a.offsetTop+a.offsetHeight-4+'px',width:a.offsetWidth+'px'})
  const all='inset(0 0 0 0)',noLeft='inset(0 0 0 100%)',noRight='inset(0 100% 0 0)'
  const run=async()=>{if(busy.current)return;busy.current=true
    const l=line.current!,r=rub.current!,ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1
    while(at.current!==want.current){
      const next=want.current,a=link(at.current),b=link(next)
      const order=['','about','skills','process','work','contact'],fwd=order.indexOf(next)>order.indexOf(at.current)
      if(a&&a.offsetWidth){const x0=a.offsetLeft-10,x1=a.offsetLeft+a.offsetWidth-10,top=a.offsetTop+a.offsetHeight-10+'px'
        r.animate([{left:(fwd?x0:x1)+'px',top,opacity:1},{left:(fwd?x1:x0)+'px',top,opacity:1}],{duration:280*ms})
        await l.animate([{clipPath:all},{clipPath:fwd?noLeft:noRight}],{duration:280*ms}).finished}
      l.style.opacity='0'
      if(b&&b.offsetWidth){place(b);l.style.opacity='1';await l.animate([{clipPath:fwd?noRight:noLeft},{clipPath:all}],{duration:300*ms}).finished}
      at.current=next}
    busy.current=false}
  useEffect(()=>{want.current=active;const t=setTimeout(run,120);return()=>clearTimeout(t)},[active])
  useEffect(()=>{const fix=()=>{const a=link(at.current);if(a&&a.offsetWidth){place(a);line.current!.style.opacity='1'}}
    fix();document.fonts.ready.then(fix);addEventListener('resize',fix);return()=>removeEventListener('resize',fix)},[open])
  return <><span className="navline" ref={line} aria-hidden/><span className="eraser" ref={rub} aria-hidden/></>
}
