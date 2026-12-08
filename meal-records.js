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
function totalsMarkup(rows, average = false) {
  return mealMetrics.map(([key,label,unit]) => {
    const {total,count,days,missing} = metricTotal(rows,key);
    const sum = count ? formatMealNumber(total) + unit : '未入力';
    return '<div class="stat">' + label + '<strong>' + sum + '</strong><small>' +
      (average && days ? '日平均 ' + formatMealNumber(total/days) + unit + ' ／ ' : '') +
      days + '日・' + count + '件 ／ 未入力 ' + missing + '件' + (count && missing ? '（暫定）' : '') + '</small></div>';
  }).join('');
}

function resetMealEditor() {
  editingMeal = null;
  for (const field of ['mealName','mealCalories','mealProtein','mealCost','mealKind','mealNote','mealPhoto']) $(field).value = '';
  $('calorieSource').value = '未確認';
  $('mealPhotoStatus').textContent = '';
  $('addMeal').textContent = '記録';
  $('cancelMeal').classList.add('hidden');
}
function editMeal(row) {
  editingMeal = row;
  $('mealDate').value = mealDay(row);
  $('mealType').value = row.type;
  for (const [field,key] of [['mealName','name'],['mealCalories','calories'],['mealProtein','protein'],['mealCost','mealCost'],['mealKind','mealKind'],['mealNote','mealNote']]) {
    $(field).value = row[key] ?? '';
  }
  const source = row.calorieSource || '未確認';
  if (![...$('calorieSource').options].some(option => option.value === source)) $('calorieSource').add(new Option(source,source));
  $('calorieSource').value = source;
  $('mealPhoto').value = '';
  $('mealPhotoStatus').textContent = row.mealPhoto ? '保存済みの写真があります。新しい写真を選ぶと差し替えます。' : '';
  $('addMeal').textContent = '変更を保存';
  $('cancelMeal').classList.remove('hidden');
  $('mealSaveStatus').textContent = '過去の食事を編集中';
  $('mealName').focus();
}
async function decodeMealPhoto(src) {
  if (!validPhoto(src)) throw Error('写真の形式または容量が上限を超えています。');
  const image = new Image();
  image.src = src;
  try { await image.decode(); }
  catch { throw Error('写真を読み込めませんでした。JPEG・PNG・WebPの写真を選んでください。'); }
}
async function readNewMealPhoto(file) {
  if (file.size > maxMealPhotoBytes) throw Error('写真は350 KB以下のJPEG・PNG・WebPを選んでください。');
  const src = await new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error('写真を読み出せませんでした。'));
    reader.readAsDataURL(file);
  });
  await decodeMealPhoto(src);
  return src;
}

