let antreanSO = JSON.parse(localStorage.getItem('so_antrean') || '[]');
let peranSO = localStorage.getItem('so_peran') || 'SALES';
let pinSales = localStorage.getItem('so_pin_sales') || '';
let cloudUrlSO = localStorage.getItem('so_cloud_url') || localStorage.getItem('pos_cloud_url') || '';
let namaSales = localStorage.getItem('so_nama_sales') || 'Sales 1';
let produkSO = JSON.parse(localStorage.getItem('so_produk') || '[]');
let memberSO = JSON.parse(localStorage.getItem('so_member') || '[]');
let riwayatSO = JSON.parse(localStorage.getItem('so_riwayat') || '[]');
let keranjangSO = [];
let koordinatGps = '-';

const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtRp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');

function toast(msg) {
  const el = document.getElementById('toastSO');
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 2600);
}

function waktuNow() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function pindahTabSales(idTab) {
  ['tabOrder', 'tabPelanggan', 'tabRiwayat', 'tabSetting'].forEach(t => {
    document.getElementById(t).classList.toggle('hidden', t !== idTab);
    const nav = document.getElementById('nav-' + t);
    if (nav) {
      nav.classList.toggle('text-amber-400', t === idTab);
      nav.classList.toggle('text-slate-400', t !== idTab);
    }
  });
  if (idTab === 'tabRiwayat') { renderRiwayatSO(); sinkronStatusRiwayatSO(false); }
}

