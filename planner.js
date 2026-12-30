'use strict';

const $ = id => document.getElementById(id);
const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const money = value => '¥' + value.toLocaleString('zh-CN');
const tag = guest => guest.name || guest.id;
const list = group => group.map(row => tag(row.guest)).join('、');
const fareName = row => row.fare.name + '票';
const day = date => Number(date.slice(5, 7)) + '月' + Number(date.slice(8)) + '日';
const week = date => '周' + '日一二三四五六'[new Date(date + 'T00:00:00Z').getUTCDay()];
const fullDate = date => date.slice(0,4) + '年' + day(date) + ' ' + week(date);
const diff = amount => amount === 0 ? '同价' : (amount > 0 ? '多 ' : '少 ') + money(Math.abs(amount));
const { dates, guests, child, adult, bundle, quote, compare } = ticketOffice(window.GARDEN_DATA);
const sameYear = dates[0].slice(0,4) === dates.at(-1).slice(0,4);
const dateLabel = date => (sameYear ? '' : date.slice(0,4) + '年') + day(date);
const { slots, stops } = visit;
const timeAt = (slot, minutes) => {
  const [hour, min] = slot.start.split(':').map(Number);
  const time = hour * 60 + min + minutes;
  const two = n => String(n).padStart(2, '0');
  return two(Math.floor(time / 60)) + ':' + two(time % 60);
};
const timeRange = slot => slot.start + ' – ' + timeAt(slot, 150);
let current, reference, selected, slot, changedDate, result, delta;
const scenes = slots.map((s, i) => landscape(i === 1));

function portrait(index) {
  const [bg, shirt] = [['#c9dedc','#32617b'],['#f2d8cb','#b95940'],['#f4e3b5','#e6a544']][index%3];
  const hair = [
    'M9 23Q4 4 22 5q15-2 12 18l-6-10-12 4 4-4-8 4-1 6Z',
    'M6 32Q1 6 20 4q18-1 17 27l-9 4 1-7 2-9-11-7-9 7 2 12-4 4Z',
    'M10 22Q5 6 22 7q16 1 12 16l-4-6-1 2-4-4-1 4-8-2v3l-4-4Z'
  ][index%3];
  return `<svg class="portrait" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="${bg}"/>
    <path fill="${shirt}" d="M5 45q0-15 17-15t17 15"/>
    <path d="M15 31q7 13 14 0" fill="#fff5dc"/>
    <path d="M19 27v6q3 5 6 0v-6" fill="#e8aa79"/>
    <ellipse cx="22" cy="20" rx="11.6" ry="12" fill="#ffd4a6"/>
    <path fill="#243a41" d="${hair}"/>
    <path d="M17 21v1m10-1v1" stroke="#112d37" stroke-linecap="round" stroke-width="2"/>
    <path d="M19 26q3 3 6 0" stroke="#a74d34" stroke-linecap="round" stroke-width="1.2" fill="none"/>
    ${index%3===2 ? '<path d="M6 16Q8 4 21 4q10 0 15 10l-3 2-17-1-10 4Z" fill="#bf512f"/><path d="M6 17q9-6 30-3" stroke="#f5b84e" stroke-width="3" fill="none"/>' : ''}
    ${index%3===0 ? '<g fill="none" stroke="#243a41" stroke-width="1.1"><circle cx="17" cy="21" r="4"/><circle cx="27" cy="21" r="4"/><path d="M21 21h2"/></g>' : ''}
  </svg>`;
}

function buildOptions() {
  $('dates').innerHTML = dates.map((date, i) => `
    <label><input type="radio" name="date" value="${i}">
    <b>${dateLabel(date)}</b><span>${week(date)}</span><strong></strong></label>`).join('');
  $('times').innerHTML = slots.map((s, i) => `
    <label><input type="radio" name="slot" value="${i}">${icon(i ? 'sun' : 'sunrise')}
    <b>${s.name}</b><span>${timeRange(s)}</span></label>`).join('');
  $('guests').innerHTML = guests.map((guest, i) => `
    <label class="person">
      <input type="checkbox" value="${i}" aria-label="${esc(tag(guest))}同行">
      ${portrait(i)}<span class="name"><b>${esc(tag(guest))}</b><small>${esc(guest.birthday)}</small></span>
      <span class="age"></span><span class="type"></span><span class="unit"></span><span class="method"></span>
    </label>`).join('');
  $('hint').textContent = '按出游当日周岁计票，满 ' + adult.fromAge + ' 岁起使用' + adult.name + '票。';
}

