// Visitor counter for the homepage: a Cloudflare Worker with a D1 database bound as DB.
// It stores only a country code, a position rounded to whole degrees (about 100 km),
// and a count. No IP address, city name, time or browser details are stored.
//
// Table (run once in the D1 console):
// CREATE TABLE places (country TEXT NOT NULL, lat INTEGER NOT NULL, lon INTEGER NOT NULL, visits INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (country, lat, lon));

// The addresses the homepage is served from. Add a custom domain here if there is one.
const SITES = ["https://croissantkeeper.github.io"];

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (!SITES.includes(origin)) return new Response("Not allowed", { status: 403 });

    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Vary": "Origin",
      "Cache-Control": "no-store",
    };

    // POST counts one visit; GET only reads.
    if (request.method === "POST") {
      const cf = request.cf || {};
      const lat = parseFloat(cf.latitude);
      const lon = parseFloat(cf.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        await env.DB.prepare(
          "INSERT INTO places (country, lat, lon) VALUES (?, ?, ?) ON CONFLICT (country, lat, lon) DO UPDATE SET visits = visits + 1"
        ).bind(cf.country || "XX", Math.round(lat), Math.round(lon)).run();
      }
    } else if (request.method !== "GET") {
      return new Response("Method not allowed", { status: 405, headers });
    }

    const { results } = await env.DB.prepare(
      "SELECT country, lat, lon, visits FROM places ORDER BY visits DESC LIMIT 2000"
    ).all();
    return Response.json(results, { headers });
  },
};
