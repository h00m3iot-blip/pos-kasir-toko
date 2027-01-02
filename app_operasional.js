let keranjangSM = [];

function bukaModalProduk() {
  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-2xl p-5 space-y-3 max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b border-slate-700 pb-2">
        <h2 class="text-lg font-bold text-indigo-300">📦 Tambah / Edit Produk</h2>
        <button onclick="tutupModal()" class="text-xl font-bold">✕</button>
      </div>

      <!-- Kotak Pencarian Ketik Cepat / Scan Barcode Produk -->
      <input id="inpCariEditProduk" type="text" placeholder="🔍 Ketik nama produk atau scan barcode untuk mencari..."
        oninput="filterDropdownEditProduk()"
        class="w-full bg-slate-950 border border-indigo-500/60 focus:border-indigo-400 rounded-xl px-3 py-2 text-sm text-white outline-none" />

      <div class="flex gap-2">
        <select id="selEditProduk" onchange="isiFormProduk()" class="flex-1 bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm">
          <option value="-1">+ Tambah Produk Baru</option>
          ${daftarProduk.map((p, i) => `<option value="${i}">${escHtml(p.nama)} (${escHtml(p.barcode)})</option>`).join('')}
        </select>
        <button type="button" onclick="klikTombolCetakLabel()"
          class="bg-amber-600 hover:bg-amber-500 text-white px-3.5 py-2 rounded-xl font-bold text-xs shrink-0">
          🏷️ Cetak Label
        </button>
      </div>

      <div class="grid grid-cols-2 gap-3 text-xs">
        <div><label class="text-slate-400">Barcode:</label><input id="prdBarcode" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
        <div><label class="text-slate-400">Kategori:</label><input id="prdKategori" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
        <div class="col-span-2"><label class="text-slate-400">Nama Produk:</label><input id="prdNama" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
        <div><label class="text-slate-400">Harga Beli (Modal):</label><input id="prdBeli" type="number" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
        <div><label class="text-emerald-400">Harga Jual Ecer:</label><input id="prdJual" type="number" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
        <div><label class="text-sky-400">Harga Grosir:</label><input id="prdGrosir" type="number" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
        <div><label class="text-sky-400">Min Qty Grosir:</label><input id="prdMinGrosir" type="number" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
        <div>
          <div class="flex justify-between"><label class="text-amber-400">Stok Fisik:</label><button type="button" onclick="bukaKunciStokPin()" class="bg-amber-600 px-2 py-0.5 rounded font-bold">🔒 PIN</button></div>
          <input id="prdStok" type="number" step="0.01" disabled class="w-full bg-slate-700 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" />
        </div>
        <div><label class="text-slate-400">Satuan & Exp:</label><div class="flex gap-1 mt-1"><input id="prdSatuan" value="Pack" class="w-20 bg-slate-900 border border-slate-600 rounded-xl px-2 py-2 text-sm" /><input id="prdExp" value="-" class="flex-1 bg-slate-900 border border-slate-600 rounded-xl px-2 py-2 text-sm" /></div></div>
      </div>
      <button onclick="simpanDataProduk()" class="w-full bg-emerald-600 py-3 rounded-xl font-bold text-sm">💾 SIMPAN PRODUK</button>
    </div>
  `);
  isiFormProduk();
}

function filterDropdownEditProduk() {
  const q = (document.getElementById('inpCariEditProduk')?.value || '').toLowerCase().trim();
  const sel = document.getElementById('selEditProduk');
  if (!sel) return;

  const hasil = daftarProduk
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => !q || p.nama.toLowerCase().includes(q) || String(p.barcode).toLowerCase().includes(q));

  sel.innerHTML =
    (!q ? '<option value="-1">+ Tambah Produk Baru</option>' : '') +
    (hasil.length === 0
      ? '<option value="-1">Produk tidak ditemukan...</option>'
      : hasil.map(({ p, i }) => `<option value="${i}">${escHtml(p.nama)} (${escHtml(p.barcode)})</option>`).join(''));

  isiFormProduk();
}

function klikTombolCetakLabel() {
  const sel = document.getElementById('selEditProduk');
  const idx = sel ? Number(sel.value) : -1;
  if (idx < 0 || !daftarProduk[idx]) {
    tampilToast('Pilih produk dari daftar di sebelah kiri dulu!');
    return;
  }
  if (typeof bukaDialogCetakLabel !== 'function') {
    tampilToast('⚠️ Fungsi cetak label belum terpasang di app_printer.js!');
    return;
  }
  bukaDialogCetakLabel(idx);
}


function isiFormProduk() {
  const idx = Number(document.getElementById('selEditProduk').value);
  const st = document.getElementById('prdStok');
  document.getElementById('boxPinStokInline')?.remove();
  if (idx < 0) {
    document.getElementById('prdBarcode').value = '899' + Math.floor(10000 + Math.random() * 90000);
    document.getElementById('prdNama').value = '';
    document.getElementById('prdKategori').value = 'Nugget & Sosis';
    document.getElementById('prdBeli').value = '';
    document.getElementById('prdJual').value = '';
    document.getElementById('prdGrosir').value = '0';
    document.getElementById('prdMinGrosir').value = '3';
    st.value = '0';
    st.disabled = false;
    st.classList.replace('bg-slate-700', 'bg-slate-900');
  } else {
    const p = daftarProduk[idx];
    document.getElementById('prdBarcode').value = p.barcode;
    document.getElementById('prdNama').value = p.nama;
    document.getElementById('prdKategori').value = p.kategori;
    document.getElementById('prdBeli').value = p.beli;
    document.getElementById('prdJual').value = p.jual;
    document.getElementById('prdGrosir').value = p.grosir;
    document.getElementById('prdMinGrosir').value = p.minGrosir;
    st.value = p.stok;
    st.disabled = true;
    st.classList.replace('bg-slate-900', 'bg-slate-700');
    document.getElementById('prdSatuan').value = p.satuan;
    document.getElementById('prdExp').value = p.exp;
  }
}
function bukaKunciStokPin() {
  const st = document.getElementById('prdStok');
  if (!st) return;
  let boxPin = document.getElementById('boxPinStokInline');
  if (!boxPin) {
    boxPin = document.createElement('div');
    boxPin.id = 'boxPinStokInline';
    boxPin.style.cssText = 'display:flex; gap:4px; margin-top:6px;';
    boxPin.innerHTML = `
      <input id="inpPinStokInline" type="password" inputmode="numeric" placeholder="PIN Owner..."
        onkeydown="if(event.key==='Enter') verifikasiPinStokInline()"
        style="flex:1; min-width:0; background:#0f172a; border:1px solid #f59e0b; border-radius:8px; padding:5px 8px; font-size:12px; color:#ffffff; outline:none;" />
      <button type="button" onclick="verifikasiPinStokInline()"
        style="background:#d97706; color:#ffffff; border:none; border-radius:8px; padding:5px 10px; font-weight:800; font-size:11px; cursor:pointer;">Buka</button>
    `;
    st.parentElement.appendChild(boxPin);
  }
  document.getElementById('inpPinStokInline')?.focus();
}

function verifikasiPinStokInline() {
  const inp = document.getElementById('inpPinStokInline');
  const st = document.getElementById('prdStok');
  if (!inp || !st) return;
  if (inp.value === pinOwner) {
    st.disabled = false;
    st.classList.replace('bg-slate-700', 'bg-slate-900');
    document.getElementById('boxPinStokInline')?.remove();
    st.focus();
    tampilToast('🔓 Kunci stok dibuka!');
  } else {
    tampilToast('❌ PIN Owner salah!');
    inp.value = '';
    inp.focus();
  }
}

function simpanDataProduk() {
  const idx = Number(document.getElementById('selEditProduk').value);
  const beli = Number(document.getElementById('prdBeli').value || 0);
  const jual = Number(document.getElementById('prdJual').value || 0);
  const grosir = Number(document.getElementById('prdGrosir').value || 0);
  if (beli > 0 && (jual < beli || (grosir > 0 && grosir < beli))) {
    tampilToast('GAGAL! Harga Jual/Grosir < Harga Beli!');
    return;
  }
  const obj = {
    barcode: document.getElementById('prdBarcode').value.trim(),
    nama: document.getElementById('prdNama').value.trim(),
    satuan: document.getElementById('prdSatuan').value.trim() || 'Pack',
    beli, jual, grosir,
    minGrosir: Number(document.getElementById('prdMinGrosir').value || 0),
    stok: Number(document.getElementById('prdStok').value || 0),
    kategori: document.getElementById('prdKategori').value.trim() || 'Umum',
    exp: document.getElementById('prdExp').value.trim() || '-'
  };
  if (!obj.barcode || !obj.nama) { tampilToast('Barcode & Nama wajib diisi!'); return; }
  if (idx < 0) daftarProduk.push(obj); else daftarProduk[idx] = obj;
  localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
  antreanCloud.push({
    tabel: 'Produk', barcode: obj.barcode, nama_produk: obj.nama, satuan: obj.satuan,
    harga_beli: obj.beli, harga_jual: obj.jual, harga_grosir: obj.grosir, min_grosir: obj.minGrosir,
    stok: obj.stok, kategori: obj.kategori, tgl_expired: obj.exp
  });
  updateBadgeAntrean();
  renderKategori();
  renderProduk();
  tutupModal();
  tampilToast('Produk tersimpan!');
  uploadAntreanCloud();
}
function bukaModalStokMasuk() {
  keranjangSM = [];
  const supList = (typeof daftarSupplier !== 'undefined' && Array.isArray(daftarSupplier)) ? daftarSupplier : [];
  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-3xl p-5 flex flex-col max-h-[90vh] gap-3">
      <div class="flex justify-between items-center border-b border-slate-700 pb-2">
        <h2 class="text-lg font-bold text-teal-300">📥 Pembelian / Stok Masuk Faktur</h2>
        <button onclick="tutupModal()" class="text-xl font-bold">✕</button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
        <input id="smCari" placeholder="Scan Barcode / Cari..." oninput="filterDropdownSM()" onkeydown="cekEnterSM(event)"
          class="bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm" />
        <select id="selSM" class="md:col-span-2 bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm"></select>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <input id="smQty" type="number" step="0.01" placeholder="Qty Masuk (+)" class="bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm" />
        <input id="smBeli" type="number" placeholder="Harga Beli (Rp)" class="bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm" />
        <button onclick="tambahItemSM()" class="bg-sky-600 hover:bg-sky-500 rounded-xl font-bold text-xs">+ Tambah Barang</button>
      </div>
      <div id="listKeranjangSM" class="flex-1 overflow-y-auto bg-slate-900/70 border border-slate-700 rounded-xl p-2 space-y-1.5 min-h-[120px]"></div>
      <div class="grid grid-cols-3 gap-2">
        <select id="smSupplier" class="bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-xs">
          <option value="Supplier Umum">-- Pilih Supplier / Umum --</option>
          ${supList.map(s => `<option value="${escHtml(s.nama)}">${escHtml(s.nama)}</option>`).join('')}
        </select>
        <select id="smSumber" onchange="document.getElementById('smJT').classList.toggle('hidden', this.value !== 'HUTANG')" class="bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-xs">
          <option value="KAS">Kas Tunai (1-101)</option>
          <option value="BANK">Bank / TF (1-102)</option>
          <option value="HUTANG">Hutang Tempo (2-101)</option>
        </select>
        <input id="smJT" type="date" class="hidden bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-xs" />
      </div>
      <div class="flex justify-between items-center pt-2 border-t border-slate-700">
        <div><span class="text-xs text-slate-400">Total Faktur:</span><div id="lblTotalSM" class="text-lg font-bold text-teal-400">Rp 0</div></div>
        <button onclick="simpanFakturSM()" class="bg-teal-600 hover:bg-teal-500 px-5 py-2.5 rounded-xl font-bold text-sm">✅ SIMPAN FAKTUR</button>
      </div>
    </div>
  `);
  filterDropdownSM();
  renderKeranjangSM();
}

function cekEnterSM(e) {
  if (e.key === 'Enter') {
    const i = daftarProduk.findIndex(p => p.barcode === e.target.value.trim());
    if (i >= 0) {
      e.target.value = '';
      filterDropdownSM();
      document.getElementById('selSM').value = i;
      document.getElementById('smQty').value = 1;
      tambahItemSM();
    }
  }
}

function filterDropdownSM() {
  const q = document.getElementById('smCari').value.toLowerCase().trim();
  document.getElementById('selSM').innerHTML = daftarProduk
    .map((p, i) => ({ p, i }))
    .filter(x => !q || x.p.nama.toLowerCase().includes(q) || x.p.barcode.toLowerCase().includes(q))
    .map(x => `<option value="${x.i}">${escHtml(x.p.nama)} (Stok: ${x.p.stok} | Beli: ${fmtRp(x.p.beli)})</option>`)
    .join('');
}
function tambahItemSM() {
  const idx = Number(document.getElementById('selSM').value);
  const qty = Number(document.getElementById('smQty').value || 0);
  if (qty <= 0 || !daftarProduk[idx]) return;
  const p = daftarProduk[idx];
  const beli = Number(document.getElementById('smBeli').value || 0) || p.beli;
  const ada = keranjangSM.find(x => x.barcode === p.barcode);
  if (ada) {
    ada.qty = Number((ada.qty + qty).toFixed(2));
    ada.hargaBeli = beli;
    ada.subtotal = Math.round(ada.qty * beli);
  } else {
    keranjangSM.push({ barcode: p.barcode, nama: p.nama, satuan: p.satuan, qty, hargaBeli: beli, subtotal: Math.round(qty * beli) });
  }
  document.getElementById('smQty').value = '';
  document.getElementById('smBeli').value = '';
  renderKeranjangSM();
}

function renderKeranjangSM() {
  let tot = 0;
  document.getElementById('listKeranjangSM').innerHTML = keranjangSM.map((it, i) => {
    tot += it.subtotal;
    return `
      <div class="bg-slate-800 px-3 py-1.5 rounded-lg flex justify-between items-center text-xs">
        <div><b>${escHtml(it.nama)}</b><div class="text-teal-400">+${it.qty} × ${fmtRp(it.hargaBeli)} = ${fmtRp(it.subtotal)}</div></div>
        <button onclick="keranjangSM.splice(${i}, 1); renderKeranjangSM();" class="bg-red-600 px-2 py-1 rounded">✕</button>
      </div>
    `;
  }).join('');
  document.getElementById('lblTotalSM').textContent = fmtRp(tot);
}

function simpanFakturSM() {
  if (keranjangSM.length === 0) return;
  const sumber = document.getElementById('smSumber').value;
  const sup = document.getElementById('smSupplier').value.trim() || 'Supplier Umum';
  if (sumber === 'HUTANG' && sup === 'Supplier Umum') { tampilToast('Pilih nama supplier untuk pembelian tempo!'); return; }
  const waktu = waktuSekarang();
  const noFak = 'PO-' + waktu.replace(/[-: ]/g, '').slice(4);
  const namaKasir = (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir 1');
  let tot = 0;

  keranjangSM.forEach(it => {
    tot += it.subtotal;
    const p = daftarProduk.find(x => x.barcode === it.barcode);
    if (p) {
      p.beli = it.hargaBeli;
      p.stok = Number((p.stok + it.qty).toFixed(2));
      catatKartuStok(p.barcode, p.nama, 'MASUK', it.qty, p.stok, `Pembelian ${noFak} (${sup}) [${namaKasir}]`);
      antreanCloud.push({
        tabel: 'Produk', barcode: p.barcode, nama_produk: p.nama, satuan: p.satuan,
        harga_beli: p.beli, harga_jual: p.jual, harga_grosir: p.grosir, min_grosir: p.minGrosir,
        stok: p.stok, delta_stok: Number(it.qty), kategori: p.kategori, tgl_expired: p.exp
      });
    }
  });

  if (tot > 0) {
    const kr = sumber === 'KAS' ? ['1-101', 'Kas Laci Tunai'] : (sumber === 'BANK' ? ['1-102', 'Bank / QRIS'] : ['2-101', 'Hutang Usaha']);
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noFak, keterangan: `Pembelian (${sup}) [${namaKasir}]`, kode_akun: '1-104', nama_akun: 'Persediaan Barang', debit: tot, kredit: 0 });
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noFak, keterangan: `Pembelian (${sup}) [${namaKasir}]`, kode_akun: kr[0], nama_akun: kr[1], debit: 0, kredit: tot });
    if (sumber === 'HUTANG') {
      const hp = { tabel: 'Hutang_Piutang', waktu, jenis: 'HUTANG', nama_pihak: sup, total: tot, dibayar: 0, sisa: tot, jatuh_tempo: document.getElementById('smJT').value || '-', status: 'BELUM LUNAS' };
      daftarHutangPiutang.push(hp);
      localStorage.setItem('pos_hp', JSON.stringify(daftarHutangPiutang));
      antreanCloud.push(hp);
    }
  }

  localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
  if (typeof segarkanTombolUpload === 'function') segarkanTombolUpload();
  else updateBadgeAntrean();
  renderProduk();
  tutupModal();
  tampilToast(`Faktur ${noFak} tersimpan (${namaKasir})!`);
  uploadAntreanCloud(false);
}

