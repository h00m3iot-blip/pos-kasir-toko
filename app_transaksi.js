let metodeAktif = 'TUNAI';
let daftarSO = JSON.parse(localStorage.getItem('pos_sales_order') || '[]');

function bukaModalBayar() {
  if (keranjang.length === 0) return;
  const total = hitungTotalAkhirKeranjang();
  const idxM = Number(document.getElementById('selMemberAktif').value);
  const namaDefault = (idxM >= 0 && daftarMember[idxM]) ? daftarMember[idxM].nama : (window.__namaPelangganSO || '');

  tampilkanModalHTML(`
    <div class="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-md p-5 space-y-3">
      <div class="flex justify-between items-center border-b border-slate-700 pb-2">
        <h2 class="text-lg font-bold">Penyelesaian Pembayaran</h2>
        <button onclick="tutupModal()" class="text-xl font-bold">✕</button>
      </div>
      <div class="bg-slate-900 p-3 rounded-xl flex justify-between items-center">
        <span class="text-slate-400 text-sm">Total Tagihan:</span>
        <span class="text-2xl font-extrabold text-emerald-400">${fmtRp(total)}</span>
      </div>
      <div class="grid grid-cols-4 gap-1.5">
        <button onclick="pilihMetode('TUNAI')" id="btnMetTUNAI" class="met-btn bg-sky-600 font-bold py-2 rounded-xl text-xs">TUNAI</button>
        <button onclick="pilihMetode('QRIS')" id="btnMetQRIS" class="met-btn bg-slate-700 font-bold py-2 rounded-xl text-xs">QRIS</button>
        <button onclick="pilihMetode('SPLIT')" id="btnMetSPLIT" class="met-btn bg-slate-700 font-bold py-2 rounded-xl text-xs">SPLIT</button>
        <button onclick="pilihMetode('TEMPO')" id="btnMetTEMPO" class="met-btn bg-slate-700 font-bold py-2 rounded-xl text-xs">TEMPO</button>
      </div>
      <div id="boxTunai">
        <label id="lblInputUang" class="text-xs text-slate-400">Uang Diterima (Rp):</label>
        <input id="inpUangBayar" type="number" value="${total}" oninput="hitungKembalian()" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-2 text-xl font-bold mt-1" />
        <div id="boxUangCepat" class="grid grid-cols-4 gap-1.5 mt-2">
          <button onclick="document.getElementById('inpUangBayar').value=${total};hitungKembalian()" class="bg-slate-700 py-1.5 rounded-lg text-xs font-bold">Pas</button>
          <button onclick="document.getElementById('inpUangBayar').value=20000;hitungKembalian()" class="bg-slate-700 py-1.5 rounded-lg text-xs font-bold">20rb</button>
          <button onclick="document.getElementById('inpUangBayar').value=50000;hitungKembalian()" class="bg-slate-700 py-1.5 rounded-lg text-xs font-bold">50rb</button>
          <button onclick="document.getElementById('inpUangBayar').value=100000;hitungKembalian()" class="bg-slate-700 py-1.5 rounded-lg text-xs font-bold">100rb</button>
        </div>
        <div class="mt-2 flex justify-between bg-slate-900 px-3 py-2 rounded-lg text-sm">
          <span id="lblKetKembali" class="text-slate-400">Kembalian:</span>
          <span id="lblKembalian" class="font-bold text-amber-400">Rp 0</span>
        </div>
      </div>
      <div id="boxPelangganTempo" class="hidden space-y-2">
        <input id="inpNamaPelanggan" value="${escHtml(namaDefault)}" placeholder="Nama Pelanggan / Warung" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm" />
        <input id="inpJatuhTempo" type="date" class="w-full bg-slate-900 border border-slate-600 rounded-xl px-3 py-2 text-sm" />
      </div>
      <button onclick="prosesTransaksiSelesai()" class="w-full bg-emerald-600 hover:bg-emerald-500 font-bold py-3 rounded-xl text-base">✅ SELESAI & CETAK</button>
    </div>
  `);
  pilihMetode('TUNAI');
}

function pilihMetode(met) {
  metodeAktif = met;
  document.querySelectorAll('.met-btn').forEach(b => b.className = 'met-btn bg-slate-700 font-bold py-2 rounded-xl text-xs');
  document.getElementById('btnMet' + met).className = 'met-btn bg-sky-600 font-bold py-2 rounded-xl text-xs';
  document.getElementById('boxTunai').classList.toggle('hidden', met !== 'TUNAI' && met !== 'SPLIT');
  document.getElementById('boxUangCepat').classList.toggle('hidden', met !== 'TUNAI');
  document.getElementById('boxPelangganTempo').classList.toggle('hidden', met === 'TUNAI');
  document.getElementById('lblInputUang').textContent = (met === 'SPLIT') ? 'Nominal Bayar Tunai (Rp):' : 'Uang Diterima (Rp):';
  document.getElementById('lblKetKembali').textContent = (met === 'SPLIT') ? 'Sisa Bayar QRIS:' : 'Kembalian:';
  if (met === 'SPLIT') document.getElementById('inpUangBayar').value = '';
  hitungKembalian();
}

