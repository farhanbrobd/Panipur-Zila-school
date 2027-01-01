/* নোটিশ ও অনলাইন নোটিশ রেজিস্টার — ফলাফল পোর্টালের জন্য (index.html-এ publish.js-এর পরে লোড হবে)
- নোটিশ লিখে ইস্যু করলে: এলিগেন্ট নকশার ছাপার পাতা (প্রধান ও সহকারী প্রধান শিক্ষকের স্বাক্ষরসহ)
- মাউশি / মন্ত্রণালয়ের সূত্র আলাদা ঘরে লিখলে সুন্দর হাইলাইট বক্সে ছাপা হয়; লেখার ভেতরে ==হাইলাইট== ও **বোল্ড** করা যায়
- অনুলিপির জন্য আলাদা সেকশন: সংখ্যা তালিকা (১, ২, ৩) / বুলেট (•) / এক ক্লিকে প্রাপক যোগ করার বাটন ও ২-কলাম লেআউট
- নোটিশের লেখায় ছক (টেবিল) করা যায়: লাইন | দিয়ে শুরু করুন (নিচের ➕ ছক যোগ করুন বোতামে নমুনা আসে)
- বড় নোটিশ A4 এক পাতায় কুটি কুটি না করে স্বয়ংক্রিয়ভাবে Legal (১ পাতা) অথবা A4 (২ পাতা) ব্যবহারের পরামর্শ দেয়
- প্রতিটি ইস্যু অনলাইন রেজিস্টারে (Firestore "notices") ক্রমিক নম্বরসহ সেভ হয়; মোছা যায় না, শুধু বাতিল করা যায়
- রেজিস্টার প্রিন্ট/PDF: প্রথমে কভার পাতা, তারপর সূচি, তারপর প্রতিটি নোটিশ আলাদা পাতায়, "পৃষ্ঠা ২ / ৯" নম্বরসহ
- ইস্যুর সাথে সাথে publishedMeta/notices-এ প্রকাশ হয় (ইন-হাউস নোটিশ ছাড়া); মূল ওয়েবসাইটের প্রিন্টও এখান থেকে পাঠানো নকশাতেই হুবহু ছাপা হয় */
(function () {
  const NC = { list: [], loaded: 0, loading: 0, mode: 'new', form: null, view: null, copies: 1, prev: 0 };
  const CATS = { General: 'সাধারণ', Academic: 'একাডেমিক', Exam: 'পরীক্ষা', Admission: 'ভর্তি' };
  const PAGE_MODES = {
    auto: 'স্বয়ংক্রিয় (সুন্দরভাবে সাজাবে)',
    a4: 'A4 — ১ পাতা',
    legal: 'Legal — ১ পাতা (বড় নোটিশ)',
    'a4-2': 'A4 — একাধিক পাতা (স্পষ্ট লেখা)'
  };
  const COPY_STYLES = {
    num: 'সংখ্যা তালিকা (১. ২. ৩.)',
    bullet: 'বুলেট তালিকা (•)',
    inline: 'এক লাইনে (কমা দিয়ে)'
  };
  const COPY_PRESETS = [
    'সকল শ্রেণি শিক্ষক',
    'সকল শিক্ষকবৃন্দ',
    'বিদ্যালয়ের নোটিশ বোর্ড',
    'বিদ্যালয়ের ওয়েবসাইট',
    'উপজেলা মাধ্যমিক শিক্ষা অফিসার',
    'জেলা শিক্ষা অফিসার',
    'সভাপতি, ম্যানেজিং কমিটি',
    'অফিস নথি'
  ];
  const COLL = () => CO('notices');
  const ALL = ['1','2','3','4','5','6','7','8','9','10'];
  const PREP_DESIG = 'অফিস সহকারী কাম ল্যাব অপারেটর';
  const DEFAULT_COPY = 'সকল শ্রেণি শিক্ষক\nবিদ্যালয়ের নোটিশ বোর্ড\nবিদ্যালয়ের ওয়েবসাইট\nঅফিস নথি';
  const INHOUSE_COPY = 'সকল শিক্ষকবৃন্দ\nঅফিস নথি';
  const DEFAULT_COPY_HEAD = 'অনুলিপি (সদয় অবগতি ও প্রয়োজনীয় ব্যবস্থা গ্রহণের জন্য):';
  const MIN_ZOOM = 0.78;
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
  const blank = () => ({
    title: '', ref: '', body: '', date: tdy(), cat: 'General', cls: ALL.slice(),
    inHouse: false, copy: DEFAULT_COPY, copyStyle: 'num',
    memoMode: 'auto', memo: '', pageMode: 'auto'
  });
  const autoMemo = (date, serial) => (S.cfg.pre ? S.cfg.pre + '/' : '') + 'নোটিশ/' + bn((date || tdy()).slice(0, 4)) + '/' + bn(String(serial).padStart(3, '0'));
  const yr4 = d => String(d || tdy()).slice(0, 4);
const nextSerial = d => NC.list.reduce((m, n) => yr4(n.date) === yr4(d) ? Math.max(m, n.serial || 0) : m, 0) + 1;
const byNew = (a, b) => yr4(b.date).localeCompare(yr4(a.date)) || (b.serial || 0) - (a.serial || 0);
NC.year = yr4();
window.nYear = y => { NC.year = y; render(); };

  /* ===== ইনলাইন ফরম্যাটিং: escape করার পরে নিরাপদ বোল্ড (**...**) ও হাইলাইট (==...==) ===== */
  function fmtInline(s) {
    return esc(s || '')
      .replace(/==([^=\n]+)==/g, '<mark class="nt-hl">$1</mark>')
      .replace(/\*\*([^\*\n]+)\*\*/g, '<b>$1</b>');
  }

  /* ===== সূত্র (মাউশি / মন্ত্রণালয়) হাইলাইট বক্স ===== */
  function refHtml(ref) {
    const t = String(ref || '').trim();
    if (!t) return '';
    return `<div class="nt-ref"><b>সূত্র:</b> <span>${fmtInline(t)}</span></div>`;
  }

  /* ===== অনুলিপি পার্স ও সুন্দর HTML (পুরোনো '/' ফরম্যাটও স্বয়ংক্রিয়ভাবে পয়েন্ট হবে) ===== */
  function copyItems(raw) {
    const s = String(raw || '').replace(/\r/g, '').trim();
    if (!s) return [];
    const lines = s.includes('\n') ? s.split('\n') : s.split('/');
    return lines
      .map(x => x.trim().replace(/^([০-৯0-9]+[.)]\s*|[-•*–]\s*)/, '').trim())
      .filter(Boolean);
  }
  function copyHtml(raw, style) {
    const items = copyItems(raw);
    if (!items.length) return '';
    const mode = style || 'num';
    if (mode === 'inline') {
      return `<div class="nt-ft"><div class="nt-ft-h">অনুলিপি:</div><div class="nt-ft-in">${items.map(esc).join(', ')}।</div></div>`;
    }
    const two = items.length >= 4 ? ' two' : '';
    const mk = mode === 'bullet'
      ? items.map(x => `<li><span class="nt-mk">•</span><span>${esc(x)}</span></li>`).join('')
      : items.map((x, i) => `<li><span class="nt-mk">${bn(i + 1)}.</span><span>${esc(x)}</span></li>`).join('');
    return `<div class="nt-ft"><div class="nt-ft-h">${DEFAULT_COPY_HEAD}</div><ul class="nt-cl${two}">${mk}</ul></div>`;
  }

  /* ===== নোটিশের লেখা → HTML (ছক + হাইলাইট + বোল্ডসহ) ===== */
  function cells(l) { return l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(s => s.trim()); }
  const isSep = c => c.length && c.every(x => /^:?-{2,}:?$/.test(x));
  function tableHtml(lines) {
    const R = lines.map(cells);
    const head = R.length > 1 && isSep(R[1]);
    const body = R.filter((r, i) => !isSep(r) && !(head && i == 0));
    const n = Math.max(...R.map(r => r.length));
    const td = (t, c) => `<${t}>${fmtInline(c || '')}</${t}>`;
    const row = (r, t) => '<tr>' + Array.from({ length: n }, (_, i) => td(t, r[i])).join('') + '</tr>';
    return '<table class="ntb">' + (head ? '<thead>' + row(R[0], 'th') + '</thead>' : '') + '<tbody>' + body.map(r => row(r, 'td')).join('') + '</tbody></table>';
  }
  function bodyHtml(txt) {
    const L = String(txt || '').replace(/\r/g, '').split('\n');
    let out = '', buf = [], tb = [];
    const fT = () => { if (buf.length) { out += '<div style="white-space:pre-line">' + fmtInline(buf.join('\n')) + '</div>'; buf = []; } };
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
${P} .nt-ref{margin:4px 0 14px;padding:8px 12px;border-left:4px solid #2b3aa8;border-top:.7px solid #c9a24a;border-right:.7px solid #c9a24a;border-bottom:.7px solid #c9a24a;background:#f4f6ff;border-radius:0 4px 4px 0;font-size:13.8px;line-height:1.75;color:#1b1f33;break-inside:avoid;page-break-inside:avoid}
${P} .nt-ref b{color:#2b3aa8;font-weight:700;margin-right:4px}
${P} .nt-ref span{white-space:pre-line;font-weight:600}
${P} mark.nt-hl{background:#fff3b0;color:#1b1f33;padding:1px 4px;border-radius:3px;border-bottom:1.2px solid #c9a24a;font-weight:600}
${P} .nt-body{flex:1 0 auto;line-height:2;font-size:15px;text-align:justify;min-height:55mm}
${P} .nt-ft{margin-top:20px;padding:8px 10px 6px;border-top:1.2px solid #2b3aa8;border-bottom:.7px solid #c9a24a;background:#fafbff;border-radius:0 0 3px 3px;font-size:12.5px;color:#1b1f33;break-inside:avoid;page-break-inside:avoid}
${P} .nt-ft-h{font-weight:700;color:#2b3aa8;margin-bottom:5px;font-size:12.8px}
${P} .nt-cl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr;gap:3px 20px}
${P} .nt-cl.two{grid-template-columns:1fr 1fr}
${P} .nt-cl li{display:flex;align-items:flex-start;gap:6px;line-height:1.55}
${P} .nt-mk{min-width:16px;font-weight:700;color:#2b3aa8;text-align:right;flex:none}
${P} .nt-ft-in{line-height:1.65;color:#222}
${P} .nt-pg{text-align:center;font-size:12px;color:#444;margin-top:8px}
${P} .sum{display:flex;flex-wrap:wrap;gap:6px 18px;font-weight:600;margin:6px 0}
${P} .sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:14px;margin-top:40px;text-align:center;break-inside:avoid;page-break-inside:avoid}
${P} .ln{border-top:1px solid #111;margin-bottom:3px}
${P} .sg b{display:block;font-size:13px}
${P} .sg small{color:#444;font-size:12px}
${P} table.ntb{border-collapse:collapse;width:100%;margin:8px 0}
${P} table.ntb thead{display:table-header-group}
${P} table.ntb tr{break-inside:avoid;page-break-inside:avoid}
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

  /* স্ক্রিন + রেজিস্টার + পরামর্শ কার্ড + অনুলিপি বক্স */
  const st = document.createElement('style');
  st.textContent = ntCss('.sheet.nt') + `
.nt-adv{margin:10px 0;padding:10px 12px;border-radius:8px;font-size:13.5px;line-height:1.65;border:1px solid #d0d7f2;background:#f4f6ff;color:#1b1f33}
.nt-adv.ok{border-color:#82c99b;background:#effaf3;color:#14532d}
.nt-adv.warn{border-color:#e0b44b;background:#fff8e6;color:#5c3d00}
.nt-adv .adv-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.nt-adv .adv-btns .btn.act{background:#2b3aa8;color:#fff;border-color:#2b3aa8}
.nt-bar{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.nt-cbox{margin-top:12px;padding:10px 12px;border:1px solid #d0d7f2;border-radius:8px;background:#fafbff}
.nt-cbox .nt-chips{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 2px}
.nt-cbox .nt-chips button{font-size:12px;padding:3px 8px;border:1px solid #b9c3eb;border-radius:14px;background:#fff;color:#2b3aa8;cursor:pointer}
.nt-cbox .nt-chips button:hover{background:#eef0fa}
/* স্মার্ট টাইট: ১ পাতার চেয়ে সামান্য বড় হলে ফন্ট ছোট না করে ফাঁকা জায়গা কমায় */
.sheet.nt.nt-tight{padding:9mm 11mm 7mm;line-height:1.4}
.sheet.nt.nt-tight .nt-hd{padding-bottom:6px;margin-bottom:5px}
.sheet.nt.nt-tight .nt-ttl{margin:10px 0 8px}
.sheet.nt.nt-tight .nt-sub{margin:10px 0 6px}
.sheet.nt.nt-tight .nt-ref{margin:2px 0 8px;padding:6px 10px;line-height:1.55}
.sheet.nt.nt-tight .nt-body{line-height:1.62;font-size:14px;min-height:0}
.sheet.nt.nt-tight .sg{margin-top:26px}
.sheet.nt.nt-tight .nt-ft{margin-top:12px;padding:6px 8px 4px}
/* স্বাক্ষর ও অনুলিপি একসাথে রাখা — একা কোনোটি পরের পাতায় যাবে না */
.sheet.nt .nt-end{break-inside:avoid;page-break-inside:avoid;margin-top:auto}
/* একাধিক পাতায় পূর্ণ বর্ডার ও সুন্দর ব্যালান্স */
.sheet.nt.nt-multi{box-decoration-break:clone;-webkit-box-decoration-break:clone;display:block;min-height:0}
.sheet.nt.nt-multi .nt-body{min-height:0;line-height:1.85}
.sheet.nt.nt-multi .nt-end{margin-top:24px}
@media print{
  .nsheet.pb{page-break-after:always;break-after:page}
  .nt-adv{display:none!important}
}`;
  document.head.appendChild(st);

  /* ===== মূল ওয়েবসাইটের প্রিন্টের জন্য ছাপার নকশা ===== */
  const PCSS = '@page{size:A4;margin:12mm}' + ntCss('#notice-print-root .sheet.nt') + `
@media print{#notice-print-root .sheet.nt{min-height:268mm}}`;
  const sgx = a => `<div class="sg">${a.map(([t, n, im, sub]) => `<div>${sgi(im)}<div class="ln"></div><b>${t}</b><small>${esc(n || '')}${sub ? '<br>' + esc(sub) : ''}</small></div>`).join('')}</div>`;
  const hdr = (logo, title) => `<div class="nt-hd"><div class="nt-lg">${logo}</div><div class="nt-c"><h2>${esc(S.cfg.school)}</h2><div class="s1">${esc(S.cfg.slogan)}</div><div class="s2">${esc(S.cfg.addr)}</div></div><div class="nt-sp"></div></div><div class="nt-ttl"><span>${title}</span></div>`;
  const liveLogo = () => (S.cfg.logo ? `<img src="${S.cfg.logo}">` : '');
  const FOOT = copyHtml(DEFAULT_COPY, 'num');
  function printTpl() {
    const lg = S.cfg.logo ? '<img src="{{logo}}">' : '';
    const sg = (t, n, tok, on) => `<div>${on ? `<img src="{{${tok}}}" style="display:block;margin:-40px auto 0;height:40px;max-width:150px;object-fit:contain;position:relative">` : ''}<div class="ln"></div><b>${t}</b><small>${esc(n || '')}</small></div>`;
    return `<div class="sheet nt">${hdr(lg, 'নোটিশ')}
<div class="nt-meta"><span data-memo><b>স্মারক নং:</b> {{memo}}</span><span><b>তারিখ:</b> {{date}}</span></div>
<div class="nt-sub"><b>বিষয়: {{title}}</b> <small data-cls>({{cls}})</small></div>
<div class="nt-body">{{bodyHtml}}</div>
<div class="sg">${sg('সহকারী প্রধান শিক্ষক', S.cfg.asst, 'asstSig', !!S.cfg.asstSig)}${sg('প্রধান শিক্ষক', S.cfg.head, 'headSig', !!S.cfg.headSig)}</div>
${FOOT}</div>`;
  }

  /* ডাইনামিক @page সাইজ (A4 বনাম Legal) */
  function setPageRule(mode) {
    let el = document.querySelector('#nt-page-css');
    if (!el) { el = document.createElement('style'); el.id = 'nt-page-css'; document.head.appendChild(el); }
    el.textContent = `@media print{@page{size:${mode === 'legal' ? 'legal' : 'A4'} portrait;margin:12mm}}`;
  }

  function activePageMode() {
    if (NC.mode == 'reg') return 'a4';
    const v = NC.list.find(n => n.id == NC.view);
    if (v) return v.pageMode || 'auto';
    if (NC.form) return NC.form.pageMode || 'auto';
    return 'auto';
  }

  async function nLoad() {
    try {
      const q = await COLL().get();
     NC.list = q.docs.map(d => ({ id: d.id, ...d.data() })).sort(byNew);
      /* যদি CO('notices') খালি থাকে, তবে publishedMeta/notices থেকে নিরাপদে পড়ে দেখাবে */
      if (!NC.list.length) {
        const pub = await DB.collection('publishedMeta').doc('notices').get();
        const pi = (pub.exists && pub.data().items) || [];
        if (pi.length) {
          NC.list = pi.map((x, idx) => ({
            id: String(x.id || Date.now() + idx),
            serial: x.serial || (pi.length - idx),
            memo: x.memo || '',
            date: x.date || tdy(),
            title: x.title || '',
            ref: x.ref || '',
            body: x.body || '',
            cat: x.cat || 'General',
            cls: norm(x.cls),
            inHouse: false,
            copy: x.copy !== undefined ? x.copy : DEFAULT_COPY,
            copyStyle: x.copyStyle || 'num',
            pageMode: x.pageMode || 'auto',
            cancelled: false
          })).sort((a, b) => (b.serial || 0) - (a.serial || 0));
          console.info('CO("notices") খালি ছিল; publishedMeta/notices থেকে ' + pi.length + 'টি নোটিশ দেখানো হচ্ছে।');
        }
      }
    } catch (e) {
      alert('নোটিশ রেজিস্টার আনা যায়নি: ' + e.message + (e.code == 'permission-denied' ? '\n(Firestore Rules-এ "notices" কালেকশনের অনুমতি লাগবে)' : ''));
    }
    NC.loaded = 1; NC.loading = 0; render();
  }
  async function nPub() {
    if (!OWN) return 'শুধু মালিক অ্যাকাউন্ট থেকে মূল ওয়েবসাইটে প্রকাশ হয়; রেজিস্টারে সেভ হয়েছে।';
    if (!NC.list.length) return '⚠ রেজিস্টার খালি! নিরাপত্তার জন্য মূল ওয়েবসাইট আপডেট করা হয়নি।';
    const mk = n => ({
      id: n.id,
      serial: n.serial,
      memo: n.memo || '',
      date: n.date,
      dateL: fdt(n.date),
      title: n.title,
      ref: n.ref || '',
      body: n.body,
      bodyHtml: refHtml(n.ref) + bodyHtml(n.body),
      cat: n.cat,
      cls: norm(n.cls),
      clsLabel: clsL(n.cls),
      copy: n.copy !== undefined ? n.copy : DEFAULT_COPY,
      copyStyle: n.copyStyle || 'num',
      pageMode: n.pageMode || 'auto'
    });
    const sign = { head: S.cfg.head || '', asst: S.cfg.asst || '', headSig: S.cfg.headSig || '', asstSig: S.cfg.asstSig || '' };
    let items = NC.list.filter(n => !n.cancelled && !n.inHouse).slice(0, 100).map(mk);
    const sz = o => new Blob([JSON.stringify(o)]).size, all = items.length;
    const mkPrint = () => ({ css: PCSS, tpl: printTpl(), logo: S.cfg.logo || '' });
    while (items.length > 5 && sz({ items, sign, print: mkPrint() }) > 900000) items = items.slice(0, Math.max(5, items.length - 10));
    const ref = DB.collection('publishedMeta').doc('notices');
    await ref.set({ items, sign, print: mkPrint(), updatedAt: Date.now() });
    const back = await ref.get(), bi = (back.exists && back.data().items) || [];
    const blankC = bi.filter(x => !String(x.body || '').trim()).length;
    return 'মূল ওয়েবসাইটেও প্রকাশ হয়েছে (' + bn(bi.length) + 'টি নোটিশ' + (items.length < all ? ', পুরোনো ' + bn(all - items.length) + 'টি জায়গার অভাবে বাদ' : '') + ').' + (blankC ? '\n⚠ ' + bn(blankC) + 'টি নোটিশের লেখা ফাঁকা পাওয়া গেছে!' : '');
  }

  function syncForm() {
    const t = document.querySelector('#ntitle'), r = document.querySelector('#nref'), b = document.querySelector('#nbody'), c = document.querySelector('#ncopy');
    if (NC.form && t) NC.form.title = t.value;
    if (NC.form && r) NC.form.ref = r.value;
    if (NC.form && b) NC.form.body = b.value;
    if (NC.form && c) NC.form.copy = c.value;
  }

  /* অনুলিপি কুইক-অ্যাড চিপ */
  window.nAddCopy = (txt) => {
    syncForm();
    const list = copyItems(NC.form.copy);
    if (!list.includes(txt)) list.push(txt);
    NC.form.copy = list.join('\n');
    const el = document.querySelector('#ncopy');
    if (el) el.value = NC.form.copy;
  };
  window.nClearCopy = () => {
    syncForm();
    NC.form.copy = '';
    const el = document.querySelector('#ncopy');
    if (el) el.value = '';
  };

  /* নির্বাচিত লেখার চারপাশে ** বা == বসানো */
  window.nWrap = (tok, sample) => {
    const el = document.querySelector('#nbody');
    syncForm();
    if (!el) return;
    const s = el.selectionStart || 0, e = el.selectionEnd || 0;
    const val = el.value, sel = val.slice(s, e) || sample;
    const next = val.slice(0, s) + tok + sel + tok + val.slice(e);
    NC.form.body = next;
    el.value = next;
    el.focus();
    el.setSelectionRange(s + tok.length, s + tok.length + sel.length);
  };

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
    if (on && copyItems(NC.form.copy).join('\n') === DEFAULT_COPY) NC.form.copy = INHOUSE_COPY;
    else if (!on && copyItems(NC.form.copy).join('\n') === INHOUSE_COPY) NC.form.copy = DEFAULT_COPY;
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

  window.nCopyStyle = async function (st, id) {
    if (id) {
      const n = NC.list.find(x => x.id == id);
      if (!n) return;
      n.copyStyle = st;
      try { await COLL().doc(id).update({ copyStyle: st }); } catch (e) { console.warn('copyStyle save failed:', e); }
      render();
    } else {
      syncForm();
      NC.form.copyStyle = st;
      render();
    }
  };

  window.nPageMode = async function (pm, id) {
    if (id) {
      const n = NC.list.find(x => x.id == id);
      if (!n) return;
      n.pageMode = pm;
      try { await COLL().doc(id).update({ pageMode: pm }); } catch (e) { console.warn('pageMode save failed:', e); }
      setPageRule(pm);
      render();
    } else {
      syncForm();
      NC.form.pageMode = pm;
      NC.prev = 1;
      setPageRule(pm);
      render();
    }
  };

  window.nIssue = async function () {
    syncForm();
    const f = NC.form; if (!f) return;
    if (!f.title.trim() || !f.body.trim()) return alert('বিষয় ও নোটিশের লেখা দিন');
    if (!f.inHouse && !norm(f.cls).length) return alert('অন্তত একটি শ্রেণি নির্বাচন করুন');
    const serial = nextSerial(f.date);
    let memo = '';
    if (f.memoMode == 'auto') memo = autoMemo(f.date, serial);
    else if (f.memoMode == 'manual') { memo = (f.memo || '').trim(); if (!memo) return alert('স্মারক নম্বর লিখুন (অথবা "স্মারক নম্বর থাকবে না" বেছে নিন)'); }
    const id = String(Date.now()), rec = {
      id,
      serial,
      memo,
      date: f.date,
      title: f.title.trim(),
      ref: (f.ref || '').trim(),
      body: f.body.trim(),
      cat: f.cat,
      cls: f.inHouse ? [] : norm(f.cls),
      inHouse: !!f.inHouse,
      copy: copyItems(f.copy).join('\n'),
      copyStyle: f.copyStyle || 'num',
      pageMode: f.pageMode || 'auto',
      by: (ME && ME.email) || '',
      at: Date.now(),
      cancelled: false
    };
    try {
      await COLL().doc(id).set(rec);
      NC.list.unshift(rec); NC.list.sort(byNew); NC.year = yr4(rec.date);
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

/* একটি নোটিশের ছাপার পাতা */
  function sheet(n, pg) {
    const copyTxt = n.copy !== undefined ? String(n.copy).trim() : DEFAULT_COPY;
    const ft = copyHtml(copyTxt, n.copyStyle || 'num');
    const pm = pg ? 'auto' : (n.pageMode || 'auto');
    return `<div class="sheet nsheet nt pb" data-pm="${pm}">${hdr(liveLogo(), n.inHouse ? 'ইন-হাউস নোটিশ' : 'নোটিশ')}
<div class="nt-meta"><span>${n.memo ? '<b>স্মারক নং:</b> ' + esc(n.memo) : ''}</span><span><b>তারিখ:</b> ${fdt(n.date)}</span></div>
${n.cancelled ? '<div class="nt-can">[ বাতিলকৃত নোটিশ ]</div>' : ''}
<div class="nt-sub"><b>বিষয়: ${esc(n.title)}</b> <small>(${targetL(n)})</small></div>
${refHtml(n.ref)}
<div class="nt-body">${bodyHtml(n.body)}</div>
<div class="nt-end">${sgx([['সহকারী প্রধান শিক্ষক', S.cfg.asst, S.cfg.asstSig], ['প্রধান শিক্ষক', S.cfg.head, S.cfg.headSig]])}${ft}</div>
${pg ? `<div class="nt-pg">পৃষ্ঠা ${bn(pg.n)} / ${bn(pg.t)}</div>` : ''}</div>`;
  }

  /* রেজিস্টার: কভার পাতা + সূচি পাতা(গুলো) + প্রতিটি নোটিশ আলাদা পাতায়, পৃষ্ঠা নম্বরসহ */
  function regHtml() {
   const rows = NC.list.filter(n => yr4(n.date) === NC.year).sort((a, b) => a.serial - b.serial), PER = 14;
    const C = Math.max(1, Math.ceil(rows.length / PER)), T = 1 + C + rows.length, live = rows.filter(n => !n.cancelled).length;
    const sg = sgx([['রেজিস্টার রক্ষণাবেক্ষণকারী', PR().name, PR().sig, PR().desig == null ? PREP_DESIG : PR().desig], ['সহকারী প্রধান শিক্ষক', S.cfg.asst, S.cfg.asstSig], ['প্রধান শিক্ষক', S.cfg.head, S.cfg.headSig]]);
    const y1 = rows.length ? rows[0].date.slice(0, 4) : S.cfg.year, y2 = rows.length ? rows[rows.length - 1].date.slice(0, 4) : S.cfg.year;
    const yr = bn(NC.year);
    const info = [['ক্রমিক নম্বর', rows.length ? bn(rows[0].serial) + ' থেকে ' + bn(rows[rows.length - 1].serial) : '—'], ['সময়কাল', rows.length ? fdt(rows[0].date) + ' – ' + fdt(rows[rows.length - 1].date) : '—'], ['মোট নোটিশ', bn(rows.length) + ' টি (বলবৎ ' + bn(live) + ', বাতিল ' + bn(rows.length - live) + ')'], ['মোট পৃষ্ঠা', bn(T)]];
    if (S.cfg.eiin) info.unshift(['EIIN', bn(S.cfg.eiin)]);
    let h = `<div class="sheet nsheet nt pb" data-pm="a4"><div class="cv">
<div><div class="cv-lg">${liveLogo()}</div><div class="cv-sch">${esc(S.cfg.school)}</div><div class="cv-s1">${esc(S.cfg.slogan)}</div><div class="cv-s2">${esc(S.cfg.addr)}</div></div>
<div><div class="orn">❖</div><div class="cv-ttl">নোটিশ রেজিস্টার</div><div class="cv-bk">বহি</div><div class="cv-yr">শিক্ষাবর্ষ ${yr}</div>
<table class="cvi">${info.map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table></div>
${sg}</div></div>`;
    for (let p = 0; p < C; p++) {
      const ch = rows.slice(p * PER, (p + 1) * PER);
      h += `<div class="sheet nsheet nt pb" data-pm="a4">${hdr(liveLogo(), 'নোটিশ রেজিস্টার – সূচি')}${p == 0 ? `<div class="sum"><span>মোট নোটিশ: ${bn(rows.length)}</span><span>বলবৎ: ${bn(live)}</span><span>বাতিল: ${bn(rows.length - live)}</span></div>` : ''}
<div style="flex:1"><table class="rg"><tr><th>ক্রমিক</th><th>স্মারক নং</th><th>তারিখ</th><th>বিষয়</th><th>প্রাপক / শ্রেণি</th><th>অবস্থা</th><th>পৃষ্ঠা</th><th class="np">কাজ</th></tr>${ch.map((n, k) => `<tr${n.cancelled ? ' style="color:#c0392b"' : ''}><td>${bn(n.serial)}</td><td>${esc(n.memo || '—')}</td><td>${fdt(n.date)}</td><td class="l">${esc(n.title)}</td><td>${n.inHouse ? 'ইন-হাউস (শিক্ষক)' : clsL(n.cls)}</td><td>${n.cancelled ? 'বাতিল: ' + esc(n.cancelReason || '') : 'বলবৎ'}</td><td>${bn(2 + C + p * PER + k)}</td><td class="np"><button class="btn s" onclick="nShow('${n.id}')">খুলুন</button>${n.cancelled ? '' : ' <button class="btn s r" onclick="nCancel(\'' + n.id + '\')">বাতিল</button>'}</td></tr>`).join('') || '<tr><td colspan="8">এখনো কোনো নোটিশ নেই</td></tr>'}</table></div>
${p == C - 1 ? sg : ''}<div class="nt-pg">পৃষ্ঠা ${bn(p + 2)} / ${bn(T)}</div></div>`;
    }
    return h + rows.map((n, i) => sheet(n, { n: 2 + C + i, t: T })).join('');
  }

  /* ===== A4 ও Legal উচ্চতা মেপে স্মার্ট পরামর্শ কার্ড তৈরি ===== */
  function measureHeight(el, widthPx) {
    const c = el.cloneNode(true);
    c.style.cssText = `position:fixed;left:-99999px;top:0;width:${widthPx}px;max-width:none;margin:0;min-height:0;zoom:1;visibility:hidden;pointer-events:none;`;
    document.body.appendChild(c);
    const h = c.scrollHeight;
    c.remove();
    return h;
  }

  function updateFitAdvice() {
    const box = document.querySelector('#n-fit-msg');
    const el = document.querySelector('.nsheet');
    if (!box || !el) return;
    const mm = 96 / 25.4;
    const hA4 = measureHeight(el, 186 * mm);
    const hLg = measureHeight(el, 191.9 * mm);
    const phA4 = 273 * mm * 0.985;
    const phLg = 331.6 * mm * 0.985;
    const zA4 = Math.min(1, phA4 / hA4);
    const zLg = Math.min(1, phLg / hLg);
    const pA4 = Math.round(zA4 * 100);
    const pLg = Math.round(zLg * 100);
    const pm = box.getAttribute('data-pm') || 'auto';
    const id = box.getAttribute('data-id') || '';
    const arg = id ? `,'${id}'` : '';
    const btn = (m, lbl) => `<button class="btn s${pm === m ? ' act' : ''}" onclick="nPageMode('${m}'${arg})">${lbl}</button>`;

    let cls = 'ok', msg = '';
    if (zA4 >= 0.84) {
      msg = `✔ <b>A4 এক পাতাতেই সুন্দরভাবে বসবে</b> (লেখার স্পষ্টতা প্রায় ${bn(pA4)}%)।`;
    } else if (zA4 >= MIN_ZOOM) {
      cls = 'warn';
      msg = `ℹ নোটিশটি কিছুটা বড় — <b>A4 এক পাতায়</b> দিলে লেখা সামান্য ছোট হবে (প্রায় ${bn(pA4)}%)। আরও স্পষ্ট চাইলে <b>Legal (১ পাতা)</b> বেছে নিতে পারেন (প্রায় ${bn(pLg)}%)।`;
    } else if (zLg >= MIN_ZOOM) {
      cls = 'warn';
      msg = `⚠ <b>পরামর্শ:</b> এই নোটিশটি A4 এক পাতায় দিলে লেখা অনেক ছোট হয়ে যাবে (প্রায় ${bn(pA4)}%, পড়তে কষ্ট হবে)। সৌন্দর্য ও স্পষ্টতার জন্য <b>Legal (১ পাতা)</b> (প্রায় ${bn(pLg)}%) অথবা <b>A4 (২ পাতা)</b> বেছে নিন।`;
    } else {
      cls = 'warn';
      msg = `⚠ <b>পরামর্শ:</b> নোটিশটি বেশ বড় — A4 (${bn(pA4)}%) এমনকি Legal (${bn(pLg)}%) এক পাতাতেও লেখা ছোট হয়ে যাবে। সবচেয়ে সুন্দর ও স্পষ্ট দেখাবে <b>A4 (২ পাতা / একাধিক পাতা)</b> নির্বাচন করলে।`;
    }
    box.className = 'nt-adv ' + cls;
    box.innerHTML = `${msg}<div class="adv-btns">${btn('a4', 'A4 — ১ পাতা')}${btn('legal', 'Legal — ১ পাতা')}${btn('a4-2', 'A4 — একাধিক পাতা (স্পষ্ট)')}</div>`;
  }

  window.vNotice = function () {
    if (!NC.loaded && !NC.loading) { NC.loading = 1; nLoad(); }
    if (!NC.form) NC.form = blank();
    const f = NC.form, v = NC.list.find(n => n.id == NC.view);
    setPageRule(activePageMode());
    let h = `<div class="card"><h3>📢 নোটিশ ও অনলাইন রেজিস্টার</h3><div class="g"><div><label>দেখুন</label><select onchange="nMode(this.value)">${opts({ new: 'নতুন নোটিশ লিখুন', reg: 'নোটিশ রেজিস্টার (অনলাইন বই)' }, NC.mode)}</select></div></div></div>`;
    if (!NC.loaded) return h + '<div class="card">রেজিস্টার লোড হচ্ছে…</div>';
    if (NC.mode == 'reg') {
     const years = [...new Set([yr4(), ...NC.list.map(x => yr4(x.date))])];
const n = NC.list.filter(x => yr4(x.date) === NC.year).length, C = Math.max(1, Math.ceil(n / 14));
h += `<div class="card"><label>কোন বছরের রেজিস্টার</label><select onchange="nYear(this.value)">${opts(Object.fromEntries(years.map(y => [y, bn(y)])), NC.year)}</select></div>`;
      return h + `<div class="card"><button class="btn" onclick="print()">🖨 রেজিস্টার ও সব নোটিশ প্রিন্ট / PDF (${bn(1 + C + n)} পৃষ্ঠা)</button> <button class="btn" onclick="nRepub()">🌐 ওয়েবসাইটে আবার প্রকাশ (স্বাক্ষর ও নকশাসহ)</button><br><small>প্রিন্ট দিলে আগে কভার পাতা, তারপর সূচি (${bn(C)}টি পাতা), তারপর প্রতিটি নোটিশ আলাদা পাতায় পৃষ্ঠা নম্বরসহ আসে। ক্রমিক নম্বর স্বয়ংক্রিয়; কোনো নোটিশ মোছা যায় না।</small></div>` + regHtml();
    }
    h += `<div class="card"><h3>নতুন নোটিশ</h3><div class="g"><div><label>ইস্যুর তারিখ</label><input type="date" value="${esc(f.date)}" onchange="nSet('date',this.value);render()"></div><div><label>ধরন (ওয়েবসাইটের ফিল্টার)</label><select ${f.inHouse ? 'disabled ' : ''}onchange="nSet('cat',this.value)">${opts(CATS, f.cat)}</select></div></div>
    <div style="margin-top:10px;padding:8px 10px;border:1px solid var(--pri);border-radius:6px"><label style="display:flex;gap:8px;align-items:center;font-size:14px;color:var(--fg);cursor:pointer;margin:0"><input type="checkbox" style="width:auto;accent-color:var(--pri)"${f.inHouse ? ' checked' : ''} onchange="nInHouse(this.checked)"><span><b>ইন-হাউস নোটিশ</b> (শুধুমাত্র শিক্ষকদের জন্য — ছাত্রছাত্রী বা মূল ওয়েবসাইটে যাবে না)</span></label></div>
${f.inHouse ? '' : `<div style="margin-top:10px"><label>কোন কোন শ্রেণির জন্য <b style="color:var(--pri)">(নির্বাচিত: ${clsL(f.cls)})</b></label>
<div style="display:flex;flex-wrap:wrap;gap:6px;margin:4px 0"><button class="btn s" onclick="nPre('all')">সব শ্রেণি</button><button class="btn s" onclick="nPre('pri')">১–৫</button><button class="btn s" onclick="nPre('sec')">মাধ্যমিক ৬–১০</button><button class="btn s" onclick="nPre('jun')">৬–৮</button><button class="btn s" onclick="nPre('top')">৯–১০</button><button class="btn s r" onclick="nPre('none')">সব মুছুন</button></div>
<div class="g2">${ALL.map(i => `<label style="display:flex;gap:6px;align-items:center;font-size:14px;color:var(--fg)"><input type="checkbox" style="width:auto"${norm(f.cls).includes(i) ? ' checked' : ''} onchange="nCls(${i},this.checked)"> শ্রেণি ${bn(i)}</label>`).join('')}</div></div>`}
<div class="g" style="margin-top:10px"><div><label>স্মারক নম্বর</label><select onchange="nMemoMode(this.value)">${opts({ auto: 'স্বয়ংক্রিয় (ডিফল্ট)', manual: 'নিজে লিখব', none: 'স্মারক নম্বর থাকবে না' }, f.memoMode)}</select></div>${f.memoMode == 'manual' ? `<div><label>স্মারক নম্বর লিখুন</label><input value="${esc(f.memo)}" placeholder="যেমন: পিজেএস/২০২৬/১২৫" onchange="nSet('memo',this.value)"></div>` : f.memoMode == 'auto' ? `<div><label>স্বয়ংক্রিয় নম্বর (ইস্যুর সময় বসবে)</label><input disabled value="${esc(autoMemo(f.date, nextSerial(f.date)))}"></div>` : ''}</div>
<label style="margin-top:10px">বিষয় (শিরোনাম)</label><input id="ntitle" value="${esc(f.title)}" onchange="nSet('title',this.value)">
<label style="margin-top:10px">সূত্র <small>(ঐচ্ছিক — মাউশি / মন্ত্রণালয় / বোর্ডের স্মারক নং; ছাপার পাতায় হাইলাইট বক্সে দেখাবে)</small></label>
<textarea id="nref" rows="2" onchange="nSet('ref',this.value)" placeholder="যেমন: মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তরের স্মারক নং: ৩৭.০২.০০০০..., তারিখ: ...">${esc(f.ref || '')}</textarea>
<label style="margin-top:10px">নোটিশের লেখা</label><textarea id="nbody" rows="9" onchange="nSet('body',this.value)">${esc(f.body)}</textarea>
<div class="nt-bar">
  <button class="btn s" onclick="nTbl()">➕ ছক যোগ করুন</button>
  <button class="btn s" onclick="nWrap('==','হাইলাইট লেখা')">🖍 হাইলাইট</button>
  <button class="btn s" onclick="nWrap('**','গুরুত্বপূর্ণ লেখা')"><b>B</b> বোল্ড</button>
  <button class="btn s" onclick="nPrev()">👁 প্রিভিউ ও পেজ পরামর্শ</button>
</div>
<small>ছক করতে লাইনের শুরুতে | দিন (দ্বিতীয় লাইনে |---|---| দিলে প্রথম লাইন শিরোনাম-সারি হয়)। লেখা সিলেক্ট করে <b>হাইলাইট</b> বা <b>বোল্ড</b> চাপলে চিহ্ন বসে যাবে।</small>
<div class="nt-cbox">
  <div class="g">
    <div><label>অনুলিপি <small>(প্রতিটি লাইন আলাদা পয়েন্ট হবে; ফাঁকা রাখলে ছাপায় আসবে না)</small></label></div>
    <div><label>দেখানোর ধরন</label><select onchange="nCopyStyle(this.value)">${opts(COPY_STYLES, f.copyStyle || 'num')}</select></div>
  </div>
  <textarea id="ncopy" rows="4" onchange="nSet('copy',this.value)" placeholder="প্রতি লাইনে একটি করে প্রাপক লিখুন...">${esc(f.copy)}</textarea>
  <div class="nt-chips">
    ${COPY_PRESETS.map(p => `<button type="button" onclick="nAddCopy('${p}')">➕ ${p}</button>`).join('')}
    <button type="button" style="color:#c0392b;border-color:#e5a9a3" onclick="nClearCopy()">✕ সব মুছুন</button>
  </div>
  <small>৪টি বা তার বেশি অনুলিপি থাকলে কাগজের সৌন্দর্যের জন্য স্বয়ংক্রিয়ভাবে ২ কলামে সাজিয়ে ছাপা হবে।</small>
</div>
<div class="g" style="margin-top:10px"><div><label>পেজ সাইজ / লেআউট</label><select onchange="nPageMode(this.value)">${opts(PAGE_MODES, f.pageMode || 'auto')}</select></div></div>
<p style="font-size:13px">${S.cfg.headSig ? '✔' : '⚠'} প্রধান শিক্ষকের স্বাক্ষর ${S.cfg.headSig ? 'পাওয়া গেছে' : 'আপলোড করা নেই (রুটিন ও সেটিংস → শিক্ষকদের নাম ও স্বাক্ষর)'} &nbsp; ${S.cfg.asstSig ? '✔' : '⚠'} সহকারী প্রধান শিক্ষকের স্বাক্ষর ${S.cfg.asstSig ? 'পাওয়া গেছে' : 'আপলোড করা নেই'}</p>
<p><button class="btn" onclick="nIssue()">✔ ইস্যু করুন ও রেজিস্টারে তুলুন</button> <small>${f.inHouse ? 'ইস্যু করলে শুধু রেজিস্টারে উঠবে ও ছাপার পাতা নিচে আসবে (ওয়েবসাইটে প্রকাশ হবে না)।' : 'ইস্যু করলে প্রধান ও সহকারী প্রধান শিক্ষকের স্বাক্ষরসহ ছাপার পাতা নিচে আসবে এবং মূল ওয়েবসাইটে প্রকাশ হবে।'}</small></p></div>`;
    if (NC.prev && (f.title || f.body)) {
      const memo = f.memoMode == 'auto' ? autoMemo(f.date, nextSerial(f.date)) : f.memoMode == 'manual' ? f.memo : '';
      h += `<div class="card"><b>প্রিভিউ</b> <small>(ইস্যুর আগে কেমন দেখাবে)</small><div id="n-fit-msg" class="nt-adv" data-pm="${esc(f.pageMode || 'auto')}">পাতার মাপ যাচাই হচ্ছে…</div></div>` + sheet({ title: f.title, ref: f.ref, body: f.body, date: f.date, cls: f.cls, inHouse: f.inHouse, copy: f.copy, copyStyle: f.copyStyle, memo, pageMode: f.pageMode });
    }
    if (v) h += `<div class="card"><div class="g"><div><label>কপির সংখ্যা (সব শ্রেণির জন্য)</label><input type="number" min="1" max="60" value="${NC.copies}" onchange="nCop(this.value)"></div><div><label>অনুলিপির ধরন</label><select onchange="nCopyStyle(this.value,'${v.id}')">${opts(COPY_STYLES, v.copyStyle || 'num')}</select></div><div><label>পেজ সাইজ / লেআউট</label><select onchange="nPageMode(this.value,'${v.id}')">${opts(PAGE_MODES, v.pageMode || 'auto')}</select></div><div><label>&nbsp;</label><button class="btn" onclick="print()">🖨 প্রিন্ট (${bn(NC.copies)} কপি)</button></div></div><div id="n-fit-msg" class="nt-adv" data-pm="${esc(v.pageMode || 'auto')}" data-id="${v.id}">পাতার মাপ যাচাই হচ্ছে…</div></div>` + Array.from({ length: NC.copies }, () => sheet(v)).join('');
    if ((NC.prev && (f.title || f.body)) || v) requestAnimationFrame(() => requestAnimationFrame(updateFitAdvice));
    return h;
  };

  /* প্রিন্টের আগে প্রতিটি পাতা সুন্দরভাবে আঁটিয়ে নেওয়া */
 function nFit(on) {
    const L = document.querySelectorAll('.nsheet');
    L.forEach(e => {
      e.classList.remove('nt-tight', 'nt-multi');
      e.style.zoom = ''; e.style.width = ''; e.style.maxWidth = '';
      e.style.margin = ''; e.style.pageBreakAfter = ''; e.style.minHeight = '';
    });
    if (!on) return;
    setPageRule(activePageMode());
    const mm = 96 / 25.4;
    const calcZoom = (e, pw, ph) => {
      let z = 1;
      for (let k = 0; k < 6; k++) {
        e.style.zoom = ''; e.style.minHeight = ''; e.style.width = (pw / z) + 'px';
        const h = e.scrollHeight, nz = Math.min(1, ph / h * 0.99);
        if (Math.abs(nz - z) < 0.002) return nz;
        z = nz;
      }
      return z;
    };
    L.forEach((e, i) => {
      const pm = e.getAttribute('data-pm') || 'auto';
      const isLegal = pm === 'legal';
      const pw = (isLegal ? 191.9 : 186) * mm;
      const ph = (isLegal ? 331.6 : 273) * mm * 0.985;
      e.style.maxWidth = 'none';
      e.style.margin = '0';

      // জোরপূর্বক একাধিক পাতা (a4-2)
      if (pm === 'a4-2') {
        e.classList.add('nt-multi');
        e.style.width = pw + 'px';
        e.style.zoom = '1';
        if (i == L.length - 1) e.style.pageBreakAfter = 'auto';
        return;
      }

      // ধাপ ১: স্বাভাবিক স্পেসিংয়ে ১ পাতায় বসে কি না দেখুন
      let z = calcZoom(e, pw, ph);
      if (z >= 0.88) {
        e.style.width = (pw / z) + 'px';
        e.style.zoom = z;
        e.style.minHeight = (ph / z) + 'px';
        if (i == L.length - 1) e.style.pageBreakAfter = 'auto';
        return;
      }

      // ধাপ ২: সামান্য বড় হলে লেখা ছোট না করে আগে ফাঁকা জায়গা কমান (nt-tight)
      e.classList.add('nt-tight');
      z = calcZoom(e, pw, ph);
      if (z >= MIN_ZOOM) {
        e.style.width = (pw / z) + 'px';
        e.style.zoom = z;
        e.style.minHeight = (ph / z) + 'px';
        if (i == L.length - 1) e.style.pageBreakAfter = 'auto';
        return;
      }

      // ধাপ ৩: সত্যিই অনেক বড় হলে ২ পাতায় নিন, তবে প্রতি পাতায় পূর্ণ বর্ডারসহ
      e.classList.remove('nt-tight');
      e.classList.add('nt-multi');
      e.style.width = pw + 'px';
      e.style.zoom = '1';
      e.style.minHeight = '0';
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
