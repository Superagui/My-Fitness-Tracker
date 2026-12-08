document.head.insertAdjacentHTML('beforeend','<style>details>summary{list-style:none;cursor:pointer}details>summary::-webkit-details-marker{display:none}details[open]>summary{margin-bottom:6px}.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}</style>');
const PT={Hypertrophy:['#3b82f6','8–12','1–3'],Strength:['#ef4444','3–6','1–2'],Power:['#f59e0b','1–5','3–4'],Deload:['#94a3b8','8–12','4+'],Peak:['#a855f7','1–3','0–1'],Maintenance:['#0d9467','6–10','2–3'],Other:['#64748b','','']};
const fdt=d=>d.toLocaleDateString(undefined,{day:'numeric',month:'short'});
function addDays(ds,n){const d=new Date(ds+'T12:00');d.setDate(d.getDate()+n);return d}
function plan(){if(!S.plan)S.plan={start:key(new Date()),phases:[]};return S.plan}
function setPl(k,v){plan()[k]=v;save();R()}
function setP(i,k,v){const p=plan().phases[i];if(k==='w'||k==='d'||k==='m')v=Math.max(1,Math.round(+v)||1);else if(k==='dl'||k==='rp')v=Math.max(0,+v||0);
if(k==='t'&&p.r===PT[p.t][1]&&p.i===PT[p.t][2]){p.r=PT[v][1];p.i=PT[v][2]}p[k]=v;save();R()}
function addP(){const t='Hypertrophy',a=plan().phases;a.push({n:'New phase',t,w:6,d:5,m:60,r:PT[t][1],i:PT[t][2],fc:'',nt:''});ui.po=a.length-1;save();R()}
function dupP(i){const a=plan().phases;a.splice(i+1,0,{...a[i],vt:{...(a[i].vt||{})},n:a[i].n+' (copy)'});ui.po=i+1;save();R()}
function mvP(i,dx){const a=plan().phases,j=i+dx;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];ui.po=j;save();R()}
function delP(i){plan().phases.splice(i,1);ui.po=-1;save();R()}
function planView(){const pl=plan(),ph=pl.phases,tw=ph.reduce((a,p)=>a+p.w,0),W=Math.max(52,tw),
wk=Math.floor((new Date(key(new Date())+'T12:00')-new Date(pl.start+'T12:00'))/604800000)+1;
let c=0,cur=null;const rows=ph.map(p=>{const s=c;c+=p.w;if(wk>s&&wk<=c)cur={p,i:wk-s};return{p,s}});
let status=!ph.length?'No phases yet. Add your first one below.':cur?`Week ${cur.i} of ${cur.p.w} · ${esc(cur.p.n)}${wvT(cur.p,cur.i)}`:wk<1?`Plan starts in ${1-wk} week${wk<0?'s':''}`:'Plan finished';
const x=w=>w/W*320;
let svg='<svg viewBox="0 0 320 62" width="100%" role="img" aria-label="Yearly timeline">'+rows.map(({p,s})=>`<rect x="${x(s)+.5}" y="8" width="${Math.max(2,x(p.w)-1)}" height="30" rx="3" style="fill:${PT[p.t][0]}"/>`).join('')
+[1,13,26,39,W].map((w,i,a)=>`<text x="${x(w-1)}" y="56" text-anchor="${i===a.length-1?'end':'start'}" style="font:10px system-ui,sans-serif;fill:var(--mut)">wk ${w}</text>`).join('')
+(wk>=1&&wk<=W?`<line x1="${x(wk-.5)}" x2="${x(wk-.5)}" y1="2" y2="44" style="stroke:var(--tx);stroke-width:2"/>`:'')+'</svg>';
const used=[...new Set(ph.map(p=>p.t))];
const F=(l,i,k,v,w,n)=>`<div${w?' class="w"':''}><label>${l}</label><input ${n?'type="number" inputmode="numeric" ':''}value="${esc(v)}" onchange="setP(${i},'${k}',this.value)"></div>`;
let h=`<div class="card"><div class="row"><div><div class="big" style="font-size:22px">${status}</div><div class="mut">${tw} of ${W} weeks planned${W>tw?' · '+(W-tw)+' unplanned':''}</div></div></div>${svg}<div class="chips">${used.map(t=>`<span class="mut"><span style="color:${PT[t][0]}">●</span> ${t}</span>`).join('')}</div><div class="f"><div class="w"><label>Plan start date</label><input type="date" value="${pl.start}" onchange="setPl('start',this.value)"></div></div></div>`;
rows.forEach(({p,s},i)=>{const a=fdt(addDays(pl.start,s*7)),b=fdt(addDays(pl.start,(s+p.w)*7-1));
h+=`<details class="card" ${ui.po===i?'open':''} ontoggle="if(this.open)ui.po=${i};else if(ui.po===${i})ui.po=-1"><summary><div class="row"><b><span style="color:${PT[p.t][0]}">●</span> ${esc(p.n)}</b><span class="mut">${p.w} wk</span></div><div class="mut">${p.t} · ${a} – ${b} · ${p.d}×${p.m} min</div></summary>
<div class="f">${F('Name',i,'n',p.n,1)}<div><label>Type</label><select onchange="setP(${i},'t',this.value)">${Object.keys(PT).map(t=>`<option${t===p.t?' selected':''}>${t}</option>`).join('')}</select></div>${F('Weeks',i,'w',p.w,0,1)}${F('Days per week',i,'d',p.d,0,1)}${F('Minutes per session',i,'m',p.m,0,1)}${F('Rep range',i,'r',p.r)}${F('RIR / intensity',i,'i',p.i)}${F('Focus (e.g. back, shoulders)',i,'fc',p.fc,1)}${F('Notes',i,'nt',p.nt,1)}${F('Deload every N weeks (0 = none)',i,'dl',p.dl||0,0,1)}${F('Volume ramp per week (%)',i,'rp',p.rp||0,0,1)}</div>${mesoStrip(p)}<h2 style="margin-top:12px">Weekly sets per muscle</h2><div class="f">${MG.map(m=>`<div><label>${m}</label><input type="number" inputmode="numeric" value="${(p.vt||{})[m]||''}" onchange="setV(${i},'${m}',this.value)"></div>`).join('')}</div>
<div class="srcs"><button class="btn s" onclick="mvP(${i},-1)">↑</button><button class="btn s" onclick="mvP(${i},1)">↓</button><button class="btn s" onclick="dupP(${i})">Copy</button><button class="btn s" onclick="delP(${i})">Delete</button></div></details>`});
return h+`<button class="btn" onclick="addP()">+ Add phase</button>`}
const MG=['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'];
const EX=[['Bench press','Chest'],['Incline dumbbell press','Chest'],['Machine chest press','Chest'],['Cable fly','Chest'],['Push-up','Chest'],['Pull-up','Back'],['Lat pulldown','Back'],['Barbell row','Back'],['Seated cable row','Back'],['One-arm dumbbell row','Back'],['T-bar row','Back'],['Straight-arm pulldown','Back'],['Deadlift','Back'],['Overhead press','Shoulders'],['Dumbbell shoulder press','Shoulders'],['Lateral raise','Shoulders'],['Rear delt fly','Shoulders'],['Face pull','Shoulders'],['Barbell curl','Biceps'],['Incline dumbbell curl','Biceps'],['Hammer curl','Biceps'],['Triceps pushdown','Triceps'],['Skullcrusher','Triceps'],['Overhead triceps extension','Triceps'],['Dips','Triceps'],['Back squat','Quads'],['Leg press','Quads'],['Hack squat','Quads'],['Leg extension','Quads'],['Walking lunge','Quads'],['Bulgarian split squat','Quads'],['Romanian deadlift','Hamstrings'],['Lying leg curl','Hamstrings'],['Seated leg curl','Hamstrings'],['Hip thrust','Glutes'],['Glute bridge','Glutes'],['Standing calf raise','Calves'],['Seated calf raise','Calves'],['Cable crunch','Abs'],['Hanging leg raise','Abs'],['Plank','Abs']];
const TQ=['None','Drop set','Rest-pause','GVT (10×10)','Myo-reps','Superset','Giant set','Cluster sets','Pre-exhaust','Mechanical drop set','Partials','Tempo / eccentric','Isometric hold','Forced reps','Negatives'];
function setV(i,m,v){const p=plan().phases[i];p.vt=p.vt||{};p.vt[m]=Math.max(0,Math.round(+v)||0);save();R()}
function wv(p,j){const dl=p.dl||0,rp=p.rp||0;return dl>0&&j%dl===0?{d:1,m:.6}:{d:0,m:1+rp/100*(dl>0?(j-1)%dl:j-1)}}
function wvT(p,j){const v=wv(p,j);return v.d?' · Deload week (volume ×0.6)':' · volume ×'+v.m.toFixed(2)}
function mesoStrip(p){const ms=Array.from({length:p.w},(_,k)=>wv(p,k+1)),mx=Math.max(1,...ms.map(v=>v.m)),bw=300/p.w;
return '<svg viewBox="0 0 320 50" width="100%" role="img" aria-label="Weekly volume">'+ms.map((v,k)=>{const h=36*v.m/mx;return `<rect x="${10+k*bw+1}" y="${44-h}" width="${Math.max(2,bw-2)}" height="${h}" rx="2" style="fill:${v.d?'var(--mut)':PT[p.t][0]}"/>`}).join('')+'</svg><div class="mut">Relative weekly volume (grey = deload)</div>'}
function curIdx(){const pl=plan(),wk=Math.floor((new Date(key(new Date())+'T12:00')-new Date(pl.start+'T12:00'))/604800000)+1;let c=0;for(let i=0;i<pl.phases.length;i++){c+=pl.phases[i].w;if(wk<=c&&wk>c-pl.phases[i].w)return i}return 0}
function progs(){if(!S.progs)S.progs=[];return S.progs}
function allEx(){return [...EX,...(S.ex||[]).map(x=>[x.n,x.m])]}
const PG=()=>progs()[ui.pi];
function addProg(){progs().push({n:'Program '+(progs().length+1),days:[]});ui.pi=progs().length-1;save();R()}
function selPg(v){ui.pi=+v;R()}
function setPg(v){PG().n=v;save();R()}
function delPg(){progs().splice(ui.pi,1);ui.pi=0;save();R()}
function addDay(){const g=PG();g.days.push({n:'Day '+(g.days.length+1),ex:[]});save();R()}
function setDay(d,v){PG().days[d].n=v;save();R()}
function delDay(d){PG().days.splice(d,1);save();R()}
function addEx(d){const n=document.getElementById('xn'+d).value.trim();if(!n)return;const f=allEx().find(x=>nz(x[0])===nz(n)),m=f?f[1]:document.getElementById('xm'+d).value;
if(!f)(S.ex=S.ex||[]).push({n,m});PG().days[d].ex.push({n:f?f[0]:n,m,s:3,r:'8–12',rt:90,i:'1–2',t:'None',nt:''});ui.xo=d+'-'+(PG().days[d].ex.length-1);save();R()}
function setEx(d,e,k,v){if(k==='s'||k==='rt')v=Math.max(0,Math.round(+v)||0);PG().days[d].ex[e][k]=v;save();R()}
function mvEx(d,e,dx){const a=PG().days[d].ex,j=e+dx;if(j<0||j>=a.length)return;[a[e],a[j]]=[a[j],a[e]];ui.xo=d+'-'+j;save();R()}
function delEx(d,e){PG().days[d].ex.splice(e,1);ui.xo='';save();R()}
function volCard(g){const ph=plan().phases;if(!ph.length)return'';const pi=ui.cp!=null&&ui.cp<ph.length?ui.cp:curIdx(),tg=ph[pi].vt||{},v={};
g.days.forEach(d=>d.ex.forEach(x=>v[x.m]=(v[x.m]||0)+x.s));const ms=MG.filter(m=>tg[m]>0||v[m]>0);
return `<div class="card"><h2>Weekly sets vs phase target</h2><select onchange="ui.cp=+this.value;R()">${ph.map((q,i)=>`<option value="${i}"${i===pi?' selected':''}>${esc(q.n)}</option>`).join('')}</select><div style="height:10px"></div>`+(ms.length?ms.map(m=>tg[m]>0?bar(m,v[m]||0,+tg[m],'var(--ac)'):`<div class="mut">${m}: ${v[m]} sets (no target)</div>`).join(''):'<div class="mut">Set weekly sets per muscle in a phase, then add exercises to see the check.</div>')+'</div>'}
function progView(){const P=progs();
if(!P.length)return `<div class="card"><div class="mut">A program is your weekly split: days, exercises, sets, reps, rest and techniques.</div></div><button class="btn" onclick="addProg()">+ Create program</button>`;
if(ui.pi==null||ui.pi>=P.length)ui.pi=0;const g=P[ui.pi];
const X=(l,d,e,k,v,n,w)=>`<div${w?' class="w"':''}><label>${l}</label><input ${n?'type="number" inputmode="numeric" ':''}value="${esc(v)}" onchange="setEx(${d},${e},'${k}',this.value)"></div>`;
let h=`<datalist id="exl">${allEx().map(x=>`<option value="${esc(x[0])}">`).join('')}</datalist><div class="card"><div class="f"><div class="w"><label>Program</label><select onchange="selPg(this.value)">${P.map((p,i)=>`<option value="${i}"${i===ui.pi?' selected':''}>${esc(p.n)}</option>`).join('')}</select></div><div class="w"><label>Name</label><input value="${esc(g.n)}" onchange="setPg(this.value)"></div></div><div class="srcs"><button class="btn s" onclick="addProg()">+ New program</button><button class="btn s" onclick="delPg()">Delete</button></div></div>`;
g.days.forEach((d,di)=>{h+=`<div class="card"><div class="row"><input value="${esc(d.n)}" style="font-weight:700;width:auto;flex:1" onchange="setDay(${di},this.value)"><button class="link" onclick="delDay(${di})">Remove day</button></div>`;
d.ex.forEach((x,ei)=>{const k=di+'-'+ei;h+=`<details class="ent" style="display:block" ${ui.xo===k?'open':''} ontoggle="if(this.open)ui.xo='${k}'"><summary><div class="row"><span>${esc(x.n)}</span><span class="mut">${x.s}×${esc(x.r)}${x.t!=='None'?' · '+esc(x.t):''}</span></div></summary><div class="f">${X('Sets',di,ei,'s',x.s,1)}${X('Reps',di,ei,'r',x.r)}${X('Rest (sec)',di,ei,'rt',x.rt,1)}${X('RIR / RPE',di,ei,'i',x.i)}<div class="w"><label>Advanced technique</label><select onchange="setEx(${di},${ei},'t',this.value)">${TQ.map(t=>`<option${t===x.t?' selected':''}>${t}</option>`).join('')}</select></div>${X('Notes',di,ei,'nt',x.nt,0,1)}</div><div class="srcs"><button class="btn s" onclick="mvEx(${di},${ei},-1)">↑</button><button class="btn s" onclick="mvEx(${di},${ei},1)">↓</button><button class="btn s" onclick="delEx(${di},${ei})">Remove</button></div></details>`});
h+=`<div class="f"><div class="w"><input id="xn${di}" list="exl" placeholder="Add exercise (type to search)" autocomplete="off"></div><div><label>Muscle (for new exercises)</label><select id="xm${di}">${MG.map(m=>`<option>${m}</option>`).join('')}</select></div><div style="align-self:end"><button class="btn" style="margin:0" onclick="addEx(${di})">+ Add</button></div></div></div>`});
return h+`<button class="btn s" onclick="addDay()">+ Add training day</button><div style="height:12px"></div>`+volCard(g)}
function trainView(){const tv=ui.tv||'plan';return `<div class="tabs">${[['plan','Year plan'],['prog','Programs']].map(x=>`<button class="${tv===x[0]?'on':''}" onclick="ui.tv='${x[0]}';R()">${x[1]}</button>`).join('')}</div>`+(tv==='plan'?planView():progView())}
