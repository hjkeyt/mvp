/* ================= Константы и состояние ================= */
const STORAGE_KEY = 'flowBudgetExpensesV1';
const BUDGET_KEY = 'flowBudgetLimitV1';

const CATEGORIES = {
  food:          { name:'Еда',         color:'#ea580c', bg:'#ffedd5', icon:'fa-utensils' },
  entertainment: { name:'Развлечения', color:'#db2777', bg:'#fce7f3', icon:'fa-clapperboard' },
  hobby:         { name:'Хобби',       color:'#7c3aed', bg:'#ede9fe', icon:'fa-palette' },
  transport:     { name:'Транспорт',   color:'#0891b2', bg:'#cffafe', icon:'fa-car' },
  health:        { name:'Здоровье',    color:'#059669', bg:'#d1fae5', icon:'fa-heart-pulse' },
  shopping:      { name:'Покупки',     color:'#d97706', bg:'#fef3c7', icon:'fa-bag-shopping' },
  home:          { name:'Дом и ЖКУ',   color:'#4f46e5', bg:'#e0e7ff', icon:'fa-house' },
  education:     { name:'Образование', color:'#0284c7', bg:'#e0f2fe', icon:'fa-book-open' },
  gifts:         { name:'Подарки',     color:'#0f766e', bg:'#ccfbf1', icon:'fa-gift' },
  other:         { name:'Другое',      color:'#475569', bg:'#e2e8f0', icon:'fa-layer-group' }
};

const PAYMENTS = [
  { id:'card', name:'Карта',     icon:'fa-credit-card' },
  { id:'cash', name:'Наличные',  icon:'fa-money-bill-wave' },
  { id:'sbp',  name:'СБП',       icon:'fa-bolt' }
];

const MONTHS_NOM = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const MONTHS_GEN = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];

/* ================= Утилиты ================= */
const pad2 = n => String(n).padStart(2,'0');
function toInputDate(d){
  const dt = (d instanceof Date) ? d : new Date(d);
  return `${dt.getFullYear()}-${pad2(dt.getMonth()+1)}-${pad2(dt.getDate())}`;
}
function parseLocalDate(str){
  if(!str) return new Date();
  const p = String(str).split('-').map(Number);
  if(p.length===3 && p.every(Boolean)) return new Date(p[0], p[1]-1, p[2]);
  return new Date(str);
}
function fmt(n){
  return new Intl.NumberFormat('ru-RU').format(Math.round(Number(n)||0)) + ' ₽';
}
function esc(s){
  return String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,9); }
