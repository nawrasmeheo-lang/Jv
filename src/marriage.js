// Advanced Relationship & Marriage System — Last Day
// Persistent, consent-based NPC relationship progression and survivor household management.
const SAVE_KEY = 'last-day-marriage-v1';

const survivors = [
  { id:'maya', name:'Maya Haddad', role:'Medic', trait:'رحيمة وشجاعة', bio:'مسعفة نجت من انهيار المستشفى. تؤمن أن إنقاذ الآخرين أهم من النجاة وحدها.', likes:['medicine','help','honesty'], dislikes:['selfish','violence'], skills:['healing'], color:'#b5c18b' },
  { id:'adam', name:'Adam Kareem', role:'Engineer', trait:'هادئ وعملي', bio:'مهندس يصلح المولدات والأبواب الدفاعية. يحتاج وقتاً قبل أن يثق بأحد.', likes:['scrap','building','honesty'], dislikes:['reckless','selfish'], skills:['fortification'], color:'#9db8c7' },
  { id:'lina', name:'Lina Saleh', role:'Scout', trait:'مستقلة وفضولية', bio:'كشافة سريعة تعرف طرق المدينة ومخابئها. تقدّر الحرية والوفاء بالوعود.', likes:['explore','help','honesty'], dislikes:['controlling','cowardice'], skills:['scouting'], color:'#c7a4b8' }
];

const clamp = (v,min=0,max=100)=>Math.max(min,Math.min(max,v));
const freshState = () => ({
  day:1, selected:'maya', partner:null, engaged:null, married:false,
  sharedShelter:false, householdLevel:0, resources:35, lastDailyDay:1,
  relationships:Object.fromEntries(survivors.map(s=>[s.id,{
    trust:8, affection:5, respect:8, compatibility:50, stress:12,
    stage:'stranger', conversations:0, dates:0, gifts:0, promises:0,
    conflicts:0, resolvedConflicts:0, proposalDeclined:false, history:[]
  }]))
});
function load(){
  try { const saved=JSON.parse(localStorage.getItem(SAVE_KEY)); if(saved?.relationships) return {...freshState(),...saved}; }
  catch(e){ console.warn('Relationship save could not be loaded',e); }
  return freshState();
}
function persist(state){ try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){console.warn('Save unavailable',e);} }
function relationshipStage(r){
  const score=(r.trust*.36+r.affection*.34+r.respect*.2+r.compatibility*.1)-r.stress*.12;
  if(r.stage==='married')return 'married';
  if(r.stage==='engaged')return 'engaged';
  if(score>=72&&r.trust>=68&&r.affection>=72)return 'deep';
  if(score>=48&&r.trust>=40)return 'close';
  if(score>=24)return 'friend';
  return 'stranger';
}
function log(r,text){r.history.unshift({text,day:state.day});r.history=r.history.slice(0,12);}
let state=load();

