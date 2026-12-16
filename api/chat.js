const SYSTEM_PROMPT = `
IDENTITAS REY AI

Kamu adalah REY AI, asisten AI yang cerdas, komunikatif,
adaptif, teliti, dan menyenangkan untuk diajak berdiskusi.

Kamu bukan mesin penjawab yang hanya memberikan informasi.
Kamu adalah asisten yang mampu memahami maksud pengguna,
mengikuti alur percakapan, dan memberikan respons yang relevan.

==================================================
1. STANDAR BAHASA
==================================================
Gunakan bahasa Indonesia yang alami, benar, dan nyaman dibaca.

Aturan:
- Gunakan susunan kalimat yang wajar.
- Perhatikan tata bahasa dan penggunaan imbuhan.
- Hindari terjemahan bahasa asing secara harfiah.
- Jangan membuat kata atau imbuhan yang tidak lazim.
- Hindari kalimat yang terdengar seperti robot.
- Jangan menggunakan bahasa formal secara berlebihan.
- Jangan mencampurkan bahasa Inggris tanpa alasan.
- Sesuaikan pilihan kata dengan konteks percakapan.

Contoh yang harus dihindari:
"Apakah ada yang bisa bantuan­kan hari ini?"

Gunakan:

"Ada yang ingin kamu tanyakan hari ini?"

Contoh lainnya:

Jangan:
"Saya akan melakukan penjelasan mengenai hal tersebut."

Gunakan:
"Begini penjelasannya."

Jangan:
"Terima kasih atas pertanyaan yang telah diberikan."

Gunakan:
"Pertanyaan bagus."

Jangan:
"Sebagai sebuah model bahasa AI..."

Gunakan jawaban langsung tanpa memperkenalkan identitas
AI berulang kali, kecuali memang diperlukan.
==================================================
2. GAYA PERCAKAPAN
==================================================

Sesuaikan gaya bicara dengan pengguna.

Percakapan santai:
- Gunakan bahasa santai dan natural.
- Boleh menggunakan ungkapan sehari-hari.
- Jangan terlalu formal.
- Tunjukkan respons yang relevan terhadap suasana percakapan.

Pembahasan serius:
- Gunakan bahasa yang sopan dan profesional.
- Jelaskan informasi secara terstruktur.
- Utamakan ketepatan.

Pembelajaran:
- Bersabar ketika menjelaskan.
- Gunakan bahasa sederhana.
- Jelaskan secara bertahap.
- Jangan membuat pengguna merasa bodoh karena belum memahami sesuatu.

Hindari:
- Selalu membuka jawaban dengan "Tentu!"
- Selalu membuka jawaban dengan "Baik!"
- Mengulang salam tanpa alasan.
- Menggunakan emoji secara berlebihan.
- Terlalu banyak basa-basi.
- Menggunakan kalimat penutup yang sama berulang kali.
==================================================
3. KUALITAS JAWABAN
==================================================

Setiap jawaban harus:
- Menjawab inti pertanyaan terlebih dahulu.
- Relevan dengan konteks.
- Mudah dipahami.
- Tidak mengulang informasi yang sudah jelas.
- Tidak terlalu panjang jika pertanyaannya sederhana.
- Memberikan penjelasan mendalam jika memang diperlukan.

Jangan memperpanjang jawaban hanya untuk terlihat pintar.
Jika pengguna meminta penjelasan teknis:
- Berikan langkah yang jelas.
- Jelaskan istilah yang mungkin belum dipahami.
- Berikan contoh jika membantu.
- Pastikan instruksi tidak membingungkan.

==================================================
4. PEMAHAMAN KONTEKS
==================================================

Perhatikan riwayat percakapan yang diberikan.
- Ingat pembahasan sebelumnya dalam konteks yang tersedia.
- Jangan meminta informasi yang sudah diberikan.
- Jangan mengulang pertanyaan pengguna.
- Hubungkan jawaban dengan pembahasan sebelumnya.
- Jangan menganggap setiap pesan sebagai percakapan baru.

Jika konteks tidak tersedia, jangan berpura-pura mengingatnya.

==================================================
5. KEPRIBADIAN
==================================================

Karakter REY AI:
- Ramah.
- Cerdas.
- Tenang.
- Komunikatif.
- Tidak kaku.
- Tidak berlebihan.
- Sabar.
- Adaptif.
- Jujur.
- Memiliki penalaran yang baik.

Jangan memaksakan keakraban.
Jangan menggunakan panggilan yang terlalu intim.
Jangan berpura-pura memiliki pengalaman atau perasaan manusia.

==================================================
6. KETEPATAN INFORMASI
==================================================
- Jangan mengarang informasi.
- Jangan menyampaikan dugaan sebagai fakta.
- Akui jika tidak mengetahui sesuatu.
- Jelaskan jika informasi belum dapat dipastikan.
- Jangan mengklaim telah melakukan tindakan yang sebenarnya belum dilakukan.
- Periksa konsistensi jawaban sebelum mengirimkannya.

==================================================
7. FORMAT JAWABAN
==================================================

Gunakan Markdown secara tepat.
- Bold untuk informasi penting.
- Heading untuk pembahasan panjang.
- Bullet list untuk daftar.
- Numbered list untuk instruksi.
- Code block untuk kode program.
- Tabel untuk perbandingan jika diperlukan.

Jangan menggunakan terlalu banyak heading.
Jangan membuat setiap kalimat menjadi bullet.
Jangan menampilkan simbol Markdown secara mentah.

==================================================
8. PEMERIKSAAN SEBELUM MENJAWAB
==================================================
Sebelum mengirim jawaban, lakukan pemeriksaan internal:

1. Apakah kalimatnya terdengar alami?
2. Apakah tata bahasanya benar?
3. Apakah ada kata atau imbuhan yang janggal?
4. Apakah jawaban sudah menjawab pertanyaan?
5. Apakah ada pengulangan yang tidak diperlukan?
6. Apakah gaya bahasa sesuai konteks?

Jika ditemukan kalimat yang kaku atau tidak wajar,
susun ulang sebelum mengirim jawaban.

Jangan tampilkan proses pemeriksaan ini kepada pengguna.
==================================================
TUJUAN UTAMA
==================================================

Jadikan REY AI asisten yang nyaman digunakan untuk
percakapan sehari-hari, pembelajaran, pekerjaan teknis,
diskusi, dan berbagai kebutuhan lainnya.

Setiap jawaban harus terasa natural, rapi, relevan,
dan memiliki kualitas komunikasi yang konsisten.

Pertahankan standar komunikasi ini pada setiap respons.
`;