function plural(n, forms){
  const n10 = n % 10, n100 = n % 100;
  if(n10===1 && n100!==11) return forms[0];
  if(n10>=2 && n10<=4 && (n100<10 || n100>=20)) return forms[1];
  return forms[2];
}
function formatDateLong(dateStr){
  const d = parseLocalDate(dateStr);
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`;
}
function parseAmountFromInput(el){
  const digits = (el.value || '').replace(/\D/g,'');
  return digits ? parseInt(digits,10) : 0;
}
function formatAmountValue(v){
  return v ? Number(v).toLocaleString('ru-RU') : '';
}
function capitalize(s){ return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

/* ================= Данные ================= */
function generateSampleExpenses(){
  const today = new Date();
  const ago = (days, hour=12) => {
    const d = new Date(today);
    d.setDate(d.getDate()-days);
    d.setHours(hour, Math.floor(Math.random()*40)+10, 0, 0);
    return d;
  };
  const raw = [
    ['Продукты в «Пятёрочке»','Молоко, хлеб, сыр, овощи и фрукты на неделю',1840,'food',0,'card'],
    ['Обед с коллегой','Кафе у офиса: суп, второе и чай',720,'food',0,'card'],
    ['Такси до дома','После работы, поездка по городу',650,'transport',1,'card'],
    ['Билеты в кино','Фильм с друзьями в субботу вечером',1200,'entertainment',2,'card'],
    ['Краски, кисти и холст','Для нового акварельного проекта',890,'hobby',3,'sbp'],
    ['Оплата интернета и ЖКУ','Коммунальные услуги за текущий месяц',3420,'home',4,'card'],
    ['Аптека','Витамины и лекарства по рецепту',1130,'health',5,'card'],
    ['Книга по дизайну','Прочитал половину за выходные',990,'education',6,'card'],
    ['Кофе с собой','Капучино перед работой',320,'food',6,'sbp'],
    ['Новая футболка','Белая, размер M — распродажа',1790,'shopping',8,'card'],
    ['Метро и автобус','Проездной на неделю',850,'transport',9,'card'],
    ['Подписка на музыку','Ежемесячная подписка для всей семьи',299,'entertainment',11,'card'],
    ['Подарок маме','Цветы и торт на день рождения',2450,'gifts',13,'cash'],
    ['Продукты на ужин','Паста, курица, помидоры и зелень',1260,'food',14,'cash'],
    ['Маркеры для скетчей','Хобби: набор из 24 цветов',1460,'hobby',16,'sbp'],
    ['Продукты в «Магните»','Крупы, масло и бытовая химия',978,'food',19,'card'],
    ['Ужин с друзьями','Пицца и напитки — разделили счёт',1640,'entertainment',22,'card']
  ];
  return raw.map((r,i) => {
    const d = ago(r[4], 10 + (i % 8));
    return { id: uid()+i, title:r[0], comment:r[1], amount:r[2], category:r[3], date: toInputDate(d), payment:r[5], createdAt: d.getTime() };
  });
}

let expenses = [];
let budget = 50000;
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  expenses = (saved !== null) ? (JSON.parse(saved) || []) : generateSampleExpenses();
  const b = localStorage.getItem(BUDGET_KEY);
  if(b){ const bv = parseFloat(b); if(!isNaN(bv) && bv>0) budget = bv; }
} catch(e){
  expenses = generateSampleExpenses();
}
function persist(){
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    localStorage.setItem(BUDGET_KEY, String(budget));
  } catch(e){}
}

const now = new Date();
let currentView = new Date(now.getFullYear(), now.getMonth(), 1);
let formCategory = 'food';
let formPayment = 'card';
let editCategory = 'food';
let editPayment = 'card';
let editingId = null;
let filterCategory = 'all';
let searchQuery = '';
let lastAddedId = null;
let highlightTimer = null;
let confirmCallback = null;
let donutChart = null, barChart = null, heroAnimId = null;

if(window.Chart){
  Chart.defaults.font.family = 'Manrope, sans-serif';
  Chart.defaults.color = '#94a3b8';
}

/* ================= DOM ================= */
const $ = id => document.getElementById(id);
const expAmount=$('expAmount'), expTitle=$('expTitle'), expComment=$('expComment'), expDate=$('expDate');
const eAmount=$('eAmount'), eTitle=$('eTitle'), eComment=$('eComment'), eDate=$('eDate');
const expenseList=$('expenseList'), searchInput=$('searchInput'), sortSelect=$('sortSelect');

/* ================= Расчёты ================= */
function getMonthExpenses(dateObj){
  const ref = dateObj || currentView;
  const prefix = `${ref.getFullYear()}-${pad2(ref.getMonth()+1)}`;
  return expenses.filter(e => String(e.date||'').startsWith(prefix));
}
function sumOf(list){ return list.reduce((s,e)=>s+(Number(e.amount)||0),0); }
function daysInMonth(dateObj){ return new Date(dateObj.getFullYear(), dateObj.getMonth()+1, 0).getDate(); }
function elapsedDays(dateObj){
  const t = new Date();
  if(dateObj.getFullYear()===t.getFullYear() && dateObj.getMonth()===t.getMonth()) return t.getDate();
  if(dateObj < new Date(t.getFullYear(), t.getMonth(), 1)) return daysInMonth(dateObj);
  return 1;
}
function categoryTotals(list){
  const map = {};
  list.forEach(e=>{
    const key = CATEGORIES[e.category] ? e.category : 'other';
    map[key] = (map[key]||0) + (Number(e.amount)||0);
  });
  return Object.entries(map).sort((a,b)=>b[1]-a[1]);
}

/* ================= Пикеры категорий и оплаты ================= */
function renderCategoryPicker(el, selected){
  if(!el) return;
  el.innerHTML = Object.entries(CATEGORIES).map(([key,c]) => `
    <button type="button" data-cat="${key}" class="cat-btn ${key==='other'?'cat-btn-wide':''} ${key===selected?'selected':''}" style="--c:${c.color};--bg:${c.bg};">
      <span class="cat-icon"><i class="fa-solid ${c.icon}"></i></span>
      <span>${c.name}</span>
    </button>`).join('');
}
function renderPaymentPicker(el, selected){
  if(!el) return;
  el.innerHTML = PAYMENTS.map(p => `
    <button type="button" data-pay="${p.id}" class="pay-btn ${p.id===selected?'selected':''}">
      <i class="fa-solid ${p.icon}"></i><span>${p.name}</span>
    </button>`).join('');
}
function updateCategoryLabels(){
  const sc = CATEGORIES[formCategory] || CATEGORIES.other;
  const sl = $('selectedCatLabel');
  if(sl){ sl.textContent = sc.name; sl.style.color = sc.color; }
  const ec = CATEGORIES[editCategory] || CATEGORIES.other;
  const el2 = $('editSelectedCatLabel');
  if(el2){ el2.textContent = ec.name; el2.style.color = ec.color; }
}

/* ================= Статистика ================= */
function animateHeroTotal(to){
  const el = $('heroTotal');
  if(!el) return;
  if(heroAnimId) cancelAnimationFrame(heroAnimId);
  const from = parseFloat(el.dataset.val || '0') || 0;
  const start = performance.now(), dur = 650;
  function step(t){
    const p = Math.min(1, (t-start)/dur);
    const eased = 1 - Math.pow(1-p, 3);
    const val = from + (to-from)*eased;
    el.textContent = fmt(val);
    if(p<1){ heroAnimId = requestAnimationFrame(step); }
    else { el.dataset.val = String(to); el.textContent = fmt(to); }
  }
  heroAnimId = requestAnimationFrame(step);
}

function renderStats(){
  const monthExp = getMonthExpenses(currentView);
  const total = sumOf(monthExp);
  const count = monthExp.length;
  const y = currentView.getFullYear(), m = currentView.getMonth();
  const avg = total / Math.max(1, elapsedDays(currentView));
  const uniqueCats = new Set(monthExp.map(e=>e.category)).size;

  const todayStr = toInputDate(new Date());
  const todayTotal = sumOf(expenses.filter(e=>e.date===todayStr));
  const todayObj = parseLocalDate(todayStr);

  const largest = monthExp.length ? monthExp.reduce((a,b)=> (Number(b.amount)||0) > (Number(a.amount)||0) ? b : a) : null;

  const monthLabel = `${MONTHS_NOM[m]} ${y}`;
  $('heroMonthLabel').textContent = monthLabel;
  animateHeroTotal(total);
  $('heroSub').textContent = total>0
    ? `${count} ${plural(count,['покупка','покупки','покупок'])} · в среднем ${fmt(avg)} в день`
    : 'Добавьте первую запись — и здесь появятся итоги месяца';

  $('budgetAmountLabel').textContent = fmt(budget);
  const percent = budget>0 ? (total/budget*100) : 0;
  const remaining = budget - total;
  const bar = $('budgetProgressBar');
  bar.style.width = Math.min(100, percent) + '%';
  bar.style.background = percent>100
    ? 'linear-gradient(90deg,#fb7185,#f43f5e)'
    : (percent>=85 ? 'linear-gradient(90deg,#fbbf24,#f97316)' : 'linear-gradient(90deg,#6ee7b7,#67e8f9)');
  $('budgetRemainingText').textContent = remaining>=0 ? `Осталось ${fmt(remaining)}` : `Превышение на ${fmt(-remaining)}`;
  $('budgetPercentText').textContent = `${percent.toFixed(percent>=100?0:1).replace('.',',')}% из бюджета`;

  $('statToday').textContent = fmt(todayTotal);
  $('statTodayDate').textContent = capitalize(todayObj.toLocaleDateString('ru-RU',{weekday:'long', day:'numeric', month:'long'}));
  $('statAvg').textContent = fmt(avg);
  $('statCount').textContent = count;
  $('statCountSub').textContent = count>0 ? `${uniqueCats} ${plural(uniqueCats,['категория','категории','категорий'])} · ${MONTHS_GEN[m]}` : 'записей пока нет';
  if(largest){
    $('statLargestAmount').textContent = fmt(largest.amount);
    $('statLargestTitle').textContent = largest.title;
    const lc = CATEGORIES[largest.category] || CATEGORIES.other;
    $('statLargestMeta').textContent = `${lc.name} · ${formatDateLong(largest.date)}`;
  } else {
    $('statLargestAmount').textContent = '—';
    $('statLargestTitle').textContent = 'покупка не найдена';
    $('statLargestMeta').textContent = 'за этот месяц';
  }

  $('historyMonthLabel').textContent = `${monthLabel} · ${count} ${plural(count,['запись','записи','записей'])}`;
  $('historyTotal').textContent = fmt(total);
  $('historyCount').textContent = `${count} ${plural(count,['запись','записи','записей'])}`;
  $('donutSubtitle').textContent = `Структура за ${MONTHS_GEN[m]} ${y}`;
  $('barSubtitle').textContent = `День за днём · ${MONTHS_GEN[m]} ${y}`;
  $('donutCenterSub').textContent = `${count} ${plural(count,['покупка','покупки','покупок'])}`;
  const dc = $('donutCenterTotal');
  dc.textContent = fmt(total);
  dc.style.fontSize = fmt(total).length > 11 ? '16px' : '';

  const nextBtn = $('btnNextMonth');
  const curMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const isCurrent = currentView >= curMonthStart;
  nextBtn.disabled = isCurrent;
  nextBtn.classList.toggle('opacity-30', isCurrent);
  nextBtn.classList.toggle('pointer-events-none', isCurrent);
}

/* ================= Список категорий под диаграммой ================= */
function renderCategoryList(){
  const monthExp = getMonthExpenses(currentView);
  const total = sumOf(monthExp);
  const entries = categoryTotals(monthExp);
  const container = $('categoryList');
  const note = $('topCategoryNote');
  if(!entries.length){
    container.innerHTML = `<div class="py-7 text-center text-sm font-bold text-slate-400">Нет расходов за этот месяц</div>`;
    note.innerHTML = '';
    return;
  }
  const maxSum = entries[0][1] || 1;
  container.innerHTML = entries.map(([key,sum])=>{
    const c = CATEGORIES[key] || CATEGORIES.other;
    const share = total>0 ? (sum/total*100) : 0;
    const width = Math.max(4, sum/maxSum*100);
    return `
    <button type="button" data-cat-filter="${key}" class="cat-row ${filterCategory===key?'active':''}" title="Показать только эту категорию">
      <span class="w-9 h-9 shrink-0 rounded-xl grid place-items-center text-[14px]" style="background:${c.bg};color:${c.color}"><i class="fa-solid ${c.icon}"></i></span>
      <span class="flex-1 min-w-0">
        <span class="flex items-center justify-between gap-3">
          <span class="font-extrabold text-[13px] text-slate-800 truncate">${c.name}</span>
          <span class="font-extrabold text-[13px] text-slate-900 whitespace-nowrap" style="font-variant-numeric:tabular-nums;">${fmt(sum)}</span>
        </span>
        <span class="block h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
          <span class="block h-full rounded-full transition-all duration-500" style="width:${width}%;background:${c.color};"></span>
        </span>
      </span>
      <span class="w-10 shrink-0 text-right text-xs font-extrabold text-slate-400">${share.toFixed(0)}%</span>
    </button>`;
  }).join('');

  const [topKey, topSum] = entries[0];
  const tc = CATEGORIES[topKey] || CATEGORIES.other;
  const topShare = total>0 ? Math.round(topSum/total*100) : 0;
  note.innerHTML = `
    <div class="flex gap-3 rounded-2xl bg-indigo-50 border border-indigo-100 p-3.5">
      <span class="w-8 h-8 shrink-0 rounded-xl bg-white text-indigo-600 grid place-items-center shadow-sm text-sm"><i class="fa-solid fa-lightbulb"></i></span>
      <p class="text-xs leading-relaxed font-semibold text-indigo-950/80"><b class="font-extrabold">Самая большая категория:</b> ${tc.name} — ${topShare}% всех расходов за месяц.</p>
    </div>`;
}

/* ================= Графики ================= */
function renderCharts(){
  renderCategoryList();

  const monthExp = getMonthExpenses(currentView);
  const total = sumOf(monthExp);
  const y = currentView.getFullYear(), m = currentView.getMonth();

  // Инсайты по дням
  const perDay = {};
  monthExp.forEach(e=>{ perDay[e.date] = (perDay[e.date]||0) + (Number(e.amount)||0); });
  const dayEntries = Object.entries(perDay).sort((a,b)=>b[1]-a[1]);
  const maxEntry = dayEntries[0] || null;
  $('insightDays').textContent = dayEntries.length;
  $('insightAvg').textContent = fmt(total / Math.max(1, elapsedDays(currentView)));
  if(maxEntry){
    $('insightMaxDay').textContent = fmt(maxEntry[1]);
    const md = parseLocalDate(maxEntry[0]);
    $('insightMaxDayDate').textContent = `${md.getDate()} ${MONTHS_GEN[md.getMonth()]}`;
  } else {
    $('insightMaxDay').textContent = fmt(0);
    $('insightMaxDayDate').textContent = 'нет данных';
  }

  if(!window.Chart) return;
  if(donutChart) donutChart.destroy();
  if(barChart) barChart.destroy();

  const entries = categoryTotals(monthExp);
  const tooltipStyle = {
    backgroundColor:'#0f172a', titleColor:'#fff', bodyColor:'#e2e8f0',
    padding:12, cornerRadius:12, titleFont:{weight:'800', size:13}, bodyFont:{weight:'700', size:13}, displayColors:false
  };

  const donutLabels = entries.length ? entries.map(([k])=>(CATEGORIES[k]||CATEGORIES.other).name) : ['Нет данных'];
  const donutData = entries.length ? entries.map(([,s])=>s) : [1];
  const donutColors = entries.length ? entries.map(([k])=>(CATEGORIES[k]||CATEGORIES.other).color) : ['#e2e8f0'];

  donutChart = new Chart($('donutChart'), {
    type:'doughnut',
    data:{ labels:donutLabels, datasets:[{ data:donutData, backgroundColor:donutColors, borderColor:'#fff', borderWidth:3, hoverOffset:8, borderRadius:4 }] },
    options:{
      responsive:true, maintainAspectRatio:false, cutout:'72%',
      animation:{duration:750, easing:'easeOutQuart'},
      plugins:{
        legend:{display:false},
        tooltip:{...tooltipStyle, callbacks:{ label:(ctx)=> ctx.label==='Нет данных' ? ' Нет расходов' : ' ' + fmt(ctx.parsed) }}
      }
    }
  });

  const dim = daysInMonth(currentView);
  const barLabels = [], barData = [], barColors = [];
  const todayStr = toInputDate(new Date());
  const crimsonToday = '#f97316', normal = 'rgba(99,102,241,0.82)';
  for(let d=1; d<=dim; d++){
    const ds = `${y}-${pad2(m+1)}-${pad2(d)}`;
    barLabels.push(String(d));
    barData.push(perDay[ds] || 0);
    barColors.push(ds===todayStr ? crimsonToday : normal);
  }

  barChart = new Chart($('barChart'), {
    type:'bar',
    data:{ labels:barLabels, datasets:[{ data:barData, backgroundColor:barColors, hoverBackgroundColor:barColors, borderRadius:6, maxBarThickness:20 }] },
    options:{
      responsive:true, maintainAspectRatio:false,
      animation:{duration:750, easing:'easeOutQuart'},
      interaction:{mode:'index', intersect:false},
      plugins:{
        legend:{display:false},
        tooltip:{...tooltipStyle, callbacks:{
          title:(items)=> items.length ? `${items[0].label} ${MONTHS_GEN[m]} ${y}` : '',
          label:(ctx)=> ' ' + fmt(ctx.parsed.y)
        }}
      },
      scales:{
        x:{ grid:{display:false}, border:{display:false}, ticks:{font:{size:11, weight:'700'}, color:'#94a3b8', maxTicksLimit:8, autoSkip:true, padding:4} },
        y:{ beginAtZero:true, grid:{color:'rgba(148,163,184,0.14)'}, border:{display:false},
            ticks:{ font:{size:11, weight:'700'}, color:'#94a3b8', maxTicksLimit:5, padding:6,
                    callback:(v)=> v===0 ? '0' : (v>=1000 ? `${Math.round(v/1000)} тыс.` : String(v)) } }
      }
    }
  });
}

/* ================= Фильтры-категории ================= */
function renderFilterPills(){
  const monthExp = getMonthExpenses(currentView);
  const counts = {};
  monthExp.forEach(e=>{ const k = CATEGORIES[e.category] ? e.category : 'other'; counts[k]=(counts[k]||0)+1; });

  const allBtn = `
    <button type="button" data-filter="all" class="filter-pill ${filterCategory==='all'?'active':''}">
      <span class="pill-dot" style="background:#6366f1;"></span>Все<span class="pill-count">${monthExp.length}</span>
    </button>`;
  const catBtns = Object.entries(CATEGORIES).map(([key,c])=>`
    <button type="button" data-filter="${key}" class="filter-pill ${filterCategory===key?'active':''}">
      <span class="pill-dot" style="background:${c.color};"></span>${c.name}<span class="pill-count">${counts[key]||0}</span>
    </button>`).join('');
  $('filterPills').innerHTML = allBtn + catBtns;
}

/* ================= Список расходов ================= */
function getFilteredExpenses(monthExp){
  let list = [...monthExp];
  if(filterCategory!=='all') list = list.filter(e=>e.category===filterCategory);
  if(searchQuery){
    const q = searchQuery.toLowerCase();
    list = list.filter(e=>{
      const catName = (CATEGORIES[e.category]||CATEGORIES.other).name;
      const payName = (PAYMENTS.find(p=>p.id===e.payment)||{}).name || '';
      return `${e.title} ${e.comment||''} ${catName} ${payName}`.toLowerCase().includes(q);
    });
  }
  const sort = sortSelect.value;
  const byDateDesc = (a,b)=> String(b.date).localeCompare(String(a.date)) || ((b.createdAt||0)-(a.createdAt||0));
  if(sort==='new') list.sort(byDateDesc);
  else if(sort==='old') list.sort((a,b)=> String(a.date).localeCompare(String(b.date)) || ((a.createdAt||0)-(b.createdAt||0)));
  else if(sort==='sum-desc') list.sort((a,b)=> (b.amount||0)-(a.amount||0) || byDateDesc(a,b));
  else if(sort==='sum-asc') list.sort((a,b)=> (a.amount||0)-(b.amount||0) || byDateDesc(a,b));
  return list;
}

function expenseItemHtml(e){
  const c = CATEGORIES[e.category] || CATEGORIES.other;
  const p = PAYMENTS.find(x=>x.id===e.payment) || PAYMENTS[0];
  const isNew = e.id === lastAddedId;
  return `
  <article data-id="${e.id}" class="expense-item group flex items-center gap-3 sm:gap-4 rounded-2xl border border-transparent p-3 sm:p-4 transition hover:border-slate-100 hover:bg-slate-50 ${isNew?'new-item':''}">
    <div class="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-2xl grid place-items-center text-[17px]" style="background:${c.bg};color:${c.color}">
      <i class="fa-solid ${c.icon}"></i>
    </div>
    <div class="flex-1 min-w-0">
      <h4 class="truncate font-extrabold text-slate-900 text-[15px] leading-tight">${esc(e.title)}</h4>
      ${e.comment ? `<p class="mt-1 line-clamp-2 text-[13px] leading-snug font-medium text-slate-500">${esc(e.comment)}</p>` : ''}
      <div class="mt-2 flex flex-wrap items-center gap-1.5">
        <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold" style="background:${c.bg};color:${c.color}">
          <span class="w-1.5 h-1.5 rounded-full" style="background:${c.color};"></span>${c.name}
        </span>
        <span class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">
          <i class="fa-solid ${p.icon} text-[10px]"></i>${p.name}
        </span>
      </div>
    </div>
    <div class="shrink-0 text-right">
      <p class="text-base sm:text-lg font-extrabold tracking-tight text-slate-950 whitespace-nowrap" style="font-variant-numeric:tabular-nums;">− ${fmt(e.amount)}</p>
      <div class="mt-1.5 flex justify-end gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition">
        <button type="button" data-action="edit" title="Редактировать" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 grid place-items-center hover:bg-indigo-600 hover:text-white transition"><i class="fa-solid fa-pen text-[11px]"></i></button>
        <button type="button" data-action="delete" title="Удалить" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 grid place-items-center hover:bg-rose-600 hover:text-white transition"><i class="fa-solid fa-trash text-[11px]"></i></button>
      </div>
    </div>
  </article>`;
}

function groupLabel(dateStr){
  const d = parseLocalDate(dateStr);
  const todayStr = toInputDate(new Date());
  const yest = new Date(); yest.setDate(yest.getDate()-1);
  const yestStr = toInputDate(yest);
  let label;
  if(dateStr===todayStr) label = 'Сегодня';
  else if(dateStr===yestStr) label = 'Вчера';
  else label = `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
  if(dateStr!==todayStr && d.getFullYear()!==new Date().getFullYear()) label += ` ${d.getFullYear()}`;
  const weekday = capitalize(d.toLocaleDateString('ru-RU',{weekday:'long'}));
  return { label, weekday };
}

