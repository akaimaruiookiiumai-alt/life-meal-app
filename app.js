const APP_VERSION='3.14';
document.getElementById('checkUpdate').onclick=async()=>{const status=document.getElementById('updateStatus');status.textContent='最新版を確認しています…';try{const url=new URL('./index.html',location.href);url.searchParams.set('update',String(Date.now()));const response=await fetch(url.toString(),{cache:'no-store'});if(!response.ok)throw Error('通信エラー');const html=await response.text();const m=html.match(/生活管理システム[^<]*?v(\d+\.\d+(?:\.\d+)?)/);if(!m)throw Error('バージョン情報を確認できません');if(m[1]===APP_VERSION){if(html.includes('id="directPurchaseSave"')===document.documentElement.outerHTML.includes('id="directPurchaseSave"')){status.textContent='現在のバージョンは最新版です（v'+APP_VERSION+'）';return;}status.textContent='新しい機能を反映します';location.replace(url.toString());return;}status.textContent='v'+m[1]+'に更新します';location.replace(url.toString())}catch(e){status.textContent='更新確認に失敗しました：'+e.message}};
const KEY='life-suite-meal-v1', today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'});
const recipes=[
{name:'鶏むね肉の照り焼き',ingredients:['鶏むね肉','しょうゆ','砂糖']},
{name:'豚こま野菜炒め',ingredients:['豚こま肉','キャベツ','にんじん']},
{name:'親子丼',ingredients:['鶏もも肉','卵','玉ねぎ']},
{name:'豆腐ハンバーグ',ingredients:['豆腐','ひき肉','玉ねぎ']},
{name:'野菜チャーハン',ingredients:['卵','ねぎ','にんじん']},
{name:'鶏肉の甘辛炒め',ingredients:['鶏むね肉','しょうゆ','みりん']},
{name:'焼き餃子とスープ',ingredients:['冷凍餃子','卵','ねぎ']},
{name:'豚肉の生姜焼き',ingredients:['豚こま肉','しょうが','玉ねぎ']},
{name:'冷凍弁当・鶏の照り焼き',ingredients:['米','鶏もも肉','卵','ブロッコリー','しょうゆ']},
{name:'冷凍弁当・豚の生姜焼き',ingredients:['米','豚こま肉','玉ねぎ','しょうが','しょうゆ']},
{name:'冷凍弁当・鶏そぼろ',ingredients:['米','鶏ひき肉','卵','しょうゆ']},
{name:'冷凍弁当・チキントマト煮',ingredients:['米','鶏もも肉','玉ねぎ','トマト缶']},
{name:'冷凍弁当・豆腐ハンバーグ',ingredients:['米','豆腐','ひき肉','玉ねぎ','ブロッコリー']},
{name:'ベーコンチーズトースト',ingredients:['食パン','ケチャップ','シュレッドチーズ','ハーフベーコン']}
];
const recipeSteps=[
['鶏むね肉を食べやすく切る','フライパンで中火で両面を焼き、中心まで火を通す','しょうゆ15mlと砂糖5g、水少々を加えて煮からめる'],
['豚こま肉・キャベツ・にんじんを食べやすく切る','フライパンで豚肉を炒め、色が変わったら野菜を加える','野菜がしんなりし、肉の中心まで火が通ったら塩・こしょうなどで味を調える'],
['鶏もも肉と玉ねぎを切り、卵を溶く','小鍋に水80mlとめんつゆ適量を入れ、玉ねぎと鶏肉を煮て中心まで火を通す','溶き卵を加えて好みの固さまで加熱し、ご飯にのせる（ご飯は別途用意）'],
['豆腐の水気を切り、玉ねぎをみじん切りにする','ひき肉・豆腐・玉ねぎを混ぜて小判形にまとめる','フライパンで両面を焼き、ふたをして中心まで十分に加熱する。好みのソースを添える'],
['にんじん・ねぎを細かく切り、卵を溶く','フライパンで卵を炒め、野菜を加える','温かいご飯を加えて炒め、塩・こしょうやしょうゆ少量で味を調える（ご飯は別途用意）'],
['鶏むね肉を食べやすく切る','フライパンで鶏肉を両面焼き、中心まで火を通す','しょうゆ15ml・みりん15mlを加え、煮からめる'],
['冷凍餃子を商品の表示どおりに焼く','鍋に水250mlを沸かし、刻んだねぎを入れる','溶き卵を回し入れ、十分に加熱してスープにする。塩・こしょうなどで味を調える'],
['豚こま肉・玉ねぎを切り、しょうがをすりおろす','フライパンで豚肉と玉ねぎを炒め、肉の中心まで火を通す','しょうがとしょうゆ・みりん各適量を加えて煮からめる'],
['米を炊いて1食分を用意する','鶏もも肉を焼いて中心まで火を通し、しょうゆを煮からめる','卵焼きと加熱したブロッコリーを添え、速やかに冷まして冷凍する'],
['米を炊いて1食分を用意する','豚こま肉・玉ねぎ・しょうがを炒め、肉の中心まで火を通す','しょうゆで味を調え、速やかに冷まして冷凍する'],
['米を炊いて1食分を用意する','鶏ひき肉を炒め、しょうゆで味付けして中心まで火を通す','卵をしっかり炒めてそぼろにし、ご飯にのせて速やかに冷まして冷凍する'],
['米を炊いて1食分を用意する','鶏肉と玉ねぎを炒め、トマト缶を加えて煮る','鶏肉の中心まで火を通し、水気を適度に飛ばしてから速やかに冷まして冷凍する'],
['米を炊いて1食分を用意する','豆腐の水気を切り、ひき肉・玉ねぎと混ぜて形を作る','中心まで十分に焼き、加熱したブロッコリーとご飯を添えて速やかに冷まして冷凍する']
];
recipeSteps.push(['食パン1枚にケチャップを薄く塗る','シュレッドチーズ大さじ約3（15〜20g目安）を広げ、ハーフベーコンを2枚のせる','トースターでベーコンに十分火が通り、チーズが溶けるまで焼く']);
const recipeQuantities=[
[['鶏むね肉',150,'g'],['しょうゆ',15,'ml'],['砂糖',5,'g']],
[['豚こま肉',150,'g'],['キャベツ',100,'g'],['にんじん',50,'g']],
[['鶏もも肉',120,'g'],['卵',1,'個'],['玉ねぎ',80,'g']],
[['豆腐',150,'g'],['ひき肉',100,'g'],['玉ねぎ',50,'g']],
[['卵',1,'個'],['ねぎ',20,'g'],['にんじん',25,'g']],
[['鶏むね肉',150,'g'],['しょうゆ',15,'ml'],['みりん',15,'ml']],
[['冷凍餃子',6,'個'],['卵',1,'個'],['ねぎ',30,'g']],
[['豚こま肉',150,'g'],['しょうが',10,'g'],['玉ねぎ',80,'g']],
[['米',90,'g'],['鶏もも肉',100,'g'],['卵',1,'個'],['ブロッコリー',20,'g'],['しょうゆ',15,'ml']],
[['米',90,'g'],['豚こま肉',120,'g'],['玉ねぎ',50,'g'],['しょうが',8,'g'],['しょうゆ',15,'ml']],
[['米',90,'g'],['鶏ひき肉',120,'g'],['卵',1,'個'],['しょうゆ',15,'ml']],
[['米',90,'g'],['鶏もも肉',120,'g'],['玉ねぎ',50,'g'],['トマト缶',100,'g']],
[['米',90,'g'],['豆腐',100,'g'],['ひき肉',100,'g'],['玉ねぎ',30,'g'],['ブロッコリー',20,'g']],
[['食パン',1,'枚'],['ケチャップ',10,'g'],['シュレッドチーズ',20,'g'],['ハーフベーコン',2,'枚']]
];
const initial=()=>({schemaVersion:1,budget:3000,plans:[],shopping:[],inventory:[],meals:[],purchases:[]});
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),id=()=>crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random());
let db = readMealStorage();
function resetMealEditorAfterFailure() {
  if (editingMeal) editingMeal = db.meals.find(row => sameBackupValue(row, editingMeal)) ?? editingMeal;
}
function save(next = db) {
  try { writeMealStorage(next); }
  catch (error) {
    db = readMealStorage();
    showStorageWarning(error.message);
    resetMealEditorAfterFailure();
    render();
    applyStorageLock();
    throw error;
  }
  db = next;
  showStorageWarning(storageBlocked ? '保存データを読み込めません。元データを保持し、編集を停止しています。' : '');
  render();
}