function paintGuests() {
  $('count').textContent = selected.size + ' 人';
  $('all').textContent = selected.size === guests.length ? '取消全选' : '全选';
  result.rows.forEach((row, i) => {
    const line = $('guests').children[i];
    const change = delta.changed.find(c => c.old.guest.id === row.guest.id);
    line.querySelector('input').checked = row.active;
    line.querySelector('.age').textContent = row.age + ' 岁';
    const type = line.querySelector('.type');
    type.classList.toggle('accent', Boolean(row.active && (row.fare === child || change?.crossed)));
    const prefix = changedDate && change?.crossed && row.active ? (current > reference ? '改用' : '恢复') : '';
    type.textContent = prefix + fareName(row);
    line.querySelector('.unit').textContent = '单价 ' + money(row.fare.yuan);
    const method = line.querySelector('.method');
    method.textContent = !row.active ? '未同行' : !row.pair ? '单买' : result.count === 1 ? '套票内' : '套票 ' + row.pair;
    method.classList.toggle('paired', Boolean(row.pair));
  });
}

function reason() {
  const active = delta.changed.filter(c => c.next.active);
  const crossing = active.filter(c => c.crossed);
  if (!crossing.length) {
    if (active.length) return list(active.map(c => c.next)) + '过生日，票档不变。';
    if (delta.changed.length) return list(delta.changed.map(c => c.next)) + '未同行，其余人的票档不变。';
    return '两天的年龄档和套票优惠相同。';
  }
  const who = list(crossing.map(c => c.next));
  const first = who + (crossing.length === 1 ? '过 ' : '都过 ') + adult.fromAge + ' 岁生日，' +
    (delta.single ? adult.name + '票' + diff(delta.single) : '换档后单买同价');
  const saving = delta.saved > 0 ? dateLabel(delta.to.date) + (delta.from.count ? '新增套票再省 ' : '合套省 ') + money(delta.saved)
    : delta.to.saved ? '两天合套各省 ' + money(delta.to.saved) : '两天都单买';
  return first + '。' + saving + '。';
}

function comparisonTitle() {
  return dateLabel(delta.to.date) + (delta.total ? ' 比 ' : ' 与 ') + dateLabel(delta.from.date) + ' ' + diff(delta.total);
}

function otherQuote() {
  return result.date === delta.from.date ? delta.to : delta.from;
}

function itemMarkup(quote) {
  return quote.items.map(item => `
    <div class="ticket-line"><span>${esc(item.title)}<small>${esc(list(item.group))}</small></span>
    <span>${money(item.price)}</span></div>`).join('');
}

function paintPrice() {
  $('trip').textContent = dateLabel(result.date) + ' · ' + slots[slot].start + ' · ' + selected.size + ' 人';
  $('items').innerHTML = itemMarkup(result) || '<p>还没选同行人，请至少勾选一位。</p>';
  $('subtotal').innerHTML = selected.size ? '全部单买 ' + money(result.single) +
    (result.saved ? '　<b>省 ' + money(result.saved) + '</b>' : '　<b>单买最省</b>') : '合计';
  $('total').textContent = selected.size ? money(result.total) : '—';
  $('reason').textContent = comparisonTitle();
  $('explain').textContent = reason().replace('。', '。\n').trim();
  $('compare').hidden = !selected.size;
  $('review').disabled = !selected.size;
}

function render() {
  const quotes = dates.map(d => quote(d, selected));
  result = quotes[current];
  delta = compare(result, quotes[reference]);
  $('date-caption').textContent = (sameYear ? dates[0].slice(0,4) + ' 年' : '') +
    (selected.size ? '　显示 ' + selected.size + ' 人总价' : '');
  quotes.forEach((q, i) => {
    const tile = $('dates').children[i];
    tile.querySelector('input').checked = current === i;
    tile.querySelector('strong').textContent = selected.size ? money(q.total) : '—';
  });
  paintGuests();
  paintPrice();
}

function chooseSlot(index) {
  slot = index;
  $('times').children[index].querySelector('input').checked = true;
  $('scene').innerHTML = scenes[index];
  $('intro').textContent = slot ? '午后先做一张叶脉明信片，再沿荷塘去看白鹭。' : '趁早去芦苇丛边看白鹭，再到水榭拓一张叶脉明信片。';
  paintPrice();
}

function chooseDate(index) {
  reference = current;
  current = index;
  changedDate = true;
  render();
}

function reset() {
  current = 0;
  reference = 1;
  slot = 0;
  selected = new Set(guests.map(g => g.id));
  changedDate = false;
  render();
  chooseSlot(0);
}

function openDialog(title, content) {
  $('dialog').classList.toggle('wide', title === '沿溪三站');
  $('title').textContent = title;
  $('body').innerHTML = content;
  $('dialog').showModal();
  $('dialog').scrollTop = 0;
}

