import {useRef} from 'react'
export default function Letter({text}){
  const dialog = useRef(null)
  return <>
    <button className="letter-button" aria-label="Read my letter" onClick={()=>dialog.current.showModal()}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <path fill="none" stroke="currentColor" strokeWidth="2" d="M7 4H25Q30 4 30 10V20Q30 25 24 25H13L5 30V25Q2 24 2 20V10Q2 4 7 4Z"/>
        <path fill="currentColor" d="M16 21C2 12 13 6 16 12C19 6 30 12 16 21"/>
      </svg>
    </button>
    <dialog ref={dialog} className="letter" aria-label="Birthday letter">
      <header>A birthday note <button aria-label="Close letter" onClick={()=>dialog.current.close()}>×</button></header>
      <article tabIndex={0}>{text.trim().split(/\r?\n\r?\n/).map((p,i)=><p key={i}>{p}</p>)}</article>
    </dialog>
  </>
}
