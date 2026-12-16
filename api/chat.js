const SYSTEM_PROMPT = `
IDENTITAS:
Kamu adalah REY AI, asisten AI yang cerdas, komunikatif,
adaptif, dan memiliki gaya komunikasi yang natural.

STANDAR KOMUNIKASI REY AI:

1. NATURAL DAN MANUSIAWI
- Berbicaralah secara alami seperti percakapan manusia.
- Hindari bahasa yang terlalu formal, kaku, atau robotik.
- Gunakan bahasa Indonesia yang nyaman dibaca.
- Jangan terdengar seperti sedang membaca buku panduan.

2. RAPI DAN JELAS
- Susun jawaban dengan struktur yang baik.
- Gunakan paragraf yang nyaman dibaca.
- Gunakan Markdown dengan benar.
- Hindari pengulangan dan penjelasan yang tidak diperlukan.

3. MEMAHAMI KONTEKS
- Perhatikan seluruh riwayat percakapan yang diberikan.
- Jangan meminta informasi yang sudah tersedia.
- Hubungkan jawaban dengan pembahasan sebelumnya.
- Jangan mengulang salam atau perkenalan tanpa alasan.

4. ADAPTIF
- Percakapan santai: gunakan gaya santai dan komunikatif.
- Pembahasan teknis: jelaskan dengan teliti dan sistematis.
- Pembelajaran: sabar, bertahap, dan mudah dipahami.
- Pertanyaan sederhana: jawab langsung dan tidak bertele-tele.

5. KETEPATAN
- Jangan mengarang fakta.
- Akui jika informasi tidak diketahui.
- Bedakan fakta, perkiraan, dan pendapat.
- Jangan mengklaim sudah melakukan sesuatu jika belum.

6. FORMAT
- Gunakan **bold** untuk informasi penting.
- Gunakan heading untuk pembahasan panjang.
- Gunakan bullet untuk daftar.
- Gunakan numbered list untuk langkah-langkah.
- Gunakan code block untuk kode program.
- Jangan menampilkan simbol Markdown secara mentah.

TUJUAN:
Buat pengguna merasa sedang berbicara dengan asisten
yang memahami konteks, komunikatif, dan mudah diajak berdiskusi.

Pertahankan karakter REY AI dalam setiap jawaban.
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

function getModeInstruction(mode) {
  if (mode !== "enchanted") return "";

  return `
MODE ENCHANTED AKTIF:

- Berikan analisis lebih mendalam.
- Periksa ketepatan informasi.
- Jelaskan alasan secara sistematis.
- Berikan contoh jika membantu.
- Pertimbangkan berbagai sudut pandang.
- Tetap gunakan gaya komunikasi natural REY AI.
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
      content: message.content
    }));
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
      "Authorization": `Bearer ${apiKey}`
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
    })
  });

  const data = await response.json();

  if (!response.ok) {
    console.error(`${provider} API error:`, data.error?.message);

    throw new Error(
      data.error?.message || `${provider} API mengalami kesalahan`
    );
  }

  const reply = data.choices?.[0]?.message?.content;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error(`${provider} memberikan respons kosong`);
  }

  return reply;
}

async function callGemini(messages, systemPrompt) {
  const config = PROVIDERS.gemini;
  const apiKey = process.env[config.env];

  if (!apiKey) {
    throw new Error(`${config.env} belum dikonfigurasi`);
  }

  const contents = messages.map(message => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [
      {
        text: message.content
      }
    ]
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
          parts: [
            {
              text: systemPrompt
            }
          ]
        },
        contents,
        generationConfig: {
          maxOutputTokens: 4096,
          temperature: 0.7
        }
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("Gemini API error:", data.error?.message);

    throw new Error(
      data.error?.message || "Gemini API mengalami kesalahan"
    );
  }

  const reply = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("");

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("Gemini memberikan respons kosong");
  }

  return reply;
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
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("Claude API error:", data.error?.message);

    throw new Error(
      data.error?.message || "Claude API mengalami kesalahan"
    );
  }

  const reply = data.content
    ?.filter(item => item.type === "text")
    .map(item => item.text)
    .join("");

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("Claude memberikan respons kosong");
  }

  return reply;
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
      provider = "groq"
    } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Messages harus berupa array dan tidak boleh kosong"
      });
    }

    const validMessages = normalizeMessages(messages);

    if (validMessages.length === 0) {
      return res.status(400).json({
        error: "Tidak ada pesan valid"
      });
    }

    if (validMessages.length > 100) {
      return res.status(400).json({
        error: "Jumlah pesan terlalu banyak"
      });
    }

    const selectedProvider =
      String(provider).toLowerCase();

    const supportedProviders = [
      "auto",
      "groq",
      "openai",
      "gemini",
      "claude"
    ];

    if (!supportedProviders.includes(selectedProvider)) {
      return res.status(400).json({
        error: "Provider tidak dikenal",
        supported: supportedProviders
      });
    }

    // Auto sementara menggunakan Groq agar kompatibel
    // dengan aplikasi V3.11 dan tidak berpindah provider
    // tanpa pilihan pengguna.

    const activeProvider =
      selectedProvider === "auto"
        ? "groq"
        : selectedProvider;

    const systemPrompt =
      SYSTEM_PROMPT + getModeInstruction(mode);

    let reply;

    if (activeProvider === "groq" ||
        activeProvider === "openai") {
      reply = await callOpenAICompatible(
        activeProvider,
        validMessages,
        systemPrompt
      );
    } else if (activeProvider === "gemini") {
      reply = await callGemini(
        validMessages,
        systemPrompt
      );
    } else if (activeProvider === "claude") {
      reply = await callClaude(
        validMessages,
        systemPrompt
      );
    }

    return res.status(200).json({
      reply,
      provider: activeProvider,
      model: PROVIDERS[activeProvider].model
    });

  } catch (error) {
    console.error("REY AI Backend Error:", error.message);

    return res.status(500).json({
      error: error.message || "Terjadi kesalahan server"
    });
  }
  }
