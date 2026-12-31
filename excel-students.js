/* excel-students.js — এক্সেল দিয়ে শিক্ষার্থীর তথ্য ডাউনলোড ও আপলোড */
(() => {
  if (window.__exstu) return;
  window.__exstu = 1;
  /* [কলামের নাম, শিক্ষার্থীর ঘর] */
  const C = [['শ্রেণি','cls'],['রোল','roll'],['নাম','name'],['পিতা','father'],['মাতা','mother'],['জন্ম তারিখ (দিন/মাস/সাল)','dob'],['ঠিকানা','addr'],['ধর্ম','rel'],['বিভাগ (৯ম-১০ম)','div'],['মোবাইল','mobile'],['রক্তের গ্রুপ','blood'],['Name (English)','nameEn'],['Father (English)','fatherEn'],['Mother (English)','motherEn'],['Address (English)','addrEn']];
  const en = v => String(v ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim();
  const dmy = d => d ? d.split('-').reverse().join('/') : '';

  function toDate(v) {
    let y, m, d, x;
    if (typeof v == 'number') { const t = new Date(Math.round((v - 25569) * 864e5)); y = t.getUTCFullYear(); m = t.getUTCMonth() + 1; d = t.getUTCDate(); }
    else if ((x = en(v).match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/))) [, d, m, y] = x.map(Number);
    else if ((x = en(v).match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) [, y, m, d] = x.map(Number);
    else return null;
    const t = new Date(Date.UTC(y, m - 1, d));
    if (t.getUTCMonth() != m - 1 || t.getUTCDate() != d || y < 1950) return null;
    return t.toISOString().slice(0, 10);
  }

  window.exsDown = all => {
    if (typeof XLSX == 'undefined') return alert('এক্সেল লাইব্রেরি লোড হয়নি (ইন্টারনেট দেখুন)');
    const L = S.students.filter(s => s.cls && (all || s.cls == V.cls)).sort((a, b) => a.cls - b.cls || a.roll - b.roll);
    const rows = L.map(s => C.map(([, k]) => k == 'dob' ? dmy(s.dob) : k == 'div' ? (+s.cls >= 9 ? DIV[s.div] || '' : '') : String(s[k] ?? '')));
    if (!rows.length) rows.push(C.map(([, k]) => k == 'cls' ? String(V.cls) : ''));
    const ws = XLSX.utils.aoa_to_sheet([C.map(c => c[0]), ...rows]);
    ws['!cols'] = C.map(() => ({ wch: 20 }));
    /* মোবাইলের শুরুর শূন্য ও তারিখ যেন বদলে না যায় */
    for (let r = 1; r <= 300; r++) [5, 9].forEach(c => { const a = XLSX.utils.encode_cell({ r, c }); ws[a] = Object.assign({ t: 's', v: '' }, ws[a], { z: '@' }); });
    ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: 300, c: C.length - 1 } });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, 'students-' + (all ? 'all' : 'class-' + V.cls) + '.xlsx');
  };

  /* আগে পুরো ফাইল যাচাই, তারপর একবারে বসানো */
  function plan(A) {
    const head = (A[0] || []).map(h => String(h).trim());
    const at = C.map(([h]) => head.indexOf(h));
    if (at[0] < 0 || at[1] < 0 || at[2] < 0) throw new Error('ফরম্যাট মেলেনি। এখান থেকে ডাউনলোড করা শিটই ব্যবহার করুন।');
    const jobs = [], bad = [], renamed = [], seen = {};
    A.slice(1).forEach((row, i) => {
      const val = {};
      C.forEach(([, k], j) => { const v = at[j] < 0 ? '' : row[at[j]] ?? ''; if (String(v).trim() !== '') val[k] = v; });
      if (!Object.keys(val).some(k => k != 'cls')) return;
      const n = i + 2, cls = en(val.cls), roll = Number(en(val.roll)), err = [];
      if (!/^([1-9]|10)$/.test(cls)) err.push('শ্রেণি ১–১০ হতে হবে');
      if (!Number.isInteger(roll) || roll < 1) err.push('রোল ঠিক নেই');
      const key = cls + '-' + roll;
      if (seen[key]) err.push('একই শ্রেণি ও রোল দুইবার');
      seen[key] = 1;
      const st = S.students.find(s => s.cls == cls && +s.roll == roll);
      const set = {};
      Object.entries(val).forEach(([k, v]) => {
        if (k == 'cls' || k == 'roll') return;
        let x = String(v).trim();
        if (k == 'dob') { x = toDate(v); if (!x) err.push('জন্ম তারিখ ঠিক নেই'); }
        if (k == 'div') { x = Object.keys(DIV).find(d => DIV[d] == x || d == x); if (!x) err.push('বিভাগ: ' + Object.values(DIV).join(' / ')); }
        if (k == 'rel' && !RN[x]) err.push('ধর্ম: ' + Object.keys(RN).join(' / '));
        if (k == 'mobile') { x = en(x); if (/^1\d{9}$/.test(x)) x = '0' + x; }
        set[k] = x;
      });
      if (!st && !set.name) err.push('নতুন শিক্ষার্থীর নাম নেই');
      if (err.length) return bad.push('সারি ' + n + ': ' + err.join(', '));
      if (st && set.name && st.name && st.name != set.name) renamed.push('রোল ' + roll + ' (শ্রেণি ' + cls + '): ' + st.name + ' → ' + set.name);
      jobs.push({ st, cls, roll, set });
    });
    return { jobs, bad, renamed };
  }

  function apply(jobs) {
    let id = Date.now();
    jobs.forEach(({ st, cls, roll, set }) => {
      if (!st) {
        st = { id: id++, on: true, y: {}, r: {}, dob: '', addr: '', cls, roll, name: '', father: '', mother: '', rel: 'ইসলাম', div: 'sci', main3: 'bio', f4: 'hm', opt: 'pe', marks: {}, comment: '' };
        S.students.push(st);
      }
      if (set.div && set.div != st.div) { st.f4 = set.div == 'sci' ? 'hm' : 'agri'; st.main3 = 'bio'; }
      Object.assign(st, set);
    });
  }

  window.exsUp = input => {
    const f = input.files[0];
    if (!f) return;
    if (typeof XLSX == 'undefined') return alert('এক্সেল লাইব্রেরি লোড হয়নি (ইন্টারনেট দেখুন)');
    const r = new FileReader();
    r.onload = e => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' });
        const P = plan(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }));
        if (P.bad.length) return alert('কিছুই আপলোড হয়নি। আগে এগুলো ঠিক করুন:\n' + P.bad.slice(0, 12).join('\n'));
        if (!P.jobs.length) return alert('শিটে কোনো তথ্য নেই');
        const add = P.jobs.filter(j => !j.st).length;
        let msg = 'নতুন শিক্ষার্থী: ' + add + ' জন\nহালনাগাদ: ' + (P.jobs.length - add) + ' জন';
        if (P.renamed.length) msg += '\n\nসাবধান, ' + P.renamed.length + ' জনের নাম বদলে যাবে:\n' + P.renamed.slice(0, 8).join('\n');
        if (!confirm(msg + '\n\nআপলোড করবেন?')) return;
        apply(P.jobs);
        save();
        render();
      } catch (er) { alert('আপলোড হয়নি: ' + er.message); }
    };
    r.readAsArrayBuffer(f);
    input.value = '';
  };

  const R = window.render;
  window.render = function () {
    R.apply(this, arguments);
    const a = document.querySelector('#app');
    if (a && (V.tab === 0 || V.tab === 9)) a.insertAdjacentHTML('afterbegin', `<div class="card"><h3>এক্সেল দিয়ে শিক্ষার্থীর তথ্য</h3>
<p><button class="btn s" onclick="exsDown()">⬇ এই শ্রেণির শিট</button> <button class="btn s" onclick="exsDown(1)">⬇ সব শ্রেণির শিট</button></p>
<label>পূরণ করা শিট আপলোড করুন</label><input type="file" accept=".xlsx,.xls,.csv" onchange="exsUp(this)">
<small>শ্রেণি ও রোল মিলিয়ে তথ্য বসে। ফাঁকা ঘর আগের তথ্য মোছে না।</small></div>`);
  };
  window.__exsTest = { plan, apply };
})();
