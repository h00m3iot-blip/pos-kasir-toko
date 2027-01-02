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

  const grid = document.getElementById('gridProduk');
  if (!grid) return;

  // Sesuaikan jumlah kolom otomatis: 2 kolom di HP sempit, 3 di layar sedang, 4-5 di tablet/laptop
  const lebarLayar = window.innerWidth;
  const kol = lebarLayar < 640 ? 2 : (lebarLayar < 1024 ? 3 : (Number(sysCfg.kolomProduk) || 4));
  grid.style.gridTemplateColumns = `repeat(${kol}, minmax(0, 1fr))`;

  grid.innerHTML = filtered.map(p => `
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

window.addEventListener('resize', renderProduk);


function cekEnterBarcode(e) {
  if (e.key === 'Enter') {
    const ketemu = daftarProduk.find(p => p.barcode === e.target.value.trim());
    if (ketemu) { tambahKeKeranjang(ketemu.barcode); e.target.value = ''; renderProduk(); }
  }
}

function renderDropdownMember() {
  const sel = document.getElementById('selMemberAktif');
  if (!sel) return;

  const q = (document.getElementById('inpCariMember')?.value || '').toLowerCase().trim();
  const nilaiSebelumnya = sel.value;

  const hasilFilter = daftarMember
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => {
      if (!q) return true;
      const cocokNama = String(m.nama || '').toLowerCase().includes(q);
      const cocokWA = String(m.noWA || '').toLowerCase().includes(q);
      const cocokID = String(m.id || '').toLowerCase().includes(q);
      return cocokNama || cocokWA || cocokID;
    });

  let htmlOpsi = '';
  // Jika belum mengetik pencarian, tampilkan "Pelanggan Umum" di paling atas
  if (!q) {
    htmlOpsi += `<option value="-1">Pelanggan Umum (Ecer / Min Grosir)</option>`;
  }

  htmlOpsi += hasilFilter.map(({ m, i }) =>
    `<option value="${i}">${escHtml(m.nama)} • ${escHtml(m.noWA || '-')} (${m.level} • ${m.poin} Poin)</option>`
  ).join('');

  if (q && hasilFilter.length === 0) {
    htmlOpsi = `<option value="-1">-- Tidak ditemukan (Pelanggan Umum) --</option>`;
  }

  sel.innerHTML = htmlOpsi;

  // Jika kasir sedang mencari lewat No. HP/Nama dan ketemu hasil, otomatis pilih hasil teratas
  if (q && hasilFilter.length > 0) {
    sel.value = String(hasilFilter[0].i);
    pilihMemberKeranjang();
  } else if (!q && nilaiSebelumnya !== '-1' && daftarMember[Number(nilaiSebelumnya)]) {
    sel.value = nilaiSebelumnya;
  }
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

function pilihMemberKeranjang() {
  const idx = Number(document.getElementById('selMemberAktif').value);
  potonganPoinAktif = 0;
  poinTerpakaiAktif = 0;
  const box = document.getElementById('boxInfoPoin');
  if (idx >= 0 && daftarMember[idx]) {
    box.classList.remove('hidden');
    document.getElementById('lblPoinMember').textContent = `Poin: ${daftarMember[idx].poin} (1 Poin = ${fmtRp(sysCfg.nilaiTukarPoin)})`;
  } else {
    box.classList.add('hidden');
  }
  hitungUlangSemuaHarga();
}

function tukarPoinDiskon() {
  const idx = Number(document.getElementById('selMemberAktif').value);
  if (idx < 0 || !daftarMember[idx]) {
    tampilToast('Pilih member terlebih dahulu!');
    return;
  }

  if (potonganPoinAktif > 0) {
    potonganPoinAktif = 0;
    poinTerpakaiAktif = 0;
    tampilToast('↩️ Penukaran poin dibatalkan.');
    renderKeranjang();
    return;
  }

  const totalKotor = keranjang.reduce((a, b) => a + Number(b.subtotal || 0), 0);
  if (totalKotor <= 0) {
    tampilToast('Masukkan barang ke keranjang dulu sebelum menukar poin!');
    return;
  }

  const saldoPoin = Number(daftarMember[idx].poin || 0);
  const kelipatan = Math.max(1, Number(sysCfg.minTukarPoin || 50));
  const nilaiPerPoin = Math.max(1, Number(sysCfg.nilaiTukarPoin || 100));

  if (saldoPoin < kelipatan) {
    tampilToast(`Poin belum cukup! Minimal penukaran adalah ${kelipatan} poin (Saldo: ${saldoPoin} poin).`);
    return;
  }

  const maxPaketSaldo = Math.floor(saldoPoin / kelipatan);
  const maxPaketBelanja = Math.floor(totalKotor / (kelipatan * nilaiPerPoin));
  const maxPaket = Math.min(maxPaketSaldo, Math.max(1, maxPaketBelanja));
  const maxPoinBisaTukar = maxPaket * kelipatan;

  // Jika hanya bisa 1 paket kelipatan, langsung terapkan tanpa dialog
  if (maxPaket === 1) {
    terapkanTukarPoinSebagian(kelipatan, totalKotor, saldoPoin);
    return;
  }

  // Jika saldo poin cukup untuk beberapa kelipatan, tampilkan pilihan jumlah poin yang ingin ditukar
  const opsiPaket = [];
  for (let p = 1; p <= Math.min(maxPaket, 6); p++) {
    const jmlP = p * kelipatan;
    opsiPaket.push(jmlP);
  }
  if (!opsiPaket.includes(maxPoinBisaTukar)) opsiPaket.push(maxPoinBisaTukar);

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:92%; max-width:380px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:15px; font-weight:800; color:#fbbf24;">🎁 Tukar Poin Member</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <div style="font-size:12px; color:#cbd5e1;">
        Member: <b>${escHtml(daftarMember[idx].nama)}</b><br/>
        Saldo Poin: <b style="color:#34d399;">${saldoPoin} Poin</b> (1 Poin = ${fmtRp(nilaiPerPoin)})
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        ${opsiPaket.map(jmlP => `
          <button type="button" onclick="terapkanTukarPoinSebagian(${jmlP}, ${totalKotor}, ${saldoPoin}); tutupModal();"
            style="background:#0f172a; border:1px solid #f59e0b; border-radius:10px; padding:10px 8px; color:white; cursor:pointer; text-align:center;">
            <div style="font-weight:800; font-size:13px; color:#fbbf24;">${jmlP} Poin</div>
            <div style="font-size:11px; color:#34d399;">Potong ${fmtRp(Math.min(totalKotor, jmlP * nilaiPerPoin))}</div>
          </button>
        `).join('')}
      </div>
    </div>
  `);
}

