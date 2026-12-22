// قهوة ٨٤ — the host's phone runs the match; every other phone shows the state it sends.
// The transport is a public MQTT relay: <base>/s carries the host's state, <base>/p carries players' messages.
const CATS={ahly:['الأهلي','#d92b1f'],zamalek:['الزمالك','#ffffff'],local:['دوري وكاس','#2f9e58'],egypt:['منتخب مصر','#1d1d1d'],film:['أفلام','#ffd43b'],stars:['عادل وزكي','#7a3fb0'],dir:['حكاية وإفيه','#ff8a2b'],song:['أغاني','#e8468c'],tv:['مسرح وتلفزيون','#2a62d9'],pol:['سياسة ووزرا','#8a5a34'],lit:['أدب وكتب','#0f9bb0'],sport:['رياضة وعالم','#c9f05a'],geo:['بلدنا','#4b57c9'],days:['أيام زمان','#f7b7c8']};
const ar=s=>String(s).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p))a==='on'?e.addEventListener('click',v):a in e&&a!=='style'?e[a]=v:e.setAttribute(a,v);e.append(...k.filter(x=>x!=null));return e};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('q84.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('q84.'+k,JSON.stringify(v))}catch{}}};
const sec=ms=>ar((ms/1000).toFixed(1)).replace('.','٫')+' ث';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
const T=20000,MAX=15,MIN=3,KEYS=Object.keys(CATS),STEP=360/KEYS.length;

function wheelSVG(){
  const P=(a,r)=>[200+r*Math.sin(a*Math.PI/180),200-r*Math.cos(a*Math.PI/180)].map(n=>n.toFixed(1)).join(' ');
  const segs=KEYS.map((k,i)=>{const[n,c]=CATS[k],a=i*STEP,m=a+STEP/2,dark=['#ffffff','#ffd43b','#ff8a2b','#c9f05a','#f7b7c8'].includes(c);
    return `<path d="M200 200L${P(a,176)}A176 176 0 0 1 ${P(a+STEP,176)}Z" fill="${c}" stroke="#063f46" stroke-width="3"/><text transform="rotate(${m-90} 200 200)${i>=KEYS.length/2?' rotate(180 308 200)':''}" x="308" y="206" text-anchor="middle" font-size="${n.length>10?15:19}" font-family="Lalezar,Tahoma" fill="${dark?'#08262a':'#fff'}">${n}</text>`}).join('');
  const bulbs=Array.from({length:20},(_,i)=>`<circle cx="${P(i*18,188).split(' ')[0]}" cy="${P(i*18,188).split(' ')[1]}" r="4.5" fill="${i%2?'#fff':'#ffd43b'}"/>`).join('');
  return `<svg viewBox="0 0 400 412" role="img" aria-label="عجلة المجالات"><ellipse cx="200" cy="214" rx="198" ry="197" fill="#063f46"/><circle cx="200" cy="200" r="199" fill="#ff4a30"/>${bulbs}<g class="rot">${segs}</g><circle cx="200" cy="200" r="38" fill="#fff"/><circle cx="200" cy="200" r="31" fill="#ff4a30"/><text x="200" y="212" text-anchor="middle" font-size="32" font-family="Lalezar,Tahoma" fill="#fff">٨٤</text><path d="M181 2h38l-19 40z" fill="#fff" stroke="#063f46" stroke-width="4" stroke-linejoin="round"/></svg>`}

function startGame(root,{questions,online,test}){
  const show=(...k)=>root.replaceChildren(...k.filter(x=>x!=null&&x!==''));
  let S=null,H=null,net=null,me=store.get('me',null),code=null,isHost=false,solo=false,shown='',qStart=0,mine=null,raf=0,hostSeen=0,ticker=0;
  if(!me)store.set('me',me={id:Math.random().toString(36).slice(2,10),n:''});
  const invite=()=>(location.href.split('#')[0])+'#r'+code;

  // ---------- network
  // Everyone talks on every relay they can reach, so one blocked port or one relay down does not lock a player out.
  // Repeated messages are harmless: answers, joins and spins are only counted once.
  function connect(c,host){return new Promise((ok,no)=>{
    const base='qahwa84/'+c,cls=(test?test.split(','):BROKERS).map(url=>mqtt.connect(url,{connectTimeout:8000,reconnectPeriod:4000,clientId:'q84'+Math.random().toString(36).slice(2)}));
    const pub=(t,m,o)=>{const x=JSON.stringify(m);cls.forEach(l=>l.connected&&l.publish(base+t,x,o))};
    let up=false;const t=setTimeout(()=>{if(!up){cls.forEach(l=>l.end(true));no(new Error('net'))}},12000);
    cls.forEach(l=>{
      l.on('error',()=>{});
      l.on('connect',()=>{l.subscribe(base+(host?'/p':'/s'),{qos:1});if(host)S&&l.publish(base+'/s',JSON.stringify(S),{qos:1,retain:true});else l.publish(base+'/p',JSON.stringify({t:'join',id:me.id,n:me.n}),{qos:1});
        if(!up){up=true;clearTimeout(t);ok({send:m=>pub('/p',m,{qos:1}),state:s=>pub('/s',s,{qos:1,retain:true}),end:()=>cls.forEach(x=>x.end(true))})}});
      l.on('message',(_,b)=>{let m;try{m=JSON.parse(b.toString())}catch{return}host?onPlayer(m):onState(m)})})
  })}
  // ---------- host
  const save=()=>{if(!solo)store.set('host',{code,S,H,at:Date.now()})};
  const push=()=>{S.v++;save();net?.state(S);draw()};
  const live=p=>solo||p.id===me.id||Date.now()-(H.seen[p.id]||0)<16000;
  function onPlayer(m){
    if(!m||typeof m.id!=='string'||m.id.length>20||!H)return;
    const p=S.ps.find(x=>x.id===m.id);
    if(m.t==='join'){
      const n=String(m.n||'').trim().slice(0,16);if(!n)return;
      H.seen[m.id]=Date.now();
      if(p){if(p.n!==n||p.off){p.n=n;p.off=0;push()}return}
      if(S.ps.length>=MAX){return}
      S.ps.push({id:m.id,n,sc:0,ok:0});push();return}
    if(!p)return;H.seen[m.id]=Date.now();
    if(m.t==='f'){if(S.ph==='rev'&&H.q&&m.q===H.q.id){const f=store.get('flag',{});f[H.q.id]=H.q.q;store.set('flag',f)}return}
    if(m.t==='spin'&&S.ph==='turn'&&S.ps[S.turn]?.id===m.id)spin();
    if(m.t==='a'&&S.ph==='q'&&m.r===S.round&&!H.ans[m.id]&&Number.isInteger(m.c)&&m.c>=0&&m.c<4){
      const real=Date.now()-H.at,ms=Math.min(T,Math.max(300,+m.ms||T,real-4000));
      H.ans[m.id]=[m.c,ms];S.done=Object.keys(H.ans).length;
      if(S.ps.filter(live).every(x=>H.ans[x.id]))reveal();else push()}
  }
  function spin(){
    const used=new Set([...H.used,...Object.keys(store.get('flag',{}))]),gs=new Set(H.groups),pool=questions.filter(q=>!used.has(q.id)&&!gs.has(q.g));
    let cats=KEYS.filter(k=>pool.some(q=>q.c===k));
    if(!cats.length){H.used=[];H.groups=[];return spin()}
    if(cats.length>1)cats=cats.filter(k=>k!==S.cat);
    const k=cats[Math.floor(Math.random()*cats.length)],all=pool.filter(q=>q.c===k),long=all.filter(q=>q.q.length>=50),l=long.length&&Math.random()<.7?long:all,q=l[Math.floor(Math.random()*l.length)];
    H.used.push(q.id);H.groups.push(q.g);store.set('used',H.used.slice(-3000));
    const opts=shuffle(q.a);H.q=q;H.right=opts.indexOf(q.a[0]);H.next={q:q.q,a:opts,id:q.id};H.ans={};
    const target=360-(KEYS.indexOf(k)+.2+Math.random()*.6)*STEP;
    S.rot=Math.ceil(S.rot/360)*360+1440+target;S.cat=k;S.ph='spin';H.due=Date.now()+4900;push()}
  function ask(){S.ph='q';S.q=H.next;S.done=0;S.rev=null;H.at=Date.now();H.due=H.at+T+2500;push()}
  function reveal(){
    const got={};for(const p of S.ps){const a=H.ans[p.id];p.last=0;p.ms=a?a[1]:0;p.st=a?(a[0]===H.right?1:2):0;if(a){const y=a[0]===H.right;p.last=y?100+Math.round(100*(1-a[1]/T)):0;if(y){p.sc+=p.last;p.ok++}got[p.id]=a[0]}}
    S.rev={right:H.right,got};S.ph='rev';H.due=Date.now()+6500;push()}
  function next(){
    if(S.round>=S.rounds){S.ph='end';H.due=0;push();return}
    S.round++;let n=S.ps.length;do S.turn=(S.turn+1)%S.ps.length;while(--n>0&&!live(S.ps[S.turn]));
    S.ph='turn';H.due=Date.now()+20000;push()}
  function tick(){
    if(!isHost||!H)return;const now=Date.now();
    let ch=false;for(const p of S.ps){const off=live(p)?0:1;if((p.off||0)!==off){p.off=off;ch=true}}
    if(H.due&&now>=H.due){H.due=0;({turn:spin,spin:ask,q:reveal,rev:next})[S.ph]?.();return}
    if(ch)push();else if(now-(H.beat||0)>4000){H.beat=now;net?.state(S)}}
  async function host(resume){
    isHost=true;let err;
    if(resume){code=resume.code;S=resume.S;H=resume.H;H.seen={};S.ps.forEach(p=>H.seen[p.id]=Date.now());if(H.due)H.due=Date.now()+4000}
    else{S={v:0,ph:'lobby',ps:[{id:me.id,n:me.n,sc:0,ok:0}],turn:-1,round:0,rounds:+store.get('rounds',15),rot:0,done:0};H={seen:{},used:store.get('used',[]),groups:[],ans:{},due:0}}
    if(!solo){
      if(!resume)code=Array.from({length:5},()=>'2345679'[Math.floor(Math.random()*7)]).join('');
      try{net=await connect(code,true)}catch(e){err=e}}
    if(err){isHost=false;S=H=null;return home('مقدرناش نوصل للسيرفر. جرّب شبكة تانية وافتح الترابيزة من جديد.')}
    ticker=setInterval(tick,250);push();solo&&next();awake()}
  // ---------- player
  function onState(s){if(!s||!Array.isArray(s.ps)||(S&&s.v<S.v&&s.round>=S.round&&s.ph!=='lobby'))return;hostSeen=Date.now();S=s;draw()}
  async function join(c){
    code=c;isHost=false;show(el('p',{className:'msg'},'بندخلك الترابيزة…'));
    try{net=await connect(c,false)}catch{return home('مقدرناش نوصل للسيرفر. جرّب شبكة تانية.')}
    store.set('room',c);awake();
    ticker=setInterval(()=>{net.send({t:'join',id:me.id,n:me.n});const w=root.querySelector('#lost');if(w)w.hidden=Date.now()-hostSeen<14000},5000);
    setTimeout(()=>{if(!S){leave();home('مفيش ترابيزة مفتوحة بالرقم ده. اتأكد منه من صاحب الترابيزة.')}},12000)}
  const act=m=>isHost?onPlayer({id:me.id,...m}):net.send({id:me.id,...m});
  function leave(){clearInterval(ticker);cancelAnimationFrame(raf);net?.end();net=null;S=H=null;isHost=solo=false;shown='';store.set('host',null)}
  async function awake(){try{await navigator.wakeLock?.request('screen')}catch{}}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S)awake()});

  // ---------- screens
  const wheel=()=>{const d=el('div',{className:'wheel'});d.innerHTML=wheelSVG();return d};
  const nameField=()=>el('div',{},el('label',{htmlFor:'pname'},'اسمك أو اسم الدلع'),el('input',{id:'pname',maxLength:16,value:me.n,autocomplete:'off',placeholder:'مثلًا: الكابتن'}));
  const takeName=()=>{const i=root.querySelector('#pname'),n=i.value.trim();if(!n){i.focus();i.placeholder='اكتب اسمك الأول';return false}me.n=n;store.set('me',me);return true};
  function home(err){
    shown='';const m=/^#r(\d{5})$/.exec(location.hash),old=store.get('host',null),res=online&&old&&old.S&&old.S.ph!=='end'&&Date.now()-old.at<3*3600e3;
    const rounds=el('select',{id:'rounds'},...[10,15,25,40].map(n=>el('option',{value:n,selected:n==store.get('rounds',15)},ar(n)+' سؤال')));
    const go=f=>()=>{if(takeName()){store.set('rounds',+rounds.value);f()}};
    const codeIn=el('input',{id:'rcode',inputMode:'numeric',maxLength:5,value:m?m[1]:'',placeholder:'٥ أرقام'});
    show(el('h1',{},'قهوة ٨٤'),el('p',{className:'sub'},'كورة وأفلام وأغاني وسياسة. لف العجلة، وأسرع إجابة صح تكسب أكتر.'),wheel(),
      err?el('p',{className:'err',role:'alert'},err):null,
      el('div',{className:'card stack2'},nameField(),
        m&&online?el('button',{on:go(()=>join(m[1]))},'ادخل الترابيزة '+ar(m[1])):null,
        res?el('button',{on:go(()=>host(old))},'كمّل الماتش اللي كان مفتوح'):null,
        el('div',{className:'row'},el('div',{},el('label',{htmlFor:'rounds'},'عدد الأسئلة'),rounds),
          online?el('button',{className:m?'alt':'',on:go(()=>host())},'افتح ترابيزة'):null),
        online&&!m?el('div',{className:'row'},el('div',{},el('label',{htmlFor:'rcode'},'معاك رقم ترابيزة؟'),codeIn),el('button',{className:'alt',on:go(()=>{const c=codeIn.value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();/^\d{5}$/.test(c)?join(c):codeIn.focus()})},'ادخل')):null,
        el('button',{className:'alt',on:go(()=>{solo=true;host()})},'العب لوحدك تدريب')))}
  const list=(o={})=>{const ps=S.ph==='lobby'?S.ps:[...S.ps].sort((a,b)=>b.sc-a.sc);
    return el('ul',{className:'ps'},...ps.map((p,i)=>el('li',{className:(p.id===me.id?'me ':'')+(p.off?'off':'')},S.ph==='lobby'?null:el('span',{},ar(i+1)),el('b',{},p.n+(p.off?' (فصل)':'')),o.last?el('span',{className:'pl'},p.st===1?`صح في ${sec(p.ms)}، زيادة ${ar(p.last)}`:p.st===2?`غلط في ${sec(p.ms)}`:'ماجاوبش'):null,o.ok?el('span',{className:'pl'},ar(p.ok)+' صح'):null,S.ph==='lobby'?null:el('span',{className:'sc'},ar(p.sc)))))};
  const lost=()=>isHost?null:el('p',{id:'lost',className:'err',hidden:true},'صاحب الترابيزة فصل. استنوه يفتح الصفحة تاني والماتش هيكمل.');
  const top=()=>el('div',{className:'top'},el('span',{},`سؤال ${ar(S.round)} من ${ar(S.rounds)}`),el('span',{},CATS[S.cat]?.[0]&&['q','rev'].includes(S.ph)?CATS[S.cat][0]:''));
  function draw(){
    if(!S)return;const turn=S.ps[S.turn],myTurn=turn?.id===me.id,joined=S.ps.some(p=>p.id===me.id);
    if(S.ph==='q'&&shown===`q${S.round}`){const c=root.querySelector('#cnt');if(c)c.textContent=`جاوب ${ar(S.done)} من ${ar(S.ps.filter(p=>!p.off).length)}`;return}
    const key=S.ph==='q'?`q${S.round}`:S.ph+S.round+JSON.stringify(S.ps)+S.turn;if(key===shown)return;
    const was=shown;shown=key;cancelAnimationFrame(raf);
    if(!joined&&!isHost&&S.ps.length>=MAX){show(el('p',{className:'msg'},'الترابيزة كملت ١٥ لاعب.'));return}
    if(S.ph==='lobby'){
      const cp=el('button',{on:async()=>{try{await navigator.clipboard.writeText(`يلا على قهوة ٨٤! ادخل من هنا: ${invite()}`);cp.textContent='اتنسخت، ابعتها على الجروب'}catch{cp.textContent=invite()}}},'انسخ الدعوة');
      show(el('h1',{},'الترابيزة'),el('div',{className:'card stack2'},el('div',{className:'big code'},code),isHost?cp:null,
        el('p',{className:'sub'},isHost?'ابعت اللينك أو الرقم للشلة. خلّي الصفحة دي مفتوحة طول الماتش، موبايلك هو اللي بيدير اللعبة.':'مستنيين صاحب الترابيزة يبدأ.')),
        el('div',{className:'card'},el('h2',{},`${ar(S.ps.length)} على الترابيزة`),list()),
        isHost?el('button',{style:'width:100%;margin-top:14px',disabled:S.ps.length<MIN,on:next},S.ps.length<MIN?`مستنيين ${ar(MIN-S.ps.length)} كمان`:'ابدأ الماتش'):null,lost());return}
    if(S.ph==='turn'||S.ph==='spin'){
      let w=root.querySelector('.wheel.g');
      const m=el('p',{className:'msg',id:'tm'},S.ph==='spin'?'العجلة بتلف…':myTurn?'دورك، لف العجلة':`الدور على ${turn?.n||''}`);
      const b=S.ph==='turn'&&(myTurn||isHost)?el('button',{id:'sp',style:'width:100%',on:()=>myTurn?act({t:'spin'}):spin()},myTurn?'لف العجلة':`لف مكان ${turn.n}`):null;
      const from=Math.floor((S.rot-1)/360)*0+(root.dataset.rot||0);
      if(!w){w=wheel();w.classList.add('g')}
      show(top(),w,m,b||'',solo?'':list(),lost()||'');
      const g=w.querySelector('.rot');
      g.style.transition='none';g.style.transform=`rotate(${from}deg)`;g.getBoundingClientRect();
      if(S.ph==='spin'){g.style.transition='';requestAnimationFrame(()=>{g.style.transform=`rotate(${S.rot}deg)`})}
      else if(S.round===1&&!root.dataset.rot)g.style.transform='rotate(0deg)';
      root.dataset.rot=S.rot;return}
    if(S.ph==='q'||S.ph==='rev'){
      const rev=S.ph==='rev';if(!rev){qStart=performance.now();mine=null}
      const got=rev?S.rev.got[me.id]:null;
      const bs=S.q.a.map((a,i)=>el('button',{disabled:rev||!joined,className:rev?(i===S.rev.right?'right':i===got?'wrong':''):'',on:e=>{
        if(mine!=null)return;mine=i;const ms=Math.round(performance.now()-qStart);bs.forEach(b=>b.disabled=true);e.currentTarget.classList.add('pick');
        const u=root.querySelector('#cnt');u.dataset.w=1;act({t:'a',r:S.round,c:i,ms})}},ar(a)));
      const bar=el('i'),p=S.ps.find(x=>x.id===me.id);
      show(top(),rev?'':el('div',{className:'bar'},bar),el('div',{className:'q',style:rev?'margin-top:12px':''},ar(S.q.q)),el('div',{className:'ans'},...bs),
        el('p',{className:'msg',id:'cnt','aria-live':'polite'},rev?(got==null?'ملحقتش تجاوب':got===S.rev.right?`صح! ${ar(p.last)} نقطة، منهم ${ar(p.last-100)} سرعة`:'غلط المرة دي'):`جاوب ${ar(S.done)} من ${ar(S.ps.filter(x=>!x.off).length)}`),
        rev&&!solo&&S.ps.some(x=>x.st===1)?el('p',{className:'sub',style:'font-weight:700'},(f=>`أسرع واحد: ${f.n} في ${sec(f.ms)}`)(S.ps.filter(x=>x.st===1).sort((a,b)=>a.ms-b.ms)[0])):'',
        rev&&isHost?el('button',{style:'width:100%',on:next},S.round>=S.rounds?'النتيجة النهائية':'اللي بعده'):'',rev?list({last:1}):'',rev&&joined&&S.q.id?el('button',{className:'flag',on:e=>{e.currentTarget.disabled=true;e.currentTarget.textContent='اتبلّغ عنه، مش هيطلع تاني';act({t:'f',q:S.q.id})}},'السؤال ده غلط'):'',lost()||'');
      if(!rev){const f=()=>{const t=Math.max(0,1-(performance.now()-qStart)/T);bar.style.transform=`scaleX(${t})`;if(t>0)raf=requestAnimationFrame(f);else bs.forEach(b=>b.disabled=true)};f()}
      window.scrollTo(0,0);return}
    if(S.ph==='end'){
      const hi=Math.max(...S.ps.map(p=>p.sc)),w=S.ps.filter(p=>p.sc===hi),lo=[...S.ps].sort((a,b)=>a.sc-b.sc)[0];
      show(el('div',{className:'win'},el('div',{},solo?'نتيجتك':w.length>1?'تعادل على القمة':'معلم القهوة'),el('div',{className:'big'},solo?ar(hi):w.map(p=>p.n).join(' و')),solo?'':el('div',{},ar(hi)+' نقطة')),
        solo||S.ps.length<2?'':el('p',{className:'msg'},`المشاريب على ${lo.n}`),list({ok:1}),
        isHost&&!solo?el('button',{style:'width:100%;margin-top:14px',on:()=>{S.ps=S.ps.filter(live).map(p=>({id:p.id,n:p.n,sc:0,ok:0}));Object.assign(S,{ph:'lobby',round:0,turn:-1,rev:null,q:null});H.groups=[];H.ans={};push()}},'ماتش تاني بنفس الشلة'):'',
        isHost&&Object.keys(store.get('flag',{})).length?el('button',{className:'flag',on:async e=>{const b=e.currentTarget,t='أسئلة اتبلّغ عنها في قهوة ٨٤:\n'+Object.entries(store.get('flag',{})).map(([i,q])=>q+' ['+i+']').join('\n');try{await navigator.clipboard.writeText(t);b.textContent='اتنسخت'}catch{prompt('انسخ من هنا',t)}}},`انسخ الأسئلة اللي اتبلّغ عنها (${ar(Object.keys(store.get('flag',{})).length)})`):'',
        el('button',{className:'alt',style:'width:100%;margin-top:10px',on:()=>{leave();home()}},'رجوع للبداية'))}
  }
  home();
  return{stop:leave,state:()=>({S,H,solo})};
}
