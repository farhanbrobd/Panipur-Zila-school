/* নোটিশ ও অনলাইন নোটিশ রেজিস্টার — ফলাফল পোর্টালের জন্য (index.html-এ publish.js-এর পরে লোড হবে)
   - নোটিশ লিখে ইস্যু করলে: ছাপার উপযোগী পাতা (প্রধান ও সহকারী প্রধান শিক্ষকের স্বাক্ষরসহ), সবসময় A4-এর এক পাতায়
   - নোটিশের লেখায় ছক (টেবিল) করা যায়: লাইন | দিয়ে শুরু করুন (নিচের ➕ ছক যোগ করুন বোতামে নমুনা আসে)
   - প্রতিটি ইস্যু অনলাইন রেজিস্টারে (Firestore "notices") ক্রমিক নম্বরসহ সেভ হয়; মোছা যায় না, শুধু বাতিল করা যায়
   - রেজিস্টার প্রিন্ট/PDF: প্রথমে রেজিস্টারের কভার পাতা(গুলো), তারপর প্রতিটি নোটিশ আলাদা পাতায়, "পৃষ্ঠা ১ / ৯" নম্বরসহ
   - ইস্যুর সাথে সাথে publishedMeta/notices-এ প্রকাশ হয়; মূল ওয়েবসাইটের প্রিন্টও এখান থেকে পাঠানো নকশাতেই (print.css + print.tpl) হুবহু ছাপা হয় */
