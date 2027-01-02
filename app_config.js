let cloudURL = localStorage.getItem('pos_cloud_url') || '';
let namaToko = localStorage.getItem('pos_nama_toko') || 'TOKO FROZEN & SAYUR SEGAR';
let pinOwner = localStorage.getItem('pos_pin_owner') || '1234';
let sysCfg = JSON.parse(localStorage.getItem('pos_sys_cfg') || 'null') || {
  nominalPerPoin: 10000,
  nilaiTukarPoin: 100,
  minTukarPoin: 50,
  pembulatan: 0,
  feedStruk: 4,
  tema: 'DARK',
  kolomProduk: 4,
  modalAwalDefault: 0
};

let daftarProduk = JSON.parse(localStorage.getItem('pos_produk') || '[]');
let daftarMember = JSON.parse(localStorage.getItem('pos_member') || '[]');
let daftarSupplier = JSON.parse(localStorage.getItem('pos_supplier') || '[]');
let antreanCloud = JSON.parse(localStorage.getItem('pos_antrean') || '[]');
let riwayatTransaksi = JSON.parse(localStorage.getItem('pos_riwayat') || '[]');
let daftarHutangPiutang = JSON.parse(localStorage.getItem('pos_hp') || '[]');
let keranjangHold = JSON.parse(localStorage.getItem('pos_hold') || '[]');
let strukTerakhir = JSON.parse(localStorage.getItem('pos_struk_terakhir') || 'null');

if (daftarProduk.length === 0) {
  daftarProduk = [
    { barcode: '899001', nama: 'Sosis Sapi Bakar Jumbo 1Kg', satuan: 'Pack', beli: 38000, jual: 45000, grosir: 42000, minGrosir: 3, stok: 25, kategori: 'Nugget & Sosis', exp: '2027-05-01' },
    { barcode: '899002', nama: 'Bakso Sapi Halus 500g', satuan: 'Pack', beli: 26000, jual: 32000, grosir: 30000, minGrosir: 5, stok: 18, kategori: 'Bakso & Olahan', exp: '2027-04-12' },
    { barcode: '899003', nama: 'Bawang Merah Segar (Per Kg)', satuan: 'Kg', beli: 32000, jual: 40000, grosir: 37000, minGrosir: 5, stok: 12.5, kategori: 'Sayuran Segar', exp: '-' }
  ];
}

const fmtRp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
const waktuSekarang = () => {
  const d = new Date();
  const pad = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let toastTimer;
function tampilToast(pesan) {
  const el = document.getElementById('toast');
  el.textContent = pesan;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3500);
}

function tampilkanModalHTML(html) {
  document.getElementById('modalContainer').innerHTML = `
    <div class="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">${html}</div>`;
}
function tutupModal() { document.getElementById('modalContainer').innerHTML = ''; }

function terapkanPembulatan(angka) {
  const step = Number(sysCfg.pembulatan || 0);
  return step <= 0 ? Math.max(0, Math.round(angka)) : Math.max(0, Math.round(angka / step) * step);
}

function terapkanPengaturanTampilan() {
  document.getElementById('lblNamaTokoHeader').textContent = namaToko;
  const grid = document.getElementById('gridProduk');
  if (grid) grid.className = `flex-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-${Number(sysCfg.kolomProduk || 4)} gap-2.5 overflow-y-auto content-start pr-1`;
  document.body.style.background = (sysCfg.tema === 'LIGHT') ? '#f1f5f9' : '#0f172a';
  document.body.style.color = (sysCfg.tema === 'LIGHT') ? '#0f172a' : '#f8fafc';
}

function updateBadgeAntrean() {
  document.getElementById('lblAntrean').textContent = antreanCloud.length;
  localStorage.setItem('pos_antrean', JSON.stringify(antreanCloud));
}