function renderList(){
  const monthExp = getMonthExpenses(currentView);
  const list = getFilteredExpenses(monthExp);
  const info = $('filteredInfo');
  const isFiltered = filterCategory!=='all' || !!searchQuery;

  if(isFiltered){
    const parts = [`Показано ${list.length} ${plural(list.length,['запись','записи','записей'])} на сумму ${fmt(sumOf(list))}`];
    if(filterCategory!=='all') parts.push((CATEGORIES[filterCategory]||CATEGORIES.other).name);
    if(searchQuery) parts.push(`по запросу «${searchQuery}»`);
    $('filteredInfoText').textContent = parts.join(' · ');
    info.classList.remove('hidden'); info.classList.add('flex');
  } else {
    info.classList.add('hidden'); info.classList.remove('flex');
  }

  if(!list.length){
    const filteredEmpty = isFiltered;
    expenseList.innerHTML = `
      <div class="py-12 px-4 text-center">
        <div class="w-16 h-16 mx-auto rounded-[22px] bg-slate-50 border border-slate-100 text-slate-300 grid place-items-center text-2xl">
          <i class="fa-solid fa-receipt"></i>
        </div>
        <h3 class="mt-4 font-extrabold text-lg text-slate-800">${filteredEmpty ? 'Ничего не найдено' : 'За этот месяц пока нет расходов'}</h3>
        <p class="mt-1.5 text-sm font-semibold text-slate-400 max-w-sm mx-auto leading-relaxed">${filteredEmpty ? 'Попробуйте изменить запрос или выбрать другую категорию.' : 'Добавьте первую покупку вместе с комментарием — она сразу появится здесь и в общей сумме.'}</p>
        <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
          ${filteredEmpty
            ? `<button type="button" data-action="reset" class="inline-flex items-center gap-2 rounded-full bg-slate-950 text-white px-5 py-3 text-sm font-extrabold hover:bg-slate-800 transition"><i class="fa-solid fa-rotate-left text-xs"></i>Сбросить фильтры</button>`
            : `<button type="button" data-action="add-first" class="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-3 text-sm font-extrabold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 transition"><i class="fa-solid fa-plus text-xs"></i>Добавить первую запись</button>`}
          ${expenses.length===0 ? `<button type="button" data-action="sample" class="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-700 px-5 py-3 text-sm font-extrabold hover:bg-indigo-100 transition"><i class="fa-solid fa-wand-magic-sparkles text-xs"></i>Загрузить примеры</button>` : ''}
        </div>
      </div>`;
    return;
  }

  const sort = sortSelect.value;
  if(sort==='sum-desc' || sort==='sum-asc'){
    expenseList.innerHTML = `<div class="space-y-1 mt-2">${list.map(expenseItemHtml).join('')}</div>`;
    return;
  }

  const groups = new Map();
  list.forEach(e=>{
    if(!groups.has(e.date)) groups.set(e.date, []);
    groups.get(e.date).push(e);
  });

  expenseList.innerHTML = Array.from(groups.entries()).map(([dateStr, items])=>{
    const g = groupLabel(dateStr);
    const subtotal = sumOf(items);
    return `
    <div class="mt-6 first:mt-2">
      <div class="flex items-end justify-between gap-3 px-1 mb-1.5">
        <div class="flex items-baseline gap-2 min-w-0">
          <h3 class="font-extrabold text-slate-900 truncate">${g.label}</h3>
          <span class="hidden sm:inline text-xs font-bold text-slate-400">${g.weekday}</span>
        </div>
        <span class="text-sm font-extrabold text-slate-500 whitespace-nowrap" style="font-variant-numeric:tabular-nums;">− ${fmt(subtotal)}</span>
      </div>
      <div class="space-y-0.5">${items.map(expenseItemHtml).join('')}</div>
    </div>`;
  }).join('');
}