function hitungKembalian() {
  const total = hitungTotalAkhirKeranjang();
  const bayar = Number(document.getElementById('inpUangBayar')?.value || 0);
  const selisih = (metodeAktif === 'SPLIT') ? Math.max(0, total - bayar) : Math.max(0, bayar - total);
  const el = document.getElementById('lblKembalian');
  if (el) el.textContent = fmtRp(selisih);
}
function bunyikanNotifOrder(jumlahBaru, pelangganTerakhir) {
  // 1. Bunyi Bel Kasir "Ting-Tong" (Web Audio API - Gratis tanpa file suara)
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const nada = [880, 1174.66]; // Nada A5 -> D6 (Ting-Tong)
      nada.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.18);
        gain.gain.setValueAtTime(0.25, ctx.currentTime + idx * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.18);
        osc.stop(ctx.currentTime + idx * 0.18 + 0.45);
      });
    }
  } catch (e) {}

  // 2. Banner Notifikasi Mencolok di Atas Layar
  const lama = document.getElementById('bannerNotifSO');
  if (lama) lama.remove();

  const banner = document.createElement('div');
  banner.id = 'bannerNotifSO';
  banner.style.cssText = 'position:fixed; top:56px; left:50%; transform:translateX(-50%); background:#d97706; border:2px solid #fde047; color:#ffffff; padding:12px 18px; border-radius:14px; z-index:90; box-shadow:0 10px 25px rgba(0,0,0,0.6); display:flex; align-items:center; gap:12px; max-width:92%;';
  banner.innerHTML = `
    <div style="font-size:22px;">🔔</div>
    <div style="flex:1;">
      <div style="font-weight:800; font-size:13px;">ORDER BARU MASUK (${jumlahBaru} Pesanan)!</div>
      <div style="font-size:11px; color:#fef08a;">Pelanggan: ${escHtml(pelangganTerakhir)}</div>
    </div>
    <button onclick="document.getElementById('bannerNotifSO')?.remove(); bukaModalSalesOrder();" style="background:#16a34a; color:white; border:none; border-radius:8px; padding:7px 11px; font-weight:800; font-size:11px; cursor:pointer;">Proses</button>
    <button onclick="document.getElementById('bannerNotifSO')?.remove();" style="background:rgba(0,0,0,0.3); color:white; border:none; border-radius:8px; padding:7px 9px; font-weight:bold; font-size:11px; cursor:pointer;">✕</button>
  `;
  document.body.appendChild(banner);

  // 3. Notifikasi Sistem Browser (HP / Laptop)
  if ('Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification('🔔 Order Baru Masuk!', { body: `Pelanggan: ${pelangganTerakhir} (${jumlahBaru} pesanan baru)` });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }
}

