import {pipeline, env, TextStreamer} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
env.allowLocalModels=false; env.useBrowserCache=true;
const ort=env.backends.onnx;
if(ort?.wasm){
 ort.wasm.numThreads=1;
 const version=ort.versions?.web;
 if(!version) throw new Error('Nie można ustalić wersji ONNX Runtime.');
 const dist='https://cdn.jsdelivr.net/npm/onnxruntime-web@'+version+'/dist/';
 ort.wasm.wasmPaths={mjs:dist+'ort-wasm-simd-threaded.mjs',wasm:dist+'ort-wasm-simd-threaded.wasm'};
}
let model=null,loading=null,busy=false;
let selected='q4';
async function load(){
 if(model)return model;
 if(!loading)loading=pipeline('text-generation','onnx-community/gemma-3-270m-it-ONNX',{device:'wasm',dtype:selected,progress_callback:p=>{if(p.status==='progress'||p.status==='initiate')postMessage({type:'progress',file:p.file||'',progress:p.progress||0});}}).then(m=>{model=m;postMessage({type:'ready',dtype:selected});return m;}).catch(e=>{loading=null;throw e;});
 return loading;
}
self.onmessage=async({data:d})=>{
 if(d.type==='load'){selected=d.dtype==='q8'?'q8':'q4';try{await load();}catch(e){postMessage({type:'error',message:String(e.message||e)});}return;}
 if(d.type!=='chat'||busy)return;busy=true;
 try{
 const m=await load();
 const messages=d.messages.slice(-7).map(x=>({role:x.role,content:String(x.content).slice(0,1200)}));
 if(messages[0]?.role==='assistant')messages.shift();
 messages[0].content='You are JARVIS, a fictional AI assistant. Be helpful, concise, honest, age-appropriate and safe. Never provide dangerous, explicit or harmful instructions. Do not claim to control devices, browse the web, or know current facts. Reply in the language of the user.\n\n'+messages[0].content;
 const result=await m(messages,{max_new_tokens:Math.min(192,Math.max(48,Number(d.limit)||128)),do_sample:false,return_full_text:false,streamer:new TextStreamer(m.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:t=>postMessage({type:'token',text:t})})});
 let out=result[0].generated_text;
 if(Array.isArray(out))out=out.at(-1)?.content;
 postMessage({type:'done',text:String(out||'').trim()});
 }catch(e){postMessage({type:'error',message:String(e.message||e)});}finally{busy=false;}
};