const mealCollections = ['plans', 'shopping', 'inventory', 'meals', 'purchases'];
const bentoPrefix = 'life-suite-bento-cost-';
const maxLegacyMealPhotoBytes = 350 * 1024;
const storageBudget = 4 * 1024 * 1024;
let storageBlocked = false;
let lastSavedMealState = null;

function validLegacyMealPhoto(value) {
  return typeof value === 'string' && value.length <= Math.ceil(maxLegacyMealPhotoBytes / 3) * 4 + 32 &&
    /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}
// Validate original attachments on restore and keep their bytes in the saved record.
async function validateLegacyMealPhoto(src) {
  const image = new Image();
  image.src = src;
  try { await image.decode(); }
  catch { throw Error('バックアップの食事記録に破損した添付データがあります。'); }
}
function validateMealState(data, backup = false) {
  const kinds = data?.mealKindOptions;
  if (kinds !== undefined && (!Array.isArray(kinds) ||
      kinds.some(k => typeof k?.name !== 'string' || !k.name.trim() || typeof k.hidden !== 'boolean') ||
      new Set(kinds.map(k => k.name)).size !== kinds.length)) {
    throw Error('食べ方の候補の形式が不正です。');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      (backup ? data.schemaVersion !== 1 : data.schemaVersion !== undefined && data.schemaVersion !== 1)) {
    throw Error('対応していない保存形式です。');
  }
  for (const key of mealCollections) {
    if (!backup && !Object.hasOwn(data, key)) continue;
    if (!Array.isArray(data[key]) || data[key].some(row => !row || typeof row !== 'object' || Array.isArray(row))) {
      throw Error('保存データの一覧が破損しています。');
    }
  }
  if (data.meals?.some(row => typeof row.name !== 'string' ||
      (row.mealPhoto != null && !validLegacyMealPhoto(row.mealPhoto)))) {
    throw Error('食事記録または写真の形式が不正です。');
  }
}

function readMealStorage() {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw === null ? {} : JSON.parse(raw);
    validateMealState(data);
    lastSavedMealState = raw;
    storageBlocked = false;
    return {...initial(), ...data};
  } catch {
    storageBlocked = true;
    return initial();
  }
}

function writeMealStorage(next) {
  if (storageBlocked) throw Error('読み込みに失敗したため、保存を停止しています。');
  if (localStorage.getItem(KEY) !== lastSavedMealState) throw Error('別の画面で記録が更新されました。内容を確認して再度保存してください。');
  const raw = JSON.stringify(next);
  if (raw.length * 2 > storageBudget && raw.length > (lastSavedMealState?.length ?? 0)) {
    throw Error('保存容量の上限に達しました。入力を確認し、先にバックアップを保存してください。');
  }
  try { localStorage.setItem(KEY, raw); }
  catch { throw Error('端末に保存できませんでした。空き容量やブラウザーの設定を確認してください。'); }
  lastSavedMealState = raw;
}

function showStorageWarning(message) {
  $('storageWarning').textContent = message;
  $('storageWarning').hidden = !message;
}
function applyStorageLock() {
  if (!storageBlocked) return;
  showStorageWarning('保存データを読み込めません。元データを保持し、編集を停止しています。破損した原本はバックアップから取得できます。');
  document.querySelectorAll('main section input, main section select, main section textarea, main section button').forEach(control => {
    control.disabled = control.id !== 'export';
  });
}

function bentoKeys() {
  return [...document.querySelectorAll('[data-bento-cost]')].map(el => bentoPrefix + el.dataset.bentoCost);
}
function bindBentoCosts() {
  document.querySelectorAll('[data-bento-cost]').forEach(el => {
    const key = bentoPrefix + el.dataset.bentoCost;
    try { el.value = localStorage.getItem(key) ?? ''; } catch { el.disabled = true; }
    el.oninput = () => {
      if (storageBlocked || !el.validity.valid) return;
      try { localStorage.setItem(key, el.value); renderBentoBudget(); }
      catch { showStorageWarning('弁当費用を保存できませんでした。入力は画面に残しています。'); }
    };
  });
}

function sameBackupValue(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  return Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(key => Object.hasOwn(b, key) && sameBackupValue(a[key], b[key]));
}

function mergeMealBackup(current, incoming) {
  const next = {...current};
  let added = 0, conflicts = 0;
  for (const key of mealCollections) {
    next[key] = [...current[key]];
    const byId = new Map(next[key].filter(row => row.id != null).map(row => [String(row.id), row]));
    for (const row of incoming[key]) {
      const match = row.id == null ? next[key].find(existing => sameBackupValue(existing, row)) : byId.get(String(row.id));
      if (!match) {
        next[key].push(row);
        if (row.id != null) byId.set(String(row.id), row);
        added++;
      } else if (!sameBackupValue(match, row)) conflicts++;
    }
  }
  for (const key of Object.keys(incoming)) {
    if (mealCollections.includes(key) || key === 'schemaVersion' || key === 'bentoCostBackup') continue;
    // Defaults are not saved settings. A fresh browser may restore the original preferences.
    const persisted = lastSavedMealState === null ? {} : JSON.parse(lastSavedMealState);
    if (!Object.hasOwn(persisted, key)) Object.defineProperty(next, key, {value:incoming[key], enumerable:true, writable:true, configurable:true});
    else if (!sameBackupValue(next[key], incoming[key])) conflicts++;
  }
  return {next, added, conflicts};
}

function bindMealBackup() {
  $('export').onclick = () => {
    let raw;
    try {
      const extras = Object.fromEntries(bentoKeys().map(key => [key, localStorage.getItem(key)]).filter(([, value]) => value !== null));
      raw = storageBlocked ? localStorage.getItem(KEY) : JSON.stringify({...db, bentoCostBackup:extras}, null, 2);
    } catch { return showStorageWarning('バックアップを読み出せませんでした。'); }
    if (raw === null) return;
    const url = URL.createObjectURL(new Blob([raw], {type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'life-suite-backup-' + today() + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  $('import').onchange = async event => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    const inserted = [];
    try {
      if (storageBlocked) throw Error('現在の保存データを読み込めません。');
      if (file.size > 12 * 1024 * 1024) throw Error('バックアップの容量が大きすぎます。');
      const incoming = JSON.parse(await file.text());
      validateMealState(incoming, true);
      for (const row of incoming.meals) {
        if (row.mealPhoto) await validateLegacyMealPhoto(row.mealPhoto);
      }
      const extras = bentoKeys().filter(key => typeof incoming.bentoCostBackup?.[key] === 'string');
      const merge = mergeMealBackup(db, incoming);
      const pending = extras.filter(key => localStorage.getItem(key) === null);
      const conflicts = merge.conflicts + extras.filter(key => localStorage.getItem(key) !== null &&
        localStorage.getItem(key) !== incoming.bentoCostBackup[key]).length;
      if (!confirm('不足データ ' + merge.added + '件、弁当費用設定 ' + pending.length + '件を追加します。競合 ' + conflicts + '件は現在の値を保持します。復元しますか？')) return;
      for (const key of pending) {
        localStorage.setItem(key, incoming.bentoCostBackup[key]);
        inserted.push(key);
      }
      writeMealStorage(merge.next);
      db = merge.next;
    } catch (error) {
      for (const key of inserted) localStorage.removeItem(key);
      alert('復元できませんでした。' + error.message);
      return;
    } finally { input.value = ''; }
    $('budget').value = db.budget;
    $('monthlyFoodBudget').value = db.monthlyFoodBudget ?? 20000;
    bindBentoCosts();
    renderBentoBudget();
    render();
    alert('不足データの復元が完了しました。');
  };
}