function bukaModalMenuLain() {
  const btnStyle = 'background:#334155; border:1px solid #475569; border-radius:14px; padding:16px 10px; font-size:14px; font-weight:800; color:#ffffff; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; transition:0.15s;';

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #475569; border-radius:20px; width:95%; max-width:720px; padding:22px; display:flex; flex-direction:column; gap:16px; color:#f8fafc; max-height:90vh; overflow-y:auto; box-shadow:0 20px 40px rgba(0,0,0,0.6);">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:12px;">
        <h2 style="font-size:20px; font-weight:800; color:#67e8f9;">🗂️ Menu Operasional Toko</h2>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:10px; padding:6px 14px; font-size:15px; font-weight:800; cursor:pointer;">✕ Tutup</button>
      </div>

      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px;">
        <button onclick="bukaModalMember()" style="${btnStyle} border-color:#0284c7;">
          <span style="font-size:24px;">👥</span><span>Member Baru</span>
        </button>
        <button onclick="bukaModalSupplier()" style="${btnStyle} border-color:#0d9488;">
          <span style="font-size:24px;">🚚</span><span>Data Supplier</span>
        </button>
        <button onclick="bukaModalPengeluaran()" style="${btnStyle} border-color:#e11d48;">
          <span style="font-size:24px;">💸</span><span>Pengeluaran</span>
        </button>
        <button onclick="bukaModalHutangPiutang()" style="${btnStyle} border-color:#d97706;">
          <span style="font-size:24px;">📒</span><span>Hutang / Piutang</span>
        </button>
        <button onclick="bukaModalRiwayat()" style="${btnStyle} border-color:#4f46e5;">
          <span style="font-size:24px;">🧾</span><span>Riwayat Nota</span>
        </button>
        <button onclick="bukaModalTutupShift()" style="${btnStyle} border-color:#059669;">
          <span style="font-size:24px;">🔒</span><span>Tutup Shift</span>
        </button>
        <button onclick="bukaDashboardOwner()" style="${btnStyle} border-color:#7c3aed;">
          <span style="font-size:24px;">📊</span><span>Dashboard Owner</span>
        </button>
        <button onclick="bukaModalStokOpname()" style="${btnStyle} border-color:#0891b2;">
          <span style="font-size:24px;">📋</span><span>Stok Opname</span>
        </button>
        <button onclick="bukaModalReturJual()" style="${btnStyle} border-color:#f59e0b;">
          <span style="font-size:24px;">↩️</span><span>Retur Jual</span>
        </button>
        <button onclick="bukaModalReturBeli()" style="${btnStyle} border-color:#f43f5e;">
          <span style="font-size:24px;">🚚</span><span>Retur Beli</span>
        </button>
        <button onclick="bukaModalKartuStok()" style="${btnStyle} border-color:#38bdf8;">
          <span style="font-size:24px;">📜</span><span>Kartu Stok</span>
        </button>
        <button onclick="bukaModalAksesSales()" style="${btnStyle} border-color:#fbbf24;">
          <span style="font-size:24px;">🔐</span><span>Akses Sales</span>
        </button>
      </div>

      <button onclick="bukaModalCetakLabelMassal()"
        style="width:100%; background:#d97706; color:white; border:2px solid #fbbf24; padding:13px; border-radius:14px; font-weight:800; font-size:14px; cursor:pointer;">
        🏷️ Cetak Label Harga & Barcode Banyak Produk Sekaligus
      </button>

      <button onclick="tutupModal(); tampilToast('⏳ Menarik data Produk & Member...'); tarikSemuaMasterCloud();"
        style="width:100%; background:#0284c7; color:white; border:2px solid #38bdf8; padding:14px; border-radius:14px; font-weight:800; font-size:14px; cursor:pointer;">
        🔄 Sync Semua Data Master dari Google Sheets
      </button>
    </div>
  `);
}

function bukaModalMember() {
  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-md p-5 space-y-3">
      <div class="flex justify-between border-b border-slate-700 pb-2"><h2 class="font-bold text-sky-300">👥 Tambah Member Baru</h2><button onclick="tutupModal()">✕</button></div>
      <input id="mbrNama" placeholder="Nama Member / Warung" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm" />
      <input id="mbrWA" placeholder="No. WA (08...)" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm" />
      <select id="mbrLevel" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm">
        <option value="ECER">Level: ECER</option>
        <option value="GROSIR">Level: GROSIR</option>
      </select>
      <button onclick="simpanMemberBaru()" class="w-full bg-sky-600 py-2.5 rounded-xl font-bold text-sm">💾 Simpan Member</button>
    </div>
  `);
}

function simpanMemberBaru() {
  const n = document.getElementById('mbrNama').value.trim();
  if (!n) return;
  const m = {
    id: 'MBR-' + Date.now().toString().slice(-5), nama: n,
    noWA: document.getElementById('mbrWA').value.trim() || '-',
    level: document.getElementById('mbrLevel').value, poin: 0, limitPiutang: 500000, sisaPiutang: 0
  };
  daftarMember.push(m);
  localStorage.setItem('pos_member', JSON.stringify(daftarMember));
  antreanCloud.push({ tabel: 'Member', id_member: m.id, nama_member: m.nama, no_wa: m.noWA, level_harga: m.level, poin: 0, limit_piutang: 500000, sisa_piutang: 0 });
  updateBadgeAntrean();
  renderDropdownMember();
  tutupModal();
  tampilToast('Member disimpan!');
  uploadAntreanCloud();
}

function bukaModalSupplier() {
  const supList = (typeof daftarSupplier !== 'undefined' && Array.isArray(daftarSupplier)) ? daftarSupplier : [];
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #475569; border-radius:16px; width:95%; max-width:520px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc; max-height:88vh;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h2 style="font-size:16px; font-weight:800; color:#5eead4;">🚚 Kelola Data Supplier</h2>
        <button onclick="tutupModal()" style="font-size:18px; font-weight:bold;">✕</button>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <input id="supNama" placeholder="Nama Supplier / Agen" style="background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white;" />
        <input id="supWA" placeholder="No. WA / Telp" style="background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white;" />
        <input id="supAlamat" placeholder="Alamat / Keterangan Barang" style="grid-column:span 2; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white;" />
      </div>
      <button onclick="simpanSupplierBaru()" style="background:#0d9488; color:white; font-weight:bold; padding:10px; border-radius:10px; font-size:13px;">💾 Simpan Supplier Baru</button>
      <div style="font-size:11px; color:#94a3b8; border-top:1px solid #334155; padding-top:8px;">Daftar Supplier Tersimpan (${supList.length}):</div>
      <div style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:6px;">
        ${supList.length === 0
          ? '<div style="font-size:12px; color:#64748b; text-align:center; padding:12px;">Belum ada supplier tersimpan.</div>'
          : supList.map((s, i) => `
              <div style="background:#0f172a; border:1px solid #334155; border-radius:10px; padding:8px 12px; display:flex; justify-content:space-between; align-items:center; font-size:12px;">
                <div><b>${escHtml(s.nama)}</b> <span style="color:#94a3b8;">(${escHtml(s.wa)})</span><div style="font-size:11px; color:#64748b;">${escHtml(s.alamat)}</div></div>
                <button onclick="daftarSupplier.splice(${i},1); localStorage.setItem('pos_supplier', JSON.stringify(daftarSupplier)); bukaModalSupplier();" style="background:#dc2626; color:white; border-radius:6px; padding:4px 8px; font-weight:bold;">✕</button>
              </div>
            `).join('')}
      </div>
    </div>
  `);
}

function simpanSupplierBaru() {
  const nama = document.getElementById('supNama').value.trim();
  const wa = document.getElementById('supWA').value.trim() || '-';
  const alamat = document.getElementById('supAlamat').value.trim() || '-';
  if (!nama) { tampilToast('Nama supplier wajib diisi!'); return; }
  if (typeof daftarSupplier === 'undefined') window.daftarSupplier = [];
  const obj = { id: 'SUP-' + Date.now().toString().slice(-5), nama, wa, alamat };
  daftarSupplier.push(obj);
  localStorage.setItem('pos_supplier', JSON.stringify(daftarSupplier));
  antreanCloud.push({ tabel: 'Supplier', id_supplier: obj.id, nama_supplier: obj.nama, no_wa: obj.wa, alamat: obj.alamat });
  updateBadgeAntrean();
  tampilToast('Supplier baru ditambahkan!');
  bukaModalSupplier();
  uploadAntreanCloud();
}
function bukaModalPengeluaran() {
  const hr = waktuSekarang().slice(0, 10);
  const logExp = JSON.parse(localStorage.getItem('pos_log_exp') || '[]').filter(x => String(x.waktu).startsWith(hr));
  const totalHari = logExp.reduce((a, b) => a + Number(b.nominal || 0), 0);

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f43f5e; border-radius:16px; width:95%; max-width:480px; max-height:88vh; display:flex; flex-direction:column; padding:18px; gap:10px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h2 style="font-size:16px; font-weight:800; color:#fb7185;">💸 Catat & Rincian Pengeluaran</h2>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>

      <input id="pngKet" placeholder="Keterangan Biaya (Mis: Beli Plastik / Es Batu)" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:9px 12px; font-size:13px; color:white;" />
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <input id="pngNom" type="number" placeholder="Nominal (Rp)" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:9px 12px; font-size:14px; font-weight:bold; color:white;" />
        <select id="pngSmb" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:9px 10px; font-size:13px; color:white;">
          <option value="KAS">Kas Laci Tunai (1-101)</option>
          <option value="BANK">Bank / QRIS (1-102)</option>
        </select>
      </div>
      <button onclick="simpanPengeluaran()" style="width:100%; background:#e11d48; color:white; border:none; border-radius:10px; padding:11px; font-weight:800; font-size:13px; cursor:pointer;">✅ Simpan Pengeluaran</button>

      <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #334155; padding-top:8px; margin-top:4px; font-size:12px;">
        <span style="color:#94a3b8;">Rincian Hari Ini (${hr}):</span>
        <b style="color:#fda4af;">Total: ${fmtRp(totalHari)}</b>
      </div>

      <div style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:6px; min-height:110px;">
        ${logExp.length === 0
          ? '<div style="text-align:center; color:#64748b; font-size:12px; padding:20px 0;">Belum ada catatan pengeluaran hari ini.</div>'
          : logExp.slice().reverse().map(item => `
              <div style="background:#0f172a; border:1px solid #334155; border-radius:10px; padding:8px 12px; display:flex; justify-content:space-between; align-items:center; font-size:12px;">
                <div style="min-width:0; flex:1; padding-right:8px;">
                  <div style="font-weight:700; color:white; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(item.ket)}</div>
                  <div style="font-size:10px; color:#94a3b8;">${item.waktu.slice(11, 16)} • Sumber: ${item.sumber}</div>
                </div>
                <div style="font-weight:800; color:#fb7185; flex-shrink:0;">-${fmtRp(item.nominal)}</div>
              </div>
            `).join('')}
      </div>
    </div>
  `);
}

function simpanPengeluaran() {
  const ket = document.getElementById('pngKet').value.trim();
  const nom = Number(document.getElementById('pngNom').value || 0);
  const smb = document.getElementById('pngSmb').value;
  if (!ket || nom <= 0) { tampilToast('Isi keterangan dan nominal pengeluaran!'); return; }

  const w = waktuSekarang();
  const id = 'EXP-' + w.replace(/[-: ]/g, '').slice(4);
  const kr = smb === 'KAS' ? ['1-101', 'Kas Laci Tunai'] : ['1-102', 'Bank / QRIS'];
  const namaKasir = (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir 1');

  // Simpan rincian lokal per tanggal agar otomatis reset saat ganti hari
  const logExp = JSON.parse(localStorage.getItem('pos_log_exp') || '[]');
  logExp.push({ waktu: w, id, ket, nominal: nom, sumber: smb, kasir: namaKasir });
  if (logExp.length > 200) logExp.shift();
  localStorage.setItem('pos_log_exp', JSON.stringify(logExp));

  antreanCloud.push({
    tabel: 'Pengeluaran',
    waktu: w,
    id_keluar: id,
    kategori: 'Operasional Toko',
    keterangan: ket,
    nominal: nom,
    sumber_dana: smb
  });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: w, no_bukti: id, keterangan: `Biaya: ${ket} [${namaKasir}]`, kode_akun: '5-201', nama_akun: 'Beban Operasional', debit: nom, kredit: 0 });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: w, no_bukti: id, keterangan: `Biaya: ${ket} [${namaKasir}]`, kode_akun: kr[0], nama_akun: kr[1], debit: 0, kredit: nom });
  localStorage.setItem('pos_exp_hari', Number(localStorage.getItem('pos_exp_hari') || 0) + nom);

  segarkanTombolUpload();
  bukaModalPengeluaran();
  tampilToast(`✅ Pengeluaran dicatat (${namaKasir})!`);
  uploadAntreanCloud(false);
}


function bukaModalHutangPiutang() {
  const list = daftarHutangPiutang.map((hp, i) => ({ hp, i })).filter(x => x.hp.status !== 'LUNAS');
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:95%; max-width:680px; max-height:85vh; display:flex; flex-direction:column; padding:18px; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px; gap:8px; flex-wrap:wrap;">
        <h2 style="font-size:17px; font-weight:800; color:#fcd34d;">📒 Hutang & Piutang Aktif (Cicil / Lunas)</h2>
        <div style="display:flex; gap:6px;">
          <button onclick="bukaModalSetoranSales()" style="background:#059669; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; font-size:12px; cursor:pointer;">💵 Setoran Sales</button>
          <button onclick="tarikHutangPiutangCloud()" style="background:#0284c7; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; font-size:12px; cursor:pointer;">☁️ Tarik dari Sheets</button>
          <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; cursor:pointer;">✕</button>
        </div>
      </div>


      <div id="boxListHP" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px;">
        ${list.length === 0
          ? '<p style="color:#94a3b8; text-align:center; padding:24px; font-size:13px;">Semua tagihan lunas (atau klik Tarik dari Sheets untuk cek data cloud).</p>'
          : list.map(({ hp, i }) => `
              <div style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
                <div style="min-width:0; flex:1;">
                  <span style="font-size:10px; padding:2px 7px; border-radius:5px; font-weight:800; background:${hp.jenis === 'PIUTANG' ? '#0369a1' : '#be123c'}; color:white;">
                    ${hp.jenis} • ${escHtml(hp.status || 'BELUM LUNAS')}
                  </span>
                  <div style="font-weight:800; font-size:14px; color:#ffffff; margin-top:4px;">${escHtml(hp.nama_pihak)}</div>
                  <div style="font-size:12px; color:#cbd5e1; margin-top:2px;">
                    Total: ${fmtRp(hp.total)} | Terbayar: <span style="color:#38bdf8;">${fmtRp(hp.dibayar || 0)}</span> | Sisa: <b style="color:#fbbf24;">${fmtRp(hp.sisa)}</b>
                  </div>
                  <div style="font-size:11px; color:#64748b;">Jatuh Tempo: ${escHtml(hp.jatuh_tempo || '-')}</div>
                </div>
                <div style="display:flex; gap:6px; flex-shrink:0;">
                  <button onclick="kirimTagihanHPKeWA(${i})" style="background:#0284c7; color:white; border:none; border-radius:10px; padding:9px 10px; font-weight:800; font-size:12px; cursor:pointer;">📲 WA</button>
                  <button onclick="bukaFormBayarHP(${i})" style="background:#16a34a; color:white; border:none; border-radius:10px; padding:9px 14px; font-weight:800; font-size:12px; cursor:pointer;">💵 Cicil / Lunas</button>
                </div>
              </div>
            `).join('')}
      </div>
    </div>
  `);
}


function bukaFormBayarHP(i) {
  const hp = daftarHutangPiutang[i];
  if (!hp) return;
  const sisaTagihan = Number(hp.sisa || 0);

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #16a34a; border-radius:16px; width:92%; max-width:420px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:16px; font-weight:800; color:#4ade80;">💵 Pembayaran / Cicilan ${hp.jenis}</h3>
        <button onclick="bukaModalHutangPiutang()" style="background:#475569; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">← Kembali</button>
      </div>

      <div style="background:#0f172a; border:1px solid #334155; border-radius:10px; padding:10px 12px; font-size:12px;">
        <div>Pihak: <b style="color:white;">${escHtml(hp.nama_pihak)}</b></div>
        <div style="margin-top:4px;">Sisa Tagihan Saat Ini: <b style="color:#fbbf24; font-size:15px;">${fmtRp(sisaTagihan)}</b></div>
      </div>

      <div>
        <label style="font-size:12px; color:#cbd5e1;">Nominal Bayar / Cicilan (Rp):</label>
        <input id="inpNominalCicilHP" type="number" value="${sisaTagihan}" max="${sisaTagihan}"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px 12px; font-size:18px; font-weight:800; color:#34d399; margin-top:4px; outline:none;" />
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:6px;">
          <button type="button" onclick="document.getElementById('inpNominalCicilHP').value=${Math.round(sisaTagihan / 2)}"
            style="background:#334155; color:white; border:none; border-radius:8px; padding:6px; font-size:11px; font-weight:bold; cursor:pointer;">Cicil 50%</button>
          <button type="button" onclick="document.getElementById('inpNominalCicilHP').value=${sisaTagihan}"
            style="background:#334155; color:white; border:none; border-radius:8px; padding:6px; font-size:11px; font-weight:bold; cursor:pointer;">Bayar Lunas (100%)</button>
        </div>
      </div>

      <div>
        <label style="font-size:12px; color:#cbd5e1;">Metode Kas / Bank:</label>
        <select id="selAkunCicilHP" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 10px; font-size:13px; color:white; margin-top:4px;">
          <option value="KAS">Kas Laci Tunai (1-101)</option>
          <option value="BANK">Bank / Transfer / QRIS (1-102)</option>
        </select>
      </div>

      <button onclick="prosesBayarHP(${i})" style="background:#16a34a; color:white; border:none; border-radius:10px; padding:12px; font-weight:800; font-size:14px; cursor:pointer;">
        ✅ SIMPAN PEMBAYARAN
      </button>
    </div>
  `);
}

