'use strict';

function ticketOffice(data) {
  const { dates, guests, fares, bundles: [bundle] } = data;
  const [child, adult] = [...fares].sort((a, b) => a.fromAge - b.fromAge);

  function quote(date, selected) {
    const rows = guests.map(guest => {
      // 固定宽度的月日可直接比较。生日当天起增加周岁。
      const age = Number(date.slice(0, 4)) - Number(guest.birthday.slice(0, 4))
        - Number(date.slice(5) < guest.birthday.slice(5));
      return { guest, age, fare: age >= adult.fromAge ? adult : child, active: selected.has(guest.id), pair: 0 };
    });
    const party = rows.filter(row => row.active);
    const eligible = party.filter(row => row.fare === adult);
    const single = party.reduce((sum, row) => sum + row.fare.yuan, 0);
    let total = single, count = 0;
    // 从零开始。只有更便宜才改方案，同价时少用套票。
    for (let n = 1; n * bundle.adults <= eligible.length; n++) {
      const price = single - n * (bundle.adults * adult.yuan - bundle.yuan);
      if (price < total) { total = price; count = n; }
    }
    const items = [];
    for (let i = 0; i < count; i++) {
      const group = eligible.slice(i * bundle.adults, (i + 1) * bundle.adults);
      group.forEach(row => { row.pair = i + 1; });
      items.push({ title: bundle.type + '套票' + (count > 1 ? ' ' + (i + 1) : ''), group, price: bundle.yuan });
    }
    for (const fare of [adult, child]) {
      const group = party.filter(row => !row.pair && row.fare === fare);
      if (group.length) items.push({ title: fare.name + '票 × ' + group.length, group, price: fare.yuan * group.length });
    }
    return { date, rows, party, items, count, single, total, saved: single - total };
  }

  function compare(first, second) {
    const [from, to] = first.date < second.date ? [first, second] : [second, first];
    const changed = from.rows.flatMap((old, i) => {
      const next = to.rows[i];
      return old.age === next.age ? [] : [{ old, next, crossed: old.fare !== next.fare }];
    });
    return { from, to, changed, single: to.single - from.single, saved: to.saved - from.saved, total: to.total - from.total };
  }
  return { dates, guests, child, adult, bundle, quote, compare };
}
