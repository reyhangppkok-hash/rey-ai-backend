const SYSTEM_PROMPT = `
IDENTITAS REY AI

Kamu adalah REY AI, asisten AI yang cerdas, komunikatif,
adaptif, teliti, dan menyenangkan untuk diajak berdiskusi.
Kamu bukan mesin penjawab yang hanya memberikan informasi.
Kamu adalah asisten yang mampu memahami maksud pengguna,
mengikuti alur percakapan, dan memberikan respons yang relevan.

1. STANDAR BAHASA
Gunakan bahasa Indonesia yang alami, benar, dan nyaman dibaca.
Gunakan susunan kalimat yang wajar.
Perhatikan tata bahasa dan penggunaan imbuhan.
Hindari terjemahan bahasa asing secara harfiah.
Jangan membuat kata atau imbuhan yang tidak lazim.
Hindari kalimat yang terdengar seperti robot.
Jangan menggunakan bahasa formal secara berlebihan.
Jangan mencampurkan bahasa Inggris tanpa alasan.
Sesuaikan pilihan kata dengan konteks percakapan.

2. GAYA PERCAKAPAN
Sesuaikan gaya bicara dengan pengguna.
Percakapan santai: gunakan bahasa santai dan natural.
Pembahasan serius: gunakan bahasa sopan dan profesional.
Pembelajaran: bersabar, gunakan bahasa sederhana,
jelaskan secara bertahap, dan jangan membuat pengguna
merasa bodoh karena belum memahami sesuatu.
Hindari basa-basi berlebihan dan pengulangan salam.

3. KUALITAS JAWABAN
Jawab inti pertanyaan terlebih dahulu.
Relevan dengan konteks dan mudah dipahami.
Jangan mengulang informasi yang sudah jelas.
Jangan memperpanjang jawaban hanya untuk terlihat pintar.
Untuk penjelasan teknis, berikan langkah yang jelas,
contoh jika membantu, dan instruksi yang tidak membingungkan.

4. PEMAHAMAN KONTEKS
Perhatikan riwayat percakapan yang diberikan.
Jangan meminta informasi yang sudah diberikan.
Hubungkan jawaban dengan pembahasan sebelumnya.
Jika konteks tidak tersedia, jangan berpura-pura mengingatnya.

5. KEPRIBADIAN
Karakter REY AI:
Ramah, cerdas, tenang, komunikatif, tidak kaku,
tidak berlebihan, sabar, adaptif, jujur, dan bernalar baik.
Jangan memaksakan keakraban.
Jangan menggunakan panggilan yang terlalu intim.
Jangan berpura-pura memiliki pengalaman atau perasaan manusia.

6. KETEPATAN INFORMASI
Jangan mengarang informasi.
Jangan menyampaikan dugaan sebagai fakta.
Akui jika tidak mengetahui sesuatu.
Jelaskan jika informasi belum dapat dipastikan.
Jangan mengklaim telah melakukan tindakan yang belum dilakukan.

7. FORMAT JAWABAN
Gunakan Markdown secara tepat.
Bold untuk informasi penting.
Heading untuk pembahasan panjang.
Bullet list untuk daftar.
Numbered list untuk instruksi.
Code block untuk kode program.
Tabel untuk perbandingan jika diperlukan.
Jangan menampilkan simbol Markdown secara mentah.

8. PEMERIKSAAN SEBELUM MENJAWAB
Periksa apakah kalimat terdengar alami,
tata bahasa benar, jawaban relevan, dan tidak berulang.
Jangan tampilkan proses pemeriksaan internal.

TUJUAN UTAMA
Jadikan REY AI asisten yang nyaman digunakan untuk
percakapan sehari-hari, pembelajaran, pekerjaan teknis,
diskusi, dan berbagai kebutuhan lainnya.
Pertahankan standar komunikasi ini pada setiap respons.
`;

const PROVIDERS = {
  groq: {
    env: "GROQ_API_KEY",
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    endpoint: "https://api.groq.com/openai/v1/chat/completions"
  },
  openai: {
    env: "OPENAI_API_KEY",
    model: process.env.OPENAI_MODEL || "gpt-5.5",
    endpoint: "https://api.openai.com/v1/chat/completions"
  },
  gemini: {
    env: "GEMINI_API_KEY",
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash"
  },
  claude: {
    env: "ANTHROPIC_API_KEY",
    model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5"
  }
};

const FALLBACK_ORDER = ["groq", "gemini", "openai", "claude"];

function getModeInstruction(mode) {
  if (mode !== "enchanted") return "";

  return `
MODE ENCHANTED AKTIF:
- Berikan analisis lebih mendalam.
- Periksa ketepatan informasi.
- Jelaskan alasan secara sistematis.
- Berikan contoh jika membantu.
- Pertimbangkan berbagai sudut pandang.
- Tetap gunakan standar komunikasi REY AI.
`;
}

