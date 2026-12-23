import { useRef, useState } from 'react'
const ACCESS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY ?? '').trim()
const MIN_FILL_MS = 2500
const MAX_LINKS = 3
type Fields = 'name' | 'email' | 'subject' | 'message'
type Status = 'idle' | 'loading' | 'success' | 'error'

function validate(v: Record<Fields, string>) {
  const e: Partial<Record<Fields, string>> = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Enter a valid email address.'
  if (v.subject.trim().length < 3) e.subject = 'Add a short subject.'
  if (v.message.trim().length < 10) e.message = 'Message should be at least 10 characters.'
  return e
}

export default function Contact() {
  const started = useRef(Date.now())
  const [vals, setVals] = useState<Record<Fields, string>>({ name: '', email: '', subject: '', message: '' })
  const [errs, setErrs] = useState<Partial<Record<Fields, string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [serverMsg, setServerMsg] = useState('')
  const [honey, setHoney] = useState('')

  const set = (k: Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setVals((v) => ({ ...v, [k]: e.target.value }))
    if (errs[k]) setErrs((x) => ({ ...x, [k]: undefined }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const found = validate(vals)
    setErrs(found)
    if (Object.keys(found).length) return
    setStatus('loading'); setServerMsg('')
    // Bots fill the hidden field, submit instantly or stuff links: pretend success, send nothing.
    const links = (vals.message.match(/https?:\/\//gi) ?? []).length
    if (honey || Date.now() - started.current < MIN_FILL_MS || links > MAX_LINKS) {
      setServerMsg('Not sent: wait a moment and use at most 3 links.'); setStatus('error'); return
    }
    if (!ACCESS_KEY) {
      setServerMsg('Messaging is not configured yet. The site owner needs to set VITE_WEB3FORMS_KEY.')
      setStatus('error'); return
    }
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          name: vals.name.trim(),
          email: vals.email.trim(),
          subject: `[Portfolio] ${vals.subject.trim()}`.replace(/[\r\n]/g, ' '),
          message: vals.message.trim(),
          from_name: 'Portfolio Contact',
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.success) { setStatus('success'); setVals({ name: '', email: '', subject: '', message: '' }); return }
      setServerMsg(data.message ?? 'Something went wrong. Please try again.')
      setStatus('error')
    } catch {
      setServerMsg('Could not reach the server. Check your connection and try again.')
      setStatus('error')
    }
  }

  return (<form onSubmit={submit} noValidate>
    {(['name','email','subject','message'] as Fields[]).map(k=>{const p={id:'c-'+k,value:vals[k],onChange:set(k),maxLength:k==='message'?4000:120,'aria-invalid':!!errs[k],'aria-describedby':errs[k]?'e-'+k:undefined}
      return <div key={k}><label htmlFor={p.id}>{k[0].toUpperCase()+k.slice(1)}</label>{k==='message'?<textarea rows={4} {...p}/>:<input type={k==='email'?'email':'text'} {...p}/>}{errs[k]&&<p className="bad" id={'e-'+k}>{errs[k]}</p>}</div>})}
    <input className="hp" tabIndex={-1} aria-hidden autoComplete="off" value={honey} onChange={e=>setHoney(e.target.value)}/>
    <button className="btn" disabled={status==='loading'}>{status==='loading'?'Sending…':'Send message ↗'}</button>
    <p role="status" className={status==='error'?'bad':''}>{status==='success'?'Message sent. Thank you.':status==='error'?serverMsg:''}</p>
  </form>)
}