async function prosesTransaksiSelesai() {
  const total = hitungTotalAkhirKeranjang();
  const totalModal = keranjang.reduce((a, b) => a + (b.hargaModal * b.qty), 0);
  const bayar = Number(document.getElementById('inpUangBayar')?.value || 0);
  const idxM = Number(document.getElementById('selMemberAktif').value);
  const member = (idxM >= 0 && daftarMember[idxM])
    ? daftarMember[idxM].nama
    : (document.getElementById('inpNamaPelanggan')?.value.trim() || window.__namaPelangganSO || 'Umum');

  if (metodeAktif === 'TUNAI' && bayar < total) { tampilToast('Uang pembayaran kurang!'); return; }
  if (metodeAktif === 'SPLIT' && (bayar <= 0 || bayar >= total)) { tampilToast('Nominal SPLIT tidak valid!'); return; }
  if (metodeAktif === 'TEMPO' && member === 'Umum') { tampilToast('Isi nama pelanggan untuk TEMPO!'); return; }

  const waktu = waktuSekarang();
  const idTrx = 'TRX-' + waktu.replace(/[-: ]/g, '').slice(4);
  const namaKasir = (typeof kasirAktif !== 'undefined' ? kasirAktif : 'Kasir 1');
  const rincian = keranjang.map(it => `${it.nama} (${it.qty})`).join(', ');
  const labelMet = (metodeAktif === 'SPLIT') ? `SPLIT (T:${bayar} Q:${total - bayar})` : metodeAktif;
  const isMemberResmi = (idxM >= 0 && daftarMember[idxM]);
  const poinBaru = (isMemberResmi && metodeAktif !== 'TEMPO' && sysCfg.nominalPerPoin > 0)
    ? Math.floor(total / sysCfg.nominalPerPoin)
    : 0;

  if (idxM >= 0 && daftarMember[idxM]) {
    const dipakai = Number(poinTerpakaiAktif || 0);
    const deltaPoin = poinBaru - dipakai;
    const deltaPiutang = (metodeAktif === 'TEMPO') ? total : 0;

    if (dipakai > 0) {
      daftarMember[idxM].poin = Math.max(0, Number(daftarMember[idxM].poin || 0) - dipakai);
    }
    daftarMember[idxM].poin += poinBaru;
    if (deltaPiutang > 0) {
      daftarMember[idxM].sisaPiutang = Number(daftarMember[idxM].sisaPiutang || 0) + deltaPiutang;
    }

    localStorage.setItem('pos_member', JSON.stringify(daftarMember));
    antreanCloud.push({
      tabel: 'Member',
      id_member: daftarMember[idxM].id,
      nama_member: daftarMember[idxM].nama,
      no_wa: daftarMember[idxM].noWA,
      level_harga: daftarMember[idxM].level,
      poin: daftarMember[idxM].poin,
      delta_poin: deltaPoin,
      limit_piutang: daftarMember[idxM].limitPiutang,
      sisa_piutang: daftarMember[idxM].sisaPiutang,
      delta_piutang: deltaPiutang
    });
    renderDropdownMember();
  }
  const subtotalKotor = keranjang.reduce((a, b) => a + Number(b.subtotal || 0), 0);
  const struk = {
    idTrx, waktu, kasir: namaKasir, member, metode: labelMet, items: [...keranjang],
    subtotalKotor,
    poinDipakai: Number(poinTerpakaiAktif || 0),
    potonganPoin: Number(potonganPoinAktif || 0),
    total,
    bayar: (metodeAktif === 'TUNAI') ? bayar : total,
    kembalian: (metodeAktif === 'TUNAI') ? Math.max(0, bayar - total) : 0,
    poin: poinBaru,
    totalPoin: (idxM >= 0 && daftarMember[idxM]) ? Number(daftarMember[idxM].poin || 0) : 0
  };

  strukTerakhir = struk;
  localStorage.setItem('pos_struk_terakhir', JSON.stringify(struk));
  riwayatTransaksi.push(struk);
  if (riwayatTransaksi.length > 100) riwayatTransaksi.shift();
  localStorage.setItem('pos_riwayat', JSON.stringify(riwayatTransaksi));

  antreanCloud.push({
    tabel: 'Penjualan', waktu, id_trx: idTrx, member, rincian,
    total, modal_hpp: Math.round(totalModal), laba_kotor: total - Math.round(totalModal), metode: labelMet
  });

  if (metodeAktif === 'SPLIT') {
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: idTrx, keterangan: `Penjualan SPLIT Tunai [${namaKasir}]`, kode_akun: '1-101', nama_akun: 'Kas Laci Tunai', debit: bayar, kredit: 0 });
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: idTrx, keterangan: `Penjualan SPLIT QRIS [${namaKasir}]`, kode_akun: '1-102', nama_akun: 'Bank / QRIS', debit: total - bayar, kredit: 0 });
  } else {
    const ak = metodeAktif === 'TUNAI' ? ['1-101', 'Kas Laci Tunai'] : (metodeAktif === 'QRIS' ? ['1-102', 'Bank / QRIS'] : ['1-103', 'Piutang Usaha']);
    antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: idTrx, keterangan: `Penjualan ${metodeAktif} [${namaKasir}]`, kode_akun: ak[0], nama_akun: ak[1], debit: total, kredit: 0 });
  }
  antreanCloud.push({ tabel: 'Jurnal', tanggal: waktu, no_bukti: idTrx, keterangan: `Penjualan ${metodeAktif} [${namaKasir}]`, kode_akun: '4-101', nama_akun: 'Pendapatan Penjualan', debit: 0, kredit: total });

  if (metodeAktif === 'TEMPO') {
    const hp = { tabel: 'Hutang_Piutang', waktu, jenis: 'PIUTANG', nama_pihak: member, total, dibayar: 0, sisa: total, jatuh_tempo: document.getElementById('inpJatuhTempo')?.value || '-', status: 'BELUM LUNAS' };
    daftarHutangPiutang.push(hp);
    localStorage.setItem('pos_hp', JSON.stringify(daftarHutangPiutang));
    antreanCloud.push(hp);
  }
  if (idSOAktif) {
    antreanCloud.push({
      tabel: 'UpdateStatusSO',
      id_order: idSOAktif,
      status: 'SELESAI',
      catatan_kirim: `Selesai dibayar di Kasir (${waktu})`
    });
    daftarSO = daftarSO.filter(x => x.id !== idSOAktif);
    simpanLokalSO();
    idSOAktif = '';
  }

  keranjang.forEach(it => {
    const p = daftarProduk.find(x => x.barcode === it.barcode);
    if (p) {
      p.stok = Number((p.stok - it.qty).toFixed(2));
      catatKartuStok(p.barcode, p.nama, 'KELUAR', -it.qty, p.stok, `Penjualan ${idTrx} (${member}) [${namaKasir}]`);
      antreanCloud.push({
        tabel: 'Produk', barcode: p.barcode, nama_produk: p.nama, satuan: p.satuan,
        harga_beli: p.beli, harga_jual: p.jual, harga_grosir: p.grosir, min_grosir: p.minGrosir,
        stok: p.stok, delta_stok: -Number(it.qty), kategori: p.kategori, tgl_expired: p.exp
      });
    }
  });


  localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
  updateBadgeAntrean();
  kosongkanKeranjang();
  renderProduk();
  tutupModal();

  if (typeof tampilkanModalTransaksiSukses === 'function') {
    tampilkanModalTransaksiSukses(struk);
  }

  try { await cetakStrukThermal(struk); } catch (e) { tampilToast('Tersimpan. Printer: ' + pesanBt(e)); }
  uploadAntreanCloud(false);
}

