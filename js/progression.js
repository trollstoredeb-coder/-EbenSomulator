// Этап 7: карьера, достижения, контракты и постепенное расширение рынка.
(function(){
 const $=id=>document.getElementById(id);
 const money=n=>"₽ "+Math.round(n).toLocaleString("ru-RU");
 const milestones=[
  {id:"first-deal",title:"Первая сделка",desc:"Продай первое устройство",test:()=>s.deals>=1,reward:1500,xp:20},
  {id:"profit-10k",title:"Первые серьёзные деньги",desc:"Получи общую прибыль 10 000 ₽",test:()=>s.profit>=10000,reward:2500,xp:30},
  {id:"ten-deals",title:"Постоянный клиентский поток",desc:"Закрой 10 сделок",test:()=>s.deals>=10,reward:5000,xp:45},
  {id:"level-five",title:"Предприниматель",desc:"Достигни 5 уровня",test:()=>s.level>=5,reward:4000,xp:35},
  {id:"rep-ten",title:"Имя на рынке",desc:"Набери 10 репутации",test:()=>s.rep>=10,reward:3500,xp:30},
  {id:"first-repair",title:"Свой сервис",desc:"Заверши первый ремонт",test:()=>s.log.some(x=>x.includes("Отремонтировано:")),reward:2000,xp:25},
  {id:"level-ten",title:"Магнат",desc:"Достигни 10 уровня",test:()=>s.level>=10,reward:12000,xp:100}
 ];
 const ranks=[{level:1,name:"Новичок",desc:"Начало пути"},{level:3,name:"Частный перекуп",desc:"На рынке тебя начинают узнавать"},{level:5,name:"Предприниматель",desc:"Открывается расширенная витрина"},{level:8,name:"Владелец магазина",desc:"Стабильный поток предложений"},{level:12,name:"Региональный игрок",desc:"Большой бизнес и серьёзные сделки"},{level:20,name:"Легенда рынка",desc:"Высшая ступень карьеры"}];
 function ensure(){if(!s.career)s.career={claimed:[],contractClaims:[]};if(!Array.isArray(s.career.claimed))s.career.claimed=[];if(!Array.isArray(s.career.contractClaims))s.career.contractClaims=[]}
 function rank(){return [...ranks].reverse().find(x=>s.level>=x.level)||ranks[0]}
 function marketBonus(){return Math.min(12,Math.floor(Math.max(0,s.level-1)/3)*2)}
 function dailyContracts(){
  const today=s.log.filter(x=>x.startsWith("День "+s.day+" · "));
  return [
   {id:"sale",title:"Продать устройство",desc:"Закрой хотя бы одну продажу сегодня",progress:today.filter(x=>x.includes("Продан ")).length,target:1,reward:1800,xp:20},
   {id:"inspect",title:"Проверка качества",desc:"Осмотри два устройства сегодня",progress:today.filter(x=>x.includes("Осмотрен ")).length,target:2,reward:900,xp:15},
   {id:"repair",title:"Мастер на районе",desc:"Заверши ремонт сегодня",progress:today.filter(x=>x.includes("Отремонтировано:")).length,target:1,reward:1400,xp:20}
  ];
 }
 function claimMilestone(id){ensure();const m=milestones.find(x=>x.id===id);if(!m||s.career.claimed.includes(id)||!m.test())return toast("Это достижение пока не готово");s.career.claimed.push(id);s.cash+=m.reward;s.profit+=m.reward;log("Достижение: "+m.title+" · награда "+money(m.reward));const original=window.xp;if(typeof original==="function")original(m.xp);save();toast("Получено "+money(m.reward));openCareer()}
 function claimContract(id){ensure();const c=dailyContracts().find(x=>x.id===id);if(!c||c.progress<c.target||s.career.contractClaims.includes(s.day+":"+id))return toast("Контракт пока не выполнен");s.career.contractClaims.push(s.day+":"+id);s.cash+=c.reward;s.profit+=c.reward;log("Контракт выполнен: "+c.title);const original=window.xp;if(typeof original==="function")original(c.xp);save();toast("Контракт выполнен · "+money(c.reward));openCareer()}
 function openCareer(){
  ensure();const r=rank(),bonus=marketBonus();
  const achievementHtml=milestones.map(m=>{const done=m.test(),claimed=s.career.claimed.includes(m.id);return '<div class="career-row"><div class="career-icon">'+(claimed?'✓':done?'★':'◇')+'</div><div class="career-copy"><b>'+m.title+'</b><small>'+m.desc+'</small><small>Награда: '+money(m.reward)+' · '+m.xp+' XP</small></div><button '+(!done||claimed?'disabled':'')+' onclick="claimCareerMilestone(\''+m.id+'\')">'+(claimed?'Получено':done?'Забрать':'Закрыто')+'</button></div>'}).join("");
  const contractHtml=dailyContracts().map(c=>{const claimed=s.career.contractClaims.includes(s.day+":"+c.id),done=c.progress>=c.target;return '<div class="career-row"><div class="career-icon">◎</div><div class="career-copy"><b>'+c.title+'</b><small>'+c.desc+'</small><small>Прогресс: '+Math.min(c.progress,c.target)+' / '+c.target+' · '+money(c.reward)+' · '+c.xp+' XP</small><div class="career-track"><i style="width:'+Math.min(100,c.progress/c.target*100)+'%"></i></div></div><button '+(!done||claimed?'disabled':'')+' onclick="claimCareerContract(\''+c.id+'\')">'+(claimed?'Готово':done?'Забрать':'В работе')+'</button></div>'}).join("");
  const rankHtml=ranks.map(x=>'<div class="rank-step '+(s.level>=x.level?'reached':'')+'"><b>Ур. '+x.level+'</b><span>'+x.name+'</span></div>').join("");
  $("modal").innerHTML='<div class="head"><div><h2>Карьера и достижения</h2><small>Твой путь в мире перекупа</small></div><button onclick="closeModal()">✕</button></div>'+
   '<div class="career-hero"><div><small>ТЕКУЩЕЕ ЗВАНИЕ</small><h3>'+r.name+'</h3><p>'+r.desc+'</p></div><div class="career-level">УРОВЕНЬ <b>'+s.level+'</b></div></div>'+
   '<div class="career-summary"><div><small>Опыт</small><b>'+s.xp+' / '+(s.level*100)+' XP</b></div><div><small>Доп. лоты на рынке</small><b>+'+bonus+'</b></div><div><small>Достижения</small><b>'+s.career.claimed.length+' / '+milestones.length+'</b></div></div>'+
   '<h3 class="career-heading">Ежедневные контракты · день '+s.day+'</h3><div class="career-list">'+contractHtml+'</div>'+
   '<h3 class="career-heading">Достижения</h3><div class="career-list">'+achievementHtml+'</div>'+
   '<h3 class="career-heading">Лестница карьеры</h3><div class="rank-list">'+rankHtml+'</div>'+
   '<p class="career-note">Каждые 3 уровня рынок получает ещё 2 предложения (до +12). Контракты обновляются каждый игровой день. Награды можно забрать только один раз.</p>';
  showModal();
 }
 const originalMakeMarket=window.makeMarket;
 if(typeof originalMakeMarket==="function")window.makeMarket=function(){
  originalMakeMarket();
  const extra=marketBonus();
  for(let i=0;i<extra;i++){const p=pick(catalog);s.market.push(newLot(p))}
 };
 window.openCareer=openCareer;
 window.claimCareerMilestone=claimMilestone;
 window.claimCareerContract=claimContract;
 ensure();
})();
