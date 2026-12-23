// قهوة ٨٤ — every drawing, sound and particle in the game. All original, drawn in code.
// Drinks are real photographs from Wikimedia Commons (authors and licences in credits.html); everything else is drawn in code.
const DRINKS=['شاي كشري','قهوة مظبوط','شاي بلبن','سحلب','كركديه','عصير قصب','ليمون بنعناع','مانجا','فراولة','ينسون','قرفة','سوبيا','تمر هندي','حاجة ساقعة','نسكافيه'];
const photo=i=>`d${i}.webp?v=11`;
// mood = ok | sad | off | wow. No drink chosen yet shows an empty saucer with a question mark.
const drink=(i,{mood='ok'}={})=>DRINKS[i]?`<img class="dk m-${mood}" src="${photo(i)}" alt="" width="280" height="280" draggable="false">`:'<span class="dk none" aria-hidden="true">؟</span>';

const _shirt=(c,x='')=>`<path d="M22 10L8 18l5 13 7-3v27h24V28l7 3 5-13-14-8q-10 9-20 0z" fill="${c}" stroke="#08262a" stroke-width="2.5" stroke-linejoin="round"/>${x}`;
const ICON={
 ahly:_shirt('#e02a1c','<path d="M27 13q5 4 10 0" stroke="#fff" stroke-width="3" fill="none"/><circle cx="32" cy="36" r="6" fill="#ffd43b"/>'),
 zamalek:_shirt('#fff','<path d="M20 28h24v4H20zM20 37h24v4H20z" fill="#e02a1c"/>'),
 local:'<path d="M18 8h28v16q0 16-14 18Q18 40 18 24z" fill="#ffd43b" stroke="#08262a" stroke-width="2.5"/><path d="M18 13H8q0 14 12 15M46 13h10q0 14-12 15" fill="none" stroke="#ffd43b" stroke-width="4"/><path d="M28 42h8v8h8v6H20v-6h8z" fill="#c98a12" stroke="#08262a" stroke-width="2"/>',
 egypt:'<circle cx="32" cy="32" r="24" fill="#fff" stroke="#08262a" stroke-width="2.5"/><path d="M32 21l10 7-4 12H26l-4-12z" fill="#08262a"/><path d="M32 21V9M42 28l12-4M38 40l7 10M26 40l-7 10M22 28L10 24" stroke="#08262a" stroke-width="2.5"/>',
 film:'<path d="M8 26h48v28H8z" fill="#fff" stroke="#08262a" stroke-width="2.5"/><g class="clap"><path d="M8 24L54 12l-3-9L5 15z" fill="#08262a"/><path d="M15 21l4-10M27 18l4-10M39 15l4-10" stroke="#fff" stroke-width="4"/></g><path d="M27 33v14l12-7z" fill="#ff4a30"/>',
 stars:'<path d="M32 5l8 18 19 2-14 13 4 19-17-10-17 10 4-19L5 25l19-2z" fill="#ffd43b" stroke="#08262a" stroke-width="2.5" stroke-linejoin="round"/><path d="M17 28h13v5q-1 5-6 5t-7-5zM34 28h13v5q-2 5-7 5t-6-5zM30 29h4" fill="#08262a" stroke="#08262a" stroke-width="2"/>',
 dir:'<path d="M6 10h52v32H32L18 56V42H6z" fill="#fff" stroke="#08262a" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 20l4 5-4 5M44 20l-4 5 4 5" fill="none" stroke="#08262a" stroke-width="3" stroke-linecap="round"/><path d="M25 32h14q-7 9-14 0z" fill="#ff4a30"/>',
 song:'<rect x="5" y="14" width="54" height="37" rx="4" fill="#fff" stroke="#08262a" stroke-width="2.5"/><rect x="11" y="19" width="42" height="18" rx="9" fill="#08262a"/><g class="reel"><circle cx="21" cy="28" r="6" fill="#ffd43b"/><path d="M21 23v10M16 28h10" stroke="#08262a" stroke-width="2"/></g><g class="reel"><circle cx="43" cy="28" r="6" fill="#ffd43b"/><path d="M43 23v10M38 28h10" stroke="#08262a" stroke-width="2"/></g><path d="M18 51l3-8h22l3 8z" fill="#ff4a30"/>',
 tv:'<path d="M22 4l10 10L44 3" fill="none" stroke="#08262a" stroke-width="3"/><rect x="5" y="14" width="54" height="40" rx="6" fill="#a75c25" stroke="#08262a" stroke-width="2.5"/><rect x="10" y="19" width="34" height="30" rx="7" fill="#c8f2f0"/><path d="M19 44V29q8-6 16 0v15z" fill="#ff4a30"/><circle cx="52" cy="25" r="3" fill="#ffd43b"/><circle cx="52" cy="35" r="3" fill="#ffd43b"/>',
 pol:'<path d="M18 38l4-28h22l4 28z" fill="#b3201a" stroke="#08262a" stroke-width="2.5"/><path d="M33 10q14-2 16 6v16" fill="none" stroke="#08262a" stroke-width="3"/><path d="M46 32h6v10h-6z" fill="#08262a"/><path d="M10 40h44v14H10z" fill="#fff" stroke="#08262a" stroke-width="2.5"/><path d="M22 47h20" stroke="#08262a" stroke-width="4"/>',
 lit:'<path d="M32 16Q20 8 6 12v38q14-4 26 4 12-8 26-4V12Q44 8 32 16z" fill="#fff" stroke="#08262a" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 16v38M13 22q7-1 13 2M13 31q7-1 13 2M38 24q6-3 13-2M38 33q6-3 13-2" stroke="#08262a" stroke-width="2.4" fill="none"/>',
 sport:'<circle cx="32" cy="32" r="24" fill="#2a9ad9" stroke="#08262a" stroke-width="2.5"/><path d="M14 20q10-10 18-8 4 8-5 12t-3 12-8 2zM38 26q12-6 17 4-2 14-12 18-6-6-2-12t-3-10z" fill="#5cc46a"/><path d="M8 32h48" stroke="#fff" stroke-width="1.5" opacity=".6"/>',
 geo:'<path d="M4 54L26 16l22 38z" fill="#ffc53d" stroke="#08262a" stroke-width="2.5" stroke-linejoin="round"/><path d="M26 16l8 38h14z" fill="#d18e12"/><path d="M50 54V32" stroke="#7a4517" stroke-width="4"/><path d="M50 32q-12-4-14 4M50 32q12-4 13 5M50 32q-6-11-13-8M50 32q5-11 12-7" stroke="#2fa35b" stroke-width="4" fill="none" stroke-linecap="round"/>',
 days:'<path d="M12 34h40l6 20H6z" fill="#08262a"/><circle cx="46" cy="44" r="4.5" fill="#ff4a30"/><path d="M26 36V20" stroke="#8fa9ab" stroke-width="5"/><circle cx="26" cy="14" r="9" fill="#ff4a30" stroke="#08262a" stroke-width="2.5"/><path d="M12 34h40" stroke="#ffd43b" stroke-width="3"/>'};
