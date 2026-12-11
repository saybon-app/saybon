/* Le Petit catalogue guard.
   Loads only videos explicitly assigned to the Kids audience and hides the
   old "C'est normal" upload from the Kids experience while it is re-uploaded.
   The Firestore video record and Storage media are intentionally untouched.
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
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function isOldTrack(video) {
    return video && normalizedTitle(video.title) === "c est normal";
  }

  window.fetch = function (input, init) {
    var rawUrl = typeof input === "string" ? input : (input && input.url) || "";
    var parsed;
    try { parsed = new URL(rawUrl, window.location.href); }
    catch (_) { return originalFetch(input, init); }

    if (parsed.hostname !== API_HOST) return originalFetch(input, init);

    // Keep the Kids catalogue limited to videos explicitly assigned to kids,
    // then hide only the old C'est normal listing while it is being replaced.
    if (parsed.pathname === "/api/musicVideos") {
      parsed.searchParams.set("audience", "kids");
      return originalFetch(parsed.toString(), init).then(function (response) {
        return response.clone().json().then(function (rows) {
          if (!Array.isArray(rows)) return jsonResponse([]);
          return jsonResponse(rows.filter(function (video) {
            return video && video.audience === "kids" && !isOldTrack(video);
          }), response.status);
        }).catch(function () {
          return jsonResponse({ error: "Could not load the Kids music catalogue." }, response.status || 500);
        });
      });
    }

    // Prevent an old direct link or saved history item from opening this track
    // inside Le Petit. The list endpoint already enforces audience=kids.
    if (parsed.pathname === "/api/musicVideo") {
      return originalFetch(input, init).then(function (response) {
        if (!response.ok) return response;
        return response.clone().json().then(function (video) {
          if (isOldTrack(video)) {
            return jsonResponse({ error: "This video is not available in the Kids catalogue." }, 404);
          }
          return response;
        }).catch(function () { return response; });
      });
    }

    // Preserve the existing Kids playlist isolation behaviour.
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