function ambilLokasiGPS(tampilNotif = false) {
  const lbl = document.getElementById('lblStatusGps');
  if (peranSO === 'TOKO') {
    koordinatGps = 'TOKO';
    if (lbl) lbl.textContent = '🏪 Mode Toko';
    if (tampilNotif) toast('🏪 Mode Petugas Toko aktif (GPS dimatikan).');
    return;
  }
  if (!navigator.geolocation) {
    if (lbl) lbl.textContent = '📍 GPS Tidak Didukung';
    return;
  }
  if (lbl) lbl.textContent = '📍 Mencari GPS...';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      koordinatGps = `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
      if (lbl) lbl.textContent = '📍 GPS Terkunci';
      if (tampilNotif) toast(`📍 Lokasi terkunci: ${koordinatGps}`);
    },
    () => {
      navigator.geolocation.getCurrentPosition(
        (pos2) => {
          koordinatGps = `${pos2.coords.latitude.toFixed(6)},${pos2.coords.longitude.toFixed(6)}`;
          if (lbl) lbl.textContent = '📍 GPS Terkunci';
          if (tampilNotif) toast(`📍 Lokasi terkunci: ${koordinatGps}`);
        },
        () => {
          if (lbl) lbl.textContent = '📍 GPS Off (Ketuk)';
          if (tampilNotif) toast('⚠️ Aktifkan Lokasi (GPS) di HP & izinkan browser.');
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
      );
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
  );
}

async function sinkronMasterSales(notif = false) {
  if (!cloudUrlSO || !pinSales) { pindahTabSales('tabSetting'); return; }
  if (notif) toast('⏳ Menyinkronkan katalog & member...');
  const authQ = `&mode=sales&sales=${encodeURIComponent(namaSales)}&pin=${encodeURIComponent(pinSales)}`;

  try {
    const resP = await fetch(`${cloudUrlSO}?tabel=Produk${authQ}`);
    const txtP = await resP.text();
    if (txtP.trim() === 'ERR_AKSES_DITOLAK') {
      produkSO = []; memberSO = []; keranjangSO = []; riwayatSO = [];
      localStorage.removeItem('so_produk');
      localStorage.removeItem('so_member');
      localStorage.removeItem('so_riwayat');
      isiDropdownMemberSO();
      renderKatalogSO();
      renderRiwayatSO();
      hitungUlangKeranjangSO();
      toast('🚫 AKSES DITOLAK! PIN salah atau akun dinonaktifkan Owner.');
      pindahTabSales('tabSetting');
      return;
    }


    const barisP = txtP.trim().split(/\r?\n/).filter(l => l.split(';').length >= 8);
    if (barisP.length > 0) {
      produkSO = barisP.map(b => {
        const c = b.split(';');
        return {
          barcode: (c[0] || '').trim(), nama: (c[1] || '').trim(), satuan: (c[2] || 'Pack').trim(),
          beli: Number(c[3] || 0), jual: Number(c[4] || 0), grosir: Number(c[5] || 0),
          minGrosir: Number(c[6] || 1), stok: Number(c[7] || 0), kategori: (c[8] || 'Umum').trim()
        };
      }).filter(p => p.barcode && p.nama);
      localStorage.setItem('so_produk', JSON.stringify(produkSO));
    }

    const resM = await fetch(`${cloudUrlSO}?tabel=Member${authQ}`);
    const txtM = await resM.text();
    const barisM = txtM.trim().split(/\r?\n/).filter(l => l.split(';').length >= 5);
    if (barisM.length > 0) {
      memberSO = barisM.map(b => {
        const c = b.split(';');
        return {
          id: (c[0] || '').trim(), nama: (c[1] || '').trim(), noWA: (c[2] || '-').trim(),
          level: (c[3] || 'Umum').trim(), poin: Number(c[4] || 0),
          limitPiutang: Number(c[5] || 0), sisaPiutang: Number(c[6] || 0)
        };
      }).filter(m => m.id && m.nama);
      localStorage.setItem('so_member', JSON.stringify(memberSO));
    }

    // Tarik PIN Owner terbaru dari cloud agar kunci URL selalu sinkron dengan aplikasi utama
    try {
      const resPO = await fetch(`${cloudUrlSO}?tabel=Pin_Owner`);
      const txtPO = (await resPO.text()).trim();
      if (txtPO && txtPO.length >= 4 && !txtPO.startsWith('ERR')) {
        localStorage.setItem('so_pin_owner', txtPO);
      }
    } catch (ePO) {}

    isiDropdownMemberSO();
    isiKategoriSO();
    renderKatalogSO();
    if (notif) toast(`✅ Berhasil sync ${produkSO.length} produk!`);
  } catch (e) {
    if (notif) toast('⚠️ Gagal sync, memakai data offline.');
  }
}

function isiDropdownMemberSO() {
  const sel = document.getElementById('selMemberSO');
  sel.innerHTML = '<option value="-1">-- Pelanggan Baru / Non-Member --</option>' +
    memberSO.map((m, i) => `<option value="${i}">${esc(m.nama)} [${esc(m.level)}]</option>`).join('');
}

function pilihMemberSO() {
  const idx = Number(document.getElementById('selMemberSO').value);
  const box = document.getElementById('boxDetailLimitMember');
  const inpWa = document.getElementById('inpWaPelangganSO');
  if (idx >= 0 && memberSO[idx]) {
    const m = memberSO[idx];
    box.innerHTML = `Level: <b class="text-sky-300">${esc(m.level)}</b> • Limit: <b>${fmtRp(m.limitPiutang)}</b> • Sisa Piutang: <b class="text-amber-300">${fmtRp(m.sisaPiutang)}</b>`;
    if (m.noWA && m.noWA !== '-') inpWa.value = m.noWA;
  } else {
    box.innerHTML = 'Level Harga: <b>Umum / Ecer</b>';
  }
  updateRingkasanPelanggan();
  hitungUlangKeranjangSO();
  renderKatalogSO();
}

function updateRingkasanPelanggan() {
  const idx = Number(document.getElementById('selMemberSO').value);
  const namaBaru = document.getElementById('inpNamaTokoBaru').value.trim();
  const metode = document.getElementById('selMetodeSO').value;
  const namaTampil = (idx >= 0 && memberSO[idx]) ? memberSO[idx].nama : (namaBaru || 'Pelanggan Umum (Ecer)');
  document.getElementById('lblPelangganAktifRingkas').textContent = namaTampil;
  document.getElementById('lblMetodeRingkas').textContent = metode;
}

function isiKategoriSO() {
  const kats = [...new Set(produkSO.map(p => p.kategori).filter(Boolean))];
  document.getElementById('selKatSO').innerHTML = '<option value="">Semua</option>' +
    kats.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
}

function hitungHargaItemSO(p, qty) {
  const idxM = Number(document.getElementById('selMemberSO').value);
  const mbr = idxM >= 0 ? memberSO[idxM] : null;
  const isGrosirLevel = mbr && /grosir|reseller|agen/i.test(mbr.level);
  if (Number(p.grosir || 0) > 0 && (isGrosirLevel || qty >= Number(p.minGrosir || 1))) {
    return Number(p.grosir);
  }
  return Number(p.jual);
}

function renderKatalogSO() {
  const q = document.getElementById('inpCariSO').value.toLowerCase().trim();
  const kat = document.getElementById('selKatSO').value;
  const box = document.getElementById('boxKatalogSO');
  const list = produkSO.filter(p => (!kat || p.kategori === kat) && (!q || p.nama.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q)));

  if (list.length === 0) {
    box.innerHTML = '<div style="grid-column: span 2; text-align:center; color:#94a3b8; font-size:12px; padding:24px 0;">Produk tidak ditemukan. Klik 🔄 Sync di kanan atas.</div>';
    return;
  }

  box.innerHTML = list.slice(0, 40).map(p => {
    const item = keranjangSO.find(k => k.barcode === p.barcode);
    const qtySkrg = item ? item.qty : 0;
    const hrgTampil = hitungHargaItemSO(p, Math.max(1, qtySkrg));
    return `
      <div style="border-color:${qtySkrg > 0 ? '#f59e0b' : '#334155'} !important;">
        <div>
          <div style="font-weight:700; font-size:12.5px; color:#ffffff; line-height:1.3; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; min-height:32px;">
            ${esc(p.nama)}
          </div>
          <div style="font-size:13px; color:#34d399; font-weight:800; margin-top:4px;">
            ${fmtRp(hrgTampil)} <span style="color:#94a3b8; font-size:10px; font-weight:400;">/${esc(p.satuan)}</span>
          </div>
          <div style="font-size:10px; color:#94a3b8; margin-top:2px;">
            Stok: <b style="color:${p.stok <= 5 ? '#fb7185' : '#e2e8f0'};">${p.stok}</b>
            ${item && item.kunciNominal ? `<br/><span style="color:#fbbf24; font-weight:bold;">Nominal: ${fmtRp(item.subtotal)}</span>` : (p.grosir > 0 ? `<br/><span style="color:#7dd3fc;">Grosir: ${fmtRp(p.grosir)} (≥${p.minGrosir})</span>` : '')}
          </div>
        </div>
        <div style="display:flex; align-items:center; justify-content:space-between; gap:4px; border-top:1px solid #1e293b; padding-top:6px;">
          ${qtySkrg > 0
            ? `<button onclick="ubahQtySO('${esc(p.barcode)}', -1)" style="background:#dc2626; width:28px; height:30px; border-radius:8px; font-weight:800;">-</button>
               <span style="font-weight:800; font-size:12px; color:#fbbf24;">${qtySkrg}</span>
               <button onclick="ubahQtySO('${esc(p.barcode)}', 1)" style="background:#0284c7; width:28px; height:30px; border-radius:8px; font-weight:800;">+</button>
               <button onclick="bukaModalNominalSO('${esc(p.barcode)}')" style="background:#059669; padding:0 7px; height:30px; border-radius:8px; font-weight:800; font-size:11px;">Rp</button>`
            : `<button onclick="ubahQtySO('${esc(p.barcode)}', 1)" style="background:#0284c7; flex:1; height:30px; border-radius:8px; font-weight:700; font-size:11px;">+ Tambah</button>
               <button onclick="bukaModalNominalSO('${esc(p.barcode)}')" style="background:#059669; padding:0 9px; height:30px; border-radius:8px; font-weight:800; font-size:11px;">Rp</button>`
          }
        </div>
      </div>
    `;
  }).join('');
}

function ubahQtySO(barcode, delta) {
  const p = produkSO.find(x => x.barcode === barcode);
  if (!p) return;
  const idx = keranjangSO.findIndex(x => x.barcode === barcode);
  if (idx === -1 && delta > 0) {
    const hrg = hitungHargaItemSO(p, 1);
    keranjangSO.push({ barcode: p.barcode, nama: p.nama, satuan: p.satuan, qty: 1, harga: hrg, subtotal: hrg, kunciNominal: false });
  } else if (idx >= 0) {
    keranjangSO[idx].kunciNominal = false;
    keranjangSO[idx].qty = Number((keranjangSO[idx].qty + delta).toFixed(2));
    if (keranjangSO[idx].qty <= 0) keranjangSO.splice(idx, 1);
  }
  hitungUlangKeranjangSO();
  renderKatalogSO();
}

function hitungUlangKeranjangSO() {
  let tot = 0, jml = 0;
  keranjangSO.forEach(it => {
    const p = produkSO.find(x => x.barcode === it.barcode);
    if (!it.kunciNominal) {
      if (p) it.harga = hitungHargaItemSO(p, it.qty);
      it.subtotal = Math.round(it.qty * it.harga);
    }
    tot += it.subtotal;
    jml += 1;
  });
  document.getElementById('lblJmlItemSO').textContent = jml;
  document.getElementById('lblTotalSO').textContent = fmtRp(tot);
  const bar = document.getElementById('barKeranjangSO');
  bar.classList.toggle('hidden', keranjangSO.length === 0);
  bar.classList.toggle('flex', keranjangSO.length > 0);
}

function tutupModalSO() {
  document.getElementById('modalSO').classList.add('hidden');
  document.getElementById('modalSO').classList.remove('flex');
}

function bukaModalSO(html) {
  document.getElementById('modalSOContent').innerHTML = html;
  document.getElementById('modalSO').classList.remove('hidden');
  document.getElementById('modalSO').classList.add('flex');
}

function cekStatusLimitPiutangSO(totalOrder) {
  const metode = document.getElementById('selMetodeSO')?.value || 'TUNAI';
  if (metode !== 'TEMPO') return { over: false, blokir: false, pesan: '' };

  const idxM = Number(document.getElementById('selMemberSO')?.value ?? -1);
  if (idxM < 0 || !memberSO[idxM]) {
    return {
      over: true,
      blokir: true,
      pesan: '⛔ Pelanggan Non-Member tidak memiliki limit kredit. Ubah metode ke TUNAI / QRIS atau pilih member terdaftar.'
    };
  }

  const m = memberSO[idxM];
  const limit = Number(m.limitPiutang || 0);
  const sisa = Number(m.sisaPiutang || 0);
  const totalPiutangBaru = sisa + Number(totalOrder || 0);

  if (limit > 0 && totalPiutangBaru > limit) {
    const lebih = totalPiutangBaru - limit;
    return {
      over: true,
      blokir: true,
      pesan: `⚠️ OVER-LIMIT PIUTANG! Limit ${esc(m.nama)}: ${fmtRp(limit)}, Piutang lama: ${fmtRp(sisa)}, Order ini: ${fmtRp(totalOrder)} (Melebihi limit sebesar ${fmtRp(lebih)}).`
    };
  }

  return { over: false, blokir: false, pesan: '' };
}

function bukaKeranjangSO() {
  if (keranjangSO.length === 0) {
    tutupModalSO();
    return;
  }
  const tot = keranjangSO.reduce((a, b) => a + Number(b.subtotal || 0), 0);
  const cekLimit = (typeof cekStatusLimitPiutangSO === 'function')
    ? cekStatusLimitPiutangSO(tot)
    : { over: false, blokir: false, pesan: '' };

  bukaModalSO(`
    <div style="background:#1e293b; border:2px solid ${cekLimit.over ? '#f43f5e' : '#f59e0b'}; border-radius:18px; width:100%; max-width:440px; max-height:82dvh; padding:16px; display:flex; flex-direction:column; gap:10px; color:#f8fafc; overflow:hidden;">
      
      <!-- Header Modal -->
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px; flex-shrink:0;">
        <h3 style="font-size:15px; font-weight:800; color:#fcd34d;">📋 Konfirmasi & Edit Order</h3>
        <div style="display:flex; gap:6px; align-items:center;">
          <button type="button" onclick="kosongkanKeranjangSO()" style="background:#991b1b; color:#fecaca; border:1px solid #ef4444; padding:4px 9px; border-radius:7px; font-weight:800; font-size:11px; cursor:pointer;">🗑️ Kosongkan</button>
          <button type="button" onclick="tutupModalSO()" style="background:#dc2626; color:white; border:none; border-radius:7px; padding:4px 10px; font-weight:bold; cursor:pointer;">✕</button>
        </div>
      </div>

      <!-- Daftar Item yang Bisa Di-scroll -->
      <div style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px; min-height:60px;">
        ${keranjangSO.map((it, idx) => `
          <div style="background:#0f172a; border:1px solid #334155; padding:10px; border-radius:11px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div style="min-w-0; flex:1;">
              <div style="font-weight:700; font-size:13px; color:#ffffff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(it.nama)}</div>
              <div style="font-size:11px; color:#94a3b8;">${fmtRp(it.harga)} / ${esc(it.satuan)}</div>
              <div style="font-weight:800; font-size:12.5px; color:#34d399; margin-top:2px;">${fmtRp(it.subtotal)}</div>
            </div>
            <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
              <button type="button" onclick="ubahQtyDariKonfirmasiSO('${esc(it.barcode)}', -1)" style="background:#dc2626; color:white; border:none; width:28px; height:28px; border-radius:7px; font-weight:800; cursor:pointer;">-</button>
              <input type="number" step="0.01" value="${it.qty}" onchange="setQtyManualKonfirmasiSO(${idx}, this.value)"
                style="width:52px; text-align:center; background:#1e293b; border:1px solid #475569; border-radius:7px; padding:4px; font-weight:800; color:#fbbf24; font-size:12px;" />
              <button type="button" onclick="ubahQtyDariKonfirmasiSO('${esc(it.barcode)}', 1)" style="background:#0284c7; color:white; border:none; width:28px; height:28px; border-radius:7px; font-weight:800; cursor:pointer;">+</button>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Peringatan Limit Piutang Jika Over -->
      ${cekLimit.over ? `
        <div style="background:rgba(225,29,72,0.18); border:1px solid #f43f5e; color:#fda4af; border-radius:10px; padding:9px; font-size:11.5px; font-weight:700; line-height:1.4; flex-shrink:0;">
          ${cekLimit.pesan}
        </div>
      ` : ''}

      <!-- Total & Tombol Kirim Terkunci di Bawah -->
      <div style="border-top:1px solid #334155; padding-top:8px; display:flex; justify-content:space-between; align-items:center; font-size:15px; font-weight:800; flex-shrink:0;">
        <span>TOTAL ORDER:</span><span style="color:#fbbf24;">${fmtRp(tot)}</span>
      </div>
      ${cekLimit.blokir
        ? `<button type="button" onclick="tutupModalSO(); pindahTabSales('tabPelanggan');" style="width:100%; background:#e11d48; color:white; border:none; border-radius:11px; padding:12px; font-weight:800; font-size:13px; cursor:pointer; flex-shrink:0;">
             🔄 Ubah Metode ke TUNAI / QRIS
           </button>`
        : `<button type="button" onclick="kirimOrderSekarang()" style="width:100%; background:#059669; color:white; border:none; border-radius:11px; padding:12px; font-weight:800; font-size:13px; cursor:pointer; flex-shrink:0;">
             🚀 KIRIM ORDER KE TOKO & CLOUD
           </button>`
      }
    </div>
  `);
}
function kosongkanKeranjangSO() {
  keranjangSO = [];
  hitungUlangKeranjangSO();
  renderKatalogSO();
  tutupModalSO();
  toast('🗑️ Keranjang order dikosongkan.');
}

function ubahQtyDariKonfirmasiSO(barcode, delta) {
  ubahQtySO(barcode, delta);
  if (keranjangSO.length > 0) bukaKeranjangSO();
  else tutupModalSO();
}

function setQtyManualKonfirmasiSO(idx, val) {
  const q = Number(val || 0);
  if (!keranjangSO[idx]) return;
  if (q <= 0) {
    keranjangSO.splice(idx, 1);
  } else {
    keranjangSO[idx].kunciNominal = false;
    keranjangSO[idx].qty = Number(q.toFixed(3));
  }
  hitungUlangKeranjangSO();
  renderKatalogSO();
  if (keranjangSO.length > 0) bukaKeranjangSO();
  else tutupModalSO();
}

async function kirimOrderSekarang() {
  try {
    if (!pinSales) {
      tutupModalSO();
      toast('⚠️ Isi PIN Keamanan Sales dulu di tab Setting!');
      pindahTabSales('tabSetting');
      return;
    }

    if (!keranjangSO || keranjangSO.length === 0) {
      toast('⚠️ Keranjang order masih kosong!');
      return;
    }

    const idxM = Number(document.getElementById('selMemberSO')?.value ?? -1);
    const namaBaru = (document.getElementById('inpNamaTokoBaru')?.value || '').trim();
    const pelanggan = (idxM >= 0 && memberSO[idxM]) ? memberSO[idxM].nama : (namaBaru || 'Pelanggan Umum');
    const metode = document.getElementById('selMetodeSO')?.value || 'TUNAI';
    const noWa = (document.getElementById('inpWaPelangganSO')?.value || '').trim();
    const waktu = waktuNow();
    const idOrder = 'SO-' + waktu.replace(/[-: ]/g, '').slice(4);
    const total = keranjangSO.reduce((a, b) => a + Number(b.subtotal || 0), 0);

    if (typeof cekStatusLimitPiutangSO === 'function') {
      const cekLimit = cekStatusLimitPiutangSO(total);
      if (cekLimit && cekLimit.blokir) {
        toast('⛔ Order TEMPO ditolak karena melewati limit piutang!');
        bukaKeranjangSO();
        return;
      }
    }

    const rincian = keranjangSO.map(it => `${it.nama} (${it.qty})`).join(', ');
    const payload = {
      tabel: 'Sales_Order',
      id_order: idOrder,
      waktu,
      sales: namaSales,
      pin_sales: pinSales,
      pelanggan,
      rincian,
      total,
      metode,
      status: 'BARU',
      gps: koordinatGps
    };

    const itemCopy = [...keranjangSO];
    keranjangSO = [];
    hitungUlangKeranjangSO();
    renderKatalogSO();

    let terkirim = false;
    if (cloudUrlSO && navigator.onLine) {
      try {
        await fetch(cloudUrlSO, { method: 'POST', mode: 'no-cors', body: JSON.stringify(payload) });
        terkirim = true;
      } catch (e) {}
    }

    if (!terkirim && typeof antreanSO !== 'undefined') {
      antreanSO.push(payload);
      localStorage.setItem('so_antrean', JSON.stringify(antreanSO));
    }

    riwayatSO.unshift({ ...payload, items: itemCopy, noWa, terkirim });
    if (riwayatSO.length > 50) riwayatSO.pop();
    localStorage.setItem('so_riwayat', JSON.stringify(riwayatSO));

    const waLink = buatLinkWaOrder(idOrder, waktu, pelanggan, metode, itemCopy, total, noWa);
    bukaModalSO(`
      <div class="bg-slate-800 border-2 ${terkirim ? 'border-emerald-500' : 'border-amber-500'} rounded-2xl w-full max-w-md p-5 text-center space-y-3">
        <div class="text-4xl">${terkirim ? '✅' : '⏳'}</div>
        <h3 class="font-extrabold text-lg ${terkirim ? 'text-emerald-400' : 'text-amber-400'}">
          ${terkirim ? 'Sales Order Terkirim!' : 'Tersimpan di Antrean Offline!'}
        </h3>
        <div class="text-xs text-slate-300">${idOrder} • ${esc(pelanggan)}<br/>
          ${terkirim ? 'Tersimpan di Google Sheets & siap diproses kasir.' : 'Sinyal lemah/mati. Akan otomatis terunggah ke toko begitu sinyal kembali.'}
        </div>
        <button type="button" onclick="cetakRiwayatOrderSO('${idOrder}')" style="width:100%; background:#7c3aed; color:white; border:none; padding:12px; border-radius:12px; font-weight:800; font-size:13px; cursor:pointer;">
          🖨️ Cetak Struk Bukti Order
        </button>
        <a href="${waLink}" class="block w-full bg-green-600 py-3 rounded-xl font-extrabold text-sm text-white">
          📲 Kirim Rincian Order ke WhatsApp
        </a>
        <button onclick="tutupModalSO()" class="w-full bg-slate-700 py-2.5 rounded-xl font-bold text-xs">Selesai</button>
      </div>
    `);
  } catch (err) {
    toast('⚠️ Error kirim order: ' + (err.message || err));
  }
}

function buatLinkWaOrder(idOrder, waktu, pelanggan, metode, items, total, noWa) {
  const pesanWA =
    `*ORDER PESANAN BARANG*\n` +
    `No Order : ${idOrder}\n` +
    `Tanggal  : ${waktu}\n` +
    `Sales    : ${namaSales}\n` +
    `Toko     : ${pelanggan}\n` +
    `Metode   : ${metode}\n` +
    `--------------------------------\n` +
    items.map(it => `• ${it.nama} (${it.qty}x ${fmtRp(it.harga)}) = *${fmtRp(it.subtotal)}*`).join('\n') +
    `\n--------------------------------\n` +
    `*TOTAL ORDER : ${fmtRp(total)}*\n` +
    `Terima kasih! 🙏`;

  let noClean = String(noWa || '').replace(/[^0-9]/g, '');
  if (noClean.startsWith('0')) noClean = '62' + noClean.slice(1);
  else if (noClean.startsWith('8')) noClean = '62' + noClean;

  const hostWa = 'api.' + 'whatsapp.com';
  return noClean.length >= 10
    ? `https://${hostWa}/send?phone=${noClean}&text=${encodeURIComponent(pesanWA)}`
    : `https://${hostWa}/send?text=${encodeURIComponent(pesanWA)}`;
}

async function sinkronStatusRiwayatSO(notif = false) {
  if (!cloudUrlSO || !pinSales || !navigator.onLine || riwayatSO.length === 0) return;
  if (notif) toast('⏳ Mengecek status pesanan di kasir...');
  try {
    const authQ = `&mode=sales&sales=${encodeURIComponent(namaSales)}&pin=${encodeURIComponent(pinSales)}`;
    const res = await fetch(`${cloudUrlSO}?tabel=Status_Riwayat_SO${authQ}`);
    const txt = await res.text();
    if (!txt || txt.trim() === 'ERR_AKSES_DITOLAK') return;

    const mapSt = {};
    txt.trim().split(/\r?\n/).forEach(l => {
      const c = l.split(';');
      if (c[0]) mapSt[c[0].trim()] = { status: (c[1] || 'BARU').trim(), ket: (c[2] || '').trim() };
    });

    let adaPerubahan = false;
    riwayatSO.forEach(r => {
      if (mapSt[r.id_order]) {
        r.terkirim = true;
        if (r.status_toko !== mapSt[r.id_order].status) {
          r.status_toko = mapSt[r.id_order].status;
          r.ket_toko = mapSt[r.id_order].ket;
          adaPerubahan = true;
        }
      }
    });

    localStorage.setItem('so_riwayat', JSON.stringify(riwayatSO));
    if (adaPerubahan || notif) renderRiwayatSO();
    if (notif) toast('✅ Status pesanan berhasil diperbarui!');
  } catch (e) {}
}

function renderRiwayatSO() {
  const box = document.getElementById('boxRiwayatSO');
  if (!pinSales || produkSO.length === 0) {
    document.getElementById('lblTotalOmzetSales').textContent = 'Terkunci';
    box.innerHTML = '<div style="text-align:center; color:#fb7185; font-size:12px; padding:24px 0;">🔒 Akses terkunci. Silakan masukkan PIN Sales yang aktif di tab Setting.</div>';
    return;
  }

  const qCari = (document.getElementById('inpCariRiwayatSO')?.value || '').toLowerCase().trim();
  const tglFilter = (document.getElementById('inpTglRiwayatSO')?.value || '').trim();
  const hrIni = waktuNow().slice(0, 10);

  // Saring riwayat berdasarkan kata kunci & tanggal (jika dipilih)
  const daftarTampil = riwayatSO.filter(r => {
    if (tglFilter && !String(r.waktu || '').startsWith(tglFilter)) return false;
    if (qCari) {
      const teksGabung = `${r.id_order || ''} ${r.pelanggan || ''} ${r.rincian || ''} ${r.metode || ''}`.toLowerCase();
      if (!teksGabung.includes(qCari)) return false;
    }
    return true;
  });

  // Hitung total omzet sesuai tanggal yang difilter (atau omzet hari ini jika filter kosong)
  const patokanTgl = tglFilter || hrIni;
  const listOmzet = daftarTampil.filter(r => String(r.waktu || '').startsWith(patokanTgl));
  const omzetTampil = listOmzet.reduce((a, b) => a + Number(b.total || 0), 0);
  const labelTgl = tglFilter ? tglFilter : 'Hari ini';
  document.getElementById('lblTotalOmzetSales').textContent = `${labelTgl}: ${fmtRp(omzetTampil)}`;

  if (riwayatSO.length === 0) {
    box.innerHTML = '<div style="text-align:center; color:#94a3b8; font-size:12px; padding:24px 0;">Belum ada riwayat order.</div>';
    return;
  }

  const bannerAntrean = antreanSO.length > 0
    ? `<button onclick="prosesAntreanOfflineSO(true)" style="width:100%; background:linear-gradient(135deg,#d97706,#b45309); color:white; border:none; border-radius:12px; padding:12px; font-weight:800; font-size:12px; margin-bottom:10px; cursor:pointer; box-shadow:0 4px 12px rgba(217,119,6,0.3);">
         📤 Ada ${antreanSO.length} Order Belum Terkirim — Ketuk untuk Upload
       </button>`
    : '';

  const tombolCekStatus = `
    <button type="button" onclick="sinkronStatusRiwayatSO(true)" style="width:100%; background:#1e293b; color:#38bdf8; border:1px solid #334155; border-radius:10px; padding:9px; font-weight:800; font-size:11.5px; margin-bottom:10px; cursor:pointer;">
      🔄 Cek Status Pemrosesan Kasir Toko
    </button>
  `;

  if (daftarTampil.length === 0) {
    box.innerHTML = bannerAntrean + tombolCekStatus + '<div style="text-align:center; color:#94a3b8; font-size:12px; padding:24px 0;">Tidak ada riwayat order yang cocok dengan filter.</div>';
    return;
  }

  box.innerHTML = bannerAntrean + tombolCekStatus + daftarTampil.map(r => {
    const link = buatLinkWaOrder(r.id_order, r.waktu, r.pelanggan, r.metode, r.items || [], r.total, r.noWa);
    const hasGps = r.gps && r.gps !== '-' && r.gps !== 'TOKO' && r.gps.includes(',');
    const hostMaps = 'maps.' + 'google.com';
    const linkMaps = hasGps ? `https://${hostMaps}/?q=${encodeURIComponent(r.gps)}` : '';

    // Lencana Status Gabungan (Offline / Menunggu Kasir / Diproses Kasir / Dibatalkan Kasir)
    let statusBadge = `<span style="background:rgba(245,158,11,0.15); color:#fbbf24; border:1px solid rgba(251,191,36,0.3); padding:2px 8px; border-radius:99px; font-size:10px; font-weight:800;">⏳ Tertunda (Offline)</span>`;
    if (r.terkirim) {
      const stToko = String(r.status_toko || 'BARU').toUpperCase();
      if (stToko === 'SELESAI') {
        statusBadge = `<span style="background:rgba(16,185,129,0.18); color:#34d399; border:1px solid rgba(52,211,153,0.4); padding:2px 8px; border-radius:99px; font-size:10px; font-weight:800;">✅ Diproses Kasir</span>`;
      } else if (stToko === 'DIBATALKAN') {
        statusBadge = `<span style="background:rgba(244,63,94,0.18); color:#fb7185; border:1px solid rgba(251,113,133,0.4); padding:2px 8px; border-radius:99px; font-size:10px; font-weight:800;">❌ Dibatalkan Kasir</span>`;
      } else {
        statusBadge = `<span style="background:rgba(56,189,248,0.15); color:#38bdf8; border:1px solid rgba(56,189,248,0.35); padding:2px 8px; border-radius:99px; font-size:10px; font-weight:800;">📨 Menunggu Kasir</span>`;
      }
    }

    const warnaMetode = r.metode === 'TEMPO' ? '#fb7185' : (r.metode === 'QRIS' ? '#38bdf8' : '#a7f3d0');
    const bgMetode = r.metode === 'TEMPO' ? 'rgba(244,63,94,0.15)' : 'rgba(148,163,184,0.15)';

    const teksItem = (r.items && r.items.length > 0)
      ? r.items.map(it => `${it.nama} (${it.qty}x)`).join(', ')
      : (r.rincian || '-');

    const jmlJenis = (r.items && r.items.length > 0) ? r.items.length : 0;
    const totalQty = (r.items && r.items.length > 0)
      ? Number(r.items.reduce((a, b) => a + Number(b.qty || 0), 0).toFixed(2))
      : 0;
    const infoQty = jmlJenis > 0 ? ` • <b style="color:#fbbf24;">${jmlJenis} Jenis (${totalQty} Qty)</b>` : '';

    const jamSaja = String(r.waktu || '').slice(11, 16) || r.waktu;

    return `
      <div style="background:#1e293b; border:1px solid #334155; border-radius:16px; padding:14px; display:flex; flex-direction:column; gap:10px; box-shadow:0 4px 10px rgba(0,0,0,0.2);">
        
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11px; font-weight:700; color:#94a3b8; letter-spacing:0.3px;">
            <span style="color:#38bdf8;">${esc(r.id_order)}</span> • ${esc(jamSaja)} WIB
          </span>
          ${statusBadge}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div style="min-w-0; flex:1;">
            <div style="font-size:15px; font-weight:800; color:#f8fafc; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
              🏪 ${esc(r.pelanggan)}
            </div>
            <div style="font-size:11px; color:#94a3b8; margin-top:2px;">
              📍 <span style="color:#cbd5e1; font-weight:600;">${esc(r.gps || 'TOKO')}</span>${infoQty}
            </div>
          </div>
          <div style="text-align:right; flex-shrink:0;">
            <div style="font-size:15px; font-weight:900; color:#34d399;">${fmtRp(r.total)}</div>
            <span style="display:inline-block; margin-top:2px; background:${bgMetode}; color:${warnaMetode}; font-size:10px; font-weight:800; padding:1px 7px; border-radius:6px;">
              ${esc(r.metode)}
            </span>
          </div>
        </div>

        <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:8px 10px; font-size:11.5px; color:#cbd5e1; line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
          📦 ${esc(teksItem)}
        </div>

        <div style="display:grid; grid-template-columns:${hasGps ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)'}; gap:6px; pt-1;">
          <button type="button" onclick="cetakRiwayatOrderSO('${esc(r.id_order)}')" style="background:#334155; color:#e2e8f0; border:1px solid #475569; padding:8px 4px; border-radius:9px; font-weight:700; font-size:11px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:4px;">
            🖨️ Cetak
          </button>
          <button type="button" onclick="orderUlangDariRiwayatSO('${esc(r.id_order)}')" style="background:#334155; color:#fbbf24; border:1px solid #475569; padding:8px 4px; border-radius:9px; font-weight:700; font-size:11px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:4px;">
            🔁 Ulang
          </button>
          <a href="${link}" style="background:#059669; color:white; padding:8px 4px; border-radius:9px; font-weight:800; font-size:11px; text-decoration:none; display:flex; align-items:center; justify-content:center; gap:4px;">
            📲 Kirim WA
          </a>
          ${hasGps ? `
            <a href="${linkMaps}" target="_blank" style="background:#0284c7; color:white; padding:8px 4px; border-radius:9px; font-weight:800; font-size:11px; text-decoration:none; display:flex; align-items:center; justify-content:center; gap:4px;">
              📍 Peta
            </a>
          ` : ''}
        </div>

      </div>
    `;
  }).join('');
}

function simpanSettingSales() {
  const inpPeran = document.getElementById('selPeranSO')?.value;
  const inpNama = document.getElementById('inpSetNamaSales')?.value.trim();
  const inpPin = document.getElementById('inpSetPinSales')?.value.trim();
  const inpUrl = document.getElementById('inpSetUrlSO')?.value.trim();

  peranSO = inpPeran || 'SALES';
  namaSales = inpNama || 'Sales 1';
  pinSales = inpPin || '';
  cloudUrlSO = inpUrl || localStorage.getItem('so_cloud_url') || localStorage.getItem('pos_cloud_url') || '';

  localStorage.setItem('so_peran', peranSO);
  localStorage.setItem('so_nama_sales', namaSales);
  localStorage.setItem('so_pin_sales', pinSales);
  localStorage.setItem('so_cloud_url', cloudUrlSO);

  if (document.getElementById('inpSetUrlSO')) document.getElementById('inpSetUrlSO').value = cloudUrlSO;
  if (document.getElementById('lblNamaSales')) document.getElementById('lblNamaSales').textContent = namaSales;
  ambilLokasiGPS(false);
  pindahTabSales('tabOrder');
  sinkronMasterSales(true);
}


// Inisialisasi Awal (Memuat Semua Pengaturan Lokal)
const savedPeran = localStorage.getItem('so_peran') || 'SALES';
const savedNama = localStorage.getItem('so_nama_sales') || '';
const savedPin = localStorage.getItem('so_pin_sales') || '';
const savedUrl = localStorage.getItem('so_cloud_url') || localStorage.getItem('pos_cloud_url') || '';

peranSO = savedPeran;
namaSales = savedNama || 'Sales 1';
pinSales = savedPin;
cloudUrlSO = savedUrl;

if (document.getElementById('selPeranSO')) document.getElementById('selPeranSO').value = savedPeran;
if (document.getElementById('inpSetNamaSales')) document.getElementById('inpSetNamaSales').value = savedNama;
if (document.getElementById('inpSetPinSales')) document.getElementById('inpSetPinSales').value = savedPin;
if (document.getElementById('inpSetUrlSO')) document.getElementById('inpSetUrlSO').value = savedUrl;
if (document.getElementById('lblNamaSales')) document.getElementById('lblNamaSales').textContent = namaSales;

isiDropdownMemberSO();
isiKategoriSO();
renderKatalogSO();
ambilLokasiGPS(false);
if (cloudUrlSO && pinSales) {
  sinkronMasterSales(false);
  if (typeof prosesAntreanOfflineSO === 'function') prosesAntreanOfflineSO(false);
} else {
  pindahTabSales('tabSetting');
}

// === PEMINDAI BARCODE KAMERA HP UNTUK SALES & PEGAWAI TOKO ===
let streamKameraSO = null;
let timerScanSO = null;


function tutupScannerKameraSO() {
  if (timerScanSO) { clearInterval(timerScanSO); timerScanSO = null; }
  if (streamKameraSO) {
    streamKameraSO.getTracks().forEach(t => t.stop());
    streamKameraSO = null;
  }
  document.getElementById('bannerScannerSO')?.remove();
  tutupModalSO();
}

function tutupScannerKameraSO() {
  if (timerScanSO) { clearInterval(timerScanSO); timerScanSO = null; }
  if (streamKameraSO) {
    streamKameraSO.getTracks().forEach(t => t.stop());
    streamKameraSO = null;
  }
  document.getElementById('bannerScannerSO')?.remove();
  tutupModalSO();
}

async function bukaScannerKameraSO() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast('⚠️ Kamera tidak didukung atau izin diblokir browser.');
    return;
  }

  document.getElementById('bannerScannerSO')?.remove();
  const banner = document.createElement('div');
  banner.id = 'bannerScannerSO';
  banner.style.cssText = 'position:fixed; top:8px; left:50%; transform:translateX(-50%); width:94%; max-width:400px; background:#1e293b; border:2px solid #0284c7; border-radius:16px; padding:10px 12px; display:flex; flex-direction:column; gap:6px; color:#f8fafc; z-index:80; box-shadow:0 12px 30px rgba(0,0,0,0.75);';
  banner.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <span style="font-size:13px; font-weight:800; color:#38bdf8;">📷 Scan Barcode (Mode Beruntun)</span>
      <button onclick="tutupScannerKameraSO()" style="background:#dc2626; color:white; border:none; border-radius:7px; padding:3px 9px; font-weight:bold; font-size:12px;">✕ Tutup</button>
    </div>
    <div style="position:relative; width:100%; height:125px; background:#000; border-radius:10px; overflow:hidden;">
      <video id="vidScannerSO" autoplay playsinline muted style="width:100%; height:100%; object-fit:cover;"></video>
      <div style="position:absolute; top:50%; left:8%; right:8%; height:2px; background:#fbbf24; box-shadow:0 0 8px #fbbf24;"></div>
    </div>
    <div id="lblStatusScanSO" style="font-size:10.5px; color:#94a3b8; text-align:center;">Menyalakan kamera belakang...</div>
  `;
  document.body.appendChild(banner);

  try {
    streamKameraSO = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    });
    const vid = document.getElementById('vidScannerSO');
    if (vid) vid.srcObject = streamKameraSO;

    if (!('BarcodeDetector' in window)) {
      tutupScannerKameraSO();
      toast('⚠️ Browser ini belum mendukung BarcodeDetector otomatis. Gunakan kolom pencarian.');
      return;
    }

    const detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'qr_code', 'upc_a', 'upc_e'] });
    const lblStatus = document.getElementById('lblStatusScanSO');
    if (lblStatus) lblStatus.textContent = 'Siap memindai barang beruntun...';

    let jedaScanSO = false;
    timerScanSO = setInterval(async () => {
      if (jedaScanSO || !vid || vid.readyState < 2) return;
      try {
        const hasil = await detector.detect(vid);
        if (hasil && hasil.length > 0) {
          const kode = String(hasil[0].rawValue || '').trim();
          if (!kode) return;

          const p = produkSO.find(x => String(x.barcode).trim() === kode);
          if (p) {
            jedaScanSO = true;
            ubahQtySO(p.barcode, 1);
            toast(`✅ +1 ${p.nama}`);
            if (lblStatus) lblStatus.textContent = `Terakhir masuk: ${p.nama}`;

            // Bunyi beep konfirmasi
            try {
              const ctx = new (window.AudioContext || window.webkitAudioContext)();
              const osc = ctx.createOscillator();
              osc.frequency.value = 1200;
              osc.connect(ctx.destination);
              osc.start();
              osc.stop(ctx.currentTime + 0.1);
            } catch (e) {}

            setTimeout(() => { jedaScanSO = false; }, 1200);
          } else {
            if (lblStatus) lblStatus.textContent = `Kode (${kode}) tidak ada di katalog.`;
          }
        }
      } catch (e) {}
    }, 250);
  } catch (err) {
    tutupScannerKameraSO();
    toast('⚠️ Gagal membuka kamera. Pastikan izin kamera diizinkan.');
  }
}

function prosesHasilScanSO(kodeBarcode) {
  const p = produkSO.find(x => String(x.barcode).trim() === kodeBarcode);
  if (p) {
    ubahQtySO(p.barcode, 1);
    toast(`✅ +1 ${p.nama}`);
  } else {
    toast(`🔍 Kode ${kodeBarcode} tidak ditemukan di katalog.`);
  }
}
// === INPUT PEMBELIAN SAYURAN / CURAH BERDASARKAN NOMINAL RP DI SALES ORDER ===
function bukaModalNominalSO(barcode) {
  const p = produkSO.find(x => x.barcode === barcode);
  if (!p) return;
  const hargaSat = hitungHargaItemSO(p, 1);
  if (hargaSat <= 0) { toast('Harga satuan produk ini masih Rp 0!'); return; }

  const itemAda = keranjangSO.find(x => x.barcode === barcode);
  const nomAwal = itemAda ? itemAda.subtotal : 5000;

  bukaModalSO(`
    <div style="background:#1e293b; border:2px solid #10b981; border-radius:18px; width:100%; max-width:360px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:15px; font-weight:800; color:#34d399;">🥬 Order Nominal Rupiah</h3>
        <button onclick="tutupModalSO()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <div style="font-size:12px; color:#cbd5e1;">
        <b>${esc(p.nama)}</b><br/>
        Harga Satuan: <b style="color:#fbbf24;">${fmtRp(hargaSat)} / ${esc(p.satuan)}</b>
      </div>
      <div>
        <label style="font-size:11px; color:#94a3b8;">Nominal Pesanan Pembeli (Rp):</label>
        <input id="inpNominalSO" type="number" value="${nomAwal}" oninput="updatePreviewBeratSO(${hargaSat})"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px; font-size:18px; font-weight:800; color:#34d399; margin-top:4px; outline:none;" />
        <div id="lblPreviewBeratSO" style="font-size:11px; color:#38bdf8; font-weight:bold; margin-top:6px;">
          Estimasi Berat: ${Number((nomAwal / hargaSat).toFixed(3))} ${esc(p.satuan)}
        </div>
      </div>
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px;">
        <button type="button" onclick="pilihCepatNomSO(2000, ${hargaSat})" style="background:#334155; color:white; border:none; border-radius:8px; padding:8px; font-weight:bold; font-size:12px;">Rp 2.000</button>
        <button type="button" onclick="pilihCepatNomSO(5000, ${hargaSat})" style="background:#334155; color:white; border:none; border-radius:8px; padding:8px; font-weight:bold; font-size:12px;">Rp 5.000</button>
        <button type="button" onclick="pilihCepatNomSO(10000, ${hargaSat})" style="background:#334155; color:white; border:none; border-radius:8px; padding:8px; font-weight:bold; font-size:12px;">Rp 10.000</button>
      </div>
      <button onclick="simpanNominalSO('${esc(p.barcode)}')" style="background:#059669; color:white; border:none; border-radius:10px; padding:11px; font-weight:800; font-size:13px; cursor:pointer;">
        ✅ MASUKKAN KE ORDER
      </button>
    </div>
  `);
}

function pilihCepatNomSO(nom, hargaSat) {
  const el = document.getElementById('inpNominalSO');
  if (el) { el.value = nom; updatePreviewBeratSO(hargaSat); }
}

function updatePreviewBeratSO(hargaSat) {
  const nom = Number(document.getElementById('inpNominalSO')?.value || 0);
  const berat = hargaSat > 0 ? Number((nom / hargaSat).toFixed(3)) : 0;
  const lbl = document.getElementById('lblPreviewBeratSO');
  if (lbl) lbl.textContent = `Estimasi Berat: ${berat} (otomatis masuk rincian order)`;
}

function simpanNominalSO(barcode) {
  const p = produkSO.find(x => x.barcode === barcode);
  if (!p) return;
  const nom = Math.round(Number(document.getElementById('inpNominalSO')?.value || 0));
  if (nom <= 0) { toast('Masukkan nominal rupiah yang valid!'); return; }

  const hargaSat = hitungHargaItemSO(p, 1);
  const qtyHitung = Number((nom / hargaSat).toFixed(3));
  const idx = keranjangSO.findIndex(x => x.barcode === barcode);

  if (idx >= 0) {
    keranjangSO[idx].qty = qtyHitung;
    keranjangSO[idx].harga = hargaSat;
    keranjangSO[idx].subtotal = nom;
    keranjangSO[idx].kunciNominal = true;
  } else {
    keranjangSO.push({ barcode: p.barcode, nama: p.nama, satuan: p.satuan, qty: qtyHitung, harga: hargaSat, subtotal: nom, kunciNominal: true });
  }

  tutupModalSO();
  hitungUlangKeranjangSO();
  renderKatalogSO();
  toast(`🥬 ${p.nama}: ${fmtRp(nom)} (${qtyHitung} ${p.satuan})`);
}
// === PELACAKAN LOKASI REALTIME SALES LAPANGAN (SETIAP 2 MENIT) ===
async function kirimPingLokasiSales() {
  if (peranSO !== 'SALES' || !cloudUrlSO || !pinSales || !navigator.onLine) return;
  if (!koordinatGps || koordinatGps === '-' || koordinatGps === 'TOKO') {
    ambilLokasiGPS(false);
    return;
  }
  try {
    await fetch(cloudUrlSO, {
      method: 'POST',
      mode: 'no-cors',
      body: JSON.stringify({
        tabel: 'Tracking_Sales',
        nama_sales: namaSales,
        waktu: waktuNow(),
        gps: koordinatGps,
        status: 'AKTIF DI LAPANGAN'
      })
    });
  } catch (e) {}
}

// Kirim lokasi saat aplikasi pertama dibuka (setelah GPS terkunci) & ulangi tiap 2 menit
setTimeout(kirimPingLokasiSales, 6000);
setInterval(() => {
  if (peranSO === 'SALES') {
    ambilLokasiGPS(false);
    setTimeout(kirimPingLokasiSales, 4000);
  }
}, 120000);
// === AUTO-UPLOAD ANTREAN OFFLINE SAAT SINYAL KEMBALI ===
let sedangUploadSO = false;

async function prosesAntreanOfflineSO(notifManual = false) {
  if (sedangUploadSO || antreanSO.length === 0) {
    if (notifManual && antreanSO.length === 0) toast('✅ Semua order sudah terkirim ke server.');
    return;
  }
  if (!cloudUrlSO || !navigator.onLine) {
    if (notifManual) toast('⚠️ HP masih offline. Coba lagi saat sinyal muncul.');
    return;
  }

  sedangUploadSO = true;
  if (notifManual) toast(`⏳ Mengunggah ${antreanSO.length} order tertunda...`);
  let berhasil = 0;

  while (antreanSO.length > 0 && navigator.onLine) {
    const item = antreanSO[0];
    try {
      await fetch(cloudUrlSO, { method: 'POST', mode: 'no-cors', body: JSON.stringify(item) });
      antreanSO.shift();
      localStorage.setItem('so_antrean', JSON.stringify(antreanSO));

      const idxR = riwayatSO.findIndex(r => r.id_order === item.id_order);
      if (idxR >= 0) riwayatSO[idxR].terkirim = true;
      berhasil++;
    } catch (e) {
      break;
    }
  }

  localStorage.setItem('so_riwayat', JSON.stringify(riwayatSO));
  sedangUploadSO = false;
  if (berhasil > 0) {
    toast(`✅ ${berhasil} order offline berhasil terkirim ke toko!`);
    if (!document.getElementById('tabRiwayat').classList.contains('hidden')) renderRiwayatSO();
  }
}

window.addEventListener('online', () => prosesAntreanOfflineSO(false));
setInterval(() => prosesAntreanOfflineSO(false), 30000);
// === CHECK-IN KUNJUNGAN SALES TANPA ORDER (BUKTI KUNJUNGAN & GPS) ===
function bukaModalCheckInSO() {
  if (!pinSales) {
    toast('⚠️ Isi PIN Keamanan Sales dulu di tab Setting!');
    pindahTabSales('tabSetting');
    return;
  }
  const idxM = Number(document.getElementById('selMemberSO').value);
  const pelanggan = (idxM >= 0 && memberSO[idxM])
    ? memberSO[idxM].nama
    : (document.getElementById('inpNamaTokoBaru').value.trim() || '');

  if (!pelanggan) {
    toast('⚠️ Pilih pelanggan atau ketik nama warung dulu!');
    return;
  }

  bukaModalSO(`
    <div style="background:#1e293b; border:2px solid #0284c7; border-radius:18px; width:100%; max-width:380px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:15px; font-weight:800; color:#38bdf8;">📍 Check-In Kunjungan</h3>
        <button onclick="tutupModalSO()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <div style="font-size:12px; color:#cbd5e1;">
        Toko: <b style="color:#fbbf24;">${esc(pelanggan)}</b><br/>
        GPS: <b style="color:#34d399;">${esc(koordinatGps)}</b>
      </div>
      <div>
        <label style="font-size:11px; color:#94a3b8;">Hasil / Alasan Kunjungan:</label>
        <select id="selAlasanCheckInSO" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px; font-size:13px; color:white; margin-top:4px;">
          <option value="Stok Masih Penuh">📦 Stok Warung Masih Penuh</option>
          <option value="Toko Tutup">🚪 Toko / Warung Tutup</option>
          <option value="Pemilik Tidak Ada">👤 Pemilik Tidak Di Tempat</option>
          <option value="Penagihan Piutang">💵 Kunjungan Penagihan / Cek Nota</option>
          <option value="Prospek Toko Baru">🆕 Perkenalan / Prospek Toko Baru</option>
        </select>
      </div>
      <div>
        <label style="font-size:11px; color:#94a3b8;">Catatan Tambahan (Opsional):</label>
        <input id="inpCatatanCheckInSO" type="text" placeholder="Misal: Minta dikirim minggu depan"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px; font-size:12px; color:white; margin-top:4px;" />
      </div>
      <button onclick="kirimCheckInSekarang('${esc(pelanggan)}')" style="background:#059669; color:white; border:none; border-radius:11px; padding:12px; font-weight:800; font-size:13px; cursor:pointer;">
        ✅ SIMPAN BUKTI KUNJUNGAN
      </button>
    </div>
  `);
}

async function kirimCheckInSekarang(pelanggan) {
  const alasan = document.getElementById('selAlasanCheckInSO').value;
  const catatan = document.getElementById('inpCatatanCheckInSO').value.trim() || '-';
  const waktu = waktuNow();
  const idKunjungan = 'KJ-' + waktu.replace(/[-: ]/g, '').slice(4);

  const payload = {
    tabel: 'Kunjungan_Sales',
    id_order: idKunjungan,
    waktu,
    sales: namaSales,
    pin_sales: pinSales,
    pelanggan,
    alasan,
    catatan,
    gps: koordinatGps
  };

  let terkirim = false;
  if (cloudUrlSO && navigator.onLine) {
    try {
      await fetch(cloudUrlSO, { method: 'POST', mode: 'no-cors', body: JSON.stringify(payload) });
      terkirim = true;
    } catch (e) {}
  }

  if (!terkirim) {
    antreanSO.push(payload);
    localStorage.setItem('so_antrean', JSON.stringify(antreanSO));
  }

  tutupModalSO();
  toast(terkirim ? `📍 Check-in ${pelanggan} tersimpan!` : `⏳ Check-in masuk antrean offline!`);
}
// === CATAT TITIP BAYAR PIUTANG KE SALES + KWITANSI WHATSAPP ===
function bukaModalTitipBayarSO() {
  if (!pinSales) {
    toast('⚠️ Isi PIN Keamanan Sales dulu di tab Setting!');
    pindahTabSales('tabSetting');
    return;
  }
  const idxM = Number(document.getElementById('selMemberSO').value);
  const mbr = (idxM >= 0 && memberSO[idxM]) ? memberSO[idxM] : null;
  const pelanggan = mbr ? mbr.nama : (document.getElementById('inpNamaTokoBaru').value.trim() || '');

  if (!pelanggan) {
    toast('⚠️ Pilih pelanggan / warung yang menitip bayar dulu!');
    return;
  }

  const sisaAwal = mbr ? Number(mbr.sisaPiutang || 0) : 0;
  bukaModalSO(`
    <div style="background:#1e293b; border:2px solid #10b981; border-radius:18px; width:100%; max-width:380px; padding:18px; display:flex; flex-direction:column; gap:11px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:15px; font-weight:800; color:#34d399;">💵 Titip Bayar Piutang</h3>
        <button onclick="tutupModalSO()" style="background:#dc2626; color:white; border:none; border-radius:8px; padding:4px 10px; font-weight:bold;">✕</button>
      </div>
      <div style="font-size:12px; color:#cbd5e1;">
        Toko: <b style="color:#fbbf24;">${esc(pelanggan)}</b><br/>
        Sisa Piutang Tercatat: <b style="color:#fb7185;">${fmtRp(sisaAwal)}</b>
      </div>
      <div>
        <label style="font-size:11px; color:#94a3b8;">Nominal Uang Titipan (Rp):</label>
        <input id="inpNominalTitipSO" type="number" value="${sisaAwal > 0 ? sisaAwal : ''}" placeholder="Masukkan nominal..."
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px; font-size:17px; font-weight:800; color:#34d399; margin-top:4px;" />
      </div>
      <div>
        <label style="font-size:11px; color:#94a3b8;">Diterima Melalui:</label>
        <select id="selMetodeTitipSO" style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:9px; font-size:13px; color:white; margin-top:4px;">
          <option value="TUNAI">💵 Uang Tunai (Cash dipegang Sales)</option>
          <option value="TRANSFER">📱 Transfer Rekening Toko</option>
        </select>
      </div>
      <div>
        <label style="font-size:11px; color:#94a3b8;">Catatan / No Nota yang Dibayar:</label>
        <input id="inpCatatanTitipSO" type="text" placeholder="Misal: Pelunasan nota minggu lalu"
          style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:9px; font-size:12px; color:white; margin-top:4px;" />
      </div>
      <button onclick="simpanTitipBayarSekarang('${esc(pelanggan)}', ${idxM})" style="background:#059669; color:white; border:none; border-radius:11px; padding:12px; font-weight:800; font-size:13px;">
        ✅ SIMPAN & BUAT KWITANSI WA
      </button>
    </div>
  `);
  setTimeout(() => document.getElementById('inpNominalTitipSO')?.focus(), 100);
}

async function simpanTitipBayarSekarang(pelanggan, idxM) {
  const nominal = Math.round(Number(document.getElementById('inpNominalTitipSO')?.value || 0));
  if (nominal <= 0) { toast('Masukkan nominal titip bayar yang valid!'); return; }

  const metode = document.getElementById('selMetodeTitipSO')?.value || 'TUNAI';
  const catatan = (document.getElementById('inpCatatanTitipSO')?.value || '').trim() || 'Titip bayar piutang';
  const noWa = document.getElementById('inpWaPelangganSO')?.value.trim() || '';
  const waktu = waktuNow();
  const idBukti = 'TTP-' + waktu.replace(/[-: ]/g, '').slice(4);

  let sisaBaru = 0;
  if (idxM >= 0 && memberSO[idxM]) {
    memberSO[idxM].sisaPiutang = Math.max(0, Number(memberSO[idxM].sisaPiutang || 0) - nominal);
    sisaBaru = memberSO[idxM].sisaPiutang;
    localStorage.setItem('so_member', JSON.stringify(memberSO));
    pilihMemberSO();
  }

  const payload = {
    tabel: 'Titip_Bayar_Sales',
    id_order: idBukti,
    waktu,
    sales: namaSales,
    pin_sales: pinSales,
    pelanggan,
    nominal,
    metode,
    catatan,
    gps: koordinatGps
  };

  let terkirim = false;
  if (cloudUrlSO && navigator.onLine) {
    try {
      await fetch(cloudUrlSO, { method: 'POST', mode: 'no-cors', body: JSON.stringify(payload) });
      terkirim = true;
    } catch (e) {}
  }

  if (!terkirim) {
    antreanSO.push(payload);
    localStorage.setItem('so_antrean', JSON.stringify(antreanSO));
  }

  const teksKwitansi =
    `*BUKTI TITIP BAYAR PIUTANG*\n` +
    `No Bukti : ${idBukti}\n` +
    `Tanggal  : ${waktu}\n` +
    `Toko     : ${pelanggan}\n` +
    `Penerima : ${namaSales} (${metode})\n` +
    `--------------------------------\n` +
    `*Nominal Bayar : ${fmtRp(nominal)}*\n` +
    `Sisa Piutang  : ${fmtRp(sisaBaru)}\n` +
    `Ket           : ${catatan}\n` +
    `--------------------------------\n` +
    `Terima kasih atas pembayarannya! 🙏`;

  let noClean = String(noWa).replace(/[^0-9]/g, '');
  if (noClean.startsWith('0')) noClean = '62' + noClean.slice(1);
  else if (noClean.startsWith('8')) noClean = '62' + noClean;

  const hostWa = 'api.' + 'whatsapp.com';
  const waLink = noClean.length >= 10
    ? `https://${hostWa}/send?phone=${noClean}&text=${encodeURIComponent(teksKwitansi)}`
    : `https://${hostWa}/send?text=${encodeURIComponent(teksKwitansi)}`;

  bukaModalSO(`
    <div class="bg-slate-800 border-2 border-emerald-500 rounded-2xl w-full max-w-md p-5 text-center space-y-3">
      <div class="text-4xl">💵</div>
      <h3 class="font-extrabold text-lg text-emerald-400">Titip Bayar Tercatat!</h3>
      <div class="text-xs text-slate-300">${idBukti} • ${esc(pelanggan)}<br/>
        Nominal: <b class="text-amber-400">${fmtRp(nominal)}</b> (${metode})<br/>
        ${terkirim ? 'Tersimpan di Google Sheets (Tab Titip_Bayar_Sales).' : 'Tersimpan di antrean offline HP.'}
      </div>
      <a href="${waLink}" class="block w-full bg-green-600 py-3 rounded-xl font-extrabold text-sm text-white">
        📲 Kirim Kwitansi Titip Bayar ke WA
      </a>
      <button onclick="tutupModalSO()" class="w-full bg-slate-700 py-2.5 rounded-xl font-bold text-xs">Selesai</button>
    </div>
  `);
}
// === CETAK STRUK ORDER & TITIP BAYAR VIA PRINTER PORTABEL 58MM ===
let printerSO = JSON.parse(localStorage.getItem('so_printer') || 'null');