function bukaModalSetting() {
  if (!cloudURL) {
    tampilkanIsiModalSetting();
    return;
  }

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:92%; max-width:360px; padding:18px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px; margin-bottom:12px;">
        <h3 style="font-size:16px; font-weight:800; color:#fcd34d;">🔒 PIN Owner - Pengaturan</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <input id="inpPinSettingOwner" type="password" inputmode="numeric" placeholder="Masukkan PIN Owner..."
        onkeydown="if(event.key==='Enter') cekPinBukaSetting()"
        style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px 12px; font-size:16px; text-align:center; letter-spacing:4px; color:#ffffff; outline:none; margin-bottom:12px;" />
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <button onclick="cekPinBukaSetting()" style="background:#d97706; color:white; border:none; border-radius:10px; padding:10px; font-weight:800; font-size:13px; cursor:pointer;">Buka Setting</button>
        <button onclick="tutupModal()" style="background:#475569; color:white; border:none; border-radius:10px; padding:10px; font-weight:bold; font-size:13px; cursor:pointer;">Batal</button>
      </div>
    </div>
  `);
  setTimeout(() => document.getElementById('inpPinSettingOwner')?.focus(), 50);
}

function cekPinBukaSetting() {
  const pinIn = (document.getElementById('inpPinSettingOwner')?.value || '').trim();
  if (pinIn !== pinOwner) {
    tampilToast('⛔ PIN Owner salah!');
    return;
  }
  tampilkanIsiModalSetting();
}

function tampilkanIsiModalSetting() {
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #475569; border-radius:16px; width:95%; max-width:640px; max-height:80dvh; display:flex; flex-direction:column; color:#f8fafc; overflow:hidden;">
      
      <!-- Header Tetap di Atas -->
      <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; border-bottom:1px solid #334155; flex-shrink:0;">
        <h2 style="font-size:16px; font-weight:800;">⚙️ Pengaturan Sistem & Nota Kasir</h2>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>

      <!-- Area Form yang Bisa Di-scroll Bebas (Portrait & Landscape) -->
      <div style="flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px;">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div><label class="text-slate-400">Nama Toko:</label><input id="inpNamaToko" value="${escHtml(namaToko)}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
          <div><label class="text-slate-400">PIN Owner:</label><input id="inpPinOwner" type="password" value="${escHtml(pinOwner)}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
          <div><label class="text-amber-400">Belanja per 1 Poin (Rp):</label><input id="inpNominalPerPoin" type="number" value="${sysCfg.nominalPerPoin}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
          <div><label class="text-amber-400">Nilai Tukar 1 Poin (Rp):</label><input id="inpNilaiTukarPoin" type="number" value="${sysCfg.nilaiTukarPoin}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
          <div>
            <label class="text-amber-400">Minimal / Kelipatan Tukar Poin:</label>
            <input id="inpMinTukarPoin" type="number" value="${sysCfg.minTukarPoin || 50}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" />
          </div>    
          <div><label class="text-emerald-400">Pembulatan Total:</label>
            <select id="selPembulatan" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1">
              <option value="0" ${sysCfg.pembulatan==0?'selected':''}>Tanpa Pembulatan</option>
              <option value="100" ${sysCfg.pembulatan==100?'selected':''}>Bulatkan Rp 100</option>
              <option value="500" ${sysCfg.pembulatan==500?'selected':''}>Bulatkan Rp 500</option>
            </select>
          </div>
          <div><label class="text-violet-400">Jarak Potong Struk (Baris):</label>
            <select id="selFeedStruk" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1">
              <option value="2" ${sysCfg.feedStruk==2?'selected':''}>2 Baris</option>
              <option value="4" ${sysCfg.feedStruk==4?'selected':''}>4 Baris (Standar)</option>
              <option value="6" ${sysCfg.feedStruk==6?'selected':''}>6 Baris</option>
              <option value="8" ${sysCfg.feedStruk==8?'selected':''}>8 Baris</option>
            </select>
          </div>
          <div><label class="text-sky-400">Tema Layar:</label>
            <select id="selTemaLayar" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1">
              <option value="DARK" ${sysCfg.tema=='DARK'?'selected':''}>Gelap (Dark Mode)</option>
              <option value="LIGHT" ${sysCfg.tema=='LIGHT'?'selected':''}>Terang (Light Mode)</option>
            </select>
          </div>
          <div><label class="text-sky-400">Kolom Produk:</label>
            <select id="selKolomProduk" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1">
              <option value="3" ${sysCfg.kolomProduk==3?'selected':''}>3 Kolom</option>
              <option value="4" ${sysCfg.kolomProduk==4?'selected':''}>4 Kolom</option>
              <option value="5" ${sysCfg.kolomProduk==5?'selected':''}>5 Kolom</option>
            </select>
          </div>
          <div>
            <label class="text-emerald-400">Modal Awal Laci Default (Rp):</label>
            <input id="inpModalAwalDefault" type="number" value="${sysCfg.modalAwalDefault || 0}" placeholder="0" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" />
          </div>
          <div class="md:col-span-2"><label class="text-slate-400">URL Web App Google Apps Script:</label><input id="inpCloudURL" value="${escHtml(cloudURL)}" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" /></div>
        </div>

        <!-- Pengaturan Tampilan Nota / Struk -->
        <div style="border-top:1px solid #334155; padding-top:10px; display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:12px; font-weight:800; color:#fbbf24;">🧾 Pengaturan Header & Footer Nota</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label class="text-slate-400">Alamat Toko (Header Struk):</label>
              <input id="inpAlamatToko" value="${escHtml(sysCfg.alamatToko || '')}" placeholder="Contoh: Jl. Raya Ciamis No. 12" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" />
            </div>
            <div>
              <label class="text-slate-400">No. Telp / WhatsApp Toko:</label>
              <input id="inpTelpToko" value="${escHtml(sysCfg.telpToko || '')}" placeholder="Contoh: 0812-XXXX-XXXX" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1" />
            </div>
          </div>
          <div class="text-xs">
            <label class="text-slate-400">Catatan / Ucapan Bawah Nota (Footer):</label>
            <textarea id="inpFooterNota" rows="2" placeholder="Contoh: Terima Kasih Sudah Berbelanja!" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm mt-1">${escHtml(sysCfg.footerNota || 'Terima Kasih Sudah Berbelanja!\nBarang yang sudah dibeli tidak dapat ditukar.')}</textarea>
          </div>
        </div>

        <!-- Tombol Cadangan & Pemulihan Data Lokal (.json) -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; padding-top:8px; border-top:1px solid #334155;">
          <button type="button" onclick="downloadFileBackupLokal()" style="background:#0284c7; color:white; padding:9px; border-radius:10px; font-weight:bold; font-size:12px; cursor:pointer; border:none;">
            💾 Download Cadangan (.json)
          </button>
          <label style="background:#475569; color:white; padding:9px; border-radius:10px; font-weight:bold; font-size:12px; text-align:center; cursor:pointer;">
            📂 Pulihkan Cadangan (.json)
            <input type="file" accept=".json" onchange="pulihkanFileBackupLokal(this)" style="display:none;" />
          </label>
        </div>
      </div>

      <!-- Tombol Simpan Terkunci di Bawah -->
      <div style="padding:12px 16px; border-top:1px solid #334155; background:#0f172a; flex-shrink:0;">
        <button type="button" onclick="simpanSetting()" style="width:100%; background:#059669; color:white; border:none; border-radius:10px; padding:11px; font-weight:800; font-size:14px; cursor:pointer;">
          💾 Simpan & Sync Data
        </button>
      </div>

    </div>
  `);
}