function terapkanTukarPoinSebagian(jmlPoin, totalKotor, saldoPoin) {
  const nilaiPerPoin = Math.max(1, Number(sysCfg.nilaiTukarPoin || 100));
  poinTerpakaiAktif = jmlPoin;
  potonganPoinAktif = Math.min(totalKotor, jmlPoin * nilaiPerPoin);
  tampilToast(`✅ Tukar ${poinTerpakaiAktif} poin = Diskon ${fmtRp(potonganPoinAktif)} (Sisa saldo: ${saldoPoin - poinTerpakaiAktif} poin)`);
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
    ada.qty = Number((ada.qty + 1).toFixed(3));
    ada.hargaSatuan = hitungHargaItem(prod, ada.qty);
    ada.subtotal = Math.round(ada.qty * ada.hargaSatuan);
  } else {
    const hrg = hitungHargaItem(prod, 1);
    keranjang.push({ barcode: prod.barcode, nama: prod.nama, qty: 1, hargaSatuan: hrg, hargaModal: prod.beli, subtotal: Math.round(hrg) });
  }
  renderKeranjang();
}

function hitungUlangSemuaHarga() {
  keranjang.forEach(it => {
    const p = daftarProduk.find(x => x.barcode === it.barcode);
    if (p) {
      it.hargaSatuan = hitungHargaItem(p, it.qty);
      it.subtotal = Math.round(it.qty * it.hargaSatuan);
    }
  });
  renderKeranjang();
}

function ubahQty(idx, delta) {
  const it = keranjang[idx];
  const p = daftarProduk.find(x => x.barcode === it.barcode);
  if (it.qty + delta > 0) {
    it.qty = Number((it.qty + delta).toFixed(3));
    if (p) it.hargaSatuan = hitungHargaItem(p, it.qty);
    it.subtotal = Math.round(it.qty * it.hargaSatuan);
  } else {
    keranjang.splice(idx, 1);
  }
  if (keranjang.length === 0) {
    potonganPoinAktif = 0;
    poinTerpakaiAktif = 0;
  }
  renderKeranjang();
}

