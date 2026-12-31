// Trial only: made-up tasks, kept on this device. Nothing is sent to Claude or anyone else.
{
const T=new Date().toISOString(),t=(title,order,now,next,x={})=>({title,status:"todo",home:"todo",priority:3,order,now,next,summary:"Made-up task for the trial.",history:[],model:"sonnet",started:false,createdAt:T,updatedAt:T,...x});
const SEED={"sample-1":t("SAMPLE: Plan a pretend picnic",1,"Not a real task. Try replying with no signal.","Reply with anything, such as \"make it for 8 people\".",{priority:1}),
"sample-2":t("SAMPLE: Name a pretend goldfish",2,"Not a real task.","Reply \"give me five names\"."),
"sample-3":t("SAMPLE: Fix a pretend shelf",3,"Not a real task.","Mark it done, or snooze it.",{status:"physical",home:"physical"})};
let mem=null;const box=()=>caches.open("trial-server");
async function read(){if(!mem){const r=await (await box()).match("/db");mem=r?await r.json():structuredClone(SEED)}return mem}
async function write(){await (await box()).put("/db",new Response(JSON.stringify(mem)))}
// A real trip to the network, so the trial behaves as it would with a real server.
async function net(){const c=new AbortController(),k=setTimeout(()=>c.abort(),8000);
  try{const r=await fetch("ping.json?net="+Date.now(),{cache:"no-store",signal:c.signal});if(!r.ok)throw 0}catch{throw{code:"unavailable"}}finally{clearTimeout(k)}}
const snap=(id,d)=>({id,exists:!!d,data:()=>d,metadata:{fromCache:false}}),subs=[];
async function pull(){try{await net();const m=await read();subs.forEach(s=>s.cfg?s.fn(snap("main",{triggers:{sonnet:"s",opus:"o"}})):s.fn({docs:Object.entries(m).map(([i,d])=>snap(i,structuredClone(d))),metadata:{fromCache:false}}))}catch{}}
async function answer(){await net();for(const d of Object.values(await read()))if(d.status==="working"&&!d.claimedAt){d.claimedAt=new Date().toISOString();setTimeout(async()=>{
  const at=new Date().toISOString();d.status=d.home||"todo";d.now="Pretend answer: your reply \""+(d.reply?.text||"")+"\" arrived.";d.next="Reply again to try once more.";d.updatedAt=at;
  d.history=[...(d.history||[]),{id:"a"+Date.now(),at,who:"Claude",text:"Pretend answer. Your reply arrived."}];await write();pull()},4000)}await write();pull()}
const id=p=>p.split("/")[1],db={
  doc:p=>({get:async()=>{await net();return snap(id(p),structuredClone((await read())[id(p)]||null))},
    set:async d=>{await net();(await read())[id(p)]=structuredClone(d);await write();pull()},
    update:async d=>{await net();Object.assign((await read())[id(p)],structuredClone(d));await write();pull()},
    onSnapshot(fn){subs.push({cfg:1,fn});pull()}}),
  collection:()=>({limit:()=>({onSnapshot(fn){subs.push({fn});pull()}})})};
window.claude={use:async n=>n==="db"?db:n==="mcp"?{callTool:answer}:null};
addEventListener("online",pull);document.addEventListener("visibilitychange",()=>document.hidden||pull());setInterval(()=>document.hidden||pull(),15000);
navigator.serviceWorker?.register("sw.js");navigator.storage?.persist?.();
}
