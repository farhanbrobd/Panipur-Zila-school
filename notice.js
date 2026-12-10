/* নোটিশ ও অনলাইন নোটিশ রেজিস্টার — ফলাফল পোর্টালের জন্য (index.html-এ publish.js-এর পরে লোড হবে)
   - নোটিশ লিখে ইস্যু করলে: এলিগেন্ট নকশার ছাপার পাতা (প্রধান ও সহকারী প্রধান শিক্ষকের স্বাক্ষরসহ), সবসময় A4-এর এক পুরো পাতায়
   - নোটিশের লেখায় ছক (টেবিল) করা যায়: লাইন | দিয়ে শুরু করুন (নিচের ➕ ছক যোগ করুন বোতামে নমুনা আসে)
   - প্রতিটি ইস্যু অনলাইন রেজিস্টারে (Firestore "notices") ক্রমিক নম্বরসহ সেভ হয়; মোছা যায় না, শুধু বাতিল করা যায়
   - রেজিস্টার প্রিন্ট/PDF: প্রথমে কভার পাতা (পানিপুর জেলা স্কুল – নোটিশ রেজিস্টার বহি), তারপর সূচি, তারপর প্রতিটি নোটিশ আলাদা পাতায়, "পৃষ্ঠা ২ / ৯" নম্বরসহ
   - ইস্যুর সাথে সাথে publishedMeta/notices-এ প্রকাশ হয় (ইন-হাউস নোটিশ ছাড়া); মূল ওয়েবসাইটের প্রিন্টও এখান থেকে পাঠানো নকশাতেই (print.css + print.tpl) হুবহু ছাপা হয় */