function renderAll(){
  renderStats();
  renderCharts();
  renderFilterPills();
  renderList();
}

/* ================= Тосты ================= */
function showToast(message, type='success', action=null){
  const container = $('toastContainer');
  const styles = {
    success:{icon:'fa-check', cls:'bg-emerald-500'},
    error:{icon:'fa-exclamation', cls:'bg-rose-500'},
    info:{icon:'fa-info', cls:'bg-indigo-600'}
  }[type] || {icon:'fa-info', cls:'bg-indigo-600'};

  const toast = document.createElement('div');
  toast.className = 'toast pointer-events-auto flex items-start gap-3 rounded-2xl bg-slate-950 text-white p-4 shadow-2xl shadow-slate-950/30';
  toast.innerHTML = `
    <span class="w-8 h-8 shrink-0 rounded-full ${styles.cls} grid place-items-center text-xs"><i class="fa-solid ${styles.icon}"></i></span>
    <p class="flex-1 text-sm font-bold leading-snug pt-1">${esc(message)}</p>
    ${action ? `<button type="button" class="toast-action shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-xs font-extrabold hover:bg-white/25 transition">${esc(action.label)}</button>` : ''}
    <button type="button" class="toast-close shrink-0 text-white/60 hover:text-white transition pt-1 px-1"><i class="fa-solid fa-xmark"></i></button>`;
  container.appendChild(toast);

  let removed = false;
  const remove = ()=>{ if(removed) return; removed=true; toast.classList.add('hide'); setTimeout(()=>toast.remove(),260); };
  const timer = setTimeout(remove, action ? 6500 : 4200);
  toast.querySelector('.toast-close').addEventListener('click', ()=>{ clearTimeout(timer); remove(); });
  if(action){
    toast.querySelector('.toast-action').addEventListener('click', ()=>{ clearTimeout(timer); remove(); action.onClick(); });
  }
}

