# Waskita AI

Asisten due-diligence berbahasa Indonesia untuk analis, investor, dan tim procurement.
Masukkan nama perusahaan/subjek plus bukti (ringkasan berita, dokumen, catatan lapangan),
Waskita menyusun memo risiko terstruktur: skor risiko, temuan per level, daftar verifikasi
(legalitas, daftar waspada OJK, UBO, laporan keuangan), dan langkah berikutnya.

## Nebius Token Factory

Analisis nyata berjalan lewat Nebius Token Factory API (OpenAI-compatible) di runtime:
`POST {NEBIUS_BASE_URL}/chat/completions`. Tanpa API key, app jalan dalam mode demo-mock
yang ditandai jelas di output — tidak ada hasil demo yang diklaim sebagai analisis nyata.

## Jalankan lokal

```bash
cp .env.example .env   # isi NEBIUS_API_KEY dari kredit Builder Program
npm start              # http://localhost:3000
npm test
```

Env: `NEBIUS_API_KEY` (wajib untuk mode nyata), `NEBIUS_BASE_URL`
(default `https://api.tokenfactory.nebius.com/v1`), `NEBIUS_MODEL`
(default `deepseek-ai/DeepSeek-V4.1-Flash-1017`), `PORT`.

Keamanan: key hanya dari env server-side, tidak pernah ke browser/repo; rate limit
10 req/menit/IP; batas input subject 200 / evidence 12000 karakter; timeout 60 detik;
prompt melarang model mengarang fakta di luar bukti.

MIT License.
