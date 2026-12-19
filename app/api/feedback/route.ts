import {getDb} from '../../../db'
import {feedback} from '../../../db/schema'
export async function POST(req:Request){
 const bad=()=>new Response(null,{status:400})
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>5000)return bad()
 const data=await req.json().catch(()=>null) as typeof feedback.$inferInsert | null
 if(!data)return bad()
 const {rating,again,item,topic,note}=data
 if(![1,2,3,4,5].includes(rating)||![item,again,topic].every(x=>typeof x==='string'&&x.trim()&&x.length<=100)||typeof note!=='string'||note.length>400)return bad()
 await getDb().insert(feedback).values({submitted:new Date().toISOString(),item,rating,again,topic,note})
 return Response.json({saved:true})
}
