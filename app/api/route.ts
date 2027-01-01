import {getDb} from "../../db";
import {requests} from "../../db/schema";
import {like} from "drizzle-orm";
export async function GET(req:Request){
 const time=new URL(req.url).searchParams.get("time")||""
 if(!/^\d{4}-\d\d-\d\dT\d\d$/.test(time))return Response.json([], {status:400})
 return Response.json((await getDb().select({slot:requests.slot}).from(requests).where(like(requests.slot,time+"-%"))).map(x=>Number(x.slot?.slice(-1))),{headers:{"Cache-Control":"no-store"}})
}
export async function POST(req:Request){
 const data=await req.json(),{time,table,guests,name,items}=data
 const id=crypto.randomUUID()
 const bad=()=>Response.json({}, {status:400})
 if(!name?.trim()||JSON.stringify(data).length>8000)return bad()
 if(time){
 if(!/^\d{4}-\d\d-\d\dT(0[89]|1\d|20)$/.test(time)||!(Date.parse(time+":00:00+03:00")>Date.now())||![1,2,3,4,5,6].includes(table)||!(guests>=1&&guests<=[2,2,4,4,6,6][table-1]))return bad()
 }else if(!Array.isArray(items)||!items.length)return bad()
 const saved=await getDb().insert(requests).values({id,slot:time?time+"-"+table:null,details:JSON.stringify({...data,created:new Date()})}).onConflictDoNothing().returning()
 return Response.json({id},{status:saved.length?201:409})
}