function prosesBayarHP(i) {
  const hp = daftarHutangPiutang[i];
  if (!hp) return;

  const sisaLama = Number(hp.sisa || 0);
  const bayarSekarang = Number(document.getElementById('inpNominalCicilHP')?.value || 0);
  const metodeKas = document.getElementById('selAkunCicilHP')?.value || 'KAS';

  if (bayarSekarang <= 0) { tampilToast('Masukkan nominal pembayaran!'); return; }
  if (bayarSekarang > sisaLama) { tampilToast('Nominal melebihi sisa tagihan!'); return; }

  const w = waktuSekarang();
  const noBukti = (bayarSekarang === sisaLama ? 'LNS-' : 'CCL-') + w.replace(/[-: ]/g, '').slice(4);

  hp.dibayar = Number(hp.dibayar || 0) + bayarSekarang;
  hp.sisa = Math.max(0, sisaLama - bayarSekarang);
  hp.status = (hp.sisa === 0) ? 'LUNAS' : 'CICIL';

  localStorage.setItem('pos_hp', JSON.stringify(daftarHutangPiutang));

  // Catat uang masuk pelunasan/cicilan piutang tunai hari ini
  if (hp.jenis === 'PIUTANG' && metodeKas === 'KAS') {
    const keyPiutangHr = 'pos_piutang_masuk_' + w.slice(0, 10);
    const lama = Number(localStorage.getItem(keyPiutangHr) || 0);
    localStorage.setItem(keyPiutangHr, String(lama + bayarSekarang));
  }

  // Catat uang keluar pelunasan/cicilan hutang tunai hari ini
  if (hp.jenis === 'HUTANG' && metodeKas === 'KAS') {
    const keyHutangHr = 'pos_hutang_keluar_' + w.slice(0, 10);
    const lamaH = Number(localStorage.getItem(keyHutangHr) || 0);
    localStorage.setItem(keyHutangHr, String(lamaH + bayarSekarang));
  }

  antreanCloud.push({
    tabel: 'Hutang_Piutang',
    waktu: w,
    jenis: hp.jenis,
    nama_pihak: hp.nama_pihak,
    total: 0,
    dibayar: bayarSekarang,
    sisa: hp.sisa,
    jatuh_tempo: hp.jatuh_tempo || '-',
    status: 'PELUNASAN'
  });

  const akunKas = metodeKas === 'KAS' ? ['1-101', 'Kas Laci Tunai'] : ['1-102', 'Bank / QRIS'];
  const labelKet = `${hp.status === 'LUNAS' ? 'Pelunasan' : 'Cicilan'} ${hp.jenis}: ${hp.nama_pihak}`;

  if (hp.jenis === 'PIUTANG') {
    antreanCloud.push({ tabel: 'Jurnal', tanggal: w, no_bukti: noBukti, keterangan: labelKet, kode_akun: akunKas[0], nama_akun: akunKas[1], debit: bayarSekarang, kredit: 0 });
    antreanCloud.push({ tabel: 'Jurnal', tanggal: w, no_bukti: noBukti, keterangan: labelKet, kode_akun: '1-103', nama_akun: 'Piutang Usaha', debit: 0, kredit: bayarSekarang });
  } else {
    antreanCloud.push({ tabel: 'Jurnal', tanggal: w, no_bukti: noBukti, keterangan: labelKet, kode_akun: '2-101', nama_akun: 'Hutang Usaha', debit: bayarSekarang, kredit: 0 });
    antreanCloud.push({ tabel: 'Jurnal', tanggal: w, no_bukti: noBukti, keterangan: labelKet, kode_akun: akunKas[0], nama_akun: akunKas[1], debit: 0, kredit: bayarSekarang });
  }

  updateBadgeAntrean();
  bukaModalHutangPiutang();
  tampilToast(hp.status === 'LUNAS' ? `✅ ${hp.nama_pihak} LUNAS!` : `✅ Cicilan ${fmtRp(bayarSekarang)} dicatat (Sisa: ${fmtRp(hp.sisa)})`);
  uploadAntreanCloud();
}

async function tarikHutangPiutangCloud() {
  if (!cloudURL) { tampilToast('URL Cloud belum diatur!'); return; }
  tampilToast('⏳ Menarik data Hutang & Piutang...');
  try {
    const text = await httpGetText(`${cloudURL}?tabel=Hutang_Piutang`);
    const lines = text.trim().split(/\r?\n/).filter(l => l.includes(';') || l.includes('|'));
    if (lines.length > 0) {
      daftarHutangPiutang = lines.map(line => {
        const sep = line.includes('|') ? '|' : ';';
        const c = line.split(sep).map(s => s.trim());
        return {
          waktu: c[0] || '-',
          jenis: (c[1] || 'PIUTANG').toUpperCase(),
          nama_pihak: c[2] || 'Umum',
          total: Number(c[3] || 0),
          dibayar: Number(c[4] || 0),
          sisa: Number(c[5] || 0),
          jatuh_tempo: c[6] || '-',
          status: (c[7] || 'BELUM LUNAS').toUpperCase()
        };
      }).filter(x => x.jenis !== 'JENIS' && x.status !== 'LUNAS');
      localStorage.setItem('pos_hp', JSON.stringify(daftarHutangPiutang));
    }
    bukaModalHutangPiutang();
    tampilToast(`✅ ${daftarHutangPiutang.length} tagihan aktif dimuat!`);
  } catch (e) {
    tampilToast('Gagal menarik data Hutang/Piutang.');
  }
}

async function bukaModalRiwayat() {
  window.__riwayatSumberAktif = riwayatTransaksi.slice().reverse();
  window.__riwayatIsCloud = false;

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #4f46e5; border-radius:16px; width:95%; max-width:740px; max-height:88vh; display:flex; flex-direction:column; padding:18px; gap:10px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px; gap:8px; flex-wrap:wrap;">
        <h2 style="font-size:17px; font-weight:800; color:#a5b4fc;">🧾 Riwayat Nota Transaksi</h2>
        <div style="display:flex; gap:8px;">
          <button onclick="tarikRiwayatCloud()" style="background:#0284c7; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; font-size:12px; cursor:pointer;">☁️ Tarik dari Sheets</button>
          <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; cursor:pointer;">✕</button>
        </div>
      </div>

      <!-- Baris Pencarian & Filter Tanggal -->
      <div style="display:grid; grid-template-columns:1fr 145px auto; gap:6px; flex-shrink:0;">
        <input id="inpCariRiwayatNota" type="text" placeholder="🔍 Cari No Nota, Pelanggan, Barang, atau Metode..."
          oninput="filterListRiwayatNota()"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:12.5px; color:white; outline:none;" />
        <input id="inpTglRiwayatNota" type="date" onchange="filterListRiwayatNota()"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:7px 8px; font-size:12px; color:white; outline:none;" />
        <button type="button" onclick="document.getElementById('inpCariRiwayatNota').value=''; document.getElementById('inpTglRiwayatNota').value=''; filterListRiwayatNota();"
          style="background:#475569; color:white; border:none; border-radius:10px; padding:0 10px; font-weight:bold; font-size:11.5px; cursor:pointer;">Reset</button>
      </div>

      <div id="boxListRiwayat" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px;"></div>
    </div>
  `);
  renderListRiwayat(window.__riwayatSumberAktif, false);
}

function filterListRiwayatNota() {
  const sumber = window.__riwayatSumberAktif || riwayatTransaksi.slice().reverse();
  const q = (document.getElementById('inpCariRiwayatNota')?.value || '').toLowerCase().trim();
  const tgl = (document.getElementById('inpTglRiwayatNota')?.value || '').trim();

  const hasil = sumber.filter(r => {
    if (tgl && !String(r.waktu || '').startsWith(tgl)) return false;
    if (q) {
      const daftarNamaBarang = (r.items || []).map(it => it.nama).join(' ');
      const teksGabung = `${r.idTrx || ''} ${r.member || ''} ${r.metode || ''} ${r.rincianTeks || ''} ${daftarNamaBarang}`.toLowerCase();
      if (!teksGabung.includes(q)) return false;
    }
    return true;
  });

  renderListRiwayat(hasil, window.__riwayatIsCloud, true);
}

function renderListRiwayat(listData, isCloud, dariFilter = false) {
  if (!dariFilter) {
    window.__riwayatSumberAktif = listData || [];
    window.__riwayatIsCloud = Boolean(isCloud);
  }
  const box = document.getElementById('boxListRiwayat');
  if (!box) return;
  if (!listData || listData.length === 0) {
    box.innerHTML = `<p style="color:#94a3b8; text-align:center; padding:24px; font-size:13px;">${dariFilter ? 'Tidak ada nota yang cocok dengan kata kunci / tanggal tersebut.' : 'Belum ada riwayat nota.'}</p>`;
    return;
  }
  window.__riwayatTampil = listData;
  box.innerHTML = listData.map((r, i) => {
    const ringkasItem = r.rincianTeks || ((r.items || []).map(it => `${it.nama} (${it.qty})`).join(', '));
    return `
      <div style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <div style="min-width:0; flex:1;">
          <div style="font-size:11px; color:#38bdf8;">${escHtml(r.idTrx)} • ${escHtml(r.waktu)} ${isCloud ? '<span style="background:#0369a1; color:white; padding:1px 6px; border-radius:4px;">Cloud</span>' : ''}</div>
          <div style="font-weight:800; font-size:14px; color:#ffffff;">${escHtml(r.member)} • <span style="color:#34d399;">${fmtRp(r.total)}</span> (${escHtml(r.metode)})</div>
          ${ringkasItem ? `<div style="font-size:11px; color:#94a3b8; margin-top:2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(ringkasItem)}</div>` : ''}
        </div>
        <div style="display:flex; gap:6px; flex-shrink:0;">
          <button onclick="kirimNotaKeWA(${i})" style="background:#16a34a; color:white; border:none; border-radius:8px; padding:8px 10px; font-weight:bold; font-size:12px; cursor:pointer;">📲 WA</button>
          <button onclick="cetakStrukThermal(window.__riwayatTampil[${i}])" style="background:#7c3aed; color:white; border:none; border-radius:8px; padding:8px 12px; font-weight:bold; font-size:12px; cursor:pointer;">🖨️ Cetak</button>
        </div>
      </div>
    `;
  }).join('');
}

async function tarikRiwayatCloud() {
  if (!cloudURL) { tampilToast('URL Cloud belum diatur!'); return; }
  const box = document.getElementById('boxListRiwayat');
  if (box) box.innerHTML = '<p style="color:#38bdf8; text-align:center; padding:24px; font-size:13px;">⏳ Mengambil & menyimpan 50 nota terakhir dari Google Sheets...</p>';
  try {
    const text = await httpGetText(`${cloudURL}?tabel=Penjualan`);
    const lines = text.trim().split(/\r?\n/).filter(l => l.includes('|'));
    const hasilCloud = lines.map(line => {
      const c = line.split('|');
      const rincian = c[3] || '';
      const total = Number(c[4] || 0);
      const items = rincian.split(',').map(part => {
        const m = part.trim().match(/^(.*?)\(\s*([\d.]+)\s*\)$/);
        const nama = m ? m[1].trim() : part.trim();
        const qty = m ? Number(m[2]) : 1;
        const prod = daftarProduk.find(p => p.nama.toLowerCase() === nama.toLowerCase());
        const hrg = prod ? prod.jual : Math.round(total / Math.max(1, qty));
        return { nama, qty, hargaSatuan: hrg, subtotal: Math.round(qty * hrg) };
      }).filter(x => x.nama);

      return {
        waktu: c[0] || '-', idTrx: c[1] || '-', member: c[2] || 'Umum',
        rincianTeks: rincian, items, total, bayar: total, kembalian: 0,
        metode: c[5] || 'TUNAI', poin: 0
      };
    });

    if (hasilCloud.length > 0) {
      // Gabungkan nota dari cloud dengan nota lokal tanpa duplikat ID, lalu simpan permanen!
      const petaNota = new Map();
      riwayatTransaksi.forEach(r => petaNota.set(r.idTrx, r));
      hasilCloud.forEach(r => petaNota.set(r.idTrx, r));

      riwayatTransaksi = Array.from(petaNota.values())
        .sort((a, b) => String(a.waktu).localeCompare(String(b.waktu)))
        .slice(-100);

      localStorage.setItem('pos_riwayat', JSON.stringify(riwayatTransaksi));
    }

    renderListRiwayat(riwayatTransaksi.slice().reverse(), true);
    tampilToast(`✅ ${hasilCloud.length} riwayat nota berhasil disimpan permanen di perangkat!`);
  } catch (e) {
    tampilToast('Gagal menarik riwayat dari Google Sheets.');
  }
}


async function bukaModalTutupShift(sudahSync = false) {
  if (!sudahSync && cloudURL && navigator.onLine && antreanCloud.length === 0) {
    tampilToast('⏳ Menyinkronkan data shift...');
    await tarikSemuaMasterCloud();
  }

  const hr = waktuSekarang().slice(0, 10);
  const trx = riwayatTransaksi.filter(r => String(r.waktu || '').startsWith(hr));

  let tunai = 0, qris = 0;
  trx.forEach(r => {
    const met = String(r.metode || '').toUpperCase();
    if (met.startsWith('SPLIT')) {
      const mT = met.match(/T:(\d+)/);
      const mQ = met.match(/Q:(\d+)/);
      tunai += mT ? Number(mT[1]) : 0;
      qris  += mQ ? Number(mQ[1]) : 0;
    } else if (met.includes('TUNAI')) {
      tunai += Number(r.total || 0);
    } else if (met.includes('QRIS')) {
      qris += Number(r.total || 0);
    }
  });

  const tersimpanModalHari = localStorage.getItem('pos_modal_laci_' + hr);
  const modalAwal = (tersimpanModalHari !== null)
    ? Number(tersimpanModalHari)
    : Number(sysCfg.modalAwalDefault || 0);

  const piutangMasuk = Number(localStorage.getItem('pos_piutang_masuk_' + hr) || 0);
  const hutangKeluar = Number(localStorage.getItem('pos_hutang_keluar_' + hr) || 0);

  // Hanya potong pengeluaran yang diambil dari KAS Laci (bukan transfer BANK)
  const logExpHr = JSON.parse(localStorage.getItem('pos_log_exp') || '[]').filter(
    x => String(x.waktu || '').startsWith(hr) && String(x.sumber || 'KAS').toUpperCase() === 'KAS'
  );
  const exp = logExpHr.reduce((a, b) => a + Number(b.nominal || 0), 0);
  const kas = Math.max(0, modalAwal + tunai + piutangMasuk - hutangKeluar - exp);
  const namaKasir = (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir 1');

  window.__shiftData = { hr, jml: trx.length, modalAwal, tunai, qris, piutangMasuk, hutangKeluar, exp, kas, kasir: namaKasir };

  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-md p-5 space-y-3">
      <div class="flex justify-between border-b border-slate-700 pb-2">
        <h2 class="font-bold text-emerald-300">🔒 Tutup Shift Kasir</h2>
        <button onclick="tutupModal()">✕</button>
      </div>

      <!-- Input Modal Awal Laci (Saldo Pembuka) -->
      <div class="bg-slate-900/80 border border-sky-500/40 p-2.5 rounded-xl flex justify-between items-center gap-2">
        <label class="text-xs text-sky-300 font-bold">💰 Modal Awal Laci (Rp):</label>
        <input id="inpModalAwalLaci" type="number" value="${modalAwal}" oninput="hitungUlangKasShift()"
          placeholder="0"
          class="w-36 bg-slate-950 border border-slate-600 rounded-lg px-2.5 py-1 text-right text-sm font-extrabold text-sky-300 outline-none" />
      </div>

      <div class="bg-slate-900 p-3 rounded-xl text-xs space-y-1">
        <div class="flex justify-between"><span>Tanggal:</span><b>${hr}</b></div>
        <div class="flex justify-between"><span>Kasir Bertugas:</span><b class="text-sky-300">${escHtml(namaKasir)}</b></div>
        <div class="flex justify-between"><span>Jumlah Nota:</span><b>${trx.length}</b></div>
        <div class="flex justify-between"><span>Omzet Tunai (incl. Split):</span><b class="text-emerald-400">+${fmtRp(tunai)}</b></div>
        <div class="flex justify-between"><span>Omzet QRIS (incl. Split):</span><b class="text-sky-400">${fmtRp(qris)}</b></div>
        <div class="flex justify-between"><span>Terima Piutang Tunai:</span><b class="text-amber-300">+${fmtRp(piutangMasuk)}</b></div>
        <div class="flex justify-between"><span>Bayar Hutang Tunai:</span><b class="text-rose-400">-${fmtRp(hutangKeluar)}</b></div>
        <div class="flex justify-between"><span>Pengeluaran Kas Laci:</span><b class="text-rose-400">-${fmtRp(exp)}</b></div>
        <div class="flex justify-between border-t border-slate-700 pt-1 text-sm">
          <span>Kas Laci Sistem:</span><b id="lblKasSistemShift" class="text-amber-400">${fmtRp(kas)}</b>
        </div>
      </div>

      <div>
        <label class="text-xs text-slate-400">Uang Fisik di Laci Sekarang (Rp):</label>
        <input id="inpKasFisik" type="number" value="${kas}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-lg font-bold mt-1" />
      </div>
      <button onclick="simpanTutupShift()" class="w-full bg-emerald-600 py-3 rounded-xl font-bold text-sm">✅ Simpan & Cetak Tutup Shift</button>
    </div>
  `);
}