const icon=(k,c='')=>`<svg class="ic ${c}" viewBox="0 0 64 64" aria-hidden="true">${ICON[k]||''}</svg>`;

function scene(){
  const put=(i,x,y,r,d)=>`<g class="cup" style="animation-delay:${d}s"><circle cx="${x}" cy="${y}" r="${r+4}" fill="#fff"/><clipPath id="c${i}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><image href="${photo(i)}" x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" clip-path="url(#c${i})"/></g>`,steam=(x,y)=>`<path class="stm" d="M${x} ${y}q-7-9 0-18t0-18M${x+16} ${y}q-7-9 0-18t0-18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
  const aw=Array.from({length:10},(_,i)=>`<path d="M${i*40} 0h40v34a20 16 0 0 1-40 0z" fill="${i%2?'#fff':'#ff4a30'}"/>`).join('');
  const tiles=Array.from({length:10},(_,i)=>`<path d="M${i*44-20} 300l14-20 14 20-14 20z" fill="#0b7a83"/>`).join('');
  const bulbs=Array.from({length:12},(_,i)=>`<circle class="blb" style="animation-delay:${i%2?-.6:0}s" cx="${92+i*19.6}" cy="${i%2?119:58}" r="3.6"/>`).join('');
  return `<svg class="scene" viewBox="0 0 400 310" role="img" aria-label="صينية عليها مشاريب القهوة"><rect width="400" height="282" fill="#0f8f98"/><path d="M0 150h400v132H0z" fill="#0b6a72"/><path d="M0 148h400v5H0z" fill="#ffd43b"/>
  <rect y="282" width="400" height="28" fill="#063f46"/>${tiles}
  <g class="lamp" style="transform-origin:44px 40px"><path d="M44 40v46" stroke="#063f46" stroke-width="3"/><path d="M26 104q0-20 18-20t18 20z" fill="#ffd43b"/><path d="M26 104h36l22 80H4z" fill="#ffd43b" opacity=".13"/></g>
  <g class="lamp b" style="transform-origin:356px 40px"><path d="M356 40v46" stroke="#063f46" stroke-width="3"/><path d="M338 104q0-20 18-20t18 20z" fill="#ffd43b"/><path d="M338 104h36l22 80h-80z" fill="#ffd43b" opacity=".13"/></g>
  <rect x="80" y="54" width="240" height="70" rx="12" fill="#063f46"/>${bulbs}<text x="200" y="104" text-anchor="middle" font-size="47" font-family="Lalezar,Tahoma" fill="#ffd43b">قهوة ٨٤</text>
  <ellipse cx="200" cy="270" rx="186" ry="20" fill="#d98a2b"/><ellipse cx="200" cy="265" rx="186" ry="20" fill="#ffc861"/><ellipse cx="200" cy="265" rx="166" ry="14" fill="#e8a63c"/>
  ${put(8,52,218,36,-.4)}${put(7,348,218,36,-1.1)}${put(0,122,212,44,-.8)}${put(4,278,212,44,-.2)}${put(1,200,204,56,0)}${steam(192,160)}
  ${aw}</svg>`}

// ---------- sound (made on the phone, nothing to download)
const snd=(()=>{let A=null,on=true;try{on=localStorage.getItem('q84.snd')!=='0'}catch{}
  const ac=()=>{if(!on)return null;A??=new(window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume();return A};
  const tone=(f,at,d,type='sine',v=.16,to)=>{const a=ac();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)};
  const noise=(at,d,v=.12,f=1200)=>{const a=ac();if(!a)return;const t=a.currentTime+at,b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);const s=a.createBufferSource(),g=a.createGain(),q=a.createBiquadFilter();q.type='lowpass';q.frequency.value=f;s.buffer=b;g.gain.value=v;s.connect(q).connect(g).connect(a.destination);s.start(t)};
  const clink=(at=0,v=.12,k=1)=>{tone(2093*k,at,.5,'sine',v);tone(3136*k,at+.004,.35,'sine',v*.6);tone(5280*k,at,.12,'sine',v*.3)};
  const F={tick:()=>tone(1150,0,.03,'square',.035),pick:()=>clink(0,.09),land:()=>{clink(0,.12);clink(.1,.12,1.26)},q:()=>{tone(392,0,.12,'triangle',.14);tone(587,.11,.2,'triangle',.14)},low:()=>tone(660,0,.06,'triangle',.09),
    right:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.08,.3,'triangle',.16)),wrong:()=>{tone(220,0,.35,'sawtooth',.07,110);noise(0,.12,.12,400)},
    drum:()=>{for(let i=0;i<22;i++)noise(i*.1,.08,.05+i*.006,700)},win:()=>{[523,523,523,698,880,784,880,1047].forEach((f,i)=>tone(f,[0,.13,.26,.39,.62,.85,.98,1.11][i],i===7?.9:.24,'triangle',.17));clink(1.1);clink(1.25,.1,1.2)},pop:()=>tone(420,0,.09,'sine',.14,840),join:()=>clink(0,.08,1.12)};
  return{play:k=>{try{F[k]?.()}catch{}},get on(){return on},toggle(){on=!on;try{localStorage.setItem('q84.snd',on?'1':'0')}catch{}if(on)clink();return on}}})();
const buzz=p=>{try{if(snd.on)navigator.vibrate?.(p)}catch{}};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- particles: mint, sugar cubes, coffee beans
function fxLayer(){let f=document.getElementById('fx');if(!f){f=document.createElement('div');f.id='fx';f.setAttribute('aria-hidden','true');document.body.append(f)}return f}
function burst(n=36,y=.35){if(calm())return;const f=fxLayer(),S=['<path d="M10 19Q0 10 10 1q10 9 0 18z" fill="#4fd083"/>','<rect x="3" y="3" width="14" height="14" rx="2" fill="#fff"/>','<ellipse cx="10" cy="10" rx="6" ry="9" fill="#7a4517"/><path d="M10 2q-4 8 0 16" stroke="#3b1c10" stroke-width="2" fill="none"/>','<circle cx="10" cy="10" r="7" fill="#ffd43b"/>','<path d="M2 10h16" stroke="#ff4a30" stroke-width="6"/>'];
  for(let i=0;i<n;i++){const d=document.createElement('i');d.innerHTML=`<svg viewBox="0 0 20 20">${S[i%5]}</svg>`;const a=Math.random()*Math.PI*2,r=90+Math.random()*190;d.style.cssText=`left:50%;top:${y*100}%;--x:${(Math.cos(a)*r).toFixed()}px;--y:${(Math.sin(a)*r-120).toFixed()}px;--r:${(Math.random()*900-450).toFixed()}deg;animation-delay:${(Math.random()*.12).toFixed(2)}s;width:${12+Math.random()*14}px`;f.append(d);setTimeout(()=>d.remove(),2300)}}