const DEFAULT_STORES=['セブン‐イレブン砂川東1条店','ホクレンショップ新すながわ店','コープさっぽろ すながわ店','スーパーアークス砂川'];
const storeKey=n=>String(n??'').normalize('NFKC').replace(/[‐‑–−－]/g,'-').replace(/\s+/g,'').trim();
function savedStores(){return Array.isArray(db.savedStores)?db.savedStores.filter(n=>typeof n==='string'&&n.trim()):DEFAULT_STORES.slice()}
function selectedDirectStore(){return ($('directStoreSelect').value==='__manual__'?$('directPurchaseStore').value:$('directStoreSelect').value).trim()}
function syncStoreManual(){const manual=$('directStoreSelect').value==='__manual__';$('directStoreManual').classList.toggle('hidden',!manual);if(!manual)$('rememberDirectStore').checked=false}
function setDirectStore(name){const match=savedStores().find(n=>storeKey(n)===storeKey(name));$('directStoreSelect').value=match||'__manual__';$('directPurchaseStore').value=match?'':name;$('rememberDirectStore').checked=false;syncStoreManual()}
function renderStores(){const select=$('directStoreSelect'),previous=select.value,names=savedStores();select.replaceChildren(new Option('店舗を選択してください',''),...names.map(n=>new Option(n,n)),new Option('その他（手入力）','__manual__'));select.value=previous==='__manual__'||names.includes(previous)?previous:'';syncStoreManual();const list=$('savedStoreList');list.replaceChildren();names.forEach((name,i)=>{const row=document.createElement('div');row.className='row item';const input=document.createElement('input');input.className='wide';input.value=name;input.setAttribute('aria-label','登録店舗名');const edit=document.createElement('button');edit.textContent='名称変更';edit.onclick=()=>{const value=input.value.trim(),current=savedStores();if(!value||value==='__manual__'||current.some((n,j)=>j!==i&&storeKey(n)===storeKey(value)))return alert('空欄または重複する店舗名は登録できません。');current[i]=value;db.savedStores=current;save()};const del=document.createElement('button');del.textContent='候補から削除';del.className='danger';del.onclick=()=>{if(!confirm('店舗候補から削除しますか？ 過去の購入履歴は残ります。'))return;db.savedStores=savedStores().filter((_,j)=>j!==i);save()};row.append(input,edit,del);list.append(row)})}
$('directStoreSelect').onchange=()=>{$('rememberDirectStore').checked=false;syncStoreManual()};
$('addSavedStore').onclick=()=>{const input=$('newSavedStore'),name=input.value.trim();if(!name||name==='__manual__'||savedStores().some(n=>storeKey(n)===storeKey(name)))return alert('空欄または重複する店舗名は登録できません。');db.savedStores=[...savedStores(),name];save();input.value=''};

