import Groq from 'groq-sdk';

export interface Soal {
  pertanyaan: string;
  opsi: string[];
  jawaban: string;
  pembahasan: string;
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '',
});

/**
 * Generate questions from text using Groq AI
 */
export async function generateSoal(text: string): Promise<Soal[]> {
  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

  const prompt = `Buatkan 5 soal pilihan ganda dari teks berikut:
"${text}"

Format output harus JSON object dengan struktur:
{
  "soal": [
    {
      "pertanyaan": "pertanyaan soal",
      "opsi": ["opsi A", "opsi B", "opsi C", "opsi D"],
      "jawaban": "opsi yang benar (A/B/C/D)",
      "pembahasan": "penjelasan jawaban"
    }
  ]
}

Hanya kembalikan JSON object saja, tanpa teks tambahan.`;

  try {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY tidak ditemukan. Silakan set di .env.local');
    }

    const response = await groq.chat.completions.create({
      model,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    });

    const responseText = response.choices[0]?.message?.content?.trim() || '';

    if (!responseText) {
      throw new Error('Tidak ada response dari Groq API');
    }

    // Remove markdown code blocks if present
    let jsonText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    // Try to parse as JSON directly
    let parsed: any;
    try {
      parsed = JSON.parse(jsonText);
    } catch (e) {
      // If direct parse fails, try to extract JSON from text
      const jsonObjectMatch = jsonText.match(/\{[\s\S]*\}/);
      const jsonArrayMatch = jsonText.match(/\[[\s\S]*\]/);
      
      if (jsonObjectMatch) {
        parsed = JSON.parse(jsonObjectMatch[0]);
      } else if (jsonArrayMatch) {
        parsed = JSON.parse(jsonArrayMatch[0]);
      } else {
        throw new Error('Tidak dapat parse response dari Groq API sebagai JSON');
      }
    }

    // Extract soal array from parsed response
    let soalArray: Soal[] = [];
    
    if (Array.isArray(parsed)) {
      // If response is directly an array
      soalArray = parsed;
    } else if (parsed.soal && Array.isArray(parsed.soal)) {
      // If response is an object with "soal" key
      soalArray = parsed.soal;
    } else if (parsed.questions && Array.isArray(parsed.questions)) {
      // Alternative key name
      soalArray = parsed.questions;
    } else {
      throw new Error('Format response tidak valid. Expected array atau object dengan key "soal"');
    }

    // Validate and clean up soal
    return soalArray
      .filter((s) => s.pertanyaan && s.opsi && s.jawaban)
      .map((s) => ({
        pertanyaan: s.pertanyaan.trim(),
        opsi: Array.isArray(s.opsi) ? s.opsi.map((o) => String(o).trim()) : [],
        jawaban: String(s.jawaban).trim(),
        pembahasan: s.pembahasan?.trim() || '',
      }));
  } catch (error) {
    console.error('Error generating soal:', error);
    
    // Fallback: return empty array or basic structure
    throw new Error(
      error instanceof Error
        ? error.message
        : 'Gagal generate soal. Pastikan GROQ_API_KEY sudah di-set dan valid.'
    );
  }
}