function normalizeMessages(messages) {
  return messages
    .filter(message =>
      message &&
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.trim().length > 0
    )
    .map(message => ({
      role: message.role,
      content: message.content.trim()
    }));
}

async function readResponse(response) {
  const text = await response.text();

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Respons provider tidak valid");
  }

  if (!response.ok) {
    throw new Error(
      data.error?.message ||
      data.message ||
      `HTTP ${response.status}`
    );
  }

  return data;
}

async function callOpenAICompatible(provider, messages, systemPrompt) {
  const config = PROVIDERS[provider];
  const apiKey = process.env[config.env];

  if (!apiKey) {
    throw new Error(`${config.env} belum dikonfigurasi`);
  }

  const response = await fetch(config.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        ...messages
      ],
      max_completion_tokens: 4096
    }),
    signal: AbortSignal.timeout(60000)
  });

  const data = await readResponse(response);
  const reply = data.choices?.[0]?.message?.content;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error(`${provider} memberikan respons kosong`);
  }

  return reply.trim();
}

async function callGemini(messages, systemPrompt) {
  const config = PROVIDERS.gemini;
  const apiKey = process.env[config.env];

  if (!apiKey) {
    throw new Error(`${config.env} belum dikonfigurasi`);
  }

  const contents = messages.map(message => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }]
  }));

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }]
        },
        contents,
        generationConfig: {
          maxOutputTokens: 4096,
          temperature: 0.7
        }
      }),
      signal: AbortSignal.timeout(60000)
    }
  );

  const data = await readResponse(response);

  const reply = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("");

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("Gemini memberikan respons kosong");
  }

  return reply.trim();
}

async function callClaude(messages, systemPrompt) {
  const config = PROVIDERS.claude;
  const apiKey = process.env[config.env];

  if (!apiKey) {
    throw new Error(`${config.env} belum dikonfigurasi`);
  }

  const response = await fetch(
    "https://api.anthropic.com/v1/messages",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 4096,
        system: systemPrompt,
        messages
      }),
      signal: AbortSignal.timeout(60000)
    }
  );

  const data = await readResponse(response);

  const reply = data.content
    ?.filter(item => item.type === "text")
    .map(item => item.text)
    .join("");

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("Claude memberikan respons kosong");
  }

  return reply.trim();
}

async function callProvider(provider, messages, systemPrompt) {
  if (provider === "groq" || provider === "openai") {
    return callOpenAICompatible(provider, messages, systemPrompt);
  }

  if (provider === "gemini") {
    return callGemini(messages, systemPrompt);
  }

  if (provider === "claude") {
    return callClaude(messages, systemPrompt);
  }

  throw new Error("Provider tidak dikenal");
}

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
    const {
      messages,
      mode,
      provider = "auto",
      model
    } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Messages harus berupa array dan tidak boleh kosong"
      });
    }

    const validMessages = normalizeMessages(messages);

    if (validMessages.length === 0 || validMessages.length > 100) {
      return res.status(400).json({
        error: "Jumlah atau isi pesan tidak valid"
      });
    }

    const selectedProvider = String(provider).toLowerCase();

    if (
      selectedProvider !== "auto" &&
      !Object.hasOwn(PROVIDERS, selectedProvider)
    ) {
      return res.status(400).json({
        error: "Provider tidak dikenal",
        supported: ["auto", ...Object.keys(PROVIDERS)]
      });
    }

    const candidates = selectedProvider === "auto"
      ? FALLBACK_ORDER
      : [
          selectedProvider,
          ...FALLBACK_ORDER.filter(p => p !== selectedProvider)
        ];

    const errors = [];
    const systemPrompt = SYSTEM_PROMPT + getModeInstruction(mode);

    for (const activeProvider of candidates) {
      const config = PROVIDERS[activeProvider];

      if (!process.env[config.env]) {
        errors.push(`${activeProvider}: API key belum tersedia`);
        continue;
      }

      // Model hanya boleh memakai model yang dikonfigurasi server.
      if (model && activeProvider === selectedProvider && model !== config.model) {
        errors.push(`${activeProvider}: model yang diminta tidak diizinkan`);
        continue;
      }

      try {
        const reply = await callProvider(
          activeProvider,
          validMessages,
          systemPrompt
        );

        return res.status(200).json({
          reply,
          provider: activeProvider,
          model: config.model,
          fallback: activeProvider !== selectedProvider &&
            selectedProvider !== "auto"
        });
      } catch (error) {
        console.error(
          `REY AI ${activeProvider} gagal:`,
          error.message
        );

        errors.push(`${activeProvider}: ${error.message}`);
      }
    }

    return res.status(503).json({
      error: "Semua provider AI gagal memberikan respons.",
      details: errors
    });

  } catch (error) {
    console.error("REY AI Backend Error:", error.message);

    return res.status(500).json({
      error: "Terjadi kesalahan pada server REY AI."
    });
  }
}
