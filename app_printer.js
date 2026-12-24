let portSerialLaptop = null;

function pluginBluetooth() {
  const cap = window.Capacitor;
  if (!cap || typeof cap.registerPlugin !== 'function') return null;
  if (typeof cap.isNativePlatform === 'function' && !cap.isNativePlatform()) return null;
  if (!window.__btSerial) window.__btSerial = cap.registerPlugin('BluetoothSerial');
  return window.__btSerial;
}

function bacaPrinterTersimpan() {
  try {
    return JSON.parse(localStorage.getItem('pos_printer') || 'null');
  } catch (e) {
    return null;
  }
}

function updateLabelPrinter() {
  const s = bacaPrinterTersimpan();
  const btn = document.getElementById('btnPrinter');
  const aktifWeb = !!(portSerialLaptop && portSerialLaptop.writable);
  if (btn) btn.textContent = ((s && s.address) || aktifWeb) ? '🖨️ ✓' : '🖨️';
}

function pesanBt(err) {
  const m = (err && (err.message || err.errorMessage)) || String(err || 'Error');
  if (/permission/i.test(m)) return 'Izin Bluetooth ditolak. Izinkan Bluetooth di pengaturan perangkat.';
  if (/disabled/i.test(m)) return 'Bluetooth mati. Nyalakan Bluetooth terlebih dahulu.';
  if (/connect/i.test(m)) return 'Gagal terhubung ke printer. Pastikan printer menyala.';
  return m;
}

