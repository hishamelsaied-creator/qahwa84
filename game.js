// قهوة ٨٤ — the host's phone runs the match; every other phone shows the state it sends.
// The transport is a public MQTT relay: <base>/s carries the host's state, <base>/p carries players' messages.
const CATS={ahly:['الأهلي','#d92b1f'],zamalek:['الزمالك','#ffffff'],local:['دوري وكاس','#2f9e58'],egypt:['منتخب مصر','#1d1d1d'],film:['أفلام','#ffd43b'],stars:['نجوم وأدوار','#7a3fb0'],dir:['حكاية وإفيه','#ff8a2b'],song:['أغاني','#e8468c'],tv:['مسرح وتلفزيون','#2a62d9'],pol:['سياسة ووزرا','#8a5a34'],lit:['أدب وكتب','#0f9bb0'],sport:['رياضة وعالم','#c9f05a'],geo:['بلدنا','#4b57c9'],days:['أيام زمان','#f7b7c8']};
const ar=s=>String(s).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p))a==='on'?e.addEventListener('click',v):a in e&&a!=='style'?e[a]=v:e.setAttribute(a,v);e.append(...k.filter(x=>x!=null));return e};
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('q84.'+k));return v==null||(Array.isArray(d)&&!Array.isArray(v))?d:v}catch{return d}},set(k,v){const w=()=>localStorage.setItem('q84.'+k,JSON.stringify(v));try{w()}catch{try{for(const x of ['kinds',k])localStorage.removeItem('q84.'+x);w()}catch{}}}};
const html=(t,p,h,f)=>{const e=el(t,p);e.innerHTML=h;f?.(e);return e};
const sec=ms=>ar((ms/1000).toFixed(1)).replace('.','٫')+' ث';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],
  // These run on the normal web port (443), so they also work on phone networks and office wifi that block everything else.
  RELAYS=['wss://nos.lol','wss://relay.primal.net','wss://nostr.mom','wss://relay.snort.social','wss://offchain.pub','wss://nostr.bitcoiner.social'];
// Seconds to answer, and the extra points for a right answer given almost at once.
const BONUS=ms=>ms<=3000?100:ms<=5000?50:0;
const T=12000,MAX=15,MIN=2,KEYS=Object.keys(CATS),FAM={ahly:1,zamalek:1,local:1,egypt:1,sport:1,film:2,stars:2,dir:2,tv:2},
  kindOf=q=>q.q.replace(/"[^"]*"|\d[\d-]*/g,'').trim().split(/\s+/).slice(0,3).join(' '),
  // Which subjects are on the wheel. Few subjects are repeated round it, so it still looks and turns like a wheel.
  known=a=>Array.isArray(a)?KEYS.filter(k=>a.includes(k)):KEYS,slices=a=>{const o=[...a];while(a.length&&o.length<6)o.push(...a);return o},onWheel=S=>{const w=Array.isArray(S?.wk)?S.wk.filter(k=>CATS[k]):[];return w.length?w:KEYS};

function wheelSVG(ks){
  const STEP=360/ks.length;
  const P=(a,r)=>[200+r*Math.sin(a*Math.PI/180),200-r*Math.cos(a*Math.PI/180)].map(n=>n.toFixed(1)).join(' ');
  const segs=ks.map((k,i)=>{const[n,c]=CATS[k],a=i*STEP,m=a+STEP/2,dark=['#ffffff','#ffd43b','#ff8a2b','#c9f05a','#f7b7c8'].includes(c);
    return `<path d="M200 200L${P(a,176)}A176 176 0 0 1 ${P(a+STEP,176)}Z" fill="${c}" stroke="#063f46" stroke-width="3"/><g transform="rotate(${m} 200 200)"><svg x="180" y="29" width="40" height="40" viewBox="0 0 64 64">${ICON[k]}</svg></g><text transform="rotate(${m-90} 200 200)${i>=ks.length/2?' rotate(180 283 200)':''}" x="283" y="205" text-anchor="middle" font-size="${n.length>8?(ks.length>10?13.5:16):ks.length>10?17:20}" font-family="Lalezar,Tahoma" fill="${dark?'#08262a':'#fff'}">${n}</text>`}).join('');
  const bulbs=Array.from({length:20},(_,i)=>`<circle cx="${P(i*18,188).split(' ')[0]}" cy="${P(i*18,188).split(' ')[1]}" r="4.5" fill="${i%2?'#fff':'#ffd43b'}"/>`).join('');
  return `<svg viewBox="0 0 400 412" role="img" aria-label="عجلة المجالات"><ellipse cx="200" cy="214" rx="198" ry="197" fill="#063f46"/><circle cx="200" cy="200" r="199" fill="#ff4a30"/>${bulbs}<g class="rot">${segs}</g><circle cx="200" cy="200" r="36" fill="#fff"/><circle cx="200" cy="200" r="30" fill="#ff4a30"/><text x="200" y="212" text-anchor="middle" font-size="32" font-family="Lalezar,Tahoma" fill="#fff">٨٤</text><path class="ptr" d="M184 0h32l-16 32z" fill="#fff" stroke="#063f46" stroke-width="4" stroke-linejoin="round"/></svg>`}