(function () {
  const NC = { list: [], loaded: 0, loading: 0, mode: 'new', form: null, view: null, copies: 1, prev: 0 };
  const CATS = { General: 'সাধারণ', Academic: 'একাডেমিক', Exam: 'পরীক্ষা', Admission: 'ভর্তি' };
  const COLL = () => CO('notices');
  const ALL = ['1','2','3','4','5','6','7','8','9','10'];
  const PREP_DESIG = 'অফিস সহকারী কাম ল্যাব অপারেটর';
  const PR = () => S.cfg.prep || {};
  const norm = c => (c == '*' || c == null ? ALL.slice() : Array.isArray(c) ? c.map(String) : [String(c)]);
  const clsL = c => {
    const a = norm(c).map(Number).sort((x, y) => x - y);
    if (a.length == 10) return 'সকল শ্রেণি';
    const r = []; let i = 0;
    while (i < a.length) { let j = i; while (j + 1 < a.length && a[j + 1] == a[j] + 1) j++; r.push(j > i ? bn(a[i]) + (j - i == 1 ? ' ও ' : '–') + bn(a[j]) : bn(a[i])); i = j + 1; }
    return 'শ্রেণি ' + r.join(', ');
  };
  const blank = () => ({ title: '', body: '', date: tdy(), cat: 'General', cls: ALL.slice(), memoMode: 'auto', memo: '' });
  const autoMemo = (date, serial) => (S.cfg.pre ? S.cfg.pre + '/' : '') + 'নোটিশ/' + bn((date || tdy()).slice(0, 4)) + '/' + bn(String(serial).padStart(3, '0'));
  const nextSerial = () => NC.list.reduce((m, n) => Math.max(m, n.serial || 0), 0) + 1;

  /* ===== নোটিশের লেখা → HTML (ছকসহ) =====
     যে লাইন | দিয়ে শুরু হয় সেগুলো ছক হয়। দ্বিতীয় লাইনে |---|---| থাকলে প্রথম লাইন শিরোনাম-সারি।
     সব লেখা escape করা হয়; শুধু table/div/br জাতীয় নিরাপদ ট্যাগ তৈরি হয় (মূল ওয়েবসাইটও আবার ছেঁকে নেয়)। */
  function cells(l) { return l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(s => s.trim()); }
  const isSep = c => c.length && c.every(x => /^:?-{2,}:?$/.test(x));
  function tableHtml(lines) {
    const R = lines.map(cells);
    const head = R.length > 1 && isSep(R[1]);
    const body = R.filter((r, i) => !isSep(r) && !(head && i == 0));
    const n = Math.max(...R.map(r => r.length));
    const td = (t, c) => `<${t}>${esc(c || '')}</${t}>`;
    const row = (r, t) => '<tr>' + Array.from({ length: n }, (_, i) => td(t, r[i])).join('') + '</tr>';
    return '<table class="ntb">' + (head ? '<thead>' + row(R[0], 'th') + '</thead>' : '') + '<tbody>' + body.map(r => row(r, 'td')).join('') + '</tbody></table>';
  }
  function bodyHtml(txt) {
    const L = String(txt || '').replace(/\r/g, '').split('\n');
    let out = '', buf = [], tb = [];
    const fT = () => { if (buf.length) { out += '<div style="white-space:pre-line">' + esc(buf.join('\n')) + '</div>'; buf = []; } };
    const fB = () => { if (tb.length) { out += tableHtml(tb); tb = []; } };
    L.forEach(l => {
      if (l.trim().startsWith('|')) { fT(); tb.push(l); } else { fB(); buf.push(l); }
    });
    fT(); fB();
    return out;
  }

  /* স্ক্রিনে ও প্রিন্টে নোটিশের পাতার সাধারণ স্টাইল */
  const st = document.createElement('style');
  st.textContent = `
.nsheet{min-height:560px;margin:0 auto 14px}
.sheet table.ntb{border-collapse:collapse;width:100%;margin:8px 0}
.sheet table.ntb td,.sheet table.ntb th{border:1px solid #444;padding:4px 8px;text-align:left;line-height:1.6;font-size:14px;color:#111}
.sheet table.ntb th{background:#eef0fa;font-weight:700}
.nsheet .pgn{text-align:center;font-size:12px;margin-top:14px;color:#333}
@media print{.nsheet{min-height:0!important;box-shadow:none}.nsheet.pb{page-break-after:always;break-after:page}}`;
  document.head.appendChild(st);

  /* ===== মূল ওয়েবসাইটের প্রিন্টের জন্য ছাপার নকশা (পোর্টালের নোটিশ-পাতার সাথে একই) =====
     ওয়েবসাইট শুধু {{memo}} {{date}} {{title}} {{cls}} {{bodyHtml}} {{logo}} {{headSig}} {{asstSig}} বসায়।
     নকশা বদলাতে চাইলে শুধু এখানে বদলান, তারপর "ওয়েবসাইটে আবার প্রকাশ" চাপুন। */
  const PCSS = `
#notice-print-root .sheet{font-family:'Noto Serif Bengali','Kalpurush','Noto Sans Bengali',serif;font-weight:500;font-variant-numeric:lining-nums;background:#fff;color:#111;border:2px solid #333;padding:18px;border-radius:6px;font-size:14px;box-sizing:border-box;line-height:1.5;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#notice-print-root .sheet *{box-sizing:border-box}
#notice-print-root .sh{display:flex;align-items:center;justify-content:space-between;gap:8px}
#notice-print-root .sh .c{text-align:center;flex:1}
#notice-print-root .sh h2{margin:0;color:#2b3aa8;font-size:24px}
#notice-print-root .mono{width:76px;height:76px;border:1px dashed #888;display:flex;align-items:center;justify-content:center;font-size:11px;color:#888;overflow:hidden}
#notice-print-root .mono img{max-width:100%;max-height:100%}
#notice-print-root .ghost{border:0}
#notice-print-root .tt{text-align:center;margin:10px 0;text-decoration:underline;font-size:18px}
#notice-print-root .sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:14px;margin-top:46px;text-align:center}
#notice-print-root .ln{border-top:1px solid #111;margin-bottom:3px}
#notice-print-root .sg b{display:block;font-size:13px}
#notice-print-root .sg small{color:#444}
#notice-print-root .sheet p{margin:0}
#notice-print-root table.ntb{border-collapse:collapse;width:100%;margin:8px 0}
#notice-print-root table.ntb td,#notice-print-root table.ntb th{border:1px solid #444;padding:4px 8px;text-align:left;line-height:1.6;font-size:14px;color:#111}
#notice-print-root table.ntb th{background:#eef0fa;font-weight:700}
@media print{#notice-print-root .sheet{min-height:240mm}}`;
  const sgx = a => `<div class="sg">${a.map(([t, n, im, sub]) => `<div>${sgi(im)}<div class="ln"></div><b>${t}</b><small>${esc(n || '')}${sub ? '<br>' + esc(sub) : ''}</small></div>`).join('')}</div>`;
  function printTpl() {
    const lg = S.cfg.logo ? '<img src="{{logo}}">' : 'মনোগ্রাম';
    const sg = (t, n, tok, on) => `<div>${on ? `<img src="{{${tok}}}" style="display:block;margin:-40px auto 0;height:40px;max-width:150px;object-fit:contain;position:relative">` : ''}<div class="ln"></div><b>${t}</b><small>${esc(n || '')}</small></div>`;
    return `<div class="sheet"><div class="sh"><div class="mono">${lg}</div><div class="c"><h2>${esc(S.cfg.school)}</h2><div>${esc(S.cfg.slogan)}</div><div>${esc(S.cfg.addr)}</div></div><div class="mono ghost"></div></div><h3 class="tt">নোটিশ</h3>
<div style="display:flex;justify-content:space-between;font-size:14px"><span data-memo><b>স্মারক নং:</b> {{memo}}</span><span><b>তারিখ:</b> {{date}}</span></div>
<p style="margin:14px 0 6px;font-size:16px"><b>বিষয়: {{title}}</b> <small data-cls>({{cls}})</small></p>
<div style="line-height:2;font-size:15px;text-align:justify;min-height:230px">{{bodyHtml}}</div>
<div class="sg">${sg('সহকারী প্রধান শিক্ষক', S.cfg.asst, 'asstSig', !!S.cfg.asstSig)}${sg('প্রধান শিক্ষক', S.cfg.head, 'headSig', !!S.cfg.headSig)}</div>
<p style="font-size:12px;margin-top:22px"><b>অনুলিপি:</b> সকল শ্রেণি শিক্ষক / বিদ্যালয়ের নোটিশ বোর্ড / ওয়েবসাইট / অফিস নথি</p></div>`;
  }

  async function nLoad() {
    try {
      const q = await COLL().get();
      NC.list = q.docs.map(d => d.data()).sort((a, b) => (b.serial || 0) - (a.serial || 0));
    } catch (e) {
      alert('নোটিশ রেজিস্টার আনা যায়নি: ' + e.message + (e.code == 'permission-denied' ? '\n(Firestore Rules-এ "notices" কালেকশনের অনুমতি লাগবে)' : ''));
    }
    NC.loaded = 1; NC.loading = 0; render();
  }
  async function nPub() {
    if (!OWN) return 'শুধু মালিক অ্যাকাউন্ট থেকে মূল ওয়েবসাইটে প্রকাশ হয়; রেজিস্টারে সেভ হয়েছে।';
    const items = NC.list.filter(n => !n.cancelled).slice(0, 100).map(n => ({ id: n.id, serial: n.serial, memo: n.memo || '', date: n.date, dateL: fdt(n.date), title: n.title, body: n.body, bodyHtml: bodyHtml(n.body), cat: n.cat, cls: norm(n.cls), clsLabel: clsL(n.cls) }));
    const sign = { head: S.cfg.head || '', asst: S.cfg.asst || '', headSig: S.cfg.headSig || '', asstSig: S.cfg.asstSig || '' };
    const print = { css: PCSS, tpl: printTpl(), logo: S.cfg.logo || '' };
    await DB.collection('publishedMeta').doc('notices').set({ items, sign, print, updatedAt: Date.now() });
    return 'মূল ওয়েবসাইটেও প্রকাশ হয়েছে।';
  }

  /* ফর্মের ঘরের মান DOM থেকে নিয়ে নেওয়া (বোতাম চাপার আগে ঘর থেকে বেরোনো না হলেও যেন হারায় না) */
  function syncForm() {
    const t = document.querySelector('#ntitle'), b = document.querySelector('#nbody');
    if (NC.form && t) NC.form.title = t.value;
    if (NC.form && b) NC.form.body = b.value;
  }

  window.nRepub = async function () { try { alert(await nPub()); } catch (e) { alert('প্রকাশ হয়নি: ' + e.message); } };
  window.nOpen = function () { V.tab = 8; render(); };
  window.nSet = (k, v) => { NC.form[k] = v; };
  window.nMode = m => { syncForm(); NC.mode = m; render(); };
  window.nShow = id => { NC.view = id; NC.mode = 'new'; render(); window.scrollTo(0, document.body.scrollHeight); };
  window.nCls = (i, on) => { syncForm(); const a = new Set(norm(NC.form.cls)); on ? a.add(String(i)) : a.delete(String(i)); NC.form.cls = [...a]; render(); };
  window.nPre = k => {
    syncForm();
    const P = { all: ALL, pri: ['1','2','3','4','5'], sec: ['6','7','8','9','10'], jun: ['6','7','8'], top: ['9','10'], none: [] };
    NC.form.cls = (P[k] || []).slice(); render();
  };
  window.nMemoMode = v => { syncForm(); NC.form.memoMode = v; render(); };
  window.nCop = v => { NC.copies = Math.max(1, Math.min(60, +v || 1)); render(); };
  window.nTbl = () => {
    syncForm();
    NC.form.body = (NC.form.body ? NC.form.body.replace(/\s*$/, '') + '\n\n' : '') + '| বিষয় | তারিখ | সময় |\n|---|---|---|\n|  |  |  |\n|  |  |  |\n';
    render();
  };
  window.nPrev = () => { syncForm(); NC.prev = 1; render(); };

  window.nIssue = async function () {
    syncForm();
    const f = NC.form; if (!f) return;
    if (!f.title.trim() || !f.body.trim()) return alert('বিষয় ও নোটিশের লেখা দিন');
    if (!norm(f.cls).length) return alert('অন্তত একটি শ্রেণি নির্বাচন করুন');
    const serial = nextSerial();
    let memo = '';
    if (f.memoMode == 'auto') memo = autoMemo(f.date, serial);
    else if (f.memoMode == 'manual') { memo = (f.memo || '').trim(); if (!memo) return alert('স্মারক নম্বর লিখুন (অথবা "স্মারক নম্বর থাকবে না" বেছে নিন)'); }
    const id = String(Date.now()), rec = { id, serial, memo, date: f.date, title: f.title.trim(), body: f.body.trim(), cat: f.cat, cls: norm(f.cls), by: (ME && ME.email) || '', at: Date.now(), cancelled: false };
    try {
      await COLL().doc(id).set(rec);
      NC.list.unshift(rec);
      let m = ''; try { m = await nPub(); } catch (e) { m = 'ওয়েবসাইটে প্রকাশ হয়নি: ' + e.message; }
      NC.form = blank(); NC.view = id; NC.prev = 0; render();
      alert('✔ নোটিশ ইস্যু হয়েছে, স্মারক ' + memo + '\n' + m);
    } catch (e) { alert('ইস্যু হয়নি: ' + e.message); }
  };

  window.nCancel = async function (id) {
    const n = NC.list.find(x => x.id == id); if (!n) return;
    const why = prompt('বাতিলের কারণ লিখুন (রেজিস্টার থেকে নোটিশ মোছা যায় না, শুধু "বাতিল" চিহ্নিত হবে):'); if (why === null) return;
    try {
      await COLL().doc(id).update({ cancelled: true, cancelReason: why });
      n.cancelled = true; n.cancelReason = why;
      let m = ''; try { m = await nPub(); } catch (e) { m = e.message; }
      render(); alert('বাতিল করা হয়েছে। ' + m);
    } catch (e) { alert('হয়নি: ' + e.message); }
  };

  /* একটি নোটিশের ছাপার পাতা। pg = {n, t} দিলে নিচে "পৃষ্ঠা n / t" আসে */
  function sheet(n, pg) {
    return `<div class="sheet nsheet pb">${hd('নোটিশ')}
<div style="display:flex;justify-content:space-between;font-size:14px"><span>${n.memo ? '<b>স্মারক নং:</b> ' + esc(n.memo) : ''}</span><span><b>তারিখ:</b> ${fdt(n.date)}</span></div>
${n.cancelled ? '<div style="color:#c0392b;font-weight:700;text-align:center;margin:6px 0">[ বাতিলকৃত নোটিশ ]</div>' : ''}
<p style="margin:14px 0 6px;font-size:16px"><b>বিষয়: ${esc(n.title)}</b> <small>(${clsL(n.cls)})</small></p>
<div style="line-height:2;font-size:15px;text-align:justify">${bodyHtml(n.body)}</div>
${sgx([['সহকারী প্রধান শিক্ষক', S.cfg.asst, S.cfg.asstSig], ['প্রধান শিক্ষক', S.cfg.head, S.cfg.headSig]])}
<p style="font-size:12px;margin-top:22px"><b>অনুলিপি:</b> সকল শ্রেণি শিক্ষক / বিদ্যালয়ের নোটিশ বোর্ড / ওয়েবসাইট / অফিস নথি</p>${pg ? `<div class="pgn">পৃষ্ঠা ${bn(pg.n)} / ${bn(pg.t)}</div>` : ''}</div>`;
  }

  /* রেজিস্টার: কভার পাতা(গুলো) + প্রতিটি নোটিশ আলাদা পাতায়, পৃষ্ঠা নম্বরসহ */
  function regHtml() {
    const rows = NC.list.slice().sort((a, b) => a.serial - b.serial), PER = 14;
    const C = Math.max(1, Math.ceil(rows.length / PER)), T = C + rows.length, live = rows.filter(n => !n.cancelled).length;
    const sg = sgx([['রেজিস্টার রক্ষণাবেক্ষণকারী', PR().name, PR().sig, PR().desig == null ? PREP_DESIG : PR().desig], ['সহকারী প্রধান শিক্ষক', S.cfg.asst, S.cfg.asstSig], ['প্রধান শিক্ষক', S.cfg.head, S.cfg.headSig]]);
    let h = '';
    for (let p = 0; p < C; p++) {
      const ch = rows.slice(p * PER, (p + 1) * PER);
      h += `<div class="sheet nsheet pb">${hd('নোটিশ রেজিস্টার')}${p == 0 ? `<div class="sum"><span>মোট নোটিশ: ${bn(rows.length)}</span><span>বলবৎ: ${bn(live)}</span><span>বাতিল: ${bn(rows.length - live)}</span></div>` : ''}
<table style="font-size:12px"><tr><th>ক্রমিক</th><th>স্মারক নং</th><th>তারিখ</th><th>বিষয়</th><th>শ্রেণি</th><th>অবস্থা</th><th>পৃষ্ঠা</th><th class="np">কাজ</th></tr>${ch.map((n, k) => `<tr${n.cancelled ? ' style="color:#c0392b"' : ''}><td>${bn(n.serial)}</td><td>${esc(n.memo || '—')}</td><td>${fdt(n.date)}</td><td class="l">${esc(n.title)}</td><td>${clsL(n.cls)}</td><td>${n.cancelled ? 'বাতিল: ' + esc(n.cancelReason || '') : 'বলবৎ'}</td><td>${bn(C + p * PER + k + 1)}</td><td class="np"><button class="btn s" onclick="nShow('${n.id}')">খুলুন</button>${n.cancelled ? '' : ' <button class="btn s r" onclick="nCancel(\'' + n.id + '\')">বাতিল</button>'}</td></tr>`).join('') || '<tr><td colspan="8">এখনো কোনো নোটিশ নেই</td></tr>'}</table>
${p == C - 1 ? sg : ''}<div class="pgn">পৃষ্ঠা ${bn(p + 1)} / ${bn(T)}</div></div>`;
    }
    return h + rows.map((n, i) => sheet(n, { n: C + i + 1, t: T })).join('');
  }

  window.vNotice = function () {
    if (!NC.loaded && !NC.loading) { NC.loading = 1; nLoad(); }
    if (!NC.form) NC.form = blank();
    const f = NC.form, v = NC.list.find(n => n.id == NC.view);
    const PG = '<style>@media print{@page{size:A4 portrait;margin:12mm}}</style>';
    let h = PG + `<div class="card"><h3>📢 নোটিশ ও অনলাইন রেজিস্টার</h3><div class="g"><div><label>দেখুন</label><select onchange="nMode(this.value)">${opts({ new: 'নতুন নোটিশ লিখুন', reg: 'নোটিশ রেজিস্টার (অনলাইন বই)' }, NC.mode)}</select></div></div></div>`;
    if (!NC.loaded) return h + '<div class="card">রেজিস্টার লোড হচ্ছে…</div>';
    if (NC.mode == 'reg') {
      const n = NC.list.length, C = Math.max(1, Math.ceil(n / 14));
      return h + `<div class="card"><button class="btn" onclick="print()">🖨 রেজিস্টার ও সব নোটিশ প্রিন্ট / PDF (${bn(C + n)} পৃষ্ঠা)</button> <button class="btn" onclick="nRepub()">🌐 ওয়েবসাইটে আবার প্রকাশ (স্বাক্ষর ও নকশাসহ)</button><br><small>প্রিন্ট দিলে আগে রেজিস্টারের কভার পাতা (${bn(C)}টি), তারপর প্রতিটি নোটিশ আলাদা পাতায় পৃষ্ঠা নম্বরসহ আসে। ক্রমিক নম্বর স্বয়ংক্রিয়; কোনো নোটিশ মোছা যায় না।</small></div>` + regHtml();
    }
    h += `<div class="card"><h3>নতুন নোটিশ</h3><div class="g"><div><label>ইস্যুর তারিখ</label><input type="date" value="${esc(f.date)}" onchange="nSet('date',this.value)"></div><div><label>ধরন (ওয়েবসাইটের ফিল্টার)</label><select onchange="nSet('cat',this.value)">${opts(CATS, f.cat)}</select></div></div>
<div style="margin-top:10px"><label>কোন কোন শ্রেণির জন্য <b style="color:var(--pri)">(নির্বাচিত: ${clsL(f.cls)})</b></label>
<div style="display:flex;flex-wrap:wrap;gap:6px;margin:4px 0"><button class="btn s" onclick="nPre('all')">সব শ্রেণি</button><button class="btn s" onclick="nPre('pri')">১–৫</button><button class="btn s" onclick="nPre('sec')">মাধ্যমিক ৬–১০</button><button class="btn s" onclick="nPre('jun')">৬–৮</button><button class="btn s" onclick="nPre('top')">৯–১০</button><button class="btn s r" onclick="nPre('none')">সব মুছুন</button></div>
<div class="g2">${ALL.map(i => `<label style="display:flex;gap:6px;align-items:center;font-size:14px;color:var(--fg)"><input type="checkbox" style="width:auto"${norm(f.cls).includes(i) ? ' checked' : ''} onchange="nCls(${i},this.checked)"> শ্রেণি ${bn(i)}</label>`).join('')}</div></div>
<div class="g" style="margin-top:10px"><div><label>স্মারক নম্বর</label><select onchange="nMemoMode(this.value)">${opts({ auto: 'স্বয়ংক্রিয় (ডিফল্ট)', manual: 'নিজে লিখব', none: 'স্মারক নম্বর থাকবে না' }, f.memoMode)}</select></div>${f.memoMode == 'manual' ? `<div><label>স্মারক নম্বর লিখুন</label><input value="${esc(f.memo)}" placeholder="যেমন: পিজেএস/২০২৬/১২৫" onchange="nSet('memo',this.value)"></div>` : f.memoMode == 'auto' ? `<div><label>স্বয়ংক্রিয় নম্বর (ইস্যুর সময় বসবে)</label><input disabled value="${esc(autoMemo(f.date, nextSerial()))}"></div>` : ''}</div>
<label style="margin-top:10px">বিষয় (শিরোনাম)</label><input id="ntitle" value="${esc(f.title)}" onchange="nSet('title',this.value)">
<label style="margin-top:10px">নোটিশের লেখা</label><textarea id="nbody" rows="9" onchange="nSet('body',this.value)">${esc(f.body)}</textarea>
<p style="margin:6px 0"><button class="btn s" onclick="nTbl()">➕ ছক যোগ করুন</button> <button class="btn s" onclick="nPrev()">👁 প্রিভিউ (এক পাতায় কেমন আসবে)</button><br><small>ছক করতে লাইনের শুরুতে ও প্রতি ঘরের মাঝে | দিন। দ্বিতীয় লাইনে |---|---| দিলে প্রথম লাইন শিরোনাম-সারি হয়। নোটিশ বড় হলে ছাপার সময় নিজে ছোট হয়ে A4-এর এক পাতায় বসে যায়।</small></p>
<p style="font-size:13px">${S.cfg.headSig ? '✔' : '⚠'} প্রধান শিক্ষকের স্বাক্ষর ${S.cfg.headSig ? 'পাওয়া গেছে' : 'আপলোড করা নেই (রুটিন ও সেটিংস → শিক্ষকদের নাম ও স্বাক্ষর)'} &nbsp; ${S.cfg.asstSig ? '✔' : '⚠'} সহকারী প্রধান শিক্ষকের স্বাক্ষর ${S.cfg.asstSig ? 'পাওয়া গেছে' : 'আপলোড করা নেই'}</p>
<p><button class="btn" onclick="nIssue()">✔ ইস্যু করুন ও রেজিস্টারে তুলুন</button> <small>ইস্যু করলে প্রধান ও সহকারী প্রধান শিক্ষকের স্বাক্ষরসহ ছাপার পাতা নিচে আসবে এবং মূল ওয়েবসাইটে প্রকাশ হবে।</small></p></div>`;
    if (NC.prev && (f.title || f.body)) {
      const memo = f.memoMode == 'auto' ? autoMemo(f.date, nextSerial()) : f.memoMode == 'manual' ? f.memo : '';
      h += `<div class="card"><b>প্রিভিউ</b> <small>(ইস্যুর আগে কেমন দেখাবে)</small></div>` + sheet({ title: f.title, body: f.body, date: f.date, cls: f.cls, memo });
    }
    if (v) h += `<div class="card"><div class="g"><div><label>কপির সংখ্যা (সব শ্রেণির জন্য)</label><input type="number" min="1" max="60" value="${NC.copies}" onchange="nCop(this.value)"></div><div><label>&nbsp;</label><button class="btn" onclick="print()">🖨 প্রিন্ট (${bn(NC.copies)} কপি)</button></div></div></div>` + Array.from({ length: NC.copies }, () => sheet(v)).join('');
    return h;
  };

  /* প্রিন্টের আগে প্রতিটি নোটিশ-পাতা A4-এর এক পাতায় আঁটিয়ে নেওয়া (বড় হলে ছোট) */
  function nFit(on) {
    const L = document.querySelectorAll('.nsheet');
    L.forEach(e => { e.style.zoom = ''; e.style.width = ''; e.style.maxWidth = ''; e.style.margin = ''; e.style.pageBreakAfter = ''; });
    if (!on) return;
    const mm = 96 / 25.4, pw = 186 * mm, ph = 273 * mm * 0.975;
    L.forEach((e, i) => {
      e.style.width = pw + 'px'; e.style.maxWidth = 'none'; e.style.margin = '0';
      const h = e.scrollHeight; if (h > ph) e.style.zoom = ph / h;
      if (i == L.length - 1) e.style.pageBreakAfter = 'auto';
    });
  }
  window.addEventListener('beforeprint', () => nFit(1));
  window.addEventListener('afterprint', () => nFit(0));

  const R0 = window.render;
  window.render = function () {
    const nt = V.tab == 8;
    if (nt) V.tab = 0;
    try { R0(); } finally { if (nt) V.tab = 8; }
    const a = document.querySelector('#app');
    if (nt && a) a.innerHTML = window.vNotice();
    const n = document.querySelector('#nav');
    if (n) {
      if (nt) n.querySelectorAll('button').forEach(b => b.classList.remove('on'));
      if (!n.querySelector('[data-nt]')) n.insertAdjacentHTML('beforeend', '<button data-nt onclick="nOpen()">📢 নোটিশ</button>');
      const b = n.querySelector('[data-nt]'); if (b) b.classList.toggle('on', nt);
    }
  };

  /* স্বাক্ষর স্বয়ংক্রিয় বসানো ও স্বাক্ষরের ছবি পরিষ্কার — আলাদা ফাইল sigfix.js, এখান থেকেই লোড হয় */
  if (!window.__sigfix && !document.querySelector('script[src*="sigfix.js"]')) {
    const sc = document.createElement('script'); sc.src = 'sigfix.js';
    (document.body || document.head).appendChild(sc);
  }
})();
