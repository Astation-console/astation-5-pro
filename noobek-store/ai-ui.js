(()=>{
if(new URLSearchParams(location.search).get('app')!=='jarvis')return;
const panel=document.createElement('div');panel.className='panel';panel.innerHTML='<div class="tag">NEURAL CORE · GEMMA 3 270M</div><p id="ai-status" role="status">Rdzeń nieaktywny. Pobranie modelu: około 330 MB lub więcej z bibliotekami. Użyj Wi-Fi.</p><progress id="ai-progress" max="100" value="0" style="width:100%" hidden></progress><button id="activate">Aktywuj AI</button><div class="row"><button id="reset-ai" class="secondary">Nowa rozmowa</button><button id="stop-ai" class="secondary" disabled>Zatrzymaj</button></div><p class="note">Rozmowy AI są przechowywane tylko w pamięci bieżącej sesji. Model jest mały i może podawać błędne informacje.</p>';
document.querySelector('#app .chat').before(panel);
const status=document.querySelector('#ai-status'),progress=document.querySelector('#ai-progress'),activate=document.querySelector('#activate'),stop=document.querySelector('#stop-ai'),reset=document.querySelector('#reset-ai');
let worker=null,ready=false,busy=false,history=[],bubble=null,stream='';
const setStatus=t=>{status.textContent=t;status.style.overflowWrap='anywhere';document.querySelector('.status').textContent=t.startsWith('Błąd')?'BŁĄD RDZENIA':t.startsWith('Pobieranie')?'INICJALIZACJA RDZENIA':t};
function end(){busy=false;stop.disabled=true;document.querySelector('#form button').disabled=false;}
function close(){worker?.terminate();worker=null;ready=false;activate.disabled=false;activate.textContent='Aktywuj AI';progress.hidden=true;end();}
function start(){if(worker)return;activate.disabled=true;setStatus('Pobieranie i inicjalizacja rdzenia…');progress.hidden=false;try{worker=new Worker('ai-worker.js?v=21',{type:'module'});}catch(e){close();setStatus('Nie można uruchomić AI w tej przeglądarce.');return;}
worker.onerror=()=>{close();setStatus('Nie udało się uruchomić modelu. Spróbuj w Safari lub na komputerze.');};
worker.onmessage=({data:d})=>{
 if(d.type==='progress'){progress.value=d.progress;setStatus('Pobieranie: '+d.file+' '+Math.round(d.progress)+'%');}
 if(d.type==='ready'){ready=true;progress.hidden=true;setStatus('AI GOTOWE · TRYB LOKALNY');activate.textContent='AI aktywne';}
 if(d.type==='token'&&bubble){stream+=d.text;bubble.textContent=stream;chat.scrollTop=chat.scrollHeight;}
 if(d.type==='done'){const t=(d.text||stream).trim()||'Model nie wygenerował odpowiedzi. Spróbuj ponownie.';if(bubble)bubble.textContent=t;history.push({role:'assistant',content:t});bubble=null;setStatus('AI GOTOWE · TRYB LOKALNY');end();if(spoken&&'speechSynthesis' in window){const s=new SpeechSynthesisUtterance(t);s.lang='pl-PL';speechSynthesis.cancel();speechSynthesis.speak(s);}}
 if(d.type==='error'){if(bubble)bubble.textContent='Nie udało się wygenerować odpowiedzi.';bubble=null;if(history.at(-1)?.role==='user')history.pop();close();setStatus('Błąd modelu: '+String(d.message).slice(0,400));}
};worker.postMessage({type:'load'});}
activate.onclick=start;stop.onclick=()=>{if(bubble)bubble.textContent='Generowanie zatrzymane.';bubble=null;if(history.at(-1)?.role==='user')history.pop();close();setStatus('AI zatrzymane. Możesz aktywować ponownie.');};
reset.onclick=()=>{if(busy)stop.click();history=[];chat.replaceChildren();message('Nowa rozmowa.');};
const toolsRun=run;
run=function(t){t=t.trim();if(!t)return;const q=t.toLowerCase();if(/^(która godzina\??|godzina\??|jaka data\??|data\??|pokaż notatki|pomoc|oblicz\s|zapisz[: ]|notatka[: ])/i.test(q)){toolsRun(t);return;}if(!ready){message(t,'user');answer('Aby rozmawiać z prawdziwym modelem, wybierz Aktywuj AI i poczekaj na gotowość.');return;}if(busy)return;message(t,'user');history.push({role:'user',content:t.slice(0,1200)});bubble=document.createElement('div');bubble.className='msg';bubble.textContent='Analizuję…';chat.append(bubble);stream='';busy=true;stop.disabled=false;document.querySelector('#form button').disabled=true;setStatus('GENEROWANIE ODPOWIEDZI…');worker.postMessage({type:'chat',messages:history.slice(-7)});};
})();