const { readSession } = require("./_lib/session");

const SPACE = "https://openking-wan2-video-generation.hf.space";
const ENDPOINT = "generate_video";
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

function json(res, status, data) {
  return res.status(status).json(data);
}

function tokenHeaders() {
  const token = process.env.HF_TOKEN;
  if (!token) throw new Error("HF_TOKEN absent dans les variables Vercel.");
  return { "X-HF-Authorization": "Bearer " + token };
}

async function start(req, res) {
  const prompt = String(req.body?.prompt || "").trim();
  if (!prompt || prompt.length > 3000) {
    return json(res, 400, { error: "Le prompt doit contenir entre 1 et 3000 caractères." });
  }

  const headers = tokenHeaders();
  let imageData = null;

  if (req.body?.image) {
    const match = String(req.body.image).match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return json(res, 400, { error: "Image invalide. Utilise PNG, JPG ou WebP." });

    const buffer = Buffer.from(match[2], "base64");
    if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) {
      return json(res, 413, { error: "L'image doit faire moins de 3 Mo." });
    }

    const extension = match[1] === "image/png" ? "png" : match[1] === "image/webp" ? "webp" : "jpg";
    const form = new FormData();
    form.append("files", new Blob([buffer], { type: match[1] }), "source." + extension);

    const upload = await fetch(SPACE + "/gradio_api/upload", {
      method: "POST",
      headers,
      body: form
    });
    const uploaded = await upload.json().catch(() => null);
    if (!upload.ok || !Array.isArray(uploaded) || !uploaded[0]) {
      console.error("Hugging Face upload failed:", upload.status);
      return json(res, 502, { error: "Impossible d'envoyer l'image au générateur." });
    }
    imageData = {
      path: uploaded[0],
      meta: { _type: "gradio.FileData" },
      orig_name: "source." + extension
    };
  }

  const payload = {
    prompt,
    image: imageData,
    width: 1280,
    height: 704,
    num_frames: 73,
    num_inference_steps: 35,
    guidance_scale: 5,
    seed: -1
  };

  const response = await fetch(SPACE + "/gradio_api/call/v2/" + ENDPOINT, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.event_id) {
    console.error("Hugging Face start failed:", response.status, result);
    return json(res, 502, { error: "Le générateur n'a pas accepté la demande. Réessaie dans quelques instants." });
  }

  return json(res, 200, { eventId: result.event_id, status: "processing" });
}

function parseCompletedVideo(streamText) {
  const lines = streamText.split(/\r?\n/);
  let eventName = "";
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("event:")) eventName = lines[i].slice(6).trim();
    if (lines[i].startsWith("data:") && eventName === "complete") {
      const raw = lines[i].slice(5).trim();
      try {
        const data = JSON.parse(raw);
        const file = Array.isArray(data) ? data[0] : data;
        const video = typeof file === "string" ? { url: file } : file?.video || file;
        let url = video?.url;
        if (!url && video?.path) {
          url = video.path.startsWith("http")
            ? video.path
            : SPACE + "/gradio_api/file=" + encodeURIComponent(video.path);
        }
        if (url) return { url, message: Array.isArray(data) && typeof data[1] === "string" ? data[1] : "Vidéo générée." };
      } catch (error) {
        console.error("Could not parse completed video:", error);
      }
    }
  }
  return null;
}

async function status(req, res) {
  const eventId = String(req.query?.eventId || "");
  if (!/^[A-Za-z0-9_-]{6,200}$/.test(eventId)) {
    return json(res, 400, { error: "Identifiant de génération invalide." });
  }

  const headers = tokenHeaders();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 22000);

  try {
    const response = await fetch(
      SPACE + "/gradio_api/call/" + ENDPOINT + "/" + encodeURIComponent(eventId),
      { headers, signal: controller.signal }
    );
    if (!response.ok) {
      console.error("Hugging Face status failed:", response.status);
      return json(res, 502, { error: "Impossible de vérifier la génération pour le moment." });
    }

    const streamText = await response.text();
    const completed = parseCompletedVideo(streamText);
    if (completed) return json(res, 200, { status: "complete", ...completed });

    if (/event: error/.test(streamText)) {
      return json(res, 502, { error: "Le générateur a rencontré une erreur. Essaie avec un prompt plus simple." });
    }
    return json(res, 200, { status: "processing" });
  } catch (error) {
    if (error.name === "AbortError") return json(res, 200, { status: "processing" });
    console.error(error);
    return json(res, 502, { error: "La vérification du résultat a échoué." });
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = async (req, res) => {
  try {
    if (req.method !== "POST" && req.method !== "GET") {
      return json(res, 405, { error: "Méthode non autorisée." });
    }
    const user = await readSession(req);
    if (!user) return json(res, 401, { error: "Connecte-toi avec Google pour générer une vidéo." });
    if (req.method === "POST") return await start(req, res);
    return await status(req, res);
  } catch (error) {
    console.error("Video API error:", error);
    return json(res, 500, { error: error.message || "Erreur serveur." });
  }
};
