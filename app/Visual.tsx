'use client'
import {useRef,useEffect} from 'react'
import {Download,ChartNoAxesCombined} from 'lucide-react'
import {figures,type Finding} from './figures'
function draw(c:HTMLCanvasElement,f:Finding|undefined,quote:string,title:string,source:string,width:number,exporting=false){
 const scale=2,w=Math.max(235,Math.floor(width)),pad=exporting?32:3,right=w-pad,span=w-2*pad
 const ink='#15383c',muted='#48616b',green='#00786c'
 const ctx=c.getContext('2d')!
 function render(paint:boolean){
 let y=pad+4
 function words(s:string,size:number,bold=false,color=ink,limit=span){
 ctx.font=(bold?'bold ':'')+size+'px Arial';ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='top'
 let line=''
 for(let word of s.split(/\s+/)){
 if(line&&ctx.measureText(line+' '+word).width>limit){if(paint)ctx.fillText(line,pad,y,limit);y+=size*1.4;line=''}
 line+=(line?' ':'')+word
 }
 if(paint)ctx.fillText(line,pad,y,limit);y+=size*1.4
 }
 function num(s:string,x:number,at:number,align:CanvasTextAlign='right',color=ink,size=16){
 ctx.font='bold '+size+'px Arial';ctx.textAlign=align;ctx.textBaseline='top';ctx.fillStyle=color;if(paint)ctx.fillText(s,x,at)
 }
 function rect(x:number,at:number,len:number,h:number,color:string){ctx.fillStyle=color;if(paint)ctx.fillRect(x,at,len,h)}
 if(exporting){words('BriefRounds   /   RESEARCH SNAPSHOT',16,true,green);y+=12;words(title,25,true);y+=12;words(source,15,false,muted);y+=22}
 if(f?.kind==='pair'){
 const max=Math.min(100,Math.max(5,Math.ceil(Math.max(+f.x,+f.y)/5)*5))
 for(const [a,v,color] of [[f.a,f.x,green],[f.b,f.y,'#647c9d']]){
 num(v+'%',right,y,'right',ink,17);words(a.charAt(0).toUpperCase()+a.slice(1),16,true,ink,span-82)
 y+=4;rect(pad,y,span,15,'#e2ebeb');rect(pad,y,span*Number(v)/max,15,color);y+=28
 }
 for(let j=0;j<=2;j++)num((max*j/2)+'%',pad+span*j/2,y,j===0?'left':j===1?'center':'right',muted,13)
 y+=32;words('Absolute gap   '+Number(Math.abs(+f.x- +f.y).toFixed(6))+' percentage points',16,true,green)
 }else if(f){
 words(f.metric+'   '+f.value+'   (95% CI '+f.low+'–'+f.high+')',17,true)
 y+=16
 const bound=Math.max(Math.abs(Math.log(+f.low)),Math.abs(Math.log(+f.high)))*1.28
 const pos=(v:number)=>pad+span*(.5+Math.log(v)/(2*bound))
 const l=pos(+f.low),r=pos(+f.high),point=pos(+f.value)
 rect(pad,y+22,span,1,'#b6c7c7');rect(w/2-1,y,2,48,'#91a8ac');rect(l,y+20,r-l,4,green)
 for(const t of [l,r])rect(t-1,y+14,2,16,green)
 rect(point-6,y+16,12,12,green)
 num('1',w/2,y+52,'center',muted,13);y+=78
 words('Log scale  ·  Vertical line = no difference',13,false,muted)
 }else{rect(pad,y,44,4,green);y+=18;words(quote,19,true)}
 if(exporting){y+=18;if(f){words(f.sentence,17);y+=18}words('Automated extract • Verify group labels, outcomes and values against the original paper.',14,false,muted)}
 return Math.ceil(y+pad)
 }
 const h=render(false);c.width=w*scale;c.height=h*scale;ctx.scale(scale,scale);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);render(true)
}
function Panel({f,quote,title,source}:{f?:Finding,quote:string,title:string,source:string}){
 const ref=useRef<HTMLCanvasElement>(null),preview=useRef<HTMLDialogElement>(null),img=useRef<HTMLImageElement>(null),link=useRef<HTMLAnchorElement>(null)
 useEffect(()=>{const el=ref.current!;const resize=()=>draw(el,f,quote,title,source,el.parentElement!.clientWidth)
 const ro=new ResizeObserver(resize);ro.observe(el.parentElement!);resize();return()=>ro.disconnect()},[f,quote,title,source])
 function download(){const canvas=document.createElement('canvas');draw(canvas,f,quote,title,source,760,true);const data=canvas.toDataURL('image/png');img.current!.src=data;link.current!.href=data;preview.current!.showModal()}
 return <figure className="finding"><div className="fighead"><b>{f?.kind==='pair'?'Group comparison':f?'Effect estimate':'Key passage'}</b><button onClick={download} title="Save figure with citation"><Download size={16}/>PNG</button></div>
 {f&&<figcaption>{f.sentence}</figcaption>}
 <div><canvas ref={ref} role="img" aria-label={f?.sentence||quote}/></div>
 {!f&&<small>No unambiguous chart data detected. This card highlights an original passage.</small>}<dialog ref={preview} className="export"><div className="fighead"><a ref={link} download="BriefRounds.png">Download PNG</a><button onClick={()=>preview.current?.close()}>Close</button></div><img ref={img} alt="Figure with article citation"/><small>You can also right-click or press and hold the image to save it.</small></dialog></figure>
}
export default function Visual({results,rows,title,source,url}:{results:string[],rows:{name:string,body:string}[],title:string,source:string,url:string}){
 const charts=figures(results),quote=(rows.find(r=>r.name==='Authors’ interpretation')||rows.find(r=>r.name==='Results')||rows[0])?.body
 return <div className="visual"><h3><ChartNoAxesCombined size={21}/> Findings at a glance</h3>
 {(charts.length?charts:[undefined]).map((f,i)=><Panel key={i} f={f} quote={quote} title={title} source={[source,url].filter(Boolean).join(' · ')}/>)}</div>
}