function updateLabelPrinterSO() {
  const el = document.getElementById('lblPrinterSO');
  if (el) el.textContent = printerSO ? `Terpilih: ${printerSO.name} (${printerSO.address})` : 'Belum ada printer Bluetooth dipilih.';
}
updateLabelPrinterSO();

function pindaiPrinterSO() {
  const BT = window.bluetoothSerial;
  if (!BT) {
    toast('ℹ️ Mode Web: Cetak otomatis menggunakan aplikasi RawBT jika terpasang.');
    return;
  }
  BT.list(
    (devices) => {
      if (!devices || devices.length === 0) {
        toast('⚠️ Pasangkan (Pair) dulu printer Bluetooth di pengaturan HP.');
        return;
      }
      bukaModalSO(`
        <div style="background:#1e293b; border:2px solid #0284c7; border-radius:16px; width:100%; max-width:360px; padding:16px; display:flex; flex-direction:column; gap:10px; color:#f8fafc;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
            <h3 style="font-size:14px; font-weight:800; color:#38bdf8;">🖨️ Pilih Printer Portabel</h3>
            <button onclick="tutupModalSO()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:3px 9px; font-weight:bold;">✕</button>
          </div>
          ${devices.map(d => `
            <button onclick="simpanPrinterSO('${esc(d.address)}', '${esc(d.name || 'Printer 58mm')}')"
              style="background:#0f172a; border:1px solid #334155; color:white; padding:10px; border-radius:10px; text-align:left; font-size:12px;">
              <b>${esc(d.name || 'Printer')}</b><br/><span style="color:#94a3b8; font-size:11px;">${esc(d.address)}</span>
            </button>
          `).join('')}
        </div>
      `);
    },
    () => toast('⚠️ Aktifkan Bluetooth & izin Perangkat Terdekat di HP.')
  );
}