function hitungTotalAkhirKeranjang() {
  const kotor = keranjang.reduce((a, b) => a + Number(b.subtotal || 0), 0);
  // Pastikan potongan poin tidak pernah melebihi subtotal kotor jika item dihapus sebagian
  if (potonganPoinAktif > kotor) {
    potonganPoinAktif = kotor;
  }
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
        <button onclick="keranjang.splice(${idx}, 1); if(keranjang.length===0){potonganPoinAktif=0;poinTerpakaiAktif=0;} renderKeranjang();" class="w-8 h-8 rounded-lg bg-red-600 hover:bg-red-500 font-bold">✕</button>
      </div>
    </div>
  `).join('');

  // Tampilkan atau sembunyikan baris potongan poin secara otomatis
  const boxPot = document.getElementById('boxPotonganPoin');
  if (boxPot) {
    if (potonganPoinAktif > 0) {
      boxPot.style.display = 'flex';
      document.getElementById('lblJmlPoinTukar').textContent = poinTerpakaiAktif || 0;
      document.getElementById('lblNilaiPotonganPoin').textContent = '-' + fmtRp(potonganPoinAktif);
    } else {
      boxPot.style.display = 'none';
    }
  }

  document.getElementById('lblTotalItem').textContent = `${keranjang.length} item`;
  document.getElementById('lblTotalTagihan').textContent = fmtRp(hitungTotalAkhirKeranjang());
}

function kosongkanKeranjang() {
  keranjang = [];
  potonganPoinAktif = 0;
  poinTerpakaiAktif = 0;
  idSOAktif = '';
  window.__namaPelangganSO = '';
  const inpM = document.getElementById('inpCariMember');
  if (inpM) inpM.value = '';
  document.querySelector('#selMemberAktif option[value="SO_TEMP"]')?.remove();
  renderDropdownMember();
  const selM = document.getElementById('selMemberAktif');
  if (selM) selM.value = '-1';
  document.getElementById('boxInfoPoin')?.classList.add('hidden');
  document.getElementById('boxPelangganSO')?.classList.add('hidden');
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
  if (hrgBaru > 0 && it.hargaModal > 0 && hrgBaru < it.hargaModal) {
    tampilToast(`DITOLAK! Harga jual < modal (${fmtRp(it.hargaModal)})`);
    return;
  }
  if (hrgBaru > 0) it.hargaSatuan = hrgBaru;
  const nom = Number(document.getElementById('edtNominal').value);
  if (nom > 0 && it.hargaSatuan > 0) {
    it.qty = Number((nom / it.hargaSatuan).toFixed(3));
    it.subtotal = Math.round(nom);
  } else {
    const q = Number(document.getElementById('edtQty').value);
    if (q > 0) it.qty = q;
    it.subtotal = Math.round(it.qty * it.hargaSatuan);
  }
  tutupModal();
  renderKeranjang();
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
  // 1. Jika keranjang sedang berisi belanja -> tampilkan modal simpan Hold (tanpa prompt bawaan)
  if (keranjang.length > 0) {
    const defaultNama = 'Antrean ' + (keranjangHold.length + 1);
    tampilkanModalHTML(`
      <div style="background:#1e293b; border:2px solid #fb923c; border-radius:16px; width:92%; max-width:380px; padding:18px; space-y:12px; color:#f8fafc;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px; margin-bottom:12px;">
          <h3 style="font-size:16px; font-weight:800; color:#fdba74;">⏸️ Tahan Antrean (Hold)</h3>
          <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
        </div>
        <label style="font-size:12px; color:#cbd5e1; display:block; margin-bottom:6px;">Catatan / Nama Pelanggan:</label>
        <input id="inpCatatanHold" type="text" value="${defaultNama}"
          onkeydown="if(event.key==='Enter') simpanProsesHold()"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px 12px; font-size:14px; color:#ffffff; outline:none; margin-bottom:14px;" />
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button onclick="simpanProsesHold()" style="background:#ea580c; color:white; border:none; border-radius:10px; padding:10px; font-weight:800; font-size:13px; cursor:pointer;">⏸️ Simpan Hold</button>
          <button onclick="tutupModal()" style="background:#475569; color:white; border:none; border-radius:10px; padding:10px; font-weight:bold; font-size:13px; cursor:pointer;">Batal</button>
        </div>
      </div>
    `);
    setTimeout(() => {
      const inp = document.getElementById('inpCatatanHold');
      if (inp) { inp.focus(); inp.select(); }
    }, 50);
    return;
  }

  // 2. Jika keranjang kosong & ada 1 antrean Hold -> langsung panggil kembali
  if (keranjangHold.length === 1) {
    lanjutkanHoldIndex(0);
    return;
  }

  // 3. Jika keranjang kosong & ada >1 antrean Hold -> tampilkan daftar pilih antrean
  if (keranjangHold.length > 1) {
    tampilkanModalHTML(`
      <div style="background:#1e293b; border:2px solid #fb923c; border-radius:16px; width:92%; max-width:440px; max-height:80vh; display:flex; flex-direction:column; padding:18px; gap:10px; color:#f8fafc;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
          <h3 style="font-size:16px; font-weight:800; color:#fdba74;">▶️ Pilih Antrean Hold (${keranjangHold.length})</h3>
          <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
        </div>
        <div style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px;">
          ${keranjangHold.map((h, i) => `
            <div style="background:#0f172a; border:1px solid #334155; border-radius:10px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <div>
                <div style="font-weight:800; font-size:13px; color:#ffffff;">${escHtml(h.nama)}</div>
                <div style="font-size:11px; color:#94a3b8;">${(h.items || []).length} item belanja</div>
              </div>
              <button onclick="lanjutkanHoldIndex(${i}); tutupModal();" style="background:#16a34a; color:white; border:none; border-radius:8px; padding:7px 12px; font-weight:800; font-size:12px; cursor:pointer;">Lanjutkan</button>
            </div>
          `).join('')}
        </div>
      </div>
    `);
    return;
  }

  tampilToast('Tidak ada keranjang yang sedang di-Hold.');
}

function simpanProsesHold() {
  const nama = (document.getElementById('inpCatatanHold')?.value || '').trim() || ('Antrean ' + (keranjangHold.length + 1));
  keranjangHold.push({ nama, items: [...keranjang] });
  kosongkanKeranjang();
  updateHoldBadge();
  tutupModal();
  tampilToast(`⏸️ Keranjang ditahan: ${nama}`);
}

function lanjutkanHoldIndex(idx) {
  const h = keranjangHold.splice(idx, 1)[0];
  if (!h) return;
  keranjang = h.items || [];
  updateHoldBadge();
  renderKeranjang();
  tampilToast(`▶️ Melanjutkan: ${h.nama}`);
}
let streamKameraAktif = null;
let intervalScanAktif = null;

function tutupScannerKamera() {
  if (intervalScanAktif) { clearInterval(intervalScanAktif); intervalScanAktif = null; }
  if (streamKameraAktif) {
    streamKameraAktif.getTracks().forEach(t => t.stop());
    streamKameraAktif = null;
  }
  tutupModal();
}

async function bukaScannerKamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    tampilToast('Kamera tidak didukung di browser ini.');
    return;
  }

  // Tampilkan jendela kamera ramping di bagian paling atas layar (tidak menutupi keranjang)
  document.getElementById('modalContainer').innerHTML = `
    <div style="position:fixed; top:8px; left:50%; transform:translateX(-50%); width:94%; max-width:420px; background:#1e293b; border:2px solid #38bdf8; border-radius:16px; padding:10px 12px; display:flex; flex-direction:column; gap:6px; color:#f8fafc; z-index:60; box-shadow:0 12px 30px rgba(0,0,0,0.75);">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="font-size:13px; font-weight:800; color:#7dd3fc;">📷 Scan Barcode (Arahkan ke Garis Merah)</span>
        <button onclick="tutupScannerKamera()" style="background:#dc2626; color:white; border:none; border-radius:7px; padding:3px 9px; font-weight:bold; font-size:12px;">✕ Tutup</button>
      </div>
      <div style="position:relative; width:100%; height:125px; background:#000; border-radius:10px; overflow:hidden;">
        <video id="vidScannerBarcode" autoplay playsinline style="width:100%; height:100%; object-fit:cover;"></video>
        <div style="position:absolute; top:50%; left:8%; right:8%; height:2px; background:#ef4444; box-shadow:0 0 8px #ef4444;"></div>
      </div>
      <p id="lblStatusScan" style="font-size:11px; color:#94a3b8; text-align:center; margin:0;">Menyalakan kamera belakang...</p>
    </div>
  `;

  try {
    streamKameraAktif = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    });
    const vid = document.getElementById('vidScannerBarcode');
    if (vid) vid.srcObject = streamKameraAktif;

    if (!('BarcodeDetector' in window)) {
      document.getElementById('lblStatusScan').textContent = 'Gunakan Google Chrome terbaru di Android untuk deteksi barcode otomatis.';
      return;
    }

    const detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'qr_code', 'upc_a', 'upc_e'] });
    document.getElementById('lblStatusScan').textContent = 'Siap memindai barcode kemasan...';

    let jedaScan = false;
    intervalScanAktif = setInterval(async () => {
      if (jedaScan || !vid || vid.readyState < 2) return;
      try {
        const codes = await detector.detect(vid);
        if (codes && codes.length > 0) {
          const kode = String(codes[0].rawValue || '').trim();
          const prod = daftarProduk.find(p => p.barcode === kode);
          if (prod) {
            jedaScan = true;
            tambahKeKeranjang(prod.barcode);
            tampilToast(`✅ Terpindai: ${prod.nama}`);
            try {
              const c = new (window.AudioContext || window.webkitAudioContext)();
              const o = c.createOscillator(); o.frequency.value = 1200;
              o.connect(c.destination); o.start(); o.stop(c.currentTime + 0.1);
            } catch (e) {}
            setTimeout(() => { jedaScan = false; }, 1200);
          } else {
            document.getElementById('lblStatusScan').textContent = `Kode terbaca (${kode}), tidak ada di master produk.`;
          }
        }
      } catch (e) {}
    }, 250);
  } catch (err) {
    document.getElementById('lblStatusScan').textContent = 'Izin kamera ditolak. Izinkan akses kamera di pengaturan browser.';
  }
}

// === PENGATUR TATA LETAK OTOMATIS (SAFARI, CHROME, HP PORTRAIT & LANDSCAPE) ===
function sesuaikanTataLetakLayar() {
  const mainEl = document.querySelector('main');
  const secEl = document.querySelector('main > section');
  const asideEl = document.querySelector('main > aside');
  const gridEl = document.getElementById('gridProduk');
  const listKeranjangEl = document.getElementById('listKeranjang');
  if (!mainEl || !secEl || !asideEl) return;

  const w = window.innerWidth;
  const h = window.innerHeight;

  // Mode 1: Layar Sempit (HP Berdiri atau Jendela Browser Laptop Diperkecil <= 820px)
  if (w <= 820 && h > 520) {
    document.body.style.overflowY = 'auto';
    document.body.style.height = 'auto';

    mainEl.style.display = 'flex';
    mainEl.style.flexDirection = 'column';
    mainEl.style.overflow = 'visible';
    mainEl.style.height = 'auto';

    secEl.style.width = '100%';
    secEl.style.minWidth = '0';
    secEl.style.flex = 'none';
    secEl.style.height = '46vh';
    secEl.style.minHeight = '280px';
    secEl.style.borderRight = 'none';
    secEl.style.borderBottom = '2px solid #334155';

    asideEl.style.width = '100%';
    asideEl.style.maxWidth = '100%';
    asideEl.style.flex = 'none';
    asideEl.style.borderLeft = 'none';

    if (listKeranjangEl) {
      listKeranjangEl.style.maxHeight = '28vh';
      listKeranjangEl.style.minHeight = '100px';
    }
    if (gridEl) {
      gridEl.style.gridTemplateColumns = w < 480 ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, minmax(0, 1fr))';
    }
  }
  // Mode 2: Layar Pendek Mendatar (HP Landscape, tinggi <= 520px)
  else if (h <= 520) {
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100dvh';

    mainEl.style.display = 'flex';
    mainEl.style.flexDirection = 'row';
    mainEl.style.overflow = 'hidden';
    mainEl.style.height = '';

    secEl.style.width = '';
    secEl.style.minWidth = '0';
    secEl.style.flex = '1';
    secEl.style.height = '';
    secEl.style.borderRight = '1px solid #334155';
    secEl.style.borderBottom = 'none';

    asideEl.style.width = '290px';
    asideEl.style.maxWidth = '45vw';
    asideEl.style.flex = 'none';

    if (listKeranjangEl) {
      listKeranjangEl.style.maxHeight = '';
      listKeranjangEl.style.minHeight = '';
    }
    if (gridEl) {
      gridEl.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
    }
  }
  // Mode 3: Layar Lebar Normal (Laptop / Tablet Besar > 820px)
  else {
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100dvh';

    mainEl.style.display = 'flex';
    mainEl.style.flexDirection = 'row';
    mainEl.style.overflow = 'hidden';
    mainEl.style.height = '';

    secEl.style.width = '';
    secEl.style.minWidth = '0';
    secEl.style.flex = '1';
    secEl.style.height = '';
    secEl.style.borderRight = '1px solid #334155';
    secEl.style.borderBottom = 'none';

    asideEl.style.width = w >= 1024 ? '410px' : '360px';
    asideEl.style.maxWidth = '';
    asideEl.style.flex = 'none';

    if (listKeranjangEl) {
      listKeranjangEl.style.maxHeight = '';
      listKeranjangEl.style.minHeight = '';
    }
    if (gridEl) {
      const kol = Number(sysCfg.kolomProduk) || 4;
      gridEl.style.gridTemplateColumns = `repeat(${kol}, minmax(0, 1fr))`;
    }
  }
}

window.addEventListener('resize', sesuaikanTataLetakLayar);
window.addEventListener('load', sesuaikanTataLetakLayar);
setTimeout(sesuaikanTataLetakLayar, 100);