(function () {
  const NC = { list: [], loaded: 0, loading: 0, mode: 'new', form: null, view: null, copies: 1, prev: 0 };
  const CATS = { General: 'সাধারণ', Academic: 'একাডেমিক', Exam: 'পরীক্ষা', Admission: 'ভর্তি' };
  const COLL = () => CO('notices');
  const ALL = ['1','2','3','4','5','6','7','8','9','10'];
  const PREP_DESIG = 'অফিস সহকারী কাম ল্যাব অপারেটর';
  const DEFAULT_COPY = 'সকল শ্রেণি শিক্ষক / বিদ্যালয়ের নোটিশ বোর্ড / ওয়েবসাইট / অফিস নথি';
  const INHOUSE_COPY = 'সকল শিক্ষকবৃন্দ / অফিস নথি';
  const PR = () => S.cfg.prep || {};
  const norm = c => (c == '*' || c == null ? ALL.slice() : Array.isArray(c) ? c.map(String) : [String(c)]);
  const clsL = c => {
    const a = norm(c).map(Number).sort((x, y) => x - y);
    if (!a.length) return '—';
    if (a.length == 10) return 'সকল শ্রেণি';
    const r = []; let i = 0;
    while (i < a.length) { let j = i; while (j + 1 < a.length && a[j + 1] == a[j] + 1) j++; r.push(j > i ? bn(a[i]) + (j - i == 1 ? ' ও ' : '–') + bn(a[j]) : bn(a[i])); i = j + 1; }
    return 'শ্রেণি ' + r.join(', ');
  };
  const targetL = n => (n && n.inHouse ? 'শুধুমাত্র শিক্ষকদের জন্য' : clsL(n && n.cls));
  const blank = () => ({ title: '', body: '', date: tdy(), cat: 'General', cls: ALL.slice(), inHouse: false, copy: DEFAULT_COPY, memoMode: 'auto', memo: '' });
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

  /* ===== নকশা: স্ক্রিন, প্রিন্ট ও মূল ওয়েবসাইটের চিঠি — সবই একই নকশা (nt-*) ===== */
  const ntCss = (P) => `
${P}{font-family:'Noto Serif Bengali','SolaimanLipi','Kalpurush',serif;font-weight:500;font-variant-numeric:lining-nums;background:#fff;color:#1b1f33;box-sizing:border-box;position:relative;padding:12mm 12mm 9mm;border:1.6px solid #2b3aa8;outline:.8px solid #c9a24a;outline-offset:-7px;border-radius:3px;display:flex;flex-direction:column;line-height:1.5;max-width:820px;margin:0 auto 14px;overflow:visible;font-size:14px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
${P} *{box-sizing:border-box}
${P} .nt-hd{display:flex;align-items:center;gap:14px;padding-bottom:10px;border-bottom:2px solid #2b3aa8;position:relative;margin-bottom:8px}
${P} .nt-hd:after{content:"";position:absolute;left:0;right:0;bottom:-6px;border-bottom:.8px solid #c9a24a}
${P} .nt-lg{width:76px;height:76px;flex:none;display:flex;align-items:center;justify-content:center}
${P} .nt-lg img{max-width:100%;max-height:100%;object-fit:contain}
${P} .nt-sp{width:76px;flex:none}
${P} .nt-c{flex:1;text-align:center}
${P} .nt-c h2{margin:0;font-size:27px;font-weight:700;color:#2b3aa8;line-height:1.25}
${P} .nt-c .s1{font-size:13px;color:#555;margin-top:1px}
${P} .nt-c .s2{font-size:13px;color:#333}
${P} .nt-ttl{text-align:center;margin:20px 0 12px}
${P} .nt-ttl span{display:inline-block;padding:3px 36px;font-size:19px;font-weight:700;color:#2b3aa8;border:1.4px solid #2b3aa8;border-radius:30px;background:#f4f6ff}
${P} .nt-meta{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:6px 2px;border-bottom:1px dotted #999}
${P} .nt-can{color:#c0392b;font-weight:700;text-align:center;margin:8px 0}
${P} .nt-sub{margin:16px 0 10px;font-size:16.5px;line-height:1.7}
${P} .nt-sub b{border-bottom:1.5px solid #c9a24a;padding-bottom:1px}
${P} .nt-sub small{font-size:12.5px;color:#555;font-weight:400}
${P} .nt-body{flex:1 0 auto;line-height:2;font-size:15px;text-align:justify;min-height:55mm}
${P} .nt-ft{margin-top:18px;padding-top:7px;border-top:.8px solid #c9a24a;font-size:12px;color:#333}
${P} .nt-pg{text-align:center;font-size:12px;color:#444;margin-top:8px}
${P} .sum{display:flex;flex-wrap:wrap;gap:6px 18px;font-weight:600;margin:6px 0}
${P} .sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:14px;margin-top:40px;text-align:center}
${P} .ln{border-top:1px solid #111;margin-bottom:3px}
${P} .sg b{display:block;font-size:13px}
${P} .sg small{color:#444;font-size:12px}
${P} table.ntb{border-collapse:collapse;width:100%;margin:8px 0}
${P} table.ntb td,${P} table.ntb th{border:1px solid #444;padding:4px 8px;text-align:left;line-height:1.6;font-size:14px;color:#111}
${P} table.ntb th{background:#eef0fa;font-weight:700}
${P} table.rg{border-collapse:collapse;width:100%;margin:8px 0;font-size:12px}
${P} table.rg td,${P} table.rg th{border:1px solid #555;padding:4px 5px;text-align:center;color:#111;line-height:1.45}
${P} table.rg th{background:#eef0fa}
${P} table.rg td.l{text-align:left}
/* কভার পাতা */
${P} .cv{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;padding:6mm 2mm 2mm}
${P} .cv-lg{width:112px;height:112px;display:flex;align-items:center;justify-content:center;margin:0 auto 8px}
${P} .cv-lg img{max-width:100%;max-height:100%;object-fit:contain}
${P} .cv-sch{font-size:42px;font-weight:700;color:#2b3aa8;line-height:1.25}
${P} .cv-s1{font-size:15px;color:#555;margin-top:4px}
${P} .cv-s2{font-size:15px;color:#333}
${P} .orn{color:#c9a24a;font-size:20px;letter-spacing:10px;margin:14px 0}
${P} .orn:before,${P} .orn:after{content:"";display:inline-block;width:70px;border-top:1px solid #c9a24a;vertical-align:middle;margin:0 10px}
${P} .cv-ttl{font-size:44px;font-weight:700;color:#1b1f33;line-height:1.3}
${P} .cv-bk{display:inline-block;margin-top:8px;padding:3px 44px;font-size:26px;font-weight:700;color:#fff;background:#2b3aa8;border-radius:34px}
${P} .cv-yr{font-size:20px;margin-top:16px;color:#2b3aa8;font-weight:600}
${P} table.cvi{border-collapse:collapse;margin:18px auto 0;font-size:15px;min-width:70%}
${P} table.cvi td{border-bottom:1px dotted #888;padding:6px 10px;text-align:left}
${P} table.cvi td:first-child{color:#555;width:46%}
${P} .cv .sg{width:100%;margin-top:30px}
@media print{${P}{max-width:none;margin:0;box-shadow:none}}`;

  /* স্ক্রিন + রেজিস্টার */
  const st = document.createElement('style');
  st.textContent = ntCss('.sheet.nt') + `
@media print{.nsheet.pb{page-break-after:always;break-after:page}}`;
  document.head.appendChild(st);

  /* ===== মূল ওয়েবসাইটের প্রিন্টের জন্য ছাপার নকশা =====
     ওয়েবসাইট শুধু {{memo}} {{date}} {{title}} {{cls}} {{bodyHtml}} {{logo}} {{headSig}} {{asstSig}} বসায়।
     নকশা বদলাতে চাইলে শুধু এখানে বদলান, তারপর "ওয়েবসাইটে আবার প্রকাশ" চাপুন। */
  const PCSS = '@page{size:A4;margin:12mm}' + ntCss('#notice-print-root .sheet.nt') + `
@media print{#notice-print-root .sheet.nt{min-height:268mm}}`;
  const sgx = a => `<div class="sg">${a.map(([t, n, im, sub]) => `<div>${sgi(im)}<div class="ln"></div><b>${t}</b><small>${esc(n || '')}${sub ? '<br>' + esc(sub) : ''}</small></div>`).join('')}</div>`;
  const hdr = (logo, title) => `<div class="nt-hd"><div class="nt-lg">${logo}</div><div class="nt-c"><h2>${esc(S.cfg.school)}</h2><div class="s1">${esc(S.cfg.slogan)}</div><div class="s2">${esc(S.cfg.addr)}</div></div><div class="nt-sp"></div></div><div class="nt-ttl"><span>${title}</span></div>`;
  const liveLogo = () => (S.cfg.logo ? `<img src="${S.cfg.logo}">` : '');
  const FOOT = `<div class="nt-ft"><b>অনুলিপি:</b> ${DEFAULT_COPY}</div>`;
  function printTpl() {
    const lg = S.cfg.logo ? '<img src="{{logo}}">' : '';
    const sg = (t, n, tok, on) => `<div>${on ? `<img src="{{${tok}}}" style="display:block;margin:-40px auto 0;height:40px;max-width:150px;object-fit:contain;position:relative">` : ''}<div class="ln"></div><b>${t}</b><small>${esc(n || '')}</small></div>`;
    return `<div class="sheet nt">${hdr(lg, 'নোটিশ')}
<div class="nt-meta"><span data-memo><b>স্মারক নং:</b> {{memo}}</span><span><b>তারিখ:</b> {{date}}</span></div>
<div class="nt-sub"><b>বিষয়: {{title}}</b> <small data-cls>({{cls}})</small></div>
<div class="nt-body" style="white-space:pre-line">{{body}}</div>
<div class="sg">${sg('সহকারী প্রধান শিক্ষক', S.cfg.asst, 'asstSig', !!S.cfg.asstSig)}${sg('প্রধান শিক্ষক', S.cfg.head, 'headSig', !!S.cfg.headSig)}</div>
${FOOT}</div>`;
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
    const mk = n => ({ id: n.id, serial: n.serial, memo: n.memo || '', date: n.date, dateL: fdt(n.date), title: n.title, body: n.body, cat: n.cat, cls: norm(n.cls), clsLabel: clsL(n.cls), copy: n.copy !== undefined ? n.copy : DEFAULT_COPY });
    const sign = { head: S.cfg.head || '', asst: S.cfg.asst || '', headSig: S.cfg.headSig || '', asstSig: S.cfg.asstSig || '' };
    /* বাতিলকৃত ও ইন-হাউস (শুধুমাত্র শিক্ষকদের) নোটিশ মূল ওয়েবসাইটে যাবে না */
    let items = NC.list.filter(n => !n.cancelled && !n.inHouse).slice(0, 100).map(mk);
    const sz = o => new Blob([JSON.stringify(o)]).size, all = items.length;
    /* Firestore-এর ১ MB সীমা পার হলে নতুনগুলো রেখে পুরোনো বাদ দেওয়া হয় (আগে নীরবে ব্যর্থ হতো) */
    const mkPrint = () => ({ css: PCSS, tpl: printTpl(), logo: S.cfg.logo || '' });
    while (items.length > 5 && sz({ items, sign, print: mkPrint() }) > 900000) items = items.slice(0, Math.max(5, items.length - 10));
    const ref = DB.collection('publishedMeta').doc('notices');
    await ref.set({ items, sign, print: mkPrint(), updatedAt: Date.now() });
    /* ঠিকমতো সেভ হয়েছে কিনা ফেরত পড়ে যাচাই — লেখা ফাঁকা থাকলে সাথে সাথে জানাবে */
    const back = await ref.get(), bi = (back.exists && back.data().items) || [];
    const blank = bi.filter(x => !String(x.body || '').trim()).length;
    return 'মূল ওয়েবসাইটেও প্রকাশ হয়েছে (' + bn(bi.length) + 'টি নোটিশ' + (items.length < all ? ', পুরোনো ' + bn(all - items.length) + 'টি জায়গার অভাবে বাদ' : '') + ').' + (blank ? '\n⚠ ' + bn(blank) + 'টি নোটিশের লেখা ফাঁকা পাওয়া গেছে!' : '');
  }

  /* ফর্মের ঘরের মান DOM থেকে নিয়ে নেওয়া (বোতাম চাপার আগে ঘর থেকে বেরোনো না হলেও যেন হারায় না) */
  function syncForm() {
    const t = document.querySelector('#ntitle'), b = document.querySelector('#nbody'), c = document.querySelector('#ncopy');
    if (NC.form && t) NC.form.title = t.value;
    if (NC.form && b) NC.form.body = b.value;
    if (NC.form && c) NC.form.copy = c.value;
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
  window.nInHouse = on => {
    syncForm();
    NC.form.inHouse = !!on;
    if (on && NC.form.copy === DEFAULT_COPY) NC.form.copy = INHOUSE_COPY;
    else if (!on && NC.form.copy === INHOUSE_COPY) NC.form.copy = DEFAULT_COPY;
    render();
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
    if (!f.inHouse && !norm(f.cls).length) return alert('অন্তত একটি শ্রেণি নির্বাচন করুন');
    const serial = nextSerial();
    let memo = '';
    if (f.memoMode == 'auto') memo = autoMemo(f.date, serial);
    else if (f.memoMode == 'manual') { memo = (f.memo || '').trim(); if (!memo) return alert('স্মারক নম্বর লিখুন (অথবা "স্মারক নম্বর থাকবে না" বেছে নিন)'); }
    const id = String(Date.now()), rec = {
      id,
      serial,
      memo,
      date: f.date,
      title: f.title.trim(),
      body: f.body.trim(),
      cat: f.cat,
      cls: f.inHouse ? [] : norm(f.cls),
      inHouse: !!f.inHouse,
      copy: (f.copy || '').trim(),
      by: (ME && ME.email) || '',
      at: Date.now(),
      cancelled: false
    };
    try {
      await COLL().doc(id).set(rec);
      NC.list.unshift(rec);
      let m = '';
      if (rec.inHouse) m = 'ইন-হাউস নোটিশ (শুধুমাত্র শিক্ষকদের জন্য) — মূল ওয়েবসাইটে প্রকাশিত হয়নি।';
      else { try { m = await nPub(); } catch (e) { m = 'ওয়েবসাইটে প্রকাশ হয়নি: ' + e.message; } }
      NC.form = blank(); NC.view = id; NC.prev = 0; render();
      alert('✔ নোটিশ ইস্যু হয়েছে' + (memo ? ', স্মারক ' + memo : '') + '\n' + m);
    } catch (e) { alert('ইস্যু হয়নি: ' + e.message); }
  };

  window.nCancel = async function (id) {
    const n = NC.list.find(x => x.id == id); if (!n) return;
    const why = prompt('বাতিলের কারণ লিখুন (রেজিস্টার থেকে নোটিশ মোছা যায় না, শুধু "বাতিল" চিহ্নিত হবে):'); if (why === null) return;
    try {
      await COLL().doc(id).update({ cancelled: true, cancelReason: why });
      n.cancelled = true; n.cancelReason = why;
      let m = '';
      if (!n.inHouse) { try { m = await nPub(); } catch (e) { m = e.message; } }
      render(); alert('বাতিল করা হয়েছে। ' + m);
    } catch (e) { alert('হয়নি: ' + e.message); }
  };

  /* একটি নোটিশের ছাপার পাতা। pg = {n, t} দিলে নিচে "পৃষ্ঠা n / t" আসে */
  function sheet(n, pg) {
    const copyTxt = n.copy !== undefined ? String(n.copy).trim() : DEFAULT_COPY;
    const ft = copyTxt ? `<div class="nt-ft"><b>অনুলিপি:</b> ${esc(copyTxt)}</div>` : '';
    return `<div class="sheet nsheet nt pb">${hdr(liveLogo(), n.inHouse ? 'ইন-হাউস নোটিশ' : 'নোটিশ')}
<div class="nt-meta"><span>${n.memo ? '<b>স্মারক নং:</b> ' + esc(n.memo) : ''}</span><span><b>তারিখ:</b> ${fdt(n.date)}</span></div>
${n.cancelled ? '<div class="nt-can">[ বাতিলকৃত নোটিশ ]</div>' : ''}
<div class="nt-sub"><b>বিষয়: ${esc(n.title)}</b> <small>(${targetL(n)})</small></div>
<div class="nt-body">${bodyHtml(n.body)}</div>
${sgx([['সহকারী প্রধান শিক্ষক', S.cfg.asst, S.cfg.asstSig], ['প্রধান শিক্ষক', S.cfg.head, S.cfg.headSig]])}
${ft}${pg ? `<div class="nt-pg">পৃষ্ঠা ${bn(pg.n)} / ${bn(pg.t)}</div>` : ''}</div>`;
  }

  /* রেজিস্টার: কভার পাতা + সূচি পাতা(গুলো) + প্রতিটি নোটিশ আলাদা পাতায়, পৃষ্ঠা নম্বরসহ */
  function regHtml() {
    const rows = NC.list.slice().sort((a, b) => a.serial - b.serial), PER = 14;
    const C = Math.max(1, Math.ceil(rows.length / PER)), T = 1 + C + rows.length, live = rows.filter(n => !n.cancelled).length;
    const sg = sgx([['রেজিস্টার রক্ষণাবেক্ষণকারী', PR().name, PR().sig, PR().desig == null ? PREP_DESIG : PR().desig], ['সহকারী প্রধান শিক্ষক', S.cfg.asst, S.cfg.asstSig], ['প্রধান শিক্ষক', S.cfg.head, S.cfg.headSig]]);
    const y1 = rows.length ? rows[0].date.slice(0, 4) : S.cfg.year, y2 = rows.length ? rows[rows.length - 1].date.slice(0, 4) : S.cfg.year;
    const yr = y1 == y2 ? bn(y1) : bn(y1) + '–' + bn(y2);
    const info = [['ক্রমিক নম্বর', rows.length ? bn(rows[0].serial) + ' থেকে ' + bn(rows[rows.length - 1].serial) : '—'], ['সময়কাল', rows.length ? fdt(rows[0].date) + ' – ' + fdt(rows[rows.length - 1].date) : '—'], ['মোট নোটিশ', bn(rows.length) + ' টি (বলবৎ ' + bn(live) + ', বাতিল ' + bn(rows.length - live) + ')'], ['মোট পৃষ্ঠা', bn(T)]];
    if (S.cfg.eiin) info.unshift(['EIIN', bn(S.cfg.eiin)]);
    let h = `<div class="sheet nsheet nt pb"><div class="cv">
<div><div class="cv-lg">${liveLogo()}</div><div class="cv-sch">${esc(S.cfg.school)}</div><div class="cv-s1">${esc(S.cfg.slogan)}</div><div class="cv-s2">${esc(S.cfg.addr)}</div></div>
<div><div class="orn">❖</div><div class="cv-ttl">নোটিশ রেজিস্টার</div><div class="cv-bk">বহি</div><div class="cv-yr">শিক্ষাবর্ষ ${yr}</div>
<table class="cvi">${info.map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table></div>
${sg}</div></div>`;
    for (let p = 0; p < C; p++) {
      const ch = rows.slice(p * PER, (p + 1) * PER);
      h += `<div class="sheet nsheet nt pb">${hdr(liveLogo(), 'নোটিশ রেজিস্টার – সূচি')}${p == 0 ? `<div class="sum"><span>মোট নোটিশ: ${bn(rows.length)}</span><span>বলবৎ: ${bn(live)}</span><span>বাতিল: ${bn(rows.length - live)}</span></div>` : ''}
<div style="flex:1"><table class="rg"><tr><th>ক্রমিক</th><th>স্মারক নং</th><th>তারিখ</th><th>বিষয়</th><th>প্রাপক / শ্রেণি</th><th>অবস্থা</th><th>পৃষ্ঠা</th><th class="np">কাজ</th></tr>${ch.map((n, k) => `<tr${n.cancelled ? ' style="color:#c0392b"' : ''}><td>${bn(n.serial)}</td><td>${esc(n.memo || '—')}</td><td>${fdt(n.date)}</td><td class="l">${esc(n.title)}</td><td>${n.inHouse ? 'ইন-হাউস (শিক্ষক)' : clsL(n.cls)}</td><td>${n.cancelled ? 'বাতিল: ' + esc(n.cancelReason || '') : 'বলবৎ'}</td><td>${bn(2 + C + p * PER + k)}</td><td class="np"><button class="btn s" onclick="nShow('${n.id}')">খুলুন</button>${n.cancelled ? '' : ' <button class="btn s r" onclick="nCancel(\'' + n.id + '\')">বাতিল</button>'}</td></tr>`).join('') || '<tr><td colspan="8">এখনো কোনো নোটিশ নেই</td></tr>'}</table></div>
${p == C - 1 ? sg : ''}<div class="nt-pg">পৃষ্ঠা ${bn(p + 2)} / ${bn(T)}</div></div>`;
    }
    return h + rows.map((n, i) => sheet(n, { n: 2 + C + i, t: T })).join('');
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
      return h + `<div class="card"><button class="btn" onclick="print()">🖨 রেজিস্টার ও সব নোটিশ প্রিন্ট / PDF (${bn(1 + C + n)} পৃষ্ঠা)</button> <button class="btn" onclick="nRepub()">🌐 ওয়েবসাইটে আবার প্রকাশ (স্বাক্ষর ও নকশাসহ)</button><br><small>প্রিন্ট দিলে আগে কভার পাতা, তারপর সূচি (${bn(C)}টি পাতা), তারপর প্রতিটি নোটিশ আলাদা পাতায় পৃষ্ঠা নম্বরসহ আসে। ক্রমিক নম্বর স্বয়ংক্রিয়; কোনো নোটিশ মোছা যায় না।</small></div>` + regHtml();
    }
    h += `<div class="card"><h3>নতুন নোটিশ</h3><div class="g"><div><label>ইস্যুর তারিখ</label><input type="date" value="${esc(f.date)}" onchange="nSet('date',this.value)"></div><div><label>ধরন (ওয়েবসাইটের ফিল্টার)</label><select ${f.inHouse ? 'disabled ' : ''}onchange="nSet('cat',this.value)">${opts(CATS, f.cat)}</select></div></div>
    <div style="margin-top:10px;padding:8px 10px;border:1px solid var(--pri);border-radius:6px"><label style="display:flex;gap:8px;align-items:center;font-size:14px;color:var(--fg);cursor:pointer;margin:0"><input type="checkbox" style="width:auto;accent-color:var(--pri)"${f.inHouse ? ' checked' : ''} onchange="nInHouse(this.checked)"><span><b>ইন-হাউস নোটিশ</b> (শুধুমাত্র শিক্ষকদের জন্য — ছাত্রছাত্রী বা মূল ওয়েবসাইটে যাবে না)</span></label></div>
${f.inHouse ? '' : `<div style="margin-top:10px"><label>কোন কোন শ্রেণির জন্য <b style="color:var(--pri)">(নির্বাচিত: ${clsL(f.cls)})</b></label>
<div style="display:flex;flex-wrap:wrap;gap:6px;margin:4px 0"><button class="btn s" onclick="nPre('all')">সব শ্রেণি</button><button class="btn s" onclick="nPre('pri')">১–৫</button><button class="btn s" onclick="nPre('sec')">মাধ্যমিক ৬–১০</button><button class="btn s" onclick="nPre('jun')">৬–৮</button><button class="btn s" onclick="nPre('top')">৯–১০</button><button class="btn s r" onclick="nPre('none')">সব মুছুন</button></div>
<div class="g2">${ALL.map(i => `<label style="display:flex;gap:6px;align-items:center;font-size:14px;color:var(--fg)"><input type="checkbox" style="width:auto"${norm(f.cls).includes(i) ? ' checked' : ''} onchange="nCls(${i},this.checked)"> শ্রেণি ${bn(i)}</label>`).join('')}</div></div>`}
<div class="g" style="margin-top:10px"><div><label>স্মারক নম্বর</label><select onchange="nMemoMode(this.value)">${opts({ auto: 'স্বয়ংক্রিয় (ডিফল্ট)', manual: 'নিজে লিখব', none: 'স্মারক নম্বর থাকবে না' }, f.memoMode)}</select></div>${f.memoMode == 'manual' ? `<div><label>স্মারক নম্বর লিখুন</label><input value="${esc(f.memo)}" placeholder="যেমন: পিজেএস/২০২৬/১২৫" onchange="nSet('memo',this.value)"></div>` : f.memoMode == 'auto' ? `<div><label>স্বয়ংক্রিয় নম্বর (ইস্যুর সময় বসবে)</label><input disabled value="${esc(autoMemo(f.date, nextSerial()))}"></div>` : ''}</div>
<label style="margin-top:10px">বিষয় (শিরোনাম)</label><input id="ntitle" value="${esc(f.title)}" onchange="nSet('title',this.value)">
<label style="margin-top:10px">নোটিশের লেখা</label><textarea id="nbody" rows="9" onchange="nSet('body',this.value)">${esc(f.body)}</textarea>
<p style="margin:6px 0"><button class="btn s" onclick="nTbl()">➕ ছক যোগ করুন</button> <button class="btn s" onclick="nPrev()">👁 প্রিভিউ (এক পাতায় কেমন আসবে)</button><br><small>ছক করতে লাইনের শুরুতে ও প্রতি ঘরের মাঝে | দিন। দ্বিতীয় লাইনে |---|---| দিলে প্রথম লাইন শিরোনাম-সারি হয়। নোটিশ বড় হলে ছাপার সমdiv নিজে ছোট হয়ে A4-এর এক পাতায় বসে যায়।</small></p>
<label style="margin-top:10px">অনুলিপি <small>(ফাঁকা রাখলে ছাপার পাতায় অনুলিপি অংশ থাকবে না)</small></label>
<textarea id="ncopy" rows="2" onchange="nSet('copy',this.value)" placeholder="যেমন: সকল শ্রেণি শিক্ষক / বিদ্যালয়ের নোটিশ বোর্ড / অফিস নথি">${esc(f.copy)}</textarea>
<p style="font-size:13px">${S.cfg.headSig ? '✔' : '⚠'} প্রধান শিক্ষকের স্বাক্ষর ${S.cfg.headSig ? 'পাওয়া গেছে' : 'আপলোড করা নেই (রুটিন ও সেটিংস → শিক্ষকদের নাম ও স্বাক্ষর)'} &nbsp; ${S.cfg.asstSig ? '✔' : '⚠'} সহকারী প্রধান শিক্ষকের স্বাক্ষর ${S.cfg.asstSig ? 'পাওয়া গেছে' : 'আপলোড করা নেই'}</p>
<p><button class="btn" onclick="nIssue()">✔ ইস্যু করুন ও রেজিস্টারে তুলুন</button> <small>${f.inHouse ? 'ইস্যু করলে শুধু রেজিস্টারে উঠবে ও ছাপার পাতা নিচে আসবে (ওয়েবসাইটে প্রকাশ হবে না)।' : 'ইস্যু করলে প্রধান ও সহকারী প্রধান শিক্ষকের স্বাক্ষরসহ ছাপার পাতা নিচে আসবে এবং মূল ওয়েবসাইটে প্রকাশ হবে।'}</small></p></div>`;
    if (NC.prev && (f.title || f.body)) {
      const memo = f.memoMode == 'auto' ? autoMemo(f.date, nextSerial()) : f.memoMode == 'manual' ? f.memo : '';
      h += `<div class="card"><b>প্রিভিউ</b> <small>(ইস্যুর আগে কেমন দেখাবে)</small></div>` + sheet({ title: f.title, body: f.body, date: f.date, cls: f.cls, inHouse: f.inHouse, copy: f.copy, memo });
    }
    if (v) h += `<div class="card"><div class="g"><div><label>কপির সংখ্যা (সব শ্রেণির জন্য)</label><input type="number" min="1" max="60" value="${NC.copies}" onchange="nCop(this.value)"></div><div><label>&nbsp;</label><button class="btn" onclick="print()">🖨 প্রিন্ট (${bn(NC.copies)} কপি)</button></div></div></div>` + Array.from({ length: NC.copies }, () => sheet(v)).join('');
    return h;
  };

  /* প্রিন্টের আগে প্রতিটি পাতা A4-এর এক পাতায় ঠিক আঁটিয়ে নেওয়া।
     ছোট নোটিশ → পুরো পাতা জুড়ে (স্বাক্ষর নিচে); বড় নোটিশ → ছোট করা হয়, কিন্তু চওড়া পুরো পাতাই থাকে
     (আগে zoom চওড়াকেও ছোট করত বলে বড় নোটিশ পাতার অর্ধেকে ছাপা হতো) */
  function nFit(on) {
    const L = document.querySelectorAll('.nsheet');
    L.forEach(e => { e.style.zoom = ''; e.style.width = ''; e.style.maxWidth = ''; e.style.margin = ''; e.style.pageBreakAfter = ''; e.style.minHeight = ''; });
    if (!on) return;
    const mm = 96 / 25.4, pw = 186 * mm, ph = 273 * mm * 0.985;
    L.forEach((e, i) => {
      e.style.maxWidth = 'none'; e.style.margin = '0';
      let z = 1;
      for (let k = 0; k < 6; k++) {
        e.style.zoom = ''; e.style.minHeight = ''; e.style.width = (pw / z) + 'px';
        const h = e.scrollHeight, nz = Math.min(1, ph / h * 0.99);
        if (Math.abs(nz - z) < 0.002) { z = nz; break; }
        z = nz;
      }
      e.style.width = (pw / z) + 'px'; e.style.zoom = z; e.style.minHeight = (ph / z) + 'px';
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