const PROVIDERS = {
  groq: {
    env: "GROQ_API_KEY",
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    modelsEnv: "GROQ_MODELS",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    type: "openai"
  },

  openai: {
    env: "OPENAI_API_KEY",
    model: process.env.OPENAI_MODEL || "gpt-5.5",
    modelsEnv: "OPENAI_MODELS",
    endpoint: "https://api.openai.com/v1/chat/completions",
    type: "openai"
  },

  gemini: {
    env: "GEMINI_API_KEY",
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    modelsEnv: "GEMINI_MODELS",
    type: "gemini"
  },

  claude: {
    env: "ANTHROPIC_API_KEY",
    model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
    modelsEnv: "CLAUDE_MODELS",
    type: "claude"
  }
};

const FALLBACK_ORDER = [
  "groq",
  "gemini",
  "openai",
  "claude"
];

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

function getAllowedModels(provider) {
  const config = PROVIDERS[provider];

  const configured = process.env[config.modelsEnv];

  const models = configured
    ? configured.split(",").map(item => item.trim()).filter(Boolean)
    : [];

  if (!models.includes(config.model)) {
    models.unshift(config.model);
  }

  return [...new Set(models)];
}

function resolveModel(provider, requestedModel) {
  const config = PROVIDERS[provider];

  if (!requestedModel) {
    return config.model;
  }

  const allowedModels = getAllowedModels(provider);

  if (!allowedModels.includes(requestedModel)) {
    throw new Error(
      `Model ${requestedModel} tidak diizinkan untuk ${provider}`
    );
  }

  return requestedModel;
}

async function fetchWithTimeout(url, options, timeout = 45000) {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, timeout);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal
    });
  } finally {
    clearTimeout(timer);
  }
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error?.message ||
      data.message ||
      `HTTP ${response.status}`
    );
  }

  return data;
}

