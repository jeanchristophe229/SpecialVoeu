export async function onRequest(context) {
  const id = String(context.params.id || "");
  if (!/^[A-Za-z0-9_-]{6,16}$/.test(id)) {
    return new Response("Lien de vœu invalide.", { status: 404 });
  }
  // Serve the static homepage while preserving /w/{id} in the browser address bar.
  return context.next({
    request: new Request(new URL("/", context.request.url), context.request),
  });
}
