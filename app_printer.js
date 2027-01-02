let portSerialLaptop = null;

// Otomatis sambungkan kembali port Bluetooth/Serial yang sudah pernah diizinkan di laptop saat reload
async function sambungUlangPortLaptopOtomatis() {
  if (apakahDiDalamApk() || !('serial' in navigator)) return;
  try {
    const ports = await navigator.serial.getPorts();
    if (ports && ports.length > 0) {
      portSerialLaptop = ports[0];
      if (!portSerialLaptop.readable && !portSerialLaptop.writable) {
        await portSerialLaptop.open({ baudRate: 9600 });
      }
      updateLabelPrinter();
    }
  } catch (e) {
    portSerialLaptop = null;
  }
}
window.addEventListener('load', () => setTimeout(sambungUlangPortLaptopOtomatis, 600));

function apakahDiDalamApk() {
  return Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

function pluginBluetooth() {
  return window.bluetoothSerial || null;
}

async function mintaIzinBluetoothAndroid() {
  try {
    if (window.cordova && cordova.plugins && cordova.plugins.permissions) {
      const p = cordova.plugins.permissions;
      const izin = [
        'android.permission.BLUETOOTH_CONNECT',
        'android.permission.BLUETOOTH_SCAN',
        'android.permission.ACCESS_FINE_LOCATION'
      ];
      await new Promise(resolve => p.requestPermissions(izin, resolve, resolve));
    }
  } catch (e) {}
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
  const ipServer = localStorage.getItem('pos_print_server_ip') || '';
  const statusTeks = isAndroid
    ? ((s && s.address) ? `Aktif (Android): ${escHtml(s.name)} (${escHtml(s.address)})` : 'Belum ada printer Android dipilih.')
    : ((portSerialLaptop && portSerialLaptop.writable) ? 'Aktif (Web Serial Laptop): Terhubung' : 'Mode Web Laptop: Klik Pilih Port Bluetooth atau cetak otomatis via dialog browser.');

  tampilkanModalHTML(`
    <div style="max-height: 82dvh;" class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-lg p-5 flex flex-col gap-3 overflow-y-auto">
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
      <div id="listPrinter" class="overflow-y-auto space-y-2">
        <p class="text-slate-400 text-xs text-center py-2">
          ${isAndroid
            ? 'Tekan Pindai Printer untuk melihat perangkat Bluetooth.'
            : 'Di Chrome/Edge Laptop: sambungkan Bluetooth printer di pengaturan laptop, lalu klik Pilih Port Bluetooth (atau langsung Tes Cetak via browser).'}
        </p>
      </div>

      <!-- Pengaturan Cetak Bersama 1 Printer via Wi-Fi -->
      <div style="background:#0f172a; border:1px solid #38bdf8; border-radius:12px; padding:12px; margin-top:4px;">
        <div style="font-size:12px; font-weight:800; color:#7dd3fc;">🌐 Cetak Bersama via Wi-Fi (1 Printer Banyak Perangkat)</div>
        <p style="font-size:11px; color:#94a3b8; margin-top:3px; line-height:1.4;">
          Isi <b>IP:Port</b> perangkat utama (Laptop/HP server RawBT) di Wi-Fi yang sama. Kosongkan jika cetak dari perangkat sendiri.
        </p>
        <div style="display:flex; gap:6px; margin-top:8px;">
          <input id="inpIpPrintServer" type="text" placeholder="Contoh: 192.168.1.15:40213" value="${escHtml(ipServer)}"
            style="flex:1; min-width:0; background:#1e293b; border:1px solid #475569; border-radius:8px; padding:7px 10px; font-size:12px; color:#ffffff; outline:none;" />
          <button type="button" onclick="simpanIpPrintServer()"
            style="background:#0284c7; color:white; border:none; border-radius:8px; padding:7px 12px; font-weight:800; font-size:12px; cursor:pointer; flex-shrink:0;">
            Simpan
          </button>
        </div>
        ${ipServer ? `<button type="button" onclick="document.getElementById('inpIpPrintServer').value=''; simpanIpPrintServer();" style="margin-top:6px; background:none; border:none; color:#f87171; font-size:11px; font-weight:bold; cursor:pointer; padding:0;">✕ Matikan Mode Server Wi-Fi</button>` : ''}
      </div>
    </div>
  `);
}

function simpanIpPrintServer() {
  const val = (document.getElementById('inpIpPrintServer')?.value || '').trim();
  localStorage.setItem('pos_print_server_ip', val);
  tampilToast(val ? `✅ Print Server Wi-Fi aktif: ${val}` : '✅ Mode Print Server Wi-Fi dimatikan.');
  bukaModalPrinter();
}

async function kirimKePrintServerWifi(bytesEscPos) {
  const ipServer = (localStorage.getItem('pos_print_server_ip') || '').trim();
  if (!ipServer) return false;

  const targetUrl = ipServer.startsWith('http') ? ipServer : `http://${ipServer}`;
  let binStr = '';
  for (let i = 0; i < bytesEscPos.length; i++) {
    binStr += String.fromCharCode(bytesEscPos[i]);
  }
  const base64Data = btoa(binStr);

  try {
    await fetch(targetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: 'base64,' + base64Data
    });
    tampilToast(`🖨️ Terkirim ke Printer Wi-Fi (${ipServer})!`);
    return true;
  } catch (e) {
    tampilToast('⚠️ Gagal terhubung ke Print Server Wi-Fi!');
    return false;
  }
}