function simpanSetting() {
  namaToko = document.getElementById('inpNamaToko').value.trim() || 'TOKO FROZEN & SAYUR SEGAR';
  pinOwner = document.getElementById('inpPinOwner').value.trim() || '1234';
  cloudURL = document.getElementById('inpCloudURL').value.trim();
  sysCfg = {
    nominalPerPoin: Math.max(0, Number(document.getElementById('inpNominalPerPoin').value || 10000)),
    nilaiTukarPoin: Math.max(1, Number(document.getElementById('inpNilaiTukarPoin').value || 100)),
    minTukarPoin: Math.max(1, Number(document.getElementById('inpMinTukarPoin').value || 50)),
    pembulatan: Number(document.getElementById('selPembulatan').value || 0),
    feedStruk: Number(document.getElementById('selFeedStruk').value || 4),
    tema: document.getElementById('selTemaLayar').value || 'DARK',
    kolomProduk: Number(document.getElementById('selKolomProduk').value || 4),
    modalAwalDefault: Math.max(0, Number(document.getElementById('inpModalAwalDefault')?.value || 0)),
    alamatToko: (document.getElementById('inpAlamatToko')?.value || '').trim(),
    telpToko: (document.getElementById('inpTelpToko')?.value || '').trim(),
    footerNota: (document.getElementById('inpFooterNota')?.value || '').trim()
  };
  localStorage.setItem('pos_nama_toko', namaToko);
  localStorage.setItem('pos_pin_owner', pinOwner);
  localStorage.setItem('pos_cloud_url', cloudURL);
  localStorage.setItem('pos_sys_cfg', JSON.stringify(sysCfg));

  if (cloudURL) {
    const tersimpanSales = JSON.parse(localStorage.getItem('pos_akses_sales') || '[]');
    const listAksesDenganOwner = [
      { nama: 'OWNER', pin: pinOwner, status: 'OWNER' },
      ...(Array.isArray(tersimpanSales)
        ? tersimpanSales.filter(x => String(x.nama || '').trim().toUpperCase() !== 'OWNER')
        : [])
    ];
    antreanCloud.push({
      tabel: 'Akses_Sales',
      daftar: listAksesDenganOwner
    });
    if (typeof segarkanTombolUpload === 'function') segarkanTombolUpload();
    uploadAntreanCloud(false);
  }

  terapkanPengaturanTampilan();
  renderKeranjang();
  tutupModal();
  tampilToast('Pengaturan, Nota & PIN Owner disimpan!');
  if (cloudURL) tarikSemuaMasterCloud();
}

