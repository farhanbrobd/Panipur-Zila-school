/* sigfix.js — সব ছাপায় স্বাক্ষর স্বয়ংক্রিয়ভাবে বসানো (index.html-এর বিদ্যমান কোড না বদলিয়ে)
   index.html বদলাতে হবে না: notice.js নিজে এই ফাইলটি লোড করে নেয় (ফাইলটি index.html-এর পাশে থাকলেই হবে)।
   চাইলে নিজেও notice.js-এর পরে যোগ করা যায়:   <script src="sigfix.js"></script>
   যা করে:
   ১) টেবুলেশন শিট (সব শ্রেণি), এক নজরে/ফলাফল দর্পণ, টিসি ও প্রত্যয়নপত্রে — প্রধান শিক্ষক, সহকারী প্রধান শিক্ষক,
      শ্রেণি শিক্ষক ও প্রস্তুতকারীর স্বাক্ষর ও নাম নিজে থেকে বসে (সেটিংসে একবার দেওয়া স্বাক্ষর থেকে)
   ২) "রুটিন ও সেটিংস"-এ প্রস্তুতকারীর (অফিস সহকারী কাম ল্যাব অপারেটর) নাম, পদবি ও স্বাক্ষরের জায়গা
   ৩) স্বাক্ষরের ছবি আপলোড করলে কাগজের ঘোলাটে/ধূসর পেছন নিজে মুছে সাদা/স্বচ্ছ হয়ে যায় */
