let keranjangSM = [];

function bukaModalProduk() {
  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-2xl p-5 space-y-3 max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b border-slate-700 pb-2">
        <h2 class="text-lg font-bold text-indigo-300">📦 Tambah / Edit Produk</h2>
        <button onclick="tutupModal()" class="text-xl font-bold">✕</button>
      </div>
      <select id="selEditProduk" onchange="isiFormProduk()" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm">
        <option value="-1">+ Tambah Produk Baru</option>
        ${daftarProduk.map((p, i) => `<option value="${i}">${escHtml(p.nama)} (${escHtml(p.barcode)})</option>`).join('')}
      </select>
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
  let tot = 0;

  keranjangSM.forEach(it => {
    tot += it.subtotal;
    const p = daftarProduk.find(x => x.barcode === it.barcode);
    if (p) {
      p.beli = it.hargaBeli;
      p.stok = Number((p.stok + it.qty).toFixed(2));
      catatKartuStok(p.barcode, p.nama, 'MASUK', it.qty, p.stok, `Pembelian ${noFak} (${sup})`);
      antreanCloud.push({
        tabel: 'Produk', barcode: p.barcode, nama_produk: p.nama, satuan: p.satuan,
        harga_beli: p.beli, harga_jual: p.jual, harga_grosir: p.grosir, min_grosir: p.minGrosir,
        stok: p.stok, kategori: p.kategori, tgl_expired: p.exp
      });
    }
  });

  if (tot > 0) {
    const kr = sumber === 'KAS' ? ['1-101', 'Kas Laci Tunai'] : (sumber === 'BANK' ? ['1-102', 'Bank / QRIS'] : ['2-101', 'Hutang Usaha']);
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noFak, keterangan: `Pembelian (${sup})`, kode_akun: '1-104', nama_akun: 'Persediaan Barang', debit: tot, kredit: 0 });
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noFak, keterangan: `Pembelian (${sup})`, kode_akun: kr[0], nama_akun: kr[1], debit: 0, kredit: tot });
    if (sumber === 'HUTANG') {
      const hp = { tabel: 'Hutang_Piutang', waktu, jenis: 'HUTANG', nama_pihak: sup, total: tot, dibayar: 0, sisa: tot, jatuh_tempo: document.getElementById('smJT').value || '-', status: 'BELUM LUNAS' };
      daftarHutangPiutang.push(hp);
      localStorage.setItem('pos_hp', JSON.stringify(daftarHutangPiutang));
      antreanCloud.push(hp);
    }
  }

  localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
  updateBadgeAntrean();
  renderProduk();
  tutupModal();
  tampilToast(`Faktur ${noFak} tersimpan!`);
  uploadAntreanCloud();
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
        <button onclick="bukaModalKartuStok()" style="${btnStyle} border-color:#38bdf8; grid-column:span 2;">
          <span style="font-size:24px;">📜</span><span>Kartu Stok & Mutasi Barang</span>
        </button>
      </div>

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
  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-md p-5 space-y-3">
      <div class="flex justify-between border-b border-slate-700 pb-2"><h2 class="font-bold text-rose-400">💸 Catat Pengeluaran</h2><button onclick="tutupModal()">✕</button></div>
      <input id="pngKet" placeholder="Keterangan Biaya" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm" />
      <input id="pngNom" type="number" placeholder="Nominal (Rp)" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-base font-bold" />
      <select id="pngSmb" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm">
        <option value="KAS">Kas Laci Tunai (1-101)</option>
        <option value="BANK">Bank / QRIS (1-102)</option>
      </select>
      <button onclick="simpanPengeluaran()" class="w-full bg-rose-600 py-3 rounded-xl font-bold text-sm">✅ Simpan Pengeluaran</button>
    </div>
  `);
}

function simpanPengeluaran() {
  const ket = document.getElementById('pngKet').value.trim();
  const nom = Number(document.getElementById('pngNom').value || 0);
  const smb = document.getElementById('pngSmb').value;
  if (!ket || nom <= 0) return;
  const w = waktuSekarang();
  const id = 'EXP-' + w.replace(/[-: ]/g, '').slice(4);
  const kr = smb === 'KAS' ? ['1-101', 'Kas Laci Tunai'] : ['1-102', 'Bank / QRIS'];
  antreanCloud.push({ tabel: 'Pengeluaran', waktu: w, id_exp: id, keterangan: ket, nominal: nom, sumber: smb });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: w, no_bukti: id, keterangan: 'Biaya: ' + ket, kode_akun: '5-201', nama_akun: 'Beban Operasional', debit: nom, kredit: 0 });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: w, no_bukti: id, keterangan: 'Biaya: ' + ket, kode_akun: kr[0], nama_akun: kr[1], debit: 0, kredit: nom });
  localStorage.setItem('pos_exp_hari', Number(localStorage.getItem('pos_exp_hari') || 0) + nom);
  updateBadgeAntrean();
  tutupModal();
  tampilToast('Pengeluaran dicatat!');
  uploadAntreanCloud();
}

function bukaModalHutangPiutang() {
  const list = daftarHutangPiutang.map((hp, i) => ({ hp, i })).filter(x => x.hp.status !== 'LUNAS');
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:95%; max-width:680px; max-height:85vh; display:flex; flex-direction:column; padding:18px; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px;">
        <h2 style="font-size:17px; font-weight:800; color:#fcd34d;">📒 Hutang & Piutang Aktif (Cicil / Lunas)</h2>
        <div style="display:flex; gap:8px;">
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
                <button onclick="bukaFormBayarHP(${i})" style="background:#16a34a; color:white; border:none; border-radius:10px; padding:9px 14px; font-weight:800; font-size:12px; cursor:pointer; flex-shrink:0;">
                  💵 Cicil / Lunas
                </button>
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
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #4f46e5; border-radius:16px; width:95%; max-width:740px; max-height:88vh; display:flex; flex-direction:column; padding:18px; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px;">
        <h2 style="font-size:17px; font-weight:800; color:#a5b4fc;">🧾 Riwayat Nota Transaksi</h2>
        <div style="display:flex; gap:8px;">
          <button onclick="tarikRiwayatCloud()" style="background:#0284c7; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; font-size:12px; cursor:pointer;">☁️ Tarik dari Sheets</button>
          <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; cursor:pointer;">✕</button>
        </div>
      </div>
      <div id="boxListRiwayat" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px;"></div>
    </div>
  `);
  renderListRiwayat(riwayatTransaksi.slice().reverse(), false);
}

