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

export async function onRequestGet({ params, env }) {
  if (!env.WISHES) return json({ error: "Le stockage des cartes n'est pas configuré." }, 503);
  const id = String(params.id || "");
  if (!/^[A-Za-z0-9_-]{6,16}$/.test(id)) return json({ error: "Identifiant invalide." }, 400);
  const value = await env.WISHES.get(id);
  if (!value) return json({ error: "Cette carte n'existe plus ou a expiré." }, 404);
  try {
    return json({ wish: JSON.parse(value) });
  } catch {
    return json({ error: "Cette carte est illisible." }, 500);
  }
}
