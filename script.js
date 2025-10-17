<script type="module">
import { QBANK } from './questions.js';

/** === API CONFIG (cole aqui sua URL /exec do Apps Script) === */
const API_URL = 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE'; // ex.: https://script.google.com/macros/s/AKfycb.../exec
const USE_POST = true; // se tiver problema de CORS, mude para false (usa GET fallback)

const STORAGE_KEY = 'hacka_show_milhao_timer_v1';
const PRIZES = [1000000,500000,250000,125000,64000,32000,16000,8000,4000,2000,1000,500,300,200,100];
const LEVELS = 15;
const POWERS_LIMIT = { skip:2, fifty:2, expert:1 };
const QUESTION_TIME_MS = 60_000; // 1 minuto

const $=(s,r=document)=>r.querySelector(s);
const elHome=$('#home'), elGame=$('#game'), elFinal=$('#final');
const btnPlayHome=$('#btnPlayHome'), btnPlayTop=$('#btnPlayTop'), resumeHint=$('#resumeHint'), muteToggle=$('#muteToggle');

const progressFill=$('#progressFill'), progressText=$('#progressText'), starsEl=$('#stars');
const timerText=$('#timerText'), timerFill=$('#timerFill');

const criterionHeader=$('#criterionHeader span'), criterionDesc=$('#criterionDesc'), questionText=$('#questionText'), optionsEl=$('#options'), feedbackEl=$('#feedback');
const btnNext=$('#btnNext'), btnRestart=$('#btnRestart');

const ladderEl=$('#ladder'), coinBox=$('#coinBox'), bestText=$('#bestText');
const powerSkip=$('#powerSkip'), power5050=$('#power5050'), powerExpert=$('#powerExpert');
const countSkip=$('#countSkip'), count5050=$('#count5050'), countExpert=$('#countExpert');

const finalTitle=$('#finalTitle'), finalCoins=$('#finalCoins'), finalStars=$('#finalStars'), btnReplay=$('#btnReplay');

const heroArea=$('#heroArea'), heroForm=$('#heroForm'), heroStatus=$('#heroStatus'), leaderboardEl=$('#leaderboard');
const fName=$('#fName'), fSchool=$('#fSchool'), fGrade=$('#fGrade'), totalTimePretty=$('#totalTimePretty');

const state={
  muted:false, level:1, coins:0, bestLevel:1, bestCoins:0,
  currentQuestion:null, run:[], answered:false, finished:false,
  powers:{...POWERS_LIMIT}, fiftyApplied:false,
  // timer/tempo total
  timerLeft: QUESTION_TIME_MS, timerTick: null, startedAt: 0, totalMs:0,
  runId: ''
};

let audioCtx=null;
function playTone(freq=440,type='sine',duration=.12,gain=.06){
  if(state.muted) return;
  audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  const osc=audioCtx.createOscillator(), g=audioCtx.createGain();
  osc.type=type; osc.frequency.value=freq; g.gain.value=gain; osc.connect(g); g.connect(audioCtx.destination); osc.start();
  setTimeout(()=>{g.gain.exponentialRampToValueAtTime(0.0001,audioCtx.currentTime+.08);},duration*600);
  setTimeout(()=>osc.stop(),duration*1000);
}
const sClick=()=>playTone(600,'sine',.06,.035);
const sRight=()=>playTone(880,'triangle',.15,.08);
const sWrong=()=>playTone(220,'sawtooth',.18,.06);

function saveProgress(){localStorage.setItem(STORAGE_KEY,JSON.stringify({
  muted:state.muted,level:state.level,coins:state.coins,bestLevel:state.bestLevel,bestCoins:state.bestCoins,
  run:state.run,finished:state.finished,powers:state.powers,totalMs:state.totalMs,runId:state.runId
}));}
function loadProgress(){try{const raw=localStorage.getItem(STORAGE_KEY);return raw?JSON.parse(raw):null;}catch(e){return null}}
function clearProgress(){localStorage.removeItem(STORAGE_KEY);}