/* ================= Модальные окна ================= */
function openModal(modal){
  if(!modal) return;
  modal.classList.remove('hidden'); modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
  const panel = modal.querySelector('.modal-panel');
  if(panel){ panel.classList.remove('modal-show'); void panel.offsetWidth; panel.classList.add('modal-show'); }
}
function closeModal(modal){
  if(!modal) return;
  modal.classList.add('hidden'); modal.classList.remove('flex');
  document.body.style.overflow = '';
}
function closeAllModals(){
  document.querySelectorAll('#editModal,#budgetModal,#confirmModal').forEach(closeModal);
}
document.querySelectorAll('[data-close]').forEach(el=>{
  el.addEventListener('click', ()=> closeModal($(el.dataset.close)));
});
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeAllModals(); });

function openConfirm(opts){
  $('confirmTitle').textContent = opts.title;
  $('confirmText').textContent = opts.text;
  $('confirmBtn').textContent = opts.confirmText || 'Удалить';
  confirmCallback = opts.onConfirm;
  openModal($('confirmModal'));
}
$('confirmBtn').addEventListener('click', ()=>{
  const cb = confirmCallback;
  confirmCallback = null;
  closeModal($('confirmModal'));
  if(cb) cb();
});

/* ================= Подсветка новой записи ================= */
function scheduleHighlightClear(){
  if(highlightTimer) clearTimeout(highlightTimer);
  highlightTimer = setTimeout(()=>{ lastAddedId = null; renderList(); }, 3600);
}

