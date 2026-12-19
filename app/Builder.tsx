'use client'
import Visual from './Visual'
import {useState} from 'react'
import {Link2,FileUp,Text,Copy,Printer,ExternalLink,ShieldCheck} from 'lucide-react'
import {extract,identifier} from './extract'
async function readPdf(file:File){
 if(file.size>25*1024*1024)throw Error('Choose a PDF smaller than 25 MB.')
 const path='/pdf/pdf.min.mjs'
 const pdf=await import(/* @vite-ignore */ path)
 pdf.GlobalWorkerOptions.workerSrc='/pdf/pdf.worker.min.mjs'
 const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useSystemFonts:true})
 try{
 const doc=await task.promise
 let raw=''
 for(let n=1;n<=Math.min(3,doc.numPages);n++){
 const page=await doc.getPage(n),data=await page.getTextContent()
 raw+=data.items.map((x:{str?:string})=>x.str||'').join(' ')+' '
 }
 return raw
 }finally{await task.destroy()}
}
async function lookup(value:string){
 const {query,url}=identifier(value)
 const demo=url.toLowerCase()==='https://doi.org/10.1056/nejmoa1414850'
 const doi=query.startsWith('DOI:')?url.slice('https://doi.org/'.length).toLowerCase():''
 const params=new URLSearchParams({query:doi&&/^[a-z0-9./_-]+$/.test(doi)?'DOI:'+doi:query,format:'json',resultType:'core',pageSize:'1'})
 let result
 try{
 const r=await fetch('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+params,{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(demo?16000:40000)})
 result=(await r.json() as {resultList:{result:(Record<string,string>&{journalInfo?:{journal?:{medlineAbbreviation?:string}}})[]}}).resultList.result[0]
 if(doi&&result?.doi?.toLowerCase()!==doi)result=undefined
 }catch{if(!demo)throw Error('Europe PMC is unavailable. Try again, upload a PDF or paste the abstract.')}
 if(demo&&!result?.abstractText)return {url,title:'LEAP trial • Peanut allergy at age 5',source:'Offline example · BriefRounds editorial summary · Du Toit G et al. · NEJM 2015',raw:'Methods: Investigators assigned 640 high-risk infants to peanut consumption or avoidance. Results: In the skin-test negative subgroup (n = 530), the rate of peanut allergy at age 5 was 13.7% in the avoidance group and 1.9% in the consumption group (P < 0.001). For infants with a baseline wheal of 1–4 mm (n = 98), peanut allergy at age 5 occurred in 35.3% in the avoidance group and 10.6% in the consumption group (P = 0.004). Conclusions: Fewer children developed peanut allergy in the consumption group in both study cohorts.'}
 if(!result?.abstractText)throw Error('No indexed abstract found. Check the identifier or use PDF or text instead.')
 return {url,title:String(result.title||'Research article').replace(/<[^>]+>/g,''),raw:String(result.abstractText),source:[result.authorString?.split(',')[0],result.journalInfo?.journal?.medlineAbbreviation||result.journalTitle,result.pubYear,'Europe PMC abstract'].filter(Boolean).join(' · ')}
}
type Output=ReturnType<typeof extract>&{title:string,source:string,url:string}
export default function Builder({feedback}:{feedback:()=>void}){
 const [mode,select]=useState(0),[link,setLink]=useState(''),[body,setBody]=useState(''),[file,setFile]=useState<File>(),[out,show]=useState<Output>(),[err,error]=useState(''),[busy,loading]=useState(false),[copy,setCopy]=useState('Copy brief')
 async function run(){
 loading(true);error('');setCopy('Copy brief')
 try{
 let entry=mode===0?await lookup(link):mode===1?{title:file!.name,raw:await readPdf(file!),source:'PDF · opening pages',url:''}:{title:'Your evidence brief',source:'Pasted text',raw:body,url:''}
 const {raw,...meta}=entry
 show({...meta,...extract(raw)})
 }catch(e){error(e instanceof Error&&(!mode||mode===2||/Too little|25 MB/.test(e.message))?e.message:'Could not read this PDF. Try an unlocked text PDF or paste the abstract.')}
 finally{loading(false)}
 }
 if(out)return <article className="builder"><div className="tools"><button onClick={()=>show(undefined)}>New brief</button><button onClick={async()=>{try{await navigator.clipboard.writeText([out.title,out.source,...out.rows.map(r=>r.name+'\n'+r.body),out.url,'Automated extract. Verify against the paper before use.'].join('\n\n'));setCopy('Copied')}catch{setCopy('Select text manually')}}}><Copy/>{copy}</button><button onClick={()=>window.print()}><Printer/>Print</button></div>
 <h2>{out.title}</h2><small>{out.source}</small><p className="notice">Automated extract · Check the passages and numbers against the paper. Important findings or harms may be missing.</p>
 <Visual {...out}/>
 {out.rows.map(r=>r.name==='Results'?<section key={r.name}><label>{r.name}</label><p>{r.body}</p></section>:<div key={r.name}><h3>{r.name}</h3><p>{r.body}</p></div>)}
 {out.url&&<a href={out.url} target="_blank" rel="noreferrer">Open source <ExternalLink size={16}/></a>}
 <details><summary>Review extracted source text</summary><p>{out.src}</p></details><button className="primary" onClick={feedback}>Rate this brief</button></article>
 return <article className="builder"><label>Evidence brief generator</label><h1>Summarize a paper</h1><p>Turn an English abstract into a brief with shareable figures.</p>
 <div className="tabs">{['Link or DOI','Upload PDF','Paste text'].map((x,n)=>{const Icon=[Link2,FileUp,Text][n];return <button disabled={busy} key={x} aria-pressed={mode===n} onClick={()=>{select(n);error('')}}><Icon size={18}/>{x}</button>})}</div>
 <form onSubmit={e=>{e.preventDefault();run()}}>
 {mode===0?<><label>PubMed link, PMID, PMCID or DOI<input required maxLength={800} value={link} onChange={e=>setLink(e.target.value)} placeholder="https://pubmed.ncbi.nlm.nih.gov/…"/></label><button type="button" className="example" onClick={()=>setLink('10.1056/NEJMoa1414850')}>Try a DOI · LEAP trial</button></>:mode===1?<><label className="drop"><FileUp/>Choose a text-based PDF<input type="file" accept=".pdf,application/pdf" onChange={e=>setFile(e.target.files?.[0])}/></label><small>{file?.name||'Up to 25 MB'} · First three pages only. Scanned images require OCR.</small></>:<label>English abstract<textarea value={body} onChange={e=>setBody(e.target.value)} maxLength={30000} rows={8} required placeholder="Paste the abstract, including methods and results…"/></label>}
 {err&&<p role="alert">{err}</p>}<button className="primary generate" disabled={busy||!(mode===0?link.trim():mode===1?file:body.trim())}>{busy?'Reading paper…':'Generate brief'}</button></form>
 <p className="privacy"><ShieldCheck size={19}/> {mode===0?'Only the article identifier is sent to Europe PMC to retrieve the abstract.':'Files and pasted text stay in this browser. Do not include patient data.'}</p>
 <details><summary>How are briefs made?</summary><p>Rules select sentences from the abstract or opening text (up to 8,000 characters) and group them under likely headings. Sections may be incomplete or misclassified. This tool does not translate, appraise evidence or review the entire paper. Verify the original before clinical use.</p></details></article>
}
