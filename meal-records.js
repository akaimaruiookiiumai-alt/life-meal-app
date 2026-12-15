function kindOptions() {
  const list = db.mealKindOptions ?? mealKinds.map(name => ({name,hidden:false}));
  return list.map(k => ({...k}));
}

function isManualKind() {
  return $('mealKind').selectedOptions[0]?.dataset.manual === 'yes';
}

function renderKinds(selected) {
  const select = $('mealKind');
  const manual = selected === undefined && isManualKind();
  const previous = selected ?? select.value;
  const list = kindOptions();
  select.replaceChildren(new Option('未入力',''));
  for (const k of list) if (!k.hidden) select.add(new Option(k.name,k.name));
  if (previous && previous === editingMeal?.mealKind && ![...select.options].some(o => o.value === previous)) {
    select.add(new Option(previous+'（編集中）',previous));
  }
  const other = new Option('手入力','');
  other.dataset.manual = 'yes';
  select.add(other);
  select.value = previous;
  if (select.selectedIndex < 0) select.selectedIndex = 0;
  if (manual) other.selected = true;
  const toggle = () => $('manualKind').classList.toggle('hidden',!isManualKind());
  select.onchange = () => { $('rememberKind').checked=false; toggle(); };
  if (selected !== undefined) {
    $('rememberKind').checked=false;
    $('kindText').value='';
  }
  toggle();

  const status = $('kindStatus');
  function update(next,message) {
    save({...db,mealKindOptions:next});
    status.textContent=message;
  }
  function change(value,index) {
    const name=value.trim();
    if (!name || list.some((k,i) => i!==index && k.name===name)) {
      status.textContent='空欄または登録済みです。別の名前を入力してください。';
      return false;
    }
    const next=list.slice();
    next[index]={...next[index],name,hidden:next[index]?.hidden ?? false};
    update(next,name+' を保存しました。');
    return true;
  }
  $('addKind').onclick=()=>{
    const input=$('newKind');
    if (change(input.value,list.length)) input.value='';
  };
  $('kindList').replaceChildren(...list.map((k,i)=>{
    const row=document.createElement('div');
    row.className='row';
    const label=document.createElement('strong');
    label.textContent=k.name+(k.hidden?'（非表示）':'');
    row.append(label);
    function action(title,handler) {
      const button=document.createElement('button');
      button.textContent=title;
      button.onclick=handler;
      row.append(button);
    }
    action('名称変更',()=>{
      const name=prompt('新しい食べ方の名前',k.name);
      if (name!==null) change(name,i);
    });
    action(k.hidden?'再表示':'非表示',()=>update(list.map(item=>item===k?{...k,hidden:!k.hidden}:item),'表示設定を変更しました。'));
    action('削除',()=>{
      if (confirm(k.name+' を候補から削除しますか？ 過去の記録は残ります。'))
        update(list.filter(item=>item!==k),'候補から削除しました。');
    });
    return row;
  }));
}

function kindCards(items,referenceDay) {
  if (!items.length) return '';
  const cards=[];
  for (const [name,rows] of groupMeals(items,row=>row.mealKind || null)) {
    const p=summarizeMealCosts(rows,referenceDay).daily;
    cards.push('<div class="stat"><dt>'+esc(name ?? '未分類')+'</dt><dd>合計 '+
      mealMetricLabel(p,'円',p.excludedDays>0)+'</dd><small>日平均 '+
      (p.average===null?'確定平均なし':formatMealNumber(p.average)+'円')+
      '</small><small>対象 '+p.completeDays+'日・除外 '+p.excludedDays+'日・未入力 '+p.missing+'件</small></div>');
  }
  return '<h3>食べ方別の費用</h3><p class="note">日平均は食べ方ごとに、前日までの費用がすべて確定した日で計算します。</p><dl class="meal-cost-cards">'+cards.join('')+'</dl>';
}

const mealTimes = ['朝食', '昼食', '夕食', '間食'];
const mealKinds = ['自炊', '外食', '購入食品'];
const mealMetrics = [['mealCost','食事費用','円'], ['calories','カロリー',' kcal'], ['protein','たんぱく質',' g']];
let editingMeal = null;
const formatMealNumber = value => value.toLocaleString('ja-JP',{maximumFractionDigits:2});
const mealDay = row => String(row.date || '').slice(0,10);

