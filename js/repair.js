// Этап 5: мастерская, запчасти, качество ремонта и очередь заказов.
(function(){
  const $=id=>document.getElementById(id);
  const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const money=n=>"₽ "+Math.round(n).toLocaleString("ru-RU");
  const parts={
    display:{name:"Дисплейный модуль",cost:5400,icon:"▣"},
    battery:{name:"Аккумулятор",cost:1900,icon:"▰"},
    camera:{name:"Модуль камеры",cost:2800,icon:"◉"},
    audio:{name:"Динамик / микрофон",cost:1500,icon:"♫"},
    port:{name:"Разъём зарядки",cost:1200,icon:"⌁"},
    body:{name:"Корпусные детали",cost:1700,icon:"◇"},
    board:{name:"Плата и мелкие компоненты",cost:4200,icon:"⌘"},
    misc:{name:"Универсальные компоненты",cost:900,icon:"＋"}
  };
  const jobs=[
    {match:/экран|диспле|трещин|разбит|выгора/i,part:"display",labor:2100,days:2,value:.16},
    {match:/батаре/i,part:"battery",labor:900,days:1,value:.08},
    {match:/камер/i,part:"camera",labor:1300,days:1,value:.10},
    {match:/микрофон|динамик/i,part:"audio",labor:850,days:1,value:.07},
    {match:/разъём|заряд/i,part:"port",labor:800,days:1,value:.06},
    {match:/царап|скол|потёр|корпус|крышк/i,part:"body",labor:700,days:1,value:.045},
    {match:/влаг|плата|после ремонта/i,part:"board",labor:2600,days:2,value:.09}
  ];
  const quality={
    budget:{name:"Эконом",mult:.82,days:1,bonus:.025,desc:"Дешевле, но без дополнительной гарантии"},
    standard:{name:"Стандарт",mult:1,days:0,bonus:.06,desc:"Баланс цены и качества"},
    premium:{name:"Премиум",mult:1.38,days:1,bonus:.11,desc:"Дольше и дороже, зато выше итоговая оценка"}
  };
  function ensureWorkshop(){
    if(!s.partsStock)s.partsStock={display:1,battery:1,camera:0,audio:1,port:1,body:1,board:0,misc:2};
    if(!Array.isArray(s.repairQueue))s.repairQueue=[];
    if(!Array.isArray(s.repairHistory))s.repairHistory=[];
    if(!Number.isFinite(s.mechanicLevel))s.mechanicLevel=1;
    if(!Number.isFinite(s.workshopLevel))s.workshopLevel=1;
  }
  function jobFor(defect){return jobs.find(j=>j.match.test(defect))||{part:"misc",labor:1100,days:1,value:.05};}
  function repairCost(defect,level){
    const j=jobFor(defect),q=quality[level]||quality.standard;
    return Math.round((parts[j.part].cost+j.labor)*q.mult*(1-Math.min(.2,(s.mechanicLevel-1)*.04)));
  }
  function openRepair(id){
    ensureWorkshop();
    const x=s.inventory.find(a=>a.id===id);if(!x)return;
    modalItem={id,owned:true};
    if(!x.inspected)return toast("Сначала проведи диагностику");
    if(!(x.defects||[]).length)return toast("Устройство уже исправно");
    const options=x.defects.map((d,i)=>{
      const j=jobFor(d),stock=s.partsStock[j.part]||0;
      return '<option value="'+i+'">'+esc(d)+' — '+esc(parts[j.part].name)+' · '+money(repairCost(d,"standard"))+' · '+(stock?"деталь есть":"нет детали")+'</option>';
    }).join("");
    const queue=s.repairQueue;
    $("modal").innerHTML='<div class="head"><div><h2>Сервисная мастерская</h2><small>'+esc(x.name)+' · уровень мастера '+s.mechanicLevel+'</small></div><button onclick="closeModal()">✕</button></div>'+
      '<div class="repair-summary"><div><small>Неисправности</small><b>'+x.defects.length+'</b></div><div><small>Ожидают ремонта</small><b>'+queue.length+'</b></div><div><small>Склад деталей</small><b>'+Object.values(s.partsStock).reduce((a,n)=>a+n,0)+'</b></div></div>'+
      '<div class="detail"><b>Диагностика</b><span>'+esc(x.defects.join(" · "))+'</span></div>'+
      '<div class="field"><label>Выбери неисправность</label><select id="repairPart" onchange="updateRepairQuote()">'+options+'</select></div>'+
      '<div class="field"><label>Качество ремонта</label><select id="repairQuality" onchange="updateRepairQuote()"><option value="budget">Эконом</option><option value="standard" selected>Стандарт</option><option value="premium">Премиум</option></select><small id="repairQualityDesc">'+quality.standard.desc+'</small></div>'+
      '<div class="repair-quote" id="repairQuote"></div>'+
      '<div class="repair-actions"><button class="primary" onclick="orderRepair('+x.id+')">Поставить в очередь</button><button onclick="openWorkshop()">Склад запчастей</button><button onclick="closeModal()">Отмена</button></div>'+
      '<div class="repair-note">Ремонт выполняется в игровой мастерской и завершится после указанного числа игровых дней. На реальные устройства эти действия не влияют.</div>';
    showModal();updateRepairQuote();
  }
  function updateRepairQuote(){
    ensureWorkshop();
    const x=s.inventory.find(a=>a.id===modalItem?.id);if(!x)return;
    const i=Number($("repairPart")?.value||0),d=x.defects[i];if(d===undefined)return;
    const j=jobFor(d),q=quality[$("repairQuality")?.value||"standard"],cost=repairCost(d,$("repairQuality")?.value||"standard");
    const days=Math.max(1,j.days+q.days-(s.mechanicLevel>=3?1:0));
    const stock=s.partsStock[j.part]||0;
    $("repairQuote").innerHTML='<div><small>Запчасть</small><b>'+esc(parts[j.part].name)+'</b></div><div><small>Цена</small><b>'+money(cost)+'</b></div><div><small>Срок</small><b>'+days+' дн.</b></div><div><small>На складе</small><b>'+(stock?"Есть":"Нет")+'</b></div>';
  }
  function orderRepair(id){
    ensureWorkshop();
    const x=s.inventory.find(a=>a.id===id);if(!x)return;
    const i=Number($("repairPart")?.value||0),defect=x.defects[i],level=$("repairQuality")?.value||"standard";
    if(defect===undefined)return;
    const j=jobFor(defect),q=quality[level],stock=s.partsStock[j.part]||0;
    if(s.repairQueue.length>=s.workshopLevel+1)return toast("Очередь мастерской заполнена — улучши мастерскую");
    if(!stock)return toast("Нет нужной детали. Открой склад запчастей");
    const cost=repairCost(defect,level);
    if(s.cash<cost)return toast("Не хватает денег на ремонт");
    const days=Math.max(1,j.days+q.days-(s.mechanicLevel>=3?1:0));
    s.cash-=cost;s.partsStock[j.part]--;
    s.repairQueue.push({id:"repair-"+s.serial++,deviceId:x.id,deviceName:x.name,defect,part:j.part,quality:level,cost,finishDay:s.day+days,valueBonus:j.value+q.bonus,orderedDay:s.day});
    log("В мастерскую: "+x.name+" · "+defect+" · "+money(cost));
    save();render();toast("Ремонт добавлен в очередь");openWorkshop();
  }
  function openWorkshop(){
    ensureWorkshop();
    const stockHtml=Object.entries(parts).map(([id,p])=>'<article class="part-row"><span class="part-icon">'+p.icon+'</span><div><b>'+p.name+'</b><small>На складе: '+(s.partsStock[id]||0)+' · '+money(p.cost)+'</small></div><button onclick="buyRepairPart(\''+id+'\')">Купить</button></article>').join("");
    const queueHtml=s.repairQueue.length?s.repairQueue.map(job=>'<article class="queue-row"><div><b>'+esc(job.deviceName)+'</b><small>'+esc(job.defect)+' · '+quality[job.quality].name+'</small></div><span class="pill">До дня '+job.finishDay+'</span></article>').join(""):'<div class="empty">Очередь пока пуста</div>';
    $("modal").innerHTML='<div class="head"><div><h2>Мастерская</h2><small>Уровень '+s.workshopLevel+' · мастер '+s.mechanicLevel+'</small></div><button onclick="closeModal()">✕</button></div>'+
      '<div class="repair-summary"><div><small>Запчастей</small><b>'+Object.values(s.partsStock).reduce((a,n)=>a+n,0)+'</b></div><div><small>В очереди</small><b>'+s.repairQueue.length+'/'+(s.workshopLevel+1)+'</b></div><div><small>Ремонтов выполнено</small><b>'+s.repairHistory.length+'</b></div></div>'+
      '<h3 class="repair-heading">Запчасти и материалы</h3><div class="parts-list">'+stockHtml+'</div>'+
      '<h3 class="repair-heading">Очередь заказов</h3><div class="queue-list">'+queueHtml+'</div>'+
      '<div class="repair-actions"><button class="primary" onclick="upgradeWorkshop()">Улучшить мастерскую · '+money(9000+s.workshopLevel*7000)+'</button><button onclick="trainMechanic()">Обучить мастера · '+money(6500+s.mechanicLevel*4500)+'</button></div>'+
      '<p class="repair-note">Улучшение мастерской увеличивает очередь. Обучение мастера снижает стоимость ремонта, а с 3-го уровня — сокращает срок.</p>';
    showModal();
  }
  function buyRepairPart(id){
    ensureWorkshop();const p=parts[id];if(!p)return;
    const cost=Math.round(p.cost*1.12);if(s.cash<cost)return toast("Не хватает денег");
    s.cash-=cost;s.partsStock[id]=(s.partsStock[id]||0)+1;
    log("Куплена запчасть: "+p.name+" · "+money(cost));save();render();openWorkshop();toast("Запчасть добавлена на склад");
  }
  function upgradeWorkshop(){
    ensureWorkshop();const cost=9000+s.workshopLevel*7000;
    if(s.cash<cost)return toast("Не хватает денег");
    s.cash-=cost;s.workshopLevel++;log("Мастерская улучшена до уровня "+s.workshopLevel);
    save();render();openWorkshop();toast("Очередь мастерской увеличена");
  }
  function trainMechanic(){
    ensureWorkshop();const cost=6500+s.mechanicLevel*4500;
    if(s.cash<cost)return toast("Не хватает денег");
    s.cash-=cost;s.mechanicLevel++;log("Мастер прошёл обучение · уровень "+s.mechanicLevel);
    save();render();openWorkshop();toast("Навык мастера повышен");
  }
  function finishRepairs(){
    ensureWorkshop();const ready=s.repairQueue.filter(job=>job.finishDay<=s.day);
    if(!ready.length)return;
    s.repairQueue=s.repairQueue.filter(job=>job.finishDay>s.day);
    ready.forEach(job=>{
      const x=s.inventory.find(a=>a.id===job.deviceId);
      if(!x)return;
      const i=x.defects.indexOf(job.defect);if(i>=0)x.defects.splice(i,1);
      x.market=Math.round(x.market*(1+job.valueBonus));
      x.repaired=true;x.repairCount=(x.repairCount||0)+1;
      x.repairHistory=x.repairHistory||[];
      x.repairHistory.unshift({day:s.day,defect:job.defect,quality:job.quality,cost:job.cost});
      s.repairHistory.unshift({day:s.day,device:x.name,defect:job.defect,quality:job.quality,cost:job.cost});
      s.repairHistory=s.repairHistory.slice(0,40);
      if(x.inspection?.results){
        delete x.inspection.results.screen;delete x.inspection.results.battery;
        delete x.inspection.results.camera;delete x.inspection.results.audio;delete x.inspection.results.port;delete x.inspection.results.body;
      }
      log("Ремонт завершён: "+x.name+" · "+job.defect+" · "+quality[job.quality].name);
      xp(15);
    });
    save();render();toast("Готово ремонтов: "+ready.length);
  }
  const oldNextDay=window.nextDay;
  if(typeof oldNextDay==="function"){window.nextDay=function(){oldNextDay();finishRepairs()};const nextButton=$("next");if(nextButton)nextButton.onclick=window.nextDay;}
  window.repairCost=defect=>repairCost(defect,"standard");
  window.openRepair=openRepair;
  window.updateRepairQuote=updateRepairQuote;
  window.orderRepair=orderRepair;
  window.openWorkshop=openWorkshop;
  window.buyRepairPart=buyRepairPart;
  window.upgradeWorkshop=upgradeWorkshop;
  window.trainMechanic=trainMechanic;
  window.finishRepairs=finishRepairs;
})();