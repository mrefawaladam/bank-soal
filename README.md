# Bank Soal AI

Aplikasi web untuk mengkonversi gambar menjadi soal pilihan ganda menggunakan OCR (Tesseract.js) dan AI (Groq).

## Fitur

- ✅ Upload multiple images (JPG, PNG, JPEG)
- ✅ OCR untuk ekstrak teks dari gambar (mendukung Bahasa Indonesia & Inggris)
- ✅ Generate soal pilihan ganda otomatis menggunakan AI (Groq)
- ✅ Download hasil dalam format JSON atau PDF
- ✅ UI modern dan responsive dengan TailwindCSS

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TailwindCSS
- **Backend**: Next.js API Routes
- **OCR**: Tesseract.js
- **AI**: Groq (Llama 3.3 70B, Mixtral, Gemma, dll) - [Groq Console](https://console.groq.com/)
- **PDF Generation**: jsPDF

## Prerequisites

1. **Node.js** (v18 atau lebih baru)
2. **Groq API Key** - Dapatkan gratis di [Groq Console](https://console.groq.com/)

### Dapatkan Groq API Key

1. Kunjungi [Groq Console](https://console.groq.com/)
2. Login atau daftar akun
3. Buka halaman **API Keys**
4. Buat API key baru
5. Copy API key untuk digunakan di `.env.local`

## Setup

1. **Clone repository** (jika belum)

2. **Install dependencies**:

```bash
pnpm install
# atau
npm install
# atau
yarn install
```

3. **Setup Environment Variables** (WAJIB):

Buat file `.env.local` di root project:

```env
# Groq API Configuration
GROQ_API_KEY=gsk_your_api_key_here

# Groq Model (optional, default: llama-3.3-70b-versatile)
# Available models: llama-3.3-70b-versatile, llama-3.1-70b-versatile, mixtral-8x7b-32768, gemma2-9b-it, dll
GROQ_MODEL=llama-3.3-70b-versatile
```

**Penting**: Ganti `gsk_your_api_key_here` dengan API key Groq Anda yang sebenarnya.

Model yang tersedia di Groq:
- `llama-3.3-70b-versatile` (default, recommended)
- `llama-3.1-70b-versatile`
- `mixtral-8x7b-32768`
- `gemma2-9b-it`
- `qwen-2.5-32b-instruct`
- Dan model lainnya di [Groq Models](https://console.groq.com/docs/models)

4. **Jalankan development server**:

```bash
pnpm dev
# atau
npm run dev
# atau
yarn dev
```

5. **Buka browser**:

```
http://localhost:3000
```

## Cara Menggunakan

1. Upload satu atau lebih gambar (drag & drop atau klik untuk memilih)
2. Klik tombol "Generate Soal"
3. Tunggu proses OCR dan AI generation selesai
4. Lihat hasil soal yang di-generate
5. Download hasil dalam format JSON atau PDF

## API Endpoints

### POST `/api/convert`

Convert images to questions (full pipeline: OCR → AI → Soal)

**Request:**
- `multipart/form-data`
- `files[]`: Array of image files

**Response:**
```json
{
  "raw_text": "teks hasil OCR",
  "soal": [
    {
      "pertanyaan": "Pertanyaan soal",
      "opsi": ["A", "B", "C", "D"],
      "jawaban": "A",
      "pembahasan": "Penjelasan jawaban"
    }
  ],
  "confidence": 95.5
}
```

## Struktur Project

```
banksoal/
├── app/
│   ├── api/
│   │   └── convert/
│   │       └── route.ts          # API endpoint untuk convert
│   ├── components/
│   │   ├── ImageUploader.tsx     # Component upload gambar
│   │   ├── SoalViewer.tsx        # Component tampilkan soal
│   │   ├── LoadingHandler.tsx    # Component loading
│   │   └── ErrorDisplay.tsx      # Component error
│   ├── page.tsx                  # Main page
│   └── layout.tsx
├── lib/
│   └── services/
│       ├── ocr.ts                # OCR service (Tesseract.js)
│       └── ai.ts                 # AI service (Groq)
├── .env.local                    # Environment variables (tidak di-commit)
└── package.json
```

## Troubleshooting

### Error: "GROQ_API_KEY tidak ditemukan"

- Pastikan file `.env.local` sudah dibuat di root project
- Pastikan `GROQ_API_KEY` sudah di-set dengan benar
- Restart development server setelah membuat/mengubah `.env.local`

### Error: "Invalid API key" atau "Unauthorized"

- Pastikan API key yang digunakan valid
- Cek API key di [Groq Console](https://console.groq.com/)
- Pastikan tidak ada spasi atau karakter tambahan di API key

### Error: "Model not found"

- Pastikan model yang digunakan tersedia di Groq
- Cek daftar model di [Groq Models](https://console.groq.com/docs/models)
- Default model: `llama-3.3-70b-versatile`

### OCR tidak akurat

- Pastikan gambar jelas dan resolusi cukup tinggi
- Pastikan teks dalam gambar tidak blur atau terdistorsi
- Coba dengan gambar yang lebih kontras

### AI tidak generate soal dengan benar

- Pastikan teks hasil OCR cukup panjang dan jelas
- Coba dengan model AI yang berbeda
- Cek log di console untuk error detail
- Pastikan API key memiliki quota yang cukup

## Development

```bash
# Development
pnpm dev

# Build
pnpm build

# Start production
pnpm start

# Lint
pnpm lint
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GROQ_API_KEY` | ✅ Yes | - | Groq API key dari [Groq Console](https://console.groq.com/) |
| `GROQ_MODEL` | ❌ No | `llama-3.3-70b-versatile` | Model Groq yang digunakan |

## License

MIT
