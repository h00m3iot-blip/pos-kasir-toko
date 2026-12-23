let keranjang = [];
let kategoriAktif = 'SEMUA';
let potonganPoinAktif = 0;
let idSOAktif = '';

function renderKategori() {
  const unik = ['SEMUA', ...new Set(daftarProduk.map(p => p.kategori || 'Umum'))];
  document.getElementById('barKategori').innerHTML = unik.map(k => `
    <button onclick="kategoriAktif='${escHtml(k)}'; renderKategori(); renderProduk();"
      class="px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${kategoriAktif === k ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
      ${escHtml(k)}
    </button>
  `).join('');
}

function renderProduk() {
  const q = document.getElementById('inpCari').value.toLowerCase().trim();
  const filtered = daftarProduk.filter(p => (kategoriAktif === 'SEMUA' || (p.kategori || 'Umum') === kategoriAktif) && (!q || p.nama.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q)));
  document.getElementById('gridProduk').innerHTML = filtered.map(p => `
    <div onclick="tambahKeKeranjang('${escHtml(p.barcode)}')" class="bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700 hover:border-sky-500 rounded-xl p-3 flex flex-col justify-between cursor-pointer text-white transition">
      <div>
        <div class="flex justify-between items-center text-[11px] text-slate-400 mb-1">
          <span>${escHtml(p.kategori || 'Umum')}</span>
          <span class="${p.stok <= 5 ? 'text-red-400 font-bold' : 'text-slate-400'}">Stok: ${p.stok}</span>
        </div>
        <h3 class="font-bold text-sm line-clamp-2 leading-snug">${escHtml(p.nama)}</h3>
      </div>
      <div class="mt-3 pt-2 border-t border-slate-700/70">
        <div class="text-base font-extrabold text-emerald-400">${fmtRp(p.jual)}</div>
        ${p.grosir > 0 ? `<div class="text-[11px] text-sky-400">Grosir: ${fmtRp(p.grosir)} (≥${p.minGrosir})</div>` : ''}
      </div>
    </div>
  `).join('');
}

function cekEnterBarcode(e) {
  if (e.key === 'Enter') {
    const ketemu = daftarProduk.find(p => p.barcode === e.target.value.trim());
    if (ketemu) { tambahKeKeranjang(ketemu.barcode); e.target.value = ''; renderProduk(); }
  }
}

function renderDropdownMember() {
  const sel = document.getElementById('selMemberAktif');
  sel.innerHTML = `<option value="-1">Pelanggan Umum (Ecer / Min Grosir)</option>` +
    daftarMember.map((m, i) => `<option value="${i}">${escHtml(m.nama)} (${m.level} • ${m.poin} Poin)</option>`).join('');
}

function pilihMemberKeranjang() {
  const idx = Number(document.getElementById('selMemberAktif').value);
  potonganPoinAktif = 0;
  const box = document.getElementById('boxInfoPoin');
  if (idx >= 0 && daftarMember[idx]) {
    box.classList.remove('hidden');
    document.getElementById('lblPoinMember').textContent = `Poin: ${daftarMember[idx].poin} (1 Poin = ${fmtRp(sysCfg.nilaiTukarPoin)})`;
  } else box.classList.add('hidden');
  hitungUlangSemuaHarga();
}

let poinTerpakaiAktif = 0;