// Installing as an app: Android and desktop browsers offer a prompt; iPhone only has the Share menu, so there we show the steps.
let askInstall=null;const onInstall=new Set();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();askInstall=e;onInstall.forEach(f=>f())});
addEventListener('appinstalled',()=>{askInstall=null;onInstall.forEach(f=>f(true))});
const isApp=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const TI={play:'<path d="M5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M9 3v3M13 3v3"/>',stats:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5H5a3 3 0 0 0 3 5M16 5h3a3 3 0 0 1-3 5M12 13v4M8 20h8"/>',how:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 17v.01"/>',share:'<path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/>',down:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'};
const ti=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TI[n]}</svg>`;
if(isApp())document.documentElement.classList.add('app');
// A sheet that slides up from the bottom, like in any phone app.
function sheet(title,...k){
  const d=el('dialog',{className:'sheet','aria-label':title}),x=()=>{d.close?.();d.remove()};
  d.append(el('h2',{},title),...k,el('button',{type:'button',className:'alt go',on:x},'تمام'));d.addEventListener('click',e=>{if(e.target===d)x()});d.addEventListener('cancel',()=>setTimeout(()=>d.remove()));document.body.append(d);d.showModal?d.showModal():d.setAttribute('open','');return d}
function installCard(){
  if(isApp()||!document.querySelector('link[rel=manifest]'))return null;
  const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),phone=ios||/Android/.test(ua),inapp=/FBAN|FBAV|Instagram|WhatsApp|Line\/|; wv\)/.test(ua);
  const step=(h,p)=>html('li',{},h,l=>{l.append(p)});
  const how=()=>inapp?sheet('افتحها في المتصفح الأول',el('p',{},`إنت فاتح اللعبة من جوه أبلكيشن تاني. انسخ اللينك وافتحه في ${ios?'Safari':'Chrome'}، وبعدين دوس «نزّل».`),el('button',{type:'button',className:'go',on:async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(location.origin+location.pathname);b.textContent='اتنسخ'}catch{b.textContent=location.origin+location.pathname}}},'انسخ اللينك'))
    :ios?sheet('نزّلها على الآيفون',el('ol',{className:'how'},step(`<i>${ti('share')}</i>`,'دوس على علامة المشاركة تحت. لو مش شايفها هتلاقيها جوه التلات نقط.'),el('li',{},'انزل واختار «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).'),el('li',{},'دوس «إضافة». هتلاقي القهوة جنب أبلكيشناتك، افتحها من هناك.')))
    :sheet('نزّلها على موبايلك',el('ol',{className:'how'},el('li',{},'افتح التلات نقط اللي فوق في المتصفح.'),el('li',{},'اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'),el('li',{},'هتلاقي القهوة جنب أبلكيشناتك، افتحها من هناك.')));
  const b=el('button',{type:'button',className:'ib',on:async()=>{if(askInstall){const p=askInstall;askInstall=null;p.prompt();const c=await p.userChoice.catch(()=>null);if(c?.outcome==='accepted')box.hidden=true}else how()}},'نزّل');
  const box=el('div',{className:'icard'},el('img',{src:'icon-180.png',alt:'',width:52,height:52}),el('div',{},el('b',{},'قهوة ٨٤'),el('small',{},'أبلكيشن على موبايلك، مجاني')),b);
  const f=done=>{box.hidden=!!done||!(phone||askInstall)};onInstall.clear();onInstall.add(f);f();return box}

function startGame(root,{questions,online,test}){
  const show=(...k)=>{root.replaceChildren(...k.filter(x=>x!=null&&x!==''));root.classList.toggle('ht',!!root.querySelector('.tabs'))};
  // The tab bar is away while typing. It comes back a moment later, so it never slides under a finger that is pressing a button.
  let typ=0;root.addEventListener('focusin',e=>{clearTimeout(typ);if(e.target.tagName==='INPUT')root.classList.add('typing')});root.addEventListener('focusout',()=>{clearTimeout(typ);typ=setTimeout(()=>root.classList.toggle('typing',document.activeElement?.tagName==='INPUT'),400)});
  let S=null,H=null,net=null,me=store.get('me',null),code=null,isHost=false,solo=false,shown='',qStart=0,mine=null,raf=0,hostSeen=0,ticker=0;
  if(!me)me={id:Math.random().toString(36).slice(2,10),n:''};
  if(!me.k){me.k=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);store.set('me',me)} // k: only the host sees it, so nobody can answer in someone else's name
  let myAns=null;
  const invite=()=>(location.href.split('#')[0])+'#r'+code;

  // ---------- network
  // Everyone talks on every relay they can reach, so one blocked port or one relay down does not lock a player out.
  // Repeated messages are harmless: answers, joins and spins are only counted once.
  let links=[],H0=0;
  function connect(c,host){return new Promise((ok,no)=>{
    const base='qahwa84/'+c,out=host?'/s':'/p',inn=host?'/p':'/s',seen=new Set(),rid=()=>Math.random().toString(36).slice(2);
    let up=false,dead=false;
    const got=x=>{let m;try{m=JSON.parse(x)}catch{return}if(!m||typeof m!=='object'||dead)return;
      if(m._){if(seen.has(m._))return;seen.add(m._);if(seen.size>400)seen.delete(seen.values().next().value)}
      if(!host)onState(m);else if(m.id!==me.id)onPlayer(m)};
    const hello=()=>host?S&&{...S,_:rid()}:{t:'join',id:me.id,k:me.k,n:me.n,_:rid()};
    const ready=l=>{const m=hello();if(m)l.send(JSON.stringify(m));if(!up){up=true;clearTimeout(t);const send=m=>{const x=JSON.stringify({...m,_:rid()});links.forEach(l=>l.send(x))};ok({send,state:send,end:()=>{dead=true;links.forEach(l=>l.end());links=[]}})}};
    const viaMqtt=url=>{const c=mqtt.connect(url,{connectTimeout:8000,reconnectPeriod:4000,clientId:'q84'+rid()}),l={send:x=>c.connected&&c.publish(base+out,x,{qos:1,retain:host}),wake:()=>c.connected||c.reconnect(),end:()=>c.end(true)};
      c.on('error',()=>{});c.on('connect',()=>{c.subscribe(base+inn,{qos:1});ready(l)});c.on('message',(_,b)=>got(b.toString()));return l};
    const viaNostr=url=>{let w,off=false,again,at=0;const l={send:x=>{if(w?.readyState===1)w.send(JSON.stringify(['EVENT',nostrEvent(base+out,x)]))},wake:()=>{if(w?.readyState!==1||Date.now()-at>4000)open()},end:()=>{off=true;clearTimeout(again);w?.close()}};
      const open=()=>{if(off)return;clearTimeout(again);const old=w;if(old){old.onclose=old.onmessage=null;old.close()}
        let x;try{x=w=new WebSocket(url)}catch{return}at=Date.now();
        x.onopen=()=>{x.send(JSON.stringify(['REQ','q',{kinds:[25084],'#t':[base+inn],limit:0}]));ready(l)};
        x.onmessage=e=>{at=Date.now();let m;try{m=JSON.parse(e.data)}catch{return}if(m[0]==='EVENT')got(m[2]?.content)};
        x.onclose=()=>{again=setTimeout(open,3000)}};
      open();return l};
    const t=setTimeout(()=>{if(!up){dead=true;links.forEach(l=>l.end());links=[];no(new Error('net'))}},15000);
    links=test?test.split(',').map(viaMqtt):[...RELAYS.map(viaNostr),...BROKERS.map(viaMqtt)];
  })}
  // Phones cut connections while another app is open (sending the invite on WhatsApp, for one): reconnect at once on return.
  let goneAt=0;
  // The host's phone was asleep, not the players: do not mark them as gone, and leave time for their answers to arrive.
  const grace=()=>{const now=Date.now();S.ps.forEach(p=>H.seen[p.id]=now);if(S.ph==='q')H.lax=true;if(H.due)H.due=Math.max(H.due,now+(S.ph==='q'?6000:3000))};
  const wakeNet=()=>{if(document.hidden){goneAt||=Date.now();return}
    if(isHost&&H&&S&&goneAt&&Date.now()-goneAt>3000)grace();
    goneAt=0;links.forEach(l=>l.wake())};
  document.addEventListener('visibilitychange',wakeNet);addEventListener('online',wakeNet);addEventListener('pageshow',wakeNet);
  // ---------- host
  const save=()=>{if(!solo)store.set('host',{code,S,H,at:Date.now()})};
  const stamp=()=>{S.el=S.ph==='q'?Date.now()-H.at:0};
  const push=()=>{S.v++;stamp();save();net?.state(S);draw()};
  const live=p=>solo||p.id===me.id||Date.now()-(H.seen[p.id]||0)<16000;
  // One drink per person, first come first served. Whoever has not chosen by the start gets one that is left.
  const freeDrink=()=>{const f=DRINKS.map((_,i)=>i).filter(i=>!S.ps.some(p=>p.d===i));return f[Math.floor(Math.random()*f.length)]??0};
  function onPlayer(m){
    if(!m||typeof m.id!=='string'||!/^[a-z0-9]{1,20}$/.test(m.id)||!H)return;
    if(m.id!==me.id){H.key||={};if(H.ban?.includes(m.id)||(Object.hasOwn(H.key,m.id)&&H.key[m.id]!==m.k)||(m.t!=='join'&&!Object.hasOwn(H.key,m.id)))return}
    const p=S.ps.find(x=>x.id===m.id);
    if(m.t==='join'){
      const n=String(m.n||'').trim().slice(0,16);if(!n)return;
      H.seen[m.id]=Date.now();
      if(p){if(p.n!==n||p.off){p.n=n;p.off=0;push()}return}
      if(S.ps.length>=MAX||S.ph==='end'||typeof m.k!=='string'||m.k.length>40)return;
      H.key[m.id]=m.k;S.ps.push({id:m.id,n,d:S.ph==='lobby'?null:freeDrink(),sc:0,ok:0,...(S.round>1||S.ph==='rev'?{late:1}:{})});push();return}
    if(!p)return;H.seen[m.id]=Date.now();
    if(m.t==='f'){if(S.ph==='rev'&&H.q&&m.q===H.q.id){const f=store.get('flag',{});f[H.q.id]=H.q.q;store.set('flag',f)}return}
    if(m.t==='r'&&['rev','end'].includes(S.ph)&&Number.isInteger(m.e)&&m.e>=0&&m.e<5&&Date.now()-((H.rx||={})[m.id]||0)>1100){H.rx[m.id]=Date.now();S.rx={id:m.id,e:m.e,k:H.rxk=(H.rxk||0)+1};push();return}
    if(m.t==='d'){if(S.ph==='lobby'&&Number.isInteger(m.d)&&DRINKS[m.d]&&!S.ps.some(x=>x.d===m.d)){p.d=m.d;push()}return}
    if(m.t==='spin'&&S.ph==='turn'&&S.ps[S.turn]?.id===m.id)spin();
    if(m.t==='a'&&S.ph==='q'&&m.r===S.round&&!H.ans[m.id]&&Number.isInteger(m.c)&&m.c>=0&&m.c<4){
      const real=Date.now()-H.at,ms=Math.min(T,Math.max(300,+m.ms||T,H.lax?0:real-4000));
      H.ans[m.id]=[m.c,ms];S.dn=Object.keys(H.ans);
      if(allIn())reveal();else{if(m.id===me.id)draw();clearTimeout(H0);H0=setTimeout(()=>{if(S?.ph==='q'&&isHost)push()},250)}}
  }
  // Only people who were at the table when the question came out, and are still connected, are waited for.
  const allIn=()=>S.ps.filter(p=>live(p)&&(!H.in||H.in.includes(p.id))).every(p=>H.ans[p.id]);
  function spin(again=0){
    if((S.round===1&&!again)||!Array.isArray(H.asked))H.asked=[];
    // A subject that ran out starts over by itself.
    const flagged=store.get('flag',{}),u0=new Set(H.used),out=KEYS.filter(k=>{const a=questions.filter(q=>q.c===k&&!flagged[q.id]);return a.length&&a.every(q=>u0.has(q.id))});if(out.length){const back=new Set(questions.filter(q=>out.includes(q.c)).map(q=>q.id));H.used=H.used.filter(i=>!back.has(i))}
    const used=new Set([...H.used,...(again>2?[]:Object.keys(store.get('flag',{})))]),gs=new Set(H.groups),pool=questions.filter(q=>!used.has(q.id)&&!gs.has(q.g)&&(again>2||!H.asked.includes(q.id)));
    const sel=KEYS.filter(k=>onWheel(S).includes(k));let cats=sel.filter(k=>pool.some(q=>q.c===k));
    if(!cats.length){ // everything in the chosen subjects was asked: start them over, and as a last resort take reported questions too
      const mineQ=new Set(questions.filter(q=>sel.includes(q.c)).map(q=>q.id));
      if(again>2)return;H.groups=[];if(again)H.used=H.used.filter(i=>!mineQ.has(i));return spin(again+1)}
    // A truly random wheel with a limit: a subject may come back while others have not come yet, but never twice running,
    // never more than twice in a short match, and never two turns further ahead than the subject that came least.
    // The counts are kept between matches, so whatever was missed tonight is likelier next time.
    if(S.round===1||!H.mc)H.mc={};
    const st=store.get('cnt',{}),num=x=>Number.isFinite(x)&&x>0?x:0,lo=Math.min(...cats.map(k=>num(st[k]))),cnt={};for(const k of KEYS)cnt[k]=Math.min(2,Math.max(0,num(st[k])-lo));
    // With two or three subjects the same one may come twice running (never three times), otherwise the wheel would be predictable.
    const few=sel.length<=3,cap=sel.length>=8&&S.rounds<=15?2:Math.ceil(S.rounds/sel.length)+1,free=cats.filter(k=>k!==S.cat||(few&&H.two!==k)),miss=cats.some(k=>!H.mc[k]),ok=free.filter(k=>!(miss&&H.mc[k]>2)&&cnt[k]<2&&(H.mc[k]||0)<cap),from=ok.length?ok:free.length?free:cats;
    const ws=from.map(k=>(cnt[k]&&!few?1:2)*(sel.length>5&&FAM[k]&&FAM[k]===FAM[S.cat]?.4:1));let r=Math.random()*ws.reduce((a,b)=>a+b,0),at=0;while(at<from.length-1&&(r-=ws[at])>0)at++;
    const k=from[at];cnt[k]++;store.set('cnt',cnt);H.mc[k]=(H.mc[k]||0)+1;H.two=S.round>1&&k===S.cat?k:null;
    // Inside a subject: a different kind of question each time, and mostly the longer ones.
    const all=pool.filter(q=>q.c===k),long=all.filter(q=>q.q.length>=50),l=long.length&&Math.random()<.7?long:all,kinds={},seenKinds=store.get('kinds',{});
    for(const q of l)(kinds[kindOf(q)]||=[]).push(q);
    let ks=Object.keys(kinds);const old=Array.isArray(seenKinds[k])?seenKinds[k]:[],fresh=ks.filter(x=>!old.includes(x));
    if(fresh.length)ks=fresh;else{const last=old[old.length-1];if(ks.length>1)ks=ks.filter(x=>x!==last);old.length=0}
    const wt=ks.map(x=>Math.sqrt(kinds[x].length));let u=Math.random()*wt.reduce((a,b)=>a+b,0),n=0;while(n<ks.length-1&&(u-=wt[n])>0)n++;
    const q=kinds[ks[n]][Math.floor(Math.random()*kinds[ks[n]].length)];seenKinds[k]=[...old,ks[n]];store.set('kinds',seenKinds);
    H.used.push(q.id);H.asked.push(q.id);H.groups.push(q.g);store.set('used',H.used.slice(-6000));
    const opts=shuffle(q.a);H.q=q;H.right=opts.indexOf(q.a[0]);H.next={q:q.q,a:opts,id:q.id};H.ans={};
    const wk=onWheel(S),spots=wk.map((x,i)=>x===k?i:-1).filter(i=>i>=0),target=360-(spots[Math.floor(Math.random()*spots.length)]+.2+Math.random()*.6)*360/wk.length;
    S.rot=Math.ceil(S.rot/360)*360+1440+target;S.cat=k;S.ph='spin';H.due=Date.now()+5900;push()}
  function ask(){S.ph='q';S.q=H.next;S.dn=[];S.rev=null;H.in=S.ps.map(p=>p.id);H.lax=false;H.at=Date.now();H.due=H.at+T+2000;push()}
  function reveal(){
    const got={};for(const p of S.ps){const a=H.ans[p.id];if(!a||a[0]!==H.right)p.k=0;p.last=0;p.bn=0;p.ms=a?a[1]:0;p.st=a?(a[0]===H.right?1:2):0;if(a){const y=a[0]===H.right;p.bn=y?BONUS(a[1]):0;p.last=y?100+Math.round(100*(1-a[1]/T))+p.bn:0;if(y){p.sc+=p.last;p.ok++;p.k=(p.k||0)+1;p.mk=Math.max(p.mk||0,p.k);p.fs=Math.min(p.fs||1e9,p.ms)}else p.wr=(p.wr||0)+1;got[p.id]=a[0]}}
    S.rev={right:H.right,got};S.ph='rev';H.due=Date.now()+8000;push()}
  function next(){
    if(S.round>=S.rounds){S.ph='end';H.due=0;push();return}
    if(!S.round){const c=known(S.cats);if(!c.length)return;S.wk=slices(c)}
    if(!S.round)for(const p of S.ps)if(p.d==null)p.d=freeDrink();
    S.round++;let n=S.ps.length;do S.turn=(S.turn+1)%S.ps.length;while(--n>0&&!live(S.ps[S.turn]));
    S.ph='turn';H.due=Date.now()+12000;push()}
  let tickAt=0;
  function tick(){
    if(!isHost||!H)return;const now=Date.now();if(tickAt&&now-tickAt>3000&&!document.hidden)grace();tickAt=now;
    // The host's phone has no network: hold the match, so answers already sent by the others still count.
    if(navigator.onLine===false&&S.ph!=='lobby'){grace();if(S.ph==='q')H.due=Math.max(H.due,now+9000);return}
    let ch=false;for(const p of S.ps){const off=live(p)?0:1;if((p.off||0)!==off){p.off=off;ch=true}}
    if(H.due&&now>=H.due){H.due=0;({turn:spin,spin:ask,q:reveal,rev:next})[S.ph]?.();return}
    if(ch&&S.ph==='q'&&S.dn.length&&!(H.due-now>0&&H.lax)&&allIn())reveal();else if(ch)push();else if(now-(H.beat||0)>4000){H.beat=now;stamp();net?.state(S)}}
  async function host(resume){
    clearInterval(ticker);isHost=true;let err;if(!solo)show(el('p',{className:'msg'},'بنفتح الترابيزة…'));
    if(resume){code=resume.code;S=resume.S;H=resume.H;H.seen={};S.v+=1000}
    else{S={v:0,m:Date.now(),ph:'lobby',ps:[{id:me.id,n:me.n,d:null,sc:0,ok:0}],turn:-1,round:0,rounds:+store.get('rounds',15),cats:known(store.get('cats',KEYS)),rot:0,dn:[]};if(!S.cats.length)S.cats=KEYS;H={seen:{},used:store.get('used',[]),groups:[],ans:{},due:0}}
    if(!solo){
      if(!resume)store.set('last',null);if(!resume)code=Array.from({length:5},()=>'2345679'[Math.floor(Math.random()*7)]).join('');
      try{net=await connect(code,true)}catch(e){err=e}}
    if(err){isHost=false;S=H=null;return home('مقدرناش نوصل للسيرفر. جرّب شبكة تانية وافتح الترابيزة من جديد.')}
    lastRx=S.rx?.k||0;if(!solo)history.pushState(null,'',location.href);tickAt=0;if(resume)grace();ticker=setInterval(tick,250);push();solo&&next();awake()}
  // ---------- player
  function onState(s){if(!s||!Array.isArray(s.ps)||(S&&(s.m<S.m||(s.m===S.m&&s.v<S.v))))return;if(!S)lastRx=s.rx?.k||0;hostSeen=Date.now();S=s;const l=store.get('last',null);if(s.ps.some(p=>p.id===me.id))store.set('last',{code,at:Date.now()});else if(l?.code===code)store.set('last',null);draw()}
  async function join(c){
    code=c;isHost=false;show(el('p',{className:'msg'},'بندخلك الترابيزة…'));
    try{net=await connect(c,false)}catch{return home('مقدرناش نوصل للسيرفر. جرّب شبكة تانية.')}
    history.pushState(null,'','#r'+c);awake();
    ticker=setInterval(()=>{net.send({t:'join',id:me.id,k:me.k,n:me.n});if(S?.ph==='q'&&myAns?.r===S.round&&!S.dn.includes(me.id))net.send({id:me.id,k:me.k,...myAns});const w=root.querySelector('#lost');if(w)w.hidden=Date.now()-hostSeen<14000},5000);
    // The host may be in WhatsApp sending invites, with the table paused: keep knocking instead of giving up.
    const my=net;setTimeout(()=>{if(!S&&net===my)show(el('div',{className:'card'},el('h2',{className:'pt'},`بنخبّط على ترابيزة ${ar(c)}`),el('p',{},'لسه مش سامعين رد. خلّي صاحب الترابيزة يرجع لصفحة اللعبة ويسيبها مفتوحة، وهتدخل لوحدك.'),el('p',{},'لو الرقم غلط، ارجع واكتبه تاني.'),el('button',{className:'alt',on:()=>{leave();home('',c)}},'رجوع')))},9000)}
  const act=m=>isHost?onPlayer({id:me.id,...m}):net.send({id:me.id,k:me.k,...m});
  function leave(){const over=!S||S.ph==='end';if(!solo&&over){if(isHost)store.set('host',null);else if(S)store.set('last',null)}clearInterval(ticker);cancelAnimationFrame(raf);net?.end();net=null;S=H=null;isHost=solo=false;shown='';if(location.hash)history.replaceState(null,'',location.pathname+location.search)}
  async function awake(){try{await navigator.wakeLock?.request('screen')}catch{}}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S)awake()});

  // ---------- screens
  let lastRx=0,boardOf='',catOf='',catOpen=false,offOf='',timers=[];
  // Screen readers and keyboards follow the new screen instead of falling back to the top of the page.
  const focusOn=q=>{const e=root.querySelector(q);if(!e)return;if(e.tagName!=='BUTTON')e.tabIndex=-1;e.focus({preventScroll:true})};
  const later=(f,ms)=>timers.push(setTimeout(f,ms));
  const dk=(p,o={})=>html('span',{className:'dw'},drink(p?.d,o));
  const names=ps=>ps.map(p=>p.n).join(' و');
  const wheel=()=>{const d=el('div',{className:'wheel'});d.innerHTML=wheelSVG(onWheel(S));return d};
  const sndBtn=()=>{const b=el('button',{className:'snd',on:()=>{snd.toggle();lab()}}),lab=()=>{b.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${snd.on?'<path d="M16 9q3 3 0 6M18.5 6.500q5.500 5.500 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>':'<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;b.setAttribute('aria-label',snd.on?'اقفل الصوت':'شغّل الصوت')};lab();return b};
  const nameField=()=>el('div',{},el('label',{htmlFor:'pname'},'اسمك أو اسم الدلع'),el('input',{id:'pname',maxLength:16,value:me.n,autocomplete:'off',placeholder:'مثلًا: الكابتن'}));
  const takeName=()=>{const i=root.querySelector('#pname');if(!i)return false;const n=i.value.trim();if(!n){i.focus();i.placeholder='اكتب اسمك الأول';return false}me.n=n;store.set('me',me);return true};
  const drinkName=p=>DRINKS[p.d]||'لسه بيختار';
  function picker(){
    const mine=S.ps.find(p=>p.id===me.id);if(!mine)return'';
    return el('div',{className:'card'},el('h2',{className:'pt'},mine.d==null?'اختار مشروبك':'مشروبك: '+drinkName(mine)),el('p',{className:'sub ps0'},'كل مشروب لواحد بس، واللي يسبق ياخده.'),
      el('div',{className:'pks',role:'group','aria-label':'المشاريب'},...DRINKS.map((x,i)=>{const o=S.ps.find(p=>p.d===i),my=o===mine;
        return html('button',{type:'button',className:'pk'+(o&&!my?' taken':''),disabled:!!o&&!my,'aria-pressed':String(my),'aria-label':x+(o&&!my?'، أخده '+o.n:''),on:()=>{if(my)return;snd.play('pick');buzz(12);act({t:'d',d:i})}},drink(i)+'<b></b><small></small>',b=>{b.querySelector('b').textContent=x;b.querySelector('small').textContent=o&&!my?o.n:''})})))}
  const startBtn=()=>{const few=S.ps.length<MIN,none=!known(S.cats).length;
    return el('button',{id:'start',className:'go',disabled:few||none,on:next},few?`مستنيين ${ar(MIN-S.ps.length)} كمان`:none?'اختار مجال واحد على الأقل':'ابدأ الماتش')};
  // The subjects list: the host opens it and picks; everyone else sees what was picked.
  function catBox(){
    const c=known(S.cats),n=c.length,all=n===KEYS.length;catOf=c.join();
    const sum=all?'كله':!n?'مفيش مجال متختار':n<=3?c.map(k=>CATS[k][0]).join('، '):ar(n)+(n<=10?' مجالات':' مجال');
    if(!isHost)return el('div',{className:'card cats',id:'cats'},el('h2',{className:'pt'},'مجالات العجلة'),el('p',{className:'sub ps0'},all?'كل المجالات على العجلة.':c.map(k=>CATS[k][0]).join('، ')||'صاحب الترابيزة لسه بيختار.'));
    const set=a=>{S.cats=KEYS.filter(k=>a.includes(k));if(S.cats.length)store.set('cats',S.cats);snd.play('pick');push()};
    const box=(id,on,name,pic,f)=>html('button',{type:'button',className:'ck'+(id==='all'?' all':''),role:'checkbox','aria-checked':on,'data-k':id,on:f},`<i class="bx" aria-hidden="true"></i>${pic}<span></span>`,b=>{b.querySelector('span').textContent=name});
    const list=el('div',{className:'cl',id:'catlist',role:'group','aria-label':'مجالات العجلة',hidden:!catOpen},
      box('all',all?'true':n?'mixed':'false',all?'كله متختار':'اختار كله','',()=>set(all?[]:KEYS)),...KEYS.map(k=>box(k,String(c.includes(k)),CATS[k][0],icon(k),()=>{const now=known(S.cats);set(now.includes(k)?now.filter(x=>x!==k):[...now,k])})));
    const dd=el('button',{type:'button',className:'dd','data-k':'dd','aria-expanded':String(catOpen),'aria-controls':'catlist',on:()=>{catOpen=!catOpen;list.hidden=!catOpen;dd.setAttribute('aria-expanded',String(catOpen))}},el('span',{},el('small',{},'مجالات العجلة'),el('b',{},sum)),el('i',{className:'ar','aria-hidden':'true'}));
    return el('div',{className:'card cats',id:'cats'},dd,list)}
  // Only this card changes when a subject is ticked, so nobody loses a tap on their drink.
  function catRefresh(){const f=document.activeElement?.closest?.('#cats [data-k]')?.dataset.k;root.querySelector('#cats')?.replaceWith(catBox());root.querySelector('#start')?.replaceWith(startBtn());if(f)root.querySelector(`#cats [data-k="${f}"]`)?.focus({preventScroll:true})}
  // Phone share sheet (WhatsApp and the rest); where there is none, the text is copied instead.
  function sendBtn(label,text,url,cls=''){
    const b=el('button',{type:'button',className:cls,on:async()=>{const t=text+' '+url;
      try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text:t});return}
        await navigator.clipboard.writeText(t);b.textContent='اتنسخت، الزقها في أي شات';setTimeout(()=>b.textContent=label,3500)}
      catch(e){if(e?.name!=='AbortError')prompt('انسخ اللينك وابعته',url)}}},label);return b}
  // The three tabs at the bottom. They are there on the home screens only; a match uses the whole screen.
  let tab=['stats','how'].find(t=>t===new URLSearchParams(location.search).get('tab'))||'play';
  const tabs=()=>el('nav',{className:'tabs','aria-label':'أقسام اللعبة'},...[['play','العب'],['stats','نتايجي'],['how','إزاي نلعب']].map(([k,n])=>html('button',{type:'button','data-t':k,'aria-current':tab===k?'page':'false',on:()=>{if(tab===k)return;const nm=root.querySelector('#pname');if(nm?.value.trim()){me.n=nm.value.trim().slice(0,14);store.set('me',me)}if(tab==='play')history.pushState(null,'',location.href);tab=k;snd.play('pick');home();window.scrollTo(0,0);root.querySelector(`.tabs [data-t=${k}]`)?.focus({preventScroll:true})}},ti(k),b=>b.append(el('span',{},n)))));
  // Each phone keeps its own record: one line for every match and a tally for every subject.
  function tally(){
    const p=S?.ps?.find(x=>x.id===me.id);if(!p||solo)return;const mk=[code,S.m,S.mc||0].join('-'),k=mk+'-'+S.round;
    if(S.ph==='rev'&&S.cat&&CATS[S.cat]&&p.st!=null&&store.get('tk','')!==k){store.set('tk',k);const c=store.get('mycat',{}),o=Array.isArray(c[S.cat])?c[S.cat]:[0,0],m=store.get('cur',{});c[S.cat]=[o[0]+(p.st===1?1:0),o[1]+1];store.set('mycat',c);store.set('cur',{k:mk,r:(m.k===mk?m.r:0)+1})}
    if(S.ph==='end'){const h=store.get('hist',[]),m=store.get('cur',{});if(h.some(x=>x&&x.k===mk)||m.k!==mk)return;const top=Math.max(...S.ps.map(x=>x.sc));store.set('hist',[{k:mk,at:Date.now(),n:S.ps.length,rk:rankOf(p),sc:p.sc,ok:p.ok||0,r:Math.max(m.r,p.ok||0),fs:p.fs||0,w:names(S.ps.filter(x=>x.sc===top)).slice(0,60)},...h].slice(0,60))}}
  function stats(){
    const h=store.get('hist',[]).filter(x=>x&&x.r),c=store.get('mycat',{}),cs=KEYS.filter(k=>Array.isArray(c[k])&&c[k][1]).map(k=>[k,c[k][0],c[k][1]]).sort((a,b)=>b[1]/b[2]-a[1]/a[2]||b[2]-a[2]);
    if(!h.length&&!cs.length)return[el('h1',{},'نتايجي'),el('div',{className:'card empty'},dk({d:2},{mood:'ok'}),el('p',{},'لسه مفيش ماتشات. أول ماتش تخلصه هيتسجل هنا: كسبت كام مرة، وإنت شاطر في إيه.')),el('button',{className:'go',on:()=>root.querySelector('.tabs [data-t=play]').click()},'يلا نلعب')];
    const q=h.reduce((a,x)=>a+x.r,0),ok=h.reduce((a,x)=>a+x.ok,0),f=Math.min(...h.map(x=>x.fs).filter(Boolean)),t=(v,n)=>el('div',{},el('b',{},v),el('span',{},n));
    return[el('h1',{},'نتايجي'),el('div',{className:'tiles'},t(ar(h.length),'ماتش'),t(ar(h.filter(x=>x.rk===1&&x.n>1).length),'مركز أول'),t(q?ar(Math.round(ok/q*100))+'٪':'٠٪','إجابات صح'),t(Number.isFinite(f)?sec(f):'-','أسرع إجابة')),
      cs.length?el('div',{className:'card'},el('h2',{},'شاطر في إيه؟'),el('ul',{className:'bars'},...cs.map(([k,a,b])=>html('li',{},icon(k),l=>l.append(el('span',{},CATS[k][0]),el('i',{'aria-hidden':'true'},el('u',{style:`width:${Math.round(a/b*100)}%`})),el('small',{},`${ar(a)} من ${ar(b)}`)))))):null,
      h.length?el('div',{className:'card'},el('h2',{},'آخر الماتشات'),el('ul',{className:'hist'},...h.slice(0,12).map(x=>el('li',{},el('b',{},x.rk===1?'الأول':'رقم '+ar(x.rk)),el('span',{},`وسط ${ar(x.n)}. المعلم: ${x.w}`),el('small',{},`${ar(x.sc)} نقطة، `+new Date(x.at).toLocaleDateString('ar-EG',{day:'numeric',month:'long'})))))):null]}
  const howTo=()=>[el('h1',{},'إزاي نلعب'),el('div',{className:'card'},el('ol',{className:'how big1'},...['واحد بس يفتح ترابيزة، ويبعت الدعوة على الجروب. من ٢ لـ١٥ لاعب، وكل واحد من موبايله.','اللي يدخل بدري يختار مشروبه الأول.','صاحب الترابيزة يختار مجالات العجلة: كله، أو اللي يعجبكم بس.','كل واحد يلف العجلة في دوره، والسؤال بيطلع للكل في نفس اللحظة. معاكم ١٢ ثانية.','الصح بـ١٠٠ نقطة، وكل ما تجاوب أسرع تاخد لحد ١٠٠ كمان.','بونص السرعة: صح في أول ٣ ثواني بـ١٠٠ زيادة، وفي أول ٥ ثواني بـ٥٠ زيادة.','الأخير في النقط عليه حساب المشاريب.'].map(t=>el('li',{},t)))),
    el('div',{className:'card'},el('h2',{},'لو النت قطع'),el('p',{},'افتح اللعبة تاني ودوس «ارجع للترابيزة»، هترجع لمكانك وبنقطك. بس صاحب الترابيزة يسيب موبايله مفتوح على اللعبة، لأن موبايله هو اللي بيديرها.')),
    el('div',{className:'card'},el('h2',{},'منزّلها على الآيفون؟'),el('p',{},'لينك الدعوة بيفتح في Safari مش في الأبلكيشن. افتح القهوة من على الشاشة، واكتب رقم الترابيزة اللي في الدعوة.')),
    el('p',{className:'cred'},`${ar(questions.length)} سؤال. `,el('a',{href:'credits.html'},'أصحاب صور المشاريب'))];
  // The phone's back button. At a table it asks first; a host who goes out can come back to the same match.
  let sure=false;
  addEventListener('popstate',()=>{
    if(S||net){
      const o=/^#r(\d{5})$/.exec(location.hash),other=o&&o[1]!==code?location.hash:null,playing=S&&S.ph!=='lobby'&&S.ph!=='end';
      const yes=sure||confirm(other?'دي دعوة لترابيزة تانية. تسيب الترابيزة دي وتروح لها؟':isHost&&playing?'لو خرجت الماتش هيقف عند الكل لحد ما ترجع. تخرج؟':'تسيب الترابيزة وتخرج؟');
      if(yes){leave();sure=false;if(other)history.replaceState(null,'',other);tab='play';home()}
      else history.pushState(null,'',isHost?location.pathname+location.search:'#r'+code)}
    else if(tab!=='play'&&root.querySelector('.tabs')){tab='play';home()}});
  const goHome=()=>{sure=true;history.back();setTimeout(()=>{if(sure){sure=false;leave();home()}},500)};
  function home(err,typed){
    if(err)tab='play';
    if(tab!=='play'){timers.forEach(clearTimeout);shown='';show(...(tab==='stats'?stats():howTo()),tabs());return}
    timers.forEach(clearTimeout);shown='';const m=/^#r(\d{5})$/.exec(location.hash),old=store.get('host',null),res=online&&old&&old.S&&Date.now()-old.at<3*3600e3,lt=store.get('last',null),back=online&&/^\d{5}$/.test(lt?.code)&&Date.now()-lt.at<3*3600e3&&lt.code!==m?.[1]&&!(res&&old.code===lt.code)?lt.code:null;
    const rounds=el('select',{id:'rounds'},...[10,15,25,40].map(n=>el('option',{value:n,selected:n==store.get('rounds',15)},ar(n)+' سؤال')));
    const go=f=>()=>{if(takeName()){snd.play('pick');store.set('rounds',+rounds.value);f()}};
    const codeIn=el('input',{id:'rcode',inputMode:'numeric',maxLength:5,value:m?m[1]:typed||'',placeholder:'٥ أرقام'});
    show(el('h1',{className:'vh'},'قهوة ٨٤'),html('div',{className:'hero'},scene()),sndBtn(),el('p',{className:'sub'},'كورة وأفلام وحكايات وسياسة. أسرع إجابة صح تكسب أكتر، والأخير عليه الحساب.'),
      err?el('p',{className:'err',role:'alert'},err):null,m?null:installCard(),
      el('div',{className:'card stack2'},nameField(),
        m&&online?el('button',{on:go(()=>join(m[1]))},'ادخل الترابيزة '+ar(m[1])):null,
        back?el('button',{id:'back',on:go(()=>join(back))},'ارجع للترابيزة '+ar(back)):null,
        res?el('button',{on:go(()=>host(old))},old.S.ph==='end'?'ارجع لنتيجة الماتش':old.S.ph==='lobby'?'ارجع لترابيزتك '+ar(old.code):'كمّل الماتش اللي كان مفتوح'):null,
        el('div',{className:'row'},el('div',{},el('label',{htmlFor:'rounds'},'عدد الأسئلة'),rounds),
          online?el('button',{className:m||back||res?'alt':'',on:go(()=>host())},'افتح ترابيزة'):null),
        online&&!m?el('div',{className:'row'},el('div',{},el('label',{htmlFor:'rcode'},'معاك رقم ترابيزة؟'),codeIn),el('button',{className:'alt',on:go(()=>{const c=codeIn.value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();/^\d{5}$/.test(c)?join(c):codeIn.focus()})},'ادخل')):null),sendBtn('ابعت اللعبة لحد','قهوة ٨٤، لعبة أسئلة للشلة: كورة وأفلام وأغاني وسياسة. جرّبها من هنا:',location.origin+location.pathname,'inst go'),m?installCard():null,tabs())}

  const ranked=k=>[...S.ps].map((p,i)=>[p,i]).sort((a,b)=>k(b[0])-k(a[0])||a[1]-b[1]).map(x=>x[0]);
  const rankOf=p=>1+S.ps.filter(x=>x.sc>p.sc).length;
  // Whoever came in after the first question never pays. A shared last place shares the bill.
  const losers=()=>{const e=S.ps.filter(p=>!p.late),l=e.length?e:S.ps,lo=Math.min(...l.map(p=>p.sc));return Math.max(...S.ps.map(p=>p.sc))>lo?l.filter(p=>p.sc===lo):[]};
  // Standings as glasses on a bar; with anim the rows start in last round's order and overtake.
  function board(anim,last){
    const ps=ranked(p=>p.sc),was=ranked(p=>p.sc-(last?p.last||0:0)),hi=Math.max(1,ps[0].sc);
    const lis=ps.map((p,i)=>{const up=was.indexOf(p)-i,s=el('span',{className:'sc'},ar(p.sc)),f=el('i',{style:`transform:scaleX(${p.sc/hi})`});
      const li=el('li',{className:(p.id===me.id?'me ':'')+(p.off?'off':'')},f,el('span',{className:'rk'},ar(rankOf(p))),dk(p,{mood:p.off?'off':last&&p.st!==1?'sad':'ok',steam:false}),
        el('div',{className:'nm'},el('b',{},p.n+(p.off?' (فصل)':'')),last||p.k>2?el('div',{className:'pl'},last?(p.st===1?`${sec(p.ms)}  +${ar(p.last)}`:p.st===2?'غلط':'ماجاوبش'):'',p.k>2?el('span',{className:'hot'},`${ar(p.k)} ورا بعض`):last&&p.bn===100?el('span',{className:'hot'},'صاروخ'):''):''),last&&up>0?el('span',{className:'up','aria-label':'طلع '+ar(up)},'▲'+ar(up)):null,s);
      li._=[p,up,s,f];return li});
    const ul=el('ul',{className:'ps bd'},...lis);
    if(anim&&!calm())requestAnimationFrame(()=>{const h=(lis[0]?.offsetHeight||0)+6;
      lis.forEach(li=>{const[p,up,s,f]=li._;li.style.transition='none';f.style.transition='none';li.style.transform=`translateY(${up*h}px)`;f.style.transform=`scaleX(${(p.sc-(p.last||0))/hi})`;s.textContent=ar(p.sc-(p.last||0))});ul.getBoundingClientRect();
      later(()=>{lis.forEach(li=>{const[p,,s,f]=li._;li.style.transition='';f.style.transition='';li.style.transform='';f.style.transform=`scaleX(${p.sc/hi})`;
        if(p.last){const t0=performance.now(),a=p.sc-p.last,c=()=>{const t=Math.min(1,(performance.now()-t0)/800);s.textContent=ar(Math.round(a+p.last*t));if(t<1)requestAnimationFrame(c)};c()}});if(lis.some(l=>l._[1]>0))snd.play('land')},2600);later(()=>{if(window.scrollY<5&&ul.getBoundingClientRect().top>innerHeight*.55)ul.scrollIntoView({behavior:'smooth',block:'center'})},2000)});
    return ul}
  const lost=()=>isHost?null:el('p',{id:'lost',className:'err',hidden:true},'صاحب الترابيزة فصل. استنوه يفتح الصفحة تاني والماتش هيكمل.');
  const top=()=>el('div',{className:'top'},el('span',{},`سؤال ${ar(S.round)} من ${ar(S.rounds)}`),el('span',{className:'dots','aria-hidden':'true'},el('i',{style:`transform:scaleX(${S.round/S.rounds})`})),sndBtn());
  const RX=['يا معلم!','حظ!','فضيحة','في صحتك','ههههه'];
  const rxBar=()=>solo||!S.ps.some(p=>p.id===me.id)?'':el('div',{className:'rx',role:'group','aria-label':'ابعت تعليق للشلة'},...RX.map((t,i)=>el('button',{on:e=>{const b=e.currentTarget;b.disabled=true;setTimeout(()=>b.disabled=false,1300);act({t:'r',e:i})}},t)));
  function showRx(){const r=S.rx;if(!r||r.k===lastRx)return;lastRx=r.k;if(!RX[r.e])return;
    const p=S.ps.find(x=>x.id===r.id);if(!p)return;const b=el('div',{className:'bub',style:`--x:${8+(r.k*37)%50}%`},dk(p,{mood:'wow',steam:false}),el('span',{},el('small',{},p.n),RX[r.e]));fxLayer().append(b);snd.play('pop');setTimeout(()=>b.remove(),2600)}
  const spinFx=(w,g)=>{ // the pointer ticks over every slice
    const STEP=360/onWheel(S).length;    let prev=-1;const t0=performance.now(),pt=w.querySelector('.ptr');const f=()=>{if(performance.now()-t0>4300||!g.isConnected)return;const m=new DOMMatrix(getComputedStyle(g).transform),a=(Math.atan2(m.b,m.a)*180/Math.PI+360)%360,k=Math.floor(a/STEP);if(k!==prev){if(prev>=0){snd.play('tick');pt?.animate?.([{transform:'rotate(-16deg)'},{transform:'none'}],{duration:110})}prev=k}requestAnimationFrame(f)};if(!calm())f();
    const c=S.cat,r=S.round;later(()=>{if(!S||S.ph!=='spin'||S.round!==r)return;snd.play('land');buzz(30);const o=html('div',{className:'land',style:`--c:${CATS[c][1]}`,role:'status'},icon(c));o.append(el('div',{className:'big'},CATS[c][0]));w.append(o)},calm()?200:4250)};
  // A finger is on the screen: hold the lobby still until it lifts, or the button under it would be swapped and the tap lost.
  let held=0,heldT=0;
  addEventListener('pointerdown',()=>{held=Date.now()},true);
  for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{held=0;if(heldT){clearTimeout(heldT);heldT=setTimeout(()=>{heldT=0;if(S)draw()},60)}},true);
  function draw(){
    if(held&&S?.ph==='lobby'&&shown.startsWith('lobby')&&Date.now()-held<1500){if(!heldT)heldT=setTimeout(()=>{heldT=0;if(S)draw()},1500);return}
    if(!S)return;showRx();
    const turn=S.ps[S.turn],myTurn=turn?.id===me.id,joined=S.ps.some(p=>p.id===me.id);
    const offs=S.ps.map(p=>p.off||0).join(),pj=JSON.stringify(S.ps),key=S.ph==='lobby'?'lobby'+pj:[S.m,S.ph,S.round,S.turn,joined].join();
    if(key===shown){if(S.ph==='lobby'){if(catOf!==known(S.cats).join())catRefresh()}else if(S.ph==='q')tray();else if((S.ph==='turn'||S.ph==='spin')&&pj!==boardOf){boardOf=pj;root.querySelector('.bd')?.replaceWith(board())}else if(S.ph==='rev'&&offs!==offOf){offOf=offs;root.querySelector('.bd')?.replaceWith(board(false,true))}return}offOf=offs;
    boardOf=pj;
    const was=shown;shown=key;tally();cancelAnimationFrame(raf);if(S.ph!=='lobby'||!was.startsWith('lobby')){timers.forEach(clearTimeout);timers=[]}
    if(!joined&&!isHost&&S.ps.length>=MAX){show(el('p',{className:'msg'},'الترابيزة كملت ١٥ لاعب.'));return}
    if(S.ph==='lobby'){
      const n0=+root.dataset.seats||0;if(n0&&S.ps.length>n0)snd.play('join');root.dataset.seats=S.ps.length;
      const cp=sendBtn('ابعت الدعوة للشلة','يلا على قهوة ٨٤! ادخل الترابيزة من هنا:',invite());
      const empty=Math.max(0,MIN-S.ps.length);
      const oc=root.querySelector('#cats'),keep=oc&&catOf===known(S.cats).join()?oc:null,fk=document.activeElement?.closest?.('#cats [data-k]')?.dataset.k;
      show(el('div',{className:'row2'},el('h1',{},'الترابيزة'),sndBtn()),el('div',{className:'card stack2'},el('div',{className:'big code'},ar(code)),cp,
        el('p',{className:'sub'},isHost?'خلّي الصفحة دي مفتوحة طول الماتش، موبايلك هو اللي بيدير اللعبة.':'مستنيين صاحب الترابيزة يبدأ.')),
        keep||catBox(),picker(),el('div',{className:'table'},el('ul',{className:'ps seats'},...S.ps.map((p,i)=>el('li',{className:(p.id===me.id?'me ':'')+(p.off?'off ':'')+(i>=n0?'new':'')},dk(p,{mood:p.off?'off':'ok'}),el('b',{},p.n),el('small',{},drinkName(p)),isHost&&p.id!==me.id?el('button',{className:'kick','aria-label':'شيل '+p.n,on:()=>{if(confirm(`نشيل ${p.n} من الترابيزة؟`)){(H.ban||=[]).push(p.id);S.ps=S.ps.filter(x=>x.id!==p.id);push()}}},'×'):'')),...Array.from({length:empty},()=>el('span',{className:'seat','aria-hidden':'true'},'كرسي فاضي')))),
        isHost?startBtn():null,lost());if(fk)root.querySelector(`#cats [data-k="${fk}"]`)?.focus({preventScroll:true});return}
    root.dataset.seats='';
    if(S.ph==='turn'||S.ph==='spin'){
      let w=root.querySelector('.wheel.g');
      const m=el('div',{className:'who',id:'tm'},dk(turn,{mood:S.ph==='spin'?'wow':'ok'}),el('span',{},S.ph==='spin'?`${turn?.n||''} لف العجلة…`:myTurn?'دورك، لف العجلة':`الدور على ${turn?.n||''}`));
      const b=S.ph==='turn'&&(myTurn||isHost)?el('button',{id:'sp',className:'go',on:()=>{snd.play('pick');myTurn?act({t:'spin'}):spin()}},myTurn?'لف العجلة':`لف مكان ${turn.n}`):null;
      const from=root.dataset.rot||0;
      if(!w||w.dataset.k!==onWheel(S).join()){w=wheel();w.dataset.k=onWheel(S).join();w.classList.add('g')}w.querySelector('.land')?.remove();
      show(top(),m,w,b||'',solo?'':board(),lost()||'');
      const g=w.querySelector('.rot');
      g.style.transition='none';g.style.transform=`rotate(${from}deg)`;g.getBoundingClientRect();
      if(S.ph==='spin'){g.style.transition='';requestAnimationFrame(()=>{g.style.transform=`rotate(${S.rot}deg)`;spinFx(w,g)})}
      else if(S.round===1&&!root.dataset.rot)g.style.transform='rotate(0deg)';
      if(S.ph==='turn'&&myTurn&&!was.includes(',turn,'))buzz([40,60,40]);
      root.dataset.rot=S.rot;focusOn(b?'#sp':'#tm');window.scrollTo(0,0);return}
    if(S.ph==='q'||S.ph==='rev'){
      const rev=S.ph==='rev';if(!rev){qStart=performance.now()-(S.el||0);const did=S.dn.includes(me.id);mine=did?-1:null;if(!did)myAns=null;snd.play('q')}
      const got=rev?S.rev.got[me.id]:null,p=S.ps.find(x=>x.id===me.id),won=rev&&got===S.rev.right;
      const bs=S.q.a.map((a,i)=>{const on=rev?S.ps.filter(x=>S.rev.got[x.id]===i):[];return el('button',{disabled:rev||!joined||mine!=null,className:rev?(i===S.rev.right?'right':i===got?'wrong':'dim'):'',style:`--i:${i}`,on:e=>{
        if(mine!=null)return;mine=i;const ms=Math.round(performance.now()-qStart);bs.forEach(b=>b.disabled=true);e.currentTarget.classList.add('pick');snd.play('pick');buzz(18);
        act(myAns={t:'a',r:S.round,c:i,ms})}},el('span',{},ar(a)),on.length&&!solo?el('span',{className:'on','aria-label':names(on)},...on.map(x=>dk(x,{mood:i===S.rev.right?'ok':'sad',steam:false}))):null)});
      const g=p&&!rev?dk(p,{mood:'ok',steam:false}):null;
      const card=el('div',{className:'q',style:`--c:${CATS[S.cat]?.[1]||'#ffd43b'}`},html('span',{className:'qi'},icon(S.cat)),el('span',{className:'qc'},CATS[S.cat]?.[0]||''),el('div',{className:'qt'},ar(S.q.q)));
      const fast=rev?S.ps.filter(x=>x.st===1).sort((a,b)=>a.ms-b.ms)[0]:null;
      show(top(),card,rev?'':el('div',{className:'clock'},g||'',el('div',{className:'bar'},el('i')),el('b',{id:'tl'},ar(T/1000))),
        rev?el('div',{className:'verdict '+(got==null?'none':won?'yes':'no'),role:'status'},p?dk(p,{mood:won?'wow':'sad'}):'',el('div',{},el('div',{className:'big'},got==null?'الوقت خلص':won?(p.k>2?`${ar(p.k)} صح ورا بعض!`:p.bn===100?'صاروخ!':'صح!'):'غلط'),el('div',{},won?`${ar(p.last)} نقطة، منهم ${ar(p.last-100-(p.bn||0))} سرعة`+(p.bn?` و${ar(p.bn)} بونص`:''):fast&&!solo?`${fast.n} جابها في ${sec(fast.ms)}`:'محدش جابها'))):'',
        el('div',{className:'ans'},...bs),
        rev?'':el('div',{className:'tray',id:'tray','aria-live':'polite'}),
        rev?rxBar():'',rev&&isHost?el('button',{className:'go nx',on:next},S.round>=S.rounds?'النتيجة النهائية':'اللي بعده'):'',rev?board(was!==key,true):'',
        rev&&joined&&S.q.id?el('button',{className:'flag',on:e=>{e.currentTarget.disabled=true;e.currentTarget.textContent='اتبلّغ عنه، مش هيطلع تاني';act({t:'f',q:S.q.id})}},'السؤال ده غلط'):'',lost()||'');
      if(!rev){tray();const bar=root.querySelector('.bar i'),tl=root.querySelector('#tl'),liq=g?.querySelector('.liq'),max=+(g?.querySelector('.liq rect')?.getAttribute('height')||80)-12;let ls=99;const c=root.querySelector('.clock');
        const f=()=>{const t=Math.max(0,1-(performance.now()-qStart)/T),s=Math.ceil(t*T/1000);bar.style.transform=`scaleX(${t})`;if(liq)liq.style.transform=`translateY(${((1-t)*max).toFixed(1)}px)`;if(s!==ls){ls=s;tl.textContent=ar(s);if(s<=3&&s>0){c.classList.add('low');if(mine==null)snd.play('low')}}if(t>0)raf=requestAnimationFrame(f);else bs.forEach(b=>b.disabled=true)};f()}
      else if(was!==key){if(won){snd.play('right');buzz([20,40,60]);burst(p.k>2?46:26,.3)}else{snd.play('wrong');buzz(120)}}
      focusOn(rev?'.verdict':'.qt');      window.scrollTo(0,0);return}
    if(S.ph==='end')ending()}
  function tray(){const t=root.querySelector('#tray');if(!t||!S)return;const d=S.dn||[],n=S.ps.filter(p=>!p.off).length;
    if(solo){t.textContent='';return}if(!t.children.length)t.append(el('span',{className:'tc'}),el('div',{className:'tg'}));
    const g=t.querySelector('.tg');d.forEach(id=>{if([...g.children].some(x=>x.dataset.id===id))return;const p=S.ps.find(x=>x.id===id);if(!p)return;const e=dk(p,{steam:false});e.dataset.id=id;e.title=p.n;g.append(e)});
    t.querySelector('.tc').textContent=d.length>=n?'كله جاوب':`جاوب ${ar(d.length)} من ${ar(n)}`}

  // ---------- the end: podium, then titles, then the bill
  function awards(){const a=[],f=S.ps.filter(p=>p.fs).sort((x,y)=>x.fs-y.fs)[0],k=Math.max(...S.ps.map(p=>p.mk||0)),o=Math.max(...S.ps.map(p=>p.ok));
    if(f)a.push([f,'أسرع إيد في القهوة',`في ${sec(f.fs)}`]);
    if(k>1){const p=ranked(x=>x.mk||0)[0];a.push([p,'السخن',`${ar(k)} صح ورا بعض`])}
    if(o>0){const p=ranked(x=>x.ok)[0];a.push([p,'الموسوعة',`${ar(o)} صح من ${ar(S.rounds)}`])}
    const u=S.ps.filter(p=>p.wr).sort((x,y)=>y.wr-x.wr)[0];if(u&&u.wr>1)a.push([u,'مستعجل دايمًا',`${ar(u.wr)} إجابات غلط`]);return a}
  function ending(){
    const ps=ranked(p=>p.sc),hi=ps[0].sc,w=ps.filter(p=>p.sc===hi),lo=losers(),mineP=S.ps.find(p=>p.id===me.id);
    const again=isHost?el('button',{className:'go',on:()=>{if(solo){S=null;host();return}S.ps=S.ps.filter(live).map(p=>({id:p.id,n:p.n,d:p.d,sc:0,ok:0}));Object.assign(S,{ph:'lobby',mc:(S.mc||0)+1,round:0,turn:-1,rev:null,q:null,rx:null,dn:[]});H.groups=[];H.ans={};push()}},solo?'العب تاني':'ماتش تاني بنفس الشلة'):'';
    const fl=isHost&&Object.keys(store.get('flag',{})).length?el('button',{className:'flag',on:async e=>{const b=e.currentTarget,t='أسئلة اتبلّغ عنها في قهوة ٨٤:\n'+Object.entries(store.get('flag',{})).map(([i,q])=>q+' ['+i+']').join('\n');try{await navigator.clipboard.writeText(t);b.textContent='اتنسخت'}catch{prompt('انسخ من هنا',t)}}},`انسخ الأسئلة اللي اتبلّغ عنها (${ar(Object.keys(store.get('flag',{})).length)})`):'';
    const back=el('button',{className:'alt go',on:goHome},'رجوع للبداية');
    if(solo){const r=mineP.ok/S.rounds;show(el('div',{className:'win solo'},dk(mineP,{mood:r>=.5?'wow':'sad'}),el('div',{className:'big'},ar(hi)+' نقطة'),el('div',{},`${ar(mineP.ok)} صح من ${ar(S.rounds)}. `+(r>=.8?'إنت اللي بتعمل الأسئلة ولا إيه؟':r>=.5?'مستواك يشرّف الترابيزة.':'محتاج كوباية تانية وتركيز.'))),again,fl,back);snd.play(r>=.5?'win':'wrong');if(r>=.5)burst(50,.35);return}
    const step=(p,i)=>p?el('li',{className:'p'+(i+1)},el('span',{className:'pd'},dk(p,{mood:i?'ok':'wow'})),el('b',{},p.n),el('div',{className:'blk'},el('span',{className:'big'},ar(rankOf(p))),el('span',{},ar(p.sc)))):'';
    const aw=awards();
    const bill=el('section',{className:'bill','aria-label':'الحساب'},el('h2',{},'الحساب'),el('p',{},`${ar(S.rounds)} سؤال على ترابيزة ${ar(code)}`),
      el('ul',{className:'ps'},...ps.map((p,i)=>el('li',{className:p.id===me.id?'me':''},el('span',{},ar(rankOf(p))),dk(p,{steam:false,mood:lo.includes(p)?'sad':'ok'}),el('b',{},p.n),el('small',{},drinkName(p)),el('span',{className:'sc'},ar(p.sc))))),
      lo.length?el('p',{className:'pay'},`المشاريب كلها على ${names(lo)}`):el('p',{className:'pay'},'تعادل، كل واحد يحاسب على نفسه'),lo.length?html('span',{className:'stamp','aria-hidden':'true'},'ادفع يا معلم'):'');
    const sh=el('button',{className:'go',on:()=>share(sh)},'ابعت صورة النتيجة للجروب');
    show(el('h1',{className:'endh'},w.length>1?'تعادل على القمة':'معلم القهوة'),el('p',{className:'champ big'},names(w)),el('ol',{className:'pod'},step(ps[1],1),step(ps[0],0),step(ps[2],2)),rxBar(),
      aw.length?el('ul',{className:'aw'},...aw.map(([p,t,s],i)=>el('li',{style:`--i:${i}`},dk(p,{mood:'ok',steam:false}),el('div',{},el('strong',{},t),el('span',{},p.n),el('small',{},s))))):'',bill,sh,again,fl,back,lost()||'');focusOn('.endh');
    snd.play('drum');later(()=>{snd.play('win');buzz([60,60,60,60,200]);burst(70,.32);later(()=>burst(40,.25),700)},calm()?100:2500);window.scrollTo(0,0)}
  // The result as a picture for the group chat
  async function share(b){const old=b.textContent;b.disabled=true;b.textContent='بنجهّز الصورة…';
    try{await document.fonts.load('60px Lalezar','قهوة');await document.fonts.load('700 30px Alexandria','قهوة');
      const ps=ranked(p=>p.sc),lo=losers(),n=ps.length,Wd=1080,top=760,Ht=top+n*74+230,c=document.createElement('canvas');c.width=Wd;c.height=Ht;const x=c.getContext('2d');x.direction='rtl';x.textAlign='center';
      const pics=await Promise.all(ps.map(p=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=photo(p.d||0)}))),put=(i,cx,cy,q)=>{x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,q+q*.06+1,0,7);x.fill();x.save();x.beginPath();x.arc(cx,cy,q,0,7);x.clip();x.drawImage(pics[i],cx-q,cy-q,2*q,2*q);x.restore()};
      x.fillStyle='#0b7a83';x.fillRect(0,0,Wd,Ht);for(let i=0;i<12;i++){x.fillStyle=i%2?'#fff':'#ff4a30';x.beginPath();x.moveTo(i*90,0);x.lineTo(i*90+90,0);x.lineTo(i*90+90,50);x.arc(i*90+45,50,45,0,Math.PI);x.fill()}
      const T2=(t,px,py,f,col,m)=>{x.font=f;x.fillStyle=col;x.fillText(t,px,py,m||1000)};
      T2('قهوة ٨٤',540,200,'96px Lalezar','#ffd43b');
      const pos=[[540,230,300],[250,310,210],[830,310,160]];for(let i=0;i<Math.min(3,n);i++){const[px,py,h]=pos[i];put(i,px,py+88,i?74:84);x.fillStyle=['#ffd43b','#fff','#ff4a30'][i];x.fillRect(px-130,py+184,260,650-py-184+60);T2(ar(rankOf(ps[i])),px,py+262,'84px Lalezar','#08262a');T2(ps[i].n,px,695,'700 32px Alexandria','#08262a',240)}
      x.fillStyle='#fff';x.fillRect(60,top-20,960,n*74+130);for(let i=0;i<n;i++){const p=ps[i],y=top+i*74+44;put(i,955,y-11,27);x.textAlign='right';T2(ar(rankOf(p))+'  '+p.n,905,y,'700 32px Alexandria','#08262a',600);x.textAlign='left';T2(ar(p.sc),100,y,'700 32px Alexandria','#08262a')}
      x.textAlign='center';if(lo.length)T2('المشاريب كلها على '+names(lo),540,top+n*74+70,'52px Lalezar','#d3301a',900);T2(location.host+location.pathname,540,Ht-40,'600 26px Alexandria','#fff');
      const bl=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([bl],'qahwa84.png',{type:'image/png'});
      if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{const a=el('a',{href:URL.createObjectURL(bl),download:'qahwa84.png'});a.click()}
      b.textContent=old}catch(e){b.textContent=e?.name==='AbortError'?old:'الصورة متعملتش، جرّب تاني'}b.disabled=false}
  home();
  return{stop:()=>{timers.forEach(clearTimeout);leave()},state:()=>({S,H,solo})};
}
