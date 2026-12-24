// Supabase Edge Function: scan-receipt
// Receives a base64 receipt photo, asks Google Gemini (free tier, no credit
// card needed) to read it, returns structured items for the user to review
// before anything is saved as a transaction. The Gemini API key lives only
// here, as a Supabase secret — it never reaches the browser.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const PROMPT = `Kamu membaca foto struk belanja Indonesia dan mengembalikan HANYA JSON valid.

Format output WAJIB persis seperti ini:
{
  "merchant": "nama toko atau null kalau tidak terbaca",
  "date": "YYYY-MM-DD atau null kalau tidak terbaca",
  "items": [
    { "name": "nama barang", "qty": 1, "price": 15000, "category_guess": "Makanan" }
  ],
  "total": 15000
}

Aturan:
- "price" adalah harga TOTAL untuk baris itu (sudah dikali qty), dalam Rupiah, angka murni tanpa titik/koma pemisah.
- "category_guess" pilih salah satu dari: Makanan, Transportasi, Belanja, Tagihan, Kesehatan, Hiburan, Lainnya — tebak berdasarkan nama barang.
- Kalau ada baris diskon/pajak/biaya layanan, masukkan sebagai item terpisah dengan nama aslinya, JANGAN dihitung ulang ke item lain.
- Kalau foto buram/tidak jelas sebagian, tetap kembalikan apa yang terbaca, jangan mengarang harga.
- Kalau sama sekali bukan struk belanja, kembalikan {"error": "bukan struk belanja"}.

Baca struk ini dan kembalikan JSON sesuai format di atas.`

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { image, mediaType } = await req.json()
    if (!image) {
      return new Response(JSON.stringify({ error: 'Tidak ada gambar yang dikirim' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Server belum dikonfigurasi (API key kosong)' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: PROMPT },
                { inline_data: { mime_type: mediaType || 'image/jpeg', data: image } },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    )

    if (!response.ok) {
      const errText = await response.text()
      console.error('Gemini API error:', response.status, errText)
      return new Response(JSON.stringify({ error: `AI API error: ${errText}` }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      console.error('JSON parse failed. Raw text was:', text)
      return new Response(JSON.stringify({ error: 'AI mengembalikan format tidak valid', raw: text }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Unexpected error in scan-receipt:', err)
    return new Response(JSON.stringify({ error: err.message || 'Terjadi kesalahan' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