function hitungUlangKasShift() {
  const d = window.__shiftData;
  if (!d) return;
  const modalBaru = Math.max(0, Number(document.getElementById('inpModalAwalLaci')?.value || 0));
  localStorage.setItem('pos_modal_laci_' + d.hr, String(modalBaru));

  d.modalAwal = modalBaru;
  d.kas = Math.max(0, modalBaru + d.tunai + d.piutangMasuk - d.hutangKeluar - d.exp);

  const lbl = document.getElementById('lblKasSistemShift');
  if (lbl) lbl.textContent = fmtRp(d.kas);
  const inpFisik = document.getElementById('inpKasFisik');
  if (inpFisik) inpFisik.value = d.kas;
}

async function simpanTutupShift() {
  const d = window.__shiftData;
  const f = Number(document.getElementById('inpKasFisik').value || 0);
  const selisih = f - d.kas;
  const waktu = waktuSekarang();
  const noBukti = 'CLS-' + Math.floor(1000 + Math.random() * 9000);
  const namaKasir = (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir 1');
  const fmtAngka = (n) => (n < 0 ? '-' : '') + Math.abs(Math.round(n)).toLocaleString('id-ID');

  antreanCloud.push({
    tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti,
    keterangan: `Closing Shift [${namaKasir}] (Modal: Rp${fmtAngka(d.modalAwal)} | Fisik: Rp${fmtAngka(f)} | Selisih: Rp${fmtAngka(selisih)})`,
    kode_akun: '1-101', nama_akun: 'Kas Laci Tunai', debit: 0, kredit: 0
  });

  antreanCloud.push({
    tabel: 'Tutup_Shift', waktu: waktu, tanggal: d.hr, jml_trx: d.jml,
    omzet_tunai: d.tunai, omzet_qris: d.qris, pengeluaran: d.exp,
    kas_sistem: d.kas, kas_fisik: f, selisih: selisih, kasir: namaKasir
  });

  localStorage.setItem('pos_exp_hari', '0');
  segarkanTombolUpload();
  tutupModal();
  tampilToast(`✅ Closing Shift ${namaKasir} (${noBukti}) tercatat!`);

  try {
    if (typeof cetakStrukTutupShift === 'function') {
      await cetakStrukTutupShift({
        noBukti, waktu, kasir: namaKasir, jml: d.jml, modalAwal: d.modalAwal,
        tunai: d.tunai, qris: d.qris, exp: d.exp, kas: d.kas, fisik: f, selisih
      });
    }
  } catch (e) {}

  uploadAntreanCloud(false);
}


function bukaDashboardOwner() {
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #8b5cf6; border-radius:16px; width:92%; max-width:360px; padding:18px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px; margin-bottom:12px;">
        <h3 style="font-size:16px; font-weight:800; color:#c4b5fd;">🔒 PIN Owner - Dashboard</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <input id="inpPinDash" type="password" inputmode="numeric" placeholder="Masukkan PIN Owner..."
        onkeydown="if(event.key==='Enter') cekPinDashboardOwner()"
        style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px 12px; font-size:16px; text-align:center; letter-spacing:4px; color:#ffffff; outline:none; margin-bottom:12px;" />
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <button onclick="cekPinDashboardOwner()" style="background:#7c3aed; color:white; border:none; border-radius:10px; padding:10px; font-weight:800; font-size:13px;">Buka Dashboard</button>
        <button onclick="tutupModal()" style="background:#475569; color:white; border:none; border-radius:10px; padding:10px; font-weight:bold; font-size:13px;">Batal</button>
      </div>
    </div>
  `);
  setTimeout(() => document.getElementById('inpPinDash')?.focus(), 50);
}

async function cekPinDashboardOwner() {
  if ((document.getElementById('inpPinDash')?.value || '') !== pinOwner) {
    tampilToast('PIN Owner salah!');
    return;
  }

  // Tampilkan dashboard langsung dari data lokal agar instan
  tampilkanIsiDashboardOwner();

  // Jika online & tidak ada antrean lokal tertunda, tarik data terbaru dari Google Sheets lalu segarkan dashboard
  if (cloudURL && navigator.onLine && antreanCloud.length === 0) {
    tampilToast('⏳ Menyinkronkan data terbaru dari Cloud...');
    try {
      await tarikSemuaMasterCloud();
      if (typeof tarikRiwayatCloud === 'function') {
        const text = await httpGetText(`${cloudURL}?tabel=Penjualan`);
        const lines = text.trim().split(/\r?\n/).filter(l => l.includes('|'));
        if (lines.length > 0) {
          const petaNota = new Map();
          riwayatTransaksi.forEach(r => petaNota.set(r.idTrx, r));
          lines.forEach(line => {
            const c = line.split('|');
            const rincian = c[3] || '';
            const total = Number(c[4] || 0);
            const items = rincian.split(',').map(part => {
              const m = part.trim().match(/^(.*?)\(\s*([\d.]+)\s*\)$/);
              const nama = m ? m[1].trim() : part.trim();
              const qty = m ? Number(m[2]) : 1;
              const prod = daftarProduk.find(p => p.nama.toLowerCase() === nama.toLowerCase());
              const hrg = prod ? prod.jual : Math.round(total / Math.max(1, qty));
              const mdl = prod ? Number(prod.beli || 0) : 0;
              return { nama, qty, hargaSatuan: hrg, hargaModal: mdl, subtotal: Math.round(qty * hrg) };
            }).filter(x => x.nama);

            const idT = c[1] || '-';
            if (!petaNota.has(idT)) {
              petaNota.set(idT, {
                waktu: c[0] || '-', idTrx: idT, member: c[2] || 'Umum',
                rincianTeks: rincian, items, total, bayar: total, kembalian: 0,
                metode: c[5] || 'TUNAI', poin: 0
              });
            }
          });
          riwayatTransaksi = Array.from(petaNota.values())
            .sort((a, b) => String(a.waktu).localeCompare(String(b.waktu)))
            .slice(-100);
          localStorage.setItem('pos_riwayat', JSON.stringify(riwayatTransaksi));
        }
      }
      // Segarkan tampilan dashboard jika modal dashboard masih terbuka
      if (document.getElementById('modalContainer')?.innerHTML.includes('Dashboard Analisis Owner')) {
        tampilkanIsiDashboardOwner();
      }
    } catch (e) {}
  }
}

function tampilkanIsiDashboardOwner(tanggalPilih) {
  const hr = tanggalPilih || waktuSekarang().slice(0, 10);
  const trxHari = riwayatTransaksi.filter(r => String(r.waktu || '').startsWith(hr));
  let omzet = 0, modalHari = 0, omzetTunai = 0, omzetQris = 0;
  const rekapItem = {};

  trxHari.forEach(r => {
    omzet += Number(r.total || 0);
    if (String(r.metode).includes('TUNAI')) omzetTunai += Number(r.total || 0);
    if (String(r.metode).includes('QRIS')) omzetQris += Number(r.total || 0);
    (r.items || []).forEach(it => {
      modalHari += Number(it.hargaModal || 0) * Number(it.qty || 0);
      if (!rekapItem[it.nama]) rekapItem[it.nama] = { nama: it.nama, qty: 0, total: 0 };
      rekapItem[it.nama].qty = Number((rekapItem[it.nama].qty + Number(it.qty || 0)).toFixed(2));
      rekapItem[it.nama].total += Number(it.subtotal || 0);
    });
  });

  const logExpHr = JSON.parse(localStorage.getItem('pos_log_exp') || '[]').filter(x => String(x.waktu).startsWith(hr));
  const expHari = logExpHr.reduce((a, b) => a + Number(b.nominal || 0), 0);
  const piutangMasukHari = Number(localStorage.getItem('pos_piutang_masuk_' + hr) || 0);
  const hutangKeluarHari = Number(localStorage.getItem('pos_hutang_keluar_' + hr) || 0);
  const labaKotor = omzet - Math.round(modalHari);
  const labaBersihEst = labaKotor - expHari;

  const asetStok = daftarProduk.reduce((a, b) => {
    const sub = Number(b.beli || 0) * Number(b.stok || 0);
    return a + (Math.abs(sub) < 500000000 ? sub : 0);
  }, 0);
  const jmlModalKosong = daftarProduk.filter(b => Number(b.beli || 0) <= 0).length;

  const listTipis = daftarProduk.filter(b => Number(b.stok || 0) <= 5).sort((a, b) => a.stok - b.stok);
  const totalPiutang = daftarHutangPiutang.filter(x => x.jenis === 'PIUTANG' && x.status !== 'LUNAS').reduce((a, b) => a + Number(b.sisa || 0), 0);
  const totalHutang = daftarHutangPiutang.filter(x => x.jenis === 'HUTANG' && x.status !== 'LUNAS').reduce((a, b) => a + Number(b.sisa || 0), 0);
  const topProduk = Object.values(rekapItem).sort((a, b) => b.qty - a.qty).slice(0, 5);

  const batasExp = new Date();
  batasExp.setDate(batasExp.getDate() + 30);
  const batasExpStr = batasExp.toISOString().slice(0, 10);
  const listExp = daftarProduk
    .filter(p => p.exp && p.exp !== '-' && /^\d{4}-\d{2}-\d{2}/.test(p.exp) && p.exp <= batasExpStr && Number(p.stok || 0) > 0)
    .sort((a, b) => a.exp.localeCompare(b.exp));

  const tren7Hari = [];
  let maxOmzet7 = 1;
  for (let d = 6; d >= 0; d--) {
    const dt = new Date(hr + 'T00:00:00');
    dt.setDate(dt.getDate() - d);
    const tglStr = dt.toISOString().slice(0, 10);
    const omzTgl = riwayatTransaksi
      .filter(r => String(r.waktu || '').startsWith(tglStr))
      .reduce((a, b) => a + Number(b.total || 0), 0);
    if (omzTgl > maxOmzet7) maxOmzet7 = omzTgl;
    tren7Hari.push({ label: tglStr.slice(5), tglStr, omzet: omzTgl });
  }

  const cardStyle = 'background:#0f172a; border:1px solid #334155; border-radius:12px; padding:12px;';

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #475569; border-radius:18px; width:95%; max-width:900px; max-height:90vh; display:flex; flex-direction:column; padding:18px; gap:14px; color:#f8fafc; overflow-y:auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px; gap:8px; flex-wrap:wrap;">
        <div>
          <div style="font-size:18px; font-weight:800; color:#c4b5fd;">📊 Dashboard Analisis Owner</div>
          <div style="font-size:11px; color:#94a3b8;">Ringkasan Performa Toko • Tanggal: <b>${hr}</b></div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button onclick="bukaModalLabaRugiBulanan()"
            style="background:#059669; color:white; border:none; border-radius:8px; padding:6px 11px; font-weight:800; font-size:12px; cursor:pointer;">
            📑 Laba Rugi Bulanan
          </button>
          <input type="date" value="${hr}" onchange="tampilkanIsiDashboardOwner(this.value)"
            style="background:#0f172a; border:1px solid #8b5cf6; border-radius:8px; padding:5px 10px; font-size:12px; font-weight:bold; color:#ffffff; outline:none;" />
          <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; cursor:pointer;">✕ Tutup</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px;">
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Omzet Tanggal Ini (${trxHari.length} Nota)</div><div style="font-size:17px; font-weight:800; color:#34d399; margin-top:4px;">${fmtRp(omzet)}</div><div style="font-size:10px; color:#cbd5e1; margin-top:4px;">Tunai: ${fmtRp(omzetTunai)} | QRIS: ${fmtRp(omzetQris)}</div></div>
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Estimasi Laba Bersih</div><div style="font-size:17px; font-weight:800; color:${labaBersihEst >= 0 ? '#38bdf8' : '#f87171'}; margin-top:4px;">${fmtRp(labaBersihEst)}</div><div style="font-size:10px; color:#cbd5e1; margin-top:4px;">Kotor: ${fmtRp(labaKotor)} | Biaya: -${fmtRp(expHari)}</div></div>
        <div onclick="bukaRincianAsetStok()" style="${cardStyle} cursor:pointer; border-color:#818cf8;" title="Klik untuk cek rincian modal produk"><div style="font-size:11px; color:#94a3b8;">Nilai Aset Stok Gudang 🔍</div><div style="font-size:17px; font-weight:800; color:#818cf8; margin-top:4px;">${fmtRp(asetStok)}</div><div style="font-size:10px; color:#fbbf24; margin-top:4px;">${daftarProduk.length} produk (${jmlModalKosong} modal Rp 0)</div></div>
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Piutang Pelanggan</div><div style="font-size:17px; font-weight:800; color:#fbbf24; margin-top:4px;">${fmtRp(totalPiutang)}</div><div style="font-size:10px; color:#34d399; margin-top:4px;">Masuk tgl ini: +${fmtRp(piutangMasukHari)}</div></div>
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Hutang Supplier</div><div style="font-size:17px; font-weight:800; color:#fb7185; margin-top:4px;">${fmtRp(totalHutang)}</div><div style="font-size:10px; color:#fda4af; margin-top:4px;">Dibayar tgl ini: -${fmtRp(hutangKeluarHari)}</div></div>
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Status Cloud Sheets</div><div style="font-size:17px; font-weight:800; color:#2dd4bf; margin-top:4px;">${antreanCloud.length} Antrean</div><div style="font-size:10px; color:#cbd5e1; margin-top:4px;">${antreanCloud.length === 0 ? 'Semua data tersinkron' : 'Siap di-upload'}</div></div>
      </div>

      <div style="${cardStyle}">
        <div style="font-size:12px; font-weight:700; color:#a5b4fc; margin-bottom:10px;">📈 Grafik Tren Omzet 7 Hari Terakhir (s.d. ${hr})</div>
        <div style="display:grid; grid-template-columns:repeat(7, 1fr); gap:8px; align-items:end; height:95px; padding-top:10px;">
          ${tren7Hari.map(t => {
            const pct = Math.max(6, Math.round((t.omzet / maxOmzet7) * 100));
            const aktif = t.tglStr === hr;
            return `
              <div onclick="tampilkanIsiDashboardOwner('${t.tglStr}')" style="display:flex; flex-direction:column; align-items:center; gap:4px; cursor:pointer; height:100%; justify-content:flex-end;">
                <div style="font-size:9px; color:#94a3b8;">${t.omzet > 0 ? Math.round(t.omzet / 1000) + 'rb' : '0'}</div>
                <div style="width:100%; max-width:34px; height:${pct}%; background:${aktif ? '#34d399' : '#4f46e5'}; border-radius:6px 6px 2px 2px; transition:0.2s;"></div>
                <div style="font-size:10px; font-weight:${aktif ? '800' : '500'}; color:${aktif ? '#34d399' : '#cbd5e1'};">${t.label}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px;">
        <div style="${cardStyle}">
          <div style="font-size:12px; font-weight:700; color:#34d399; border-bottom:1px solid #1e293b; padding-bottom:6px; margin-bottom:8px;">🏆 Top 5 Terlaris</div>
          <div style="display:flex; flex-direction:column; gap:6px; max-height:160px; overflow-y:auto;">
            ${topProduk.length === 0 ? '<div style="font-size:11px; color:#64748b; text-align:center; padding:16px 0;">Belum ada transaksi.</div>' : topProduk.map((p, idx) => `<div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; background:#1e293b; padding:6px 8px; border-radius:8px;"><span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; padding-right:6px;"><b style="color:#fbbf24;">#${idx + 1}</b> ${escHtml(p.nama)}</span><span style="font-weight:700; color:#6ee7b7; flex-shrink:0;">${p.qty}x</span></div>`).join('')}
          </div>
        </div>

        <div style="${cardStyle}">
          <div style="font-size:12px; font-weight:700; color:#fb7185; border-bottom:1px solid #1e293b; padding-bottom:6px; margin-bottom:8px;">⚠️ Stok Menipis (${listTipis.length})</div>
          <div style="max-height:160px; overflow-y:auto; display:flex; flex-direction:column; gap:6px;">
            ${listTipis.length === 0 ? '<div style="font-size:11px; color:#64748b; text-align:center; padding:16px 0;">Semua stok aman.</div>' : listTipis.map(b => `<div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; background:#1e293b; padding:6px 8px; border-radius:8px;"><span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; padding-right:6px;">${escHtml(b.nama)}</span><span style="font-weight:700; color:#fda4af; flex-shrink:0;">${b.stok} ${escHtml(b.satuan)}</span></div>`).join('')}
          </div>
        </div>

        <div style="${cardStyle}">
          <div style="font-size:12px; font-weight:700; color:#fbbf24; border-bottom:1px solid #1e293b; padding-bottom:6px; margin-bottom:8px;">⏰ Expired ≤ 30 Hari (${listExp.length})</div>
          <div style="max-height:160px; overflow-y:auto; display:flex; flex-direction:column; gap:6px;">
            ${listExp.length === 0 ? '<div style="font-size:11px; color:#64748b; text-align:center; padding:16px 0;">Tidak ada mendekati expired.</div>' : listExp.map(p => `<div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; background:#1e293b; padding:6px 8px; border-radius:8px;"><span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; padding-right:6px;">${escHtml(p.nama)}</span><span style="font-weight:700; color:#fcd34d; flex-shrink:0;">${escHtml(p.exp)}</span></div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `);
}

function bukaRincianAsetStok() {
  const listAset = daftarProduk
    .map(p => ({
      nama: p.nama,
      stok: Number(p.stok || 0),
      beli: Number(p.beli || 0),
      nilai: Math.round(Number(p.beli || 0) * Math.max(0, Number(p.stok || 0)))
    }))
    .sort((a, b) => b.nilai - a.nilai);

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #818cf8; border-radius:16px; width:95%; max-width:680px; max-height:85vh; display:flex; flex-direction:column; padding:18px; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px;">
        <div>
          <h3 style="font-size:16px; font-weight:800; color:#a5b4fc;">📦 Rincian Nilai Aset Stok & Audit Modal</h3>
          <div style="font-size:11px; color:#fbbf24;">Urutan dari nilai modal terbesar hingga item yang modalnya masih Rp 0.</div>
        </div>
        <button onclick="tampilkanIsiDashboardOwner()" style="background:#475569; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; font-size:12px; cursor:pointer;">← Kembali</button>
      </div>
      <div style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:6px;">
        ${listAset.map(it => `
          <div style="background:#0f172a; border:1px solid ${it.beli <= 0 ? '#f59e0b' : '#334155'}; border-radius:10px; padding:8px 12px; display:flex; justify-content:space-between; align-items:center; font-size:12px;">
            <div style="min-width:0; flex:1; padding-right:8px;">
              <div style="font-weight:700; color:white; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(it.nama)}</div>
              <div style="font-size:11px; color:${it.beli <= 0 ? '#fbbf24' : '#94a3b8'};">Stok: <b>${it.stok}</b> × Modal <b>${fmtRp(it.beli)}</b></div>
            </div>
            <div style="font-weight:800; color:#818cf8; flex-shrink:0;">${fmtRp(it.nilai)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `);
}

function bukaModalStokOpname() {
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #0891b2; border-radius:16px; width:92%; max-width:360px; padding:18px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px; margin-bottom:12px;">
        <h3 style="font-size:16px; font-weight:800; color:#67e8f9;">🔒 PIN Owner - Stok Opname</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <input id="inpPinOpname" type="password" inputmode="numeric" placeholder="Masukkan PIN Owner..."
        onkeydown="if(event.key==='Enter') cekPinStokOpname()"
        style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px 12px; font-size:16px; text-align:center; letter-spacing:4px; color:#ffffff; outline:none; margin-bottom:12px;" />
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <button onclick="cekPinStokOpname()" style="background:#0891b2; color:white; border:none; border-radius:10px; padding:10px; font-weight:800; font-size:13px;">Buka Opname</button>
        <button onclick="tutupModal()" style="background:#475569; color:white; border:none; border-radius:10px; padding:10px; font-weight:bold; font-size:13px;">Batal</button>
      </div>
    </div>
  `);
  setTimeout(() => document.getElementById('inpPinOpname')?.focus(), 50);
}

function cekPinStokOpname() {
  if ((document.getElementById('inpPinOpname')?.value || '') !== pinOwner) {
    tampilToast('PIN Owner salah!');
    return;
  }
  tampilkanFormStokOpname();
}

function tampilkanFormStokOpname() {
  window.__nilaiOpnameSementara = {};
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #475569; border-radius:16px; width:95%; max-width:760px; max-height:88vh; display:flex; flex-direction:column; padding:18px; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <div>
          <h2 style="font-size:17px; font-weight:800; color:#67e8f9;">📋 Stok Opname Fisik Gudang / Freezer</h2>
          <p style="font-size:11px; color:#94a3b8;">Cari produk lalu isi Stok Fisik pada barang yang selisih.</p>
        </div>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:5px 11px; font-weight:bold;">✕</button>
      </div>
      <input id="cariOpname" type="text" placeholder="🔍 Ketik nama produk / scan barcode..." oninput="renderListOpname()"
        style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white; outline:none;" />
      <div id="listOpname" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:6px;"></div>
      <button onclick="simpanStokOpname()" style="background:#0891b2; color:white; border:none; border-radius:12px; padding:12px; font-weight:800; font-size:14px; cursor:pointer;">✅ SIMPAN HASIL STOK OPNAME & JURNAL</button>
    </div>
  `);
  renderListOpname();
}

function renderListOpname() {
  const q = (document.getElementById('cariOpname')?.value || '').toLowerCase().trim();
  const box = document.getElementById('listOpname');
  if (!box) return;
  const hasil = daftarProduk.map((p, i) => ({ p, i })).filter(({ p }) => !q || p.nama.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q)).slice(0, 50);
  box.innerHTML = hasil.map(({ p, i }) => {
    const tersimpan = window.__nilaiOpnameSementara[i] ?? '';
    const selisih = tersimpan !== '' ? Number((Number(tersimpan) - p.stok).toFixed(2)) : 0;
    const warna = selisih > 0 ? '#34d399' : (selisih < 0 ? '#f87171' : '#64748b');
    return `
      <div style="background:#0f172a; border:1px solid #334155; border-radius:10px; padding:8px 12px; display:grid; grid-template-columns:1fr 85px 95px 80px; gap:8px; align-items:center; font-size:12px;">
        <div style="min-width:0;"><div style="font-weight:700; color:white; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(p.nama)}</div><div style="font-size:10px; color:#94a3b8;">Modal: ${fmtRp(p.beli)}</div></div>
        <div style="text-align:center; color:#38bdf8; font-weight:700;">Sistem: ${p.stok}</div>
        <input type="number" step="0.01" id="opnFisik_${i}" value="${tersimpan}" placeholder="${p.stok}" oninput="hitungSelisihOpname(${i})" style="width:100%; background:#1e293b; border:1px solid #475569; border-radius:8px; padding:5px 8px; color:#ffffff; font-weight:bold; text-align:center;" />
        <div id="opnSelisih_${i}" style="text-align:right; font-weight:800; color:${warna};">${selisih > 0 ? '+' + selisih : selisih}</div>
      </div>
    `;
  }).join('');
}

function hitungSelisihOpname(i) {
  const val = document.getElementById(`opnFisik_${i}`).value;
  const lbl = document.getElementById(`opnSelisih_${i}`);
  if (val === '') { delete window.__nilaiOpnameSementara[i]; lbl.textContent = '0'; lbl.style.color = '#64748b'; return; }
  window.__nilaiOpnameSementara[i] = val;
  const selisih = Number((Number(val) - daftarProduk[i].stok).toFixed(2));
  lbl.textContent = (selisih > 0 ? '+' : '') + selisih;
  lbl.style.color = selisih > 0 ? '#34d399' : (selisih < 0 ? '#f87171' : '#64748b');
}

function simpanStokOpname() {
  const waktu = waktuSekarang();
  const noBukti = 'OPN-' + waktu.replace(/[-: ]/g, '').slice(4);
  let jmlBerubah = 0, totalNilaiSelisih = 0;
  const dataInput = window.__nilaiOpnameSementara || {};
  Object.keys(dataInput).forEach(k => {
    const i = Number(k);
    const p = daftarProduk[i];
    if (!p || dataInput[k] === '') return;
    const fisik = Number(dataInput[k]);
    const selisih = Number((fisik - p.stok).toFixed(2));
    if (selisih !== 0) {
      totalNilaiSelisih += Math.round(selisih * p.beli);
      p.stok = fisik;
      catatKartuStok(p.barcode, p.nama, 'OPNAME', selisih, p.stok, `Stok Opname ${noBukti}`);
      jmlBerubah++;
      antreanCloud.push({
        tabel: 'Produk', barcode: p.barcode, nama_produk: p.nama, satuan: p.satuan,
        harga_beli: p.beli, harga_jual: p.jual, harga_grosir: p.grosir, min_grosir: p.minGrosir,
        stok: p.stok, kategori: p.kategori, tgl_expired: p.exp
      });
    }
  });
  if (jmlBerubah === 0) { tampilToast('Tidak ada perubahan stok yang diisi.'); return; }
  if (totalNilaiSelisih > 0) {
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Stok Opname Lebih (${jmlBerubah} item)`, kode_akun: '1-104', nama_akun: 'Persediaan Barang', debit: totalNilaiSelisih, kredit: 0 });
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Stok Opname Lebih (${jmlBerubah} item)`, kode_akun: '4-201', nama_akun: 'Pendapatan Lain / Selisih Stok', debit: 0, kredit: totalNilaiSelisih });
  } else if (totalNilaiSelisih < 0) {
    const rugi = Math.abs(totalNilaiSelisih);
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Stok Opname Susut/Kurang (${jmlBerubah} item)`, kode_akun: '5-202', nama_akun: 'Beban Selisih & Susut Stok', debit: rugi, kredit: 0 });
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Stok Opname Susut/Kurang (${jmlBerubah} item)`, kode_akun: '1-104', nama_akun: 'Persediaan Barang', debit: 0, kredit: rugi });
  }
  localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
  updateBadgeAntrean();
  renderProduk();
  tutupModal();
  tampilToast(`✅ Stok Opname ${jmlBerubah} item tersimpan!`);
  uploadAntreanCloud();
}
function bukaModalReturJual() {
  const opsiMember = (typeof daftarMember !== 'undefined' && Array.isArray(daftarMember))
    ? daftarMember.map(m => `<option value="${escHtml(m.nama)}">${m.sisaPiutang > 0 ? 'Piutang: ' + fmtRp(m.sisaPiutang) : m.level}</option>`).join('')
    : '';

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:95%; max-width:480px; padding:18px; display:flex; flex-direction:column; gap:10px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h2 style="font-size:16px; font-weight:800; color:#fbbf24;">↩️ Retur Penjualan (Dari Pelanggan)</h2>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>

      <input id="inpCariRJ" type="text" placeholder="🔍 Ketik nama barang atau scan barcode..."
        oninput="filterDropdownReturJual()"
        style="width:100%; background:#020617; border:1px solid #f59e0b; border-radius:10px; padding:8px 12px; font-size:13px; color:white; outline:none;" />

      <select id="rjProduk" onchange="hitungNominalReturJual()" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:13px; color:white;">
        ${daftarProduk.map((p, i) => `<option value="${i}">${escHtml(p.nama)} (Jual: ${fmtRp(p.jual)})</option>`).join('')}
      </select>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div><label style="font-size:11px; color:#94a3b8;">Qty Retur (+Stok):</label><input id="rjQty" type="number" step="0.01" value="1" oninput="hitungNominalReturJual()" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:14px; font-weight:bold; color:white; margin-top:4px;" /></div>
        <div><label style="font-size:11px; color:#94a3b8;">Nominal Pengembalian (Rp):</label><input id="rjNominal" type="number" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:14px; font-weight:bold; color:#fbbf24; margin-top:4px;" /></div>
      </div>
      <div>
        <input id="rjPelanggan" list="listMemberReturJual" placeholder="Pilih / Ketik Nama Pelanggan" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white;" />
        <datalist id="listMemberReturJual">${opsiMember}</datalist>
      </div>
      <input id="rjAlasan" placeholder="Alasan Retur (Opsional, misal: Kemasan bocor)" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:12.5px; color:white;" />
      <select id="rjMetode" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:13px; color:white;">
        <option value="KAS">Kembalikan Uang Tunai dari Laci (1-101)</option>
        <option value="BANK">Transfer Balik dari Bank / QRIS (1-102)</option>
        <option value="PIUTANG">Potong Piutang Pelanggan (1-103)</option>
      </select>
      <button onclick="simpanReturJual()" style="background:#d97706; color:white; border:none; border-radius:10px; padding:11px; font-weight:800; font-size:13px; cursor:pointer; margin-top:4px;">✅ Simpan Retur Jual & Tambah Stok</button>
    </div>
  `);
  hitungNominalReturJual();
}

function filterDropdownReturJual() {
  const q = (document.getElementById('inpCariRJ')?.value || '').toLowerCase().trim();
  const sel = document.getElementById('rjProduk');
  if (!sel) return;

  const hasil = daftarProduk
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => !q || p.nama.toLowerCase().includes(q) || String(p.barcode).toLowerCase().includes(q));

  sel.innerHTML = hasil.length === 0
    ? '<option value="-1">Produk tidak ditemukan...</option>'
    : hasil.map(({ p, i }) => `<option value="${i}">${escHtml(p.nama)} (Jual: ${fmtRp(p.jual)})</option>`).join('');

  hitungNominalReturJual();
}

function hitungNominalReturJual() {
  const p = daftarProduk[Number(document.getElementById('rjProduk').value)];
  const q = Number(document.getElementById('rjQty').value || 0);
  if (p) document.getElementById('rjNominal').value = Math.round(p.jual * q);
}

function simpanReturJual() {
  const p = daftarProduk[Number(document.getElementById('rjProduk').value)];
  const qty = Number(document.getElementById('rjQty').value || 0);
  const nom = Number(document.getElementById('rjNominal').value || 0);
  const namaPlg = (document.getElementById('rjPelanggan')?.value || '').trim() || 'Pelanggan Umum';
  const alasan = (document.getElementById('rjAlasan')?.value || '').trim();
  const met = document.getElementById('rjMetode').value;

  if (!p || qty <= 0 || nom <= 0) { tampilToast('Lengkapi jumlah dan nominal retur!'); return; }
  if (met === 'PIUTANG' && namaPlg === 'Pelanggan Umum') {
    tampilToast('Pilih atau ketik nama pelanggan untuk Potong Piutang!');
    return;
  }

  const waktu = waktuSekarang(), noBukti = 'RJ-' + waktu.replace(/[-: ]/g, '').slice(4), hpp = Math.round(p.beli * qty);
  const namaKasir = (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir 1');
  const ketGabung = alasan ? `${namaPlg} - ${alasan}` : namaPlg;

  p.stok = Number((p.stok + qty).toFixed(2));
  catatKartuStok(p.barcode, p.nama, 'RETUR JUAL', qty, p.stok, `Retur Jual ${noBukti} (${ketGabung}) [${namaKasir}]`);

  const krAkun = met === 'KAS' ? ['1-101', 'Kas Laci Tunai'] : (met === 'BANK' ? ['1-102', 'Bank / QRIS'] : ['1-103', 'Piutang Usaha']);
  antreanCloud.push({
    tabel: 'Produk', barcode: p.barcode, nama_produk: p.nama, satuan: p.satuan,
    harga_beli: p.beli, harga_jual: p.jual, harga_grosir: p.grosir, min_grosir: p.minGrosir,
    stok: p.stok, delta_stok: Number(qty), kategori: p.kategori, tgl_expired: p.exp
  });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Retur Jual: ${p.nama} (${ketGabung}) [${namaKasir}]`, kode_akun: '4-102', nama_akun: 'Retur Penjualan', debit: nom, kredit: 0 });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Retur Jual: ${p.nama} (${ketGabung}) [${namaKasir}]`, kode_akun: krAkun[0], nama_akun: krAkun[1], debit: 0, kredit: nom });
  if (hpp > 0) {
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Pemulihan Stok Retur: ${p.nama} [${namaKasir}]`, kode_akun: '1-104', nama_akun: 'Persediaan Barang', debit: hpp, kredit: 0 });
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Pemulihan Stok Retur: ${p.nama} [${namaKasir}]`, kode_akun: '5-101', nama_akun: 'Harga Pokok Penjualan', debit: 0, kredit: hpp });
  }

  // Otomatis potong saldo piutang pelanggan di lokal & Google Sheets
  if (met === 'PIUTANG') {
    let sisaPotong = nom;
    const namaCari = namaPlg.toLowerCase();

    daftarHutangPiutang.forEach(hp => {
      if (sisaPotong <= 0) return;
      const nmHP = String(hp.nama_pihak || '').toLowerCase();
      if (hp.jenis === 'PIUTANG' && hp.status !== 'LUNAS' && (nmHP === namaCari || namaCari.includes(nmHP) || nmHP.includes(namaCari))) {
        const pot = Math.min(sisaPotong, Number(hp.sisa || 0));
        hp.dibayar = Number(hp.dibayar || 0) + pot;
        hp.sisa = Math.max(0, Number(hp.sisa || 0) - pot);
        hp.status = hp.sisa <= 0 ? 'LUNAS' : 'CICIL';
        sisaPotong -= pot;
      }
    });
    localStorage.setItem('pos_hp', JSON.stringify(daftarHutangPiutang));

    const mbr = daftarMember.find(m => {
      const nmM = String(m.nama || '').toLowerCase();
      return nmM === namaCari || namaCari.includes(nmM);
    });
    if (mbr) {
      mbr.sisaPiutang = Math.max(0, Number(mbr.sisaPiutang || 0) - nom);
      localStorage.setItem('pos_member', JSON.stringify(daftarMember));
    }

    antreanCloud.push({
      tabel: 'Hutang_Piutang',
      waktu: waktu,
      jenis: 'PIUTANG',
      nama_pihak: mbr ? mbr.nama : namaPlg,
      total: 0,
      dibayar: nom,
      sisa: 0,
      jatuh_tempo: '-',
      status: 'PELUNASAN'
    });
  }

  localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
  if (typeof segarkanTombolUpload === 'function') segarkanTombolUpload();
  else updateBadgeAntrean();
  renderProduk();
  tutupModal();
  tampilToast(`✅ Retur Jual ${p.nama} (+${qty}) tersimpan (${namaKasir})!`);
  uploadAntreanCloud(false);
}

function bukaModalReturBeli() {
  const opsiSupplier = (typeof daftarSupplier !== 'undefined' && Array.isArray(daftarSupplier))
    ? daftarSupplier.map(s => `<option value="${escHtml(s.nama)}">${escHtml(s.alamat || '-')}</option>`).join('')
    : '';

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f43f5e; border-radius:16px; width:95%; max-width:480px; padding:18px; display:flex; flex-direction:column; gap:10px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h2 style="font-size:16px; font-weight:800; color:#fb7185;">🚚 Retur Pembelian (Ke Supplier)</h2>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>

      <input id="inpCariRB" type="text" placeholder="🔍 Ketik nama barang atau scan barcode..."
        oninput="filterDropdownReturBeli()"
        style="width:100%; background:#020617; border:1px solid #f43f5e; border-radius:10px; padding:8px 12px; font-size:13px; color:white; outline:none;" />

      <select id="rbProduk" onchange="hitungNominalReturBeli()" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:13px; color:white;">
        ${daftarProduk.map((p, i) => `<option value="${i}">${escHtml(p.nama)} (Stok: ${p.stok} | Beli: ${fmtRp(p.beli)})</option>`).join('')}
      </select>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div><label style="font-size:11px; color:#94a3b8;">Qty Retur (-Stok):</label><input id="rbQty" type="number" step="0.01" value="1" oninput="hitungNominalReturBeli()" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:14px; font-weight:bold; color:white; margin-top:4px;" /></div>
        <div><label style="font-size:11px; color:#94a3b8;">Nilai Refund Beli (Rp):</label><input id="rbNominal" type="number" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:14px; font-weight:bold; color:#fb7185; margin-top:4px;" /></div>
      </div>
      <div>
        <input id="rbSupplier" list="listSupplierReturBeli" placeholder="Pilih / Ketik Nama Supplier" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white;" />
        <datalist id="listSupplierReturBeli">${opsiSupplier}</datalist>
      </div>
      <input id="rbAlasan" placeholder="Keterangan Retur (Opsional, misal: Barang rusak saat kirim)" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:12.5px; color:white;" />
      <select id="rbMetode" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:13px; color:white;">
        <option value="KAS">Terima Uang Tunai Masuk ke Laci (1-101)</option>
        <option value="BANK">Terima Transfer Masuk ke Bank (1-102)</option>
        <option value="HUTANG">Potong Tagihan Hutang ke Supplier (2-101)</option>
      </select>
      <button onclick="simpanReturBeli()" style="background:#e11d48; color:white; border:none; border-radius:10px; padding:11px; font-weight:800; font-size:13px; cursor:pointer; margin-top:4px;">✅ Simpan Retur Beli & Kurangi Stok</button>
    </div>
  `);
  hitungNominalReturBeli();
}