function bukaModalPrinter() {
  const s = bacaPrinterTersimpan();
  const isAndroid = !!pluginBluetooth();
  const statusTeks = isAndroid
    ? ((s && s.address) ? `Aktif (Android): ${escHtml(s.name)} (${escHtml(s.address)})` : 'Belum ada printer Android dipilih.')
    : ((portSerialLaptop && portSerialLaptop.writable) ? 'Aktif (Web Serial Laptop): Terhubung' : 'Mode Web Laptop: Klik Pilih Port Bluetooth atau cetak otomatis via dialog browser.');

  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-lg p-5 flex flex-col max-h-[85vh] gap-3">
      <div class="flex justify-between border-b border-slate-700 pb-2">
        <h2 class="font-bold text-violet-300">🖨️ Printer Thermal 58mm (Android & Web)</h2>
        <button onclick="tutupModal()" class="text-xl font-bold">✕</button>
      </div>
      <p class="text-xs text-slate-300">${statusTeks}</p>
      <div class="flex gap-2">
        <button onclick="pindaiPrinter()" id="btnPindaiPrinter" class="flex-1 bg-sky-600 hover:bg-sky-500 py-2.5 rounded-xl font-bold text-xs">
          ${isAndroid ? '🔍 Pindai Printer Bluetooth' : '🔌 Pilih Port Bluetooth Laptop'}
        </button>
        <button onclick="tesCetakPrinter()" class="bg-violet-700 hover:bg-violet-600 px-4 py-2.5 rounded-xl font-bold text-xs">Tes Cetak</button>
      </div>
      <div id="listPrinter" class="flex-1 overflow-y-auto space-y-2">
        <p class="text-slate-400 text-xs text-center py-4">
          ${isAndroid
            ? 'Tekan Pindai Printer untuk melihat perangkat Bluetooth.'
            : 'Di Chrome/Edge Laptop: sambungkan Bluetooth printer di pengaturan laptop, lalu klik Pilih Port Bluetooth (atau langsung Tes Cetak via browser).'}
        </p>
      </div>
    </div>
  `);
}

async function pindaiPrinter() {
  const BT = pluginBluetooth();
  // JIKA DI BROWSER LAPTOP / PC -> GUNAKAN WEB SERIAL API
  if (!BT) {
    if (!('serial' in navigator)) {
      tampilToast('Browser ini akan otomatis memakai dialog cetak standar saat transaksi.');
      return;
    }
    try {
      portSerialLaptop = await navigator.serial.requestPort();
      await portSerialLaptop.open({ baudRate: 9600 });
      updateLabelPrinter();
      tutupModal();
      tampilToast('Printer Bluetooth Laptop terhubung via Web Serial!');
    } catch (e) {
      tampilToast('Pemilihan port dibatalkan.');
    }
    return;
  }

  // JIKA DI APLIKASI ANDROID (.APK) -> GUNAKAN CAPACITOR BLUETOOTH SERIAL
  const btn = document.getElementById('btnPindaiPrinter');
  btn.disabled = true;
  btn.textContent = 'Mencari...';
  try {
    await BT.enable();
    const res = await BT.scan();
    const unik = [];
    const sudah = new Set();
    (res && res.devices ? res.devices : []).forEach(d => {
      const k = d.address || d.id;
      if (k && !sudah.has(k)) {
        sudah.add(k);
        unik.push(d);
      }
    });
    window.__printerList = unik;
    document.getElementById('listPrinter').innerHTML = unik.length === 0
      ? '<p class="text-slate-400 text-xs text-center py-4">Tidak ada perangkat ditemukan.</p>'
      : unik.map((d, i) => `
          <div class="bg-slate-900 border border-slate-700 p-3 rounded-xl flex justify-between items-center gap-2">
            <div class="min-w-0">
              <div class="font-bold text-sm text-white truncate">${escHtml(d.name || 'Printer')}</div>
              <div class="text-xs text-slate-400">${escHtml(d.address || d.id)}</div>
            </div>
            <button onclick="pilihPrinterIndex(${i})" class="bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0">Pilih</button>
          </div>
        `).join('');
  } catch (e) {
    tampilToast(pesanBt(e));
  } finally {
    btn.disabled = false;
    btn.textContent = '🔍 Pindai Printer Bluetooth';
  }
}

function pilihPrinterIndex(i) {
  const d = (window.__printerList || [])[i];
  if (!d) return;
  const simpan = { address: d.address || d.id, name: d.name || 'Printer Thermal' };
  localStorage.setItem('pos_printer', JSON.stringify(simpan));
  updateLabelPrinter();
  tutupModal();
  tampilToast('Printer dipilih: ' + simpan.name);
}
function barisStruk(kiri, kanan) {
  kiri = String(kiri);
  kanan = String(kanan);
  if (kiri.length + kanan.length < 32) {
    return kiri + ' '.repeat(32 - kiri.length - kanan.length) + kanan;
  }
  return kiri.slice(0, Math.max(0, 31 - kanan.length)) + ' ' + kanan;
}

function teksKeByte(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    out.push(c <= 255 ? c : 63);
  }
  return out;
}

function susunBytesStruk(struk) {
  const garis = '-'.repeat(32);
  const rp = (n) => Math.round(n || 0).toLocaleString('id-ID');
  const judul = namaToko + '\n';

  let isi = garis + '\n';
  isi += barisStruk('No', struk.idTrx) + '\n';
  isi += struk.waktu + '\n';
  isi += 'Pelanggan: ' + struk.member + '\n';
  isi += 'Bayar: ' + struk.metode + '\n';
  isi += garis + '\n';

  (struk.items || []).forEach(it => {
    isi += String(it.nama || '').slice(0, 32) + '\n';
    isi += barisStruk(it.qty + ' x ' + rp(it.hargaSatuan), rp(it.subtotal)) + '\n';
  });

  isi += garis + '\n';
  isi += barisStruk('TOTAL', 'Rp ' + rp(struk.total)) + '\n';
  isi += barisStruk('BAYAR', 'Rp ' + rp(struk.bayar)) + '\n';
  isi += barisStruk('KEMBALI', 'Rp ' + rp(struk.kembalian)) + '\n';
  if (struk.poin && struk.poin > 0) {
    isi += barisStruk('POIN DIDAPAT', '+' + struk.poin + ' Poin') + '\n';
  }
  isi += garis + '\n';
  isi += 'Terima kasih\n';

  const feedBaris = Number(sysCfg.feedStruk || 4);
  const initTengahTebal = [0x1B, 0x40, 0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01];
  const normalKiri = [0x1B, 0x45, 0x00, 0x1B, 0x61, 0x00];
  const feedPotong = [0x1B, 0x64, feedBaris];

  return initTengahTebal.concat(teksKeByte(judul), normalKiri, teksKeByte(isi), feedPotong);
}

async function kirimKePrinter(bytes) {
  const s = bacaPrinterTersimpan();
  if (!s || !s.address) throw new Error('Printer belum dipilih');
  const BT = pluginBluetooth();
  if (!BT) throw new Error('Plugin Android tidak aktif');

  await BT.enable();
  const st = await BT.isConnected({ address: s.address }).catch(() => ({ connected: false }));
  if (!st || !st.connected) {
    try {
      await BT.connect({ address: s.address });
    } catch (e) {
      await BT.connectInsecure({ address: s.address });
    }
  }

  for (let i = 0; i < bytes.length; i += 180) {
    await BT.write({ address: s.address, value: bytes.slice(i, i + 180) });
    if (i + 180 < bytes.length) await new Promise(r => setTimeout(r, 40));
  }
}

function cetakStrukBrowser(struk) {
  const box = document.getElementById('areaStrukPrint');
  if (!box) return;

  const rp = (n) => Math.round(n || 0).toLocaleString('id-ID');
  const itemHTML = (struk.items || []).map(it => `
    <div style="margin-bottom:3px;">
      <div style="font-weight:bold;">${escHtml(it.nama)}</div>
      <div style="display:flex; justify-content:space-between;">
        <span>${it.qty} x ${rp(it.hargaSatuan)}</span>
        <span>${rp(it.subtotal)}</span>
      </div>
    </div>
  `).join('');

  box.innerHTML = `
    <div style="text-align:center; font-weight:bold; font-size:13px; margin-bottom:4px;">${escHtml(namaToko)}</div>
    <div style="border-top:1px dashed #000; margin:4px 0;"></div>
    <div>No: ${escHtml(struk.idTrx)}</div>
    <div>Tgl: ${escHtml(struk.waktu)}</div>
    <div>Plg: ${escHtml(struk.member)}</div>
    <div>Byr: ${escHtml(struk.metode)}</div>
    <div style="border-top:1px dashed #000; margin:4px 0;"></div>
    ${itemHTML}
    <div style="border-top:1px dashed #000; margin:4px 0;"></div>
    <div style="display:flex; justify-content:space-between; font-weight:bold;"><span>TOTAL</span><span>Rp ${rp(struk.total)}</span></div>
    <div style="display:flex; justify-content:space-between;"><span>BAYAR</span><span>Rp ${rp(struk.bayar)}</span></div>
    <div style="display:flex; justify-content:space-between;"><span>KEMBALI</span><span>Rp ${rp(struk.kembalian)}</span></div>
    ${struk.poin > 0 ? `<div style="display:flex; justify-content:space-between;"><span>POIN</span><span>+${struk.poin}</span></div>` : ''}
    <div style="border-top:1px dashed #000; margin:4px 0;"></div>
    <div style="text-align:center; margin-top:4px;">Terima kasih</div>
    <div style="height:${Number(sysCfg.feedStruk || 4) * 4}mm;"></div>
  `;

  window.print();
}

async function cetakStrukThermal(struk) {
  const BT = pluginBluetooth();
  const s = bacaPrinterTersimpan();

  // 1. Mode Aplikasi Android (.apk) -> Bluetooth Serial
  if (BT) {
    if (!s || !s.address) return;
    await kirimKePrinter(susunBytesStruk(struk));
    tampilToast('Struk tercetak!');
    return;
  }

  // 2. Mode Web Laptop / PC -> Web Serial Bluetooth (Jika port dipilih)
  if (portSerialLaptop && portSerialLaptop.writable) {
    const writer = portSerialLaptop.writable.getWriter();
    await writer.write(new Uint8Array(susunBytesStruk(struk)));
    writer.releaseLock();
    tampilToast('Struk terkirim ke Bluetooth Laptop!');
    return;
  }

  // 3. Cadangan Otomatis Web Laptop / PC -> Cetak Browser Standar
  cetakStrukBrowser(struk);
}

async function cetakNotaTerakhir() {
  if (!strukTerakhir) {
    tampilToast('Belum ada struk terakhir untuk dicetak.');
    return;
  }
  try {
    await cetakStrukThermal(strukTerakhir);
  } catch (e) {
    tampilToast('Gagal cetak nota terakhir: ' + pesanBt(e));
  }
}

async function tesCetakPrinter() {
  try {
    await cetakStrukThermal({
      idTrx: 'TES-CETAK',
      waktu: waktuSekarang(),
      member: 'Uji Printer',
      metode: 'TUNAI',
      items: [{ nama: 'Tes struk 58mm', qty: 1, hargaSatuan: 1000, subtotal: 1000 }],
      total: 1000,
      bayar: 1000,
      kembalian: 0,
      poin: 0
    });
  } catch (e) {
    tampilToast(pesanBt(e));
  }
}
async function cetakStrukTutupShift(dataShift) {
  const garis = '-'.repeat(32);
  const rp = (n) => (n < 0 ? '-Rp ' : 'Rp ') + Math.abs(Math.round(n || 0)).toLocaleString('id-ID');
  const judul = namaToko + '\nLAPORAN TUTUP SHIFT\n';

  let isi = garis + '\n';
  isi += barisStruk('No Bukti', dataShift.noBukti) + '\n';
  isi += 'Waktu: ' + dataShift.waktu + '\n';
  isi += garis + '\n';
  isi += barisStruk('Jumlah Nota', dataShift.jml + ' Trx') + '\n';
  isi += barisStruk('Omzet Tunai', rp(dataShift.tunai)) + '\n';
  isi += barisStruk('Omzet QRIS', rp(dataShift.qris)) + '\n';
  isi += barisStruk('Pengeluaran', '-' + rp(dataShift.exp)) + '\n';
  isi += garis + '\n';
  isi += barisStruk('KAS SISTEM', rp(dataShift.kas)) + '\n';
  isi += barisStruk('KAS FISIK', rp(dataShift.fisik)) + '\n';
  isi += barisStruk('SELISIH', rp(dataShift.selisih)) + '\n';
  isi += garis + '\n';
  isi += 'Shift Ditutup\n';

  const BT = pluginBluetooth();
  const s = bacaPrinterTersimpan();
  const feedBaris = Number(sysCfg.feedStruk || 4);
  const bytes = [0x1B, 0x40, 0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01].concat(
    teksKeByte(judul),
    [0x1B, 0x45, 0x00, 0x1B, 0x61, 0x00],
    teksKeByte(isi),
    [0x1B, 0x64, feedBaris]
  );

  // 1. Jika di Android (.apk)
  if (BT && s && s.address) {
    await kirimKePrinter(bytes);
    return;
  }
  // 2. Jika di Laptop Web Serial
  if (portSerialLaptop && portSerialLaptop.writable) {
    const writer = portSerialLaptop.writable.getWriter();
    await writer.write(new Uint8Array(bytes));
    writer.releaseLock();
    return;
  }
  // 3. Jika di Browser Standar (window.print)
  const box = document.getElementById('areaStrukPrint');
  if (box) {
    box.innerHTML = `<pre style="font-family:'Courier New',monospace; font-size:11px; margin:0; white-space:pre-wrap;">${escHtml(judul + isi)}</pre><div style="height:${feedBaris * 4}mm;"></div>`;
    window.print();
  }
}

// INISIALISASI UTAMA SAAT APLIKASI DIBUKA
terapkanPengaturanTampilan();
renderKategori();
renderProduk();
renderDropdownMember();
renderKeranjang();
updateBadgeAntrean();
updateHoldBadge();
updateLabelPrinter();
simpanLokalSO();
if (cloudURL) {
  tarikSalesOrderCloud();
  setInterval(tarikSalesOrderCloud, 45000);
}

function kunciLayarLandscape() {
  const jalankanKunci = async () => {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen().catch(() => {});
      }
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (e) {}
  };
  document.addEventListener('click', jalankanKunci, { once: true });
}
kunciLayarLandscape();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