setInterval(() => {
  document.getElementById('lblClock').textContent = waktuSekarang() + (cloudURL ? ' • Cloud Terhubung' : ' • Mode Offline');
}, 1000);

function buatCadanganOtomatisLokal() {
  try {
    const snapshot = {
      waktuBackup: waktuSekarang(),
      namaToko, pinOwner, cloudURL, sysCfg,
      daftarProduk, daftarMember, daftarSupplier,
      riwayatTransaksi, daftarHutangPiutang, antreanCloud, daftarSO
    };
    localStorage.setItem('pos_backup_auto', JSON.stringify(snapshot));
  } catch (e) {}
}

function downloadFileBackupLokal() {
  buatCadanganOtomatisLokal();
  const dataStr = localStorage.getItem('pos_backup_auto') || '{}';
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const tgl = waktuSekarang().slice(0, 10);
  a.href = url;
  a.download = `Backup_POS_${tgl}.json`;
  a.click();
  URL.revokeObjectURL(url);
  tampilToast('✅ File cadangan lokal berhasil diunduh!');
}
let logKartuStok = JSON.parse(localStorage.getItem('pos_kartu_stok') || '[]');

function catatKartuStok(barcode, namaProduk, jenis, qtyPerubahan, sisaAkhir, keterangan) {
  const waktu = waktuSekarang();
  const baris = {
    waktu: waktu,
    barcode: String(barcode),
    nama: String(namaProduk),
    jenis: jenis, // MASUK, KELUAR, OPNAME, RETUR JUAL, RETUR BELI
    qty: Number(qtyPerubahan),
    sisa: Number(sisaAkhir),
    ket: keterangan || '-'
  };
  logKartuStok.push(baris);
  if (logKartuStok.length > 500) logKartuStok.shift();
  localStorage.setItem('pos_kartu_stok', JSON.stringify(logKartuStok));

  // Ikut kirim ke antrean Google Sheets
  antreanCloud.push({
    tabel: 'Kartu_Stok',
    waktu: waktu,
    barcode: baris.barcode,
    nama_produk: baris.nama,
    jenis_mutasi: baris.jenis,
    qty_perubahan: baris.qty,
    sisa_stok: baris.sisa,
    keterangan: baris.ket
  });
}

function pulihkanFileBackupLokal(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const d = JSON.parse(e.target.result);
      if (d.daftarProduk) localStorage.setItem('pos_produk', JSON.stringify(d.daftarProduk));
      if (d.daftarMember) localStorage.setItem('pos_member', JSON.stringify(d.daftarMember));
      if (d.daftarSupplier) localStorage.setItem('pos_supplier', JSON.stringify(d.daftarSupplier));
      if (d.riwayatTransaksi) localStorage.setItem('pos_riwayat', JSON.stringify(d.riwayatTransaksi));
      if (d.daftarHutangPiutang) localStorage.setItem('pos_hp', JSON.stringify(d.daftarHutangPiutang));
      if (d.antreanCloud) localStorage.setItem('pos_antrean', JSON.stringify(d.antreanCloud));
      if (d.sysCfg) localStorage.setItem('pos_sys_cfg', JSON.stringify(d.sysCfg));
      tampilToast('✅ Data berhasil dipulihkan! Memuat ulang...');
      setTimeout(() => location.reload(), 1000);
    } catch (err) {
      tampilToast('❌ Format file backup tidak valid!');
    }
  };
  reader.readAsText(file);
}

