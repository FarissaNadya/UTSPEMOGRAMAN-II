let daftarPendaftar = [];

// DOM Elements
const jumlahInputEl = document.getElementById('jumlahInput');
const kodePendaftaranEl = document.getElementById('kodePendaftaran');
const namaPendaftarEl = document.getElementById('namaPendaftar');
const jenisKelaminEl = document.getElementById('jenisKelamin');
const ttlEl = document.getElementById('ttl');
const asalSekolahEl = document.getElementById('asalSekolah');
const tempatTesEl = document.getElementById('tempatTes');
const bulanTesEl = document.getElementById('bulanTes');
const pekerjaanOrtuEl = document.getElementById('pekerjaanOrtu');
const matematikaEl = document.getElementById('matematika');
const bahasaInggrisEl = document.getElementById('bahasaInggris');
const pengetahuanUmumEl = document.getElementById('pengetahuanUmum');
const tableBody = document.getElementById('tableBody');
const infoJumlahData = document.getElementById('infoJumlahData');
const statSiswa = document.getElementById('statSiswa');
const statLaki = document.getElementById('statLaki');
const statPerempuan = document.getElementById('statPerempuan');
const summaryTotal = document.getElementById('summaryTotal');
const summaryLulus = document.getElementById('summaryLulus');
const summaryCadangan = document.getElementById('summaryCadangan');
const summaryTidakLulus = document.getElementById('summaryTidakLulus');
const modal = document.getElementById('modalList');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const modalClose = document.querySelector('.modal-close');

// Format Kode Pendaftaran: A2-101-9, A2-102-9, dst
let lastCounter = 101;

function generateKode() {
    const nomor = lastCounter.toString().padStart(3, '0');
    lastCounter++;
    return `A2-${nomor}-9`;
}

function resetCounter() {
    if (daftarPendaftar.length === 0) {
        lastCounter = 101;
    } else {
        let max = 100;
        for (let d of daftarPendaftar) {
            const match = d.kodePendaftaran.match(/A2-(\d+)-9/);
            if (match) {
                const num = parseInt(match[1], 10);
                if (num > max) max = num;
            }
        }
        lastCounter = max + 1;
    }
    kodePendaftaranEl.value = generateKode();
}

function parseTTL(str) {
    if (!str) return { tempat: '-', tgl: '-' };
    let parts = str.split(',');
    if (parts.length >= 2) return { tempat: parts[0].trim(), tgl: parts.slice(1).join(',').trim() };
    return { tempat: str, tgl: '-' };
}

function getTempatTesText(val) {
    if (val === 'A') return 'Gedung A';
    if (val === 'B') return 'Gedung B';
    if (val === 'V') return 'Viktor';
    return val;
}

function hitungRata(mtk, bing, pu) {
    let m = parseFloat(mtk) || 0;
    let b = parseFloat(bing) || 0;
    let p = parseFloat(pu) || 0;
    return (m + b + p) / 3;
}

// KETERANGAN 3 KATEGORI
function getKeterangan(rata) {
    if (rata >= 70) return 'LULUS';
    if (rata >= 60 && rata < 70) return 'CADANGAN';
    return 'TIDAK LULUS';
}

function getKeteranganClass(keterangan) {
    if (keterangan === 'LULUS') return 'lulus';
    if (keterangan === 'CADANGAN') return 'cadangan';
    return 'tidak-lulus';
}