(() => {
  if (window.__sigfix) return; window.__sigfix = 1;   /* দুইবার লোড হলেও একবারই চলবে */
  const PREP_DESIG = 'অফিস সহকারী কাম ল্যাব অপারেটর';
  const P = () => S.cfg.prep || {};
  const pDesig = () => (P().desig == null ? PREP_DESIG : P().desig);

  /* ---------- ১) স্বাক্ষর বসানো ---------- */
  const PREPT = ['প্রস্তুতকারী', 'রেজিস্টার রক্ষণাবেক্ষণকারী'];
  function box(t, nameHtml, img) { return `<div>${sgi(img)}<div class="ln"></div><b>${t}</b><small>${nameHtml}</small></div>`; }
  function fixSg(html, cls) {
    const BLOCK = /<div class="sg">((?:<div>(?:<img[^>]*>)?<div class="ln"><\/div><b>[^<]*<\/b><small>(?:[^<]|<br>)*<\/small><\/div>)+)<\/div>/g;
    const BOX = /<div>(?:<img[^>]*>)?<div class="ln"><\/div><b>([^<]*)<\/b><small>((?:[^<]|<br>)*)<\/small><\/div>/g;
    return html.replace(BLOCK, (m, inner) => '<div class="sg">' + inner.replace(BOX, (mm, t, nm) => {
      if (t === 'প্রধান শিক্ষক') return box(t, nm || esc(S.cfg.head || ''), S.cfg.headSig);
      if (t === 'সহকারী প্রধান শিক্ষক') return box(t, nm || esc(S.cfg.asst || ''), S.cfg.asstSig);
      if (PREPT.includes(t)) return box(t, nm || (esc(P().name || '') + (pDesig() ? '<br>' + esc(pDesig()) : '')), P().sig);
      if (t === 'শ্রেণি শিক্ষক' && cls) { const o = ctG(cls); return box(t, nm || esc(o.name || ''), o.sig); }
      return mm;
    }) + '</div>');
  }
  /* টিসি/প্রত্যয়নপত্রের স্বাক্ষর-বক্স আলাদা মার্কআপে */
  function fixDoc(html) {
    const BOX = /<div><div style="border-top:1px solid #111;width:140px;margin:0 auto 2px"><\/div><b>([^<]*)<\/b>(?:<br><small>([^<]*)<\/small>)?<\/div>/g;
    const im = s => (s ? `<img src="${s}" style="display:block;margin:-38px auto 0;height:38px;max-width:140px;object-fit:contain;position:relative">` : '');
    const ln = '<div style="border-top:1px solid #111;width:140px;margin:0 auto 2px"></div>';
    html = html.replace(BOX, (m, t, nm) => {
      let img = '', name = nm || '';
      if (t === 'প্রধান শিক্ষক') { img = S.cfg.headSig; name = name || esc(S.cfg.head || ''); }
      else if (t === 'সহকারী প্রধান শিক্ষক') { img = S.cfg.asstSig; name = name || esc(S.cfg.asst || ''); }
      else if (PREPT.includes(t)) { img = P().sig; name = (esc(P().name || '') + (pDesig() ? '<br>' + esc(pDesig()) : '')) || ''; }
      else return m;
      return `<div>${im(img)}${ln}<b>${t}</b>${name ? '<br><small>' + name + '</small>' : ''}</div>`;
    });
    /* স্বাক্ষরের ছবির জন্য সামান্য বেশি ফাঁকা */
    return html.replace(/justify-content:space-between;margin-top:26px/g, 'justify-content:space-between;margin-top:48px').replace(/justify-content:space-between;margin-top:30px/g, 'justify-content:space-between;margin-top:50px');
  }

  const vTab0 = window.vTab;
  window.vTab = function () { return fixSg(vTab0.apply(this, arguments), V.cls); };

  const vDash0 = window.vDash;
  window.vDash = function () {
    let h = vDash0.apply(this, arguments);
    if (!/class="sheet"/.test(h) || /class="sg"/.test(h)) return h;
    let cl = V.dcl || V.cls; const al = TCL[S.cfg.term];
    if (cl != '*' && al && (+cl < al[0] || +cl > al[1])) cl = V.cls;
    const boxes = [['প্রস্তুতকারী']];
    if (cl != '*') boxes.push(['শ্রেণি শিক্ষক']);
    boxes.push(['সহকারী প্রধান শিক্ষক', S.cfg.asst], ['প্রধান শিক্ষক', S.cfg.head]);
    h = h.replace(/<\/div>\s*$/, sig(boxes) + '</div>');
    return fixSg(h, cl == '*' ? null : cl);
  };

  const dsh0 = window.dsh;
  window.dsh = function () { return fixDoc(dsh0.apply(this, arguments)); };

  /* ---------- ২) সেটিংসে প্রস্তুতকারীর জায়গা ---------- */
  window.prepSet = (k, v) => { S.cfg.prep = S.cfg.prep || {}; S.cfg.prep[k] = v; save(); };
  window.prepDel = () => { S.cfg.prep = S.cfg.prep || {}; S.cfg.prep.sig = ''; save(); render(); };
  window.prepUp = f => { if (!f) return; readClean(f, d => { S.cfg.prep = S.cfg.prep || {}; S.cfg.prep.sig = d; save(); render(); }); };
  const prepCard = () => {
    const p = P();
    return `<div class="card"><h3>প্রস্তুতকারীর নাম ও স্বাক্ষর <small>(টেবুলেশন শিট, ফলাফল দর্পণ, টিসি/প্রত্যয়ন ও রেজিস্টারে স্বয়ংক্রিয় বসবে)</small></h3><div class="g"><div><label>নাম</label><input value="${esc(p.name || '')}" placeholder="যেমন: শারমিন আরা" onchange="prepSet('name',this.value)"></div><div><label>পদবি</label><input value="${esc(pDesig())}" onchange="prepSet('desig',this.value)"></div><div><label>স্বাক্ষর (ছবি)</label><input type="file" accept="image/*" onchange="prepUp(this.files[0])">${p.sig ? `<div style="margin-top:4px"><img src="${p.sig}" style="max-height:44px;max-width:140px;background:#fff;border:1px solid #ccc;padding:2px"> <button class="btn s r" onclick="prepDel()">মুছুন</button></div>` : '<small>স্বাক্ষর দেওয়া হয়নি</small>'}</div></div></div>`;
  };
  const vSet0 = window.vSet;
  window.vSet = function () {
    const h = vSet0.apply(this, arguments), k = '<div class="card"><h3>পরীক্ষার রুটিন</h3>';
    return h.includes(k) ? h.replace(k, prepCard() + k) : h + prepCard();
  };

  /* ---------- ৩) স্বাক্ষরের ছবি পরিষ্কার করা ---------- */
  /* ছবির আলো অসমান হলেও কাজ করে: ছবিকে টাইলে ভেঙে প্রতিটির কাগজের উজ্জ্বলতা মেপে সেই অনুযায়ী কালি আলাদা করা হয়।
     ফলে ঘোলা ধূসর পেছন বাদ যায়, শুধু কলমের দাগ থাকে (স্বচ্ছ PNG — সাদা কাগজে সাদাই দেখায়)। */
  function cleanImg(img) {
    const k = Math.min(1, 360 / Math.max(img.width, img.height)), w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, w, h);
    const id = cx.getImageData(0, 0, w, h), d = id.data, n = w * h;
    let tr = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) tr++;
    if (tr > n * 0.02) return cv.toDataURL('image/png');          /* আগে থেকেই স্বচ্ছ — যেমন আছে তেমন */
    const L = new Float32Array(n);
    for (let i = 0; i < n; i++) L[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2];
    const T = 6, tw = Math.ceil(w / T), th = Math.ceil(h / T), bg = new Float32Array(T * T);
    for (let ty = 0; ty < T; ty++) for (let tx = 0; tx < T; tx++) {
      const a = [];
      for (let y = ty * th; y < Math.min(h, (ty + 1) * th); y++) for (let x = tx * tw; x < Math.min(w, (tx + 1) * tw); x += 2) a.push(L[y * w + x]);
      a.sort((p, q) => p - q); bg[ty * T + tx] = a.length ? a[Math.floor(a.length * 0.9)] : 255;
    }
    const bgAt = (x, y) => {
      const fx = Math.min(T - 1, Math.max(0, x / tw - 0.5)), fy = Math.min(T - 1, Math.max(0, y / th - 0.5));
      const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(T - 1, x0 + 1), y1 = Math.min(T - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
      return (bg[y0 * T + x0] * (1 - ax) + bg[y0 * T + x1] * ax) * (1 - ay) + (bg[y1 * T + x0] * (1 - ax) + bg[y1 * T + x1] * ax) * ay;
    };
    const A = new Float32Array(n); let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, nm = Math.min(255, L[i] / Math.max(bgAt(x, y), 1) * 255);
      let a = Math.min(1, Math.max(0, (205 - nm) / (205 - 95))); if (a < 0.12) a = 0; a = Math.min(1, a * 1.15);
      A[i] = a; if (a > 0.2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return cv.toDataURL('image/png');                  /* কালি পাওয়া যায়নি — মূল ছবিই থাকুক */
    const pad = 6; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = document.createElement('canvas'); out.width = cw; out.height = ch;
    const oc = out.getContext('2d'), od = oc.createImageData(cw, ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const j = 4 * (y * cw + x), a = A[(y + y0) * w + (x + x0)];
      od.data[j] = 20; od.data[j + 1] = 20; od.data[j + 2] = 20; od.data[j + 3] = Math.round(a * 255);
    }
    oc.putImageData(od, 0, 0);
    return out.toDataURL('image/png');
  }
  function readClean(file, done) {
    const r = new FileReader();
    r.onload = e => { const i = new Image(); i.onload = () => { let d; try { d = cleanImg(i); } catch (er) { d = null; } if (!d) { const c = document.createElement('canvas'); const k = Math.min(1, 300 / Math.max(i.width, i.height)); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); d = c.toDataURL('image/png'); } done(d); }; i.src = e.target.result; };
    r.readAsDataURL(file);
  }
  /* বিদ্যমান স্বাক্ষর-আপলোড (প্রধান/সহকারী প্রধান/শ্রেণি শিক্ষক) এখন একই পরিষ্কার করার পথে যায় */
  window.sigUp = function (f, t, c) {
    if (!f) return;
    readClean(f, d => { if (t == 'ct') ctSet(c, 'sig', d); else { S.cfg[t] = d; save(); } render(); });
  };
})();
