(function () {
  "use strict";

  var DEFAULT_NOTICE =
    "As letras pertencem aos seus autores e editoras. Esta biblioteca é oferecida para uso em cultos e reuniões da igreja. Se você é titular de algum conteúdo e deseja a remoção, entre em contato.";

  var configPromise = null;

  function loadConfig() {
    if (configPromise) return configPromise;
    var path = document.body.getAttribute("data-config-path") || "/data/config.json";
    configPromise = fetch(path, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .catch(function () {
        return null;
      });
    return configPromise;
  }

  window.TeleLy = {
    loadConfig: loadConfig,
    DEFAULT_NOTICE: DEFAULT_NOTICE
  };

  /* ------------------------------------------------------------------------
     1. Cabeçalho sólido após o hero (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initHeader() {
    var header = document.getElementById("site-header");
    var sentinel = document.getElementById("hero-sentinel");
    if (!header || !sentinel) return;

    if (!("IntersectionObserver" in window)) {
      header.classList.add("is-solid");
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        var passedHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        header.classList.toggle("is-solid", passedHero);
      },
      {
        rootMargin: "-72px 0px 0px 0px",
        threshold: 0
      }
    );

    observer.observe(sentinel);
  }

  /* ------------------------------------------------------------------------
     2. Menu mobile tela cheia
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      menu.hidden = !open;
      document.body.style.overflow = open ? "hidden" : "";
    }

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Fallback elegante para prints ausentes (16:9 placeholder)
     ------------------------------------------------------------------------ */
  function initScreenshots() {
    var shots = document.querySelectorAll("[data-shot]");
    shots.forEach(function (shot) {
      var img = shot.querySelector("img");
      if (!img) return;

      function markMissing() {
        shot.classList.add("is-missing");
      }

      img.addEventListener("error", markMissing);

      if (img.complete && img.naturalWidth === 0) {
        markMissing();
      }
    });

    /* Alternador Painel / Projeção nos capítulos com 2 prints */
    var groups = document.querySelectorAll("[data-shot-group]");
    groups.forEach(function (group) {
      var buttons = group.querySelectorAll("[data-shot-target]");
      var panels = group.querySelectorAll("[data-shot-id]");

      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var targetId = btn.getAttribute("data-shot-target");
          buttons.forEach(function (b) {
            b.setAttribute("aria-pressed", String(b === btn));
          });
          panels.forEach(function (panel) {
            var isMatch = panel.getAttribute("data-shot-id") === targetId;
            panel.hidden = !isMatch;
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Demo de Projeção (abas acessíveis com teclado)
     ------------------------------------------------------------------------ */
  function initDemoTabs() {
    var tablist = document.querySelector('[role="tablist"]');
    if (!tablist) return;

    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    function activateTab(tab, focusTab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.setAttribute("tabindex", selected ? "0" : "-1");
        var panelId = t.getAttribute("aria-controls");
        var panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !selected;
      });
      if (focusTab) tab.focus();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(tab, false);
      });

      tab.addEventListener("keydown", function (e) {
        var nextIndex = null;
        if (e.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIndex = 0;
        else if (e.key === "End") nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Copiar SHA-256
     ------------------------------------------------------------------------ */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject();
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  function initCopyHash() {
    var btn = document.querySelector("[data-copy-hash]");
    var valEl = document.querySelector('[data-meta-val="sha256"]');
    if (!btn || !valEl) return;

    var timer = null;
    btn.addEventListener("click", function () {
      var text = (valEl.textContent || "").trim();
      if (!text) return;
      copyText(text).then(function () {
        btn.textContent = "Copiado";
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.textContent = "Copiar";
        }, 2000);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Hidratação com data/config.json
     ------------------------------------------------------------------------ */
  function cleanStr(v) {
    return typeof v === "string" ? v.trim() : "";
  }

  function applyConfig(cfg) {
    if (!cfg) return;

    var app = cfg.app || {};
    var price = cfg.price || {};
    var songs = cfg.songs || {};
    var contact = cfg.contact || {};

    var version = cleanStr(app.version);
    var releaseDate = cleanStr(app.releaseDate);
    var size = cleanStr(app.size);
    var os = cleanStr(app.os);
    var sha256 = cleanStr(app.sha256);
    var downloadUrl = cleanStr(app.downloadUrl);
    var fallbackUrl = cleanStr(app.fallbackUrl);
    var kind = cleanStr(app.kind).toLowerCase();
    var priceNote = cleanStr(price.note);

    /* Botões de download */
    if (downloadUrl) {
      document.querySelectorAll("[data-download-btn]").forEach(function (a) {
        a.setAttribute("href", downloadUrl);
      });
    }

    /* Nota de preço (ex.: Download gratuito) — nunca exibir se vazio */
    document.querySelectorAll("[data-price-note]").forEach(function (el) {
      if (priceNote) {
        el.textContent = priceNote;
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });

    /* Linha mono do hero: versão {version} · {size} · {os} */
    var heroMeta = document.querySelector("[data-hero-meta]");
    if (heroMeta) {
      var parts = [];
      if (version) parts.push("versão " + version);
      if (size) parts.push(size);
      if (os) parts.push(os);
      if (parts.length > 0) {
        heroMeta.textContent = parts.join(" · ");
        heroMeta.hidden = false;
      } else {
        heroMeta.hidden = true;
      }
    }

    /* Link fallback do Drive e espelhos */
    var fallbackLink = document.querySelector("[data-fallback-link]");
    var linksContainer = document.querySelector("[data-download-links]");
    if (fallbackLink) {
      if (fallbackUrl) {
        fallbackLink.setAttribute("href", fallbackUrl);
        fallbackLink.hidden = false;
      } else {
        fallbackLink.hidden = true;
      }
    }

    if (linksContainer && Array.isArray(app.mirrors)) {
      app.mirrors.forEach(function (mirror) {
        var url = typeof mirror === "string" ? cleanStr(mirror) : cleanStr(mirror && mirror.url);
        var label =
          typeof mirror === "object" && mirror && cleanStr(mirror.label)
            ? cleanStr(mirror.label)
            : "Outro espelho";
        if (!url) return;
        var a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = label;
        linksContainer.appendChild(a);
      });
    }

    /* Tabela de metadados do download */
    var metaValues = {
      version: version,
      releaseDate: releaseDate,
      size: size,
      os: os,
      sha256: sha256
    };
    var visibleRows = 0;
    Object.keys(metaValues).forEach(function (key) {
      var row = document.querySelector('[data-meta-row="' + key + '"]');
      var val = document.querySelector('[data-meta-val="' + key + '"]');
      if (!row || !val) return;
      if (metaValues[key]) {
        val.textContent = metaValues[key];
        row.hidden = false;
        visibleRows++;
      } else {
        row.hidden = true;
      }
    });
    var metaTable = document.querySelector("[data-meta-table]");
    if (metaTable) {
      metaTable.hidden = visibleRows === 0;
    }

    /* Requisitos mínimos */
    var reqLine = document.querySelector("[data-req-line]");
    if (reqLine) {
      if (os) {
        reqLine.textContent = "Requisitos: " + os;
        reqLine.hidden = false;
      } else {
        reqLine.hidden = true;
      }
    }

    /* Changelog (Novidades) */
    var changelogEl = document.querySelector("[data-changelog]");
    var changelogList = document.querySelector("[data-changelog-list]");
    if (changelogEl && changelogList && Array.isArray(app.changelog)) {
      var validEntries = app.changelog.filter(function (item) {
        if (!item) return false;
        var hasVer = cleanStr(item.version) !== "";
        var hasNotes = Array.isArray(item.notes) && item.notes.some(function (n) { return cleanStr(n) !== ""; });
        return hasVer || hasNotes;
      });

      if (validEntries.length > 0) {
        changelogList.innerHTML = "";
        validEntries.forEach(function (entry) {
          var block = document.createElement("div");
          var headParts = [];
          if (cleanStr(entry.version)) headParts.push("v" + cleanStr(entry.version));
          if (cleanStr(entry.date)) headParts.push(cleanStr(entry.date));

          if (headParts.length > 0) {
            var head = document.createElement("p");
            head.className = "changelog__release-head";
            head.textContent = headParts.join(" · ");
            block.appendChild(head);
          }

          if (Array.isArray(entry.notes)) {
            var ul = document.createElement("ul");
            ul.className = "changelog__notes";
            entry.notes.forEach(function (note) {
              var txt = cleanStr(note);
              if (!txt) return;
              var li = document.createElement("li");
              li.textContent = txt;
              ul.appendChild(li);
            });
            if (ul.children.length > 0) block.appendChild(ul);
          }

          changelogList.appendChild(block);
        });
        changelogEl.hidden = false;
      } else {
        changelogEl.hidden = true;
      }
    }

    /* FAQ dinâmica */
    var faqOs = document.querySelector("[data-faq-os]");
    if (faqOs && os) {
      faqOs.textContent = os + ".";
    }

    var faqKind = document.querySelector("[data-faq-kind]");
    if (faqKind) {
      if (kind === "installer") {
        faqKind.textContent = "Sim, execute o instalador.";
      } else {
        faqKind.textContent = "Não, basta abrir o arquivo.";
      }
    }

    /* Contatos na FAQ e no rodapé */
    var email = cleanStr(contact.email);
    var whatsapp = cleanStr(contact.whatsapp);
    var instagram = cleanStr(contact.instagram);
    var faqContact = document.querySelector("[data-faq-contact]");
    var footerContact = document.querySelector("[data-footer-contact]");

    if (faqContact && (email || whatsapp || instagram)) {
      faqContact.innerHTML = "";
      var p = document.createElement("p");
      p.appendChild(document.createTextNode("Fale com o desenvolvedor por "));

      var items = [];
      if (email) {
        items.push({ label: email, href: "mailto:" + email, external: false });
      }
      if (whatsapp) {
        var waHref = /^https?:\/\//i.test(whatsapp)
          ? whatsapp
          : "https://wa.me/" + whatsapp.replace(/\D/g, "");
        items.push({ label: "WhatsApp", href: waHref, external: true });
      }
      if (instagram) {
        var igHref = /^https?:\/\//i.test(instagram)
          ? instagram
          : "https://instagram.com/" + instagram.replace(/^@/, "");
        items.push({ label: "Instagram", href: igHref, external: true });
      }

      items.forEach(function (item, idx) {
        if (idx > 0) {
          p.appendChild(document.createTextNode(idx === items.length - 1 ? " ou " : ", "));
        }
        var a = document.createElement("a");
        a.href = item.href;
        a.textContent = item.label;
        if (item.external) {
          a.target = "_blank";
          a.rel = "noopener";
        }
        p.appendChild(a);
      });
      p.appendChild(document.createTextNode("."));
      faqContact.appendChild(p);

      if (footerContact && items[0]) {
        footerContact.href = items[0].href;
        if (items[0].external) {
          footerContact.target = "_blank";
          footerContact.rel = "noopener";
        }
      }
    }

    /* Aviso de direitos autorais das músicas */
    var noticeText = cleanStr(songs.notice) || DEFAULT_NOTICE;
    document.querySelectorAll("[data-songs-notice]").forEach(function (el) {
      el.textContent = noticeText;
    });

    /* Atualizar JSON-LD SoftwareApplication */
    var ldEl = document.getElementById("ld-software");
    if (ldEl) {
      try {
        var ld = JSON.parse(ldEl.textContent);
        if (version) ld.softwareVersion = version;
        if (os) ld.operatingSystem = os;
        if (cfg.site && cleanStr(cfg.site.url)) {
          ld.url = cleanStr(cfg.site.url);
        }
        if (/gratuit|grátis|free/i.test(priceNote)) {
          ld.offers = {
            "@type": "Offer",
            price: "0",
            priceCurrency: "BRL"
          };
        }
        ldEl.textContent = JSON.stringify(ld);
      } catch (e) {
        /* mantém JSON-LD original */
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initMobileMenu();
    initScreenshots();
    initDemoTabs();
    initCopyHash();
    loadConfig().then(applyConfig);
  });
})();