function filterDropdownReturBeli() {
  const q = (document.getElementById('inpCariRB')?.value || '').toLowerCase().trim();
  const sel = document.getElementById('rbProduk');
  if (!sel) return;

  const hasil = daftarProduk
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => !q || p.nama.toLowerCase().includes(q) || String(p.barcode).toLowerCase().includes(q));

  sel.innerHTML = hasil.length === 0
    ? '<option value="-1">Produk tidak ditemukan...</option>'
    : hasil.map(({ p, i }) => `<option value="${i}">${escHtml(p.nama)} (Stok: ${p.stok} | Beli: ${fmtRp(p.beli)})</option>`).join('');

  hitungNominalReturBeli();
}

function hitungNominalReturBeli() {
  const p = daftarProduk[Number(document.getElementById('rbProduk').value)];
  const q = Number(document.getElementById('rbQty').value || 0);
  if (p) document.getElementById('rbNominal').value = Math.round(p.beli * q);
}

function simpanReturBeli() {
  const p = daftarProduk[Number(document.getElementById('rbProduk').value)];
  const qty = Number(document.getElementById('rbQty').value || 0);
  const nom = Number(document.getElementById('rbNominal').value || 0);
  const sup = (document.getElementById('rbSupplier')?.value || '').trim() || 'Supplier Umum';
  const alasan = (document.getElementById('rbAlasan')?.value || '').trim();
  const met = document.getElementById('rbMetode').value;

  if (!p || qty <= 0 || nom <= 0) { tampilToast('Lengkapi jumlah dan nominal retur beli!'); return; }
  if (met === 'HUTANG' && sup === 'Supplier Umum') {
    tampilToast('Pilih atau ketik nama supplier untuk Potong Hutang!');
    return;
  }

  const waktu = waktuSekarang(), noBukti = 'RB-' + waktu.replace(/[-: ]/g, '').slice(4);
  const namaKasir = (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir 1');
  const ketGabung = alasan ? `${sup} - ${alasan}` : sup;

  p.stok = Math.max(0, Number((p.stok - qty).toFixed(2)));
  catatKartuStok(p.barcode, p.nama, 'RETUR BELI', -qty, p.stok, `Retur Beli ${noBukti} (${ketGabung}) [${namaKasir}]`);

  const dbAkun = met === 'KAS' ? ['1-101', 'Kas Laci Tunai'] : (met === 'BANK' ? ['1-102', 'Bank / QRIS'] : ['2-101', 'Hutang Usaha']);
  antreanCloud.push({
    tabel: 'Produk', barcode: p.barcode, nama_produk: p.nama, satuan: p.satuan,
    harga_beli: p.beli, harga_jual: p.jual, harga_grosir: p.grosir, min_grosir: p.minGrosir,
    stok: p.stok, delta_stok: -Number(qty), kategori: p.kategori, tgl_expired: p.exp
  });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Retur Beli: ${p.nama} (${ketGabung}) [${namaKasir}]`, kode_akun: dbAkun[0], nama_akun: dbAkun[1], debit: nom, kredit: 0 });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Retur Beli: ${p.nama} (${ketGabung}) [${namaKasir}]`, kode_akun: '1-104', nama_akun: 'Persediaan Barang', debit: 0, kredit: nom });

  // Otomatis potong saldo hutang supplier di lokal & Google Sheets
  if (met === 'HUTANG') {
    let sisaPotongH = nom;
    const supCari = sup.toLowerCase();

    daftarHutangPiutang.forEach(hp => {
      if (sisaPotongH <= 0) return;
      const nmHP = String(hp.nama_pihak || '').toLowerCase();
      if (hp.jenis === 'HUTANG' && hp.status !== 'LUNAS' && (nmHP === supCari || supCari.includes(nmHP) || nmHP.includes(supCari))) {
        const pot = Math.min(sisaPotongH, Number(hp.sisa || 0));
        hp.dibayar = Number(hp.dibayar || 0) + pot;
        hp.sisa = Math.max(0, Number(hp.sisa || 0) - pot);
        hp.status = hp.sisa <= 0 ? 'LUNAS' : 'CICIL';
        sisaPotongH -= pot;
      }
    });
    localStorage.setItem('pos_hp', JSON.stringify(daftarHutangPiutang));

    antreanCloud.push({
      tabel: 'Hutang_Piutang',
      waktu: waktu,
      jenis: 'HUTANG',
      nama_pihak: sup,
      total: 0,
      dibayar: nom,
      sisa: 0,
      jatuh_tempo: '-',
      status: 'PELUNASAN'
    });
  }

  localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
  if (typeof segarkanTombolUpload === 'function') segarkanTombolUpload();
  else updateBadgeAntrean();
  renderProduk();
  tutupModal();
  tampilToast(`✅ Retur Beli ${p.nama} (-${qty}) tersimpan (${namaKasir})!`);
  uploadAntreanCloud(false);
}

