// Этап 8 — расширенные настройки и управление сохранением.
(function(){
 const $=id=>document.getElementById(id);
 const defaults={compact:false,reducedMotion:false,largeText:false,confirmActions:true};
 function prefs(){if(!s.settings||typeof s.settings!=="object")s.settings={};s.settings={...defaults,...s.settings};return s.settings}
 function apply(){
  const p=prefs(),b=document.body;
  b.classList.toggle("compact-ui",!!p.compact);
  b.classList.toggle("reduced-motion",!!p.reducedMotion);
  b.classList.toggle("large-text",!!p.largeText);
  if(typeof applyTheme==="function")applyTheme();
 }
 function settingRow(title,desc,key){const p=prefs();return '<label class="setting-row"><span><b>'+title+'</b><small>'+desc+'</small></span><input type="checkbox" '+(p[key]?'checked':'')+' onchange="updateGameSetting(\''+key+'\',this.checked)"><i></i></label>'}
 function openAdvancedSettings(){
  const p=prefs();
  $("modal").innerHTML='<div class="head"><div><h2>Настройки</h2><small>Внешний вид, удобство и сохранение</small></div><button onclick="closeModal()">✕</button></div>'+
  '<h3 class="settings-heading">Оформление</h3><div class="field"><label>Цветовая тема</label><select id="themePick" onchange="setTheme(this.value)"><option value="light">Apple Light — светлая</option><option value="dark">Midnight — тёмная</option><option value="lavender">Lavender — сиреневая</option><option value="mint">Mint — мятная</option></select></div>'+
  '<h3 class="settings-heading">Интерфейс</h3>'+settingRow("Компактный режим","Больше карточек помещается на экране","compact")+settingRow("Уменьшить анимации","Сократить движения и переходы","reducedMotion")+settingRow("Крупный текст","Увеличить читаемость интерфейса","largeText")+
  '<h3 class="settings-heading">Игровой процесс</h3><div class="field"><label>Сложность экономики</label><select id="difficultyPick" onchange="setDifficulty(this.value)"><option value="easy">Лёгкая — больше выгодных лотов</option><option value="normal">Обычная — сбалансированный рынок</option><option value="hard">Сложная — продавцы жёстче, маржа ниже</option></select></div>'+settingRow("Подтверждать важные действия","Запрашивать подтверждение перед сбросом сохранения","confirmActions")+
  '<h3 class="settings-heading">Сохранение</h3><div class="settings-save"><div><b>Автосохранение включено</b><small>Данные хранятся локально в браузере на этом устройстве.</small></div><button onclick="exportGameSave()">Экспорт</button></div><div class="settings-save"><div><b>Импорт сохранения</b><small>Загрузить ранее экспортированный JSON-файл.</small></div><button onclick="document.getElementById(\'saveImport\').click()">Импорт</button><input id="saveImport" type="file" accept=".json,application/json" hidden onchange="importGameSave(this.files[0])"></div><div class="settings-danger"><div><b>Сбросить прогресс</b><small>Удалит баланс, устройства, достижения и историю.</small></div><button onclick="resetGameSave()">Сбросить</button></div><div class="modalActions"><button class="primary" onclick="closeModal()">Готово</button></div>';
  $("themePick").value=s.theme||"light";$("difficultyPick").value=s.difficulty||"normal";showModal();
 }
 function update(key,value){prefs()[key]=!!value;apply();save();toast("Настройка сохранена")}
 function exportSave(){
  try{const data=JSON.stringify({format:"perekup-market-save",version:1,exportedAt:new Date().toISOString(),save:s},null,2);const blob=new Blob([data],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="perekup-save-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Сохранение экспортировано")}catch(e){toast("Не удалось экспортировать сохранение")}
 }
 function importSave(file){
  if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);const next=data.save;if(data.format!=="perekup-market-save"||!next||typeof next!=="object"||!Array.isArray(next.market)||!Array.isArray(next.inventory)||typeof next.cash!=="number")throw new Error("invalid");if(!confirm("Заменить текущий прогресс импортированным сохранением?"))return;s={...fresh(),...next};save();apply();render();closeModal();toast("Сохранение импортировано")}catch(e){toast("Файл сохранения повреждён или не подходит")}};reader.onerror=()=>toast("Не удалось прочитать файл");reader.readAsText(file)}
 function resetSave(){if(prefs().confirmActions&&!confirm("Точно удалить весь текущий прогресс? Это действие нельзя отменить."))return;s=fresh();s.settings={...defaults};save();apply();render();closeModal();toast("Начата новая игра")}
 window.openSettings=openAdvancedSettings;
 window.updateGameSetting=update;
 window.exportGameSave=exportSave;
 window.importGameSave=importSave;
 window.resetGameSave=resetSave;
 prefs();apply();
})();