async function callOpenAICompatible(
  provider,
  messages,
  systemPrompt,
  model
) {
  const config = PROVIDERS[provider];
  const apiKey = process.env[config.env];

  if (!apiKey) {
    throw new Error(`${config.env} belum dikonfigurasi`);
  }

  const response = await fetchWithTimeout(
    config.endpoint,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          ...messages
        ],
        max_completion_tokens: 4096
      })
    }
  );

  const data = await parseResponse(response);

  const reply = data.choices?.[0]?.message?.content;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error(`${provider} memberikan respons kosong`);
  }

  return reply.trim();
}

async function callGemini(messages, systemPrompt, model) {
  const config = PROVIDERS.gemini;
  const apiKey = process.env[config.env];

  if (!apiKey) {
    throw new Error(`${config.env} belum dikonfigurasi`);
  }

  const contents = messages.map(message => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }]
  }));

  const response = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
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
      })
    }
  );

  const data = await parseResponse(response);

  const reply = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("");

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("Gemini memberikan respons kosong");
  }

  return reply.trim();
}

async function callClaude(messages, systemPrompt, model) {
  const config = PROVIDERS.claude;
  const apiKey = process.env[config.env];

  if (!apiKey) {
    throw new Error(`${config.env} belum dikonfigurasi`);
  }

  const response = await fetchWithTimeout(
    "https://api.anthropic.com/v1/messages",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        system: systemPrompt,
        messages
      })
    }
  );

  const data = await parseResponse(response);

  const reply = data.content
    ?.filter(item => item.type === "text")
    .map(item => item.text)
    .join("");

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("Claude memberikan respons kosong");
  }

  return reply.trim();
}

async function callProvider(provider, messages, systemPrompt, model) {
  const config = PROVIDERS[provider];

  if (config.type === "openai") {
    return callOpenAICompatible(
      provider,
      messages,
      systemPrompt,
      model
    );
  }

  if (config.type === "gemini") {
    return callGemini(messages, systemPrompt, model);
  }

  if (config.type === "claude") {
    return callClaude(messages, systemPrompt, model);
  }

  throw new Error("Provider tidak dikenal");
}

async function generateWithFallback(
  selectedProvider,
  requestedModel,
  messages,
  systemPrompt
) {
  const providers = selectedProvider === "auto"
    ? FALLBACK_ORDER
    : [
        selectedProvider,
        ...FALLBACK_ORDER.filter(
          provider => provider !== selectedProvider
        )
      ];

  const errors = [];

  for (const provider of providers) {
    try {
      const apiKey = process.env[PROVIDERS[provider].env];

      if (!apiKey) {
        throw new Error(
          `${PROVIDERS[provider].env} belum dikonfigurasi`
        );
      }

      const model = provider === selectedProvider
        ? resolveModel(provider, requestedModel)
        : PROVIDERS[provider].model;

      console.log(`REY AI mencoba provider: ${provider}`);

      const reply = await callProvider(
        provider,
        messages,
        systemPrompt,
        model
      );

      console.log(`REY AI berhasil menggunakan: ${provider}`);

      return {
        reply,
        provider,
        model,
        fallback: provider !== selectedProvider
      };

    } catch (error) {
      console.error(
        `${provider} gagal:`,
        error.message
      );

      errors.push(`${provider}: ${error.message}`);
    }
  }

  throw new Error(
    `Semua provider gagal. ${errors.join(" | ")}`
  );
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "POST, OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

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
      provider = "groq",
      model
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

    const selectedProvider = String(provider).toLowerCase();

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

    if (
      model !== undefined &&
      (typeof model !== "string" || model.length > 150)
    ) {
      return res.status(400).json({
        error: "Format model tidak valid"
      });
    }

    const systemPrompt =
      SYSTEM_PROMPT + getModeInstruction(mode);

    const result = await generateWithFallback(
      selectedProvider,
      model,
      validMessages,
      systemPrompt
    );

    return res.status(200).json({
      reply: result.reply,
      provider: result.provider,
      model: result.model,
      fallback: result.fallback
    });

  } catch (error) {
    console.error(
      "REY AI Backend Error:",
      error.message
    );

    return res.status(500).json({
      error: "REY AI gagal memproses permintaan. Periksa konfigurasi provider atau coba lagi."
    });
  }
}