function simpanPrinterSO(address, name) {
  printerSO = { address, name };
  localStorage.setItem('so_printer', JSON.stringify(printerSO));
  updateLabelPrinterSO();
  tutupModalSO();
  toast(`✅ Printer dipilih: ${name}`);
}

function susunTeksStrukSO(judul, barisIsi) {
  const garis = '-'.repeat(32);
  return `\x1B\x40\x1B\x61\x01\x1B\x45\x01${judul}\n\x1B\x45\x00\x1B\x61\x00${garis}\n${barisIsi}\n${garis}\n       Terima Kasih 🙏\n\x1B\x64\x04`;
}

function kirimCetakTeksSO(teksEscPos) {
  const BT = window.bluetoothSerial;
  if (BT && printerSO && printerSO.address) {
    const cetak = () => BT.write(teksEscPos, () => toast('🖨️ Struk tercetak!'), () => toast('⚠️ Gagal mencetak ke printer.'));
    BT.isConnected(cetak, () => {
      BT.connect(printerSO.address, () => setTimeout(cetak, 400), () => {
        if (typeof BT.connectInsecure === 'function') {
          BT.connectInsecure(printerSO.address, () => setTimeout(cetak, 400), () => toast('⚠️ Gagal terhubung ke printer.'));
        } else {
          toast('⚠️ Gagal terhubung ke printer.');
        }
      });
    });
    return;
  }

  // Jalur Web Browser Android -> RawBT
  if (/Android/i.test(navigator.userAgent)) {
    window.location.href = `intent:base64,${btoa(unescape(encodeURIComponent(teksEscPos)))}#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;`;
    toast('🖨️ Mencetak via RawBT...');
    return;
  }
  toast('⚠️ Printer belum dipilih di tab Setting.');
}