function bukaModalKartuStok() {
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #38bdf8; border-radius:18px; width:95%; max-width:820px; max-height:88vh; display:flex; flex-direction:column; padding:18px; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px;">
        <div>
          <h2 style="font-size:18px; font-weight:800; color:#7dd3fc;">📜 Kartu Stok & Riwayat Mutasi Barang</h2>
          <p style="font-size:11px; color:#94a3b8;">Lacak arus barang masuk, terjual, opname, dan retur per produk.</p>
        </div>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; cursor:pointer;">✕ Tutup</button>
      </div>

      <div style="display:grid; grid-template-columns:1fr 180px; gap:8px;">
        <input id="cariKS" type="text" placeholder="🔍 Filter nama produk atau keterangan..." oninput="renderTabelKartuStok()"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white; outline:none;" />
        <select id="filterJenisKS" onchange="renderTabelKartuStok()"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:13px; color:white; outline:none;">
          <option value="SEMUA">Semua Mutasi</option>
          <option value="MASUK">Stok Masuk (+)</option>
          <option value="KELUAR">Terjual (-)</option>
          <option value="OPNAME">Stok Opname</option>
          <option value="RETUR">Retur Jual / Beli</option>
        </select>
      </div>

      <div id="listKartuStok" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:6px;"></div>
    </div>
  `);
  renderTabelKartuStok();
}

function renderTabelKartuStok() {
  const box = document.getElementById('listKartuStok');
  if (!box) return;
  const q = (document.getElementById('cariKS')?.value || '').toLowerCase().trim();
  const jns = document.getElementById('filterJenisKS')?.value || 'SEMUA';

  const data = (typeof logKartuStok !== 'undefined' ? logKartuStok : [])
    .slice()
    .reverse()
    .filter(item => {
      const cocokTeks = !q || item.nama.toLowerCase().includes(q) || item.ket.toLowerCase().includes(q) || item.barcode.includes(q);
      const cocokJenis = jns === 'SEMUA' || item.jenis.includes(jns);
      return cocokTeks && cocokJenis;
    })
    .slice(0, 100);

  if (data.length === 0) {
    box.innerHTML = '<div style="text-align:center; color:#64748b; padding:28px; font-size:13px;">Belum ada riwayat mutasi kartu stok tercatat.</div>';
    return;
  }

  box.innerHTML = data.map(it => {
    const isPlus = it.qty > 0;
    const warnaQty = isPlus ? '#34d399' : '#f87171';
    const tanda = isPlus ? '+' : '';
    return `
      <div style="background:#0f172a; border:1px solid #334155; border-radius:10px; padding:9px 12px; display:grid; grid-template-columns:1fr 90px 85px; gap:8px; align-items:center; font-size:12px;">
        <div style="min-width:0;">
          <div style="font-weight:800; color:#ffffff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(it.nama)}</div>
          <div style="font-size:11px; color:#94a3b8;">${it.waktu} • <span style="color:#38bdf8; font-weight:700;">${escHtml(it.jenis)}</span> • ${escHtml(it.ket)}</div>
        </div>
        <div style="text-align:right; font-weight:900; font-size:14px; color:${warnaQty};">${tanda}${it.qty}</div>
        <div style="text-align:right; font-size:11px; color:#cbd5e1; background:#1e293b; padding:4px 8px; border-radius:6px;">Sisa: <b>${it.sisa}</b></div>
      </div>
    `;
  }).join('');
}
// === FITUR KIRIM STRUK & TAGIHAN TEMPO VIA WHATSAPP ===
function formatNomorWA(rawNo) {
  let no = String(rawNo || '').replace(/[^0-9]/g, '');
  if (!no) return '';
  if (no.startsWith('0')) no = '62' + no.slice(1);
  if (!no.startsWith('62')) no = '62' + no;
  return no;
}

function susunTeksStrukWA(r) {
  const rp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
  const daftarItem = (r.items && r.items.length > 0)
    ? r.items.map(it => `• ${it.nama} (${it.qty}x ${rp(it.hargaSatuan)}) = *${rp(it.subtotal)}*`).join('\n')
    : `• ${r.rincianTeks || '-'}`;

  const adaPotonganPoin = Number(r.potonganPoin || 0) > 0;
  const subKotor = r.subtotalKotor || (Number(r.total || 0) + Number(r.potonganPoin || 0));
  const barisSubtotalPoin = adaPotonganPoin
    ? `Subtotal : ${rp(subKotor)}\nTukar Poin (${r.poinDipakai || 0}) : -${rp(r.potonganPoin)}\n`
    : '';

  const isTempo = String(r.metode || '').toUpperCase().includes('TEMPO');
  const isMember = r.member && r.member !== 'Umum';
  let infoPoinWA = '';
  if (isMember && !isTempo && (r.poin > 0 || r.totalPoin > 0 || r.poinDipakai > 0)) {
    if (r.poin > 0) infoPoinWA += `Poin Didapat    : +${r.poin} Poin\n`;
    if (r.totalPoin !== undefined) infoPoinWA += `Sisa Saldo Poin : ${r.totalPoin} Poin\n`;
  }

  return (
    `*${namaToko.toUpperCase()}*\n` +
    `--------------------------------\n` +
    `No Nota  : ${r.idTrx}\n` +
    `Tanggal  : ${r.waktu}\n` +
    `Kasir    : ${r.kasir || (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir')}\n` +
    `Pelanggan: ${r.member}\n` +
    `Metode   : ${r.metode}\n` +
    `--------------------------------\n` +
    `${daftarItem}\n` +
    `--------------------------------\n` +
    `${barisSubtotalPoin}` +
    `*TOTAL   : ${rp(r.total)}*\n` +
    `Bayar    : ${rp(r.bayar || r.total)}\n` +
    `Kembali  : ${rp(r.kembalian || 0)}\n` +
    `${infoPoinWA}` +
    `--------------------------------\n` +
    `Terima kasih telah berbelanja! 🙏`
  );
}

function kirimNotaKeWA(idxTampil) {
  const r = (window.__riwayatTampil || [])[idxTampil];
  if (!r) return;

  const mbr = daftarMember.find(m => m.nama.toLowerCase() === String(r.member || '').toLowerCase());
  const noDefault = (mbr && mbr.noWA && mbr.noWA !== '-') ? mbr.noWA : '';
  bukaDialogKirimWA(noDefault, susunTeksStrukWA(r), 'Kirim Struk Digital ke WhatsApp');
}

function kirimTagihanHPKeWA(idxHP) {
  const hp = daftarHutangPiutang[idxHP];
  if (!hp) return;

  const mbr = daftarMember.find(m => m.nama.toLowerCase() === String(hp.nama_pihak || '').toLowerCase());
  const noDefault = (mbr && mbr.noWA && mbr.noWA !== '-') ? mbr.noWA : '';
  const rp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
  const tglHariIni = waktuSekarang().slice(0, 10).split('-').reverse().join('/');

  const pesan =
    `*PENGINGAT TAGIHAN ${hp.jenis}*\n` +
    `*${namaToko.toUpperCase()}*\n` +
    `--------------------------------\n` +
    `Halo Kak *${hp.nama_pihak}*,\n` +
    `Berikut kami informasikan rincian tagihan ${hp.jenis.toLowerCase()} Anda per tanggal ${tglHariIni}:\n\n` +
    `• Total Nota : ${rp(hp.total)}\n` +
    `• Sudah Bayar : ${rp(hp.dibayar || 0)}\n` +
    `• *Sisa Tagihan : ${rp(hp.sisa)}*\n` +
    `• Jatuh Tempo : ${hp.jatuh_tempo || '-'}\n` +
    `--------------------------------\n` +
    `Mohon konfirmasinya apabila sudah melakukan pembayaran/transfer.\n` +
    `Terima kasih atas kerja samanya! 🙏`;

  bukaDialogKirimWA(noDefault, pesan, 'Kirim Pengingat Tagihan ke WhatsApp');
}
function bukaDialogKirimWA(noDefault, pesanTeks, judulDialog) {
  window.__pesanWAAktif = pesanTeks;
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #22c55e; border-radius:16px; width:92%; max-width:420px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:15px; font-weight:800; color:#4ade80;">📲 ${escHtml(judulDialog)}</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <div>
        <label style="font-size:12px; color:#cbd5e1;">Nomor WhatsApp Tujuan (misal: 08123456789):</label>
        <input id="inpTujuanWA" type="tel" value="${escHtml(noDefault)}" placeholder="08xxxxxxxxxx"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px 12px; font-size:15px; font-weight:bold; color:#ffffff; margin-top:4px; outline:none;" />
      </div>
      <div style="background:#0f172a; border:1px solid #334155; border-radius:10px; padding:10px; max-height:160px; overflow-y:auto;">
        <pre style="font-family:sans-serif; font-size:11px; color:#cbd5e1; white-space:pre-wrap; margin:0;">${escHtml(pesanTeks)}</pre>
      </div>
      <button onclick="eksekusiBukaWA()" style="background:#16a34a; color:white; border:none; border-radius:10px; padding:12px; font-weight:800; font-size:14px; cursor:pointer;">
        🚀 BUKA WHATSAPP & KIRIM
      </button>
    </div>
  `);
}
function eksekusiBukaWA() {
  const raw = document.getElementById('inpTujuanWA')?.value || '';
  const noWA = formatNomorWA(raw);
  if (noWA.length < 10) {
    tampilToast('Masukkan nomor WhatsApp yang valid!');
    return;
  }

  const teks = encodeURIComponent(window.__pesanWAAktif || '');
  const isApk = Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

  tutupModal();

  if (isApk) {
    const domainApi = ['api', 'whatsapp', 'com'].join('.');
    window.open('https://' + domainApi + '/send?phone=' + noWA + '&text=' + teks, '_system');
  } else {
    // Membuka langsung aplikasi WhatsApp Desktop di MacBook tanpa menambah tab browser baru
    window.location.href = 'whatsapp://send?phone=' + noWA + '&text=' + teks;
  }
}


// === MODAL SUKSES TRANSAKSI & TOMBOL CEPAT KIRIM STRUK WA ===
function tampilkanModalTransaksiSukses(struk) {
  if (!struk) return;
  window.__strukBaruSelesai = struk;
  const rp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #10b981; border-radius:18px; width:92%; max-width:400px; padding:20px; display:flex; flex-direction:column; gap:14px; color:#f8fafc; text-align:center;">
      <div style="font-size:38px; line-height:1;">✅</div>
      <div>
        <h3 style="font-size:18px; font-weight:800; color:#34d399;">Transaksi Berhasil!</h3>
        <div style="font-size:12px; color:#94a3b8; margin-top:2px;">${escHtml(struk.idTrx)} • ${escHtml(struk.member)}</div>
      </div>

      <div style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:12px; font-size:13px; display:flex; flex-direction:column; gap:6px;">
        <div style="display:flex; justify-content:space-between;"><span style="color:#94a3b8;">Total Belanja:</span><b>${rp(struk.total)}</b></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:#94a3b8;">Metode (${escHtml(struk.metode)}):</span><b>${rp(struk.bayar)}</b></div>
        <div style="display:flex; justify-content:space-between; border-top:1px solid #1e293b; padding-top:6px; font-size:15px;">
          <span style="color:#cbd5e1;">Kembalian:</span><b style="color:#fbbf24;">${rp(struk.kembalian)}</b>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <button onclick="kirimStrukLangsungKeWA()" style="background:#16a34a; color:white; border:none; border-radius:10px; padding:11px; font-weight:800; font-size:13px; cursor:pointer;">
          📲 Kirim Struk WA
        </button>
        <button onclick="cetakStrukThermal(window.__strukBaruSelesai)" style="background:#7c3aed; color:white; border:none; border-radius:10px; padding:11px; font-weight:800; font-size:13px; cursor:pointer;">
          🖨️ Cetak Ulang
        </button>
      </div>

      <button onclick="tutupModal()" style="background:#334155; color:#f8fafc; border:none; border-radius:10px; padding:10px; font-weight:bold; font-size:13px; cursor:pointer;">
        ➕ Transaksi Baru (Tutup)
      </button>
    </div>
  `);
}

