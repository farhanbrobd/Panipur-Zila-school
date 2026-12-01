/* নোটিশ ও অনলাইন নোটিশ রেজিস্টার — ফলাফল পোর্টালের জন্য (index.html-এর পরে লোড হবে)
   - নোটিশ লিখে ইস্যু করলে: ছাপার উপযোগী পাতা (প্রধান ও সহকারী প্রধান শিক্ষকের স্বাক্ষরসহ)
   - প্রতিটি ইস্যু অনলাইন রেজিস্টারে (Firestore "notices") ক্রমিক নম্বরসহ সেভ হয়; মোছা যায় না, শুধু বাতিল করা যায়
   - ইস্যুর সাথে সাথে publishedMeta/notices-এ প্রকাশ হয়, মূল ওয়েবসাইট নিজে থেকে তা দেখায় */
(function () {
  const NC = { list: [], loaded: 0, loading: 0, mode: 'new', form: null, view: null, copies: 1 };
  const CATS = { General: 'সাধারণ', Academic: 'একাডেমিক', Exam: 'পরীক্ষা', Admission: 'ভর্তি' };
  const COLL = () => CO('notices');
  const ALL = ['1','2','3','4','5','6','7','8','9','10'];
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
    const items = NC.list.filter(n => !n.cancelled).slice(0, 100).map(n => ({ id: n.id, serial: n.serial, memo: n.memo || '', date: n.date, title: n.title, body: n.body, cat: n.cat, cls: norm(n.cls), clsLabel: clsL(n.cls) }));
    const sign = { head: S.cfg.head || '', asst: S.cfg.asst || '', headSig: S.cfg.headSig || '', asstSig: S.cfg.asstSig || '' };
    await DB.collection('publishedMeta').doc('notices').set({ items, sign, updatedAt: Date.now() });
    return 'মূল ওয়েবসাইটেও প্রকাশ হয়েছে।';
  }

  window.nRepub = async function () { try { alert(await nPub()); } catch (e) { alert('প্রকাশ হয়নি: ' + e.message); } };
  window.nOpen = function () { V.tab = 8; render(); };
  window.nSet = (k, v) => { NC.form[k] = v; };
  window.nMode = m => { NC.mode = m; render(); };
  window.nShow = id => { NC.view = id; NC.mode = 'new'; render(); window.scrollTo(0, document.body.scrollHeight); };
  window.nCls = (i, on) => { const a = new Set(norm(NC.form.cls)); on ? a.add(String(i)) : a.delete(String(i)); NC.form.cls = [...a]; render(); };
  window.nPre = k => {
    const P = { all: ALL, pri: ['1','2','3','4','5'], sec: ['6','7','8','9','10'], jun: ['6','7','8'], top: ['9','10'], none: [] };
    NC.form.cls = (P[k] || []).slice(); render();
  };
  window.nMemoMode = v => { NC.form.memoMode = v; render(); };
  window.nCop = v => { NC.copies = Math.max(1, Math.min(60, +v || 1)); render(); };

  window.nIssue = async function () {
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
      NC.form = blank(); NC.view = id; render();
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

  function sheet(n) {
    return `<div class="sheet pb" style="margin-bottom:14px;min-height:560px">${hd('নোটিশ')}
<div style="display:flex;justify-content:space-between;font-size:14px"><span>${n.memo ? '<b>স্মারক নং:</b> ' + esc(n.memo) : ''}</span><span><b>তারিখ:</b> ${fdt(n.date)}</span></div>
${n.cancelled ? '<div style="color:#c0392b;font-weight:700;text-align:center;margin:6px 0">[ বাতিলকৃত নোটিশ ]</div>' : ''}
<p style="margin:14px 0 6px;font-size:16px"><b>বিষয়: ${esc(n.title)}</b> <small>(${clsL(n.cls)})</small></p>
<div style="line-height:2.1;font-size:15px;text-align:justify;white-space:pre-line;min-height:260px">${esc(n.body)}</div>
${sig([['সহকারী প্রধান শিক্ষক', S.cfg.asst, S.cfg.asstSig], ['প্রধান শিক্ষক', S.cfg.head, S.cfg.headSig]])}
<p style="font-size:12px;margin-top:22px"><b>অনুলিপি:</b> সকল শ্রেণি শিক্ষক / বিদ্যালয়ের নোটিশ বোর্ড / ওয়েবসাইট / অফিস নথি</p></div>`;
  }

  window.vNotice = function () {
    if (!NC.loaded && !NC.loading) { NC.loading = 1; nLoad(); }
    if (!NC.form) NC.form = blank();
    const f = NC.form, v = NC.list.find(n => n.id == NC.view);
    let h = `<div class="card"><h3>📢 নোটিশ ও অনলাইন রেজিস্টার</h3><div class="g"><div><label>দেখুন</label><select onchange="nMode(this.value)">${opts({ new: 'নতুন নোটিশ লিখুন', reg: 'নোটিশ রেজিস্টার (অনলাইন বই)' }, NC.mode)}</select></div></div></div>`;
    if (!NC.loaded) return h + '<div class="card">রেজিস্টার লোড হচ্ছে…</div>';
    if (NC.mode == 'reg') {
      const rows = NC.list.slice().sort((a, b) => a.serial - b.serial);
      return h + `<div class="card"><button class="btn" onclick="print()">🖨 রেজিস্টার প্রিন্ট</button> <button class="btn" onclick="nRepub()">🌐 ওয়েবসাইটে আবার প্রকাশ (স্বাক্ষরসহ)</button> <small>মোট ${bn(rows.length)}টি নোটিশ। ক্রমিক নম্বর স্বয়ংক্রিয়; কোনো নোটিশ মোছা যায় না।</small></div>
<div class="sheet" style="max-width:none">${hd('নোটিশ রেজিস্টার')}<div class="scroll"><table><tr><th>ক্রমিক</th><th>স্মারক নং</th><th>তারিখ</th><th>বিষয়</th><th>শ্রেণি</th><th>ধরন</th><th>অবস্থা / মন্তব্য</th><th class="np">কাজ</th></tr>${rows.map(n => `<tr${n.cancelled ? ' style="color:#c0392b"' : ''}><td>${bn(n.serial)}</td><td>${esc(n.memo || '—')}</td><td>${fdt(n.date)}</td><td class="l">${esc(n.title)}</td><td>${clsL(n.cls)}</td><td>${CATS[n.cat] || ''}</td><td>${n.cancelled ? 'বাতিল: ' + esc(n.cancelReason || '') : 'বলবৎ'}</td><td class="np"><button class="btn s" onclick="nShow('${n.id}')">খুলুন/প্রিন্ট</button>${n.cancelled ? '' : ' <button class="btn s r" onclick="nCancel(\'' + n.id + '\')">বাতিল</button>'}</td></tr>`).join('')}</table></div>${sig([['রেজিস্টার রক্ষণাবেক্ষণকারী'], ['সহকারী প্রধান শিক্ষক', S.cfg.asst], ['প্রধান শিক্ষক', S.cfg.head]])}</div>`;
    }
    h += `<div class="card"><h3>নতুন নোটিশ</h3><div class="g"><div><label>ইস্যুর তারিখ</label><input type="date" value="${esc(f.date)}" onchange="nSet('date',this.value)"></div><div><label>ধরন (ওয়েবসাইটের ফিল্টার)</label><select onchange="nSet('cat',this.value)">${opts(CATS, f.cat)}</select></div></div>
<div style="margin-top:10px"><label>কোন কোন শ্রেণির জন্য <b style="color:var(--pri)">(নির্বাচিত: ${clsL(f.cls)})</b></label>
<div style="display:flex;flex-wrap:wrap;gap:6px;margin:4px 0"><button class="btn s" onclick="nPre('all')">সব শ্রেণি</button><button class="btn s" onclick="nPre('pri')">১–৫</button><button class="btn s" onclick="nPre('sec')">মাধ্যমিক ৬–১০</button><button class="btn s" onclick="nPre('jun')">৬–৮</button><button class="btn s" onclick="nPre('top')">৯–১০</button><button class="btn s r" onclick="nPre('none')">সব মুছুন</button></div>
<div class="g2">${ALL.map(i => `<label style="display:flex;gap:6px;align-items:center;font-size:14px;color:var(--fg)"><input type="checkbox" style="width:auto"${norm(f.cls).includes(i) ? ' checked' : ''} onchange="nCls(${i},this.checked)"> শ্রেণি ${bn(i)}</label>`).join('')}</div></div>
<div class="g" style="margin-top:10px"><div><label>স্মারক নম্বর</label><select onchange="nMemoMode(this.value)">${opts({ auto: 'স্বয়ংক্রিয় (ডিফল্ট)', manual: 'নিজে লিখব', none: 'স্মারক নম্বর থাকবে না' }, f.memoMode)}</select></div>${f.memoMode == 'manual' ? `<div><label>স্মারক নম্বর লিখুন</label><input value="${esc(f.memo)}" placeholder="যেমন: পিজেএস/২০২৬/১২৫" onchange="nSet('memo',this.value)"></div>` : f.memoMode == 'auto' ? `<div><label>স্বয়ংক্রিয় নম্বর (ইস্যুর সময় বসবে)</label><input disabled value="${esc(autoMemo(f.date, nextSerial()))}"></div>` : ''}</div>
<label style="margin-top:10px">বিষয় (শিরোনাম)</label><input value="${esc(f.title)}" onchange="nSet('title',this.value)">
<label style="margin-top:10px">নোটিশের লেখা</label><textarea rows="9" onchange="nSet('body',this.value)">${esc(f.body)}</textarea>
<p style="font-size:13px">${S.cfg.headSig ? '✔' : '⚠'} প্রধান শিক্ষকের স্বাক্ষর ${S.cfg.headSig ? 'পাওয়া গেছে' : 'আপলোড করা নেই (রুটিন ও সেটিংস → শিক্ষকদের নাম ও স্বাক্ষর)'} &nbsp; ${S.cfg.asstSig ? '✔' : '⚠'} সহকারী প্রধান শিক্ষকের স্বাক্ষর ${S.cfg.asstSig ? 'পাওয়া গেছে' : 'আপলোড করা নেই'}</p>
<p><button class="btn" onclick="nIssue()">✔ ইস্যু করুন ও রেজিস্টারে তুলুন</button> <small>ইস্যু করলে প্রধান ও সহকারী প্রধান শিক্ষকের স্বাক্ষরসহ ছাপার পাতা নিচে আসবে এবং মূল ওয়েবসাইটে প্রকাশ হবে।</small></p></div>`;
    if (v) h += `<div class="card"><div class="g"><div><label>কপির সংখ্যা (সব শ্রেণির জন্য)</label><input type="number" min="1" max="60" value="${NC.copies}" onchange="nCop(this.value)"></div><div><label>&nbsp;</label><button class="btn" onclick="print()">🖨 প্রিন্ট (${bn(NC.copies)} কপি)</button></div></div></div>` + Array.from({ length: NC.copies }, () => sheet(v)).join('');
    return h;
  };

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
})();
