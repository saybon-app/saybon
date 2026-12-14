/* Le Petit catalogue guard.
   Fetch only Kids-assigned videos. If a title has been re-uploaded, retain the
   newest C'est normal record so the replacement is visible and the old listing
   does not appear beside it. No Firestore records or Storage files are deleted.
*/
(function () {
  "use strict";
  var originalFetch = window.fetch.bind(window);
  var API_HOST = "saybonapp-server.onrender.com";

  function jsonResponse(data, status) {
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
    });
  }

  function normalizedTitle(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function timestamp(value) {
    if (!value) return 0;
    if (typeof value === "number") return value;
    if (value._seconds) return value._seconds * 1000;
    if (value.seconds) return value.seconds * 1000;
    var parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function kidsRows(rows) {
    if (!Array.isArray(rows)) return [];
    var eligible = rows.filter(function (video) {
      return video && video.audience === "kids";
    });
    // API sorts newest first, but sort explicitly so the latest re-upload wins
    // even if a proxy or cache changes the original order.
    eligible.sort(function (a, b) {
      return timestamp(b.createdAt) - timestamp(a.createdAt);
    });
    var seenReplacementTitle = false;
    return eligible.filter(function (video) {
      if (normalizedTitle(video.title) !== "c est normal") return true;
      if (seenReplacementTitle) return false;
      seenReplacementTitle = true;
      return true;
    });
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
          return jsonResponse(kidsRows(rows), response.status);
        }).catch(function () { return jsonResponse([], 500); });
      });
    }

    // Do not block /api/musicVideo by title: the old and replacement upload
    // share the same title. The catalogue exposes the newest record only.
    if (parsed.pathname === "/api/musicPlaylists" && (!init || !init.method || init.method.toUpperCase() === "GET")) {
      return originalFetch(input, init).then(function (response) {
        return response.clone().json().then(function (rows) {
          if (!Array.isArray(rows)) return jsonResponse([]);
          return jsonResponse(rows.map(function (playlist) {
            var copy = Object.assign({}, playlist);
            copy.videoIds = [];
            copy.videos = [];
            return copy;
          }), response.status);
        }).catch(function () { return jsonResponse([]); });
      }).catch(function () { return jsonResponse([]); });
    }

    if (parsed.pathname === "/api/musicPlaylistDetail") {
      return Promise.resolve(jsonResponse({ videos: [] }));
    }
    return originalFetch(input, init);
  };
})();