function renderListRiwayat(listData, isCloud) {
  const box = document.getElementById('boxListRiwayat');
  if (!box) return;
  if (!listData || listData.length === 0) {
    box.innerHTML = '<p style="color:#94a3b8; text-align:center; padding:24px; font-size:13px;">Belum ada riwayat nota.</p>';
    return;
  }
  window.__riwayatTampil = listData;
  box.innerHTML = listData.map((r, i) => `
    <div style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
      <div style="min-width:0; flex:1;">
        <div style="font-size:11px; color:#38bdf8;">${escHtml(r.idTrx)} • ${escHtml(r.waktu)} ${isCloud ? '<span style="background:#0369a1; color:white; padding:1px 6px; border-radius:4px;">Cloud</span>' : ''}</div>
        <div style="font-weight:800; font-size:14px; color:#ffffff;">${escHtml(r.member)} • <span style="color:#34d399;">${fmtRp(r.total)}</span> (${escHtml(r.metode)})</div>
        ${r.rincianTeks ? `<div style="font-size:11px; color:#94a3b8; margin-top:2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(r.rincianTeks)}</div>` : ''}
      </div>
      <button onclick="cetakStrukThermal(window.__riwayatTampil[${i}])" style="background:#7c3aed; color:white; border:none; border-radius:8px; padding:8px 12px; font-weight:bold; font-size:12px; cursor:pointer; flex-shrink:0;">🖨️ Cetak</button>
    </div>
  `).join('');
}

async function tarikRiwayatCloud() {
  if (!cloudURL) { tampilToast('URL Cloud belum diatur!'); return; }
  const box = document.getElementById('boxListRiwayat');
  if (box) box.innerHTML = '<p style="color:#38bdf8; text-align:center; padding:24px; font-size:13px;">⏳ Mengambil 50 nota terakhir dari Google Sheets...</p>';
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
    renderListRiwayat(hasilCloud, true);
  } catch (e) {
    tampilToast('Gagal menarik riwayat dari Google Sheets.');
  }
}

function bukaModalTutupShift() {
  const hr = waktuSekarang().slice(0, 10);
  const trx = riwayatTransaksi.filter(r => r.waktu.startsWith(hr));
  const tunai = trx.filter(r => r.metode.includes('TUNAI')).reduce((a, b) => a + b.total, 0);
  const qris = trx.filter(r => r.metode.includes('QRIS')).reduce((a, b) => a + b.total, 0);
  const exp = Number(localStorage.getItem('pos_exp_hari') || 0);
  const kas = Math.max(0, tunai - exp);
  window.__shiftData = { hr, jml: trx.length, tunai, qris, exp, kas };

  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-md p-5 space-y-3">
      <div class="flex justify-between border-b border-slate-700 pb-2"><h2 class="font-bold text-emerald-300">🔒 Tutup Shift Kasir</h2><button onclick="tutupModal()">✕</button></div>
      <div class="bg-slate-900 p-3 rounded-xl text-xs space-y-1">
        <div class="flex justify-between"><span>Tanggal:</span><b>${hr}</b></div>
        <div class="flex justify-between"><span>Jumlah Nota:</span><b>${trx.length}</b></div>
        <div class="flex justify-between"><span>Omzet Tunai:</span><b class="text-emerald-400">${fmtRp(tunai)}</b></div>
        <div class="flex justify-between"><span>Omzet QRIS:</span><b class="text-sky-400">${fmtRp(qris)}</b></div>
        <div class="flex justify-between"><span>Pengeluaran:</span><b class="text-rose-400">-${fmtRp(exp)}</b></div>
        <div class="flex justify-between border-t border-slate-700 pt-1 text-sm"><span>Kas Sistem:</span><b class="text-amber-400">${fmtRp(kas)}</b></div>
      </div>
      <input id="inpKasFisik" type="number" value="${kas}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-lg font-bold" />
      <button onclick="simpanTutupShift()" class="w-full bg-emerald-600 py-3 rounded-xl font-bold text-sm">✅ Simpan & Cetak Tutup Shift</button>
    </div>
  `);
}