function tesCetakPrinterSO() {
  const isi = `Petugas : ${namaSales}\nWaktu   : ${waktuNow()}\nStatus  : Printer Portabel OK`;
  kirimCetakTeksSO(susunTeksStrukSO('TES CETAK SALES ORDER', isi));
}

function cetakRiwayatOrderSO(idOrder) {
  const r = riwayatSO.find(x => x.id_order === idOrder);
  if (!r) return;
  const rincian = (r.items || []).map(it => `${it.nama}\n  ${it.qty} x ${fmtRp(it.harga)} = ${fmtRp(it.subtotal)}`).join('\n');
  const isi = `No Order: ${r.id_order}\nTanggal : ${r.waktu}\nSales   : ${namaSales}\nToko    : ${r.pelanggan}\nMetode  : ${r.metode}\n${'-'.repeat(32)}\n${rincian}\n${'-'.repeat(32)}\nTOTAL   : ${fmtRp(r.total)}`;
  kirimCetakTeksSO(susunTeksStrukSO('BUKTI PESANAN BARANG', isi));
}
function orderUlangDariRiwayatSO(idOrder) {
  const r = riwayatSO.find(x => x.id_order === idOrder);
  if (!r || !r.items || r.items.length === 0) {
    toast('⚠️ Rincian item order ini tidak tersedia.');
    return;
  }

  // 1. Pilih ulang pelanggan yang sama di Tab Pelanggan
  const idxM = memberSO.findIndex(m => m.nama.toLowerCase() === String(r.pelanggan || '').toLowerCase());
  const selM = document.getElementById('selMemberSO');
  const inpBaru = document.getElementById('inpNamaTokoBaru');

  if (idxM >= 0 && selM) {
    selM.value = String(idxM);
    if (typeof pilihMemberSO === 'function') pilihMemberSO();
  } else {
    if (selM) selM.value = '-1';
    if (inpBaru) inpBaru.value = r.pelanggan || '';
    if (typeof updateRingkasanPelanggan === 'function') updateRingkasanPelanggan();
  }

  // 2. Salin seluruh barang pesanan lama ke keranjang baru & segarkan harga terbaru
  keranjangSO = r.items.map(it => ({ ...it }));
  if (typeof hitungUlangKeranjangSO === 'function') hitungUlangKeranjangSO();
  if (typeof renderKatalogSO === 'function') renderKatalogSO();

  // 3. Pindah otomatis ke Tab Order
  pindahTabSales('tabOrder');
  toast(`🔁 ${r.items.length} item dimuat ulang ke keranjang!`);
}

