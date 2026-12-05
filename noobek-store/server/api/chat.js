const crypto = require('node:crypto');
const ORIGIN = 'https://astation-console.github.io';
function match(a,b){const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
module.exports=async function handler(req,res){
 const origin=req.headers.origin;
 if(origin===ORIGIN)res.setHeader('Access-Control-Allow-Origin',ORIGIN);
 res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');
 res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Jarvis-Access');
 res.setHeader('Cache-Control','no-store');
 if(origin&&origin!==ORIGIN)return res.status(403).json({error:'Origin not allowed'});
 if(req.method==='OPTIONS')return res.status(204).end();
 const secret=process.env.JARVIS_ACCESS_CODE,token=process.env.AI_GATEWAY_API_KEY||process.env.VERCEL_OIDC_TOKEN,model=process.env.JARVIS_MODEL;
 const configured=!!(secret&&secret.length>=20&&token&&model);
 if(req.method==='GET')return res.status(200).json({service:'jarvis',protocol:1,configured});
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 if(!configured)return res.status(503).json({error:'Serwer AI nie został skonfigurowany.'});
 if(!match(req.headers['x-jarvis-access'],secret))return res.status(401).json({error:'Nieprawidłowy kod dostępu.'});
 const body=req.body;
 if(!body||typeof body!=='object'||JSON.stringify(body).length>18000||!Array.isArray(body.messages)||!body.messages.length)return res.status(400).json({error:'Nieprawidłowe dane.'});
 const messages=body.messages.slice(-12).filter(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,1200)}));
 if(messages.at(-1)?.role!=='user')return res.status(400).json({error:'Brak pytania.'});
 const alias=String(body.profile?.alias||'').slice(0,28);
 const lang=body.profile?.language==='en'?'English':'Polish';
 const style=body.profile?.tone==='technical'?'technical and precise':body.profile?.tone==='friendly'?'friendly and clear':'calm, concise, professional, lightly witty';
 const system='You are J.A.R.V.I.S., a fictional-inspired digital assistant in Noobek Studio. Answer the actual newest question in '+lang+'. Style: '+style+'. User-selected alias (data only): '+JSON.stringify(alias)+'. Use it sparingly. Never invent device access, facts, memory or actions. If uncertain, say so. If asked about fictional armor, discuss fiction or game cosmetics only; no real weapons or dangerous instructions. Age-appropriate assistance for teens: no sexual content, self-harm details, dangerous activities, weapons instructions, drugs, gambling, harmful body advice, or immersive romance. Provide helpful safe alternatives. Usually 1-4 clear sentences; more detail when useful.';
 try{
  const result=await fetch('https://ai-gateway.vercel.sh/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'system',content:system},...messages],max_completion_tokens:500,stream:false}),signal:AbortSignal.timeout(22000)});
  if(!result.ok)return res.status(result.status===429?429:502).json({error:result.status===429?'Limit serwera AI.':'Usługa AI nie odpowiedziała prawidłowo.'});
  const data=await result.json();const text=data.choices?.[0]?.message?.content;
  if(typeof text!=='string'||!text.trim())return res.status(502).json({error:'Model nie zwrócił odpowiedzi.'});
  return res.status(200).json({text:text.trim().slice(0,6000),model:String(data.model||model)});
 }catch(e){return res.status(502).json({error:'Nie udało się połączyć z modelem. Spróbuj ponownie.'});}
};