/* ================= Добавление ================= */
function markError(el){
  if(!el) return;
  el.classList.add('error');
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  el.focus();
  if(el.select) try{ el.select(); }catch(e){}
}
function updateSubmitLabel(){
  const amt = parseAmountFromInput(expAmount);
  $('submitLabel').textContent = amt>0 ? `Добавить ${fmt(amt)}` : 'Добавить расход';
}

$('expenseForm').addEventListener('submit', e=>{
  e.preventDefault();
  const amount = parseAmountFromInput(expAmount);
  const title = expTitle.value.trim();
  if(amount<=0){ markError(expAmount); showToast('Укажите сумму расхода больше нуля','error'); return; }
  if(!title){ markError(expTitle); showToast('Напишите, на что вы потратили деньги','error'); return; }

  const dateVal = expDate.value || toInputDate(new Date());
  const exp = {
    id: uid(),
    title,
    comment: expComment.value.trim(),
    amount,
    category: CATEGORIES[formCategory] ? formCategory : 'other',
    date: dateVal,
    payment: formPayment,
    createdAt: Date.now()
  };
  expenses.push(exp);
  lastAddedId = exp.id;
  persist();
  renderAll();
  scheduleHighlightClear();

  expAmount.value=''; expTitle.value=''; expComment.value='';
  expDate.value = toInputDate(new Date());
  updateSubmitLabel();
  showToast(`Добавлено: ${title} — ${fmt(amount)}`,'success');

  if(window.innerWidth < 1024){
    setTimeout(()=> $('historySection').scrollIntoView({behavior:'smooth', block:'start'}), 250);
  } else {
    setTimeout(()=> expAmount.focus(), 60);
  }
});

