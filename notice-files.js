/* নোটিশের পিডিএফ সংযুক্তি — পোর্টালের index.html-এ নোটিশ ফাইলের পরে লোড হবে */
(function () {
  const C = () => DB.collection('publishedMeta');
  let items = null;
  const card = document.createElement('div');
  card.className = 'card np';
  card.innerHTML = '<h3>📎 নোটিশে পিডিএফ যুক্ত করুন</h3><label>কোন নোটিশ</label><select></select>' +
    '<label>পিডিএফ (একসাথে ২-৩টি বেছে নিতে পারেন, প্রতিটি ৪ MB-এর মধ্যে)</label><input type="file" accept="application/pdf" multiple>' +
    '<p><button class="btn">আপলোড করুন</button> <small></small></p>';
  const sel = card.querySelector('select'), inp = card.querySelector('input'), btn = card.querySelector('button'), msg = card.querySelector('small');
  async function load() {
    const s = await C().doc('notices').get();
    items = (s.exists && s.data().items) || [];
    const cur = sel.value;
    sel.innerHTML = '';
    items.forEach(n => sel.add(new Option(n.dateL + ' — ' + n.title, n.id)));
    if (items.some(n => n.id == cur)) sel.value = cur;
  }
  const read = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
  btn.onclick = async () => {
    const F = [...inp.files], id = sel.value;
    if (!id || !F.length) return alert('নোটিশ ও পিডিএফ বেছে নিন');
    if (F.some(f => f.size > 4 * 1024 * 1024)) return alert('প্রতিটি ফাইল ৪ MB-এর মধ্যে রাখুন');
    btn.disabled = true; msg.textContent = 'আপলোড হচ্ছে…';
    try {
      const old = await C().doc('nfl_' + id).get();
      const list = (old.exists && old.data().files) || [];
      for (const [k, f] of F.entries()) {
        const d = await read(f), key = 'nf_' + id + '_' + Date.now() + '_' + k, parts = Math.ceil(d.length / 700000);
        for (let i = 0; i < parts; i++) await C().doc(key + '_' + i).set({ d: d.slice(i * 700000, (i + 1) * 700000) });
        list.push({ key, name: f.name, parts });
      }
      await C().doc('nfl_' + id).set({ files: list });
      msg.textContent = '✔ হয়েছে। এই নোটিশে মোট ফাইল: ' + list.length; inp.value = '';
    } catch (e) { msg.textContent = 'হয়নি: ' + e.message; }
    btn.disabled = false;
  };
  const R = window.render;
  window.render = function () {
    R();
    const a = document.querySelector('#app');
    if (V.tab == 8 && a) {
      a.prepend(card);
      load().catch(e => { msg.textContent = 'তালিকা আনা যায়নি: ' + e.message; });
    }
  };
})();
