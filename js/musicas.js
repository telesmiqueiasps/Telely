(function () {
  "use strict";

  function cleanStr(v) {
    return typeof v === "string" ? v.trim() : "";
  }

  function normalizeText(str) {
    return cleanStr(str)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function getGroupLetter(name) {
    var norm = normalizeText(name);
    var first = norm.charAt(0).toUpperCase();
    return /^[A-Z]$/.test(first) ? first : "#";
  }

  function initExampleFile() {
    var block = document.querySelector("[data-example-block]");
    var codeEl = document.getElementById("example-code");
    if (!block || !codeEl) return;

    var path = document.body.getAttribute("data-example-path") || "/data/exemplo-musica.txt";
    fetch(path, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("not found");
        return res.text();
      })
      .then(function (text) {
        var trimmed = text.replace(/\r\n/g, "\n").trim();
        if (!trimmed) return;
        codeEl.textContent = trimmed;
        block.hidden = false;
      })
      .catch(function () {
        block.hidden = true;
      });
  }

  function renderSongsPage(cfg) {
    var songs = (cfg && cfg.songs) || {};
    var all = songs.all || {};

    /* Bloco "Baixar tudo" */
    var allWrap = document.querySelector("[data-songs-all]");
    var allBtn = document.querySelector("[data-songs-all-btn]");
    var allMeta = document.querySelector("[data-songs-all-meta]");
    var allUrl = cleanStr(all.url);

    if (allWrap && allBtn && allUrl) {
      allBtn.href = allUrl;
      if (cleanStr(all.type) === "file") {
        allBtn.setAttribute("download", "");
      } else {
        allBtn.removeAttribute("download");
      }

      var metaParts = [];
      if (typeof all.count === "number" && all.count > 0) {
        metaParts.push(all.count + (all.count === 1 ? " música" : " músicas"));
      }
      if (cleanStr(all.size)) {
        metaParts.push(cleanStr(all.size));
      }
      if (allMeta && metaParts.length > 0) {
        allMeta.textContent = metaParts.join(" · ");
        allMeta.hidden = false;
      }
      allWrap.hidden = false;
    }

    /* Lista de artistas válidos (somente os que têm nome e url preenchidos) */
    var rawArtists = Array.isArray(songs.artists) ? songs.artists : [];
    var artists = rawArtists
      .filter(function (a) {
        return a && cleanStr(a.name) && cleanStr(a.url);
      })
      .map(function (a) {
        return {
          name: cleanStr(a.name),
          norm: normalizeText(a.name),
          count: typeof a.count === "number" && a.count > 0 ? a.count : 0,
          size: cleanStr(a.size),
          url: cleanStr(a.url),
          type: cleanStr(a.type) === "folder" ? "folder" : "file"
        };
      })
      .sort(function (a, b) {
        return a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" });
      });

    var searchInput = document.getElementById("artist-search");
    var countEl = document.getElementById("artists-count");
    var alphaNav = document.getElementById("alpha-nav");
    var groupsEl = document.getElementById("artist-groups");
    var emptySearch = document.getElementById("empty-search");
    var emptySearchText = document.getElementById("empty-search-text");
    var clearSearchBtn = document.getElementById("clear-search");
    var emptyCatalog = document.getElementById("empty-catalog");

    if (artists.length === 0) {
      if (countEl) countEl.textContent = "0 artistas";
      if (searchInput) searchInput.disabled = true;
      if (alphaNav) alphaNav.hidden = true;
      if (emptyCatalog) emptyCatalog.hidden = false;
      return;
    }

    function renderList(query) {
      var q = normalizeText(query);
      var filtered = q
        ? artists.filter(function (a) {
            return a.norm.indexOf(q) !== -1;
          })
        : artists;

      if (countEl) {
        countEl.textContent =
          filtered.length + (filtered.length === 1 ? " artista" : " artistas");
      }

      groupsEl.innerHTML = "";
      alphaNav.innerHTML = "";

      if (filtered.length === 0) {
        alphaNav.hidden = true;
        emptySearch.hidden = false;
        if (emptySearchText) {
          emptySearchText.textContent =
            'Nenhum artista encontrado para "' + cleanStr(query) + '".';
        }
        return;
      }

      emptySearch.hidden = true;

      /* Agrupar por letra inicial */
      var map = {};
      var letters = [];
      filtered.forEach(function (artist) {
        var letter = getGroupLetter(artist.name);
        if (!map[letter]) {
          map[letter] = [];
          letters.push(letter);
        }
        map[letter].push(artist);
      });

      /* Índice alfabético */
      if (letters.length > 1) {
        letters.forEach(function (letter) {
          var a = document.createElement("a");
          a.className = "alpha-nav__link";
          a.href = "#letra-" + (letter === "#" ? "outros" : letter);
          a.textContent = letter;
          alphaNav.appendChild(a);
        });
        alphaNav.hidden = false;
      } else {
        alphaNav.hidden = true;
      }

      /* Grupos e linhas */
      letters.forEach(function (letter) {
        var section = document.createElement("div");
        section.className = "artist-group";
        section.id = "letra-" + (letter === "#" ? "outros" : letter);

        var heading = document.createElement("h3");
        heading.className = "artist-group__letter";
        heading.textContent = letter;
        section.appendChild(heading);

        var ul = document.createElement("ul");
        ul.className = "artist-list";

        map[letter].forEach(function (artist) {
          var li = document.createElement("li");
          li.className = "artist-row";

          var info = document.createElement("div");
          info.className = "artist-row__info";

          var nameEl = document.createElement("span");
          nameEl.className = "artist-row__name";
          nameEl.textContent = artist.name;
          info.appendChild(nameEl);

          var metaParts = [];
          if (artist.count > 0) {
            metaParts.push(
              artist.count + (artist.count === 1 ? " música" : " músicas")
            );
          }
          if (artist.size) {
            metaParts.push(artist.size);
          }
          if (metaParts.length > 0) {
            var metaEl = document.createElement("span");
            metaEl.className = "artist-row__meta mono";
            metaEl.textContent = metaParts.join(" · ");
            info.appendChild(metaEl);
          }

          var btn = document.createElement("a");
          btn.className = "btn btn--outline btn--small";
          btn.href = artist.url;
          btn.target = "_blank";
          btn.rel = "noopener";
          if (artist.type === "folder") {
            btn.textContent = "Abrir pasta no Drive";
          } else {
            btn.textContent = "Baixar pasta (.zip)";
            btn.setAttribute("download", "");
          }

          li.appendChild(info);
          li.appendChild(btn);
          ul.appendChild(li);
        });

        section.appendChild(ul);
        groupsEl.appendChild(section);
      });
    }

    renderList("");

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        renderList(searchInput.value);
      });
    }

    if (clearSearchBtn && searchInput) {
      clearSearchBtn.addEventListener("click", function () {
        searchInput.value = "";
        renderList("");
        searchInput.focus();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initExampleFile();
    if (window.TeleLy && window.TeleLy.loadConfig) {
      window.TeleLy.loadConfig().then(renderSongsPage);
    }
  });
})();
