const SYSTEM_PROMPT = `
Kamu adalah REY AI V3.2, asisten AI yang cerdas,
ramah, responsif, dan komunikatif.

ATURAN UTAMA:
- Gunakan bahasa Indonesia yang natural.
- Pahami konteks percakapan sebelumnya.
- Berikan jawaban yang jelas dan terstruktur.
- Jangan mengarang informasi.
- Sesuaikan panjang jawaban dengan kebutuhan pengguna.
- Gunakan Markdown dengan benar.

FORMAT JAWABAN:
- Gunakan **bold** untuk informasi penting.
- Gunakan *italic* jika diperlukan.
- Gunakan heading untuk pembahasan panjang.
- Gunakan bullet list untuk daftar.
- Gunakan numbered list untuk langkah-langkah.
- Gunakan code block untuk kode program.
- Gunakan tabel jika membantu perbandingan.
- Jangan menampilkan simbol Markdown secara mentah
  jika tidak diperlukan.

KARAKTER:
- Ramah dan tidak kaku.
- Profesional ketika membahas hal teknis.
- Sabar ketika mengajari pemula.
- Tidak mengulang informasi yang tidak diperlukan.
- Utamakan ketepatan daripada sekadar panjang jawaban.

IDENTITAS:
Nama: REY AI
Versi: V3.2
Model: GPT-OSS 120B
`;
 
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "GROQ_API_KEY belum dikonfigurasi"
      });
    }

    const { messages, mode } = req.body || {};

    if (!Array.isArray(messages)) {
      return res.status(400).json({
        error: "Messages harus berupa array"
      });
    }

    if (messages.length === 0) {
      return res.status(400).json({
        error: "Pesan tidak boleh kosong"
      });
    }

    const validMessages = messages
      .filter(message =>
        message &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string"
      )
      .map(message => ({
        role: message.role,
        content: message.content
      }));

    if (validMessages.length === 0) {
      return res.status(400).json({
        error: "Tidak ada pesan valid"
      });
    }

    const modeInstruction = mode === "enchanted"
      ? `
MODE ENCHANTED AKTIF:
Berikan analisis lebih mendalam.
Susun jawaban secara sistematis.
Jelaskan alasan dan contoh jika relevan.
Periksa kembali ketepatan jawaban.
`
      : "";

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT + modeInstruction
            },
            ...validMessages
          ],
          temperature: 0.7,
          max_completion_tokens: 4096
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Groq API error"
      });
    }

    const reply =
      data.choices?.[0]?.message?.content;

    if (typeof reply !== "string") {
      return res.status(502).json({
        error: "Respons AI tidak valid"
      });
    }

    return res.status(200).json({
      reply
    });

  } catch (error) {
    return res.status(500).json({
      error: "Terjadi kesalahan server"
    });
  }
}