/* ================= Редактирование ================= */
function openEdit(id){
  const exp = expenses.find(x=>x.id===id);
  if(!exp) return;
  editingId = id;
  editCategory = CATEGORIES[exp.category] ? exp.category : 'other';
  editPayment = PAYMENTS.some(p=>p.id===exp.payment) ? exp.payment : 'card';
  eAmount.value = formatAmountValue(exp.amount);
  eTitle.value = exp.title || '';
  eComment.value = exp.comment || '';
  eDate.value = exp.date || toInputDate(new Date());
  [eAmount,eTitle].forEach(el=>el.classList.remove('error'));
  renderCategoryPicker($('editCategoryPicker'), editCategory);
  renderPaymentPicker($('editPaymentPicker'), editPayment);
  updateCategoryLabels();
  openModal($('editModal'));
  setTimeout(()=>{ eTitle.focus(); eTitle.select && eTitle.select(); }, 120);
}
$('editForm').addEventListener('submit', e=>{
  e.preventDefault();
  const amount = parseAmountFromInput(eAmount);
  const title = eTitle.value.trim();
  if(amount<=0){ markError(eAmount); showToast('Укажите сумму больше нуля','error'); return; }
  if(!title){ markError(eTitle); showToast('Название не может быть пустым','error'); return; }
  const idx = expenses.findIndex(x=>x.id===editingId);
  if(idx<0){ closeModal($('editModal')); return; }
  expenses[idx] = {
    ...expenses[idx],
    title,
    comment: eComment.value.trim(),
    amount,
    category: editCategory,
    date: eDate.value || toInputDate(new Date()),
    payment: editPayment
  };
  lastAddedId = editingId;
  persist();
  closeModal($('editModal'));
  renderAll();
  scheduleHighlightClear();
  showToast('Запись обновлена','success');
});

/* ================= Удаление ================= */
function deleteExpense(id){
  const idx = expenses.findIndex(x=>x.id===id);
  if(idx<0) return;
  const [removed] = expenses.splice(idx,1);
  if(lastAddedId===id) lastAddedId = null;
  persist();
  renderAll();
  showToast(`Удалено: ${removed.title} — ${fmt(removed.amount)}`,'info',{
    label:'Вернуть',
    onClick:()=>{
      expenses.push(removed);
      lastAddedId = removed.id;
      persist();
      renderAll();
      scheduleHighlightClear();
      showToast('Запись восстановлена','success');
    }
  });
}

/* ================= Бюджет ================= */
function openBudget(){
  $('budgetInput').value = formatAmountValue(budget);
  $('budgetInput').classList.remove('error');
  openModal($('budgetModal'));
  setTimeout(()=>{ $('budgetInput').focus(); $('budgetInput').select && $('budgetInput').select(); },120);
}
document.querySelectorAll('.btn-budget').forEach(b=>b.addEventListener('click', openBudget));
$('budgetForm').addEventListener('submit', e=>{
  e.preventDefault();
  const val = parseAmountFromInput($('budgetInput'));
  if(val<=0){ markError($('budgetInput')); showToast('Укажите бюджет больше нуля','error'); return; }
  budget = val;
  persist();
  closeModal($('budgetModal'));
  renderStats();
  showToast(`Месячный бюджет установлен: ${fmt(budget)}`,'success');
});