async function httpGetText(url) {
  const cap = window.Capacitor;
  if (cap?.isNativePlatform?.()) {
    const CapacitorHttp = cap.Plugins?.CapacitorHttp || cap.registerPlugin('CapacitorHttp');
    const res = await CapacitorHttp.get({ url, responseType: 'text' });
    return typeof res.data === 'string' ? res.data : String(res.data ?? '');
  }
  const res = await fetch(url);
  return await res.text();
}

let sedangUpload = false;
let waktuMulaiUpload = 0;

function segarkanTombolUpload() {
  const b = document.getElementById('btnUpload');
  if (b) {
    b.innerHTML = `☁️ UPLOAD (<span id="lblAntrean">${antreanCloud.length}</span>)`;
  }
  if (typeof updateBadgeAntrean === 'function') {
    updateBadgeAntrean();
  }
}

async function uploadAntreanCloud(dariTombolManual = false) {
  if (!cloudURL) {
    if (dariTombolManual) tampilToast('⚠️ URL Cloud belum diatur di Setting!');
    return;
  }

  if (antreanCloud.length === 0) {
    segarkanTombolUpload();
    if (dariTombolManual) tampilToast('✅ Semua data sudah tersinkron (0 antrean).');
    return;
  }

  if (sedangUpload && (Date.now() - waktuMulaiUpload > 10000)) {
    sedangUpload = false;
  }

  if (sedangUpload) {
    if (dariTombolManual) tampilToast('⏳ Sedang mengirim...');
    return;
  }

  if (!navigator.onLine) {
    segarkanTombolUpload();
    if (dariTombolManual) tampilToast('❌ Internet masih terputus! Data aman di antrean.');
    return;
  }

  sedangUpload = true;
  waktuMulaiUpload = Date.now();
  const btnUp = document.getElementById('btnUpload');
  if (btnUp) btnUp.innerHTML = `⏳ Mengirim (${antreanCloud.length})...`;

  try {
    const paketKirim = antreanCloud.slice(0, 30);

    // Wajib mode: 'no-cors' untuk POST ke Google Apps Script dari GitHub Pages
    await fetch(cloudURL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ batch: paketKirim })
    });

    // Jika fetch selesai tanpa error jaringan, paket berhasil masuk ke server Google
    antreanCloud.splice(0, paketKirim.length);
    localStorage.setItem('pos_antrean', JSON.stringify(antreanCloud));
    segarkanTombolUpload();

    if (dariTombolManual) {
      tampilToast(`✅ Terkirim ${paketKirim.length} data ke Google Sheets!`);
    }

    if (antreanCloud.length > 0) {
      sedangUpload = false;
      setTimeout(() => uploadAntreanCloud(false), 500);
      return;
    }
  } catch (e) {
    if (dariTombolManual) tampilToast('❌ Gagal kirim (koneksi terputus). Data tetap di antrean.');
  } finally {
    sedangUpload = false;
    segarkanTombolUpload();
  }
}

window.addEventListener('online', () => {
  if (antreanCloud.length > 0) {
    setTimeout(() => uploadAntreanCloud(false), 1500);
  }
});

