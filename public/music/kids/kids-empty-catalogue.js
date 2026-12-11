/* Le Petit catalogue + player guard.
   - Catalogue requests are explicitly scoped to audience=kids.
   - Duplicate titles keep the newest record (API order is createdAt DESC).
   - Single-video requests are scoped to audience=kids and validated by the backend.
   - Playlist video references remain isolated from the shared adult catalogue.
*/
(function () {
  "use strict";
  var originalFetch = window.fetch.bind(window);
  var API_HOST = "saybonapp-server.onrender.com";

  function jsonResponse(data, status) {
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }

  function normalizedTitle(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function keepNewestPerTitle(rows) {
    var seen = Object.create(null);
    var result = [];
    // /api/musicVideos is ordered newest first by createdAt.
    rows.forEach(function (video) {
      if (!video || String(video.audience || "").toLowerCase() !== "kids") return;
      var titleKey = normalizedTitle(video.title);
      if (titleKey && seen[titleKey]) return;
      if (titleKey) seen[titleKey] = true;
      result.push(video);
    });
    return result;
  }

  window.fetch = function (input, init) {
    var rawUrl = typeof input === "string" ? input : (input && input.url) || "";
    var parsed;
    try { parsed = new URL(rawUrl, window.location.href); }
    catch (_) { return originalFetch(input, init); }

    if (parsed.hostname !== API_HOST) return originalFetch(input, init);

    if (parsed.pathname === "/api/musicVideos") {
      parsed.searchParams.set("audience", "kids");
      return originalFetch(parsed.toString(), init).then(function (response) {
        if (!response.ok) return response;
        return response.clone().json().then(function (rows) {
          if (!Array.isArray(rows)) return jsonResponse([]);
          return jsonResponse(keepNewestPerTitle(rows), response.status);
        }).catch(function () {
          return jsonResponse({ error: "Could not load the Kids music catalogue." }, response.status || 500);
        });
      });
    }

    if (parsed.pathname === "/api/musicVideo") {
      parsed.searchParams.set("audience", "kids");
      return originalFetch(parsed.toString(), init);
    }

    if (parsed.pathname === "/api/musicPlaylists" && (!init || !init.method || init.method.toUpperCase() === "GET")) {
      return originalFetch(input, init).then(function (response) {
        return response.clone().json().then(function (rows) {
          if (!Array.isArray(rows)) return jsonResponse([]);
          var clean = rows.map(function (playlist) {
            var copy = Object.assign({}, playlist);
            copy.videoIds = [];
            copy.videos = [];
            return copy;
          });
          return jsonResponse(clean, response.status);
        }).catch(function () { return jsonResponse([]); });
      }).catch(function () { return jsonResponse([]); });
    }

    if (parsed.pathname === "/api/musicPlaylistDetail") {
      return Promise.resolve(jsonResponse({ videos: [] }));
    }

    return originalFetch(input, init);
  };
})();