// Jalankan auto-backup setiap 2 menit secara otomatis di latar belakang
setInterval(buatCadanganOtomatisLokal, 120000);

let rawDaftarKasir = JSON.parse(localStorage.getItem('pos_daftar_kasir') || '["Kasir 1","Kasir 2","Owner"]');
let daftarKasir = rawDaftarKasir.map(k =>
  typeof k === 'string' ? { nama: k, status: 'AKTIF' } : { nama: k.nama, status: k.status || 'AKTIF' }
);
localStorage.setItem('pos_daftar_kasir', JSON.stringify(daftarKasir));

let kasirAktif = localStorage.getItem('pos_kasir_aktif') || (daftarKasir.find(k => k.status === 'AKTIF')?.nama || daftarKasir[0]?.nama || 'Kasir 1');

function bukaModalGantiKasir() {
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #38bdf8; border-radius:16px; width:92%; max-width:420px; max-height:85dvh; overflow-y:auto; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:16px; font-weight:800; color:#7dd3fc;">👤 Pilih Kasir Bertugas</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>

      <div style="display:flex; flex-direction:column; gap:6px; max-height:240px; overflow-y:auto;">
        ${daftarKasir.map((k, idx) => {
          const isAktifBertugas = (k.nama === kasirAktif && k.status === 'AKTIF');
          const isKeluar = (k.status === 'KELUAR');
          return `
            <div style="display:flex; gap:6px; align-items:center;">
              <button ${isKeluar ? 'disabled' : `onclick="pilihKasirAktif('${escHtml(k.nama)}')"`}
                style="flex:1; background:${isAktifBertugas ? '#0284c7' : (isKeluar ? '#1e1b24' : '#0f172a')}; border:1px solid ${isAktifBertugas ? '#38bdf8' : (isKeluar ? '#7f1d1d' : '#334155')}; border-radius:10px; padding:10px 12px; text-align:left; font-weight:bold; font-size:13.5px; color:${isKeluar ? '#94a3b8' : 'white'}; cursor:${isKeluar ? 'not-allowed' : 'pointer'}; display:flex; justify-content:space-between; align-items:center; opacity:${isKeluar ? '0.75' : '1'};">
                <span>👤 ${escHtml(k.nama)}</span>
                ${isKeluar
                  ? `<span style="background:#7f1d1d; color:#fecaca; font-size:10px; padding:2px 7px; border-radius:6px;">🚫 Sudah Keluar</span>`
                  : (isAktifBertugas
                      ? `<span style="background:#0369a1; color:#bae6fd; font-size:10.5px; padding:2px 7px; border-radius:6px;">✅ Bertugas</span>`
                      : `<span style="color:#34d399; font-size:11px;">● Aktif (Pilih)</span>`
                    )
                }
              </button>
              ${k.nama !== 'Owner' ? `
                <button onclick="bukaUbahStatusKasir(${idx})" title="Ubah Status Aktif / Keluar"
                  style="background:#334155; color:#fbbf24; border:1px solid #475569; border-radius:10px; padding:10px 9px; font-size:11px; font-weight:bold; cursor:pointer; flex-shrink:0;">
                  ${isKeluar ? '🔄' : '🚫'}
                </button>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>

      <div style="border-top:1px solid #334155; padding-top:10px; display:flex; flex-direction:column; gap:6px;">
        <div style="font-size:11px; color:#94a3b8;">Tambah Kasir Baru (Wajib PIN Owner):</div>
        <div style="display:flex; gap:6px;">
          <input id="inpTambahKasirBaru" placeholder="Nama kasir baru..."
            style="flex:1; min-width:0; background:#0f172a; border:1px solid #475569; border-radius:8px; padding:8px 10px; font-size:12px; color:white; outline:none;" />
          <input id="inpPinOwnerTambahKasir" type="password" inputmode="numeric" placeholder="PIN"
            onkeydown="if(event.key==='Enter') tambahKasirBaru()"
            style="width:68px; text-align:center; background:#0f172a; border:1px solid #f59e0b; border-radius:8px; padding:8px 6px; font-size:12px; color:#fbbf24; outline:none;" />
          <button onclick="tambahKasirBaru()" style="background:#059669; color:white; border:none; border-radius:8px; padding:8px 12px; font-weight:bold; font-size:12px; cursor:pointer;">+ Tambah</button>
        </div>
      </div>
    </div>
  `);
}

function pilihKasirAktif(nama) {
  const cek = daftarKasir.find(k => k.nama === nama);
  if (!cek || cek.status === 'KELUAR') {
    tampilToast('⛔ Kasir berstatus Sudah Keluar tidak bisa dipilih!');
    return;
  }
  kasirAktif = nama;
  localStorage.setItem('pos_kasir_aktif', kasirAktif);
  const lbl = document.getElementById('lblKasirAktif');
  if (lbl) lbl.textContent = kasirAktif;
  tutupModal();
  tampilToast(`👤 Kasir aktif: ${kasirAktif}`);
}

function tambahKasirBaru() {
  const val = (document.getElementById('inpTambahKasirBaru')?.value || '').trim();
  const pinIn = (document.getElementById('inpPinOwnerTambahKasir')?.value || '').trim();
  if (!val) { tampilToast('Isi nama kasir baru!'); return; }
  if (pinIn !== pinOwner) { tampilToast('⛔ PIN Owner salah!'); return; }

  const sudahAda = daftarKasir.find(k => k.nama.toLowerCase() === val.toLowerCase());
  if (sudahAda) {
    sudahAda.status = 'AKTIF';
  } else {
    daftarKasir.push({ nama: val, status: 'AKTIF' });
  }
  localStorage.setItem('pos_daftar_kasir', JSON.stringify(daftarKasir));
  pilihKasirAktif(val);
}

function bukaUbahStatusKasir(idx) {
  const k = daftarKasir[idx];
  if (!k) return;
  const statusTujuan = (k.status === 'KELUAR') ? 'AKTIF' : 'KELUAR';
  const labelTujuan = (statusTujuan === 'KELUAR') ? 'Sudah Keluar (Nonaktifkan)' : 'Aktifkan Kembali';

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:90%; max-width:350px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:15px; font-weight:800; color:#fbbf24;">🔐 Ubah Status Kasir</h3>
        <button onclick="bukaModalGantiKasir()" style="background:#475569; color:white; border:none; border-radius:6px; padding:4px 9px; font-weight:bold; font-size:11px;">← Batal</button>
      </div>
      <div style="font-size:12px; color:#cbd5e1;">
        Ubah status <b>${escHtml(k.nama)}</b> menjadi <b style="color:${statusTujuan === 'KELUAR' ? '#fb7185' : '#34d399'};">${labelTujuan}</b>:
      </div>
      <input id="inpPinStatusKasir" type="password" inputmode="numeric" placeholder="Masukkan PIN Owner..."
        onkeydown="if(event.key==='Enter') simpanUbahStatusKasir(${idx})"
        style="width:100%; background:#0f172a; border:1px solid #f59e0b; border-radius:10px; padding:10px; font-size:15px; text-align:center; letter-spacing:4px; color:#fbbf24; outline:none;" />
      <button onclick="simpanUbahStatusKasir(${idx})" style="background:#059669; color:white; border:none; border-radius:10px; padding:10px; font-weight:800; font-size:13px; cursor:pointer;">✅ SIMPAN STATUS</button>
    </div>
  `);
  setTimeout(() => document.getElementById('inpPinStatusKasir')?.focus(), 50);
}

function simpanUbahStatusKasir(idx) {
  const k = daftarKasir[idx];
  const pinIn = (document.getElementById('inpPinStatusKasir')?.value || '').trim();
  if (!k) return;
  if (pinIn !== pinOwner) { tampilToast('⛔ PIN Owner salah!'); return; }

  k.status = (k.status === 'KELUAR') ? 'AKTIF' : 'KELUAR';
  localStorage.setItem('pos_daftar_kasir', JSON.stringify(daftarKasir));

  if (k.status === 'KELUAR' && kasirAktif === k.nama) {
    const pengganti = daftarKasir.find(x => x.status === 'AKTIF')?.nama || 'Owner';
    kasirAktif = pengganti;
    localStorage.setItem('pos_kasir_aktif', kasirAktif);
    const lbl = document.getElementById('lblKasirAktif');
    if (lbl) lbl.textContent = kasirAktif;
  }

  tampilToast(`✅ Status ${k.nama} diperbarui: ${k.status === 'KELUAR' ? 'Sudah Keluar' : 'Aktif'}`);
  bukaModalGantiKasir();
}
