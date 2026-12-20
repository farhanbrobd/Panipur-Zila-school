/* idcard.js — শিক্ষার্থী আইডি কার্ড (সামনে-পেছনে, CR80 পোর্ট্রেট ৫৪×৮৫.৬ মিমি)
   ব্যবহার: index.html-এ notice.js-এর পরে যোগ করুন:  <script src="idcard.js"></script>
   - নতুন ট্যাব "🪪 আইডি কার্ড" আসবে
   - ছবি, রক্তের গ্রুপ, মোবাইল শিক্ষার্থীর তথ্যের সাথে Firestore-এ সেভ হবে
   - A4 পাতায় প্রতি সারিতে একজনের সামনে+পেছন, এক পাতায় ৩ জন */
(() => {
  if (window.__idcard) return; window.__idcard = 1;
  const KEYS = ['photo', 'blood', 'mobile'];

  /* নতুন তিনটি ঘর শিক্ষার্থীর ডকুমেন্টে সেভ হওয়ার জন্য */
  const d0 = window.docOf;
  window.docOf = function (st) {
    const d = d0.apply(this, arguments);
    KEYS.forEach(k => { if (st[k] !== undefined && st[k] !== '') d[k] = st[k]; });
    return d;
  };

  const css = document.createElement('style');
  css.textContent = `
.idrow{display:flex;gap:6mm;justify-content:center;flex-wrap:wrap;margin:12px 0}
.idc{width:54mm;height:85.6mm;border-radius:4mm;position:relative;overflow:hidden;background:#fff;color:#1b1f33;font-family:'Hind Siliguri','Noto Serif Bengali',sans-serif;box-shadow:0 2px 12px #0003;flex:none;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.idc *{box-sizing:border-box}
.idf{background:linear-gradient(180deg,#fff 40%,#f4f6ff)}
.idf .top{height:31mm;background:linear-gradient(135deg,#1d2a78,#3b4cca 60%,#7a3bd1);border-radius:0 0 50% 50%/0 0 8mm 8mm;box-shadow:0 .9mm 0 #c9a24a;color:#fff;text-align:center;padding:3mm 3mm 0}
.idf .lg{width:9mm;height:9mm;border-radius:50%;background:#fff;margin:0 auto 1mm;display:flex;align-items:center;justify-content:center;overflow:hidden}
.idf .lg img{max-width:100%;max-height:100%;object-fit:contain}
.idf .sn{font-size:3.2mm;font-weight:700;line-height:1.2}
.idf .sl{font-size:1.9mm;opacity:.85;margin-top:.4mm}
.idf .ph{position:absolute;top:21.5mm;left:50%;transform:translateX(-50%);width:25mm;height:30mm;border:1mm solid #c9a24a;border-radius:2.5mm;background:#eef0fa;overflow:hidden;box-shadow:0 1mm 3mm #0004;display:flex;align-items:center;justify-content:center;font-size:2.4mm;color:#888}
.idf .ph img{width:100%;height:100%;object-fit:cover}
.idf .bd{position:absolute;top:53.5mm;left:0;right:0;text-align:center;padding:0 3mm}
.idf .nm{font-size:4.3mm;font-weight:700;color:#1d2a78;line-height:1.2}
.idf .cl{font-size:3mm;color:#333;margin-top:.8mm}
.idf .no{display:inline-block;margin-top:1.8mm;padding:.6mm 3.5mm;border-radius:5mm;background:#1d2a78;color:#fff;font-size:2.6mm;font-weight:600;letter-spacing:.2mm}
.idf .ft,.idb .ft{position:absolute;left:0;right:0;bottom:0;height:7mm;background:linear-gradient(90deg,#b8860b,#e6c35c,#b8860b);color:#1d2a78;text-align:center;font-weight:700;font-size:2.8mm;display:flex;align-items:center;justify-content:center}
.idb .hd{height:9mm;background:linear-gradient(135deg,#1d2a78,#3b4cca 60%,#7a3bd1);color:#fff;text-align:center;font-weight:700;font-size:3.3mm;display:flex;align-items:center;justify-content:center;box-shadow:0 .7mm 0 #c9a24a}
.idb .in{padding:3mm 4mm 0}
.idb .r{display:flex;gap:1.5mm;border-bottom:.2mm dotted #999;padding:.9mm 0;font-size:2.5mm;line-height:1.25}
.idb .r span{width:15mm;color:#666;flex:none}
.idb .r b{font-weight:600;color:#1b1f33;flex:1}
.idb .sg{position:absolute;left:0;right:0;bottom:15mm;text-align:center}
.idb .sg img{display:block;margin:0 auto -1mm;height:8mm;max-width:28mm;object-fit:contain}
.idb .sg i{display:block;width:30mm;border-top:.25mm solid #111;margin:0 auto 0.4mm}
.idb .sg b{font-size:2.4mm}
.idb .vl{position:absolute;left:4mm;bottom:9mm;font-size:2.2mm;color:#444}
.idb .ft{font-size:2mm;font-weight:600;padding:0 2mm;line-height:1.2;text-align:center}
@media print{
 @page{size:A4 portrait;margin:8mm}
 .idrow{margin:0 auto 3mm;break-inside:avoid;page-break-inside:avoid}
 .idc{box-shadow:none;outline:.2mm solid #aaa}
}`;
  document.head.appendChild(css);

  const idNo = s => (S.cfg.pre || 'ID') + '-' + bn(S.cfg.year) + '-' + bn(String(s.cls).padStart(2, '0')) + bn(String(s.roll).padStart(3, '0'));
  const valid = () => S.cfg.idValid || 'ডিসেম্বর ' + bn(S.cfg.year);

  function card(s) {
    const lg = S.cfg.logo ? `<img src="${S.cfg.logo}">` : '🏫';
    const front = `<div class="idc idf"><div class="top"><div class="lg">${lg}</div><div class="sn">${esc(S.cfg.school)}</div><div class="sl">${esc(S.cfg.slogan)}</div></div>
<div class="ph">${s.photo ? `<img src="${s.photo}">` : 'ছবি'}</div>
<div class="bd"><div class="nm">${esc(s.name) || 'নামহীন'}</div><div class="cl">শ্রেণি ${bn(s.cls)}${+s.cls > 8 && DIV[s.div] ? ' (' + DIV[s.div] + ')' : ''} • রোল ${bn(s.roll)}</div><div class="no">${idNo(s)}</div></div>
<div class="ft">শিক্ষার্থী পরিচয়পত্র</div></div>`;
    const R = (a, b) => `<div class="r"><span>${a}</span><b>${b || '—'}</b></div>`;
    const back = `<div class="idc idb"><div class="hd">শিক্ষার্থী পরিচয়পত্র</div><div class="in">
${R('পিতা', esc(s.father))}${R('মাতা', esc(s.mother))}${R('জন্ম তারিখ', s.dob ? fdt(s.dob) : '')}${R('রক্তের গ্রুপ', esc(s.blood))}${R('মোবাইল', s.mobile ? bn(s.mobile) : '')}${R('ঠিকানা', esc(s.addr))}</div>
<div class="vl">মেয়াদ: ${esc(valid())}</div>
<div class="sg">${S.cfg.headSig ? `<img src="${S.cfg.headSig}">` : '<div style="height:7mm"></div>'}<i></i><b>প্রধান শিক্ষক</b></div>
<div class="ft">কার্ডটি পাওয়া গেলে ফেরত দিন: ${esc(S.cfg.addr)}</div></div>`;
    return `<div class="idrow">${front}${back}</div>`;
  }

  window.idSet = (id, k, v) => { const s = S.students.find(x => x.id == id); if (!s) return; s[k] = v; save(); render(); };
  window.idPhoto = (f, id) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = e => {
      const i = new Image();
      i.onload = () => {
        const W = 300, H = 360, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const cx = cv.getContext('2d'), k = Math.max(W / i.width, H / i.height), w = i.width * k, h = i.height * k;
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
        cx.drawImage(i, (W - w) / 2, (H - h) * 0.3, w, h);   /* মুখ উপরের দিকে রেখে ক্রপ */
        const s = S.students.find(x => x.id == id); if (!s) return;
        s.photo = cv.toDataURL('image/jpeg', 0.82); save(); render();
      };
      i.src = e.target.result;
    };
    r.readAsDataURL(f);
  };

  const BG = { '': '—', 'A+': 'A+', 'A-': 'A−', 'B+': 'B+', 'B-': 'B−', 'AB+': 'AB+', 'AB-': 'AB−', 'O+': 'O+', 'O-': 'O−' };

  function vId() {
    const L = stl(), all = V.idm == 'all', st = cur();
    const list = all ? L : (st && st.cls == V.cls ? [st] : []);
    let h = `<div class="card"><h3>🪪 শিক্ষার্থী আইডি কার্ড</h3><div class="g">
<div><label>শ্রেণি</label><select onchange="V.cls=this.value;V.sel=null;render()">${opts(CLA(), V.cls)}</select></div>
<div><label>দেখুন / প্রিন্ট</label><select onchange="V.idm=this.value;render()">${opts({ one: 'একজন (নির্বাচিত)', all: 'পুরো শ্রেণি' }, all ? 'all' : 'one')}</select></div>
<div><label>মেয়াদ (কার্ডে লেখা থাকবে)</label><input value="${esc(valid())}" onchange="S.cfg.idValid=this.value;save();render()"></div>
<div><label>&nbsp;</label><button class="btn" onclick="print()">🖨 প্রিন্ট (${bn(list.length)}টি কার্ড)</button></div></div>
<p><small>প্রতিটি শিক্ষার্থীর ছবি, রক্তের গ্রুপ ও মোবাইল নিচে দিন। এক A4 পাতায় ৩ জনের সামনে-পেছন ছাপা হবে। প্রিন্টে "Background graphics" চালু রাখুন।</small></p>
<div class="scroll"><table><tr><th>রোল</th><th>নাম</th><th>ছবি</th><th>ছবি আপলোড</th><th>রক্তের গ্রুপ</th><th>মোবাইল</th><th></th></tr>
${L.map(s => `<tr><td>${bn(s.roll)}</td><td>${esc(s.name) || '<small>নামহীন</small>'}</td><td>${s.photo ? `<img src="${s.photo}" style="height:36px;border-radius:4px">` : '—'}</td><td><input type="file" accept="image/*" onchange="idPhoto(this.files[0],${s.id})"></td><td><select onchange="idSet(${s.id},'blood',this.value)">${opts(BG, s.blood || '')}</select></td><td><input value="${esc(s.mobile || '')}" placeholder="০১৭XXXXXXXX" onchange="idSet(${s.id},'mobile',this.value)"></td><td><button class="btn s" onclick="V.sel=${s.id};V.idm='one';render()">কার্ড দেখুন</button></td></tr>`).join('') || '<tr><td colspan="7">এই শ্রেণিতে শিক্ষার্থী নেই</td></tr>'}</table></div></div>`;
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
      const b = n.querySelector('[data-id]'); if (b) b.classList.toggle('on', m);
    }
  };
})();