function getKeteranganIcon(keterangan) {
    if (keterangan === 'LULUS') return '✅';
    if (keterangan === 'CADANGAN') return '⚠️';
    return '❌';
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

function showModal(title, data, itemClass) {
    modalTitle.innerHTML = title;
    if (title.includes('LULUS')) modalTitle.style.color = '#2e7d32';
    else if (title.includes('CADANGAN')) modalTitle.style.color = '#ed6c02';
    else if (title.includes('TIDAK')) modalTitle.style.color = '#c62828';
    else modalTitle.style.color = '#e91e63';
    
    if (data.length === 0) {
        modalBody.innerHTML = '<div class="empty-message">📭 Belum ada data</div>';
    } else {
        let html = '<ul>';
        data.forEach(s => {
            html += `<li class="${itemClass}">
                        <span>${s.jenisKelamin === 'Laki-laki' ? '👨‍🎓' : '👩‍🎓'}</span>
                        <div class="student-name">${escapeHtml(s.namaPendaftar)}</div>
                        <div class="student-code">${escapeHtml(s.kodePendaftaran)} | Rata²: ${s.rataRata}</div>
                     </li>`;
        });
        html += '</ul>';
        modalBody.innerHTML = html;
    }
    modal.style.display = 'block';
}

if (modalClose) modalClose.onclick = () => modal.style.display = 'none';
window.onclick = e => { if (e.target === modal) modal.style.display = 'none'; };

function updateStats() {
    const total = daftarPendaftar.length;
    const laki = daftarPendaftar.filter(d => d.jenisKelamin === 'Laki-laki').length;
    const perempuan = total - laki;
    const lulus = daftarPendaftar.filter(d => d.keterangan === 'LULUS').length;
    const cadangan = daftarPendaftar.filter(d => d.keterangan === 'CADANGAN').length;
    const tidakLulus = total - lulus - cadangan;
    
    statSiswa.innerText = total;
    statLaki.innerText = laki;
    statPerempuan.innerText = perempuan;
    summaryTotal.innerText = total;
    summaryLulus.innerText = lulus;
    summaryCadangan.innerText = cadangan;
    summaryTidakLulus.innerText = tidakLulus;
    infoJumlahData.innerHTML = `📊 Total Data: ${total} `;
    
    resetCounter();
    
    document.getElementById('statSiswaCard').onclick = () => total > 0 ? showModal('👨‍🎓 Daftar Seluruh Peserta', daftarPendaftar, 'siswa-item') : alert('Belum ada data');
    document.getElementById('statLakiCard').onclick = () => laki > 0 ? showModal('♂️ Daftar LAKI-LAKI', daftarPendaftar.filter(d => d.jenisKelamin === 'Laki-laki'), 'siswa-item') : alert('Belum ada data laki-laki');
    document.getElementById('statPerempuanCard').onclick = () => perempuan > 0 ? showModal('♀️ Daftar PEREMPUAN', daftarPendaftar.filter(d => d.jenisKelamin === 'Perempuan'), 'siswa-item') : alert('Belum ada data perempuan');
    document.getElementById('summaryTotalBox').onclick = () => total > 0 ? showModal('📋 Daftar Seluruh Pendaftar', daftarPendaftar, 'siswa-item') : alert('Belum ada data');
    document.getElementById('summaryLulusBox').onclick = () => lulus > 0 ? showModal('✅ Daftar LULUS', daftarPendaftar.filter(d => d.keterangan === 'LULUS'), 'lulus-item') : alert('Belum ada peserta lulus');
    document.getElementById('summaryCadanganBox').onclick = () => cadangan > 0 ? showModal('⚠️ Daftar CADANGAN', daftarPendaftar.filter(d => d.keterangan === 'CADANGAN'), 'cadangan-item') : alert('Belum ada peserta cadangan');
    document.getElementById('summaryTidakLulusBox').onclick = () => tidakLulus > 0 ? showModal('❌ Daftar TIDAK LULUS', daftarPendaftar.filter(d => d.keterangan === 'TIDAK LULUS'), 'tidak-lulus-item') : alert('Belum ada peserta tidak lulus');
}

function renderTable() {
    if (daftarPendaftar.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="14" style="text-align:center">📭 Belum ada data</td></tr>';
        updateStats();
        return;
    }
    
    let html = '';
    for (let d of daftarPendaftar) {
        const { tempat, tgl } = parseTTL(d.ttl);
        const rata = hitungRata(d.matematika, d.bahasaInggris, d.pengetahuanUmum);
        const rataFixed = rata.toFixed(2);
        const keterangan = getKeterangan(rata);
        
        d.keterangan = keterangan;
        d.rataRata = rataFixed;
        
        const kelas = getKeteranganClass(keterangan);
        const icon = getKeteranganIcon(keterangan);
        
        html += `<tr>
                    <td>${escapeHtml(d.kodePendaftaran)}</td>
                    <td>${escapeHtml(d.namaPendaftar)}</td>
                    <td>${escapeHtml(tempat)}</td>
                    <td>${escapeHtml(d.jenisKelamin)}</td>
                    <td>${escapeHtml(tgl)}</td>
                    <td>${escapeHtml(d.pekerjaanOrtu)}</td>
                    <td>${getTempatTesText(d.tempatTes)}</td>
                    <td>${escapeHtml(d.bulanTes)}</td>
                    <td>${escapeHtml(d.asalSekolah)}</td>
                    <td>${d.bahasaInggris}</td>
                    <td>${d.matematika}</td>
                    <td>${d.pengetahuanUmum}</td>
                    <td><strong>${rataFixed}</strong></td>
                    <td><span class="${kelas}">${icon} ${keterangan}</span></td>
                </tr>`;
    }
    tableBody.innerHTML = html;
    updateStats();
}

function validateForm() {
    if (!namaPendaftarEl.value.trim()) { alert('❌ Nama wajib diisi'); namaPendaftarEl.focus(); return false; }
    if (!ttlEl.value.trim()) { alert('❌ TTL wajib diisi'); ttlEl.focus(); return false; }
    if (!asalSekolahEl.value.trim()) { alert('❌ Asal Sekolah wajib diisi'); asalSekolahEl.focus(); return false; }
    
    let mtk = matematikaEl.value;
    let ing = bahasaInggrisEl.value;
    let pu = pengetahuanUmumEl.value;
    
    if (mtk === '' || isNaN(mtk) || mtk < 0 || mtk > 100) { alert('❌ Nilai Matematika 0-100'); matematikaEl.focus(); return false; }
    if (ing === '' || isNaN(ing) || ing < 0 || ing > 100) { alert('❌ Nilai Bahasa Inggris 0-100'); bahasaInggrisEl.focus(); return false; }
    if (pu === '' || isNaN(pu) || pu < 0 || pu > 100) { alert('❌ Nilai Pengetahuan Umum 0-100'); pengetahuanUmumEl.focus(); return false; }
    return true;
}

function getFormData() {
    return {
        kodePendaftaran: kodePendaftaranEl.value,
        namaPendaftar: namaPendaftarEl.value.trim(),
        jenisKelamin: jenisKelaminEl.value,
        ttl: ttlEl.value.trim(),
        asalSekolah: asalSekolahEl.value.trim(),
        tempatTes: tempatTesEl.value,
        bulanTes: bulanTesEl.value,
        pekerjaanOrtu: pekerjaanOrtuEl.value,
        matematika: parseFloat(matematikaEl.value),
        bahasaInggris: parseFloat(bahasaInggrisEl.value),
        pengetahuanUmum: parseFloat(pengetahuanUmumEl.value)
    };
}

function showNotif(msg) {
    let n = document.createElement('div');
    n.textContent = msg;
    n.style.cssText = 'position:fixed;bottom:20px;right:20px;background:#e91e63;color:white;padding:12px 24px;border-radius:40px;z-index:999;box-shadow:0 4px 12px rgba(0,0,0,0.2);';
    document.body.appendChild(n);
    setTimeout(() => { n.remove(); }, 2000);
}

function resetForm() {
    namaPendaftarEl.value = '';
    ttlEl.value = '';
    asalSekolahEl.value = '';
    matematikaEl.value = '';
    bahasaInggrisEl.value = '';
    pengetahuanUmumEl.value = '';
    jenisKelaminEl.value = 'Laki-laki';
    tempatTesEl.value = 'A';
    bulanTesEl.value = 'Januari';
    pekerjaanOrtuEl.value = 'PNS';
    kodePendaftaranEl.value = generateKode();
}

function simpanData() {
    if (!validateForm()) return;
    daftarPendaftar.push(getFormData());
    renderTable();
    resetForm();
    showNotif('✅ Data berhasil disimpan!');
    cekLimit();
}

function nextData() {
    if (!validateForm()) return;
    daftarPendaftar.push(getFormData());
    renderTable();
    resetForm();
    showNotif('✅ Data tersimpan! Lanjut input berikutnya');
    cekLimit();
}

function hapusSemua() {
    if (daftarPendaftar.length === 0) return alert('📭 Tidak ada data untuk dihapus');
    if (confirm('⚠️ Yakin ingin menghapus SEMUA data pendaftar?')) {
        daftarPendaftar = [];
        lastCounter = 101;
        renderTable();
        resetForm();
        showNotif('🗑️ Semua data telah dihapus!');
    }
}

function cekLimit() {
    let max = parseInt(jumlahInputEl.value);
    if (max > 0 && daftarPendaftar.length >= max) showNotif(`⚠️ Peringatan: Mencapai batas ${max} data!`);
}

// Event binding
document.getElementById('btnSimpan').onclick = simpanData;
document.getElementById('btnNext').onclick = nextData;
document.getElementById('btnResetForm').onclick = () => { resetForm(); showNotif('🔄 Form direset'); };
document.getElementById('btnHapusSemua').onclick = hapusSemua;

// Init
daftarPendaftar = [];
lastCounter = 101;
renderTable();
resetForm();