function showStage(el){[elHome,elGame,elFinal].forEach(s=>s.classList.remove('active'));el.classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
function setupStars(){starsEl.innerHTML='';for(let i=0;i<3;i++){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.innerHTML='<path fill="currentColor" d="M12 17.27 18.18 21l-1.64-7L22 9.24l-7.19-.62L12 2 9.19 8.62 2 9.24l5.46 4.76L5.82 21z"/>';starsEl.appendChild(svg);}}
function updateStars(){const p=(state.level-1)/LEVELS;const on=p>=.99?3:p>=.66?2:p>=.33?1:0;[...starsEl.children].forEach((s,i)=>s.classList.toggle('on',i<on));}
function buildLadder(){ladderEl.innerHTML='';for(let i=0;i<LEVELS;i++){const lvl=LEVELS-i;const prize=PRIZES[i].toLocaleString('pt-BR');const div=document.createElement('div');div.className='step'+(lvl===state.level?' active':'')+(i===0?' top':'');div.innerHTML=`<b>${String(lvl).padStart(2,'0')}</b> <span>${prize} 💰</span>`;ladderEl.appendChild(div);}}
function updateLadderActive(){[...ladderEl.children].forEach((step,idx)=>{const lvl=LEVELS-idx;step.classList.toggle('active',lvl===state.level);});}
function updateProgress(){
  const pct=Math.round(((state.level-1)/LEVELS)*100);
  progressFill.style.width=pct+'%'; progressText.textContent=`Nível ${state.level}/${LEVELS}`;
  coinBox.textContent=state.coins.toLocaleString('pt-BR');
  bestText.textContent=`Seu melhor: nível ${state.bestLevel}/${LEVELS} — ${state.bestCoins.toLocaleString('pt-BR')} HackaCoins`;
  countSkip.textContent='x'+state.powers.skip; count5050.textContent='x'+state.powers.fifty; countExpert.textContent='x'+state.powers.expert;
  powerSkip.disabled=state.powers.skip<=0||state.answered;
  power5050.disabled=state.powers.fifty<=0||state.fiftyApplied||state.answered;
  powerExpert.disabled=state.powers.expert<=0||state.answered;
  updateStars(); updateLadderActive();
}

/* ====== TIMER ====== */
function mmss(ms){const s=Math.ceil(ms/1000);const m=Math.floor(s/60);const ss=String(s%60).padStart(2,'0');return `${String(m).padStart(2,'0')}:${ss}`;}
function startTimer(){
  stopTimer();
  state.timerLeft = QUESTION_TIME_MS;
  state.startedAt = Date.now();
  updateTimerUI();
  state.timerTick = setInterval(()=>{
    const elapsed = Date.now() - state.startedAt;
    state.timerLeft = Math.max(0, QUESTION_TIME_MS - elapsed);
    updateTimerUI();
    if(state.timerLeft<=0){ stopTimer(); onTimeout(); }
  }, 100);
}
function stopTimer(){ if(state.timerTick){ clearInterval(state.timerTick); state.timerTick=null; } }
function updateTimerUI(){
  timerText.textContent = `⏱️ ${mmss(state.timerLeft)}`;
  timerFill.style.width = (100 * (state.timerLeft/QUESTION_TIME_MS))+'%';
}
function consumeTimeForThisQuestion(){
  const spent = Math.min(QUESTION_TIME_MS, QUESTION_TIME_MS - state.timerLeft);
  state.totalMs += Math.max(0, spent);
}

/* ====== SELEÇÃO DE QUESTÕES ====== */
function sample(arr,n){const pool=[...arr],pick=[];while(pick.length<n&&pool.length){pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);}return pick;}
function pickRun(){
  const easy=QBANK.filter(q=>q.difficulty==='easy');
  const med =QBANK.filter(q=>q.difficulty==='med');
  const hard=QBANK.filter(q=>q.difficulty==='hard');
  let sel=[...sample(easy,5),...sample(med,5),...sample(hard,5)];
  if(sel.length<15){const rest=QBANK.filter(q=>!sel.includes(q));sel=[...sel,...sample(rest,15-sel.length)];}
  return sel.sort(()=>Math.random()-.5);
}