function kirimStrukLangsungKeWA() {
  const r = window.__strukBaruSelesai;
  if (!r) return;

  const mbr = daftarMember.find(m => m.nama.toLowerCase() === String(r.member || '').toLowerCase());
  const noDefault = (mbr && mbr.noWA && mbr.noWA !== '-') ? mbr.noWA : '';
  bukaDialogKirimWA(noDefault, susunTeksStrukWA(r), 'Kirim Struk Digital ke WhatsApp');
}

// === KONTROL KEAMANAN & PEMUTUS AKSES SALES LAPANGAN ===
async function tarikAksesSalesCloud(notif = false) {
  if (!cloudURL || !navigator.onLine) return;
  try {
    const txt = await httpGetText(`${cloudURL}?tabel=Akses_Sales`);
    const baris = txt.trim().split(/\r?\n/).filter(l => l.split(';').length >= 3);
    if (baris.length > 0) {
      const hasil = baris.map(b => {
        const c = b.split(';');
        return {
          nama: (c[0] || '').trim(),
          pin: (c[1] || '').trim(),
          status: (c[2] || 'AKTIF').trim().toUpperCase()
        };
      }).filter(x => x.nama && x.nama.toUpperCase() !== 'OWNER');
      localStorage.setItem('pos_akses_sales', JSON.stringify(hasil));
      if (notif) tampilToast(`✅ Berhasil memuat ${hasil.length} akun sales dari Cloud!`);
    }
  } catch (e) {
    if (notif) tampilToast('⚠️ Gagal menarik data akses sales.');
  }
}