function switchTab(tab){document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));document.querySelectorAll('main section').forEach(s=>s.classList.toggle('hidden',s.id!==tab));render()}document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));const updateDays=v=>{const n=Math.max(1,Math.min(31,Number(v)||1));$('days').value=n;$('daysSlider').value=n;$('daysDisplay').textContent=n+'日分'};$('daysSlider').addEventListener('input',e=>updateDays(e.target.value));$('days').addEventListener('input',e=>{if(e.target.value!=='')updateDays(e.target.value)});
$('mealDate').value=today();$('customPlanDate').value=today();$('budget').value=db.budget;
$('makePlan').onclick=()=>{let n=Math.max(1,Math.min(31,Number($('days').value)||4));if(!$('dinner').checked&&!$('lunch').checked)return alert('夕食かお弁当を選んでください');db.plans=db.plans.filter(p=>p.custom);for(let i=0;i<n;i++){let date=new Date();date.setDate(date.getDate()+i);for(let type of ['夕食','昼食']){if(type==='夕食'&&!$('dinner').checked||type==='昼食'&&!$('lunch').checked)continue;db.plans.push({id:id(),date:date.toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'}),type,recipe:(i+(type==='昼食'?2:0))%recipes.length})}}rebuildShopping();save()};
function foodKey(n){return String(n||'').normalize('NFKC').replace(/[\s　]/g,'').replace(/\d+(食|個|本|袋|パック|箱)入り$/,'')}
function foodStock(name){let key=foodKey(name);let exact=db.inventory.filter(x=>foodKey(x.name)===key);if(exact.length)return exact;let near=db.inventory.filter(x=>{let k=foodKey(x.name);return key.length>=4&&k.length>=4&&(k.includes(key)||key.includes(k))});return near.length===1?near:[]}
function groceryDisplay(name,qty,unit){
 if(unit!=='g')return qty+unit;
 const rules={'キャベツ':{g:1000,step:0.25,label:'玉'},'にんじん':{g:150,step:1,label:'本'},'玉ねぎ':{g:200,step:1,label:'個'},'ねぎ':{g:60,step:0.5,label:'本'}};
 const r=rules[name];if(!r)return qty+unit;
 const amount=Math.max(r.step,Math.ceil((qty/r.g)/r.step-1e-9)*r.step);
 const fraction=amount%1===0?String(amount):amount%1===0.5?(Math.floor(amount)?Math.floor(amount)+'と1/2':'1/2'):amount%1===0.25?(Math.floor(amount)?Math.floor(amount)+'と1/4':'1/4'):(Math.floor(amount)?Math.floor(amount)+'と3/4':'3/4');
 return '約'+fraction+r.label+'（'+qty+'g）';
}
const seasoningNames=new Set(['しょうゆ','砂糖','塩','こしょう','みりん','料理酒','酒','酢','油','サラダ油','ごま油','味噌','みそ','マヨネーズ','ケチャップ','ソース','めんつゆ','だし','顆粒だし']);
function purchaseSuggestion(name,qty,unit){
 if(qty<=0)return '購入不要（在庫で足ります）';
 if(name==='卵'&&unit==='個')return 'セブン‐イレブン こだわり新鮮たまご '+Math.ceil(qty/10)+'パック（10個入り・計'+Math.ceil(qty/10)*10+'個）';
 if(name==='ブロッコリー'&&unit==='g')return '冷凍ブロッコリー '+Math.ceil(qty/200)+'袋（1袋200g想定・必要'+qty+'g／残りは冷凍保存）';
 if(unit==='g'&&['鶏もも肉','鶏むね肉','豚こま肉','豚肉','ひき肉','鶏ひき肉'].includes(name)){
  const lower=Math.ceil(qty/50)*50;return '約'+lower+'〜'+(lower+50)+'g（店頭のパック量に合わせる）';
 }
 if(unit==='g'&&name==='豆腐')return Math.ceil(qty/150)+'パック程度（150g入り想定）';
 if(unit==='g'&&name==='トマト缶')return Math.ceil(qty/400)+'缶程度（400g缶想定）';
 if(unit==='g'&&name==='米')return '生米 '+qty+'g（自宅の米を先に確認）';
 return groceryDisplay(name,qty,unit);
}

// 税込の参考相場。店頭の確定価格ではなく、購入単位ごとの概算。
function marketEstimate(name,qty,unit){
 if(!(qty>0))return null;
 const meat={'鶏もも肉':1.65,'鶏むね肉':1.12,'豚こま肉':1.75,'豚肉':2.1,'ひき肉':1.65,'鶏ひき肉':1.4};
 if(unit==='g'&&meat[name]){const grams=Math.ceil(qty/50)*50;return {yen:Math.round(grams*meat[name]),basis:grams+'g購入・税込概算'};}
 if(name==='卵'&&unit==='個')return {yen:365*Math.ceil(qty/10),basis:Math.ceil(qty/10)+'パック（10個入・セブン購入実績を参考）'};
 if(name==='ブロッコリー'&&unit==='g')return {yen:215*Math.ceil(qty/200),basis:'冷凍200g袋×'+Math.ceil(qty/200)+'（仮価格）'};
 if(name==='米'&&unit==='g')return {yen:1450*Math.ceil(qty/2000),basis:'2kg袋×'+Math.ceil(qty/2000)+'（仮価格・自宅在庫を優先）'};
 if(name==='食パン'&&unit==='枚')return {yen:128*Math.ceil(qty/6),basis:'6枚切り×'+Math.ceil(qty/6)+'袋（購入実績）'};
 const table={'キャベツ':[1000,215,'1玉'],'にんじん':[150,90,'1本'],'玉ねぎ':[200,85,'1個'],'ねぎ':[60,115,'1本'],'豆腐':[150,65,'150gパック'],'トマト缶':[400,150,'400g缶'],'冷凍餃子':[12,240,'12個入り'],'シュレッドチーズ':[400,520,'400g袋'],'ハーフベーコン':[4,145,'4枚入り'],'ケチャップ':[300,180,'300g容器'],'しょうゆ':[500,220,'500ml容器'],'砂糖':[1000,260,'1kg袋'],'みりん':[500,250,'500ml容器'],'しょうが':[100,120,'100g程度']};
 const t=table[name];if(t&&['g','ml','個','枚'].includes(unit)){return {yen:t[1]*Math.ceil(qty/t[0]),basis:t[2]+'×'+Math.ceil(qty/t[0])+'（税込概算）'};}
 return null;
}
function rebuildShopping(){
 const previous=new Map(db.shopping.filter(x=>x.source==='献立').map(x=>[x.ingredientName+'|'+(x.unit||''),x]));
 const auto=new Map;
 db.plans.forEach(p=>{
  const rows=p.custom?(p.ingredients||[]).map(x=>[x.trim(),null,'']):(recipeQuantities[p.recipe]||[]);
  rows.forEach(([name,amount,unit])=>{if(!name)return;const key=name+'|'+unit;const current=auto.get(key)||{name,amount:0,unit,unknown:false};if(amount==null)current.unknown=true;else current.amount+=amount;auto.set(key,current)})
 });
 db.shopping=db.shopping.filter(x=>x.source!=='献立');
 for(const [key,item] of auto){
  const stockItems=foodStock(item.name).filter(x=>item.unit&&x.unit===item.unit);
  const stock=item.unit?stockItems.reduce((sum,x)=>sum+Number(x.qty||0),0):null;
  const needed=item.unknown?'分量未設定':groceryDisplay(item.name,item.amount,item.unit);
  const shortage=stock===null||item.unknown?null:Math.max(0,item.amount-stock);
  // 在庫が十分な商品も一覧に残し、「在庫あり」を確認・解除できるようにする。
  const label=item.unknown?item.name+'（必要量は未設定）':item.name+'（必要 '+needed+'・'+(stockItems.length?'同単位の在庫 '+stock+item.unit:'在庫未確認')+'）';
  const old=previous.get(key);
  db.shopping.push({...old,id:old?.id||id(),name:label,ingredientName:item.name,unit:item.unit,requiredQty:item.unknown?null:item.amount,done:old?.done||false,haveStock:old?.haveStock??(shortage===0&&!item.unknown),source:'献立'});
 }
}
const bentoRecipeIds=[8,9,10,11,12];
$('workBentoStart').value=today();
$('bentoCostInputs').innerHTML=bentoRecipeIds.map((ri,i)=>'<label class="wide">'+(i+1)+'食目 '+esc(recipes[ri].name.replace('冷凍弁当・',''))+'（円）<input type="number" min="0" step="1" inputmode="numeric" data-bento-cost="'+i+'" placeholder="実際の食材費" style="width:100%"></label>').join('');
bindBentoCosts();
function renderBentoBudget(){
 const values=[...document.querySelectorAll('[data-bento-cost]')].map(el=>el.value===''?null:Number(el.value));
 const valid=values.every(v=>v!==null&&Number.isFinite(v)&&v>=0);
 $('bentoBudgetSummary').textContent=valid?'5食分の予定費用：'+values.reduce((a,b)=>a+b,0).toLocaleString()+'円 ／ 週予算：'+Number(db.budget).toLocaleString()+'円 ／ 夕食などに残せる予算：'+(Number(db.budget)-values.reduce((a,b)=>a+b,0)).toLocaleString()+'円（他の購入費用は未計上）':'5食分の費用を入力すると、週予算 '+Number(db.budget).toLocaleString()+'円との差額を表示します。';
}
renderBentoBudget();
$('addWorkBentos').onclick=()=>{
 const start=$('workBentoStart').value;if(!start)return alert('開始日を選んでください');
 const dates=[];const d=new Date(start+'T12:00:00');for(let i=0;dates.length<5&&i<12;i++){const day=new Date(d);day.setDate(d.getDate()+i);if(day.getDay()===0||day.getDay()===6)continue;dates.push(day.getFullYear()+'-'+String(day.getMonth()+1).padStart(2,'0')+'-'+String(day.getDate()).padStart(2,'0'))}
 const existingCustom=dates.filter(date=>db.plans.some(p=>p.date===date&&p.type==='昼食'&&p.custom));
 const target=dates.filter(date=>!existingCustom.includes(date));
 if(!target.length){$('workBentoStatus').textContent='対象の昼食はすべて手入力済みです。変更していません。';return}
 if(!confirm('平日'+target.length+'日分の昼食を異なる冷凍弁当にしますか？既存の自動提案の昼食は置き換えます。'))return;
 db.plans=db.plans.filter(p=>!(target.includes(p.date)&&p.type==='昼食'&&!p.custom));
 target.forEach(date=>db.plans.push({id:id(),date,type:'昼食',recipe:bentoRecipeIds[dates.indexOf(date)]}));
 rebuildShopping();save();$('workBentoStatus').textContent=target.length+'日分を追加しました。手入力済みの昼食'+existingCustom.length+'件は変更していません。';
};
$('toastDate').value=today();
function updateToastPlanButton(){const date=$('toastDate').value,done=!!date&&db.plans.some(p=>p.date===date&&p.type==='朝食'&&!p.custom&&p.recipe===13);$('addToastPlan').hidden=done;$('addToastPlan').style.display=done?'none':'';$('addToastPlan').disabled=done;$('addToastPlan').textContent='朝食の献立に追加';$('toastStatus').textContent=done?'この日付には登録済みです。別の日付を選ぶと追加できます。':'';}
$('toastDate').addEventListener('change',updateToastPlanButton);
$('addToastPlan').onclick=()=>{const date=$('toastDate').value;if(!date)return alert('日付を選んでください');if(db.plans.some(p=>p.date===date&&p.type==='朝食'&&!p.custom&&p.recipe===13)){updateToastPlanButton();return}db.plans.push({id:id(),date,type:'朝食',recipe:13});rebuildShopping();save();updateToastPlanButton();};
$('addCustomPlan').onclick=()=>{let name=$('customPlanName').value.trim(),date=$('customPlanDate').value||today();if(!name)return alert('料理名を入力してください');let ingredients=$('customPlanIngredients').value.split(/[、,，\n]/).map(x=>x.trim()).filter(Boolean);db.plans.push({id:id(),date,type:$('customPlanType').value,custom:true,name,ingredients});$('customPlanName').value='';$('customPlanIngredients').value='';rebuildShopping();save()};
$('addSundayBentoShopping').onclick=()=>{
 const date='2026-11-22',rows=new Map();
 [8,9,10,11,12].forEach(ri=>(recipeQuantities[ri]||[]).forEach(([name,qty,unit])=>{const key=name+'|'+unit;const x=rows.get(key)||{name,qty:0,unit};x.qty+=qty;rows.set(key,x)}));
 let added=0;
 for(const [key,x] of rows){
  if(db.shopping.some(item=>item.source==='11/22弁当買い物予定'&&item.ingredientName===x.name&&item.unit===x.unit))continue;
  const label=x.name+'（5食分 '+groceryDisplay(x.name,x.qty,x.unit)+'・11/22購入予定）';
  db.shopping.push({id:id(),name:label,ingredientName:x.name,unit:x.unit,requiredQty:x.qty,source:'11/22弁当買い物予定',plannedDate:date,done:false,haveStock:false});added++;
 }
 save();$('sundayBentoShoppingStatus').textContent=added?'5食分の食材 '+added+'品目を買い物予定に追加しました。':'すでに登録済みです。重複追加していません。';
};
$('addItem').onclick=()=>{let name=$('newItem').value.trim();if(!name)return;let packs=Number($('newPackCount').value),units=Number($('newUnits').value),priceText=$('newPrice').value,price=priceText===''?null:Number(priceText);if(!Number.isInteger(packs)||packs<1||!Number.isInteger(units)||units<1||price!==null&&(!Number.isFinite(price)||price<0))return alert('購入数・内容数・価格を確認してください');db.shopping.push({id:id(),name,done:false,source:'手入力',packs,unitsPerPack:units,packPrice:price});$('newItem').value='';$('newPackCount').value='1';$('newUnits').value='1';$('newPrice').value='';save()};
$('importSevenReceipt').onclick=()=>{
 const receiptId='seven-sunagawa-2026-11-20-1624-496';
 if(db.purchases.some(p=>p.id===receiptId||p.receiptId===receiptId)){$('sevenReceiptStatus').textContent='このレシートは登録済みです。二重登録していません。';return}
 if(!confirm('11月20日のレシート合計496円を購入履歴へ、卵10個と食パン6枚を在庫へ追加しますか？'))return;
 db.purchases.push({id:receiptId,receiptId,date:'2026-11-20',time:'16:24',store:'セブン‐イレブン砂川東1条店',amount:496,payment:'PayPay',category:'食料品',items:['こだわり新鮮たまご 10個','しっとり食パン 6枚','レジ袋 1枚'],details:[{name:'こだわり新鮮たまご',qty:10,unit:'個',priceExTax:338},{name:'しっとり食パン',qty:6,unit:'枚',priceExTax:118},{name:'レジ袋',qty:1,unit:'枚',priceExTax:4}]});
 for(const entry of [{name:'卵',qty:10,unit:'個',product:'セブン‐イレブン こだわり新鮮たまご'},{name:'食パン',qty:6,unit:'枚',product:'セブン‐イレブン しっとり食パン'}]){
  const existing=db.inventory.find(x=>x.name===entry.name&&x.unit===entry.unit);
  if(existing)existing.qty=Number(existing.qty||0)+entry.qty;
  else db.inventory.push({id:id(),...entry});
 }
 save();$('sevenReceiptStatus').textContent='496円を購入履歴に、卵10個・食パン6枚を在庫に登録しました。';
};
$('fillNov21Receipt').onclick=()=>{$('directPurchaseDate').value='2026-11-21';$('directPurchaseTime').value='07:54';setDirectStore('セブン‐イレブン砂川東1条店');$('directPurchaseAmount').value='393';$('directPurchasePayment').value='PayPay';$('directPurchaseItems').value=['セブンプレミアム ルイボスティー 600ml,1,1,本','セブンプレミアム BLACK コーヒー無糖 375g,2,1,本'].join(String.fromCharCode(10));$('directPurchaseStatus').textContent='レシートの内容を入力しました。コーヒー1本は譲渡分として在庫に加えません。内容を確認して登録してください。'};
function parseDirectPurchaseItem(line){
  const parts=line.split(/[,，、]/).map(part=>part.trim());
  if(parts.length===2){
    const short=parts[1].normalize('NFKC').match(/^(\d+(?:\.\d{1,3})?)\s*([\p{L}]+)$/u);
    if(!short)return null;
    parts.splice(1,1,short[1],short[1],short[2]);
  }
  if(parts.length!==4)return null;
  const [name,purchased,stock,unit]=parts;
  const decimal=/^\d+(?:\.\d{1,3})?$/;
  if(!name||!unit||!decimal.test(purchased.normalize('NFKC'))||!decimal.test(stock.normalize('NFKC')))return null;
  const qty=Number(purchased.normalize('NFKC')),stockQty=Number(stock.normalize('NFKC'));
  if(!Number.isSafeInteger(Math.round(qty*1000))||!Number.isSafeInteger(Math.round(stockQty*1000))||qty<=0||stockQty<0||stockQty>qty)return null;
  return {name,qty,stockQty,unit};
}
$('directPurchaseSave').onclick=()=>{const date=$('directPurchaseDate').value, time=$('directPurchaseTime').value,store=selectedDirectStore(),raw=$('directPurchaseAmount').value,amount=Number(raw),payment=$('directPurchasePayment').value,lines=$('directPurchaseItems').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!date||!store||store==='__manual__'||raw===''||!Number.isInteger(amount)||amount<0||!lines.length){alert('日付・店舗・税込合計・品目を入力してください。');return}const details=[];for(const line of lines){const detail=parseDirectPurchaseItem(line);if(!detail){alert('品目を「商品名、1本」または「商品名,購入数,在庫追加数,単位」で入力してください：'+line);return}details.push(detail)}const duplicate=db.purchases.some(p=>p.date===date&&storeKey(p.store)===storeKey(store)&&Number(p.amount)===amount&&String(p.time||'')===time);if(duplicate){$('directPurchaseStatus').textContent='同じ日付・時刻・店舗・金額の購入履歴がすでにあります。二重登録していません。';return}const inventoryText=details.map(d=>d.name+' 購入'+d.qty+d.unit+'／在庫追加'+d.stockQty+d.unit).join('\n');if(!confirm(date+' '+store+'\n税込'+amount+'円（'+payment+'）\n'+inventoryText+'\n\n購入履歴と在庫に登録しますか？'))return;const purchase={id:id(),date,time,store,amount,payment,category:'食料品',items:details.map(d=>d.name+' '+d.qty+d.unit),details};db.purchases.push(purchase);if($('directStoreSelect').value==='__manual__'&&$('rememberDirectStore').checked&&!savedStores().some(n=>storeKey(n)===storeKey(store)))db.savedStores=[...savedStores(),store];for(const d of details){if(!d.stockQty)continue;const existing=db.inventory.find(x=>x.name===d.name&&x.unit===d.unit);if(existing)existing.qty=Number((Number(existing.qty||0)+d.stockQty).toPrecision(15));else db.inventory.push({id:id(),name:d.name,qty:d.stockQty,unit:d.unit})}try{save();const stored=JSON.parse(localStorage.getItem(KEY)||'{}');if(!stored.purchases?.some(p=>p.id===purchase.id))throw Error('保存確認に失敗');$('directPurchaseStatus').textContent='購入履歴 '+amount+'円と在庫を登録しました。';$('rememberDirectStore').checked=false;$('directPurchaseItems').value='';$('directPurchaseAmount').value=''}catch(e){alert('保存の確認に失敗しました。データのバックアップを確認してください。')}};
$('savePurchase').onclick=()=>{let items=db.shopping.filter(x=>x.done&&!x.haveStock),store=$('store').value.trim(),amount=Number($('spent').value);if(!items.length||!store||!$('spent').value||!Number.isFinite(amount)||amount<0)return alert('チェック済み商品、店舗、金額を入力してください');db.purchases.push({id:id(),date:today(),store,amount,items:items.map(x=>x.name),category:'食料品',details:items.map(x=>({name:x.name,packs:x.packs||1,unitsPerPack:x.unitsPerPack||1,packPrice:x.packPrice}))});items.forEach(x=>{let qty=(x.packs||1)*(x.unitsPerPack||1);let itemName=x.ingredientName||x.name.replace(/（必要 .*?）$/,'');let existing=db.inventory.find(y=>y.name===itemName&&y.unit==='食');if(existing){existing.qty+=qty;existing.unitPrice=x.packPrice==null?existing.unitPrice:x.packPrice==null?null:x.packPrice/(x.unitsPerPack||1)}else db.inventory.push({id:id(),name:itemName,qty,unit:'食',unitPrice:x.packPrice/(x.unitsPerPack||1)})});db.shopping=db.shopping.filter(x=>!x.done);rebuildShopping();$('store').value='';$('spent').value='';save();alert('購入履歴に保存しました')};
$('removeTestMiso').onclick=()=>{
 const matches=db.inventory.filter(x=>x.name==='インスタント味噌汁12食入り'&&x.unit==='食'&&Number(x.qty)===11);
 if(matches.length!==1){$('removeTestMisoStatus').textContent=matches.length===0?'該当するテスト在庫は見つかりません。変更はありません。':'該当する在庫が複数あるため、自動削除しません。';return}
 if(!confirm('テスト用「インスタント味噌汁12食入り・11食」を1件だけ削除しますか？ 購入履歴や20食の在庫は変更しません。'))return;
 db.inventory=db.inventory.filter(x=>x.id!==matches[0].id);
 save();$('removeTestMisoStatus').textContent='テスト用の味噌汁11食を削除しました。20食の在庫はそのままです。';
};
$('importConfirmedStock').onclick=()=>{
 const entries=[
  {name:'シュレッドチーズ',qty:300,unit:'g',product:'コープ とろけるゴーダ シュレッドチーズ',estimated:true},
  {name:'ハーフベーコン',qty:10,unit:'枚',product:'伊藤ハム 朝のフレッシュ ハーフベーコン'},
  {name:'インスタント味噌汁',qty:20,unit:'食',product:'マルコメ 料亭の味 24食入り'}
 ];
 if(!confirm('チーズ約300g・ハーフベーコン10枚・インスタント味噌汁20食を、現在の在庫数として登録しますか？'))return;
 entries.forEach(entry=>{
  const matches=db.inventory.filter(x=>x.name===entry.name&&x.unit===entry.unit);
  if(matches.length){Object.assign(matches[0],entry);const extra=new Set(matches.slice(1).map(x=>x.id));db.inventory=db.inventory.filter(x=>!extra.has(x.id))}
  else db.inventory.push({id:id(),...entry});
 });
 save();$('confirmedStockStatus').textContent='3品の在庫を登録しました。もう一度押しても数量は増えません。';
};
$('setFrozenBentoStock').onclick=()=>{const name='冷凍弁当',unit='食';const matches=db.inventory.filter(x=>x.name===name&&x.unit===unit);if(!confirm('自宅の冷凍弁当の在庫を2食に設定しますか？（職場へ持参した1食は含みません）'))return;if(matches.length){matches[0].qty=2;const extras=new Set(matches.slice(1).map(x=>x.id));db.inventory=db.inventory.filter(x=>!extras.has(x.id))}else db.inventory.push({id:id(),name,qty:2,unit});save();$('frozenBentoStockStatus').textContent='自宅の冷凍弁当を2食として保存しました。';};
$('addStock').onclick=()=>{let name=$('stockName').value.trim(),qty=Number($('stockQty').value),unit=$('stockUnit').value.trim();if(!name||!$('stockQty').value||!Number.isFinite(qty)||qty<0)return alert('食材名と正しい数量を入力してください');db.inventory.push({id:id(),name,qty,unit:unit||'個'});$('stockName').value='';$('stockQty').value='';$('stockUnit').value='';save()};
$('correctBurgerCalories').onclick=()=>{
 const matches=db.meals.filter(x=>x.date==='2026-11-20'&&x.type==='朝食'&&String(x.name||'').includes('照り焼きマヨネーズバーガー'));
 if(!matches.length){$('correctBurgerStatus').textContent='該当する11月20日の朝食記録が見つかりません。記録は変更していません。';return}
 if(matches.length>1){$('correctBurgerStatus').textContent='該当する朝食が複数あります。誤った変更を防ぐため自動訂正しません。';return}
 const meal=matches[0];if(Number(meal.calories)===279){$('correctBurgerStatus').textContent='すでに279kcalに訂正済みです。';return}
 if(!confirm('11月20日の朝食を'+meal.calories+'kcalから279kcalに訂正しますか？'))return;
 meal.calories=279;meal.calorieSource='商品パッケージ表示';save();$('correctBurgerStatus').textContent='朝食を279kcalに訂正しました。';
};
$('importNov20').onclick=()=>{const entries=[{id:'confirmed-2026-11-20-breakfast',date:'2026-11-20',type:'朝食',name:'照り焼きマヨネーズバーガー＋ブラックコーヒー375g（飲みきり）',calories:279,calorieSource:'商品パッケージ表示'},{id:'confirmed-2026-11-20-lunch',date:'2026-11-20',type:'昼食',name:'冷凍弁当（白米3合の1/5・皮付き鶏もも肉100g・卵1個・ブロッコリー1切れ）＋インスタント味噌汁1食',calories:610,calorieSource:'推定'}];const missing=entries.filter(x=>!db.meals.some(y=>y.id===x.id||y.date===x.date&&y.type===x.type&&(y.name===x.name||y.name.includes(x.type==='朝食'?'照り焼きマヨネーズバーガー':'冷凍弁当'))));if(!missing.length){$('importNov20Status').textContent='この2食はすでに登録されています。重複登録はしていません。';return}if(!confirm('11月20日の'+missing.length+'件を食事記録に追加しますか？（在庫・購入履歴は変更しません）'))return;db.meals.push(...missing);save();$('importNov20Status').textContent=missing.length+'件を登録しました。食事記録一覧をご確認ください。'};
$('favoriteDate').value=today();$('addFavoriteBento').onclick=()=>{const date=$('favoriteDate').value,type=$('favoriteType').value,name='定番の冷凍弁当（白米3合の1/5・皮付き鶏もも肉100g・卵1個・ブロッコリー1切れ）';if(!date)return alert('日付を選んでください');const existing=db.meals.filter(x=>x.date===date&&x.type===type&&(x.name.includes('冷凍弁当')||x.name===name));if(existing.length){$('favoriteStatus').textContent='同じ日の'+type+'に冷凍弁当の記録があります。重複登録を防ぐため追加していません。';return}if(!confirm(date+'の'+type+'に冷凍弁当 約580 kcalを登録しますか？'))return;db.meals.push({id:id(),date,type,name,calories:580,calorieSource:'推定'});save();$('favoriteStatus').textContent=date+'の'+type+'に冷凍弁当を登録しました。'};
$('saveBudget').onclick=()=>{db.budget=Math.max(0,Number($('budget').value)||0);save()};
bindMealBackup();
function updateOneTimePanels(){
 const hide=(buttonId,done)=>{const button=$(buttonId);if(button){const panel=button.closest('.panel');if(panel)panel.style.display=done?'none':''}};
 hide('importSevenReceipt',db.purchases.some(p=>p.id==='seven-sunagawa-2026-11-20-1624-496'||p.receiptId==='seven-sunagawa-2026-11-20-1624-496'||(p.date==='2026-11-20'&&Number(p.amount)===496&&String(p.store||'').includes('セブン')&&String((p.items||[]).join(' ')).includes('たまご'))));
 const stockNames=[['シュレッドチーズ','g'],['ハーフベーコン','枚'],['インスタント味噌汁','食']];
 hide('importConfirmedStock',stockNames.every(([name,unit])=>db.inventory.some(x=>x.name===name&&x.unit===unit)));
 hide('removeTestMiso',!db.inventory.some(x=>x.name==='インスタント味噌汁12食入り'&&x.unit==='食'&&Number(x.qty)===11));
 const breakfast=db.meals.find(x=>x.date==='2026-11-20'&&x.type==='朝食'&&String(x.name||'').includes('照り焼きマヨネーズバーガー'));
 hide('correctBurgerCalories',!!breakfast&&Number(breakfast.calories)===279);
 hide('importNov20',['朝食','昼食'].every(type=>db.meals.some(x=>x.date==='2026-11-20'&&x.type===type&&String(x.name||'').includes(type==='朝食'?'照り焼きマヨネーズバーガー':'冷凍弁当'))));
 hide('addSundayBentoShopping',db.shopping.some(x=>x.source==='11/22弁当買い物予定'));
}
function historyDateKey(date) {
  return date.toISOString().slice(0, 10);
}
function historyWeek(date) {
  const monday = new Date(date + 'T00:00:00Z');
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
  const sunday = new Date(monday);
  sunday.setUTCDate(sunday.getUTCDate() + 6);
  return {first: historyDateKey(monday), last: historyDateKey(sunday)};
}
function purchaseSpending(purchases, date) {
  const {first, last} = historyWeek(date);
  const month = date.slice(0, 7);
  const years = new Map([[date.slice(0, 4), 0]]);
  let monthly = 0, weekly = 0;
  for (const purchase of purchases) {
    const day = String(purchase.date || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    const amount = Number(purchase.amount);
    if (!Number.isFinite(amount)) continue;
    const year = day.slice(0, 4);
    years.set(year, (years.get(year) || 0) + amount);
    if (day.startsWith(month)) monthly += amount;
    if (day >= first && day <= last) weekly += amount;
  }
  return {years, monthly, weekly, first, last};
}
function renderPurchaseSpending(date = today()) {
  const year = $('purchaseYear');
  const {years, monthly, weekly, first, last} = purchaseSpending(db.purchases, date);
  const selected = years.has(year.value) ? year.value : date.slice(0, 4);
  const yen = amount => '¥' + Number(amount).toLocaleString('ja-JP');
  year.replaceChildren(...[...years.keys()].sort((a, b) => Number(b) - Number(a)).map(value => new Option(value + '年', value)));
  year.value = selected;
  const updateAnnual = () => {
    $('annualPurchaseTotal').textContent = yen(years.get(year.value) ?? 0);
  };
  year.onchange = updateAnnual;
  updateAnnual();
  $('purchaseCount').textContent = db.purchases.length + '件';
  $('monthlyPurchaseTotal').textContent = yen(monthly);
  $('weeklyPurchaseTotal').textContent = yen(weekly);
  const shortDate = value => Number(value.slice(5, 7)) + '/' + Number(value.slice(8, 10));
  $('purchaseWeekRange').textContent = shortDate(first) + '〜' + shortDate(last);
  $('purchaseWeeklyBudget').textContent = yen(db.budget);
}
function selectHistory(records, unit, date) {
  const range = unit === 'week' ? historyWeek(date) : null;
  const prefix = date.slice(0, {day:10, month:7, year:4}[unit]);
  const label = range ? range.first + ' ～ ' + range.last : prefix;
  const items = records.filter(record => {
    const day = String(record.date || '').slice(0, 10);
    return range ? day >= range.first && day <= range.last : day.startsWith(prefix);
  }).reverse().sort((a, b) => String(b.date).slice(0, 10).localeCompare(String(a.date).slice(0, 10)));
  return {label, items};
}
function bindHistory(prefix, getRecords, renderItems) {
  const unit = $(prefix + 'Unit');
  const date = $(prefix + 'Date');
  const previous = $(prefix + 'Prev');
  const next = $(prefix + 'Next');
  let selected = today();
  const refresh = () => {
    const period = {day:'日',week:'週',month:'月',year:'年'}[unit.value];
    const {label, items} = selectHistory(getRecords(), unit.value, selected);
    date.value = selected;
    previous.textContent = '前の' + period;
    next.textContent = '次の' + period;
    $(prefix + 'Range').textContent = label;
    renderItems(items, unit.value, selected);
  };
  const move = direction => {
    const anchor = new Date(selected + 'T00:00:00Z');
    if (unit.value === 'day') anchor.setUTCDate(anchor.getUTCDate() + direction);
    if (unit.value === 'week') anchor.setUTCDate(anchor.getUTCDate() + 7 * direction);
    if (unit.value === 'month') { anchor.setUTCDate(1); anchor.setUTCMonth(anchor.getUTCMonth() + direction); }
    if (unit.value === 'year') { anchor.setUTCMonth(0, 1); anchor.setUTCFullYear(anchor.getUTCFullYear() + direction); }
    if (anchor.getUTCFullYear() < 2 || anchor.getUTCFullYear() > 9998) return;
    selected = historyDateKey(anchor);
    refresh();
  };
  unit.onchange = refresh;
  date.min = '0002-01-01';
  date.max = '9998-12-31';
  date.onchange = () => {
    if (date.value && date.validity.valid) selected = date.value;
    refresh();
  };
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  return refresh;
}
const renderMealHistory = bindHistory('mealHistory', () => db.meals, renderMealRecords);
const renderPurchaseHistory = bindHistory('purchaseHistory', () => db.purchases, items => {
  $('purchaseList').innerHTML=items.map(x=>`<div class="item"><div class="row between"><strong>${esc(x.store)}</strong><strong>¥${Number(x.amount).toLocaleString()}</strong></div><div class="muted">${esc(x.date)}｜${(x.items||[]).map(esc).join('、')}</div><div data-food-purchase="${esc(x.id)}"></div></div>`).join('')||'<p class="muted">この期間の購入履歴はありません。</p>';
  bindPurchaseClasses();
});
function render(){
 renderStores();
updateOneTimePanels();
updateToastPlanButton();
$('planList').innerHTML=db.plans.length?[...db.plans].sort((a,b)=>a.date.localeCompare(b.date)||({'朝食':0,'昼食':1,'夕食':2,'間食':3}[a.type]??9)-({'朝食':0,'昼食':1,'夕食':2,'間食':3}[b.type]??9)).map(p=>{let recipe=p.custom?{name:p.name,ingredients:p.ingredients||[]}:recipes[p.recipe];if(!recipe)return '';return `<div class="panel"><div class="row between"><div><span class="pill">${esc(p.date)}・${esc(p.type)}</span><h3>${esc(recipe.name)}</h3><div class="muted">${(p.custom?recipe.ingredients.map(esc):(recipeQuantities[p.recipe]||[]).map(([name,qty,unit])=>esc(name+' '+qty+unit))).join('・')||'食材の指定なし'}</div></div>${p.custom?'<span class="pill">手入力</span>':`<select data-recipe="${esc(p.id)}">${recipes.map((r,i)=>`<option value="${i}" ${i===p.recipe?'selected':''}>${esc(r.name)}</option>`).join('')}</select>`}<button class="primary" data-plan-eaten="${esc(p.id)}" ${db.meals.some(m=>m.linkedPlanId===p.id||m.date===p.date&&m.type===p.type&&m.name===recipe.name)?'disabled':''}>${db.meals.some(m=>m.linkedPlanId===p.id||m.date===p.date&&m.type===p.type&&m.name===recipe.name)?'記録済み':'食べた・記録する'}</button><button class="danger" data-plan-delete="${esc(p.id)}">削除</button></div>${p.custom?'<p class="note">手入力の献立は調理手順が未登録です。</p>':`<details><summary>作り方を見る</summary><p class="note">1食分の目安。油・塩・こしょうなど基本調味料は適量。鶏肉・豚肉・ひき肉は中心まで十分に加熱してください。</p><ol>${(recipeSteps[p.recipe]||[]).map(step=>`<li>${esc(step)}</li>`).join('')}</ol></details>`}</div>`}).join(''):'<div class="panel muted">日数を指定して献立を提案するか、料理を直接追加してください。</div>';
document.querySelectorAll('[data-recipe]').forEach(el=>el.onchange=()=>{let p=db.plans.find(x=>x.id===el.dataset.recipe);if(p){p.recipe=Number(el.value);rebuildShopping();save()}});
document.querySelectorAll('[data-plan-eaten]').forEach(el=>el.onclick=()=>{const p=db.plans.find(x=>String(x.id)===el.dataset.planEaten);if(!p)return;const recipe=p.custom?{name:p.name}:recipes[p.recipe];if(!recipe)return;const name=recipe.name;if(db.meals.some(m=>m.linkedPlanId===p.id||(m.date===p.date&&m.type===p.type&&m.name===name))){alert('この献立はすでに食事記録に登録されています。');return}if(!confirm(p.date+'の'+p.type+'「'+name+'」を食事記録に登録しますか？（在庫・購入履歴は変更しません）'))return;const entry={id:id(),date:p.date,type:p.type,name,calories:p.recipe===13&&!p.custom?300:null,calorieSource:p.recipe===13&&!p.custom?'推定':'未確認',linkedPlanId:p.id};db.meals.push(entry);try{save();const stored=JSON.parse(localStorage.getItem(KEY)||'{}');if(!Array.isArray(stored.meals)||!stored.meals.some(m=>m.id===entry.id))throw Error('保存確認ができません');alert('食事記録に登録しました。')}catch(e){db.meals=db.meals.filter(m=>m.id!==entry.id);alert('保存を確認できませんでした。もう一度お試しください。')}});
document.querySelectorAll('[data-plan-delete]').forEach(el=>el.onclick=()=>{if(!confirm('この献立を削除しますか？'))return;db.plans=db.plans.filter(p=>p.id!==el.dataset.planDelete);rebuildShopping();save()});
// 表示専用の統合ビュー。保存済みの買い物・購入履歴は変更しない。
const planKeys=new Set(db.shopping.filter(x=>x.source==='献立'&&x.ingredientName).map(x=>x.ingredientName+'|'+(x.unit||'')));
const shoppingGroups=new Map();
db.shopping.forEach(x=>{
 const isPlanned=x.source==='11/22弁当買い物予定',isPlan=x.source==='献立';
 const key=(isPlan||isPlanned)&&x.ingredientName?'ingredient:'+x.ingredientName+'|'+(x.unit||''):'single:'+x.id;
 if(!shoppingGroups.has(key))shoppingGroups.set(key,[]);
 shoppingGroups.get(key).push(x);
});
const shoppingView=[...shoppingGroups.values()].map(items=>{
 const plan=items.find(x=>x.source==='献立');
 const sunday=items.find(x=>x.source==='11/22弁当買い物予定');
 const main=plan||sunday||items[0];
 const isIngredient=!!(plan||sunday);
 const qty=plan&&sunday?Math.max(Number(plan.requiredQty)||0,Number(sunday.requiredQty)||0):Number(main.requiredQty)||0;
 const stockItems=isIngredient&&main.unit?foodStock(main.ingredientName).filter(x=>x.unit===main.unit):[];
 const stock=stockItems.reduce((n,x)=>n+Number(x.qty||0),0);
 const remaining=Math.max(0,qty-stock);
 const hasQty=isIngredient&&items.some(x=>x.requiredQty!=null);
 const label=isIngredient?main.ingredientName+'（'+(hasQty?'必要 '+qty+main.unit+' → 購入目安 '+purchaseSuggestion(main.ingredientName,remaining,main.unit)+(stockItems.length?'・登録在庫 '+stock+main.unit:'・在庫未確認'):'必要量未設定')+'）':main.name;
 const recipesUsing=isIngredient?db.plans.filter(p=>!p.custom&&(recipeQuantities[p.recipe]||[]).some(([name,,unit])=>name===main.ingredientName&&unit===main.unit)).map(p=>({date:p.date,name:recipes[p.recipe]?.name,qty:(recipeQuantities[p.recipe]||[]).find(([name,,unit])=>name===main.ingredientName&&unit===main.unit)?.[1]})):[];
 return {items,main,plan,sunday,isIngredient,label,recipesUsing,hasQty,remaining,stockItems};
});
const hiddenSeasonings=shoppingView.filter(v=>v.isIngredient&&seasoningNames.has(v.main.ingredientName)&&v.items.some(t=>t.haveStock));
const visibleShopping=shoppingView.filter(v=>!hiddenSeasonings.includes(v));
db.estimateOverrides=db.estimateOverrides||{};
const estimateRows=shoppingView.map(v=>{
 const x=v.main,skip=v.items.some(t=>t.haveStock||t.done);
 const key=v.isIngredient?'ingredient:'+x.ingredientName+'|'+(x.unit||''):'single:'+x.id;
 const market=v.isIngredient&&v.hasQty?marketEstimate(x.ingredientName,v.remaining,x.unit):null;
 const override=db.estimateOverrides[key];
 const price=override!==undefined&&override!==''&&Number.isFinite(Number(override))&&Number(override)>=0?Number(override):market?.yen;
 return {key,market,price,skip};
});
const activeEstimates=estimateRows.filter((r,i)=>!r.skip&&!hiddenSeasonings.includes(shoppingView[i]));
const knownEstimates=activeEstimates.filter(r=>r.price!=null);
const unknownEstimates=activeEstimates.length-knownEstimates.length;
const estimatedTotal=knownEstimates.reduce((n,r)=>n+r.price,0);
const actualSpent=db.purchases.reduce((n,p)=>n+Number(p.amount||p.spent||0),0);
const estimateSummary='<div class="panel" style="background:#f3f8f3"><h3>買い物の概算見積もり（税込）</h3><p><strong>見積もり合計：約¥'+estimatedTotal.toLocaleString()+'</strong> '+(unknownEstimates?'（価格未設定 '+unknownEstimates+'件は含まず）':'')+'</p><p class="note">週予算 ¥'+Number(db.budget).toLocaleString()+' ／ 見積もりとの差額 ¥'+(Number(db.budget)-estimatedTotal).toLocaleString()+'。この差額は今週の実支出を差し引いていません。購入済み・在庫ありは見積もり対象外です。</p><p class="note">参考：北海道の小売相場とイオン北海道の掲載価格、確認済みの購入実績。2026年11月時点の仮価格であり、砂川の各店舗の本日の売価ではありません。金額欄は手動で修正できます。実際の購入履歴・在庫数は変更しません。</p></div>';

$('shopList').innerHTML=estimateSummary+(hiddenSeasonings.length?'<details class="panel"><summary>在庫ありで買わない調味料（'+hiddenSeasonings.length+'件）</summary><p class="note">チェックを外すと買い物リストに戻ります。残量の入力は不要です。</p>'+hiddenSeasonings.map(v=>'<div class="row item"><span class="wide">'+esc(v.main.ingredientName)+'</span><button data-restore-seasoning="'+shoppingView.indexOf(v)+'">買い物リストに戻す</button></div>').join('')+'</details>':'')+(visibleShopping.length?visibleShopping.map(v=>{
const i=shoppingView.indexOf(v);
 const x=v.main,checked=v.items.some(t=>t.done),have=v.items.some(t=>t.haveStock),planned=!!v.sunday;
 const est=estimateRows[i];
 const estimateHtml=!have&&!checked?'<div class="note">概算価格（税込）：<input aria-label="概算価格（円）" type="number" min="0" step="1" inputmode="numeric" data-estimate="'+i+'" value="'+(est.price??'')+'" placeholder="未設定" style="width:110px;padding:6px"> 円'+(est.market?' ／ '+esc(est.market.basis):' ／ 購入単位・価格を入力')+'</div>':'';
 const breakdown=v.isIngredient?'<details><summary>使う献立と分量を見る</summary><div class="note">'+(v.recipesUsing.length?v.recipesUsing.map(p=>esc(p.date+' '+p.name+' '+p.qty+x.unit)).join('・'):'献立内訳なし（11/22の弁当5食分として登録）')+(planned?'<p>11/22（日）購入予定。お弁当5食分は献立と重複加算しません。</p>':'')+'</div></details>':'';
 return '<div class="row item"><label><input type="checkbox" data-group-check="'+i+'" '+(checked?'checked':'')+' '+(have?'disabled':'')+'>購入</label><span class="wide" style="'+(checked||have?'color:#889':'')+'">'+esc(v.label)+breakdown+estimateHtml+'</span><label><input type="checkbox" data-group-stock="'+i+'" '+(have?'checked':'')+'>在庫あり・買わない</label><span class="pill">'+(planned?'11/22購入予定':esc(x.source))+'</span>'+(x.packPrice!=null?'<span class="muted">'+(x.packs||1)+'パック・¥'+Number(x.packPrice).toFixed(0)+'</span>':'')+'<button class="danger" data-group-remove="'+i+'">削除</button></div>';
}).join(''):'<p class="muted">買う必要がある商品はありません。</p>');
document.querySelectorAll('[data-estimate]').forEach(el=>el.onchange=()=>{const e=estimateRows[Number(el.dataset.estimate)];if(!e)return;if(el.value==='')delete db.estimateOverrides[e.key];else db.estimateOverrides[e.key]=Math.max(0,Number(el.value)||0);save()});
document.querySelectorAll('[data-restore-seasoning]').forEach(el=>el.onclick=()=>{const v=shoppingView[Number(el.dataset.restoreSeasoning)];v.items.forEach(x=>x.haveStock=false);save()});
document.querySelectorAll('[data-group-check]').forEach(el=>el.onchange=()=>{const v=shoppingView[Number(el.dataset.groupCheck)];v.items.forEach(x=>{x.done=el.checked});save()});
document.querySelectorAll('[data-group-stock]').forEach(el=>el.onchange=()=>{const v=shoppingView[Number(el.dataset.groupStock)];v.items.forEach(x=>{x.haveStock=el.checked;if(el.checked)x.done=false});save()});
document.querySelectorAll('[data-group-remove]').forEach(el=>el.onclick=()=>{const v=shoppingView[Number(el.dataset.groupRemove)];if(!confirm('この買い物項目をリストから削除しますか？'))return;const ids=new Set(v.items.map(x=>x.id));db.shopping=db.shopping.filter(x=>!ids.has(x.id));save()});
$('stockList').innerHTML=db.inventory.map(x=>`<div class="row item"><span class="wide">${esc(x.name)}</span><input type="number" min="0" step="any" value="${esc(x.qty)}" data-stock="${esc(x.id)}"><span>${esc(x.unit)}</span>${x.unitPrice!=null?`<span class="muted">1食 ¥${Number(x.unitPrice).toFixed(2)}</span><button data-consume="${esc(x.id)}">1食使う</button>`:""}<button class="danger" data-stockdel="${esc(x.id)}">削除</button></div>`).join('')||'<p class="muted">在庫登録はありません。</p>';
document.querySelectorAll('[data-stock]').forEach(el=>el.onchange=()=>{let x=db.inventory.find(x=>x.id===el.dataset.stock);x.qty=Math.max(0,Number(el.value)||0);save()});
document.querySelectorAll('[data-consume]').forEach(el=>el.onclick=()=>{let x=db.inventory.find(x=>x.id===el.dataset.consume);if(x&&x.qty>=1){x.qty-=1;save()}else alert('在庫がありません')});
document.querySelectorAll('[data-stockdel]').forEach(el=>el.onclick=()=>{if(!confirm('この在庫を削除しますか？'))return;db.inventory=db.inventory.filter(x=>x.id!==el.dataset.stockdel);save()});
const dayMeals = db.meals.filter(x => x.date === today());
$('calorieSummary').innerHTML = '<div class="stat">今日の記録<strong>' + dayMeals.length + '件</strong></div>' + totalsMarkup(dayMeals);
renderMealHistory();
renderFoodBudget();
renderPurchaseSpending();
renderPurchaseHistory();
applyStorageLock();
}
bindMealEditor();
bindFoodBudget();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'}).catch(console.warn);

