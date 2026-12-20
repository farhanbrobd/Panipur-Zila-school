/* idcard.js — শিক্ষার্থী আইডি কার্ড (CR80 পোর্ট্রেট ৫৪×৮৫.৬ মিমি, ১ম–১০ম শ্রেণি)
   ব্যবহার: index.html-এ notice.js-এর পরে যোগ করুন: <script src="idcard.js"></script>
- ১ম থেকে ১০ম শ্রেণি পর্যন্ত সকল শিক্ষার্থীর আইডি কার্ড (৯ম–১০ম বিভাগসহ)
- ছবি, রক্তের গ্রুপ, মোবাইল শিক্ষার্থীর ডকুমেন্টে সেভ হবে
- প্রধান শিক্ষক ও সহকারী প্রধান শিক্ষক—দুজনের নাম, পদবি ও স্বাক্ষর আপলোডের সুবিধা
- A4 পাতায় প্রতি সারিতে একজনের সামনে+পেছন, এক পাতায় ৩ জন */
(() => {
  if (window.__idcard) return;
  window.__idcard = 1;
  const KEYS = ['photo', 'blood', 'mobile'];

  /* নতুন তিনটি ঘর শিক্ষার্থীর ডকুমেন্টে সেভ হওয়ার জন্য */
  const d0 = window.docOf;
  if (typeof d0 === 'function') {
    window.docOf = function (st) {
      const d = d0.apply(this, arguments);
      KEYS.forEach(k => { if (st[k] !== undefined && st[k] !== '') d[k] = st[k]; });
      return d;
    };
  }

  const css = document.createElement('style');
  css.textContent = `
.id-cfg{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:10px;padding:10px;border:1px solid #d9def0;border-radius:8px;background:#f8f9fe}
.id-cfg label{display:block;font-size:12px;font-weight:600;color:#1d2a78;margin-bottom:3px}
.id-cfg input[type="text"],.id-cfg input:not([type]){width:100%;box-sizing:border-box}
.id-sig-prev{height:24px;margin-top:4px;display:block;object-fit:contain;background:#fff;border:1px dashed #c9cfe6;padding:2px;border-radius:4px}
.idrow{display:flex;gap:7mm;justify-content:center;flex-wrap:wrap;margin:14px 0}
.idc{width:54mm;height:85.6mm;border-radius:3.5mm;position:relative;overflow:hidden;background:#fff;color:#1b1f33;font-family:'Hind Siliguri','Noto Serif Bengali',sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.18);flex:none;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.idc *{box-sizing:border-box}

/* Front Side */
.idf{background:linear-gradient(180deg,#ffffff 52%,#f1f4ff 100%);border:.35mm solid #d7dcf0}
.idf .top{height:29mm;background:linear-gradient(135deg,#132266 0%,#2841b0 60%,#5f34b8 100%);border-radius:0 0 50% 50%/0 0 6.5mm 6.5mm;box-shadow:0 .8mm 0 #c9a24a;color:#fff;text-align:center;padding:2.6mm 2.5mm 0}
.idf .lg{width:8.5mm;height:8.5mm;border-radius:50%;background:#fff;margin:0 auto .9mm;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 .4mm 1.5mm rgba(0,0,0,.25);font-size:4.2mm}
.idf .lg img{max-width:100%;max-height:100%;object-fit:contain}
.idf .sn{font-size:3.1mm;font-weight:700;line-height:1.18;letter-spacing:.05mm}
.idf .sl{font-size:1.8mm;opacity:.9;margin-top:.3mm}
.idf .ph{position:absolute;top:20mm;left:50%;transform:translateX(-50%);width:24mm;height:29mm;border:.85mm solid #c9a24a;border-radius:2.4mm;background:#eef1fa;overflow:hidden;box-shadow:0 1mm 2.8mm rgba(0,0,0,.22);display:flex;align-items:center;justify-content:center;font-size:2.3mm;color:#778}
.idf .ph img{width:100%;height:100%;object-fit:cover}
.idf .bd{position:absolute;top:51mm;left:0;right:0;text-align:center;padding:0 2.8mm}
.idf .nm{font-size:3.9mm;font-weight:700;color:#132266;line-height:1.22;max-height:9.6mm;overflow:hidden}
.idf .cl{display:inline-block;font-size:2.55mm;font-weight:600;color:#1d2a78;background:#e8edff;border:.2mm solid #c3cef5;border-radius:3mm;padding:.5mm 2.6mm;margin-top:1.1mm}
.idf .meta{display:flex;justify-content:center;align-items:center;gap:1.5mm;margin-top:1.4mm;flex-wrap:wrap}
.idf .no{display:inline-block;padding:.55mm 2.8mm;border-radius:4mm;background:#132266;color:#fff;font-size:2.35mm;font-weight:600;letter-spacing:.15mm}
.idf .bgtag{display:inline-block;padding:.55mm 2mm;border-radius:4mm;background:#b91c1c;color:#fff;font-size:2.2mm;font-weight:700}

/* Back Side */
.idb{background:#fff;border:.35mm solid #d7dcf0}
.idb .hd{height:9.2mm;background:linear-gradient(135deg,#132266 0%,#2841b0 60%,#5f34b8 100%);color:#fff;text-align:center;font-weight:700;font-size:3mm;display:flex;align-items:center;justify-content:center;box-shadow:0 .7mm 0 #c9a24a;letter-spacing:.15mm}
.idb .in{padding:3.2mm 3.4mm 0}
.idb .r{display:grid;grid-template-columns:14.5mm 2mm 1fr;align-items:start;border-bottom:.2mm dotted #bfc6dc;padding:1.05mm 0;font-size:2.35mm;line-height:1.28}
.idb .r .k{color:#4b5563;font-weight:600}
.idb .r .c{color:#4b5563;text-align:center}
.idb .r .v{font-weight:600;color:#111827;word-break:break-word}
.idb .vl{position:absolute;left:3.4mm;right:3.4mm;bottom:23.5mm;background:#f4f6ff;border:.2mm solid #d5dcf5;border-radius:1.4mm;padding:.7mm 2mm;text-align:center;font-size:2.15mm;font-weight:600;color:#132266}

/* Dual Signatures */
.idb .sgs{position:absolute;left:2.4mm;right:2.4mm;bottom:8mm;display:grid;grid-template-columns:1fr 1fr;gap:2.5mm;text-align:center;align-items:end}
.idb .sgb{display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.idb .sgb .simg{height:7.5mm;display:flex;align-items:flex-end;justify-content:center;width:100%}
.idb .sgb .simg img{max-height:7.5mm;max-width:21mm;object-fit:contain;display:block}
.idb .sgb i{display:block;width:100%;border-top:.25mm solid #222;margin:.4mm 0 .45mm}
.idb .sgb .snm{font-size:1.85mm;font-weight:700;color:#111827;line-height:1.15;min-height:2.1mm}
.idb .sgb .stl{font-size:1.8mm;font-weight:600;color:#1d2a78;line-height:1.15}

/* Shared Footer */
.idf .ft,.idb .ft{position:absolute;left:0;right:0;bottom:0;height:6.6mm;background:linear-gradient(90deg,#a67c00,#e6c35c,#a67c00);color:#132266;text-align:center;font-weight:700;font-size:2.45mm;display:flex;align-items:center;justify-content:center}
.idb .ft{font-size:1.8mm;font-weight:600;padding:0 2mm;line-height:1.15}

@media print{
  @page{size:A4 portrait;margin:8mm}
  .idrow{margin:0 auto 3.5mm;break-inside:avoid;page-break-inside:avoid}
  .idc{box-shadow:none;outline:.2mm solid #999}
}`;
  document.head.appendChild(css);

  /* ১ম থেকে ১০ম শ্রেণি নিশ্চিত করা (মূল অ্যাপে ১–৫ থাকলেও এখানে ১–১০ দেখাবে) */
  const CLS_NAMES = {
    '1': '১ম শ্রেণি', '2': '২য় শ্রেণি', '3': '৩য় শ্রেণি', '4': '৪র্থ শ্রেণি', '5': '৫ম শ্রেণি',
    '6': '৬ষ্ঠ শ্রেণি', '7': '৭ম শ্রেণি', '8': '৮ম শ্রেণি', '9': '৯ম শ্রেণি', '10': '১০ম শ্রেণি'
  };
  function allClasses() {
    const out = {};
    try {
      const base = typeof CLA === 'function' ? CLA() : null;
      if (base && typeof base === 'object' && !Array.isArray(base)) {
        Object.assign(out, base);
      }
    } catch (_) {}
    Object.keys(CLS_NAMES).forEach(k => { if (!out[k]) out[k] = CLS_NAMES[k]; });
    return out;
  }

  /* ৬ষ্ঠ–১০ম শ্রেণির শিক্ষার্থীসহ নিরাপদ তালিকা */
  function idStudents() {
    const cls = String(V.cls || '1');
    return (S.students || [])
      .filter(s => String(s.cls) === cls)
      .sort((a, b) => (parseInt(a.roll, 10) || 0) - (parseInt(b.roll, 10) || 0));
  }

  const DIV_FALLBACK = { sci: 'বিজ্ঞান', hum: 'মানবিক', bus: 'ব্যবসায় শিক্ষা', com: 'ব্যবসায় শিক্ষা' };
  const divLabel = d => {
    if (!d) return '';
    if (typeof DIV === 'object' && DIV && DIV[d]) return DIV[d];
    return DIV_FALLBACK[d] || d;
  };

  const toBn = x => (typeof bn === 'function' ? bn(x) : String(x ?? ''));
  const safeEsc = x => (typeof esc === 'function' ? esc(x ?? '') : String(x ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));
  const fmtDate = x => (typeof fdt === 'function' ? fdt(x) : x);

  const idNo = s => (S.cfg.pre || 'PZ') + '-' + toBn(S.cfg.year || '') + '-' + toBn(String(s.cls).padStart(2, '0')) + toBn(String(s.roll).padStart(3, '0'));
  const valid = () => S.cfg.idValid || 'ডিসেম্বর ' + toBn(S.cfg.year || '');

  function card(s) {
    const lg = S.cfg.logo ? `<img src="${S.cfg.logo}">` : '🏫';
    const clsNum = parseInt(s.cls, 10) || 0;
    const dTxt = clsNum >= 9 && s.div ? ` (${divLabel(s.div)})` : '';
    const schoolName = S.cfg.school || 'পানিপুর জেলা স্কুল';
    const front = `<div class="idc idf">
  <div class="top">
    <div class="lg">${lg}</div>
    <div class="sn">${safeEsc(schoolName)}</div>
    <div class="sl">${safeEsc(S.cfg.slogan || '')}</div>
  </div>
  <div class="ph">${s.photo ? `<img src="${s.photo}">` : 'ছবি'}</div>
  <div class="bd">
    <div class="nm">${safeEsc(s.name) || 'নামহীন'}</div>
    <div class="cl">শ্রেণি: ${toBn(s.cls)}${safeEsc(dTxt)} • রোল: ${toBn(s.roll)}</div>
    <div class="meta">
      <span class="no">${idNo(s)}</span>
      ${s.blood ? `<span class="bgtag">${safeEsc(s.blood)}</span>` : ''}
    </div>
  </div>
  <div class="ft">শিক্ষার্থী পরিচয়পত্র</div>
</div>`;

    const R = (a, b) => `<div class="r"><span class="k">${a}</span><span class="c">:</span><span class="v">${b || '—'}</span></div>`;
    const headName = S.cfg.headName || '';
    const headTitle = S.cfg.headTitle || 'প্রধান শিক্ষক';
    const asstName = S.cfg.asstName || '';
    const asstTitle = S.cfg.asstTitle || 'সহকারী প্রধান শিক্ষক';

    const back = `<div class="idc idb">
  <div class="hd">শিক্ষার্থীর তথ্য</div>
  <div class="in">
    ${R('পিতা', safeEsc(s.father))}
    ${R('মাতা', safeEsc(s.mother))}
    ${R('জন্ম তারিখ', s.dob ? fmtDate(s.dob) : '')}
    ${R('রক্তের গ্রুপ', safeEsc(s.blood))}
    ${R('মোবাইল', s.mobile ? toBn(s.mobile) : '')}
    ${R('ঠিকানা', safeEsc(s.addr))}
  </div>
  <div class="vl">মেয়াদ: ${safeEsc(valid())}</div>
  <div class="sgs">
    <div class="sgb">
      <div class="simg">${S.cfg.asstSig ? `<img src="${S.cfg.asstSig}">` : ''}</div>
      <i></i>
      <div class="snm">${safeEsc(asstName)}</div>
      <div class="stl">${safeEsc(asstTitle)}</div>
    </div>
    <div class="sgb">
      <div class="simg">${S.cfg.headSig ? `<img src="${S.cfg.headSig}">` : ''}</div>
      <i></i>
      <div class="snm">${safeEsc(headName)}</div>
      <div class="stl">${safeEsc(headTitle)}</div>
    </div>
  </div>
  <div class="ft">কার্ডটি পাওয়া গেলে ফেরত দিন: ${safeEsc(S.cfg.addr || schoolName)}</div>
</div>`;

    return `<div class="idrow">${front}${back}</div>`;
  }

  window.idSet = (id, k, v) => {
    const s = (S.students || []).find(x => x.id == id);
    if (!s) return;
    s[k] = v;
    save();
    render();
  };

  window.idCfg = (k, v) => {
    S.cfg[k] = v;
    save();
    render();
  };

  window.idSig = (f, k) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = e => {
      const i = new Image();
      i.onload = () => {
        const maxW = 280, maxH = 100;
        const ratio = Math.min(maxW / i.width, maxH / i.height, 1);
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(i.width * ratio));
        cv.height = Math.max(1, Math.round(i.height * ratio));
        const cx = cv.getContext('2d');
        cx.drawImage(i, 0, 0, cv.width, cv.height);
        S.cfg[k] = cv.toDataURL('image/png');
        save();
        render();
      };
      i.src = e.target.result;
    };
    r.readAsDataURL(f);
  };

  window.idPhoto = (f, id) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = e => {
      const i = new Image();
      i.onload = () => {
        const W = 300, H = 360, cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        const cx = cv.getContext('2d'), k = Math.max(W / i.width, H / i.height), w = i.width * k, h = i.height * k;
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
        cx.drawImage(i, (W - w) / 2, (H - h) * 0.25, w, h); /* মুখ উপরের দিকে রেখে ক্রপ */
        const s = (S.students || []).find(x => x.id == id);
        if (!s) return;
        s.photo = cv.toDataURL('image/jpeg', 0.82);
        save();
        render();
      };
      i.src = e.target.result;
    };
    r.readAsDataURL(f);
  };

  const BG = { '': '—', 'A+': 'A+', 'A-': 'A−', 'B+': 'B+', 'B-': 'B−', 'AB+': 'AB+', 'AB-': 'AB−', 'O+': 'O+', 'O-': 'O−' };

  function vId() {
    const clsMap = allClasses();
    if (!clsMap[String(V.cls)]) V.cls = '1';
    const L = idStudents();
    const all = V.idm === 'all';
    const st = typeof cur === 'function' ? cur() : null;
    const selected = st && String(st.cls) === String(V.cls) ? st : L[0];
    const list = all ? L : (selected ? [selected] : []);

    let h = `<div class="card">
  <h3>🪪 শিক্ষার্থী আইডি কার্ড (১ম–১০ম শ্রেণি)</h3>
  <div class="g">
    <div><label>শ্রেণি</label><select onchange="V.cls=this.value;V.sel=null;render()">${opts(clsMap, String(V.cls))}</select></div>
    <div><label>দেখুন / প্রিন্ট</label><select onchange="V.idm=this.value;render()">${opts({ one: 'একজন (নির্বাচিত)', all: 'পুরো শ্রেণি' }, all ? 'all' : 'one')}</select></div>
    <div><label>মেয়াদ (কার্ডে লেখা থাকবে)</label><input value="${safeEsc(valid())}" onchange="idCfg('idValid',this.value)"></div>
    <div><label>&nbsp;</label><button class="btn" onclick="print()">🖨 প্রিন্ট (${toBn(list.length)}টি কার্ড)</button></div>
  </div>

  <div class="id-cfg">
    <div>
      <label>প্রধান শিক্ষকের নাম</label>
      <input value="${safeEsc(S.cfg.headName || '')}" placeholder="মোঃ ..." onchange="idCfg('headName',this.value)">
    </div>
    <div>
      <label>প্রধান শিক্ষকের পদবি</label>
      <input value="${safeEsc(S.cfg.headTitle || 'প্রধান শিক্ষক')}" onchange="idCfg('headTitle',this.value)">
    </div>
    <div>
      <label>প্রধান শিক্ষকের স্বাক্ষর (PNG/JPG)</label>
      <input type="file" accept="image/*" onchange="idSig(this.files[0],'headSig')">
      ${S.cfg.headSig ? `<img class="id-sig-prev" src="${S.cfg.headSig}">` : ''}
    </div>
    <div>
      <label>সহকারী প্রধান শিক্ষকের নাম</label>
      <input value="${safeEsc(S.cfg.asstName || '')}" placeholder="মোঃ ..." onchange="idCfg('asstName',this.value)">
    </div>
    <div>
      <label>সহকারী প্রধান শিক্ষকের পদবি</label>
      <input value="${safeEsc(S.cfg.asstTitle || 'সহকারী প্রধান শিক্ষক')}" onchange="idCfg('asstTitle',this.value)">
    </div>
    <div>
      <label>সহকারী প্রধান শিক্ষকের স্বাক্ষর (PNG/JPG)</label>
      <input type="file" accept="image/*" onchange="idSig(this.files[0],'asstSig')">
      ${S.cfg.asstSig ? `<img class="id-sig-prev" src="${S.cfg.asstSig}">` : ''}
    </div>
  </div>

  <p><small>প্রতিটি শিক্ষার্থীর ছবি, রক্তের গ্রুপ ও মোবাইল নিচে দিন। এক A4 পাতায় ৩ জনের সামনে-পেছন ছাপা হবে। প্রিন্টে <b>Background graphics</b> চালু রাখুন।</small></p>
  <div class="scroll">
    <table>
      <tr><th>রোল</th><th>নাম</th><th>ছবি</th><th>ছবি আপলোড</th><th>রক্তের গ্রুপ</th><th>মোবাইল</th><th></th></tr>
      ${L.map(s => `<tr>
        <td>${toBn(s.roll)}</td>
        <td>${safeEsc(s.name) || '<small>নামহীন</small>'}</td>
        <td>${s.photo ? `<img src="${s.photo}" style="height:36px;border-radius:4px">` : '—'}</td>
        <td><input type="file" accept="image/*" onchange="idPhoto(this.files[0],${s.id})"></td>
        <td><select onchange="idSet(${s.id},'blood',this.value)">${opts(BG, s.blood || '')}</select></td>
        <td><input value="${safeEsc(s.mobile || '')}" placeholder="০১৭XXXXXXXX" onchange="idSet(${s.id},'mobile',this.value)"></td>
        <td><button class="btn s" onclick="V.sel=${s.id};V.idm='one';render()">কার্ড দেখুন</button></td>
      </tr>`).join('') || '<tr><td colspan="7">এই শ্রেণিতে শিক্ষার্থী নেই</td></tr>'}
    </table>
  </div>
</div>`;

    return h + (list.length ? list.map(card).join('') : '<div class="card">উপরের তালিকা থেকে "কার্ড দেখুন" চাপুন, অথবা "পুরো শ্রেণি" বেছে নিন।</div>');
  }
  window.vId = vId;

  const R1 = window.render;
  window.render = function () {
    const m = V.tab == 9;
    if (m) V.tab = 0;
    try { R1(); } finally { if (m) V.tab = 9; }
    const a = document.querySelector('#app');
    if (m && a) a.innerHTML = vId();
    const n = document.querySelector('#nav');
    if (n) {
      if (m) n.querySelectorAll('button').forEach(b => b.classList.remove('on'));
      if (!n.querySelector('[data-id]')) n.insertAdjacentHTML('beforeend', '<button data-id onclick="V.tab=9;render()">🪪 আইডি কার্ড</button>');
      const b = n.querySelector('[data-id]');
      if (b) b.classList.toggle('on', m);
    }
  };
})();