async function tarikSemuaMasterCloud() {
  if (!cloudURL) { bukaModalSetting(); return; }
  try {
    // 1. Tarik Produk
    const textP = await httpGetText(`${cloudURL}?tabel=Produk`);
    const barisP = textP.trim().split(/\r?\n/).filter(l => l.split(';').length >= 8 && !l.startsWith('MBR;'));
    if (barisP.length > 0) {
      daftarProduk = barisP.map(b => {
        const c = b.split(';');
        return {
          barcode: (c[0] || '').trim(),
          nama: (c[1] || '').trim(),
          satuan: (c[2] || 'Pcs').trim(),
          beli: Number(c[3] || 0),
          jual: Number(c[4] || 0),
          grosir: Number(c[5] || 0),
          minGrosir: Number(c[6] || 0),
          stok: Number(c[7] || 0),
          kategori: (c[8] || 'Umum').trim(),
          exp: (c[9] || '-').trim()
        };
      }).filter(p => p.barcode && p.nama && Math.abs(p.beli) < 100000000);

      localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
      renderKategori();
      renderProduk();
    }

    // 2. Tarik Member
    const textM = await httpGetText(`${cloudURL}?tabel=Member`);
    const barisM = textM.trim().split(/\r?\n/).filter(l => l.includes(';'));
    if (barisM.length > 0) {
      daftarMember = barisM.map(b => {
        const c = b.split(';');
        return {
          id: (c[0] || '').trim(),
          nama: (c[1] || '').trim(),
          noWA: (c[2] || '-').trim(),
          level: (c[3] || 'ECER').trim(),
          poin: Number(c[4] || 0),
          limitPiutang: Number(c[5] || 0),
          sisaPiutang: Number(c[6] || 0)
        };
      }).filter(m => m.id && m.nama);
      localStorage.setItem('pos_member', JSON.stringify(daftarMember));
      renderDropdownMember();
    }

    // 3. Tarik Supplier
    const textS = await httpGetText(`${cloudURL}?tabel=Supplier`);
    const barisS = textS.trim().split(/\r?\n/).filter(l => l.includes(';'));
    if (barisS.length > 0) {
      daftarSupplier = barisS.map(b => {
        const c = b.split(';');
        return {
          id: (c[0] || '').trim(),
          nama: (c[1] || '').trim(),
          wa: (c[2] || '-').trim(),
          alamat: (c[3] || '-').trim()
        };
      }).filter(s => s.nama);
      localStorage.setItem('pos_supplier', JSON.stringify(daftarSupplier));
    }

    // 4. Tarik Hutang & Piutang Aktif (Hanya jika tidak ada antrean lokal tertunda)
    if (antreanCloud.length === 0) {
      const textHP = await httpGetText(`${cloudURL}?tabel=Hutang_Piutang`);
      const barisHP = textHP.trim().split(/\r?\n/).filter(l => l.includes('|') || l.includes(';'));
      if (barisHP.length > 0) {
        daftarHutangPiutang = barisHP.map(line => {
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

      // 5. Tarik Pengeluaran Terbaru & Gabungkan Tanpa Duplikat ID
      const textE = await httpGetText(`${cloudURL}?tabel=Pengeluaran`);
      const barisE = textE.trim().split(/\r?\n/).filter(l => l.includes('|'));
      if (barisE.length > 0) {
        const logLokal = JSON.parse(localStorage.getItem('pos_log_exp') || '[]');
        const petaExp = new Map();
        logLokal.forEach(x => petaExp.set(x.id || (x.waktu + x.ket), x));

        barisE.forEach(line => {
          const c = line.split('|');
          const idExp = (c[1] || '').trim() || (c[0] + c[2]);
          petaExp.set(idExp, {
            waktu: (c[0] || '').trim(),
            id: idExp,
            ket: (c[2] || '-').trim(),
            nominal: Number(c[3] || 0),
            sumber: (c[4] || 'KAS').trim(),
            kasir: 'Cloud'
          });
        });

        const hasilGabung = Array.from(petaExp.values())
          .sort((a, b) => String(a.waktu).localeCompare(String(b.waktu)))
          .slice(-200);
        localStorage.setItem('pos_log_exp', JSON.stringify(hasilGabung));
      }
    }

    tampilToast(`Sync berhasil (${daftarProduk.length} produk, ${daftarMember.length} member, ${daftarSupplier.length} supplier)`);
  } catch (e) {
    tampilToast('Gagal sync cloud.');
  }
}

function simpanLokalSO() {
  localStorage.setItem('pos_sales_order', JSON.stringify(daftarSO));
  const badge = document.getElementById('badgeSO');
  if (badge) {
    badge.textContent = daftarSO.length;
    badge.classList.toggle('hidden', daftarSO.length === 0);
  }
}

let sedangTarikSO = false;
let waktuMulaiTarikSO = 0;

async function tarikSalesOrderCloud() {
  if (!cloudURL) return;

  // Buka kunci otomatis jika koneksi sebelumnya menggantung lebih dari 12 detik
  if (sedangTarikSO && (Date.now() - waktuMulaiTarikSO > 12000)) {
    sedangTarikSO = false;
  }
  if (sedangTarikSO) return;

  sedangTarikSO = true;
  waktuMulaiTarikSO = Date.now();

  try {
    if (daftarMember.length === 0) {
      await tarikSemuaMasterCloud();
    }

    const text = await httpGetText(`${cloudURL}?tabel=Sales_Order`);
    const raw = text.trim();
    if (!raw || raw.startsWith('ERROR') || raw.startsWith('[[') || raw.startsWith('{')) {
      simpanLokalSO();
      return;
    }

    // Ingat semua ID pesanan yang pernah ditarik agar tidak pernah berbunyi dua kali
    const tersimpanId = JSON.parse(localStorage.getItem('pos_id_so_pernah_tarik') || '[]');
    window.__riwayatIdSOTerima = window.__riwayatIdSOTerima || new Set([
      ...tersimpanId.map(id => String(id).trim().toUpperCase()),
      ...daftarSO.map(x => String(x.id || '').trim().toUpperCase())
    ]);

    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 3);
    let adaBaru = 0;
    let pelangganBaruTerakhir = '';
    const kataMetode = ['TUNAI', 'QRIS', 'TEMPO', 'TRANSFER', 'TF', 'CASH', 'COD', 'SPLIT'];

    lines.forEach((line, idx) => {
      const sep = line.includes('|') ? '|' : (line.includes(';') ? ';' : '\t');
      const c = line.split(sep).map(s => s.trim());
      if (['id_so', 'waktu', 'id'].includes((c[0] || '').toLowerCase())) return;

      let idxRincian = c.findIndex(col => /\(\s*[\d.]+\s*\)/.test(col));
      if (idxRincian < 0) idxRincian = 4;

      const idBaru = c[0] || ('SO-' + Date.now() + '-' + idx);
      const idUpper = String(idBaru).trim().toUpperCase();
      const rincianBaru = c[idxRincian] || line;

      const kandidatSebelum = c.slice(1, idxRincian).filter(val =>
        val &&
        !kataMetode.includes(val.toUpperCase()) &&
        !/^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}/.test(val)
      );

      const kodeAtauNamaPelanggan = kandidatSebelum.length >= 2
        ? kandidatSebelum[kandidatSebelum.length - 1]
        : (kandidatSebelum[0] || 'Umum');
      const salesNama = kandidatSebelum.length >= 2 ? kandidatSebelum[0] : '-';

      const mbrObj = daftarMember.find(m =>
        String(m.id).toLowerCase().trim() === kodeAtauNamaPelanggan.toLowerCase().trim() ||
        String(m.nama).toLowerCase().trim() === kodeAtauNamaPelanggan.toLowerCase().trim()
      );
      const namaPelangganTampil = mbrObj ? mbrObj.nama : kodeAtauNamaPelanggan;
      const metodeKetemu = c.find(val => kataMetode.includes(val.toUpperCase())) || 'TUNAI';

      const sudahAda = window.__riwayatIdSOTerima.has(idUpper) || daftarSO.some(x => String(x.id || '').trim().toUpperCase() === idUpper);
      if (!sudahAda) {
        window.__riwayatIdSOTerima.add(idUpper);
        daftarSO.push({
          id: idBaru,
          sales: salesNama,
          kodePelanggan: kodeAtauNamaPelanggan,
          pelanggan: namaPelangganTampil,
          rincian: rincianBaru,
          total: Number(String(c[idxRincian + 1] || '0').replace(/[^\d.-]/g, '')) || 0,
          metode: metodeKetemu.toUpperCase()
        });
        adaBaru++;
        pelangganBaruTerakhir = namaPelangganTampil;
      }
    });

    // Simpan daftar ID yang sudah pernah diterima (maksimal 200 terakhir agar ringan)
    localStorage.setItem('pos_id_so_pernah_tarik', JSON.stringify([...window.__riwayatIdSOTerima].slice(-200)));

    simpanLokalSO();
    if (adaBaru > 0) {
      bunyikanNotifOrder(adaBaru, pelangganBaruTerakhir);
    }
  } catch (e) {
    console.error('Gagal tarik SO:', e);
  } finally {
    sedangTarikSO = false;
  }
}

async function bukaModalSalesOrder() {
  tampilkanModalHTML(`
    <div style="background:#1e293b; border:2px solid #475569; border-radius:16px; width:95%; max-width:720px; max-height:85vh; display:flex; flex-direction:column; padding:18px; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:10px;">
        <h2 style="font-size:17px; font-weight:800; color:#fbbf24;">📋 Inbox Sales Order (Tersimpan di Tablet)</h2>
        <div style="display:flex; gap:8px;">
          <button onclick="tarikSalesOrderCloud().then(renderIsiModalSO)" style="background:#0284c7; color:white; border:none; border-radius:8px; padding:5px 11px; font-weight:bold; font-size:12px;">🔄 Cek Pesanan Baru</button>
          <button onclick="tutupModal()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:5px 11px; font-weight:bold;">✕</button>
        </div>
      </div>
      <div id="boxListSO" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px;"></div>
    </div>
  `);

  renderIsiModalSO();
  await tarikSalesOrderCloud();
  renderIsiModalSO();
}

function renderIsiModalSO() {
  const box = document.getElementById('boxListSO');
  if (!box) return;

  if (daftarSO.length === 0) {
    box.innerHTML = '<p style="color:#94a3b8; text-align:center; padding:28px; font-size:13px;">Inbox Sales Order kosong. Belum ada pesanan baru dari tim sales.</p>';
    return;
  }

  box.innerHTML = daftarSO.map((so, i) => {
    const sedangAktif = (typeof idSOAktif !== 'undefined' && idSOAktif && idSOAktif === so.id);
    return `
      <div style="background:#0f172a; border:1.5px solid ${sedangAktif ? '#f59e0b' : '#334155'}; border-radius:12px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <div style="min-w-0; flex:1;">
          <div style="font-weight:800; font-size:14px; color:#ffffff;">
            ${escHtml(so.pelanggan)} <span style="font-size:11px; color:#fbbf24;">(Sales: ${escHtml(so.sales)})</span>
            ${sedangAktif ? `<span style="background:#f59e0b; color:#0f172a; font-size:10px; padding:1px 6px; border-radius:5px; margin-left:4px;">⏳ Di Layar Kasir</span>` : ''}
          </div>
          <div style="font-size:12px; color:#cbd5e1; margin-top:4px; line-height:1.4;">${escHtml(so.rincian)}</div>
          <div style="font-size:13px; font-weight:800; color:#34d399; margin-top:6px;">${fmtRp(so.total)} • ${escHtml(so.metode)}</div>
        </div>
        <div style="display:flex; gap:6px; flex-shrink:0;">
          <button onclick="prosesSalesOrderKeKeranjang(${i})" style="background:#16a34a; color:white; border:none; border-radius:10px; padding:10px 12px; font-weight:800; font-size:12px; cursor:pointer;">
            ➡️ Proses ke Kasir
          </button>
          <button onclick="tolakSalesOrder(${i})" style="background:#7f1d1d; color:#fecaca; border:none; border-radius:10px; padding:10px; font-weight:bold; font-size:12px; cursor:pointer;">
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function tolakSalesOrder(idx) {
  const so = daftarSO[idx];
  if (!so) return;
  const idTarget = String(so.id || so.id_order || '').trim();

  if (idTarget) {
    antreanCloud.push({
      tabel: 'UpdateStatusSO',
      id_order: idTarget,
      status: 'DIBATALKAN',
      catatan_kirim: `Ditolak / Dihapus Kasir (${waktuSekarang()})`
    });
    if (typeof segarkanTombolUpload === 'function') segarkanTombolUpload();
    uploadAntreanCloud(false);
  }

  if (typeof idSOAktif !== 'undefined' && idSOAktif === idTarget) {
    idSOAktif = '';
  }

  daftarSO.splice(idx, 1);
  simpanLokalSO();
  renderIsiModalSO();
  tampilToast(`🗑️ Order ${escHtml(so.pelanggan)} dibatalkan.`);
}


function prosesSalesOrderKeKeranjang(idx) {
  const so = daftarSO[idx];
  if (!so) return;

  kosongkanKeranjang();
  idSOAktif = so.id;

  const kodeCari = String(so.kodePelanggan || so.pelanggan || '').toLowerCase().trim();
  const idxMember = daftarMember.findIndex(m =>
    String(m.id).toLowerCase().trim() === kodeCari ||
    String(m.nama).toLowerCase().trim() === kodeCari
  );

  const namaAsli = (idxMember >= 0 && daftarMember[idxMember]) ? daftarMember[idxMember].nama : so.pelanggan;
  window.__namaPelangganSO = namaAsli;

  const selM = document.getElementById('selMemberAktif');
  if (selM) {
    // Hapus opsi SO sementara sebelumnya jika ada
    const opsiLama = selM.querySelector('option[value="SO_TEMP"]');
    if (opsiLama) opsiLama.remove();

    if (idxMember >= 0) {
      selM.value = String(idxMember);
      pilihMemberKeranjang();
    } else {
      // Tambahkan nama pelanggan SO ke dropdown agar langsung terpilih di atas keranjang
      const opt = document.createElement('option');
      opt.value = 'SO_TEMP';
      opt.textContent = `${namaAsli} (Pelanggan SO)`;
      selM.appendChild(opt);
      selM.value = 'SO_TEMP';
      potonganPoinAktif = 0;
      document.getElementById('boxInfoPoin')?.classList.add('hidden');
      hitungUlangSemuaHarga();
    }
  }


  const boxSO = document.getElementById('boxPelangganSO');
  const lblSO = document.getElementById('lblNamaPelangganSO');
  if (boxSO && lblSO) {
    lblSO.textContent = `${namaAsli} (${so.sales})`;
    boxSO.classList.remove('hidden');
  }

  let jumlahMasuk = 0;
  const bagianItem = so.rincian.split(/,|\n/);

  bagianItem.forEach(part => {
    const teks = part.trim();
    if (!teks) return;

    let m = teks.match(/^(.*?)\(\s*([\d.]+)(?:\s*@\s*([\d.]+))?\s*\)$/);
    if (!m) {
      const m2 = teks.match(/^([\d.]+)\s*x\s*(.+)$/i);
      if (m2) m = [teks, m2[2], m2[1], ''];
    }

    const namaRaw = m ? m[1].trim() : teks;
    const qty = m ? (Number(m[2]) || 1) : 1;
    const hargaNego = (m && m[3]) ? Number(m[3]) : 0;
    const namaCari = namaRaw.toLowerCase().replace(/\s+/g, ' ');

    let prod = daftarProduk.find(p => p.nama.toLowerCase().trim().replace(/\s+/g, ' ') === namaCari);
    if (!prod) {
      prod = daftarProduk.find(p => p.nama.toLowerCase().includes(namaCari) || namaCari.includes(p.nama.toLowerCase()));
    }

    if (prod) {
      const hrg = hargaNego > 0 ? hargaNego : hitungHargaItem(prod, qty);
      keranjang.push({
        barcode: prod.barcode,
        nama: prod.nama,
        qty: qty,
        hargaSatuan: hrg,
        hargaModal: prod.beli,
        subtotal: Math.round((qty * hrg) / 100) * 100
      });
      jumlahMasuk++;
    } else if (namaRaw.length > 0) {
      const hrgManual = hargaNego > 0 ? hargaNego : Math.round(so.total / Math.max(1, qty));
      keranjang.push({
        barcode: 'MANUAL-' + Date.now() + jumlahMasuk,
        nama: namaRaw,
        qty: qty,
        hargaSatuan: hrgManual,
        hargaModal: 0,
        subtotal: Math.round((qty * hrgManual) / 100) * 100
      });
      jumlahMasuk++;
    }
  });

  //daftarSO.splice(idx, 1);
  simpanLokalSO();

  renderKeranjang();
  tutupModal();
  tampilToast(`✅ ${jumlahMasuk} item pesanan ${namaAsli} masuk ke keranjang!`);
}
// === AUTO-SYNC SINKRONISASI MULTI-PERANGKAT (PRODUK & MEMBER) SETIAP 2 MENIT ===
setInterval(async () => {
  if (!cloudURL || !navigator.onLine || sedangUpload) return;
  // Jangan tarik data jika masih ada antrean lokal yang belum terkirim
  if (antreanCloud.length > 0) {
    uploadAntreanCloud(false);
    return;
  }
  try {
    // 1. Tarik pembaruan stok & harga Produk
    const textP = await httpGetText(`${cloudURL}?tabel=Produk`);
    const barisP = textP.trim().split(/\r?\n/).filter(l => l.split(';').length >= 8 && !l.startsWith('MBR;'));

    if (barisP.length > 0) {
      daftarProduk = barisP.map(b => {
        const c = b.split(';');
        return {
          barcode: (c[0] || '').trim(), nama: (c[1] || '').trim(), satuan: (c[2] || 'Pcs').trim(),
          beli: Number(c[3] || 0), jual: Number(c[4] || 0), grosir: Number(c[5] || 0),
          minGrosir: Number(c[6] || 0), stok: Number(c[7] || 0), kategori: (c[8] || 'Umum').trim(), exp: (c[9] || '-').trim()
        };
      }).filter(p => p.barcode && p.nama && Math.abs(p.beli) < 100000000);
      localStorage.setItem('pos_produk', JSON.stringify(daftarProduk));
      renderProduk();
    }

    // 2. Tarik pembaruan poin & piutang Member
    const textM = await httpGetText(`${cloudURL}?tabel=Member`);
    const barisM = textM.trim().split(/\r?\n/).filter(l => l.split(';').length >= 5);
    if (barisM.length > 0) {
      daftarMember = barisM.map(b => {
        const c = b.split(';');
        return {
          id: (c[0] || '').trim(), nama: (c[1] || '').trim(), noWA: (c[2] || '-').trim(),
          level: (c[3] || 'Umum').trim(), poin: Number(c[4] || 0),
          limitPiutang: Number(c[5] || 0), sisaPiutang: Number(c[6] || 0)
        };
      }).filter(m => m.id && m.nama);
      localStorage.setItem('pos_member', JSON.stringify(daftarMember));
      if (typeof renderDropdownMember === 'function') renderDropdownMember();
    }

    // 3. Tarik pembaruan daftar Supplier
    const textS = await httpGetText(`${cloudURL}?tabel=Supplier`);
    const barisS = textS.trim().split(/\r?\n/).filter(l => l.includes(';'));
    if (barisS.length > 0) {
      daftarSupplier = barisS.map(b => {
        const c = b.split(';');
        return {
          id: (c[0] || '').trim(),
          nama: (c[1] || '').trim(),
          wa: (c[2] || '-').trim(),
          alamat: (c[3] || '-').trim()
        };
      }).filter(s => s.nama);
      localStorage.setItem('pos_supplier', JSON.stringify(daftarSupplier));
    }
  } catch (e) {}
}, 120000);