function bindMealEditor() {
  $('cancelMeal').onclick = () => { resetMealEditor(); $('mealSaveStatus').textContent = ''; };
  $('mealPhoto').onchange = () => {
    $('mealPhotoStatus').textContent = $('mealPhoto').files[0]?.name || '';
  };
  $('addMeal').onclick = async () => {
    const status = $('mealSaveStatus');
    const editing = editingMeal;
    const file = $('mealPhoto').files[0];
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
    const entry = {...editing, ...values, id:editing ? editing.id : id(), date, type, name,
      calorieSource:values.calories === null ? editing?.calorieSource || '未確認' : $('calorieSource').value, mealKind:$('mealKind').value || null, mealNote:$('mealNote').value.trim(),
      mealPhoto:editing?.mealPhoto ?? null};
    if (!editing && db.meals.some(row => row.date === date && row.type === type && row.name === name && row.calories === entry.calories)) {
      status.textContent = '同じ日付・区分・食品・カロリーの記録があります。一覧から編集できます。';
      return;
    }
    $('addMeal').disabled = true;
    try {
      if (file) entry.mealPhoto = await readNewMealPhoto(file);
      if (editing !== editingMeal || (editing && !db.meals.includes(editing))) throw Error('編集中に記録が変わりました。履歴を確認してください。');
      const meals = editing ? db.meals.map(row => row === editing ? entry : row) : [...db.meals,entry];
      let inventory = db.inventory;
      const stock = !editing && foodStock(name).find(row => row.unit === '食' && row.qty >= 1);
      if (stock && confirm('同じ名前の在庫から1食分を減らしますか？')) {
        inventory = inventory.map(row => row === stock ? {...row,qty:row.qty-1} : row);
      }
      save({...db,meals,inventory});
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
function metricCharts(rows, unit) {
  const buckets = groupMeals(rows, row => mealDay(row).slice(0, unit === 'year' ? 7 : 10));
  return '<div class="meal-chart">' + mealMetrics.map(([key,label,suffix]) => {
    const points = [...buckets].sort(([a],[b]) => a.localeCompare(b)).map(([day,items]) => [day,metricTotal(items,key)]);
    const max = points.reduce((highest,[,point]) => Math.max(highest,point.total),1);
    return '<div><h4>' + label + '</h4><ul>' + points.map(([day,point]) =>
      '<li>' + esc(day) + '　' + (point.count ? formatMealNumber(point.total) + suffix +
        (point.missing ? '（暫定）' : '') + '<meter aria-label="' + esc(day+' '+label) + '" min="0" max="' + max + '" value="' + point.total + '"></meter>' : '未入力') +
      '</li>').join('') + '</ul></div>';
  }).join('') + '</div>';
}
function renderMealRecords(items, unit) {
  const breakdown = mealTimes.map(type => {
    const point = metricTotal(items.filter(row => row.type === type),'mealCost');
    return type + ' ' + (point.count ? formatMealNumber(point.total/point.count) + '円' : '未入力') + '（' + point.count + '件・未入力 ' + point.missing + '件）';
  });
  const kinds = [...mealKinds,'未分類'].map(kind => {
    const point = metricTotal(items.filter(row => (mealKinds.includes(row.mealKind) ? row.mealKind : '未分類') === kind),'mealCost');
    return kind + ' ' + (point.count ? formatMealNumber(point.total) + '円' : '未入力') + '（' + point.count + '件・未入力 ' + point.missing + '件）';
  });
  $('mealPeriodStats').innerHTML = '<h3>期間の集計</h3><div class="stats">' + totalsMarkup(items,true) + '</div>' +
    '<p class="note">食事区分別の平均　' + breakdown.join(' ／ ') + '</p><p class="note">食べ方別の費用　' + kinds.join(' ／ ') + '</p>' +
    (items.length ? metricCharts(items,unit) : '');
  const list = $('mealList');
  list.innerHTML = [...groupMeals(items,mealDay)].map(([day,rows]) => '<div class="panel meal-day"><h3>' + esc(day) +
    '</h3><div class="stats">' + totalsMarkup(rows) + '</div>' +
    [...rows].sort((a,b) => mealTimes.indexOf(a.type)-mealTimes.indexOf(b.type)).map(row => {
      const metrics = mealMetrics.map(([key,label,suffix]) => {
        const value = optionalMealNumber(row[key]);
        return label + ' ' + (value === null ? '未入力' : formatMealNumber(value) + suffix);
      });
      return '<div class="item"><strong>' + esc(row.type + '｜' + row.name) + '</strong><p class="note">' +
        metrics.join(' ／ ') + ' ／ 根拠 ' + esc(row.calorieSource || '未確認') +
        (row.mealKind ? ' ／ ' + esc(row.mealKind) : '') + '</p>' +
        (row.mealNote ? '<p class="meal-note">' + esc(row.mealNote) + '</p>' : '') +
        (validPhoto(row.mealPhoto) ? '<img class="meal-photo" loading="lazy" alt="食事写真" src="' + esc(row.mealPhoto) + '">' : '') +
        '<div class="row"><button data-meal-edit="' + items.indexOf(row) + '">編集</button>' +
        '<button class="danger" data-meal-delete="' + items.indexOf(row) + '">削除</button></div></div>';
    }).join('') + '</div>').join('') || '<p class="muted">この期間の食事記録はありません。</p>';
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
