/* Kids-only catalogue isolation.
   The shared SayBon Music catalogue remains available to the regular music experience.
   This copy receives an empty video catalogue and cannot surface uploaded adult/music videos.
*/
(function () {
  "use strict";
  var originalFetch = window.fetch.bind(window);
  var API_HOST = "saybonapp-server.onrender.com";

  function jsonResponse(data, status) {
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }

  window.fetch = function (input, init) {
    var rawUrl = typeof input === "string" ? input : (input && input.url) || "";
    var parsed;
    try { parsed = new URL(rawUrl, window.location.href); }
    catch (_) { return originalFetch(input, init); }

    if (parsed.hostname !== API_HOST) {
      return originalFetch(input, init);
    }

    // The Kids experience deliberately has no uploaded video catalogue.
    if (parsed.pathname === "/api/musicVideos") {
      return Promise.resolve(jsonResponse([]));
    }

    // Block direct links to any video that exists in the shared catalogue.
    if (parsed.pathname === "/api/musicVideo") {
      return Promise.resolve(jsonResponse({ error: "No videos are available in the Kids catalogue." }, 404));
    }

    // Preserve playlist names/settings, but clear all video references in this Kids copy.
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
        }).catch(function () {
          return jsonResponse([]);
        });
      }).catch(function () {
        return jsonResponse([]);
      });
    }

    // Never allow saved playlists in the Kids copy to reintroduce shared videos.
    if (parsed.pathname === "/api/musicPlaylistDetail") {
      return Promise.resolve(jsonResponse({ videos: [] }));
    }

    return originalFetch(input, init);
  };
})();