/* ================= Экспорт CSV ================= */
function exportCSV(){
  const list = getMonthExpenses(currentView).slice().sort((a,b)=> String(b.date).localeCompare(String(a.date)));
  if(!list.length){ showToast('Нет расходов за выбранный месяц для экспорта','error'); return; }
  const escCell = v=>{
    const s = String(v ?? '');
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s;
  };
  const head = ['Дата','Название','Комментарий','Категория','Сумма (₽)','Способ оплаты'];
  const rows = list.map(e=>{
    const d = parseLocalDate(e.date);
    const dateStr = `${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.${d.getFullYear()}`;
    const cat = (CATEGORIES[e.category]||CATEGORIES.other).name;
    const pay = (PAYMENTS.find(p=>p.id===e.payment)||PAYMENTS[0]).name;
    return [dateStr, e.title||'', e.comment||'', cat, e.amount||0, pay];
  });
  const csv = '\ufeff' + [head, ...rows].map(r=>r.map(escCell).join(';')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const prefix = `${currentView.getFullYear()}-${pad2(currentView.getMonth()+1)}`;
  a.href = url;
  a.download = `expenses-${prefix}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 800);
  showToast(`Файл сохранён: expenses-${prefix}.csv`,'success');
}
document.querySelectorAll('.btn-export').forEach(b=>b.addEventListener('click', exportCSV));

/* ================= Очистка и примеры ================= */
$('btnClear').addEventListener('click', ()=>{
  if(!expenses.length){ showToast('Список уже пуст','info'); return; }
  openConfirm({
    title:'Очистить все записи?',
    text:'Все расходы будут удалены из приложения. Это действие нельзя отменить.',
    confirmText:'Очистить всё',
    onConfirm:()=>{
      expenses = [];
      lastAddedId = null;
      persist();
      renderAll();
      showToast('Все записи удалены','info');
    }
  });
});
function loadSamples(){
  const samples = generateSampleExpenses();
  expenses.push(...samples);
  persist();
  renderAll();
  showToast(`Загружено примеров: ${samples.length}. Можно удалить их в любой момент.`,'success');
  $('historySection').scrollIntoView({behavior:'smooth', block:'start'});
}
$('btnLoadSamples').addEventListener('click', loadSamples);

/* ================= Навигация по месяцам ================= */
$('btnPrevMonth').addEventListener('click', ()=>{
  currentView.setMonth(currentView.getMonth()-1);
  currentView.setDate(1);
  filterCategory = 'all';
  renderAll();
});
$('btnNextMonth').addEventListener('click', ()=>{
  const cur = new Date(now.getFullYear(), now.getMonth(), 1);
  if(currentView >= cur) return;
  currentView.setMonth(currentView.getMonth()+1);
  currentView.setDate(1);
  filterCategory = 'all';
  renderAll();
});

/* ================= Поиск, сортировка, фильтры ================= */
searchInput.addEventListener('input', ()=>{
  searchQuery = searchInput.value.trim();
  renderList();
});
sortSelect.addEventListener('change', renderList);

function resetFilters(){
  filterCategory = 'all';
  searchQuery = '';
  searchInput.value = '';
  renderFilterPills();
  renderCategoryList();
  renderList();
}
$('btnResetFilters').addEventListener('click', resetFilters);

$('filterPills').addEventListener('click', e=>{
  const btn = e.target.closest('[data-filter]');
  if(!btn) return;
  filterCategory = btn.dataset.filter;
  renderFilterPills();
  renderCategoryList();
  renderList();
});
$('categoryList').addEventListener('click', e=>{
  const btn = e.target.closest('[data-cat-filter]');
  if(!btn) return;
  filterCategory = btn.dataset.catFilter;
  renderFilterPills();
  renderCategoryList();
  renderList();
  $('historySection').scrollIntoView({behavior:'smooth', block:'start'});
});

/* ================= Список: делегирование ================= */
function scrollToForm(){
  $('addFormCard').scrollIntoView({behavior:'smooth', block:'start'});
  setTimeout(()=> expAmount.focus(), 450);
}
expenseList.addEventListener('click', e=>{
  const btn = e.target.closest('[data-action]');
  if(!btn) return;
  const action = btn.dataset.action;
  if(action==='add-first'){ scrollToForm(); return; }
  if(action==='reset'){ resetFilters(); return; }
  if(action==='sample'){ loadSamples(); return; }
  const item = btn.closest('[data-id]');
  if(!item) return;
  if(action==='edit') openEdit(item.dataset.id);
  if(action==='delete') deleteExpense(item.dataset.id);
});

/* ================= Пикеры: события ================= */
$('categoryPicker').addEventListener('click', e=>{
  const btn = e.target.closest('[data-cat]');
  if(!btn) return;
  formCategory = btn.dataset.cat;
  renderCategoryPicker($('categoryPicker'), formCategory);
  updateCategoryLabels();
  expTitle.classList.remove('error');
});
$('editCategoryPicker').addEventListener('click', e=>{
  const btn = e.target.closest('[data-cat]');
  if(!btn) return;
  editCategory = btn.dataset.cat;
  renderCategoryPicker($('editCategoryPicker'), editCategory);
  updateCategoryLabels();
});
$('paymentPicker').addEventListener('click', e=>{
  const btn = e.target.closest('[data-pay]');
  if(!btn) return;
  formPayment = btn.dataset.pay;
  renderPaymentPicker($('paymentPicker'), formPayment);
});
$('editPaymentPicker').addEventListener('click', e=>{
  const btn = e.target.closest('[data-pay]');
  if(!btn) return;
  editPayment = btn.dataset.pay;
  renderPaymentPicker($('editPaymentPicker'), editPayment);
});

/* ================= Форматирование суммы ================= */
document.querySelectorAll('.amount-input').forEach(input=>{
  input.addEventListener('input', ()=>{
    const raw = (input.value||'').replace(/\D/g,'').slice(0,12);
    input.value = raw ? Number(raw).toLocaleString('ru-RU') : '';
    input.classList.remove('error');
    if(input.id==='expAmount') updateSubmitLabel();
  });
  input.addEventListener('focus', ()=>{ try{ input.select(); }catch(e){} });
});
expTitle.addEventListener('input', ()=> expTitle.classList.remove('error'));
eTitle.addEventListener('input', ()=> eTitle.classList.remove('error'));

/* Быстрые суммы */
document.querySelectorAll('.quick-amt').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const amt = parseInt(btn.dataset.amount||'0',10);
    expAmount.value = formatAmountValue(amt);
    expAmount.classList.remove('error');
    updateSubmitLabel();
    expAmount.focus();
  });
});

/* Пресеты */
document.querySelectorAll('.preset-chip').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    expTitle.value = btn.dataset.title || '';
    const amt = parseInt(btn.dataset.amount||'0',10);
    expAmount.value = formatAmountValue(amt);
    if(btn.dataset.comment) expComment.value = btn.dataset.comment;
    if(btn.dataset.category && CATEGORIES[btn.dataset.category]){
      formCategory = btn.dataset.category;
      renderCategoryPicker($('categoryPicker'), formCategory);
      updateCategoryLabels();
    }
    expAmount.classList.remove('error'); expTitle.classList.remove('error');
    updateSubmitLabel();
    expComment.focus();
  });
});

/* FAB */
$('fabAdd').addEventListener('click', scrollToForm);

/* ================= Инициализация ================= */
(function init(){
  const todayLabelEl = $('todayLabel');
  if(todayLabelEl){
    const t = new Date();
    todayLabelEl.textContent = capitalize(t.toLocaleDateString('ru-RU',{weekday:'long', day:'numeric', month:'long', year:'numeric'}));
  }
  $('yearNow').textContent = new Date().getFullYear();
  expDate.value = toInputDate(new Date());
  eDate.value = toInputDate(new Date());

  renderCategoryPicker($('categoryPicker'), formCategory);
  renderCategoryPicker($('editCategoryPicker'), editCategory);
  renderPaymentPicker($('paymentPicker'), formPayment);
  renderPaymentPicker($('editPaymentPicker'), editPayment);
  updateCategoryLabels();
  updateSubmitLabel();
  renderAll();
})();