function tukarPoinDiskon() {
  const idx = Number(document.getElementById('selMemberAktif').value);
  if (idx < 0 || !daftarMember[idx]) {
    tampilToast('Pilih member terlebih dahulu!');
    return;
  }

  const saldoPoin = Number(daftarMember[idx].poin || 0);
  const kelipatan = Math.max(1, Number(sysCfg.minTukarPoin || 50));

  if (saldoPoin < kelipatan) {
    tampilToast(`Poin belum cukup! Minimal penukaran adalah ${kelipatan} poin (Saldo: ${saldoPoin} poin).`);
    return;
  }

  // Hitung berapa paket kelipatan yang bisa ditukar (misal saldo 120 poin, kelipatan 50 -> tukar 100 poin, sisa 20 poin)
  const paketTukar = Math.floor(saldoPoin / kelipatan);
  poinTerpakaiAktif = paketTukar * kelipatan;
  potonganPoinAktif = poinTerpakaiAktif * Number(sysCfg.nilaiTukarPoin || 100);

  tampilToast(`✅ Tukar ${poinTerpakaiAktif} poin = Diskon ${fmtRp(potonganPoinAktif)} (Sisa poin nanti: ${saldoPoin - poinTerpakaiAktif})`);
  renderKeranjang();
}


function hitungHargaItem(prod, qty) {
  const idxM = Number(document.getElementById('selMemberAktif').value);
  const isGrosir = (idxM >= 0 && daftarMember[idxM] && String(daftarMember[idxM].level).toUpperCase() === 'GROSIR');
  return (prod.grosir > 0 && (isGrosir || (prod.minGrosir > 0 && qty >= prod.minGrosir))) ? prod.grosir : prod.jual;
}

function tambahKeKeranjang(barcode) {
  const prod = daftarProduk.find(p => p.barcode === barcode);
  if (!prod) return;
  const ada = keranjang.find(k => k.barcode === barcode);
  if (ada) {
    ada.qty += 1;
    ada.hargaSatuan = hitungHargaItem(prod, ada.qty);
    ada.subtotal = Math.round((ada.qty * ada.hargaSatuan) / 100) * 100;
  } else {
    const hrg = hitungHargaItem(prod, 1);
    keranjang.push({ barcode: prod.barcode, nama: prod.nama, qty: 1, hargaSatuan: hrg, hargaModal: prod.beli, subtotal: hrg });
  }
  renderKeranjang();
}

function hitungUlangSemuaHarga() {
  keranjang.forEach(it => {
    const p = daftarProduk.find(x => x.barcode === it.barcode);
    if (p) { it.hargaSatuan = hitungHargaItem(p, it.qty); it.subtotal = Math.round((it.qty * it.hargaSatuan) / 100) * 100; }
  });
  renderKeranjang();
}

function ubahQty(idx, delta) {
  const it = keranjang[idx];
  const p = daftarProduk.find(x => x.barcode === it.barcode);
  if (it.qty + delta > 0) {
    it.qty = Number((it.qty + delta).toFixed(3));
    if (p) it.hargaSatuan = hitungHargaItem(p, it.qty);
    it.subtotal = Math.round((it.qty * it.hargaSatuan) / 100) * 100;
  } else keranjang.splice(idx, 1);
  renderKeranjang();
}

function hitungTotalAkhirKeranjang() {
  const kotor = keranjang.reduce((a, b) => a + b.subtotal, 0);
  return terapkanPembulatan(Math.max(0, kotor - potonganPoinAktif));
}

function renderKeranjang() {
  document.getElementById('listKeranjang').innerHTML = keranjang.map((it, idx) => `
    <div class="bg-slate-800 border border-slate-700 rounded-xl p-2.5 flex items-center justify-between gap-2">
      <div onclick="bukaEditItem(${idx})" class="flex-1 min-w-0 cursor-pointer">
        <div class="font-bold text-sm text-white truncate">${it.qty}x ${escHtml(it.nama)}</div>
        <div class="text-xs text-sky-400 font-semibold">${fmtRp(it.subtotal)} <span class="text-slate-400">(@${it.hargaSatuan.toLocaleString('id-ID')})</span></div>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button onclick="ubahQty(${idx}, -1)" class="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold">-</button>
        <button onclick="ubahQty(${idx}, 1)" class="w-8 h-8 rounded-lg bg-sky-600 hover:bg-sky-500 font-bold">+</button>
        <button onclick="keranjang.splice(${idx}, 1); renderKeranjang();" class="w-8 h-8 rounded-lg bg-red-600 hover:bg-red-500 font-bold">✕</button>
      </div>
    </div>
  `).join('');
  document.getElementById('lblTotalItem').textContent = `${keranjang.length} item`;
  document.getElementById('lblTotalTagihan').textContent = fmtRp(hitungTotalAkhirKeranjang());
}