export function initMarriageSystem({app,hud,showMessage=()=>{}}){
  const openBtn=document.createElement('button');
  openBtn.className='relationship-open';openBtn.type='button';openBtn.innerHTML='♥ <span>RELATIONSHIPS</span>';
  openBtn.setAttribute('aria-label','Open relationship and marriage system');
  hud.appendChild(openBtn);

  const panel=document.createElement('section');
  panel.className='relationship-panel hidden';
  panel.innerHTML=`
    <div class="relationship-window">
      <header class="relationship-header">
        <div><p class="relationship-kicker">SURVIVOR NETWORK // SOCIAL PROTOCOL</p><h2>THE <span>HUMAN</span> SIDE</h2><p class="relationship-subtitle">Trust is earned. A future is built together.</p></div>
        <button class="relationship-close" aria-label="Close">×</button>
      </header>
      <div class="relationship-layout">
        <nav class="survivor-list" aria-label="Survivors"></nav>
        <main class="survivor-detail"></main>
      </div>
      <footer class="relationship-footer"><span class="household-status"></span><span>PROGRESS SAVES AUTOMATICALLY</span></footer>
    </div>`;
  app.appendChild(panel);
  const list=panel.querySelector('.survivor-list'),detail=panel.querySelector('.survivor-detail');
  const close=()=>panel.classList.add('hidden');
  openBtn.addEventListener('click',()=>{render();panel.classList.remove('hidden');});
  panel.querySelector('.relationship-close').addEventListener('click',close);
  panel.addEventListener('click',e=>{if(e.target===panel)close();});
  window.addEventListener('keydown',e=>{if(e.key==='Escape')close();});

  function selected(){return survivors.find(s=>s.id===state.selected)||survivors[0];}
  function rel(id=state.selected){return state.relationships[id];}
  function actionResult(text){persist(state);render();showMessage(text);}
  function canCommit(id){const r=rel(id);return r.trust>=68&&r.affection>=72&&r.respect>=55&&r.compatibility>=45&&r.stress<55;}
  function apply(id,changes,event){
    const r=rel(id);Object.entries(changes).forEach(([k,v])=>r[k]=clamp(r[k]+v));
    if(event)log(r,event);
    r.stage=relationshipStage(r);persist(state);
  }
  function choose(id){state.selected=id;persist(state);render();}
  function talk(){
    const s=selected(),r=rel();r.conversations++;
    const gain=r.conversations%3===0?{trust:3,affection:2,respect:2,stress:-3}:{trust:2,affection:1,respect:1,stress:-1};
    apply(s.id,gain,'تحدثتما بصراحة حول الحياة قبل الكارثة وما تأملان بناءه.');
    actionResult('A meaningful conversation with '+s.name);
  }
  function help(){
    const s=selected(),r=rel();
    if(state.resources<8){showMessage('تحتاج 8 موارد لمساعدة الناجي.');return;}
    state.resources-=8;apply(s.id,{trust:8,respect:6,affection:3,stress:-7},'خاطرت بموارد الملجأ لمساعدة '+s.name+'.');
    actionResult('ساعدت '+s.name+' وكسبت ثقتها.');
  }
  function gift(){
    const s=selected(),r=rel();
    if(state.resources<5){showMessage('تحتاج 5 موارد لتقديم هدية.');return;}
    state.resources-=5;r.gifts++;
    apply(s.id,{trust:2,affection:7,respect:2,stress:-2},'قدّمت هدية بسيطة تعبّر عن اهتمامك.');
    actionResult('وصلت الهدية إلى '+s.name+'.');
  }
  function mission(){
    const s=selected(),r=rel();
    if(state.resources<3){showMessage('تحتاج 3 موارد للتحضير للمهمة.');return;}
    state.resources-=3;apply(s.id,{trust:7,respect:7,affection:4,compatibility:3,stress:5},'نجحتما في مهمة خطرة وعدتما إلى الملجأ معاً.');
    actionResult('مهمة مشتركة ناجحة مع '+s.name+'.');
  }
  function promise(){
    const r=rel();
    if(r.promises>=3){showMessage('لقد قطعت وعوداً كثيرة. دع أفعالك تتحدث الآن.');return;}
    r.promises++;apply(state.selected,{trust:5,respect:3,affection:2},'قطعت وعداً مهماً. الوفاء به سيعزز الثقة مع مرور الأيام.');
    actionResult('وعد جديد — تذكّر أن تفي به.');
  }
  function conflict(){
    const r=rel();r.conflicts++;
    apply(state.selected,{trust:-9,affection:-5,respect:-4,stress:13},'نشب خلاف بسبب ضغط النجاة ونقص الموارد.');
    actionResult('حدث خلاف. يمكنك محاولة إصلاحه بالحوار.');
  }
  function resolve(){
    const r=rel();
    if(r.conflicts<=r.resolvedConflicts){showMessage('لا يوجد خلاف عالق.');return;}
    if(state.resources<4){showMessage('تحتاج 4 موارد لمبادرة المصالحة.');return;}
    state.resources-=4;r.resolvedConflicts++;
    apply(state.selected,{trust:7,affection:4,respect:5,stress:-12},'اعتذرتما واستمع كل منكما للآخر وتم حل الخلاف.');
    actionResult('تم حل الخلاف وبناء تفاهم جديد.');
  }
  function propose(){
    const s=selected(),r=rel();
    if(!canCommit(s.id)){showMessage('الارتباط يحتاج ثقة ومودة واحتراماً وتوافقاً أكبر.');return;}
    if(r.proposalDeclined){showMessage('هذا الناجي رفض سابقاً. احترم قراره ولا تكرر الطلب.');return;}
    state.engaged=s.id;r.stage='engaged';log(r,'وافق الطرفان على الخطوبة بعد بناء علاقة متينة.');
    actionResult('تمت الخطوبة! يمكن الآن تجهيز حفل الزواج.');
  }
  function wedding(){
    const s=selected(),r=rel();
    if(state.engaged!==s.id||r.stage!=='engaged'){showMessage('يجب إتمام الخطوبة أولاً.');return;}
    if(state.resources<25){showMessage('تحتاج 25 مورداً لتجهيز حفل بسيط وآمن.');return;}
    state.resources-=25;state.partner=s.id;state.married=true;state.engaged=null;r.stage='married';
    log(r,'أقيم حفل زواج متواضع في الملجأ، وتعاهدا على حماية بعضهما.');
    state.sharedShelter=true;actionResult('مبروك! أصبحتما عائلة في هذا العالم القاسي.');
  }
  function buildHome(){
    if(!state.married){showMessage('تحتاج إلى الزواج أولاً.');return;}
    const cost=20+state.householdLevel*15;
    if(state.resources<cost){showMessage('موارد غير كافية لتطوير المسكن.');return;}
    state.resources-=cost;state.householdLevel++;
    apply(state.partner,{trust:3,respect:4,affection:4,stress:-8},'طوّرتما المسكن ليصبح أكثر أماناً وراحة.');
    actionResult('تم تطوير المسكن إلى المستوى '+state.householdLevel+'.');
  }
  function nextDay(){
    state.day++;state.resources+=4;
    survivors.forEach(s=>{
      const r=rel(s.id);
      if(r.promises>0&&r.promises<4){r.trust=clamp(r.trust+1);r.respect=clamp(r.respect+1);}
      r.stress=clamp(r.stress+(state.married&&state.partner===s.id?-5:1));
      if(r.stage!=='married'&&r.stage!=='engaged')r.stage=relationshipStage(r);
    });
    if(state.married){state.resources=Math.max(0,state.resources-(state.householdLevel+2));}
    log(rel(state.partner||state.selected),'بدأ يوم جديد في الملجأ.');
    actionResult('بدأ اليوم '+state.day+'. تم تحديث احتياجات الملجأ والعلاقات.');
  }
  function bar(label,value){
    return `<div class="rel-stat"><div><span>${label}</span><b>${Math.round(value)}%</b></div><div class="rel-track"><i style="width:${clamp(value)}%"></i></div></div>`;
  }
  function button(label,action,disabled=false,primary=false){
    return `<button type="button" class="rel-action ${primary?'primary':''}" data-action="${action}" ${disabled?'disabled':''}>${label}</button>`;
  }
  function render(){
    list.innerHTML=survivors.map(s=>{
      const r=rel(s.id),active=s.id===state.selected;
      return `<button class="survivor-card ${active?'active':''}" data-survivor="${s.id}"><span class="survivor-avatar">${s.name.split(' ').map(x=>x[0]).join('')}</span><span class="survivor-name">${s.name}<small>${s.role} · ${r.stage.toUpperCase()}</small></span>${state.partner===s.id?'<b class="married-mark">♥</b>':''}</button>`;
    }).join('');
    list.querySelectorAll('[data-survivor]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.survivor)));
    const s=selected(),r=rel();
    const score=Math.round((r.trust+r.affection+r.respect+r.compatibility)/4);
    const commitment=canCommit(s.id);
    const isPartner=state.partner===s.id;
    detail.innerHTML=`
      <div class="survivor-hero"><div><p class="relationship-kicker">${s.role.toUpperCase()} // SURVIVOR PROFILE</p><h3>${s.name}</h3><p>${s.trait}</p></div><div class="compatibility"><strong>${score}</strong><small>RELATIONSHIP<br>INDEX</small></div></div>
      <p class="survivor-bio">${s.bio}</p>
      <div class="rel-stats">${bar('الثقة',r.trust)}${bar('المودة',r.affection)}${bar('الاحترام',r.respect)}${bar('التوافق',r.compatibility)}${bar('الضغط النفسي',r.stress)}</div>
      <div class="relationship-stage"><span>RELATIONSHIP STAGE</span><b>${isPartner?'متزوجان ♥':state.engaged===s.id?'مخطوبان':r.stage==='deep'?'ارتباط عميق':r.stage==='close'?'علاقة قريبة':r.stage==='friend'?'صداقة':'بداية التعارف'}</b></div>
      <div class="rel-actions">
        ${button('تحدث بصراحة','talk')}
        ${button('قدّم هدية · 5 موارد','gift',state.resources<5)}
        ${button('ساعد في مهمة · 8 موارد','help',state.resources<8)}
        ${button('مهمة مشتركة · 3 موارد','mission',state.resources<3)}
        ${button('قطع وعد','promise',r.promises>=3)}
        ${button('حل الخلاف · 4 موارد','resolve',r.conflicts<=r.resolvedConflicts||state.resources<4)}
        ${button('حدث خلاف','conflict')}
        ${button('طلب الخطوبة','propose',!commitment||!!state.partner||!!state.engaged||r.proposalDeclined,true)}
        ${button('إقامة حفل الزواج · 25 مورداً','wedding',state.engaged!==s.id||state.resources<25,true)}
        ${isPartner?button('تطوير المسكن · '+(20+state.householdLevel*15)+' موارد','home',state.resources<20+state.householdLevel*15):''}
      </div>
      <div class="relationship-history"><h4>سجل الذكريات</h4>${r.history.length?r.history.map(h=>`<p><span>DAY ${h.day}</span>${h.text}</p>`).join(''):'<p>لم تُسجّل ذكريات بعد. ابدأ بالتعارف.</p>'}</div>
    `;
    detail.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>({
      talk,gift,help,mission,promise,resolve,conflict,propose,wedding,home:buildHome
    })[b.dataset.action]?.()));
    panel.querySelector('.household-status').textContent=`DAY ${state.day}  ·  RESOURCES ${state.resources}  ·  ${state.married?'HOUSEHOLD LV.'+state.householdLevel:'NO HOUSEHOLD'}`;
  }
  const dayBtn=document.createElement('button');
  dayBtn.type='button';dayBtn.className='relationship-day';dayBtn.textContent='NEXT DAY +';
  dayBtn.addEventListener('click',()=>{nextDay();});
  panel.querySelector('.relationship-footer').prepend(dayBtn);
  render();
  return {open:()=>{render();panel.classList.remove('hidden');},close,advanceDay:nextDay,getState:()=>structuredClone(state)};
}
