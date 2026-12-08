const offMap=p=>{const n=p.nutriments||{};const k=n['energy-kcal_100g']??(n.energy_100g!=null?n.energy_100g/4.184:null);if(k==null)return null;return{n:(p.product_name||'Unnamed')+(p.brands?' ('+p.brands.split(',')[0].trim()+')':''),k,p:n.proteins_100g||0,c:n.carbohydrates_100g||0,f:n.fat_100g||0,s:'Open Food Facts'}};
const msg=t=>`<div class="mut" style="padding:8px">${t}</div>`;
function adopt(x){let fd=S.foods.find(f=>f.n===x.n&&f.k===r0(x.k));if(!fd){fd={id:'o'+Date.now(),n:x.n,k:r0(x.k),p:r1(x.p),c:r1(x.c),f:r1(x.f)};S.foods.push(fd);S.foods.sort((a,b)=>a.n.localeCompare(b.n));save()}pick(fd.id)}
function pickO(i){adopt(ui.res[i])}
async function onl(src){const q=document.getElementById('fs').value.trim(),sg=document.getElementById('sg');if(!q){sg.innerHTML=msg('Type a food name first.');return}
sg.innerHTML=msg('Searching…');
try{let l=[];
if(src==='usda'){const j=await(await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(q)}&pageSize=10&dataType=Foundation,SR%20Legacy&api_key=${encodeURIComponent(S.key||'DEMO_KEY')}`)).json();
l=(j.foods||[]).map(x=>{const g=n=>{const y=(x.foodNutrients||[]).find(z=>String(z.nutrientNumber)===n);return y?y.value:0};return{n:x.description,k:g('208')||g('957')||g('958'),p:g('203'),c:g('205'),f:g('204'),s:'USDA'}})}
else{const j=await(await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=10&fields=product_name,brands,nutriments`)).json();l=(j.products||[]).map(offMap).filter(Boolean)}
ui.res=l;sg.innerHTML=l.length?l.map((x,i)=>`<button onclick="pickO(${i})">${esc(x.n)} <span class="mut">${r0(x.k)} kcal · ${x.s}</span></button>`).join(''):msg('No results.')}
catch(e){sg.innerHTML=msg('Could not reach the service. Check your connection or API key.')}}
async function bcGo(code){code=(code||'').replace(/\D/g,'');if(!code)return;const sg=document.getElementById('sg');sg.innerHTML=msg('Looking up…');
try{const j=await(await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments`)).json();const x=j.status===1&&offMap(j.product||{});
if(!x){sg.innerHTML=msg('Product not found or no nutrition data.');return}sg.innerHTML='';adopt(x)}
catch(e){sg.innerHTML=msg('Could not reach Open Food Facts.')}}
let stopCam=()=>{};
function stopScan(){stopCam();stopCam=()=>{};document.getElementById('sg').innerHTML=''}
async function scan(){
document.getElementById('sg').innerHTML=`<video id="vd" playsinline muted style="width:100%;border-radius:9px"></video><input id="bc" inputmode="numeric" placeholder="Or type the barcode" style="margin-top:6px"><button class="btn s" onclick="bcGo(document.getElementById('bc').value)">Look up barcode</button><button class="btn s" onclick="stopScan()">Close camera</button><div id="bs" class="mut"></div>`;
try{
if('BarcodeDetector' in window){const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}),v=document.getElementById('vd'),det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});v.srcObject=st;await v.play();let on=true;stopCam=()=>{on=false;st.getTracks().forEach(t=>t.stop())};
(async()=>{while(on){try{const r=await det.detect(v);if(r.length){const c=r[0].rawValue;stopScan();bcGo(c);return}}catch(e){}await new Promise(r=>setTimeout(r,300))}})()}
else{await new Promise((ok,no)=>{if(window.ZXing)return ok();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const rd=new ZXing.BrowserMultiFormatReader();stopCam=()=>rd.reset();rd.decodeFromVideoDevice(null,'vd',r=>{if(r){const c=r.getText();stopScan();bcGo(c)}})}
}catch(e){const b=document.getElementById('bs');if(b)b.textContent='Camera unavailable. Type the barcode instead.'}}