async function bukaModalAksesSales(sudahTarik = false) {
  const listAkses = JSON.parse(localStorage.getItem('pos_akses_sales') || '[]');
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:95%; max-width:480px; max-height:82dvh; overflow-y:auto; padding:16px; display:flex; flex-direction:column; gap:11px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:15px; font-weight:800; color:#fcd34d;">🔐 Kontrol Akses & Lokasi Sales</h3>
        <div style="display:flex; gap:6px;">
          <button type="button" onclick="tarikAksesSalesCloud(true).then(() => bukaModalAksesSales(true))" style="background:#0284c7; color:white; border:none; border-radius:6px; padding:4px 9px; font-weight:bold; font-size:11px; cursor:pointer;">🔄 Sync</button>
          <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
        </div>
      </div>

      <!-- Tombol Pantau GPS Realtime & Riwayat Kunjungan Sales -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <button type="button" onclick="bukaModalPantauSales()" style="background:#0284c7; color:white; border:none; border-radius:10px; padding:10px 8px; font-weight:800; font-size:11.5px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:5px;">
          <span>📡</span> <span>Pantau GPS Realtime</span>
        </button>
        <button type="button" onclick="bukaModalKunjunganSales()" style="background:#0d9488; color:white; border:none; border-radius:10px; padding:10px 8px; font-weight:800; font-size:11.5px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:5px;">
          <span>📋</span> <span>Riwayat Kunjungan</span>
        </button>
      </div>

      <div style="font-size:11px; color:#94a3b8; border-top:1px solid #334155; padding-top:8px;">
        Ubah PIN atau pilih <b>NONAKTIF</b> untuk langsung memutus akses HP sales/pegawai yang keluar atau hilang:
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <input id="inpNamaSalesKelola" placeholder="Nama Sales (misal: Sales 1)" style="background:#0f172a; border:1px solid #475569; border-radius:8px; padding:8px; font-size:12px; color:white;" />
        <input id="inpPinSalesKelola" placeholder="PIN (misal: 4589)" style="background:#0f172a; border:1px solid #475569; border-radius:8px; padding:8px; font-size:12px; color:#fbbf24; font-weight:bold;" />
      </div>
      <div style="display:flex; gap:8px;">
        <select id="selStatusSalesKelola" style="flex:1; background:#0f172a; border:1px solid #475569; border-radius:8px; padding:8px; font-size:12px; color:white;">
          <option value="AKTIF">✅ AKTIF (Izinkan Akses)</option>
          <option value="NONAKTIF">🚫 NONAKTIF (Putus Akses HP)</option>
        </select>
        <button onclick="simpanAksesSalesCloud()" style="background:#059669; color:white; border:none; border-radius:8px; padding:8px 14px; font-weight:800; font-size:12px; cursor:pointer;">Simpan</button>
      </div>
      <div style="max-height:170px; overflow-y:auto; display:flex; flex-direction:column; gap:6px; border-top:1px solid #334155; padding-top:8px;">
        ${listAkses.length === 0 ? '<div style="font-size:11px; color:#64748b; text-align:center;">Belum ada daftar PIN sales tersimpan lokal.</div>' :
          listAkses.map(s => `
            <div onclick="document.getElementById('inpNamaSalesKelola').value='${escHtml(s.nama)}'; document.getElementById('inpPinSalesKelola').value='${escHtml(s.pin)}'; document.getElementById('selStatusSalesKelola').value='${escHtml(s.status)}';"
              style="background:#0f172a; border:1px solid ${s.status === 'AKTIF' ? '#059669' : '#dc2626'}; border-radius:8px; padding:8px 10px; display:flex; justify-content:space-between; align-items:center; font-size:12px; cursor:pointer;">
              <span><b>${escHtml(s.nama)}</b> • PIN: <b style="color:#fbbf24;">${escHtml(s.pin)}</b></span>
              <span style="font-weight:800; color:${s.status === 'AKTIF' ? '#34d399' : '#f87171'};">${escHtml(s.status)}</span>
            </div>
          `).join('')}
      </div>
    </div>
  `);

  // Otomatis sinkron dari cloud di latar belakang saat modal pertama kali dibuka
  if (!sudahTarik && cloudURL && navigator.onLine && antreanCloud.length === 0) {
    await tarikAksesSalesCloud(false);
    if (document.getElementById('inpNamaSalesKelola')) {
      bukaModalAksesSales(true);
    }
  }
}

function simpanAksesSalesCloud() {
  const nama = document.getElementById('inpNamaSalesKelola').value.trim();
  const pin = document.getElementById('inpPinSalesKelola').value.trim();
  const status = document.getElementById('selStatusSalesKelola').value;
  if (!nama || !pin) { tampilToast('Isi Nama Sales dan PIN!'); return; }

  let list = JSON.parse(localStorage.getItem('pos_akses_sales') || '[]');
  const idx = list.findIndex(x => x.nama.toLowerCase() === nama.toLowerCase());
  if (idx >= 0) list[idx] = { nama, pin, status };
  else list.push({ nama, pin, status });
  localStorage.setItem('pos_akses_sales', JSON.stringify(list));

  antreanCloud.push({ tabel: 'Akses_Sales', nama_sales: nama, pin_aktif: pin, status });
  if (typeof segarkanTombolUpload === 'function') segarkanTombolUpload();
  uploadAntreanCloud(false);
  tampilToast(`✅ Akses ${nama} (${status}) diperbarui!`);
  bukaModalAksesSales(true);
}

// === PANTAU POSISI REALTIME SALES LAPANGAN DI APLIKASI PUSAT ===
async function bukaModalPantauSales() {
  if (!cloudURL) { tampilToast('URL Cloud belum diatur!'); return; }
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #0284c7; border-radius:18px; width:95%; max-width:500px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:16px; font-weight:800; color:#38bdf8;">📡 Pantau Lokasi Sales Realtime</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <div id="boxListTrackingSales" style="max-height:60vh; overflow-y:auto; display:flex; flex-direction:column; gap:8px;">
        <div style="text-align:center; color:#94a3b8; font-size:12px; padding:20px 0;">⏳ Mengambil posisi terbaru tim sales...</div>
      </div>
      <button onclick="bukaModalPantauSales()" style="background:#0284c7; color:white; border:none; border-radius:10px; padding:10px; font-weight:800; font-size:12px; cursor:pointer;">🔄 Segarkan Posisi</button>
    </div>
  `);

  try {
    const txt = await httpGetText(`${cloudURL}?tabel=Tracking_Sales`);
    const baris = txt.trim().split(/\r?\n/).filter(l => l.split(';').length >= 3);
    const box = document.getElementById('boxListTrackingSales');
    if (!box) return;


    if (baris.length === 0) {
      box.innerHTML = '<div style="text-align:center; color:#94a3b8; font-size:12px; padding:20px 0;">Belum ada data lokasi sales aktif.</div>';
      return;
    }

    const hostMaps = 'maps.' + 'google.com';
    box.innerHTML = baris.map(b => {
      const c = b.split(';');
      const nama = (c[0] || '-').trim();
      const waktu = (c[1] || '-').trim();
      const gps = (c[2] || '-').trim();
      const validGps = gps.includes(',');
      const linkPeta = validGps ? `https://${hostMaps}/?q=${encodeURIComponent(gps)}` : '#';
      return `
        <div style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <div style="font-weight:800; font-size:14px; color:#fbbf24;">🚚 ${escHtml(nama)}</div>
            <div style="font-size:11px; color:#94a3b8; margin-top:2px;">Update Terakhir: <b style="color:#e2e8f0;">${escHtml(waktu)}</b></div>
            <div style="font-size:11px; color:#34d399; margin-top:1px;">Koordinat: ${escHtml(gps)}</div>
          </div>
          ${validGps
            ? `<a href="${linkPeta}" target="_blank" style="background:#059669; color:white; padding:8px 12px; border-radius:10px; font-weight:800; font-size:12px; text-decoration:none; flex-shrink:0;">📍 Buka Peta</a>`
            : `<span style="font-size:11px; color:#64748b;">GPS Off</span>`
          }
        </div>
      `;
    }).join('');
  } catch (e) {
    const box = document.getElementById('boxListTrackingSales');
    if (box) box.innerHTML = '<div style="text-align:center; color:#fb7185; font-size:12px; padding:20px 0;">⚠️ Gagal memuat data lokasi dari server.</div>';
  }
}
// === TERIMA SETORAN TITIP BAYAR PIUTANG DARI SALES DI APLIKASI UTAMA ===
async function bukaModalSetoranSales() {
  if (!cloudURL) { tampilToast('URL Cloud belum diatur!'); return; }
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #10b981; border-radius:18px; width:95%; max-width:560px; max-height:82dvh; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px; flex-shrink:0;">
        <h3 style="font-size:16px; font-weight:800; color:#34d399;">💵 Setoran Titip Bayar Sales</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <div id="boxListSetoranSales" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px;">
        <div style="text-align:center; color:#94a3b8; font-size:12px; padding:20px 0;">⏳ Memuat daftar titip bayar sales...</div>
      </div>
      <button onclick="bukaModalSetoranSales()" style="background:#0284c7; color:white; border:none; border-radius:10px; padding:10px; font-weight:800; font-size:12px; cursor:pointer; flex-shrink:0;">🔄 Muat Ulang Daftar</button>
    </div>
  `);

  try {
    const txt = await httpGetText(`${cloudURL}?tabel=Titip_Bayar_Sales`);
    const baris = txt.trim().split(/\r?\n/).filter(l => l.split(';').length >= 8);
    const box = document.getElementById('boxListSetoranSales');
    if (!box) return;

    const list = baris.map(b => {
      const c = b.split(';');
      return {
        id: (c[0] || '').trim(),
        waktu: (c[1] || '').trim(),
        sales: (c[2] || '').trim(),
        pelanggan: (c[3] || '').trim(),
        nominal: Number(c[4] || 0),
        metode: (c[5] || 'TUNAI').trim(),
        catatan: (c[6] || '-').trim(),
        status: (c[7] || '').trim()
      };
    }).filter(x => x.status.startsWith('BELUM')).reverse();

    if (list.length === 0) {
      box.innerHTML = '<div style="text-align:center; color:#34d399; font-size:12px; padding:24px 0;">✅ Semua titipan pembayaran dari sales sudah disetor ke kasir.</div>';
      return;
    }

    const totalBelumSetor = list.reduce((a, b) => a + b.nominal, 0);
    box.innerHTML = `
      <div style="background:#0f172a; border:1px solid #f59e0b; border-radius:10px; padding:10px; display:flex; justify-content:space-between; align-items:center; font-size:12px;">
        <span style="color:#cbd5e1;">Total Belum Disetor (${list.length} bukti):</span>
        <b style="color:#fbbf24; font-size:14px;">${fmtRp(totalBelumSetor)}</b>
      </div>
    ` + list.map(x => `
      <div style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div style="min-w-0; flex:1;">
          <div style="font-size:11px; color:#38bdf8;">${escHtml(x.id)} • ${escHtml(x.waktu)}</div>
          <div style="font-weight:800; font-size:13.5px; color:#ffffff;">🏪 ${escHtml(x.pelanggan)}</div>
          <div style="font-size:11.5px; color:#cbd5e1;">Sales: <b>${escHtml(x.sales)}</b> • Via: <b style="color:#fbbf24;">${escHtml(x.metode)}</b></div>
          <div style="font-size:13px; font-weight:800; color:#34d399; margin-top:2px;">${fmtRp(x.nominal)}</div>
        </div>
        <button onclick="konfirmasiTerimaSetoranSales('${escHtml(x.id)}', '${escHtml(x.sales)}', '${escHtml(x.pelanggan)}', ${x.nominal}, '${escHtml(x.metode)}')"
          style="background:#059669; color:white; border:none; border-radius:9px; padding:9px 12px; font-weight:800; font-size:11.5px; cursor:pointer; flex-shrink:0;">
          ✅ Terima Setoran
        </button>
      </div>
    `).join('');
  } catch (e) {
    const box = document.getElementById('boxListSetoranSales');
    if (box) box.innerHTML = '<div style="text-align:center; color:#fb7185; font-size:12px; padding:20px 0;">⚠️ Gagal memuat daftar setoran sales.</div>';
  }
}

function konfirmasiTerimaSetoranSales(idBukti, sales, pelanggan, nominal, metode) {
  const waktu = waktuSekarang();
  const isOrderBaru = String(metode || '').toUpperCase().includes('ORDER BARU');
  const isTunai = String(metode || '').toUpperCase().includes('TUNAI');
  const nomBayar = Number(nominal || 0);
  const namaKasir = (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir 1');

  // Hanya potong piutang & tambah jurnal jika berasal dari pelunasan piutang lama (bukan tunai order baru)
  if (!isOrderBaru && nomBayar > 0) {
    let sisaUang = nomBayar;

    // 1. Potong / lunasi nota piutang aktif di memori lokal (FIFO dari nota terlama)
    if (typeof daftarHutangPiutang !== 'undefined' && Array.isArray(daftarHutangPiutang)) {
      daftarHutangPiutang.forEach(hp => {
        if (sisaUang <= 0) return;
        const namaPihak = String(hp.nama_pihak || hp.pihak || '').trim().toLowerCase();
        if (hp.jenis === 'PIUTANG' && hp.status !== 'LUNAS' &&
            namaPihak === String(pelanggan).trim().toLowerCase()) {
          const sisaNota = Number(hp.sisa || 0);
          if (sisaNota > 0) {
            const bayarNota = Math.min(sisaUang, sisaNota);
            hp.dibayar = Number(hp.dibayar || 0) + bayarNota;
            hp.sisa = Math.max(0, sisaNota - bayarNota);
            hp.status = hp.sisa <= 0 ? 'LUNAS' : 'CICIL';
            sisaUang -= bayarNota;
          }
        }
      });
      localStorage.setItem('pos_hp', JSON.stringify(daftarHutangPiutang));
    }

    // 2. Kurangi sisa piutang di memori lokal daftarMember agar langsung sinkron
    if (typeof daftarMember !== 'undefined' && Array.isArray(daftarMember)) {
      const mbrLokal = daftarMember.find(m => String(m.nama || '').trim().toLowerCase() === String(pelanggan).trim().toLowerCase());
      if (mbrLokal) {
        mbrLokal.sisaPiutang = Math.max(0, Number(mbrLokal.sisaPiutang || 0) - nomBayar);
        localStorage.setItem('pos_member', JSON.stringify(daftarMember));
      }
    }

    // 3. Tambahkan ke kas masuk pelunasan piutang hari ini agar Tutup Shift akurat
    if (isTunai) {
      const keyPiutangHr = 'pos_piutang_masuk_' + waktu.slice(0, 10);
      const lama = Number(localStorage.getItem(keyPiutangHr) || 0);
      localStorage.setItem(keyPiutangHr, String(lama + nomBayar));
    }

    // 4. Catat ke Jurnal Umum (Debit Kas/Bank & Kredit Piutang Usaha sesuai header Google Sheets)
    const noBukti = 'STR-' + (idBukti || waktu.replace(/[-: ]/g, '').slice(4));
    const akunKas = isTunai ? ['1-101', 'Kas Laci Tunai'] : ['1-102', 'Bank / QRIS'];
    const ketJurnal = `Setoran Piutang ${pelanggan} via Sales ${sales} (${idBukti}) [${namaKasir}]`;

    antreanCloud.push({
      tabel: 'Jurnal',
      tanggal: waktu,
      no_bukti: noBukti,
      keterangan: ketJurnal,
      kode_akun: akunKas[0],
      nama_akun: akunKas[1],
      debit: nomBayar,
      kredit: 0
    });
    antreanCloud.push({
      tabel: 'Jurnal',
      tanggal: waktu,
      no_bukti: noBukti,
      keterangan: ketJurnal,
      kode_akun: '1-103',
      nama_akun: 'Piutang Usaha',
      debit: 0,
      kredit: nomBayar
    });
  }

  // 5. Tandai bukti setoran sales SUDAH DISETOR di Google Sheets
  antreanCloud.push({
    tabel: 'TerimaSetoranSales',
    id_bukti: idBukti,
    pelanggan: isOrderBaru ? '' : pelanggan,
    nominal: isOrderBaru ? 0 : nomBayar,
    waktu_setor: waktu
  });

  if (typeof segarkanTombolUpload === 'function') segarkanTombolUpload();
  uploadAntreanCloud(false);
  tampilToast(`✅ Setoran ${fmtRp(nomBayar)} dari ${sales} berhasil diterima!`);
  setTimeout(() => bukaModalSetoranSales(), 800);
}

// === LIHAT LAPORAN CHECK-IN KUNJUNGAN SALES (TANPA ORDER) ===
async function bukaModalKunjunganSales() {
  if (!cloudURL) { tampilToast('URL Cloud belum diatur!'); return; }
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #0d9488; border-radius:18px; width:95%; max-width:560px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:16px; font-weight:800; color:#5eead4;">📋 Laporan Check-In Kunjungan Sales</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <div id="boxListKunjunganSales" style="max-height:60vh; overflow-y:auto; display:flex; flex-direction:column; gap:8px;">
        <div style="text-align:center; color:#94a3b8; font-size:12px; padding:20px 0;">⏳ Memuat riwayat check-in kunjungan...</div>
      </div>
      <button onclick="bukaModalKunjunganSales()" style="background:#0d9488; color:white; border:none; border-radius:10px; padding:10px; font-weight:800; font-size:12px; cursor:pointer;">🔄 Segarkan Data Kunjungan</button>
    </div>
  `);

  try {
    const txt = await httpGetText(`${cloudURL}?tabel=Kunjungan_Sales`);
    const baris = txt.trim().split(/\r?\n/).filter(l => l.split(';').length >= 4).reverse();
    const box = document.getElementById('boxListKunjunganSales');
    if (!box) return;


    if (baris.length === 0) {
      box.innerHTML = '<div style="text-align:center; color:#94a3b8; font-size:12px; padding:24px 0;">Belum ada laporan check-in kunjungan dari sales.</div>';
      return;
    }

    const hostMaps = 'maps.' + 'google.com';
    box.innerHTML = baris.slice(0, 50).map(b => {
      const c = b.split(';');
      const waktu = (c[0] || '-').trim();
      const sales = (c[1] || '-').trim();
      const toko = (c[2] || '-').trim();
      const alasan = (c[3] || '-').trim();
      const catatan = (c[4] || '-').trim();
      const gps = (c[5] || '-').trim();
      const validGps = gps.includes(',');
      const linkPeta = validGps ? `https://${hostMaps}/?q=${encodeURIComponent(gps)}` : '#';

      return `
        <div style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div style="min-w-0; flex:1;">
            <div style="font-size:11px; color:#38bdf8;">${escHtml(waktu)} • Sales: <b>${escHtml(sales)}</b></div>
            <div style="font-weight:800; font-size:14px; color:#ffffff; margin-top:2px;">🏪 ${escHtml(toko)}</div>
            <div style="font-size:12px; color:#fbbf24; font-weight:700; margin-top:2px;">Hasil: ${escHtml(alasan)}</div>
            ${catatan && catatan !== '-' ? `<div style="font-size:11px; color:#cbd5e1; margin-top:1px;">Catatan: ${escHtml(catatan)}</div>` : ''}
          </div>
          ${validGps
            ? `<a href="${linkPeta}" target="_blank" style="background:#0284c7; color:white; padding:8px 11px; border-radius:9px; font-weight:800; font-size:11.5px; text-decoration:none; flex-shrink:0;">📍 Peta</a>`
            : `<span style="font-size:10px; color:#64748b;">Tanpa GPS</span>`
          }
        </div>
      `;
    }).join('');
  } catch (e) {
    const box = document.getElementById('boxListKunjunganSales');
    if (box) box.innerHTML = '<div style="text-align:center; color:#fb7185; font-size:12px; padding:20px 0;">⚠️ Gagal memuat laporan kunjungan.</div>';
  }
}
// === LAPORAN LABA RUGI BULANAN & EKSPOR CSV (EXCEL) ===
async function bukaModalLabaRugiBulanan(bulanPilih) {
  const bln = bulanPilih || waktuSekarang().slice(0, 7); // YYYY-MM
  window.__dataLabaRugiBulanan = null;

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #10b981; border-radius:18px; width:95%; max-width:760px; max-height:88dvh; display:flex; flex-direction:column; padding:18px; gap:12px; color:#f8fafc; overflow:hidden;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px; gap:8px; flex-wrap:wrap; flex-shrink:0;">
        <div>
          <h3 style="font-size:17px; font-weight:800; color:#34d399;">📑 Laporan Laba Rugi Bulanan</h3>
          <div style="font-size:11px; color:#94a3b8;">Rekap omzet, HPP modal, dan biaya operasional dari Google Sheets.</div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <input type="month" id="inpBulanLabaRugi" value="${bln}" onchange="bukaModalLabaRugiBulanan(this.value)"
            style="background:#0f172a; border:1px solid #10b981; border-radius:8px; padding:5px 10px; font-size:12px; font-weight:bold; color:#ffffff; outline:none;" />
          <button onclick="tampilkanIsiDashboardOwner()" style="background:#475569; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; font-size:12px; cursor:pointer;">← Kembali</button>
        </div>
      </div>

      <div id="boxIsiLabaRugi" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:12px;">
        <div style="text-align:center; color:#38bdf8; padding:32px; font-size:13px;">⏳ Menghitung laporan laba rugi bulan ${bln}...</div>
      </div>

      <div style="border-top:1px solid #334155; padding-top:10px; display:flex; justify-content:flex-end; gap:8px; flex-shrink:0;">
        <button onclick="eksporCsvLabaRugiBulanan()" style="background:#059669; color:white; border:none; border-radius:10px; padding:10px 16px; font-weight:800; font-size:13px; cursor:pointer;">
          📥 Download Excel / CSV (.csv)
        </button>
      </div>
    </div>
  `);

  try {
    let data = null;
    if (cloudURL && navigator.onLine) {
      const txt = await httpGetText(`${cloudURL}?tabel=Laporan_Bulanan&bulan=${encodeURIComponent(bln)}`);
      data = JSON.parse(txt);
    } else {
      // Cadangan perhitungan offline dari data lokal perangkat
      const trxBln = riwayatTransaksi.filter(r => String(r.waktu || '').startsWith(bln));
      const expBln = JSON.parse(localStorage.getItem('pos_log_exp') || '[]').filter(x => String(x.waktu || '').startsWith(bln));
      let totOmzet = 0, totHpp = 0, omzetTunai = 0, omzetQris = 0, omzetTempo = 0;
      const harian = {};

      trxBln.forEach(r => {
        const tgl = String(r.waktu || '').slice(0, 10);
        const omz = Number(r.total || 0);
        const hpp = (r.items || []).reduce((a, b) => a + (Number(b.hargaModal || 0) * Number(b.qty || 0)), 0);
        totOmzet += omz;
        totHpp += Math.round(hpp);
        if (String(r.metode).includes('TEMPO')) omzetTempo += omz;
        else if (String(r.metode).includes('QRIS')) omzetQris += omz;
        else omzetTunai += omz;

        if (!harian[tgl]) harian[tgl] = { nota: 0, omzet: 0, hpp: 0, biaya: 0 };
        harian[tgl].nota += 1;
        harian[tgl].omzet += omz;
        harian[tgl].hpp += Math.round(hpp);
      });

      const totBiaya = expBln.reduce((a, b) => {
        const tgl = String(b.waktu || '').slice(0, 10);
        const nom = Number(b.nominal || 0);
        if (!harian[tgl]) harian[tgl] = { nota: 0, omzet: 0, hpp: 0, biaya: 0 };
        harian[tgl].biaya += nom;
        return a + nom;
      }, 0);

      data = {
        bulan: bln, jmlNota: trxBln.length, totOmzet, omzetTunai, omzetQris, omzetTempo,
        totHpp, totLabaKotor: totOmzet - totHpp, totBiaya,
        labaBersih: (totOmzet - totHpp) - totBiaya, harian
      };
    }

    window.__dataLabaRugiBulanan = data;
    renderHasilLabaRugiBulanan(data);
  } catch (e) {
    const box = document.getElementById('boxIsiLabaRugi');
    if (box) box.innerHTML = '<div style="text-align:center; color:#fb7185; padding:24px; font-size:13px;">⚠️ Gagal memuat laporan bulanan. Pastikan Kode.gs sudah diperbarui & di-deploy.</div>';
  }
}

function renderHasilLabaRugiBulanan(d) {
  const box = document.getElementById('boxIsiLabaRugi');
  if (!box || !d) return;

  const daftarTgl = Object.keys(d.harian || {}).sort();
  const rowStyle = 'display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #1e293b; font-size:13px;';

  box.innerHTML = `
    <div style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:14px;">
      <div style="font-size:12px; font-weight:800; color:#fbbf24; margin-bottom:8px;">RINGKASAN LABA RUGI • PERIODE ${escHtml(d.bulan)}</div>
      <div style="${rowStyle}"><span>Total Penjualan Kotor (${d.jmlNota} Nota)</span><b style="color:#34d399;">${fmtRp(d.totOmzet)}</b></div>
      <div style="font-size:11px; color:#94a3b8; padding:4px 0 8px 12px; border-bottom:1px solid #1e293b;">
        • Tunai: ${fmtRp(d.omzetTunai)} &nbsp;|&nbsp; QRIS: ${fmtRp(d.omzetQris)} &nbsp;|&nbsp; Tempo: ${fmtRp(d.omzetTempo)}
      </div>
      <div style="${rowStyle}"><span>Harga Pokok Penjualan (Modal / HPP)</span><b style="color:#fb7185;">-${fmtRp(d.totHpp)}</b></div>
      <div style="${rowStyle} background:#1e293b; padding:8px; border-radius:8px; margin:4px 0;">
        <span style="font-weight:800;">LABA KOTOR</span><b style="color:#38bdf8;">${fmtRp(d.totLabaKotor)}</b>
      </div>
      <div style="${rowStyle}"><span>Total Biaya & Pengeluaran Operasional</span><b style="color:#fb7185;">-${fmtRp(d.totBiaya)}</b></div>
      <div style="display:flex; justify-content:space-between; padding:10px; border-radius:10px; margin-top:6px; background:${d.labaBersih >= 0 ? 'rgba(16,185,129,0.18)' : 'rgba(244,63,94,0.18)'}; border:1px solid ${d.labaBersih >= 0 ? '#10b981' : '#f43f5e'}; font-size:15px;">
        <span style="font-weight:800;">LABA BERSIH BULANAN</span>
        <b style="color:${d.labaBersih >= 0 ? '#34d399' : '#fb7185'};">${fmtRp(d.labaBersih)}</b>
      </div>
    </div>

    <div style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:12px;">
      <div style="font-size:12px; font-weight:800; color:#a5b4fc; margin-bottom:8px;">RINCIAN HARIAN (${daftarTgl.length} Hari Aktif)</div>
      ${daftarTgl.length === 0
        ? '<div style="text-align:center; color:#64748b; font-size:12px; padding:16px;">Belum ada transaksi pada bulan ini.</div>'
        : daftarTgl.map(tgl => {
            const h = d.harian[tgl];
            const bersihH = (h.omzet - h.hpp) - h.biaya;
            return `
              <div style="display:grid; grid-template-columns:105px 60px 1fr 1fr; gap:6px; align-items:center; font-size:11.5px; padding:6px 4px; border-bottom:1px solid #1e293b;">
                <span style="font-weight:700; color:#e2e8f0;">${tgl}</span>
                <span style="color:#94a3b8;">${h.nota} nota</span>
                <span style="text-align:right; color:#34d399;">Omzet: ${fmtRp(h.omzet)}</span>
                <span style="text-align:right; font-weight:800; color:${bersihH >= 0 ? '#38bdf8' : '#fb7185'};">Bersih: ${fmtRp(bersihH)}</span>
              </div>
            `;
          }).join('')}
    </div>
  `;
}

function eksporCsvLabaRugiBulanan() {
  const d = window.__dataLabaRugiBulanan;
  if (!d) { tampilToast('⚠️ Data laporan belum siap diekspor.'); return; }

  const baris = [
    [`LAPORAN LABA RUGI BULANAN - ${namaToko}`],
    [`Periode Bulan`, d.bulan],
    [`Waktu Cetak`, waktuSekarang()],
    [],
    [`RINGKASAN LABA RUGI`, `NOMINAL (RP)`],
    [`Total Penjualan Kotor (${d.jmlNota} Nota)`, d.totOmzet],
    [`- Penjualan Tunai`, d.omzetTunai],
    [`- Penjualan QRIS / Bank`, d.omzetQris],
    [`- Penjualan Tempo / Piutang`, d.omzetTempo],
    [`Harga Pokok Penjualan (Modal / HPP)`, -d.totHpp],
    [`LABA KOTOR`, d.totLabaKotor],
    [`Total Biaya & Pengeluaran Operasional`, -d.totBiaya],
    [`LABA BERSIH BULANAN`, d.labaBersih],
    [],
    [`RINCIAN PER TANGGAL`],
    [`Tanggal`, `Jumlah Nota`, `Omzet Penjualan`, `Modal (HPP)`, `Laba Kotor`, `Biaya Operasional`, `Laba Bersih`]
  ];

  Object.keys(d.harian || {}).sort().forEach(tgl => {
    const h = d.harian[tgl];
    const lk = h.omzet - h.hpp;
    const lb = lk - h.biaya;
    baris.push([tgl, h.nota, h.omzet, h.hpp, lk, h.biaya, lb]);
  });

  // Gunakan pemisah titik koma (;) + BOM UTF-8 agar otomatis rapi menjadi kolom di Excel Indonesia
  const csvContent = '\uFEFF' + baris.map(r => r.join(';')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Laporan_Laba_Rugi_${d.bulan}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  tampilToast(`✅ File Laporan_Laba_Rugi_${d.bulan}.csv berhasil diunduh!`);
}