/* ====== RENDER ====== */
function renderQuestion(){
  const q=state.run[state.level-1];
  state.currentQuestion=q; state.answered=false; state.fiftyApplied=false;
  criterionHeader.textContent=`Critério: ${q.criterio}`; criterionDesc.textContent=q.desc; questionText.textContent=q.q;
  feedbackEl.style.display='none'; feedbackEl.textContent=''; btnNext.disabled=true;

  optionsEl.innerHTML='';
  q.opts.forEach((text,i)=>{
    const b=document.createElement('button');
    b.className='option'; b.innerHTML=`<strong>${String.fromCharCode(65+i)})</strong> ${text}`; b.dataset.index=i;
    b.addEventListener('click',()=>{
      if(state.answered) return; state.answered=true; stopTimer(); consumeTimeForThisQuestion();
      const correct=(i===q.answer);
      [...optionsEl.children].forEach((bb,j)=>{bb.disabled=true; if(j===q.answer) bb.classList.add('correct'); if(j===i&&!correct) bb.classList.add('wrong');});
      feedbackEl.style.display='block';
      const fb=(q.feedback && q.feedback[i])?q.feedback[i]:(q.explain||'Confira a rubrica deste critério.');
      feedbackEl.textContent=fb;
      if(correct){
        sRight(); btnNext.disabled=false;
        const idxFromTop=LEVELS-state.level; const prize=Math.round(PRIZES[idxFromTop]/15); state.coins+=prize;
      }else{
        sWrong(); btnNext.disabled=true;
        if(state.level>state.bestLevel) state.bestLevel=state.level-1;
        if(state.coins>state.bestCoins) state.bestCoins=state.coins;
        setTimeout(()=>gameOver(false),1200);
      }
      updateProgress(); saveProgress();
    });
    optionsEl.appendChild(b);
  });

  updateProgress();
  startTimer();
}

function onTimeout(){
  if(state.answered) return;
  state.answered = true;
  consumeTimeForThisQuestion();
  [...optionsEl.children].forEach(bb=>bb.disabled=true);
  feedbackEl.style.display='block';
  feedbackEl.textContent = '⏱️ Tempo esgotado! Você volta ao início. Dica: use Pular ou 50/50 quando estiver em dúvida.';
  sWrong();
  if(state.level>state.bestLevel) state.bestLevel=state.level-1;
  if(state.coins>state.bestCoins) state.bestCoins=state.coins;
  updateProgress(); saveProgress();
  setTimeout(()=>gameOver(false),900);
}

/* ====== PODERES ====== */
function useSkip(){ if(state.powers.skip<=0||state.answered) return; state.powers.skip--; sClick(); stopTimer(); consumeTimeForThisQuestion();
  if(state.level<LEVELS){state.level++; renderQuestion(); saveProgress();} else {gameOver(false);} }
function use5050(){
  if(state.powers.fifty<=0||state.fiftyApplied||state.answered) return;
  state.powers.fifty--; state.fiftyApplied=true; sClick();
  const q=state.currentQuestion; const n=q.opts.length;
  const allIdx=[...Array(n).keys()]; const wrongIdx=allIdx.filter(i=>i!==q.answer);
  const toHide=wrongIdx.sort(()=>Math.random()-.5).slice(0,2);
  [...optionsEl.children].forEach((btn,i)=>{ if(toHide.includes(i)){btn.disabled=true; btn.style.opacity=.35;} });
  feedbackEl.style.display='block'; feedbackEl.textContent='50/50 aplicado: duas alternativas foram eliminadas.';
  updateProgress(); saveProgress();
}
function useExpert(){
  if(state.powers.expert<=0||state.answered) return;
  state.powers.expert--; sClick();
  const q=state.currentQuestion; const hint=q.hint || `Pense no que a rubrica valoriza aqui: ${q.desc}`;
  feedbackEl.style.display='block'; feedbackEl.textContent=`Dica do Especialista: ${hint}`;
  updateProgress(); saveProgress();
}

/* ====== FLUXO ====== */
function startGame(resume=false){
  stopTimer();
  if(!resume){
    state.level=1; state.coins=0; state.finished=false; state.run=pickRun();
    state.powers={...POWERS_LIMIT}; state.totalMs=0; state.runId = 'run_'+Math.random().toString(36).slice(2,10);
  }
  setupStars(); buildLadder(); updateProgress(); showStage(elGame); renderQuestion(); saveProgress();
}
function nextLevel(){ stopTimer();
  if(state.level<LEVELS){ state.level++; renderQuestion(); saveProgress(); }
  else{ state.coins=PRIZES[0]; if(state.bestLevel<LEVELS) state.bestLevel=LEVELS; if(state.bestCoins<state.coins) state.bestCoins=state.coins; gameOver(true); }
}
function gameOver(won){
  stopTimer();
  state.finished=true; saveProgress();
  finalCoins.textContent=state.coins.toLocaleString('pt-BR');
  const stars=state.level===LEVELS?'★ ★ ★':(state.level>10?'★ ★ ☆':state.level>5?'★ ☆ ☆':'☆ ☆ ☆');
  finalStars.textContent=stars;
  finalTitle.textContent=won?'🏆 Você venceu o Desafio das Rubricas!':'Fim de jogo! Continue treinando e tente outra vez.';
  showStage(elFinal);

  // Sala dos Heróis
  const pretty = mmss(state.totalMs);
  totalTimePretty.textContent = pretty;
  heroArea.style.display = (won && state.coins===1000000) ? 'block' : 'none';
  if (heroArea.style.display==='block') { loadLeaderboard(); }
}
function resetAll(){ stopTimer(); clearProgress(); state.muted=false; state.level=1; state.coins=0; state.bestLevel=1; state.bestCoins=0; state.run=[]; state.finished=false; state.powers={...POWERS_LIMIT}; state.totalMs=0; state.runId=''; showStage(elHome); }