async function bukaKunciUrlOwnerSO() {
  // Tarik PIN Owner terbaru dari cloud secara otomatis jika online
  const urlAktif = (document.getElementById('inpSetUrlSO')?.value || cloudUrlSO || '').trim();
  if (urlAktif && navigator.onLine) {
    try {
      const resPO = await fetch(`${urlAktif}?tabel=Pin_Owner`);
      const txtPO = (await resPO.text()).trim();
      if (txtPO && txtPO.length >= 4 && !txtPO.startsWith('ERR')) {
        localStorage.setItem('so_pin_owner', txtPO);
      }
    } catch (e) {}
  }

  bukaModalSO(`
    <div style="background:#1e293b; border:2px solid #f59e0b; border-radius:16px; width:100%; max-width:340px; padding:18px; display:flex; flex-direction:column; gap:12px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:8px;">
        <h3 style="font-size:14px; font-weight:800; color:#fbbf24;">🔐 Verifikasi PIN Owner</h3>
        <button type="button" onclick="tutupModalSO()" style="background:#dc2626; color:white; border:none; border-radius:6px; padding:3px 9px; font-weight:bold;">✕</button>
      </div>
      <div style="font-size:11.5px; color:#cbd5e1;">Masukkan <b>PIN Owner</b> terbaru untuk membuka kunci pengeditan URL Server:</div>
      <input id="inpVerifPinOwnerSO" type="password" placeholder="PIN Owner..."
        style="width:100%; background:#0f172a; border:1px solid #475569; border-radius:10px; padding:10px; font-size:15px; font-weight:800; color:#fbbf24; text-align:center;" />
      <button type="button" onclick="cekPinOwnerBukaUrlSO()" style="background:#059669; color:white; border:none; border-radius:10px; padding:10px; font-weight:800; font-size:13px;">✅ BUKA KUNCI URL</button>
    </div>
  `);
  setTimeout(() => document.getElementById('inpVerifPinOwnerSO')?.focus(), 100);
}

function cekPinOwnerBukaUrlSO() {
  const pinInput = (document.getElementById('inpVerifPinOwnerSO')?.value || '').trim();
  const pinOwnerAsli = localStorage.getItem('so_pin_owner') || localStorage.getItem('pos_pin_owner') || '1234';
  if (pinInput !== pinOwnerAsli) {
    toast('⛔ PIN Owner salah!');
    return;
  }
  urlTerbukaOwnerSO = true;
  const elUrl = document.getElementById('inpSetUrlSO');
  if (elUrl) {
    elUrl.removeAttribute('readonly');
    elUrl.style.opacity = '1';
    elUrl.style.borderColor = '#f59e0b';
    elUrl.focus();
  }
  tutupModalSO();
  toast('🔓 Kunci URL terbuka! Silakan edit lalu klik Simpan.');
}