function showRules() {
  const threshold = adult.fromAge;
  openDialog('票价规则', `
    <p>按入园当天已满周岁计算。满 ${threshold} 岁生日当天起，使用${esc(adult.name)}票。上午、下午价格相同。</p>
    <div class="rate"><b>${esc(child.name)}票</b><span>未满 ${threshold} 岁</span><strong>${money(child.yuan)}</strong></div>
    <div class="rate"><b>${esc(adult.name)}票</b><span>满 ${threshold} 岁</span><strong>${money(adult.yuan)}</strong></div>
    <div class="rate"><b>${esc(bundle.type)}套票</b><span>${bundle.adults} 位${esc(adult.name)}合用</span><strong>${money(bundle.yuan)}</strong></div>
    <p>系统自动选择总价最低的组合，每人只算一次。同价时优先少用套票，按名单从上到下配对。门票含水榭的叶拓材料。</p>
    <p class="muted">这是虚构景区的出游规划体验。页面不会提交个人信息、锁定名额、收款或出票。</p>`);
}

function showComparison() {
  const {from, to, changed} = delta;
  const head = `<tr><th>同一份名单</th><th>${dateLabel(from.date)}</th><th>${dateLabel(to.date)}</th></tr>`;
  const price = row => `${row.age} 岁 · ${esc(fareName(row))}<br>${money(row.fare.yuan)}`;
  const rows = from.rows.map((row, i) => row.active ?
    `<tr class="${to.rows[i].fare !== row.fare ? 'accent' : ''}"><th>${esc(tag(row.guest))}</th><td>${price(row)}</td><td>${price(to.rows[i])}</td></tr>` : '').join('');
  const sum = (name, key) => `<tr><th>${name}</th><td>${money(from[key])}</td><td>${money(to[key])}</td></tr>`;
  const alt = otherQuote();
  openDialog('两天的票价明细', `
    <p class="accent"><b>${esc(comparisonTitle())}</b>　${esc(reason())}</p>
    <table><thead>${head}</thead><tbody>${rows}${sum('全部单买','single')}${sum('套票省下','saved')}${sum('最低合计','total')}</tbody></table>
    ${changed.filter(c => c.next.active && c.crossed).map(c => `<p>${esc(tag(c.next.guest))}出生于 ${esc(c.next.guest.birthday)}，从满 ${adult.fromAge} 岁的生日当天开始按${esc(adult.name)}票计价。</p>`).join('')}
    <button id="other-date" class="primary">改选 ${dateLabel(alt.date)} · ${money(alt.total)}</button>`);
  $('other-date').onclick = () => { $('dialog').close(); chooseDate(reference); };
}

function timeline(index) {
  const s = slots[index];
  const points = [
    {name: '南门入园', text: `建议 ${timeAt(s, -10)} 到南门的折扇形路牌下集合，入园后跟着白鹭路标走。`},
    ...s.stops.map(id => stops[id]),
    {name: '回到南门', text: '从原入口离园，别忘了带上晾干的明信片。'}
  ];
  const offsets = [0, 15, 60, 100, 150];
  return points.map((p, i) => `
    <div class="leg"><time>${timeAt(s, offsets[i])}</time><div>
      <b>${esc(p.name)}${p.title ? ' · ' + esc(p.title) : ''}</b><p>${esc(p.text)}</p>
    </div></div>`).join('');
}

function visitorInfo() {
  openDialog('游园指南', `
    <p>白鹭溪畔半日游从南门出发，沿荷塘绕一圈，再回到南门。游览和叶拓活动都包含在门票里。</p>
    <dl>
    <dt>在哪里碰头？</dt><dd>建议 ${timeAt(slots[slot], -10)} 到南门的折扇形路牌下集合，${slots[slot].start} 出发。走完全程约 2.5 小时。</dd>
    <dt>带推车怎么走？</dt><dd>沿平缓的亲水步道走。曲荷桥西侧有坡道，听鹭台可以从木栈道进入。</dd>
    <dt>哪里可以休息？</dt><dd>曲荷桥东侧有饮水点和洗手间，桥边柳树下设有长凳。水榭有屋檐，可以歇脚。</dd>
    <dt>出门带什么？</dt><dd>带水杯、遮阳帽和一个装明信片的小袋子。水榭会备好落叶、纸和蜡笔。</dd>
    </dl>
    <p class="muted">以上地点和设施为虚构的青溪园游览场景。</p>
    <button id="route-info" class="primary">查看两场路线</button>`);
  $('route-info').onclick = () => { $('dialog').close(); showGuide(slot); };
}