/* ====== EVENTS ====== */
btnPlayHome.addEventListener('click',()=>{sClick();startGame(false);});
btnPlayTop .addEventListener('click',()=>{sClick();startGame(false);});
btnNext.addEventListener('click',()=>{sClick();nextLevel();});
btnRestart.addEventListener('click',()=>{sClick();resetAll();});
btnReplay.addEventListener('click',()=>{sClick();startGame(false);});

powerSkip .addEventListener('click',useSkip);
power5050.addEventListener('click',use5050);
powerExpert.addEventListener('click',useExpert);

muteToggle.addEventListener('change',()=>{state.muted=muteToggle.checked;saveProgress();sClick();});

/* ====== HERO FORM + LEADERBOARD ====== */
async function postJSON(url, payload){
  if (USE_POST){
    const res = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    return await res.json();
  } else {
    const p = new URLSearchParams({ action:'register', name:payload.name, school:payload.school, grade:payload.grade, time_ms:String(payload.time_ms), score:String(payload.score), run_id:payload.run_id });
    const res = await fetch(url + '?' + p.toString());
    return await res.json();
  }
}
async function getLeaderboard(top=10){
  const res = await fetch(`${API_URL}?action=leaderboard&top=${top}`);
  return await res.json();
}

heroForm?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const name = fName.value.trim(), school = fSchool.value.trim(), grade = fGrade.value.trim();
  if(!name || !school || !grade) return heroStatus.textContent='Preencha todos os campos.';
  heroStatus.textContent='Enviando...';
  try{
    const out = await postJSON(API_URL, { name, school, grade, time_ms: state.totalMs, score: state.coins, run_id: state.runId });
    if(out.ok){
      heroStatus.textContent = '✅ Registro enviado! Boa!';
      await loadLeaderboard();
    }else{
      heroStatus.textContent = '❌ Erro: ' + (out.error || 'falha ao enviar');
    }
  }catch(err){
    heroStatus.textContent = '❌ Falha de rede: ' + String(err);
  }
});

async function loadLeaderboard(){
  leaderboardEl.innerHTML = 'Carregando...';
  try{
    const data = await getLeaderboard(10);
    if(!data.ok){ leaderboardEl.innerHTML = '<li>Erro ao carregar ranking.</li>'; return; }
    if(!data.items.length){ leaderboardEl.innerHTML = '<li>Ainda sem heróis. Seja o(a) primeiro(a)! 🚀</li>'; return; }
    leaderboardEl.innerHTML = '';
    data.items.forEach((it,i)=>{
      const li = document.createElement('li');
      li.textContent = `${String(i+1).padStart(2,'0')} — ${it.name} • ${it.school} • ${it.grade} — ⏱️ ${it.time_readable}`;
      leaderboardEl.appendChild(li);
    });
  }catch(err){
    leaderboardEl.innerHTML = '<li>Falha ao carregar ranking.</li>';
  }
}
$('#btnReloadLb')?.addEventListener('click', loadLeaderboard);

/* ====== Resume ====== */
(function init(){
  const saved=loadProgress();
  if(saved){
    Object.assign(state,{
      muted:!!saved.muted, level:saved.level||1, coins:saved.coins||0, bestLevel:saved.bestLevel||1, bestCoins:saved.bestCoins||0,
      run:Array.isArray(saved.run)&&saved.run.length===LEVELS?saved.run:pickRun(), finished:!!saved.finished, powers:saved.powers||{...POWERS_LIMIT},
      totalMs:saved.totalMs||0, runId: saved.runId || ''
    });
    muteToggle.checked=state.muted;
    if(!state.finished){ resumeHint.style.display='inline-flex'; resumeHint.addEventListener('click',()=>{sClick();startGame(true);}); }
  }
})();
</script>