async function simpanTutupShift() {
  const d = window.__shiftData;
  const f = Number(document.getElementById('inpKasFisik').value || 0);
  const selisih = f - d.kas;
  const waktu = waktuSekarang();
  const noBukti = 'CLS-' + Math.floor(1000 + Math.random() * 9000);
  const fmtAngka = (n) => (n < 0 ? '-' : '') + Math.abs(Math.round(n)).toLocaleString('id-ID');

  antreanCloud.push({
    tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti,
    keterangan: `Closing Shift (Fisik: Rp${fmtAngka(f)} | Selisih: Rp${fmtAngka(selisih)})`,
    kode_akun: '1-101', nama_akun: 'Kas Laci Tunai', debit: 0, kredit: 0
  });

  antreanCloud.push({
    tabel: 'Tutup_Shift', waktu: waktu, tanggal: d.hr, jml_trx: d.jml,
    omzet_tunai: d.tunai, omzet_qris: d.qris, pengeluaran: d.exp,
    kas_sistem: d.kas, kas_fisik: f, selisih: selisih
  });

  localStorage.setItem('pos_exp_hari', '0');
  updateBadgeAntrean();
  tutupModal();
  tampilToast(`✅ Closing Shift (${noBukti}) tercatat!`);

  try {
    if (typeof cetakStrukTutupShift === 'function') {
      await cetakStrukTutupShift({ noBukti, waktu, jml: d.jml, tunai: d.tunai, qris: d.qris, exp: d.exp, kas: d.kas, fisik: f, selisih });
    }
  } catch (e) {}

  uploadAntreanCloud();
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

function cekPinDashboardOwner() {
  if ((document.getElementById('inpPinDash')?.value || '') !== pinOwner) {
    tampilToast('PIN Owner salah!');
    return;
  }
  tampilkanIsiDashboardOwner();
}

function tampilkanIsiDashboardOwner() {
  const hr = waktuSekarang().slice(0, 10);
  const trxHari = riwayatTransaksi.filter(r => r.waktu.startsWith(hr));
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

  const expHari = Number(localStorage.getItem('pos_exp_hari') || 0);
  const labaKotor = omzet - Math.round(modalHari);
  const labaBersihEst = labaKotor - expHari;
  const asetStok = daftarProduk.reduce((a, b) => a + (Number(b.beli || 0) * Number(b.stok || 0)), 0);
  const listTipis = daftarProduk.filter(b => Number(b.stok || 0) <= 5).sort((a, b) => a.stok - b.stok);
  const totalPiutang = daftarHutangPiutang.filter(x => x.jenis === 'PIUTANG' && x.status !== 'LUNAS').reduce((a, b) => a + Number(b.sisa || 0), 0);
  const totalHutang = daftarHutangPiutang.filter(x => x.jenis === 'HUTANG' && x.status !== 'LUNAS').reduce((a, b) => a + Number(b.sisa || 0), 0);
  const topProduk = Object.values(rekapItem).sort((a, b) => b.qty - a.qty).slice(0, 5);
  const cardStyle = 'background:#0f172a; border:1px solid #334155; border-radius:12px; padding:12px;';

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #475569; border-radius:18px; width:95%; max-width:860px; max-height:90vh; display:flex; flex-direction:column; padding:18px; gap:14px; color:#f8fafc; overflow-y:auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px;">
        <div>
          <div style="font-size:18px; font-weight:800; color:#c4b5fd;">📊 Dashboard Analisis Owner</div>
          <div style="font-size:11px; color:#94a3b8;">Ringkasan Performa Toko • Tanggal: ${hr}</div>
        </div>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:6px 12px; font-weight:bold; cursor:pointer;">✕ Tutup</button>
      </div>
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px;">
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Omzet Hari Ini (${trxHari.length} Nota)</div><div style="font-size:17px; font-weight:800; color:#34d399; margin-top:4px;">${fmtRp(omzet)}</div><div style="font-size:10px; color:#cbd5e1; margin-top:4px;">Tunai: ${fmtRp(omzetTunai)} | QRIS: ${fmtRp(omzetQris)}</div></div>
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Estimasi Laba Bersih</div><div style="font-size:17px; font-weight:800; color:${labaBersihEst >= 0 ? '#38bdf8' : '#f87171'}; margin-top:4px;">${fmtRp(labaBersihEst)}</div><div style="font-size:10px; color:#cbd5e1; margin-top:4px;">Kotor: ${fmtRp(labaKotor)} | Biaya: -${fmtRp(expHari)}</div></div>
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Nilai Aset Stok Gudang</div><div style="font-size:17px; font-weight:800; color:#818cf8; margin-top:4px;">${fmtRp(asetStok)}</div><div style="font-size:10px; color:#cbd5e1; margin-top:4px;">Total ${daftarProduk.length} jenis produk</div></div>
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Piutang Pelanggan</div><div style="font-size:17px; font-weight:800; color:#fbbf24; margin-top:4px;">${fmtRp(totalPiutang)}</div><div style="font-size:10px; color:#cbd5e1; margin-top:4px;">Tagihan tempo belum lunas</div></div>
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Hutang Supplier</div><div style="font-size:17px; font-weight:800; color:#fb7185; margin-top:4px;">${fmtRp(totalHutang)}</div><div style="font-size:10px; color:#cbd5e1; margin-top:4px;">Kewajiban kulakan tempo</div></div>
        <div style="${cardStyle}"><div style="font-size:11px; color:#94a3b8;">Status Cloud Sheets</div><div style="font-size:17px; font-weight:800; color:#2dd4bf; margin-top:4px;">${antreanCloud.length} Antrean</div><div style="font-size:10px; color:#cbd5e1; margin-top:4px;">${antreanCloud.length === 0 ? 'Semua data tersinkron' : 'Siap di-upload'}</div></div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div style="${cardStyle}">
          <div style="font-size:12px; font-weight:700; color:#34d399; border-bottom:1px solid #1e293b; padding-bottom:6px; margin-bottom:8px;">🏆 Top 5 Produk Terlaris Hari Ini</div>
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${topProduk.length === 0 ? '<div style="font-size:12px; color:#64748b; text-align:center; padding:16px 0;">Belum ada transaksi hari ini.</div>' : topProduk.map((p, idx) => `<div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; background:#1e293b; padding:6px 10px; border-radius:8px;"><span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; padding-right:8px;"><b style="color:#fbbf24;">#${idx + 1}</b> ${escHtml(p.nama)}</span><span style="font-weight:700; color:#6ee7b7; flex-shrink:0;">${p.qty}x (${fmtRp(p.total)})</span></div>`).join('')}
          </div>
        </div>
        <div style="${cardStyle}">
          <div style="font-size:12px; font-weight:700; color:#fb7185; border-bottom:1px solid #1e293b; padding-bottom:6px; margin-bottom:8px;">⚠️ Stok Menipis (${listTipis.length} Item ≤ 5)</div>
          <div style="max-height:170px; overflow-y:auto; display:flex; flex-direction:column; gap:6px;">
            ${listTipis.length === 0 ? '<div style="font-size:12px; color:#64748b; text-align:center; padding:16px 0;">Semua stok produk aman.</div>' : listTipis.map(b => `<div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; background:#1e293b; padding:6px 10px; border-radius:8px;"><span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; padding-right:8px;">${escHtml(b.nama)}</span><span style="font-weight:700; color:#fda4af; flex-shrink:0;">Sisa: ${b.stok} ${escHtml(b.satuan)}</span></div>`).join('')}
          </div>
        </div>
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
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:95%; max-width:480px; padding:18px; display:flex; flex-direction:column; gap:10px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h2 style="font-size:16px; font-weight:800; color:#fbbf24;">↩️ Retur Penjualan (Dari Pelanggan)</h2>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <select id="rjProduk" onchange="hitungNominalReturJual()" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:13px; color:white;">
        ${daftarProduk.map((p, i) => `<option value="${i}">${escHtml(p.nama)} (Jual: ${fmtRp(p.jual)})</option>`).join('')}
      </select>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div><label style="font-size:11px; color:#94a3b8;">Qty Retur (+Stok):</label><input id="rjQty" type="number" step="0.01" value="1" oninput="hitungNominalReturJual()" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:14px; font-weight:bold; color:white; margin-top:4px;" /></div>
        <div><label style="font-size:11px; color:#94a3b8;">Nominal Pengembalian (Rp):</label><input id="rjNominal" type="number" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:14px; font-weight:bold; color:#fbbf24; margin-top:4px;" /></div>
      </div>
      <input id="rjPelanggan" placeholder="Nama Pelanggan & Alasan Retur" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white;" />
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

function hitungNominalReturJual() {
  const p = daftarProduk[Number(document.getElementById('rjProduk').value)];
  const q = Number(document.getElementById('rjQty').value || 0);
  if (p) document.getElementById('rjNominal').value = Math.round(p.jual * q);
}

function simpanReturJual() {
  const p = daftarProduk[Number(document.getElementById('rjProduk').value)];
  const qty = Number(document.getElementById('rjQty').value || 0);
  const nom = Number(document.getElementById('rjNominal').value || 0);
  const ket = document.getElementById('rjPelanggan').value.trim() || 'Pelanggan Umum';
  const met = document.getElementById('rjMetode').value;
  if (!p || qty <= 0 || nom <= 0) { tampilToast('Lengkapi jumlah dan nominal retur!'); return; }
  const waktu = waktuSekarang(), noBukti = 'RJ-' + waktu.replace(/[-: ]/g, '').slice(4), hpp = Math.round(p.beli * qty);
  p.stok = Number((p.stok + qty).toFixed(2));
  catatKartuStok(p.barcode, p.nama, 'RETUR JUAL', qty, p.stok, `Retur Jual ${noBukti} (${ket})`);
  const krAkun = met === 'KAS' ? ['1-101', 'Kas Laci Tunai'] : (met === 'BANK' ? ['1-102', 'Bank / QRIS'] : ['1-103', 'Piutang Usaha']);
  antreanCloud.push({
    tabel: 'Produk', barcode: p.barcode, nama_produk: p.nama, satuan: p.satuan,
    harga_beli: p.beli, harga_jual: p.jual, harga_grosir: p.grosir, min_grosir: p.minGrosir,
    stok: p.stok, kategori: p.kategori, tgl_expired: p.exp
  });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Retur Jual: ${p.nama} (${ket})`, kode_akun: '4-102', nama_akun: 'Retur Penjualan', debit: nom, kredit: 0 });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Retur Jual: ${p.nama} (${ket})`, kode_akun: krAkun[0], nama_akun: krAkun[1], debit: 0, kredit: nom });
  if (hpp > 0) {
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Pemulihan Stok Retur: ${p.nama}`, kode_akun: '1-104', nama_akun: 'Persediaan Barang', debit: hpp, kredit: 0 });
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Pemulihan Stok Retur: ${p.nama}`, kode_akun: '5-101', nama_akun: 'Harga Pokok Penjualan', debit: 0, kredit: hpp });
  }
  localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
  updateBadgeAntrean();
  renderProduk();
  tutupModal();
  tampilToast(`✅ Retur Jual ${p.nama} (+${qty}) tersimpan!`);
  uploadAntreanCloud();
}

