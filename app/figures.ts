type Pair={kind:'pair',a:string,b:string,x:string,y:string}
type Interval={kind:'interval',metric:string,low:string,high:string,value:string}
export type Finding=(Pair|Interval)&{sentence:string}
export function figures(sentences:string[]){
 const found:Finding[]=[]
 for(const sentence of sentences){
 const s=sentence.replace(/(\d)·(?=\d)/g,'$1.').replace(/\s+/g,' ')
 const rr=/\b((?:(?:adjusted|unadjusted|pooled) )?(?:hazard ratio|relative risk|risk ratio|odds ratio|[a-z]?(?:RR|HR|OR)))\b[ ,:=]*(\d+(?:\.\d+)?)\s*[,;(\[]+\s*95\s*%\s*(?:CI|confidence interval)\s*[,;:=\[(]*\s*(\d+(?:\.\d+)?)\s*(?:to|[-–—−])\s*(\d+(?:\.\d+)?)(?![.\d]*\d|\s*%)/gi
 for(const m of s.matchAll(rr)){
 const [,metric,value,low,high]=m
 if(!/^(?:(?:adjusted|unadjusted|pooled) )?(?:hazard ratio|relative risk|risk ratio|odds ratio|[aA]?(?:RR|HR|OR))$/.test(metric)&&!/(?:ratio|relative risk)/i.test(metric))continue
 if(+low>0&&+low<=+value&&+value<=+high&&+low<+high&&Number.isFinite(+high))found.push({kind:'interval',metric,value,low,high,sentence})
 }
 const pct=s.replace(/\b95\s*%\s*(?:CI|confidence interval)/gi,'CI')
 if((pct.match(/%/g)||[]).length!==2||/\b(?:baseline|increased by|decreased by|reduction of|power|sample size)\b/i.test(pct))continue
 const tail=/(?<![\d.,+<>−–-])(\d+(?:\.\d+)?)\s*%\s+(?:in|with|among|for|of) (?:the )?([a-z0-9][\w+/-]*(?: [\w+/-]+){0,4}?) (?:group|arm|cohort)\b\s*,?\s*(?:and|vs\.?|versus|compared (?:with|to))\s+(\d+(?:\.\d+)?)\s*%\s+(?:in|with|among|for|of) (?:the )?([a-z0-9][\w+/-]*(?: [\w+/-]+){0,4}?) (?:group|arm|cohort)\b/i.exec(pct)
 const lead=/(?:\bin the |\bamong the |\bthe )([\w+/-]+(?: [\w+/-]+){0,3}?) (?:group|arm)\s*[: ,]*(?:was |had |at )?(\d+(?:\.\d+)?)\s*%\s*,?\s*(?:and|vs\.?|versus|compared (?:with|to))\s+(?:in )?(?:the )?([\w+/-]+(?: [\w+/-]+){0,3}?) (?:group|arm)\s*[: ,]*(?:was |had |at )?(\d+(?:\.\d+)?)\s*%/i.exec(pct)
 if(!tail&&!lead)continue
 const [x,a,y,b]=tail?tail.slice(1):[lead![2],lead![1],lead![4],lead![3]]
 if(+x<=100&&+y<=100&&a.toLowerCase()!==b.toLowerCase())found.push({kind:'pair',a,b,x,y,sentence})
 }
 return found.slice(0,6)
}
