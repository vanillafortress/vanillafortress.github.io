const allowedOrigins = new Set([
  "https://vanillafortress.github.io",
  "http://localhost:4321",
]);

const createHeaders = (origin) => {
  const headers = new Headers({
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "Vary": "Origin",
  });

  if (allowedOrigins.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  return headers;
};

const createError = (message, status, headers) =>
  new Response(JSON.stringify({ error: message }), { status, headers });

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/zesty-status") {
      return new Response("Not found", { status: 404 });
    }

    const origin = request.headers.get("Origin") ?? "";
    const headers = createHeaders(origin);

    if (origin && !allowedOrigins.has(origin)) {
      return createError("Origin not allowed", 403, headers);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "GET") {
      return createError("Method not allowed", 405, headers);
    }

    let response;
    try {
      response = await fetch("https://zestyjesus.com/status.php", {
        headers: { Accept: "application/json" },
      });
    } catch (error) {
      console.error("Could not fetch Zesty status", error);
      return createError("Zesty status is unavailable", 502, headers);
    }

    if (!response.ok) {
      return createError(`Zesty status returned ${response.status}`, 502, headers);
    }

    return new Response(await response.text(), { status: 200, headers });
  },
};