function bukaModalReturBeli() {
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f43f5e; border-radius:16px; width:95%; max-width:480px; padding:18px; display:flex; flex-direction:column; gap:10px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h2 style="font-size:16px; font-weight:800; color:#fb7185;">🚚 Retur Pembelian (Ke Supplier)</h2>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <select id="rbProduk" onchange="hitungNominalReturBeli()" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:13px; color:white;">
        ${daftarProduk.map((p, i) => `<option value="${i}">${escHtml(p.nama)} (Stok: ${p.stok} | Beli: ${fmtRp(p.beli)})</option>`).join('')}
      </select>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div><label style="font-size:11px; color:#94a3b8;">Qty Retur (-Stok):</label><input id="rbQty" type="number" step="0.01" value="1" oninput="hitungNominalReturBeli()" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:14px; font-weight:bold; color:white; margin-top:4px;" /></div>
        <div><label style="font-size:11px; color:#94a3b8;">Nilai Refund Beli (Rp):</label><input id="rbNominal" type="number" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px; font-size:14px; font-weight:bold; color:#fb7185; margin-top:4px;" /></div>
      </div>
      <input id="rbSupplier" placeholder="Nama Supplier & Keterangan Retur" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white;" />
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

function hitungNominalReturBeli() {
  const p = daftarProduk[Number(document.getElementById('rbProduk').value)];
  const q = Number(document.getElementById('rbQty').value || 0);
  if (p) document.getElementById('rbNominal').value = Math.round(p.beli * q);
}

function simpanReturBeli() {
  const p = daftarProduk[Number(document.getElementById('rbProduk').value)];
  const qty = Number(document.getElementById('rbQty').value || 0);
  const nom = Number(document.getElementById('rbNominal').value || 0);
  const sup = document.getElementById('rbSupplier').value.trim() || 'Supplier Umum';
  const met = document.getElementById('rbMetode').value;
  if (!p || qty <= 0 || nom <= 0) { tampilToast('Lengkapi jumlah dan nominal retur beli!'); return; }
  const waktu = waktuSekarang(), noBukti = 'RB-' + waktu.replace(/[-: ]/g, '').slice(4);
  p.stok = Math.max(0, Number((p.stok - qty).toFixed(2)));
  catatKartuStok(p.barcode, p.nama, 'RETUR BELI', -qty, p.stok, `Retur Beli ${noBukti} (${sup})`);
  const dbAkun = met === 'KAS' ? ['1-101', 'Kas Laci Tunai'] : (met === 'BANK' ? ['1-102', 'Bank / QRIS'] : ['2-101', 'Hutang Usaha']);
  antreanCloud.push({
    tabel: 'Produk', barcode: p.barcode, nama_produk: p.nama, satuan: p.satuan,
    harga_beli: p.beli, harga_jual: p.jual, harga_grosir: p.grosir, min_grosir: p.minGrosir,
    stok: p.stok, kategori: p.kategori, tgl_expired: p.exp
  });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Retur Beli: ${p.nama} (${sup})`, kode_akun: dbAkun[0], nama_akun: dbAkun[1], debit: nom, kredit: 0 });
  antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: noBukti, keterangan: `Retur Beli: ${p.nama} (${sup})`, kode_akun: '1-104', nama_akun: 'Persediaan Barang', debit: 0, kredit: nom });
  localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
  updateBadgeAntrean();
  renderProduk();
  tutupModal();
  tampilToast(`✅ Retur Beli ${p.nama} (-${qty}) tersimpan!`);
  uploadAntreanCloud();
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