function optionalMealNumber(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
function metricTotal(rows, key) {
  let total = 0, count = 0;
  const days = new Set();
  for (const row of rows) {
    const value = optionalMealNumber(row[key]);
    if (value === null) continue;
    total += value;
    count++;
    days.add(mealDay(row));
  }
  return {total, count, days:days.size, missing:rows.length-count};
}
// Calculate from individual records without changing storage or reading the DOM.
function summarizeMealCosts(rows, referenceDay) {
  const days = [...groupMeals(rows, mealDay)];
  const summarize = groups => {
    const points = groups.map(([day, entries]) => ({day, ...metricTotal(entries, 'mealCost')}));
    const isComplete = point => point.day && point.day < referenceDay && !point.missing;
    const complete = points.filter(isComplete);
    const provisional = points.filter(point => !isComplete(point));
    const total = metricTotal(groups.flatMap(([, entries]) => entries), 'mealCost');
    return {...total, recordedDays:points.length, completeDays:complete.length,
      excludedDays:provisional.length,
      provisionalTotal:provisional.reduce((sum, point) => sum+point.total,0),
      provisionalCount:provisional.reduce((sum, point) => sum+point.count,0),
      average:complete.length ? complete.reduce((sum, point) => sum+point.total,0)/complete.length : null};
  };
  const byType = Object.fromEntries(mealTimes.map(type => [type, summarize(days
    .map(([day, entries]) => [day, entries.filter(row => row.type === type)])
    .filter(([, entries]) => entries.length))]));
  return {byType, daily:summarize(days)};
}

function mealMetricLabel(point, unit, provisional = false) {
  if (!point.count && !point.missing) return '記録なし';
  if (!point.count) return '未入力';
  return formatMealNumber(point.total) + unit + (provisional || point.missing ? '（暫定）' : '');
}

function mealCostCards(items, referenceDay) {
  const {byType,daily} = summarizeMealCosts(items, referenceDay);
  const averages = [...mealTimes.map(type => [type+'平均費用',byType[type]]),['1日平均食事費用',daily]];
  const averageCards = averages.map(([label,point]) => {
    const value = point.average !== null ? formatMealNumber(point.average)+'円' :
      point.count ? '確定平均なし' : mealMetricLabel(point,'円');
    const provisional = point.provisionalCount ?
      '<small>入力済み分 '+formatMealNumber(point.provisionalTotal)+'円（暫定）'+'</small>' : '';
    return '<div class="stat"><dt>'+label+'</dt><dd>'+value+'</dd><small>対象 '+point.completeDays+
      '日・除外 '+point.excludedDays+'日・未入力 '+point.missing+'件</small>'+provisional+'</div>';
  });
  const totalCard = '<div class="stat"><dt>期間内食事費用合計</dt><dd>'+
    mealMetricLabel(daily,'円',daily.excludedDays>0)+'</dd><small>入力済み '+daily.count+'件・未入力 '+daily.missing+'件</small></div>';
  return '<dl class="meal-cost-cards">'+averageCards.join('')+totalCard+'</dl>'+
    '<p class="note">平均の対象は、前日までの全登録品目に費用が入っている日です。当日以降と費用未入力を含む日は除外し、入力済み分を暫定で表示します。</p>';
}

function totalsMarkup(rows, average = false, provisionalCost = false) {
  return mealMetrics.filter(([key]) => !average || key !== 'mealCost').map(([key,label,unit]) => {
    const {total,count,days,missing} = metricTotal(rows,key);
    const sum = mealMetricLabel({count,total,missing},unit,key === 'mealCost' && provisionalCost);
    return '<div class="stat">' + label + '<strong>' + sum + '</strong><small>' +
      (average && days ? '日平均 ' + formatMealNumber(total/days) + unit + ' ／ ' : '') +
      days + '日・' + count + '件 ／ 未入力 ' + missing + '件' + (count && missing ? '（暫定）' : '') + '</small></div>';
  }).join('');
}

function resetMealEditor() {
  editingMeal = null;
  renderKinds('');
  for (const field of ['mealName','mealCalories','mealProtein','mealCost','mealKind','mealNote']) $(field).value = '';
  $('calorieSource').value = '未確認';
  $('addMeal').textContent = '記録';
  $('cancelMeal').classList.add('hidden');
}
function editMeal(row) {
  editingMeal = row;
  renderKinds(row.mealKind || '');
  $('mealDate').value = mealDay(row);
  $('mealType').value = row.type;
  for (const [field,key] of [['mealName','name'],['mealCalories','calories'],['mealProtein','protein'],['mealCost','mealCost'],['mealKind','mealKind'],['mealNote','mealNote']]) {
    $(field).value = row[key] ?? '';
  }
  const source = row.calorieSource || '未確認';
  if (![...$('calorieSource').options].some(option => option.value === source)) $('calorieSource').add(new Option(source,source));
  $('calorieSource').value = source;
  $('addMeal').textContent = '変更を保存';
  $('cancelMeal').classList.remove('hidden');
  $('mealSaveStatus').textContent = '過去の食事を編集中';
  $('mealName').focus();
}
function bindMealEditor() {
  $('cancelMeal').onclick = () => { resetMealEditor(); $('mealSaveStatus').textContent = ''; };
  $('addMeal').onclick = () => {
    const status = $('mealSaveStatus');
    const editing = editingMeal;
    const date = $('mealDate').value || today(), type = $('mealType').value, name = $('mealName').value.trim();
    if (!name || !mealTimes.includes(type) || !$('mealDate').validity.valid) {
      status.textContent = '日付・食事区分・食べたものを確認してください。';
      return;
    }
    const values = {};
    for (const [field,key] of [['mealCalories','calories'],['mealProtein','protein'],['mealCost','mealCost']]) {
      const input = $(field);
      if (!input.validity.valid) { status.textContent = '栄養・費用には0以上の数字を入力してください。'; input.reportValidity(); return; }
      values[key] = optionalMealNumber(input.value);
    }
    const manual = isManualKind();
    const kind = manual ? $('kindText').value.trim() : $('mealKind').value;
    if (manual && !kind) { status.textContent='食べ方を入力してください。'; return; }
    const entry = {...editing, ...values, id:editing ? editing.id : id(), date, type, name,
      calorieSource:values.calories === null ? editing?.calorieSource || '未確認' : $('calorieSource').value, mealKind:kind || null, mealNote:$('mealNote').value.trim()};
    if (!editing && db.meals.some(row => row.date === date && row.type === type && row.name === name && row.calories === entry.calories)) {
      status.textContent = '同じ日付・区分・食品・カロリーの記録があります。一覧から編集できます。';
      return;
    }
    $('addMeal').disabled = true;
    try {
      if (editing !== editingMeal || (editing && !db.meals.includes(editing))) throw Error('編集中に記録が変わりました。履歴を確認してください。');
      const meals = editing ? db.meals.map(row => row === editing ? entry : row) : [...db.meals,entry];
      let inventory = db.inventory;
      const stock = !editing && foodStock(name).find(row => row.unit === '食' && row.qty >= 1);
      if (stock && confirm('同じ名前の在庫から1食分を減らしますか？')) {
        inventory = inventory.map(row => row === stock ? {...row,qty:row.qty-1} : row);
      }
      const next = {...db,meals,inventory};
      if (manual && $('rememberKind').checked) {
        const list = kindOptions();
        const existing = list.find(k => k.name === kind);
        if (existing) existing.hidden = false;
        else list.push({name:kind,hidden:false});
        next.mealKindOptions = list;
      }
      save(next);
      resetMealEditor();
      $('mealHistoryDate').value = date;
      $('mealHistoryDate').onchange();
      status.textContent = date + 'の' + type + 'を保存しました。';
    } catch (error) { status.textContent = error.message; }
    finally { $('addMeal').disabled = storageBlocked; }
  };
}

function groupMeals(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    const group = key(row);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(row);
  }
  return groups;
}
function metricCharts(rows, unit, referenceDay) {
  const buckets = groupMeals(rows, row => mealDay(row).slice(0, unit === 'year' ? 7 : 10));
  return '<div class="meal-chart">' + mealMetrics.map(([key,label,suffix]) => {
    const points = [...buckets].sort(([a],[b]) => a.localeCompare(b)).map(([day,items]) => [day,metricTotal(items,key),key === 'mealCost' && items.some(row => mealDay(row) >= referenceDay)]);
    const max = points.reduce((highest,[,point]) => Math.max(highest,point.total),1);
    return '<div><h4>' + label + '</h4><ul>' + points.map(([day,point,provisional]) =>
      '<li>' + esc(day) + '　' + (point.count ? formatMealNumber(point.total) + suffix +
        (provisional || point.missing ? '（暫定）' : '') + '<meter aria-label="' + esc(day+' '+label) + '" min="0" max="' + max + '" value="' + point.total + '"></meter>' : '未入力') +
      '</li>').join('') + '</ul></div>';
  }).join('') + '</div>';
}
function renderMealRecords(items, unit) {
  const referenceDay = today();
  const kinds = kindCards(items,referenceDay);
  $('mealPeriodStats').innerHTML = '<h3>期間の集計</h3>' + mealCostCards(items,referenceDay) + '<div class="stats">' + totalsMarkup(items,true) + '</div>' +
    kinds +
    (items.length ? metricCharts(items,unit,referenceDay) : '');
  const list = $('mealList');
  const typeOrder = type => mealTimes.includes(type) ? mealTimes.indexOf(type) : mealTimes.length;
  const rowIndices = new Map(items.map((row,index) => [row,index]));
  list.innerHTML = [...groupMeals(items,mealDay)].map(([day,rows]) => '<div class="panel meal-day"><h3>' + esc(day) +
    '</h3><div class="stats">' + totalsMarkup(rows,false,day >= referenceDay) + '</div>' +
    [...groupMeals(rows,row => row.type)].sort(([a],[b]) => typeOrder(a)-typeOrder(b)).map(([type,entries]) =>
      '<div class="meal-group"><h4>' + esc(type || '区分未設定') + '</h4><p class="meal-subtotal">' +
      mealMetrics.map(([key,label,unit]) => label+' '+mealMetricLabel(metricTotal(entries,key),unit,key === 'mealCost' && day >= referenceDay)).join(' ／ ') +
      '</p>' + entries.map(row => {
      const metrics = mealMetrics.map(([key,label,suffix]) => {
        const value = optionalMealNumber(row[key]);
        return label + ' ' + (value === null ? '未入力' : formatMealNumber(value) + suffix);
      });
      return '<div class="item"><strong>' + esc(row.name) + '</strong><p class="note">' +
        metrics.join(' ／ ') + ' ／ 根拠 ' + esc(row.calorieSource || '未確認') +
        (row.mealKind ? ' ／ ' + esc(row.mealKind) : '') + '</p>' +
        (row.mealNote ? '<p class="meal-note">' + esc(row.mealNote) + '</p>' : '') +
        '<div class="row"><button data-meal-edit="' + rowIndices.get(row) + '">編集</button>' +
        '<button class="danger" data-meal-delete="' + rowIndices.get(row) + '">削除</button></div></div>';
    }).join('') + '</div>').join('') + '</div>').join('') || '<p class="muted">この期間の食事記録はありません。</p>';
  list.querySelectorAll('[data-meal-edit]').forEach(button => button.onclick = () => editMeal(items[button.dataset.mealEdit]));
  list.querySelectorAll('[data-meal-delete]').forEach(button => button.onclick = () => {
    const row = items[button.dataset.mealDelete];
    if (!confirm('「' + row.name + '」の食事記録を削除しますか？')) return;
    save({...db, meals:db.meals.filter(existing => existing !== row)});
    if (editingMeal === row) resetMealEditor();
  });
}

