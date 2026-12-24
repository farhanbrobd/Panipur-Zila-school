/* idcard.js — শিক্ষার্থী আইডি কার্ড (CR80 পোর্ট্রেট ৫৪×৮৫.৬ মিমি, ১ম–১০ম শ্রেণি)
   বাংলা, English অথবা উভয় ভাষায় (দুই কপি) প্রিন্ট করার সুবিধাসহ */
(() => {
  if (window.__idcard) return;
  window.__idcard = 1;
  const KEYS = ['photo', 'blood', 'mobile', 'nameEn', 'fatherEn', 'motherEn', 'addrEn'];

  /* নতুন ঘরগুলো শিক্ষার্থীর ডকুমেন্টে সেভ হওয়ার জন্য */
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
.id-cfg{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;margin-top:10px;padding:10px;border:1px solid #d9def0;border-radius:8px;background:#f8f9fe}
.id-cfg label{display:block;font-size:12px;font-weight:600;color:#1d2a78;margin-bottom:3px}
.id-cfg input[type="text"],.id-cfg input:not([type]){width:100%;box-sizing:border-box}
.id-sig-prev{height:24px;margin-top:4px;display:block;object-fit:contain;background:#fff;border:1px dashed #c9cfe6;padding:2px;border-radius:4px}
.id-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
.idrow{display:flex;gap:7mm;justify-content:center;flex-wrap:wrap;margin:14px 0}
.idc{width:54mm;height:85.6mm;border-radius:3.5mm;position:relative;overflow:hidden;background:#fff;color:#1b1f33;font-family:'Hind Siliguri','Noto Serif Bengali',system-ui,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.18);flex:none;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.idc.en{font-family:'Segoe UI',Roboto,'Hind Siliguri','Noto Serif Bengali',sans-serif}
.idc *{box-sizing:border-box}

/* Front Side */
.idf{background:linear-gradient(180deg,#ffffff 52%,#f1f4ff 100%);border:.35mm solid #d7dcf0}
.idf .top{height:27.5mm;background:linear-gradient(135deg,#132266 0%,#2841b0 60%,#5f34b8 100%);border-radius:0 0 50% 50%/0 0 6mm 6mm;box-shadow:0 .8mm 0 #c9a24a;color:#fff;text-align:center;padding:2.3mm 2.2mm 0}
.idf .lg{width:8mm;height:8mm;border-radius:50%;background:#fff;margin:0 auto .8mm;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 .4mm 1.4mm rgba(0,0,0,.25);font-size:4mm}
.idf .lg img{max-width:100%;max-height:100%;object-fit:contain}
.idf .sn{font-size:3mm;font-weight:700;line-height:1.18}
.idf.en .sn{font-size:2.75mm;letter-spacing:.08mm}
.idf .sl{font-size:1.7mm;opacity:.9;margin-top:.3mm}
.idf .ph{position:absolute;top:19mm;left:50%;transform:translateX(-50%);width:23.5mm;height:28.5mm;border:.85mm solid #c9a24a;border-radius:2.2mm;background:#eef1fa;overflow:hidden;box-shadow:0 1mm 2.6mm rgba(0,0,0,.22);display:flex;align-items:center;justify-content:center;font-size:2.2mm;color:#778}
.idf .ph img{width:100%;height:100%;object-fit:cover}

.idf .bd{position:absolute;top:49.5mm;left:0;right:0;bottom:7mm;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:0 2.4mm;text-align:center}
.idf .nm{font-size:3.65mm;font-weight:700;color:#132266;line-height:1.18;height:8.8mm;display:flex;align-items:center;justify-content:center;overflow:hidden;width:100%}
.idf.en .nm{font-size:3.15mm}
.idf .cr{display:flex;justify-content:center;align-items:center;gap:1.4mm;width:100%;margin-top:.9mm;flex-wrap:nowrap}
.idf .pill{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;font-size:2.35mm;font-weight:700;color:#1d2a78;background:#e8edff;border:.22mm solid #c0cbf5;border-radius:2.8mm;padding:.45mm 2.1mm;line-height:1.15}
.idf .pill.rl{background:#fff8e1;border-color:#e2c057;color:#7c5a00}
.idf .divtag{font-size:2mm;font-weight:600;color:#374151;margin-top:.6mm;height:2.6mm;line-height:1.15}
.idf .meta{display:flex;justify-content:center;align-items:center;gap:1.4mm;margin-top:auto;margin-bottom:2mm;flex-wrap:nowrap}
.idf .no{display:inline-block;padding:.55mm 2.5mm;border-radius:4mm;background:#132266;color:#fff;font-size:2.2mm;font-weight:600;letter-spacing:.12mm;white-space:nowrap}
.idf .bgtag{display:inline-block;padding:.55mm 1.9mm;border-radius:4mm;background:#b91c1c;color:#fff;font-size:2.1mm;font-weight:700;white-space:nowrap}

/* Back Side */
.idb{background:#fff;border:.35mm solid #d7dcf0}
.idb .hd{height:8.6mm;background:linear-gradient(135deg,#132266 0%,#2841b0 60%,#5f34b8 100%);color:#fff;text-align:center;font-weight:700;font-size:2.8mm;display:flex;align-items:center;justify-content:center;box-shadow:0 .7mm 0 #c9a24a;letter-spacing:.12mm}
.idb.en .hd{font-size:2.45mm;letter-spacing:.2mm}
.idb .in{padding:2.3mm 3mm 0}
.idb .r{display:grid;grid-template-columns:14.2mm 1.8mm 1fr;align-items:start;border-bottom:.2mm dotted #bfc6dc;padding:.82mm 0;font-size:2.25mm;line-height:1.25}
.idb.en .r{grid-template-columns:15.5mm 1.8mm 1fr;font-size:2.15mm}
.idb .r .k{color:#4b5563;font-weight:600;white-space:nowrap}
.idb .r .c{color:#4b5563;text-align:center}
.idb .r .v{font-weight:600;color:#111827;word-break:break-word}

.idb .vl{position:absolute;left:3mm;right:3mm;bottom:24.8mm;background:#f4f6ff;border:.2mm solid #d5dcf5;border-radius:1.4mm;padding:.55mm 1.6mm;text-align:center;font-size:2.05mm;font-weight:600;color:#132266}

/* Dual Signatures */
.idb .sgs{position:absolute;left:2.2mm;right:2.2mm;bottom:7.6mm;display:grid;grid-template-columns:1fr 1fr;gap:2.2mm;text-align:center;align-items:end}
.idb .sgb{display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.idb .sgb .simg{height:7mm;display:flex;align-items:flex-end;justify-content:center;width:100%}
.idb .sgb .simg img{max-height:7mm;max-width:21mm;object-fit:contain;display:block}
.idb .sgb i{display:block;width:100%;border-top:.25mm solid #111;margin:.35mm 0 .45mm}
.idb .sgb .snm{font-size:1.85mm;font-weight:700;color:#111827;line-height:1.15;min-height:2.2mm;word-break:break-word}
.idb .sgb .stl{font-size:1.75mm;font-weight:700;color:#132266;line-height:1.15}

/* Shared Footer */
.idf .ft,.idb .ft{position:absolute;left:0;right:0;bottom:0;height:6.4mm;background:linear-gradient(90deg,#a67c00,#e6c35c,#a67c00);color:#132266;text-align:center;font-weight:700;font-size:2.35mm;display:flex;align-items:center;justify-content:center}
.idf.en .ft{font-size:2.1mm;letter-spacing:.2mm}
.idb .ft{font-size:1.75mm;font-weight:600;padding:0 1.8mm;line-height:1.15}

@media print{
  @page{size:A4 portrait;margin:8mm}
  .idrow{margin:0 auto 3.5mm;break-inside:avoid;page-break-inside:avoid}
  .idc{box-shadow:none;outline:.2mm solid #999}
}`;
  document.head.appendChild(css);

  const BN_DIG = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
  const toBn = x => (typeof bn === 'function' ? bn(x) : String(x ?? '').replace(/\d/g, d => BN_DIG[+d]));
  const toEn = x => String(x ?? '').replace(/[০-৯]/g, d => String(BN_DIG.indexOf(d)));
  const safeEsc = x => (typeof esc === 'function' ? esc(x ?? '') : String(x ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));
  const fmtDate = (x, lang) => {
    const f = typeof fdt === 'function' ? fdt(x) : x;
    return lang === 'en' ? toEn(f) : toBn(f);
  };

  /* বাংলা → ইংরেজি অটো বানান (Transliteration) */
  const WORD_MAP = {
    'মোঃ': 'Md.', 'মো.': 'Md.', 'মো': 'Md.', 'মোহাম্মদ': 'Mohammad', 'মুহাম্মদ': 'Muhammad',
    'মোসাঃ': 'Mst.', 'মোছাঃ': 'Mst.', 'মোসা.': 'Mst.', 'মোছা.': 'Mst.', 'শ্রী': 'Sree',
    'শেখ': 'Sheikh', 'খান': 'Khan', 'আলী': 'Ali', 'আলি': 'Ali', 'হোসেন': 'Hossain',
    'হাসান': 'Hasan', 'হোসাইন': 'Hossain', 'ইসলাম': 'Islam', 'রহমান': 'Rahman', 'আহমেদ': 'Ahmed',
    'আহম্মদ': 'Ahmed', 'আহমদ': 'Ahmad', 'উদ্দিন': 'Uddin', 'উদ্দীন': 'Uddin', 'করিম': 'Karim',
    'রহিম': 'Rahim', 'মিয়া': 'Mia', 'মিয়া': 'Mia', 'মন্ডল': 'Mandal', 'সরকার': 'Sarker',
    'চৌধুরী': 'Chowdhury', 'বেগম': 'Begum', 'খাতুন': 'Khatun', 'আক্তার': 'Akter', 'আকতার': 'Akter',
    'পারভীন': 'Parvin', 'সুলতানা': 'Sultana', 'জাহান': 'Jahan', 'নাহার': 'Nahar', 'রাণী': 'Rani',
    'রানী': 'Rani', 'দাস': 'Das', 'রায়': 'Roy', 'রায়': 'Roy', 'পাল': 'Pal', 'সাহা': 'Saha',
    'পানিপুর': 'Panipur', 'ঈশ্বরদী': 'Ishwardi', 'পাবনা': 'Pabna', 'গ্রাম': 'Vill:', 'ডাক': 'P.O:', 'উপজেলা': 'Upazila:'
  };
  const CHAR_MAP = {
    'অ':'a','আ':'a','ই':'i','ঈ':'i','উ':'u','ঊ':'u','ঋ':'ri','এ':'e','ঐ':'oi','ও':'o','ঔ':'ou',
    'ক':'k','খ':'kh','গ':'g','ঘ':'gh','ঙ':'ng','চ':'ch','ছ':'chh','জ':'j','ঝ':'jh','ঞ':'n',
    'ট':'t','ঠ':'th','ড':'d','ঢ':'dh','ণ':'n','ত':'t','থ':'th','দ':'d','ধ':'dh','ন':'n',
    'প':'p','ফ':'f','ব':'b','ভ':'bh','ম':'m','য':'y','র':'r','ল':'l','শ':'sh','ষ':'sh','স':'s','হ':'h',
    'ড়':'r','ঢ়':'rh','য়':'y','ড়':'r','ঢ়':'rh','য়':'y','ৎ':'t','ং':'ng','ঃ':'h','ঁ':'',
    'া':'a','ি':'i','ী':'i','ু':'u','ূ':'u','ৃ':'ri','ে':'e','ৈ':'oi','ো':'o','ৌ':'ou','্':''
  };
  function bnToEn(str) {
    if (!str) return '';
    return toEn(str).trim().split(/\s+/).map(w => {
      if (WORD_MAP[w]) return WORD_MAP[w];
      let out = '';
      for (let i = 0; i < w.length; i++) {
        const c = w[i];
        out += CHAR_MAP[c] !== undefined ? CHAR_MAP[c] : c;
      }
      return out ? out.charAt(0).toUpperCase() + out.slice(1) : w;
    }).join(' ');
  }

  window.idAutoEn = () => {
    const L = idStudents();
    let count = 0;
    L.forEach(s => {
      if (!s.nameEn && s.name) { s.nameEn = bnToEn(s.name); count++; }
      if (!s.fatherEn && s.father) { s.fatherEn = bnToEn(s.father); count++; }
      if (!s.motherEn && s.mother) { s.motherEn = bnToEn(s.mother); count++; }
      if (!s.addrEn && s.addr) { s.addrEn = bnToEn(s.addr); count++; }
    });
    if (count) { save(); render(); }
  };

  /* ১ম থেকে ১০ম শ্রেণি নিশ্চিত করা */
  const CLS_NAMES = {
    '1': '১ম শ্রেণি', '2': '২য় শ্রেণি', '3': '৩য় শ্রেণি', '4': '৪র্থ শ্রেণি', '5': '৫ম শ্রেণি',
    '6': '৬ষ্ঠ শ্রেণি', '7': '৭ম শ্রেণি', '8': '৮ম শ্রেণি', '9': '৯ম শ্রেণি', '10': '১০ম শ্রেণি'
  };
  function allClasses() {
    const out = {};
    try {
      const base = typeof CLA === 'function' ? CLA() : null;
      if (base && typeof base === 'object' && !Array.isArray(base)) Object.assign(out, base);
    } catch (_) {}
    Object.keys(CLS_NAMES).forEach(k => { if (!out[k]) out[k] = CLS_NAMES[k]; });
    return out;
  }

  function idStudents() {
    const cls = String(V.cls || '1');
    return (S.students || [])
      .filter(s => String(s.cls) === cls)
      .sort((a, b) => (parseInt(toEn(a.roll), 10) || 0) - (parseInt(toEn(b.roll), 10) || 0));
  }

  const DIV_BN = { sci: 'বিজ্ঞান বিভাগ', hum: 'মানবিক বিভাগ', bus: 'ব্যবসায় শিক্ষা', com: 'ব্যবসায় শিক্ষা' };
  const DIV_EN = { sci: 'Science', hum: 'Humanities', bus: 'Business Studies', com: 'Business Studies' };
  const divLabel = (d, lang) => {
    if (!d) return '';
    if (lang === 'en') return DIV_EN[d] || d;
    if (typeof DIV === 'object' && DIV && DIV[d]) return DIV[d];
    return DIV_BN[d] || d;
  };

  const valid = lang => (lang === 'en'
    ? (S.cfg.idValidEn || ('December ' + toEn(S.cfg.year || '')))
    : (S.cfg.idValid || ('ডিসেম্বর ' + toBn(S.cfg.year || ''))));

  const idNo = (s, lang) => {
    const raw = (S.cfg.pre || 'PZ') + '-' + toEn(S.cfg.year || '') + '-' + String(toEn(s.cls)).padStart(2, '0') + String(toEn(s.roll)).padStart(3, '0');
    return lang === 'en' ? raw : toBn(raw);
  };

  function card(s, lang) {
    const isEn = lang === 'en';
    const clsNum = parseInt(toEn(s.cls), 10) || 0;
    const lg = S.cfg.logo ? `<img src="${S.cfg.logo}">` : '🏫';
    const school = isEn ? (S.cfg.schoolEn || 'Panipur Zilla School') : (S.cfg.school || 'পানিপুর জেলা স্কুল');
    const slogan = isEn ? (S.cfg.sloganEn || S.cfg.slogan || '') : (S.cfg.slogan || '');
    const stName = isEn ? (s.nameEn || s.name || 'Unnamed') : (s.name || 'নামহীন');
    const clsTxt = isEn ? `Class: ${toEn(s.cls)}` : `শ্রেণি: ${toBn(s.cls)}`;
    const rollTxt = isEn ? `Roll: ${toEn(s.roll)}` : `রোল: ${toBn(s.roll)}`;
    const dTxt = clsNum >= 9 && s.div ? divLabel(s.div, lang) : '';

    const front = `<div class="idc idf ${isEn ? 'en' : ''}">
  <div class="top">
    <div class="lg">${lg}</div>
    <div class="sn">${safeEsc(school)}</div>
    <div class="sl">${safeEsc(slogan)}</div>
  </div>
  <div class="ph">${s.photo ? `<img src="${s.photo}">` : (isEn ? 'PHOTO' : 'ছবি')}</div>
  <div class="bd">
    <div class="nm">${safeEsc(stName)}</div>
    <div class="cr">
      <span class="pill">${clsTxt}</span>
      <span class="pill rl">${rollTxt}</span>
    </div>
    <div class="divtag">${safeEsc(dTxt)}</div>
    <div class="meta">
      <span class="no">${isEn ? 'ID: ' : ''}${idNo(s, lang)}</span>
      ${s.blood ? `<span class="bgtag">${safeEsc(s.blood)}</span>` : ''}
    </div>
  </div>
  <div class="ft">${isEn ? 'STUDENT IDENTITY CARD' : 'শিক্ষার্থী পরিচয়পত্র'}</div>
</div>`;

    const R = (a, b) => `<div class="r"><span class="k">${a}</span><span class="c">:</span><span class="v">${b || '—'}</span></div>`;
    const headName = isEn ? (S.cfg.headNameEn || S.cfg.headName || S.cfg.head || '') : (S.cfg.headName || S.cfg.head || S.cfg.principal || '');
    const headTitle = isEn ? (S.cfg.headTitleEn || 'Head Teacher') : (S.cfg.headTitle || 'প্রধান শিক্ষক');
    const asstName = isEn ? (S.cfg.asstNameEn || S.cfg.asstName || S.cfg.asst || '') : (S.cfg.asstName || S.cfg.asst || '');
    const asstTitle = isEn ? (S.cfg.asstTitleEn || 'Asst. Head Teacher') : (S.cfg.asstTitle || 'সহকারী প্রধান শিক্ষক');
    const retAddr = isEn ? (S.cfg.addrEn || S.cfg.addr || school) : (S.cfg.addr || school);

    const back = `<div class="idc idb ${isEn ? 'en' : ''}">
  <div class="hd">${isEn ? 'STUDENT INFORMATION' : 'শিক্ষার্থীর তথ্য'}</div>
  <div class="in">
    ${R(isEn ? 'Father' : 'পিতা', safeEsc(isEn ? (s.fatherEn || s.father) : s.father))}
    ${R(isEn ? 'Mother' : 'মাতা', safeEsc(isEn ? (s.motherEn || s.mother) : s.mother))}
    ${R(isEn ? 'DOB' : 'জন্ম তারিখ', s.dob ? fmtDate(s.dob, lang) : '')}
    ${R(isEn ? 'Blood Group' : 'রক্তের গ্রুপ', safeEsc(s.blood))}
    ${R(isEn ? 'Mobile' : 'মোবাইল', s.mobile ? (isEn ? toEn(s.mobile) : toBn(s.mobile)) : '')}
    ${R(isEn ? 'Address' : 'ঠিকানা', safeEsc(isEn ? (s.addrEn || s.addr) : s.addr))}
  </div>
  <div class="vl">${isEn ? 'Valid Till: ' : 'মেয়াদ: '}${safeEsc(valid(lang))}</div>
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
  <div class="ft">${isEn ? 'If found, please return to: ' : 'কার্ডটি পাওয়া গেলে ফেরত দিন: '}${safeEsc(retAddr)}</div>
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
        cx.drawImage(i, (W - w) / 2, (H - h) * 0.25, w, h);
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
  const LANGS = { bn: 'বাংলা', en: 'English', both: 'বাংলা + English (দুই কপি)' };

  function vId() {
    const clsMap = allClasses();
    if (!clsMap[String(V.cls)]) V.cls = '1';
    const L = idStudents();
    const all = V.idm === 'all';
    const langMode = S.cfg.idLang || 'bn';
    const st = typeof cur === 'function' ? cur() : null;
    const selected = st && String(st.cls) === String(V.cls) ? st : L[0];
    const list = all ? L : (selected ? [selected] : []);
    const renderCards = s => (langMode === 'both' ? card(s, 'bn') + card(s, 'en') : card(s, langMode));
    const totalCards = langMode === 'both' ? list.length * 2 : list.length;

    let h = `<div class="card">
  <h3>🪪 শিক্ষার্থী আইডি কার্ড (১ম–১০ম শ্রেণি)</h3>
  <div class="g">
    <div><label>শ্রেণি</label><select onchange="V.cls=this.value;V.sel=null;render()">${opts(clsMap, String(V.cls))}</select></div>
    <div><label>ভাষা (Language)</label><select onchange="idCfg('idLang',this.value)">${opts(LANGS, langMode)}</select></div>
    <div><label>দেখুন / প্রিন্ট</label><select onchange="V.idm=this.value;render()">${opts({ one: 'একজন (নির্বাচিত)', all: 'পুরো শ্রেণি' }, all ? 'all' : 'one')}</select></div>
    <div><label>মেয়াদ (বাংলা)</label><input value="${safeEsc(valid('bn'))}" onchange="idCfg('idValid',this.value)"></div>
    <div><label>&nbsp;</label><button class="btn" onclick="print()">🖨 প্রিন্ট (${toBn(totalCards)}টি কার্ড)</button></div>
  </div>

  <div class="id-cfg">
    <div>
      <label>প্রধান শিক্ষকের নাম (বাংলা)</label>
      <input value="${safeEsc(S.cfg.headName || S.cfg.head || '')}" placeholder="নাম লিখুন" onchange="idCfg('headName',this.value)">
    </div>
    <div>
      <label>প্রধান শিক্ষকের পদবি</label>
      <input value="${safeEsc(S.cfg.headTitle || 'প্রধান শিক্ষক')}" onchange="idCfg('headTitle',this.value)">
    </div>
    <div>
      <label>প্রধান শিক্ষকের স্বাক্ষর</label>
      <input type="file" accept="image/*" onchange="idSig(this.files[0],'headSig')">
      ${S.cfg.headSig ? `<img class="id-sig-prev" src="${S.cfg.headSig}">` : ''}
    </div>
    <div>
      <label>সহকারী প্রধান শিক্ষকের নাম (বাংলা)</label>
      <input value="${safeEsc(S.cfg.asstName || S.cfg.asst || '')}" placeholder="নাম লিখুন" onchange="idCfg('asstName',this.value)">
    </div>
    <div>
      <label>সহকারী প্রধান শিক্ষকের পদবি</label>
      <input value="${safeEsc(S.cfg.asstTitle || 'সহকারী প্রধান শিক্ষক')}" onchange="idCfg('asstTitle',this.value)">
    </div>
    <div>
      <label>সহকারী প্রধান শিক্ষকের স্বাক্ষর</label>
      <input type="file" accept="image/*" onchange="idSig(this.files[0],'asstSig')">
      ${S.cfg.asstSig ? `<img class="id-sig-prev" src="${S.cfg.asstSig}">` : ''}
    </div>
    <div>
      <label>স্কুলের নাম (English)</label>
      <input value="${safeEsc(S.cfg.schoolEn || 'Panipur Zilla School')}" onchange="idCfg('schoolEn',this.value)">
    </div>
    <div>
      <label>প্রধান শিক্ষকের নাম (English)</label>
      <input value="${safeEsc(S.cfg.headNameEn || '')}" placeholder="Name in English" onchange="idCfg('headNameEn',this.value)">
    </div>
    <div>
      <label>মেয়াদ (English)</label>
      <input value="${safeEsc(valid('en'))}" onchange="idCfg('idValidEn',this.value)">
    </div>
  </div>

  <div class="id-tools">
    <button class="btn s" onclick="idAutoEn()">✨ ফাঁকা ইংরেজি ঘর অটো পূরণ করো (এই শ্রেণি)</button>
    <small>বাটন চাপলে বাংলা নাম/পিতা/মাতা/ঠিকানা ইংরেজিতে বসে যাবে; তারপর দরকারমতো বানান ঠিক করে নিলেই Firestore-এ সেভ হবে।</small>
  </div>

  <div class="scroll">
    <table>
      <tr><th>রোল</th><th>নাম (বাংলা)</th><th>Name (English)</th><th>Father (En)</th><th>Mother (En)</th><th>Address (En)</th><th>ছবি</th><th>ছবি আপলোড</th><th>রক্ত</th><th>মোবাইল</th><th></th></tr>
      ${L.map(s => `<tr>
        <td>${toBn(s.roll)}</td>
        <td>${safeEsc(s.name) || '<small>নামহীন</small>'}</td>
        <td><input value="${safeEsc(s.nameEn || '')}" placeholder="Name" style="min-width:120px" onchange="idSet(${s.id},'nameEn',this.value)"></td>
        <td><input value="${safeEsc(s.fatherEn || '')}" placeholder="Father" style="min-width:110px" onchange="idSet(${s.id},'fatherEn',this.value)"></td>
        <td><input value="${safeEsc(s.motherEn || '')}" placeholder="Mother" style="min-width:110px" onchange="idSet(${s.id},'motherEn',this.value)"></td>
        <td><input value="${safeEsc(s.addrEn || '')}" placeholder="Address" style="min-width:120px" onchange="idSet(${s.id},'addrEn',this.value)"></td>
        <td>${s.photo ? `<img src="${s.photo}" style="height:36px;border-radius:4px">` : '—'}</td>
        <td><input type="file" accept="image/*" onchange="idPhoto(this.files[0],${s.id})"></td>
        <td><select onchange="idSet(${s.id},'blood',this.value)">${opts(BG, s.blood || '')}</select></td>
        <td><input value="${safeEsc(s.mobile || '')}" placeholder="০১৭XXXXXXXX" style="min-width:105px" onchange="idSet(${s.id},'mobile',this.value)"></td>
        <td><button class="btn s" onclick="V.sel=${s.id};V.idm='one';render()">কার্ড দেখুন</button></td>
      </tr>`).join('') || '<tr><td colspan="11">এই শ্রেণিতে শিক্ষার্থী নেই</td></tr>'}
    </table>
  </div>
</div>`;

    return h + (list.length ? list.map(renderCards).join('') : '<div class="card">উপরের তালিকা থেকে "কার্ড দেখুন" চাপুন, অথবা "পুরো শ্রেণি" বেছে নিন।</div>');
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