async function pindaiPrinter() {
  // 1. JIKA DI APLIKASI ANDROID (.APK) -> GUNAKAN CORDOVA BLUETOOTH SERIAL (window.bluetoothSerial)
  if (apakahDiDalamApk()) {
    await mintaIzinBluetoothAndroid();
    const BT = pluginBluetooth();
    if (!BT) {
      tampilToast('⚠️ Plugin Bluetooth belum aktif. Jalankan npx cap sync android.');
      return;
    }

    const btn = document.getElementById('btnPindaiPrinter');
    btn.disabled = true;
    btn.textContent = 'Mencari...';

    BT.list(
      (devices) => {
        btn.disabled = false;
        btn.textContent = '🔍 Pindai Printer Bluetooth';
        const unik = [];
        const sudah = new Set();
        (devices || []).forEach(d => {
          const k = d.address || d.id;
          if (k && !sudah.has(k)) {
            sudah.add(k);
            unik.push(d);
          }
        });
        window.__printerList = unik;
        document.getElementById('listPrinter').innerHTML = unik.length === 0
          ? '<p class="text-amber-300 text-xs text-center py-4">Belum ada printer terpasang. Pasangkan (Pair) dulu printer Anda di pengaturan Bluetooth HP.</p>'
          : unik.map((d, i) => `
              <div class="bg-slate-900 border border-slate-700 p-3 rounded-xl flex justify-between items-center gap-2">
                <div class="min-w-0">
                  <div class="font-bold text-sm text-white truncate">${escHtml(d.name || 'Printer')}</div>
                  <div class="text-xs text-slate-400">${escHtml(d.address || d.id)}</div>
                </div>
                <button onclick="pilihPrinterIndex(${i})" class="bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0">Pilih</button>
              </div>
            `).join('');
      },
      (err) => {
        btn.disabled = false;
        btn.textContent = '🔍 Pindai Printer Bluetooth';
        tampilToast(pesanBt(err));
      }
    );
    return;
  }

  // 2. JIKA DI BROWSER LAPTOP / PC -> GUNAKAN WEB SERIAL API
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
  const alamatStruk = (sysCfg && sysCfg.alamatToko) ? sysCfg.alamatToko + '\n' : '';
  const telpStruk = (sysCfg && sysCfg.telpToko) ? 'WA/Telp: ' + sysCfg.telpToko + '\n' : '';
  const footerStruk = (sysCfg && sysCfg.footerNota) ? sysCfg.footerNota : 'Terima kasih';
  const namaKasir = struk.kasir || (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir');

  let isi = garis + '\n';
  isi += barisStruk('No', struk.idTrx) + '\n';
  isi += struk.waktu + '\n';
  isi += 'Kasir: ' + namaKasir + '\n';
  isi += 'Pelanggan: ' + struk.member + '\n';
  isi += 'Bayar: ' + struk.metode + '\n';
  isi += garis + '\n';

  (struk.items || []).forEach(it => {
    isi += String(it.nama || '').slice(0, 32) + '\n';
    isi += barisStruk(it.qty + ' x ' + rp(it.hargaSatuan), rp(it.subtotal)) + '\n';
  });

  isi += garis + '\n';
  if (Number(struk.potonganPoin || 0) > 0) {
    isi += barisStruk('SUBTOTAL', 'Rp ' + rp(struk.subtotalKotor || (struk.total + struk.potonganPoin))) + '\n';
    isi += barisStruk(`TUKAR POIN (${struk.poinDipakai || 0})`, '-Rp ' + rp(struk.potonganPoin)) + '\n';
  }
  isi += barisStruk('TOTAL', 'Rp ' + rp(struk.total)) + '\n';
  isi += barisStruk('BAYAR', 'Rp ' + rp(struk.bayar)) + '\n';
  isi += barisStruk('KEMBALI', 'Rp ' + rp(struk.kembalian)) + '\n';

  // Tampilkan poin hanya untuk Member & BUKAN transaksi TEMPO
  const isTempo = String(struk.metode || '').toUpperCase().includes('TEMPO');
  const isMember = struk.member && struk.member !== 'Umum';
  if (isMember && !isTempo && (struk.poin > 0 || struk.totalPoin > 0 || struk.poinDipakai > 0)) {
    isi += garis + '\n';
    if (struk.poin > 0) {
      isi += barisStruk('POIN DIDAPAT', '+' + (struk.poin || 0) + ' Poin') + '\n';
    }
    isi += barisStruk('SISA SALDO POIN', (struk.totalPoin || 0) + ' Poin') + '\n';
  }

  isi += garis + '\n';
  isi += footerStruk + '\n';

  const feedBaris = Number(sysCfg.feedStruk || 4);
  const initTengahTebal = [0x1B, 0x40, 0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01];
  const tengahNormal = [0x1B, 0x45, 0x00, 0x1B, 0x61, 0x01];
  const normalKiri = [0x1B, 0x45, 0x00, 0x1B, 0x61, 0x00];
  const feedPotong = [0x1B, 0x64, feedBaris];

  return initTengahTebal.concat(
    teksKeByte(judul),
    tengahNormal,
    teksKeByte(alamatStruk + telpStruk),
    normalKiri,
    teksKeByte(isi),
    feedPotong
  );
}

async function kirimKePrinter(bytes) {
  await mintaIzinBluetoothAndroid();
  const BT = pluginBluetooth();
  if (!BT) throw new Error('Plugin Bluetooth belum aktif.');

  const s = bacaPrinterTersimpan();
  if (!s || !s.address) throw new Error('Printer belum dipilih. Buka menu Printer -> Pindai.');

  return new Promise((resolve, reject) => {
    const kirimBertahap = async () => {
      try {
        for (let i = 0; i < bytes.length; i += 180) {
          const slice = bytes.slice(i, i + 180);
          let strChunk = '';
          for (let j = 0; j < slice.length; j++) strChunk += String.fromCharCode(slice[j]);
          await new Promise((resW, rejW) => {
            BT.write(strChunk, resW, rejW);
          });
          if (i + 180 < bytes.length) await new Promise(r => setTimeout(r, 40));
        }
        resolve(true);
      } catch (errW) {
        reject(errW);
      }
    };

    BT.isConnected(
      () => kirimBertahap(),
      () => {
        BT.connect(
          s.address,
          () => setTimeout(kirimBertahap, 400),
          (errConn) => reject(errConn || 'Gagal terhubung ke printer Bluetooth')
        );
      }
    );
  });
}


function cetakStrukBrowser(struk) {
  const box = document.getElementById('areaStrukPrint');
  if (!box) return;

  const rp = (n) => Math.round(n || 0).toLocaleString('id-ID');
  const namaKasir = struk.kasir || (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir');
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
    <div>Ksr: ${escHtml(namaKasir)}</div>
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
  // 0. Jika memakai Print Server Bersama via Wi-Fi (1 Printer untuk Banyak Perangkat)
  if (localStorage.getItem('pos_print_server_ip')) {
    await kirimKePrintServerWifi(susunBytesStruk(struk));
    return;
  }

  const BT = pluginBluetooth();
  const s = bacaPrinterTersimpan();

  // 1. Mode Aplikasi Android (.apk) -> Capacitor Bluetooth Serial
  if (BT) {
    if (!s || !s.address) return;
    await kirimKePrinter(susunBytesStruk(struk));
    tampilToast('Struk tercetak!');
    return;
  }

  // 2. Mode Web Laptop / PC -> Web Serial Bluetooth
  if (portSerialLaptop && portSerialLaptop.writable) {
    const writer = portSerialLaptop.writable.getWriter();
    await writer.write(new Uint8Array(susunBytesStruk(struk)));
    writer.releaseLock();
    tampilToast('Struk terkirim ke Bluetooth Laptop!');
    return;
  }

  // 3. Mode Browser HP Android -> Cetak ESC/POS Murni via RawBT (Tajam & Pekat)
  if (/Android/i.test(navigator.userAgent)) {
    const bytesEscPos = susunBytesStruk(struk);
    let binStr = '';
    for (let i = 0; i < bytesEscPos.length; i++) {
      binStr += String.fromCharCode(bytesEscPos[i]);
    }
    const base64EscPos = btoa(binStr);
    window.location.href = `intent:base64,${base64EscPos}#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;`;
    tampilToast('Mencetak struk tajam via RawBT...');
    return;
  }

  // 4. Cadangan Browser Desktop / Safari -> Dialog Print Standar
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
  isi += 'Kasir: ' + (dataShift.kasir || (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir')) + '\n';
  isi += garis + '\n';
  isi += barisStruk('Jumlah Nota', dataShift.jml + ' Trx') + '\n';
  if (Number(dataShift.modalAwal || 0) > 0) {
    isi += barisStruk('Modal Awal', rp(dataShift.modalAwal)) + '\n';
  }
  isi += barisStruk('Omzet Tunai', rp(dataShift.tunai)) + '\n';
  isi += barisStruk('Omzet QRIS', rp(dataShift.qris)) + '\n';
  if (Number(dataShift.piutangMasuk || 0) > 0) {
    isi += barisStruk('Terima Piutang', '+' + rp(dataShift.piutangMasuk)) + '\n';
  }
  if (Number(dataShift.hutangKeluar || 0) > 0) {
    isi += barisStruk('Bayar Hutang', '-' + rp(dataShift.hutangKeluar)) + '\n';
  }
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

  // 1. Jika di Android (.apk) -> Capacitor Bluetooth Serial
  if (BT && s && s.address) {
    await kirimKePrinter(bytes);
    return;
  }

  // 2. Jika di Laptop Web Serial -> Bluetooth Laptop
  if (portSerialLaptop && portSerialLaptop.writable) {
    const writer = portSerialLaptop.writable.getWriter();
    await writer.write(new Uint8Array(bytes));
    writer.releaseLock();
    return;
  }

  // 3. Jika di Browser HP Android -> Cetak Langsung via RawBT Tanpa Preview
  if (/Android/i.test(navigator.userAgent)) {
    let binStr = '';
    for (let i = 0; i < bytes.length; i++) {
      binStr += String.fromCharCode(bytes[i]);
    }
    const base64EscPos = btoa(binStr);
    window.location.href = `intent:base64,${base64EscPos}#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;`;
    tampilToast('Mencetak laporan shift via RawBT...');
    return;
  }

  // 4. Jika di Browser Desktop / Safari -> Dialog Print Standar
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
  setInterval(tarikSalesOrderCloud, 10000);
}
async function toggleLayarPenuh() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape').catch(() => {});
      }
      tampilToast('⛶ Mode Layar Penuh aktif');
    } else {
      await document.exitFullscreen();
      tampilToast('↙️ Keluar dari Layar Penuh');
    }
  } catch (e) {
    tampilToast('⚠️ Perangkat tidak mendukung mode layar penuh.');
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
const lblK = document.getElementById('lblKasirAktif');
if (lblK && typeof kasirAktif !== 'undefined') {
  lblK.textContent = kasirAktif;
}

// === FITUR CETAK LABEL HARGA RAK & GARIS BARCODE (THERMAL 58MM) ===
// === GENERATOR SVG BARCODE CODE128 MURNI & CETAK LABEL RAK ===
const TABEL_CODE128 = [
  "11011001100","11001101100","11001100110","10010011000","10010001100","10001001100","10011001000","10011000100","10001100100","11001001000",
  "11001000100","11000100100","10110011100","10011011100","10011001110","10111001100","10011101100","10011100110","11001110010","11001011100",
  "11001001110","11011100100","11001110100","11101101110","11101001100","11100101100","11100100110","11101100100","11100110100","11100110010",
  "11011011000","11011000110","11000110110","10100011000","10001011000","10001000110","10110001000","10001101000","10001100010","11010001000",
  "11000101000","11000100010","10110111000","10110001110","10001101110","10111011000","10111000110","10001110110","11101110110","11010001110",
  "11000101110","11011101000","11011100010","11011101110","11101011000","11101000110","11100010110","11101101000","11101100010","11100011010",
  "11101111010","11001000010","11110001010","10100110000","10100001100","10010110000","10010000110","10000101100","10000100110","10110010000",
  "10110000100","10011010000","10011000010","10000110100","10000110010","11000010010","11001010000","11110111010","11000010100","10001111010",
  "10100111100","10010111100","10010011110","10111100100","10011110100","10011110010","11110100100","11110010100","11110010010","11011011110",
  "11011110110","11110110110","10101111000","10100011110","10001011110","10111101000","10111100010","11110101000","11110100010","10111011110",
  "10111101110","11101011110","11110101110","11010000100","11010010000","11010011100","1100011101011"
];

function buatSvgCode128(teks) {
  const str = String(teks || '0000').replace(/[^\x20-\x7E]/g, '').slice(0, 24) || '0000';
  let pola = TABEL_CODE128[104];
  let checksum = 104;
  for (let i = 0; i < str.length; i++) {
    const val = str.charCodeAt(i) - 32;
    pola += TABEL_CODE128[val];
    checksum += val * (i + 1);
  }
  pola += TABEL_CODE128[checksum % 103] + TABEL_CODE128[106];

  const lebarModul = 1.6;
  const tinggiBatang = 44;
  const totalLebar = Math.ceil(pola.length * lebarModul) + 16;
  let rects = '';
  for (let i = 0; i < pola.length; i++) {
    if (pola[i] === '1') {
      rects += `<rect x="${(i * lebarModul + 8).toFixed(1)}" y="2" width="${lebarModul}" height="${tinggiBatang}" fill="#000"/>`;
    }
  }
  return `<svg xmlns="http://w3.org" width="${totalLebar}" height="${tinggiBatang + 18}" viewBox="0 0 ${totalLebar} ${tinggiBatang + 18}" style="max-width:100%; height:auto;">
    <rect width="100%" height="100%" fill="#fff"/>
    ${rects}
    <text x="${totalLebar / 2}" y="${tinggiBatang + 14}" font-family="Courier New, monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="#000">${escHtml(str)}</text>
  </svg>`;
}

function bukaDialogCetakLabel(idxProduk) {
  const p = daftarProduk[idxProduk];
  if (!p) return;
  const svgBarcode = buatSvgCode128(p.barcode);

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:92%; max-width:380px; max-height:85dvh; overflow-y:auto; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:15px; font-weight:800; color:#fcd34d;">🏷️ Cetak Label Harga & Barcode</h3>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>

      <div>
        <label style="font-size:12px; color:#cbd5e1;">Pilih Ukuran Label:</label>
        <select id="selUkuranLabel" onchange="ubahPreviewUkuranLabel()"
          style="width:100%; background:#0f172a; border:1px solid #f59e0b; border-radius:10px; padding:8px 10px; font-size:13px; font-weight:bold; color:#fbbf24; margin-top:4px; outline:none;">
          <option value="MINI">📌 Versi Kecil / Tempel Produk (Hemat Stiker)</option>
          <option value="BESAR">🏪 Label Rak Besar (Harga Jumbo + Grosir)</option>
        </select>
      </div>

      <div id="boxPreviewLabel" style="background:#ffffff; color:#000000; border-radius:8px; padding:8px 10px; font-family:'Courier New', monospace; text-align:center; border:2px dashed #64748b; max-width:220px; margin:0 auto; width:100%;">
        <div id="prevNamaLabel" style="font-size:11px; font-weight:800; text-transform:uppercase;">${escHtml(p.nama)}</div>
        <div id="prevHargaLabel" style="font-size:13px; font-weight:900; margin:1px 0;">${fmtRp(p.jual)}</div>
        <div id="prevSatuanLabel" style="font-size:10px; display:none;">per ${escHtml(p.satuan)}</div>
        <div id="prevGrosirLabel" style="font-size:10px; font-weight:bold; margin-top:2px; display:none;">${Number(p.grosir || 0) > 0 ? `Grosir: ${fmtRp(p.grosir)} (Min ${p.minGrosir})` : ''}</div>
        <div id="svgPreviewBarcodeLabel" style="margin-top:4px; display:flex; justify-content:center; transform:scaleY(0.7); transform-origin:top;">${svgBarcode}</div>
      </div>

      <div>
        <label style="font-size:12px; color:#cbd5e1;">Jumlah Lembar Label yang Dicetak:</label>
        <input id="inpJmlLabelCetak" type="number" value="1" min="1" max="50"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:16px; font-weight:800; color:#fbbf24; margin-top:4px; outline:none;" />
      </div>

      <button onclick="eksekusiCetakLabel(${idxProduk})" style="background:#d97706; color:white; border:none; border-radius:10px; padding:11px; font-weight:800; font-size:14px; cursor:pointer;">
        🖨️ CETAK LABEL & BARCODE
      </button>
    </div>
  `);
}

function ubahPreviewUkuranLabel() {
  const mode = document.getElementById('selUkuranLabel')?.value || 'MINI';
  const box = document.getElementById('boxPreviewLabel');
  const nama = document.getElementById('prevNamaLabel');
  const harga = document.getElementById('prevHargaLabel');
  const sat = document.getElementById('prevSatuanLabel');
  const grosir = document.getElementById('prevGrosirLabel');
  const svg = document.getElementById('svgPreviewBarcodeLabel');

  if (mode === 'MINI') {
    if (box) { box.style.maxWidth = '220px'; box.style.padding = '8px 10px'; }
    if (nama) nama.style.fontSize = '11px';
    if (harga) harga.style.fontSize = '13px';
    if (sat) sat.style.display = 'none';
    if (grosir) grosir.style.display = 'none';
    if (svg) svg.style.transform = 'scaleY(0.7)';
  } else {
    if (box) { box.style.maxWidth = '100%'; box.style.padding = '12px'; }
    if (nama) nama.style.fontSize = '13px';
    if (harga) harga.style.fontSize = '20px';
    if (sat) sat.style.display = 'block';
    if (grosir && grosir.textContent) grosir.style.display = 'block';
    if (svg) svg.style.transform = 'scaleY(1)';
  }
}

async function eksekusiCetakLabel(idxProduk) {
  const p = daftarProduk[idxProduk];
  if (!p) return;
  const mode = document.getElementById('selUkuranLabel')?.value || 'MINI';
  const isMini = (mode === 'MINI');
  const jml = Math.max(1, Math.min(50, Number(document.getElementById('inpJmlLabelCetak')?.value || 1)));
  const rp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
  const garis = isMini ? '-'.repeat(32) : '='.repeat(32);

  // Perintah ESC/POS CODE128 (Tinggi 28 dots untuk Versi Kecil, 52 dots untuk Rak Besar)
  const kodeStr = String(p.barcode || '0000').replace(/[^\x20-\x7E]/g, '').slice(0, 24);
  const kodeBytes = teksKeByte(kodeStr);
  const dataCode128 = [0x7B, 0x42].concat(kodeBytes);
  const cmdBarcodeEscPos = [
    0x1D, 0x68, isMini ? 28 : 52,
    0x1D, 0x77, 2,
    0x1D, 0x48, 2,
    0x1D, 0x6B, 73, dataCode128.length
  ].concat(dataCode128);

  let semuaBytes = [0x1B, 0x40];
  for (let k = 0; k < jml; k++) {
    if (isMini) {
      const namaMini = String(p.nama || '').toUpperCase().slice(0, 32) + '\n';
      const hargaMini = `${rp(p.jual)} /${p.satuan}\n`;
      semuaBytes = semuaBytes.concat(
        [0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01],
        teksKeByte(namaMini),
        teksKeByte(hargaMini),
        [0x1B, 0x45, 0x00],
        cmdBarcodeEscPos,
        teksKeByte(`\n${garis}\n`)
      );
    } else {
      const namaBaris = String(p.nama || '').toUpperCase().slice(0, 32) + '\n';
      const hargaBesar = rp(p.jual) + '\n';
      const satuanBaris = `per ${p.satuan}\n`;
      const infoGrosir = Number(p.grosir || 0) > 0 ? `Grosir: ${rp(p.grosir)} (Min ${p.minGrosir})\n` : '';

      semuaBytes = semuaBytes.concat(
        [0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01],
        teksKeByte(namaBaris),
        [0x1D, 0x21, 0x11],
        teksKeByte(hargaBesar),
        [0x1D, 0x21, 0x00, 0x1B, 0x45, 0x00],
        teksKeByte(satuanBaris + infoGrosir),
        cmdBarcodeEscPos,
        teksKeByte(`\n${garis}\n\n`)
      );
    }
  }
  semuaBytes.push(0x1B, 0x64, Number(sysCfg.feedStruk || 3));

  const svgEl = document.getElementById('svgPreviewBarcodeLabel');
  const svgHtml = svgEl ? svgEl.outerHTML : `<div>${escHtml(kodeStr)}</div>`;
  tutupModal();

  // Jalur 0: Print Server Wi-Fi
  if (localStorage.getItem('pos_print_server_ip')) {
    await kirimKePrintServerWifi(semuaBytes);
    return;
  }

  // Jalur 1: Aplikasi Android (.apk)
  const BT = pluginBluetooth();
  const s = bacaPrinterTersimpan();
  if (BT && s && s.address) {
    await kirimKePrinter(semuaBytes);
    tampilToast(`🏷️ ${jml} label (${mode}) tercetak!`);
    return;
  }

  // Jalur 2: Web Serial Laptop
  if (portSerialLaptop && portSerialLaptop.writable) {
    const writer = portSerialLaptop.writable.getWriter();
    await writer.write(new Uint8Array(semuaBytes));
    writer.releaseLock();
    tampilToast(`🏷️ ${jml} label (${mode}) terkirim ke Bluetooth Laptop!`);
    return;
  }

  // Jalur 3: Browser HP Android via RawBT
  if (/Android/i.test(navigator.userAgent)) {
    let binStr = '';
    for (let i = 0; i < semuaBytes.length; i++) binStr += String.fromCharCode(semuaBytes[i]);
    window.location.href = `intent:base64,${btoa(binStr)}#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;`;
    tampilToast(`🏷️ Mencetak ${jml} label (${mode}) via RawBT...`);
    return;
  }

  // Jalur 4: Browser Desktop / Safari
  const box = document.getElementById('areaStrukPrint');
  if (box) {
    let htmlAll = '';
    for (let k = 0; k < jml; k++) {
      htmlAll += `<div style="text-align:center; border-bottom:1px dashed #000; padding:${isMini ? '3px' : '6px'} 0; margin-bottom:${isMini ? '3px' : '6px'}; font-family:'Courier New',monospace;">
        <div style="font-weight:bold; font-size:${isMini ? '10px' : '12px'};">${escHtml(p.nama)}</div>
        <div style="font-weight:900; font-size:${isMini ? '12px' : '16px'}; margin:1px 0;">${escHtml(rp(p.jual))} ${isMini ? '/' + escHtml(p.satuan) : ''}</div>
        ${!isMini ? `<div style="font-size:11px;">per ${escHtml(p.satuan)}</div>` : ''}
        ${!isMini && Number(p.grosir || 0) > 0 ? `<div style="font-size:11px;">Grosir: ${escHtml(rp(p.grosir))} (Min ${p.minGrosir})</div>` : ''}
        <div style="margin-top:2px; display:flex; justify-content:center; ${isMini ? 'transform:scaleY(0.7);' : ''}">${svgHtml}</div>
      </div>`;
    }
    box.innerHTML = htmlAll;
    window.print();
  }
}
// === FITUR CETAK LABEL HARGA & BARCODE BANYAK PRODUK SEKALIGUS ===
function bukaModalCetakLabelMassal() {
  window.__antreanLabelMassal = {}; // { indexProduk: jumlahLembar }

  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:18px; width:95%; max-width:680px; max-height:86dvh; display:flex; flex-direction:column; padding:16px; gap:10px; color:#f8fafc; overflow:hidden;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px; flex-shrink:0;">
        <div>
          <h3 style="font-size:16px; font-weight:800; color:#fcd34d;">🏷️ Cetak Barcode Banyak Produk Sekaligus</h3>
          <div style="font-size:11px; color:#94a3b8;">Atur jumlah lembar per produk lalu cetak sekaligus dalam satu antrean.</div>
        </div>
        <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>

      <div style="display:grid; grid-template-columns:1fr 190px; gap:8px; flex-shrink:0;">
        <input id="inpCariLabelMassal" type="text" placeholder="🔍 Cari nama produk atau barcode..." oninput="renderListLabelMassal()"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:8px 12px; font-size:13px; color:white; outline:none;" />
        <select id="selUkuranLabelMassal"
          style="width:100%; background:#0f172a; border:1px solid #f59e0b; border-radius:10px; padding:8px; font-size:12px; font-weight:bold; color:#fbbf24; outline:none;">
          <option value="MINI">📌 Versi Kecil (Tempel)</option>
          <option value="BESAR">🏪 Label Rak Besar</option>
        </select>
      </div>

      <div id="boxListLabelMassal" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:6px; min-height:120px;"></div>

      <div style="border-top:1px solid #334155; padding-top:10px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-shrink:0;">
        <div style="font-size:12px; color:#cbd5e1;">
          Terpilih: <b id="lblTotalProdukMassal" style="color:#38bdf8;">0 produk</b> • Total: <b id="lblTotalLembarMassal" style="color:#fbbf24;">0 lembar</b>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" onclick="window.__antreanLabelMassal={}; renderListLabelMassal();"
            style="background:#475569; color:white; border:none; border-radius:10px; padding:10px 12px; font-weight:bold; font-size:12px; cursor:pointer;">Reset</button>
          <button type="button" onclick="eksekusiCetakLabelMassal()"
            style="background:#d97706; color:white; border:none; border-radius:10px; padding:10px 16px; font-weight:800; font-size:13px; cursor:pointer;">
            🖨️ CETAK SEMUA
          </button>
        </div>
      </div>
    </div>
  `);
  renderListLabelMassal();
}

function renderListLabelMassal() {
  const box = document.getElementById('boxListLabelMassal');
  if (!box) return;
  const q = (document.getElementById('inpCariLabelMassal')?.value || '').toLowerCase().trim();
  const dataAntrean = window.__antreanLabelMassal || {};

  // Urutkan agar produk yang sudah dipilih (>0) selalu tampil paling atas
  const hasil = daftarProduk
    .map((p, i) => ({ p, i, jml: Number(dataAntrean[i] || 0) }))
    .filter(({ p, jml }) => jml > 0 || !q || p.nama.toLowerCase().includes(q) || String(p.barcode).toLowerCase().includes(q))
    .sort((a, b) => (b.jml > 0 ? 1 : 0) - (a.jml > 0 ? 1 : 0))
    .slice(0, 60);

  box.innerHTML = hasil.map(({ p, i, jml }) => `
    <div style="background:#0f172a; border:1px solid ${jml > 0 ? '#f59e0b' : '#334155'}; border-radius:10px; padding:8px 12px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div style="min-w-0; flex:1;">
        <div style="font-weight:700; font-size:13px; color:#ffffff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(p.nama)}</div>
        <div style="font-size:11px; color:#94a3b8;">${escHtml(p.barcode)} • <span style="color:#34d399; font-weight:bold;">${fmtRp(p.jual)}</span> /${escHtml(p.satuan)}</div>
      </div>
      <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
        <button type="button" onclick="ubahQtyLabelMassal(${i}, -1)"
          style="background:#dc2626; color:white; border:none; width:28px; height:28px; border-radius:7px; font-weight:800; cursor:pointer;">-</button>
        <input type="number" min="0" max="50" value="${jml}" onchange="setQtyLabelMassal(${i}, this.value)"
          style="width:46px; text-align:center; background:#1e293b; border:1px solid #475569; border-radius:7px; padding:4px; font-weight:800; color:#fbbf24; font-size:12px;" />
        <button type="button" onclick="ubahQtyLabelMassal(${i}, 1)"
          style="background:#0284c7; color:white; border:none; width:28px; height:28px; border-radius:7px; font-weight:800; cursor:pointer;">+</button>
      </div>
    </div>
  `).join('');

  updateRingkasanLabelMassal();
}

function ubahQtyLabelMassal(idx, delta) {
  const cur = Number((window.__antreanLabelMassal || {})[idx] || 0);
  setQtyLabelMassal(idx, Math.max(0, Math.min(50, cur + delta)));
}

function setQtyLabelMassal(idx, val) {
  const n = Math.max(0, Math.min(50, Math.round(Number(val || 0))));
  if (!window.__antreanLabelMassal) window.__antreanLabelMassal = {};
  if (n <= 0) delete window.__antreanLabelMassal[idx];
  else window.__antreanLabelMassal[idx] = n;
  renderListLabelMassal();
}

function updateRingkasanLabelMassal() {
  const antrean = window.__antreanLabelMassal || {};
  const keys = Object.keys(antrean);
  const totLembar = keys.reduce((a, k) => a + Number(antrean[k] || 0), 0);
  const elP = document.getElementById('lblTotalProdukMassal');
  const elL = document.getElementById('lblTotalLembarMassal');
  if (elP) elP.textContent = `${keys.length} produk`;
  if (elL) elL.textContent = `${totLembar} lembar`;
}
async function eksekusiCetakLabelMassal() {
  const antrean = window.__antreanLabelMassal || {};
  const daftarIdx = Object.keys(antrean).map(Number).filter(i => daftarProduk[i] && antrean[i] > 0);
  if (daftarIdx.length === 0) {
    tampilToast('⚠️ Pilih minimal 1 produk & jumlah lembarnya!');
    return;
  }

  const mode = document.getElementById('selUkuranLabelMassal')?.value || 'MINI';
  const isMini = (mode === 'MINI');
  const rp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
  const garis = isMini ? '-'.repeat(32) : '='.repeat(32);

  let semuaBytes = [0x1B, 0x40];
  let htmlBrowserAll = '';
  let totalLembar = 0;

  daftarIdx.forEach(idx => {
    const p = daftarProduk[idx];
    const jml = antrean[idx];
    totalLembar += jml;

    const kodeStr = String(p.barcode || '0000').replace(/[^\x20-\x7E]/g, '').slice(0, 24);
    const kodeBytes = teksKeByte(kodeStr);
    const dataCode128 = [0x7B, 0x42].concat(kodeBytes);
    const cmdBarcodeEscPos = [
      0x1D, 0x68, isMini ? 28 : 52,
      0x1D, 0x77, 2,
      0x1D, 0x48, 2,
      0x1D, 0x6B, 73, dataCode128.length
    ].concat(dataCode128);

    const svgHtml = buatSvgCode128(kodeStr);

    for (let k = 0; k < jml; k++) {
      if (isMini) {
        const namaMini = String(p.nama || '').toUpperCase().slice(0, 32) + '\n';
        const hargaMini = `${rp(p.jual)} /${p.satuan}\n`;
        semuaBytes = semuaBytes.concat(
          [0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01],
          teksKeByte(namaMini),
          teksKeByte(hargaMini),
          [0x1B, 0x45, 0x00],
          cmdBarcodeEscPos,
          teksKeByte(`\n${garis}\n`)
        );
      } else {
        const namaBaris = String(p.nama || '').toUpperCase().slice(0, 32) + '\n';
        const hargaBesar = rp(p.jual) + '\n';
        const satuanBaris = `per ${p.satuan}\n`;
        const infoGrosir = Number(p.grosir || 0) > 0 ? `Grosir: ${rp(p.grosir)} (Min ${p.minGrosir})\n` : '';
        semuaBytes = semuaBytes.concat(
          [0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01],
          teksKeByte(namaBaris),
          [0x1D, 0x21, 0x11],
          teksKeByte(hargaBesar),
          [0x1D, 0x21, 0x00, 0x1B, 0x45, 0x00],
          teksKeByte(satuanBaris + infoGrosir),
          cmdBarcodeEscPos,
          teksKeByte(`\n${garis}\n\n`)
        );
      }

      htmlBrowserAll += `<div style="text-align:center; border-bottom:1px dashed #000; padding:${isMini ? '3px' : '6px'} 0; margin-bottom:${isMini ? '3px' : '6px'}; font-family:'Courier New',monospace;">
        <div style="font-weight:bold; font-size:${isMini ? '10px' : '12px'};">${escHtml(p.nama)}</div>
        <div style="font-weight:900; font-size:${isMini ? '12px' : '16px'}; margin:1px 0;">${escHtml(rp(p.jual))} ${isMini ? '/' + escHtml(p.satuan) : ''}</div>
        ${!isMini ? `<div style="font-size:11px;">per ${escHtml(p.satuan)}</div>` : ''}
        ${!isMini && Number(p.grosir || 0) > 0 ? `<div style="font-size:11px;">Grosir: ${escHtml(rp(p.grosir))} (Min ${p.minGrosir})</div>` : ''}
        <div style="margin-top:2px; display:flex; justify-content:center; ${isMini ? 'transform:scaleY(0.7);' : ''}">${svgHtml}</div>
      </div>`;
    }
  });

  semuaBytes.push(0x1B, 0x64, Number(sysCfg.feedStruk || 3));
  tutupModal();

  // Jalur 0: Print Server Wi-Fi
  if (localStorage.getItem('pos_print_server_ip')) {
    await kirimKePrintServerWifi(semuaBytes);
    return;
  }

  // Jalur 1: Aplikasi Android (.apk)
  const BT = pluginBluetooth();
  const s = bacaPrinterTersimpan();
  if (BT && s && s.address) {
    await kirimKePrinter(semuaBytes);
    tampilToast(`🏷️ ${totalLembar} label (${daftarIdx.length} produk) tercetak!`);
    return;
  }

  // Jalur 2: Web Serial Laptop
  if (portSerialLaptop && portSerialLaptop.writable) {
    const writer = portSerialLaptop.writable.getWriter();
    await writer.write(new Uint8Array(semuaBytes));
    writer.releaseLock();
    tampilToast(`🏷️ ${totalLembar} label terkirim ke Bluetooth Laptop!`);
    return;
  }

  // Jalur 3: Browser HP Android via RawBT
  if (/Android/i.test(navigator.userAgent)) {
    let binStr = '';
    for (let i = 0; i < semuaBytes.length; i++) binStr += String.fromCharCode(semuaBytes[i]);
    window.location.href = `intent:base64,${btoa(binStr)}#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;`;
    tampilToast(`🏷️ Mencetak ${totalLembar} label (${daftarIdx.length} produk) via RawBT...`);
    return;
  }

  // Jalur 4: Browser Desktop / Safari
  const box = document.getElementById('areaStrukPrint');
  if (box) {
    box.innerHTML = htmlBrowserAll;
    window.print();
  }
}
