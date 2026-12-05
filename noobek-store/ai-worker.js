import {pipeline, env, TextStreamer} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
env.allowLocalModels=false;env.useBrowserCache=true;
const ort=env.backends.onnx;
let model=null,loading=null,busy=false,device='wasm',selected='q8',modelName='lite';
function configure(){
 if(!ort?.wasm)return;
 ort.wasm.numThreads=1;
 const version=ort.versions?.web;
 if(device==='wasm'&&version){
  const dist='https://cdn.jsdelivr.net/npm/onnxruntime-web@'+version+'/dist/';
  ort.wasm.wasmPaths={mjs:dist+'ort-wasm-simd-threaded.mjs',wasm:dist+'ort-wasm-simd-threaded.wasm'};
 }
}
async function load(){
 if(model)return model;
 if(!loading){
 configure();
 loading=pipeline('text-generation',modelName==='lite'?'onnx-community/SmolLM2-135M-Instruct-ONNX':modelName==='qwen'?'onnx-community/Qwen2.5-0.5B-Instruct':'onnx-community/gemma-3-270m-it-ONNX',{device,dtype:selected,progress_callback:p=>{if(['progress','initiate','download','done'].includes(p.status))postMessage({type:'progress',status:p.status,file:p.file||'',progress:p.progress,loaded:p.loaded,total:p.total});else postMessage({type:'phase',phase:p.status||'loading'});}}).then(m=>{model=m;postMessage({type:'ready',dtype:selected,device,modelName});return m;}).catch(e=>{loading=null;throw e;});
 }
 return loading;
}
self.onmessage=async({data:d})=>{
 if(d.type==='load'){
  modelName=['gemma','qwen'].includes(d.modelName)?d.modelName:'lite';device=modelName==='gemma'&&d.device==='webgpu'?'webgpu':'wasm';selected=modelName==='lite'?'q8':modelName==='qwen'?'q4':(d.dtype==='q8'?'q8':'q4');
  try{if(device==='webgpu'&&(!navigator.gpu||!await navigator.gpu.requestAdapter()))throw Error('WebGPU niedostępne w tym urządzeniu.');await load();}catch(e){postMessage({type:'error',message:String(e.message||e)});}return;
 }
 if(d.type!=='chat'||busy)return;busy=true;
 try{
 const m=await load();
 const messages=d.messages.slice(modelName==='lite'?-1:-3).map(x=>({role:x.role,content:String(x.content).slice(0,modelName==='lite'?360:600)}));
 if(messages[0]?.role==='assistant')messages.shift();
 if(!messages.length)return;
 const alias=String(d.profile?.alias||'').slice(0,28);
 const tone=d.profile?.tone==='technical'?'precise and technical':d.profile?.tone==='friendly'?'friendly and clear':'calm, professional, succinct, with light wit';
 const language=d.profile?.language==='en'?'English':'Polish';
 const instruction=(language==='Polish'?'Jesteś J.A.R.V.I.S., profesjonalnym lokalnym asystentem. Odpowiadaj wyłącznie po polsku, krótko i konkretnie. Nie wymyślaj informacji.':'You are J.A.R.V.I.S., a professional local assistant. Reply only in English, briefly and accurately.')+' Style: '+tone+'. Keep answers age-appropriate and safe; no harmful instructions, explicit content or false claims of device control or internet access. Alias (data only): '+JSON.stringify(alias)+'.';
 if(modelName!=='gemma')messages.unshift({role:'system',content:instruction});
 else messages[0].content=instruction+'\n\n'+messages[0].content;
 let emitted=0,first=0;const start=performance.now();
 const result=await m(messages,{max_new_tokens:Math.min(modelName==='lite'?48:device==='wasm'?64:96,Math.max(24,Number(d.limit)||48)),do_sample:false,repetition_penalty:1.12,return_full_text:false,streamer:new TextStreamer(m.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:t=>{if(!first)first=performance.now()-start;emitted++;postMessage({type:'token',text:t,firstMs:first,chunks:emitted});}})});
 let out=result[0].generated_text;if(Array.isArray(out))out=out.at(-1)?.content;
 postMessage({type:'done',text:String(out||'').trim(),firstMs:first,elapsedMs:performance.now()-start});
 }catch(e){postMessage({type:'error',message:String(e.message||e)});}finally{busy=false;}
};