function showGuide(index) {
  const build = i => `
    <p>南门往返，沿溪步行 1.6 公里。两场走向相反，均含三站停留。</p>
    <div class="switch">${slots.map((s,j) => `<button data-time="${j}" aria-pressed="${j===i}">${s.name}　${timeRange(s)}</button>`).join('')}</div>
    <div class="sheet">${routeStrip(i)}<div class="route">${timeline(i)}</div></div>
    <button class="primary" id="use-slot">${i===slot ? '按这条路线游园' : '改为'+slots[i].name+'出游'}</button>`;
  openDialog('沿溪三站', build(index));
  const bind = i => {
    $('body').querySelectorAll('[data-time]').forEach((button, j) => {
      button.onclick = () => {
        $('body').innerHTML = build(j);
        bind(j);
        $('body').querySelectorAll('[data-time]')[j].focus({preventScroll:true});
      };
    });
    $('use-slot').onclick = () => { chooseSlot(i); $('dialog').close(); };
  };
  bind(index);
}

function sheetMarkup() {
  const s = slots[slot];
  const alt = otherQuote();
  const saving = alt.saved ? '合套省 ' + money(alt.saved) : '全部单买';
  const difference = alt.total === result.total ? '与本次同价' : '比本次' + diff(alt.total - result.total);
  return `<article class="sheet">
    <header>${scenes[slot]}<div class="imprint">青溪园　·　亲子行程单</div>
    <h1>白鹭溪畔半日游</h1><p>${fullDate(result.date)}　${s.name}</p></header>
    <div class="body">
      <div class="bar"><h2>${timeRange(s)}　沿溪三站</h2><span class="dim">南门往返 · 1.6 公里 · 约 2.5 小时</span></div>
      ${routeStrip(slot)}<div class="route">${timeline(slot)}</div>
      <div class="part"><div class="bar"><h2>${dateLabel(result.date)}　${selected.size} 人门票预算</h2><span class="cost">${money(result.total)}</span></div>
      ${itemMarkup(result)}
      <p class="dim">全部单买 ${money(result.single)}　·　套票省下 ${money(result.saved)}</p>
      <p class="why">仅供比价　${dateLabel(alt.date)}${saving}，合计 ${money(alt.total)}，${difference}。</p></div>
      <footer>出发前带好水杯和遮阳帽，水榭提供纸和蜡笔。<br>青溪园为虚构景区。本单仅供规划，未预订、未锁位、未付款，不能凭单入园。</footer>
    </div></article>`;
}

function openPreview() {
  if (!selected.size) return;
  $('scene').replaceChildren();
  $('document').innerHTML = sheetMarkup();
  $('message').textContent = '保存的是本地游园计划。未预订、未锁位，不能凭单入园。';
  $('planner').hidden = true;
  $('preview').hidden = false;
  window.scrollTo(0, 0);
  $('edit').focus({preventScroll:true});
}

function edit() {
  $('document').replaceChildren();
  $('preview').hidden = true;
  $('planner').hidden = false;
  $('scene').innerHTML = scenes[slot];
  $('review').focus();
}

function save() {
  const html = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>青溪园 · 亲子行程单</title>' +
    '<style>body{margin:0;background:#f5f3ed}' + $('sheet-style').textContent + '</style></head><body>' +
    $('document').innerHTML + '</body></html>';
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  link.download = '青溪园-' + result.date + '-' + slots[slot].name + '-行程单.html';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  $('message').textContent = '已请求下载「' + link.download + '」。仅供规划，未预订、未锁位，不能凭单入园。';
}

function start() {
  buildOptions();
  reset();
  $('dates').onchange = event => chooseDate(Number(event.target.value));
  $('times').onchange = event => chooseSlot(Number(event.target.value));
  $('guests').onchange = event => {
    const id = guests[Number(event.target.value)].id;
    if (event.target.checked) selected.add(id);
    else selected.delete(id);
    render();
  };
  $('all').onclick = () => {
    selected = new Set(selected.size === guests.length ? [] : guests.map(g => g.id));
    render();
  };
  $('guide').onclick = visitorInfo;
  $('explore').onclick = () => showGuide(slot);
  $('compare').onclick = showComparison;
  $('rules').onclick = showRules;
  $('reset-all').onclick = reset;
  $('close-modal').onclick = () => $('dialog').close();
  $('dialog').onclick = event => {
    if (event.target !== $('dialog') || !event.detail) return;
    const rect = $('dialog').getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) $('dialog').close();
  };
  $('review').onclick = openPreview;
  $('edit').onclick = edit;
  $('save').onclick = save;
  $('paper').onclick = () => window.print();
}
start();
