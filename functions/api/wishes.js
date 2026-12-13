const MAX_NAME = 36;
const MAX_MESSAGE = 240;
const TTL_SECONDS = 60 * 60 * 24 * 30;
const THEMES = new Set(["evergreen", "noel", "midnight", "ivory"]);
const LANGUAGES = new Set(["fr", "en", "es", "pt"]);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function cleanText(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function randomId() {
  const bytes = new Uint8Array(7);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(36).padStart(2, "0")).join("").slice(0, 10);
}

export async function onRequestPost({ request, env }) {
  if (!env.WISHES) return json({ error: "Le stockage des cartes n'est pas encore configuré." }, 503);
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 5000) return json({ error: "Le message est trop volumineux." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Données invalides." }, 400);
  }

  const wish = {
    r: cleanText(body?.r, MAX_NAME),
    s: cleanText(body?.s, MAX_NAME),
    m: cleanText(body?.m, MAX_MESSAGE),
    th: THEMES.has(body?.th) ? body.th : "evergreen",
    l: LANGUAGES.has(body?.l) ? body.l : "fr",
  };
  if (!wish.r) return json({ error: "Le prénom du destinataire est obligatoire." }, 400);
  if (!wish.m) return json({ error: "Le message du vœu est vide." }, 400);

  let id;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    id = randomId();
    const existing = await env.WISHES.get(id);
    if (!existing) break;
    id = null;
  }
  if (!id) return json({ error: "Impossible de générer un lien. Réessayez." }, 503);

  await env.WISHES.put(id, JSON.stringify(wish), { expirationTtl: TTL_SECONDS });
  return json({ id, expiresInDays: 30 }, 201);
}