function foodPurchaseAmount(row) {
  return Object.hasOwn(row,'foodAmount') ? optionalMealNumber(row.foodAmount) :
    row.category === '食料品' || row.category === '食費' ? optionalMealNumber(row.amount ?? row.spent) : null;
}
function foodPurchaseSummary(prefix) {
  const rows = db.purchases.filter(row => mealDay(row).startsWith(prefix));
  const classified = rows.filter(row => foodPurchaseAmount(row) !== null);
  return {
    count:classified.length,
    missing:rows.length-classified.length,
    total:classified.reduce((sum,row) => sum+foodPurchaseAmount(row),0)
  };
}
function foodPurchaseLabel(summary) {
  return (summary.count ? formatMealNumber(summary.total) + '円' : '未入力') +
    '（分類済み ' + summary.count + '件・未分類 ' + summary.missing + '件）';
}
function renderFoodBudget() {
  const month = $('foodBudgetMonth').value;
  const target = db.monthlyFoodBudget ?? 20000;
  const actual = foodPurchaseSummary(month);
  $('foodBudgetActual').textContent = month + '　予算 ' + formatMealNumber(target) + '円 ／ 確認済みの購入食費 ' +
    foodPurchaseLabel(actual) + (actual.count ? ' ／ 予算残 ' + formatMealNumber(target-actual.total) + '円' : '') +
    '。未記録の購入は集計対象外です。';
  const baseDate = $('foodCompareBase').value, targetDate = $('foodCompareTarget').value;
  const length = $('foodCompareUnit').value === 'year' ? 4 : 7;
  const base = foodPurchaseSummary(baseDate.slice(0,length)), compare = foodPurchaseSummary(targetDate.slice(0,length));
  $('foodCompareResult').textContent = !baseDate || !targetDate ? '両方の期間を選んでください。' :
    '基準 ' + baseDate.slice(0,length) + ' ' + foodPurchaseLabel(base) + ' ／ 比較 ' +
    targetDate.slice(0,length) + ' ' + foodPurchaseLabel(compare) +
    (base.count && compare.count ? ' ／ 記録上の削減額 ' + formatMealNumber(base.total-compare.total) + '円' : ' ／ 差額は未確定') +
    '。未記録の購入は把握できません。';
}
function bindFoodBudget() {
  const date = today();
  $('monthlyFoodBudget').value = db.monthlyFoodBudget ?? 20000;
  $('foodBudgetMonth').value = date.slice(0,7);
  $('foodCompareTarget').value = date;
  const prior = new Date(date.slice(0,7) + '-01T00:00:00Z');
  prior.setUTCMonth(prior.getUTCMonth()-1);
  $('foodCompareBase').value = historyDateKey(prior);
  for (const field of ['foodBudgetMonth','foodCompareUnit','foodCompareBase','foodCompareTarget']) $(field).onchange = renderFoodBudget;
  $('saveMonthlyFoodBudget').onclick = () => {
    const budget = optionalMealNumber($('monthlyFoodBudget').value);
    if (!Number.isSafeInteger(budget)) return alert('予算を0円以上の整数で入力してください。');
    save({...db, monthlyFoodBudget:budget});
  };
}
function bindPurchaseClasses() {
  const byId = new Map(db.purchases.filter(row => row.id != null).map(row => [String(row.id),row]));
  $('purchaseList').querySelectorAll('[data-food-purchase]').forEach(container => {
    const row = byId.get(container.dataset.foodPurchase);
    if (!row) return;
    const label = document.createElement('label');
    label.textContent = '食費分（税込円・対象外は0） ';
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.step = '1';
    input.inputMode = 'numeric';
    input.value = foodPurchaseAmount(row) ?? '';
    const receipt = optionalMealNumber(row.amount ?? row.spent);
    if (receipt !== null) input.max = receipt;
    input.disabled = receipt === null;
    label.append(input);
    const button = document.createElement('button');
    button.textContent = '分類を保存';
    button.disabled = receipt === null;
    button.onclick = () => {
      if (!input.validity.valid || (input.value !== '' && !Number.isSafeInteger(Number(input.value)))) {
        input.reportValidity();
        return;
      }
      save({...db,purchases:db.purchases.map(existing => existing === row ? {...row,foodAmount:optionalMealNumber(input.value)} : existing)});
    };
    container.append(label,button);
  });
}
