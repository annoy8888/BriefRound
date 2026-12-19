export function identifier(raw:string){
 let s=raw.trim()
 try{s=decodeURIComponent(s)}catch{}
 const pmc=s.match(/\bPMC\d{1,10}\b/i)?.[0].toUpperCase()
 const pmid=s.match(/^(?:pmid\s*:?\s*)?(\d{1,9})$/i)?.[1]||s.match(/(?:pubmed\.ncbi\.nlm\.nih\.gov\/|\/pubmed\/|\/article\/MED\/)(\d{1,9})\b/i)?.[1]
 const doi=s.match(/\b10\.\d{4,9}\/[a-z0-9._;()/:+-]+/i)?.[0].replace(/\/(?:full|abstract|pdf)\/?$|\/$/i,'')
 if(pmc)return {query:'PMCID:'+pmc,url:'https://pmc.ncbi.nlm.nih.gov/articles/'+pmc+'/'}
 if(pmid)return {query:'EXT_ID:'+pmid+' AND SRC:MED',url:'https://pubmed.ncbi.nlm.nih.gov/'+pmid+'/'}
 if(doi&&doi.length<210)return {query:'DOI:"'+doi+'"',url:'https://doi.org/'+doi}
 throw Error('Enter a PubMed link, PMID, PMCID or DOI. For other links, upload the PDF or paste its abstract.')
}
export function extract(raw:string){
 let src=raw.replace(/<\/h[1-6]>/gi,': ').replace(/<\/?[a-zA-Z][^<>\n]{0,88}>/g,' ').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&amp;/gi,'&').replace(/&nbsp;/gi,' ').replace(/\u00ad/g,'').replace(/\s+/g,' ').trim()
 let start=src.search(/\b(?:abstract|summary|background|objectives?)\b/i)
 if(start>=0&&start<3600)src=src.slice(start)
 const end=src.slice(360).search(/(?:[.!?]\s+|\s{2})(?:Key ?words|Trial registration|References|Introduction|INTRODUCTION|Acknowledg[e]?ments|Copyright|Conflict of interest)\b/)
 src=src.slice(0,end<0?8000:Math.min(8000,end+361))
 const blocks=['Aim & context','Study design','Results','Authors’ interpretation','Limitations']
 const tags=/\b(abstract|summary|background|importance|objectives?|aims?|purpose|methods?(?: and results)?|materials and methods|design, setting, and participants|interventions?|main outcomes and measures|results?|findings|conclusions?(?: and relevance)?|interpretation|limitations|funding)\b(?:\s*[:.—–-]\s*|\s+(?=[A-Z0-9]))/g
 const chunks:string[][]=blocks.map(()=>[]),all:string[]=[]
 let section=-1
 const normalized=src.replace(new RegExp(tags.source,"gi"),(m,x,offset)=>offset===0||/[.!?]\s$/.test(src.slice(0,offset))||m.includes(':')||x===x.toUpperCase()?'§'+x.toLowerCase()+'§':m)
 normalized.split('§').forEach((part,k)=>{
 if(k%2){section=/funding/.test(part)?5:/limitation/.test(part)?4:/conclu|interpret/.test(part)?3:/results?|findings/.test(part)?2:/method|design|intervention|outcome/.test(part)?1:/abstract|summary/.test(part)?-1:0;return}
 for(const sentence of part.split(/(?<=[.!?])\s+(?=[A-Z0-9(])/)){
 let s=sentence.trim()
 if(s.length<28||s.length>1100||section===5)continue
 all.push(s)
 let group=section
 if(group<0||group===0){
 if(/\b(?:limited by|limitation|cannot exclude|potential bias)\b/i.test(s))group=4
 else if(/\b(?:we conclude|our findings|these (?:results|findings)|suggests? that|in conclusion)\b/i.test(s))group=3
 else if(/\b(?:assigned|randomi[sz]ed|enrolled|recruited|we (?:analy[sz]ed|included|conducted|compared|searched)|primary (?:outcome|endpoint) was)\b/i.test(s)&&!/%|\bp\s*[=<>]/i.test(s))group=1
 else if(/%|\bp\s*[=<>]|\b(?:was associated|were associated|significant|we found|compared with|no difference|higher|lower)\b/i.test(s))group=2
 else group=0
 }
 chunks[group].push(s)
 }
 })
 if(all.length<2||!/[a-zA-Z]{3,} [a-zA-Z]{3,}/.test(src))throw Error('Too little readable English text. For a scan or a complex layout, paste the English abstract instead.')
 const rows=chunks.map((arr,i)=>{const pick=arr.slice(0,i===2?2:1)
 if(i===2){let safety=arr.find(s=>/adverse|harm|hospital admissions|serious events/i.test(s));if(safety&&!pick.includes(safety))pick.push(safety)}
 return {name:blocks[i],body:pick.join(' ')}}).filter(x=>x.body)
 if(rows.length===1) return {src,results:chunks[2],rows:[{name:'Selected passages',body:all.slice(0,3).join(' ')}]}
 return {src,results:chunks[2],rows}
}
