// Этап 6: динамическая экономика, расходы бизнеса и финансовая аналитика.
(function(){
 const $=id=>document.getElementById(id);
 const money=n=>"₽ "+Math.round(n).toLocaleString("ru-RU");
 const categories=["Телефоны","Компьютеры","Планшеты","Консоли","Наушники","Колонки","Умные колонки","Часы"];
 const events=[
  {name:"Спрос на iPhone",desc:"Смартфоны Apple стали чаще искать.",cat:"Телефоны",delta:.09,demand:1},
  {name:"Падение спроса на смартфоны",desc:"Покупатели временно экономят на телефонах.",cat:"Телефоны",delta:-.07,demand:-1},
  {name:"Игровой сезон",desc:"Спрос на игровые консоли и компьютеры вырос.",cat:"Консоли",delta:.1,demand:1},
  {name:"Тренд на портативный звук",desc:"Наушники и колонки продаются активнее.",cat:"Наушники",delta:.08,demand:1},
  {name:"Распродажа ноутбуков",desc:"Цены на компьютеры немного просели.",cat:"Компьютеры",delta:-.08,demand:-1},
  {name:"Стабильный рынок",desc:"Рынок почти не изменился.",cat:"Все",delta:0,demand:0},
  {name:"Дефицит комплектующих",desc:"Стоимость техники и ремонта немного выросла.",cat:"Все",delta:.035,demand:0},
  {name:"Тихая неделя",desc:"Покупатели стали осторожнее, торговаться сложнее.",cat:"Все",delta:-.025,demand:-1}
 ];
 const freshLedger=()=>[{day:1,type:"Стартовый капитал",amount:50000,note:"Начало бизнеса"}];
 function ensure(){
  if(!s.finance)s.finance={ledger:freshLedger(),expenses:0,revenue:0,taxPaid:0,fees:0,unpaid:0,marketHistory:[]};
  if(!Array.isArray(s.finance.ledger))s.finance.ledger=[];
  if(!Array.isArray(s.finance.marketHistory))s.finance.marketHistory=[];
  if(!s.categoryTrends)s.categoryTrends=Object.fromEntries(categories.map(c=>[c,1]));
  if(!s.economyEvent)s.economyEvent={name:"Рынок открыт",desc:"Сегодня можно найти выгодные предложения.",cat:"Все",delta:0};
  if(!Number.isFinite(s.lastTaxDay))s.lastTaxDay=s.day;
  if(!Number.isFinite(s.taxedProfit))s.taxedProfit=0;
 }
 function entry(type,amount,note){ensure();s.finance.ledger.unshift({day:s.day,type,amount:Math.round(amount),note});s.finance.ledger=s.finance.ledger.slice(0,100);if(amount<0)s.finance.expenses+=-amount;else s.finance.revenue+=amount}
 function recordSale(price,label){
  ensure();const fee=Math.round(price*.025);s.cash-=fee;s.finance.fees+=fee;
  entry("Комиссия площадки",-fee,label+" · 2,5%");
  entry("Выручка",price,label);s.cash+=price;
 }
 function marketMultiplier(cat){ensure();return s.categoryTrends[cat]||1}
 function dailyCosts(){
  ensure();
  const rent=450+s.upgrades*350+(s.workshopLevel||1)*220;
  const staff=(s.mechanicLevel||1)*110;
  const total=rent+staff;
  s.cash-=total;entry("Содержание бизнеса",-total,"Аренда, склад и персонал");
  if(s.cash<0){s.finance.unpaid+=Math.abs(s.cash);s.cash=0;s.rep=Math.max(0,s.rep-1);entry("Просроченные расходы",0,"Долг увеличен; репутация снижена");}
 }
 function taxIfDue(){
  if(s.day-s.lastTaxDay<7)return;
  const taxable=Math.max(0,s.profit-(s.taxedProfit||0));
  const tax=Math.round(taxable*.05);
  s.taxedProfit=Math.max(s.taxedProfit||0,s.profit);
  s.lastTaxDay=s.day;
  if(tax>0){const paid=Math.min(s.cash,tax);s.cash-=paid;s.finance.taxPaid+=paid;entry("Налог на прибыль",-paid,"Игровой налог 5%");if(paid<tax){s.finance.unpaid+=tax-paid;entry("Налоговая задолженность",0,"Остаток начислен в долг");}}
 }
 function moveMarket(){
  ensure();
  const event=events[Math.floor(Math.random()*events.length)];
  s.economyEvent=event;
  categories.forEach(cat=>{
   let drift=(Math.random()-.48)*.055;
   if(event.cat==="Все"||event.cat===cat)drift+=event.delta;
   s.categoryTrends[cat]=Math.max(.68,Math.min(1.38,(s.categoryTrends[cat]||1)*(1+drift)));
  });
  s.market.forEach(x=>{
   const trend=marketMultiplier(x.cat),noise=.96+Math.random()*.08;
   x.market=Math.max(100,Math.round(x.market*trend*noise));
   x.price=Math.max(100,Math.round(x.price*trend*noise));
   x.history=Array.isArray(x.history)?x.history:[];
   x.history.push(x.market);x.history=x.history.slice(-12);
   x.demand=Math.max(1,Math.min(5,(x.demand||3)+(event.cat===x.cat?event.demand:0)+(Math.random()>.72?1:0)));
  });
  s.inventory.forEach(x=>{
   const trend=marketMultiplier(x.cat);
   x.market=Math.max(100,Math.round(x.market*(.985+trend*.015)));
  });
  s.finance.marketHistory.push({day:s.day,event:event.name,average:Math.round(categories.reduce((a,c)=>a+marketMultiplier(c),0)/categories.length*100)});
  s.finance.marketHistory=s.finance.marketHistory.slice(-30);
  $("news").textContent=event.name;$("newsText").textContent=event.desc;
  log("Рынок: "+event.name);
 }
 function openFinance(){
  ensure();
  const f=s.finance,week=f.ledger.filter(x=>x.day>s.day-7),income=week.filter(x=>x.amount>0).reduce((a,x)=>a+x.amount,0),out=week.filter(x=>x.amount<0).reduce((a,x)=>a-x.amount,0);
  const trend=categories.map(cat=>'<div class="trend-row"><span>'+cat+'</span><div class="trend-track"><i style="width:'+Math.round(marketMultiplier(cat)*70)+'%"></i></div><b class="'+(marketMultiplier(cat)>=1?'up':'down')+'">'+(marketMultiplier(cat)>=1?"+":"")+(marketMultiplier(cat)*100-100).toFixed(1)+'%</b></div>').join("");
  const ledger=f.ledger.slice(0,16).map(x=>'<div class="ledger-row"><div><b>'+x.type+'</b><small>День '+x.day+' · '+x.note+'</small></div><strong class="'+(x.amount>=0?'up':'down')+'">'+(x.amount>0?"+":"")+money(x.amount)+'</strong></div>').join("")||'<div class="empty">Операций пока нет</div>';
  $("modal").innerHTML='<div class="head"><div><h2>Финансы и рынок</h2><small>Финансовая панель бизнеса</small></div><button onclick="closeModal()">✕</button></div>'+
   '<div class="finance-cards"><div><small>Доходы за 7 дней</small><b class="up">'+money(income)+'</b></div><div><small>Расходы за 7 дней</small><b class="down">'+money(out)+'</b></div><div><small>Долги и просрочки</small><b>'+money(f.unpaid)+'</b></div><div><small>Комиссии площадки</small><b>'+money(f.fees)+'</b></div></div>'+
   '<div class="finance-event"><small>СЕГОДНЯ НА РЫНКЕ</small><b>'+s.economyEvent.name+'</b><p>'+s.economyEvent.desc+'</p></div>'+
   '<h3 class="finance-heading">Индекс категорий</h3><div class="trend-list">'+trend+'</div>'+
   '<h3 class="finance-heading">История операций</h3><div class="ledger-list">'+ledger+'</div>'+
   '<p class="finance-note">Игровая модель: площадка удерживает 2,5% с продажи, а раз в 7 игровых дней начисляется условный налог 5% от прибыли. Ежедневно списываются расходы на аренду, склад и персонал.</p>';
  showModal();
 }
 const originalSell=window.sellItem;
 if(typeof originalSell==="function")window.sellItem=function(id){
  const x=s.inventory.find(a=>a.id===id);if(!x)return;
  if(!x.inspected||x.lock!=="Нет блокировок")return originalSell(id);
  const oldCash=s.cash,oldDeals=s.deals;originalSell(id);
  if(s.deals>oldDeals){const gained=s.cash-oldCash;const price=Math.round(gained/(1-.025));s.cash=oldCash;recordSale(price,"Продажа "+x.name);render();}
 };
 const originalBuyer=window.buyerDeal;
 if(typeof originalBuyer==="function")window.buyerDeal=function(id){
  const b=s.buyers.find(a=>a.id===id),x=b&&s.inventory.find(a=>a.name===b.item);if(!b||!x)return originalBuyer(id);
  const oldCash=s.cash,oldDeals=s.deals;originalBuyer(id);
  if(s.deals>oldDeals){s.cash=oldCash;recordSale(b.offer,"Продажа покупателю · "+x.name);render();}
 };
 const originalNext=window.nextDay;
 if(typeof originalNext==="function")window.nextDay=function(){
  originalNext();moveMarket();dailyCosts();taxIfDue();save();render();
 };
 window.openFinance=openFinance;
 window.recordFinanceEntry=entry;
 window.marketMultiplier=marketMultiplier;
 ensure();
})();
