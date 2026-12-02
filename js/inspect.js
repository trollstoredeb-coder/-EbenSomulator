// Расширенная игровая диагностика техники. Все проверки симулируются внутри игры.
const inspectionTests = [
  {id:"screen",name:"Экран и сенсор",icon:"▣",desc:"Пиксели, яркость, выгорание и отклик касания",cost:100},
  {id:"body",name:"Корпус и стекло",icon:"◇",desc:"Царапины, сколы, рамка и следы падений",cost:100},
  {id:"biometric",name:"Биометрия",icon:"◎",desc:"Face ID, Touch ID или сканер отпечатка",cost:120},
  {id:"camera",name:"Камеры",icon:"◉",desc:"Основная камера, фронталка и стабилизация",cost:120},
  {id:"audio",name:"Звук и микрофоны",icon:"♫",desc:"Динамики, микрофоны и запись голоса",cost:100},
  {id:"connect",name:"Связь и SIM",icon:"⌁",desc:"Wi-Fi, Bluetooth, мобильная сеть и SIM",cost:120},
  {id:"battery",name:"Аккумулятор",icon:"▰",desc:"Здоровье батареи, циклы и зарядка",cost:100},
  {id:"port",name:"Разъёмы и кабель",icon:"⌁",desc:"Порт зарядки, контакт и комплектность",cost:80},
  {id:"account",name:"Статус аккаунта",icon:"⌑",desc:"Проверка статуса блокировки и предупреждений",cost:0},
  {id:"history",name:"История устройства",icon:"◷",desc:"Гарантия, история цены и сведения продавца",cost:0},
  {id:"stress",name:"Стресс-тест",icon:"⌁",desc:"Симулированная проверка стабильности под нагрузкой",cost:180},
  {id:"moisture",name:"Индикатор влаги",icon:"◇",desc:"Проверка игрового индикатора попадания влаги",cost:100}
];
function ensureInspection(x){
  if(!x.inspection){
    x.inspection={level:x.inspected?"full":"none",checks:{},teardown:false,scratchFound:[]};
    if(x.inspected) inspectionTests.forEach(t=>x.inspection.checks[t.id]=true);
  }
  if(!x.inspection.checks)x.inspection.checks={};
  if(!Array.isArray(x.inspection.scratchFound))x.inspection.scratchFound=[];
  if(!x.inspection.scratchSpots){
    const pool=[0,1,2,3,4,5,6,7,8].sort(()=>Math.random()-.5);
    x.inspection.scratchSpots=pool.slice(0,3);
  }
  return x.inspection;
}
function inspectionResult(x,id){
  const d=x.defects||[],has=re=>d.some(v=>re.test(v));
  const outcomes={
    screen:has(/экран|диспле|выгора|трещин/i)?"Обнаружены следы повреждения дисплея":"Экран работает штатно",
    body:has(/царап|скол|потёр|корпус|крышк/i)?"Есть заметные следы использования":"Серьёзных повреждений корпуса не найдено",
    biometric:Math.random()<.055?"Биометрия работает нестабильно":"Биометрия отвечает корректно",
    camera:has(/камер/i)?"Есть проблема с камерой":"Камеры работают штатно",
    audio:has(/динамик|микрофон/i)?"Обнаружена проблема со звуком":"Динамики и микрофоны исправны",
    connect:Math.random()<.045?"Есть нестабильность беспроводного модуля":"Wi-Fi, Bluetooth и SIM отвечают",
    battery:(has(/батар/i)||x.battery<80)?"Аккумулятор заметно изношен":"Состояние аккумулятора хорошее",
    port:has(/разъём|кабел/i)?"Порт или комплект требуют внимания":"Разъём зарядки работает стабильно",
    account:x.lock&&x.lock!=="Нет блокировок"?"ВНИМАНИЕ: "+x.lock:"Активных блокировок не обнаружено",
    history:x.warranty?"Есть отметка о гарантии":"Подтверждённая гарантия не указана",
    stress:has(/перегрев|выключ|производ/i)?"Под нагрузкой возможны сбои":"Короткий стресс-тест пройден",
    moisture:has(/влаг/i)?"Есть признаки контакта с влагой":"Игровой индикатор влаги чистый"
  };
  return outcomes[id]||"Проверка завершена";
}
function inspectionStatus(x,id){
  const state=ensureInspection(x);
  if(!state.checks[id])return '<span class="inspection-pending">Не проверено</span>';
  const result=inspectionResultCached(x,id);
  const bad=/обнаруж|проблем|внимание|нестабиль|изношен|сбо|влаг/i.test(result);
  return '<span class="'+(bad?"inspection-bad":"inspection-good")+'">'+result+'</span>';
}
function inspectionResultCached(x,id){
  ensureInspection(x);
  if(!x.inspection.results)x.inspection.results={};
  if(!x.inspection.results[id])x.inspection.results[id]=inspectionResult(x,id);
  return x.inspection.results[id];
}
function inspectionCard(x,t){
  const state=ensureInspection(x),done=!!state.checks[t.id];
  return '<article class="inspection-card"><div class="inspection-card-top"><span class="inspection-icon">'+t.icon+'</span><span class="inspection-price">'+(t.cost?('₽ '+t.cost):'Бесплатно')+'</span></div><b>'+t.name+'</b><small>'+t.desc+'</small><div class="inspection-result">'+(done?inspectionStatus(x,t.id):'<span class="inspection-pending">Не проверено</span>')+'</div><button '+(done?'disabled':'')+' onclick="runInspectionCheck(\''+t.id+'\')">'+(done?'Проверено':'Проверить')+'</button></article>';
}
function openInspect(id,owned){
  const x=(owned?s.inventory:s.market).find(a=>a.id===id);if(!x)return;
  modalItem={id,owned};ensureInspection(x);
  const state=x.inspection,done=Object.keys(state.checks).filter(k=>state.checks[k]).length;
  const cards=inspectionTests.map(t=>inspectionCard(x,t)).join('');
  const seller=owned?'':'<section class="inspection-seller"><b>Вопросы продавцу</b><p class="meta">Ответы могут быть неполными — сопоставляй их с результатами тестов.</p><div class="field"><select id="sellerQuestion"><option value="battery">Аккумулятор меняли?</option><option value="repairs">Устройство ремонтировали?</option><option value="moisture">Был контакт с влагой?</option><option value="account">Все аккаунты отвязаны?</option></select></div><button onclick="askSellerQuestion()">Задать вопрос</button><div id="sellerAnswer" class="inspection-answer">Продавец пока ничего не ответил.</div></section>';
  const teardown=owned?'<section class="inspection-extra"><div><b>Виртуальная разборка</b><p class="meta">Игровой осмотр внутренних модулей без реальных инструкций по ремонту.</p></div><button '+(state.teardown?'disabled':'')+' onclick="startTeardown()">'+(state.teardown?'Завершено':'Открыть · ₽ 1 200')+'</button>'+(state.teardown?'<div class="inspection-answer">Плата: '+(state.results?.moisture||'проверена')+' · Аккумулятор: '+(state.results?.battery||'проверен')+' · Следы прошлого ремонта: '+((x.defects||[]).includes("После ремонта")?"найдены":"не отмечены")+'</div>':'')+'</section>':'';
  $('modal').innerHTML='<div class="head"><div><h2>Диагностика устройства</h2><small>'+x.name+' · '+(x.storage_gb?x.storage_gb+' ГБ · ':'')+(x.condition||'подержанное устройство')+'</small></div><button onclick="closeModal()">✕</button></div><div class="inspection-summary"><div><b>'+done+'/12</b><small>проверок пройдено</small></div><div class="inspection-progress"><i style="width:'+(done/12*100)+'%"></i></div><span class="pill">'+(state.level==="full"?"Полная диагностика":state.level==="basic"?"Базовый осмотр":"Не осмотрено")+'</span></div><div class="inspection-actions"><button class="primary" onclick="inspectNow(\'basic\')" '+(state.level!=="none"?'disabled':'')+'>Базовый осмотр · ₽ 300</button><button onclick="inspectNow(\'full\')" '+(state.level==="full"?'disabled':'')+'>Полная диагностика · ₽ 850</button></div><div class="inspection-grid">'+cards+'</div><section class="inspection-extra"><div><b>Мини-игра: найди царапины</b><p class="meta">Найди три отмеченные зоны на условной поверхности устройства.</p></div><button onclick="startScratchGame()">Начать поиск</button></section>'+seller+teardown+'<div class="notice">Статусы аккаунтов показываются только как предупреждения. Игра не предлагает обходить блокировки или проверять чужие учётные записи.</div><div class="modalActions">'+(owned?'<button onclick="sellItem('+x.id+')">Продать</button><button onclick="sellForParts('+x.id+')">Сдать на запчасти</button>':'<button onclick="openTrade('+x.id+')">Обсудить цену</button>')+'<button class="primary" onclick="closeModal()">Готово</button></div>';
  showModal();
}
function inspectNow(level="basic"){
  const x=(modalItem.owned?s.inventory:s.market).find(a=>a.id===modalItem.id);if(!x)return;
  const state=ensureInspection(x),cost=level==="full"?850:300;
  if(state.level==="full")return toast("Полная диагностика уже проведена");
  if(s.cash<cost)return toast("Не хватает денег на диагностику");
  s.cash-=cost;state.level=level;x.inspected=true;
  const basic=["screen","body","battery"];
  const full=inspectionTests.map(t=>t.id);
  (level==="full"?full:basic).forEach(id=>{state.checks[id]=true;inspectionResultCached(x,id)});
  log((level==="full"?"Полная диагностика: ":"Базовый осмотр: ")+x.name+" · "+fmt(cost));
  save();render();openInspect(x.id,modalItem.owned);
  toast(level==="full"?"Полная диагностика завершена":"Базовый осмотр завершён");
}
function runInspectionCheck(id){
  const x=(modalItem.owned?s.inventory:s.market).find(a=>a.id===modalItem.id);if(!x)return;
  const state=ensureInspection(x),test=inspectionTests.find(t=>t.id===id);if(!test)return;
  if(state.level==="none")return toast("Сначала проведи базовый осмотр");
  if(state.checks[id])return toast("Эта проверка уже выполнена");
  if(s.cash<test.cost)return toast("Не хватает денег на тест");
  s.cash-=test.cost;state.checks[id]=true;inspectionResultCached(x,id);
  log("Проверка «"+test.name+"»: "+x.name+" · "+fmt(test.cost));
  save();render();openInspect(x.id,modalItem.owned);
}
function startScratchGame(){
  const x=(modalItem.owned?s.inventory:s.market).find(a=>a.id===modalItem.id);if(!x)return;
  const state=ensureInspection(x);state.scratchFound=[];
  $('modal').innerHTML='<div class="head"><div><h2>Осмотр поверхности</h2><small>'+x.name+'</small></div><button onclick="openInspect('+x.id+','+!!modalItem.owned+')">Назад</button></div><p class="meta">Найди три скрытые царапины. Нажимай на ячейки поверхности.</p><div class="scratch-grid">'+Array.from({length:9},(_,i)=>'<button class="scratch-cell" id="scratch-'+i+'" onclick="scratchTap('+i+')">＋</button>').join('')+'</div><div id="scratchProgress" class="inspection-answer">Найдено: 0 из 3</div>';
}
function scratchTap(index){
  const x=(modalItem.owned?s.inventory:s.market).find(a=>a.id===modalItem.id);if(!x)return;
  const state=ensureInspection(x),cell=$("scratch-"+index);if(!cell||cell.disabled)return;
  cell.disabled=true;
  if(state.scratchSpots.includes(index)){
    state.scratchFound.push(index);cell.textContent="✦";cell.classList.add("scratch-found");
  }else{cell.textContent="·";cell.classList.add("scratch-empty")}
  $("scratchProgress").textContent="Найдено: "+state.scratchFound.length+" из 3";
  if(state.scratchFound.length===3){
    state.checks.body=true;state.results=state.results||{};state.results.body=inspectionResult(x,"body");
    save();toast("Поверхность осмотрена");setTimeout(()=>openInspect(x.id,modalItem.owned),450);
  }
}
function askSellerQuestion(){
  const x=s.market.find(a=>a.id===modalItem?.id);if(!x)return;
  const key=$("sellerQuestion")?.value||"battery",v=x.seller;
  if(v.patience<=0)return toast("Продавец больше не хочет отвечать");
  v.patience=Math.max(0,v.patience-1);
  const truth={
    battery:(x.battery<82||x.defects.some(d=>/батар/i.test(d)))?"«Батарея уже не новая, держит не идеально»":"«С зарядом проблем вроде не было»",
    repairs:x.defects.includes("После ремонта")?"«Да, кое-что ремонтировали»":"«Серьёзного ремонта не припомню»",
    moisture:x.defects.some(d=>/влаг/i.test(d))?"«Кажется, однажды попадала вода»":"«С водой проблем не было»",
    account:x.lock!=="Нет блокировок"?"«С аккаунтом есть нюансы, лучше внимательно проверить»":"«Насколько знаю, ограничений нет»"
  };
  const reliability=v.type==="Уступчивый"?.92:v.type==="Коллекционер"?.72:v.type==="Жёсткий"?.55:.78;
  const answer=Math.random()<reliability?truth[key]:"«Не помню точно, давно пользуюсь. Сам всё проверь»";
  $("sellerAnswer").textContent=answer;save();toast("Продавец ответил");
}
function startTeardown(){
  const x=s.inventory.find(a=>a.id===modalItem?.id);if(!x)return;
  const state=ensureInspection(x);if(state.level!=="full")return toast("Нужна полная диагностика");
  if(state.teardown)return toast("Разборка уже завершена");
  if(s.cash<1200)return toast("Не хватает на виртуальную разборку");
  s.cash-=1200;state.teardown=true;state.checks.moisture=true;state.checks.battery=true;
  state.results=state.results||{};state.results.moisture=inspectionResult(x,"moisture");state.results.battery=inspectionResult(x,"battery");
  log("Виртуальная разборка "+x.name+" · ₽ 1 200");save();render();openInspect(x.id,true);toast("Внутренние модули проверены");
}