function kosongkanKeranjang() {
  keranjang = [];
  potonganPoinAktif = 0;
  idSOAktif = '';
  window.__namaPelangganSO = '';
  const boxSO = document.getElementById('boxPelangganSO');
  if (boxSO) boxSO.classList.add('hidden');
  renderKeranjang();
}

function bukaEditItem(idx) {
  const it = keranjang[idx];
  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-sm p-5 space-y-3">
      <h3 class="font-bold text-sky-400 text-base truncate">${escHtml(it.nama)}</h3>
      <div><label class="text-xs text-slate-400">Jumlah / Berat:</label><input id="edtQty" type="number" step="0.01" value="${it.qty}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 font-bold mt-1" /></div>
      <div><label class="text-xs text-slate-400">Atau Beli Nominal Rupiah:</label><input id="edtNominal" type="number" placeholder="Opsional" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-emerald-400 font-bold mt-1" /></div>
      <div><label class="text-xs text-slate-400">Harga Satuan (Rp):</label><input id="edtHarga" type="number" value="${it.hargaSatuan}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 font-bold mt-1" /></div>
      <div class="flex gap-2 pt-2">
        <button onclick="simpanEditItem(${idx})" class="flex-1 bg-emerald-600 py-2.5 rounded-xl font-bold text-sm">Terapkan</button>
        <button onclick="tutupModal()" class="flex-1 bg-red-600 py-2.5 rounded-xl font-bold text-sm">Batal</button>
      </div>
    </div>
  `);
}

function simpanEditItem(idx) {
  const it = keranjang[idx];
  const hrgBaru = Number(document.getElementById('edtHarga').value);
  if (hrgBaru > 0 && it.hargaModal > 0 && hrgBaru < it.hargaModal) { tampilToast(`DITOLAK! Harga jual < modal (${fmtRp(it.hargaModal)})`); return; }
  if (hrgBaru > 0) it.hargaSatuan = hrgBaru;
  const nom = Number(document.getElementById('edtNominal').value);
  if (nom > 0 && it.hargaSatuan > 0) { it.qty = Number((nom / it.hargaSatuan).toFixed(3)); it.subtotal = nom; }
  else { const q = Number(document.getElementById('edtQty').value); if (q > 0) it.qty = q; it.subtotal = Math.round((it.qty * it.hargaSatuan) / 100) * 100; }
  tutupModal(); renderKeranjang();
}
function updateHoldBadge() {
  const el = document.getElementById('lblHoldCount');
  const btn = document.getElementById('btnHoldKasir');
  if (el) el.textContent = keranjangHold.length;
  if (btn) {
    btn.className = (keranjangHold.length > 0)
      ? 'btn-hold-aktif font-extrabold py-2.5 rounded-xl text-xs lg:text-sm transition'
      : 'btn-hold-normal font-bold py-2.5 rounded-xl text-xs lg:text-sm transition';
  }
  localStorage.setItem('pos_hold', JSON.stringify(keranjangHold));
}
function tahanKeranjangHold() {
  if (keranjang.length > 0) {
    const nama = prompt('Catatan Hold:', 'Antrean ' + (keranjangHold.length + 1));
    if (nama === null) return;
    keranjangHold.push({ nama, items: [...keranjang] });
    kosongkanKeranjang(); updateHoldBadge(); tampilToast(`Hold disimpan: ${nama}`);
  } else if (keranjangHold.length > 0) {
    const h = keranjangHold.shift();
    keranjang = h.items || []; updateHoldBadge(); renderKeranjang(); tampilToast(`Melanjutkan: ${h.nama}`);
  } else tampilToast('Tidak ada keranjang Hold.');
}
