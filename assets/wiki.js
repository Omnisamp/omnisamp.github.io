(function () {
  "use strict";

  var STORAGE_KEY = "omnisamp-wiki-theme";
  var docEl = document.documentElement;
  var rootPrefix = docEl.getAttribute("data-root") || "./";
  var urlMode = docEl.getAttribute("data-url-mode") || "clean";

  function applyTheme(theme) {
    docEl.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // Ignore storage failures in restricted contexts.
    }
  }

  function initThemeToggle() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var current = docEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  function initMobileSidebar() {
    var btn = document.getElementById("mobile-menu-btn");
    var sidebar = document.getElementById("docs-sidebar");
    if (!btn || !sidebar) return;
    btn.addEventListener("click", function () {
      sidebar.classList.toggle("open");
    });
    document.addEventListener("click", function (ev) {
      if (!sidebar.classList.contains("open")) return;
      if (sidebar.contains(ev.target) || btn.contains(ev.target)) return;
      sidebar.classList.remove("open");
    });
  }

  function initCopyButtons() {
    var buttons = document.querySelectorAll(".copy-btn");
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var block = btn.closest(".code-block");
          if (!block) return;
          var codeEl = block.querySelector("pre code");
          if (!codeEl) return;
          var text = codeEl.textContent || "";

          function markCopied() {
            var orig = btn.getAttribute("data-label") || "Copy";
            btn.textContent = "Copied";
            btn.classList.add("copied");
            setTimeout(function () {
              btn.textContent = orig;
              btn.classList.remove("copied");
            }, 1600);
          }

          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(markCopied).catch(function () {
              fallbackCopy(text);
              markCopied();
            });
          } else {
            fallbackCopy(text);
            markCopied();
          }
        });
      })(buttons[i]);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {
      // Ignore fallback failures.
    }
    document.body.removeChild(ta);
  }

  function initTocScrollSpy() {
    var tocLinks = document.querySelectorAll(".toc-list a");
    if (!tocLinks.length || !("IntersectionObserver" in window)) return;

    var linkMap = {};
    var targets = [];
    for (var i = 0; i < tocLinks.length; i++) {
      var href = tocLinks[i].getAttribute("href") || "";
      if (href.charAt(0) === "#") {
        var id = href.slice(1);
        var target = document.getElementById(id);
        if (target) {
          linkMap[id] = tocLinks[i];
          targets.push(target);
        }
      }
    }
    if (!targets.length) return;

    function setActive(id) {
      for (var k = 0; k < tocLinks.length; k++) {
        tocLinks[k].classList.remove("active");
      }
      if (linkMap[id]) {
        linkMap[id].classList.add("active");
      }
    }

    var observer = new IntersectionObserver(
      function (entries) {
        for (var j = 0; j < entries.length; j++) {
          if (entries[j].isIntersecting) {
            setActive(entries[j].target.id);
            break;
          }
        }
      },
      { rootMargin: "-72px 0px -70% 0px", threshold: 0 }
    );

    for (var m = 0; m < targets.length; m++) {
      observer.observe(targets[m]);
    }
    setActive(targets[0].id);
  }

  function resolveEntryUrl(entry) {
    var path = urlMode === "docs" ? entry.docsUrl : entry.cleanUrl;
    var anchor = entry.anchor ? "#" + entry.anchor : "";
    return rootPrefix + path + anchor;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function scoreEntry(entry, terms, rawQuery) {
    var titleLower = entry.title.toLowerCase();
    var sectionLower = (entry.section || "").toLowerCase();
    var productLower = entry.productName.toLowerCase();
    var tokensLower = (entry.tokens || []).join(" ").toLowerCase();
    var bodyLower = (entry.body || "").toLowerCase();

    var total = 0;
    if (tokensLower.indexOf(rawQuery) !== -1) total += 90;
    if (sectionLower.indexOf(rawQuery) !== -1) total += 60;
    if (titleLower.indexOf(rawQuery) !== -1) total += 50;

    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      var matched = false;
      if (tokensLower.indexOf(t) !== -1) {
        total += 45;
        matched = true;
      }
      if (sectionLower.indexOf(t) !== -1) {
        total += 30;
        matched = true;
      }
      if (titleLower.indexOf(t) !== -1) {
        total += 25;
        matched = true;
      }
      if (productLower.indexOf(t) !== -1) {
        total += 15;
        matched = true;
      }
      if (bodyLower.indexOf(t) !== -1) {
        total += 10;
        matched = true;
      }
      if (!matched) return 0;
    }
    return total;
  }

  function initSearch() {
    var modal = document.getElementById("search-modal");
    var trigger = document.getElementById("search-trigger");
    var closeBtn = document.getElementById("search-close-btn");
    var input = document.getElementById("search-input");
    var resultsEl = document.getElementById("search-results");
    if (!modal || !input || !resultsEl) return;

    var index = window.OMNI_SEARCH_INDEX || [];
    var selectedIdx = 0;
    var currentLinks = [];

    function renderResults(query) {
      var trimmed = query.trim().toLowerCase();
      currentLinks = [];
      selectedIdx = 0;

      if (!trimmed) {
        var defaults = index.slice(0, 8);
        renderItems(defaults, []);
        return;
      }

      var terms = trimmed.split(/\s+/).filter(Boolean);
      var scored = [];
      for (var i = 0; i < index.length; i++) {
        var s = scoreEntry(index[i], terms, trimmed);
        if (s > 0) {
          scored.push({ entry: index[i], score: s });
        }
      }
      scored.sort(function (a, b) {
        return b.score - a.score;
      });
      var top = [];
      for (var j = 0; j < Math.min(scored.length, 16); j++) {
        top.push(scored[j].entry);
      }
      renderItems(top, terms);
    }

    function renderItems(entries, terms) {
      if (!entries.length) {
        resultsEl.innerHTML = '<div class="search-empty">No matching commands, permissions, or configuration keys found.</div>';
        currentLinks = [];
        return;
      }

      var html = [];
      for (var i = 0; i < entries.length; i++) {
        var e = entries[i];
        var href = resolveEntryUrl(e);
        var headingLabel = e.section ? e.title + " / " + e.section : e.title;
        var matchedTokens = [];
        var srcTokens = e.tokens || [];

        if (terms.length) {
          for (var t = 0; t < srcTokens.length && matchedTokens.length < 4; t++) {
            var tokLow = srcTokens[t].toLowerCase();
            for (var q = 0; q < terms.length; q++) {
              if (tokLow.indexOf(terms[q]) !== -1) {
                matchedTokens.push(srcTokens[t]);
                break;
              }
            }
          }
        } else {
          matchedTokens = srcTokens.slice(0, 3);
        }

        var tokenHtml = "";
        if (matchedTokens.length) {
          var pills = [];
          for (var p = 0; p < matchedTokens.length; p++) {
            pills.push('<span class="search-token">' + escapeHtml(matchedTokens[p]) + "</span>");
          }
          tokenHtml = '<div class="search-item-tokens">' + pills.join("") + "</div>";
        }

        html.push(
          '<a class="search-item' + (i === 0 ? " selected" : "") + '" href="' + escapeHtml(href) + '">' +
            '<div class="search-item-top">' +
              '<span class="search-item-product">' + escapeHtml(e.productName) + "</span>" +
              '<span class="search-item-title">' + escapeHtml(headingLabel) + "</span>" +
            "</div>" +
            '<div class="search-item-snippet">' + escapeHtml(e.snippet) + "</div>" +
            tokenHtml +
          "</a>"
        );
      }

      resultsEl.innerHTML = html.join("");
      currentLinks = resultsEl.querySelectorAll(".search-item");
    }

    function updateSelection(nextIdx) {
      if (!currentLinks.length) return;
      if (nextIdx < 0) nextIdx = currentLinks.length - 1;
      if (nextIdx >= currentLinks.length) nextIdx = 0;
      for (var i = 0; i < currentLinks.length; i++) {
        currentLinks[i].classList.remove("selected");
      }
      selectedIdx = nextIdx;
      currentLinks[selectedIdx].classList.add("selected");
      currentLinks[selectedIdx].scrollIntoView({ block: "nearest" });
    }

    function openModal() {
      modal.classList.add("open");
      renderResults(input.value);
      setTimeout(function () {
        input.focus();
        input.select();
      }, 10);
    }

    function closeModal() {
      modal.classList.remove("open");
    }

    if (trigger) {
      trigger.addEventListener("click", openModal);
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }
    modal.addEventListener("click", function (ev) {
      if (ev.target === modal) closeModal();
    });

    input.addEventListener("input", function () {
      renderResults(input.value);
    });

    resultsEl.addEventListener("click", function (ev) {
      var link = ev.target.closest(".search-item");
      if (link) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (ev) {
      var isCmdK = (ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k";
      var activeTag = document.activeElement ? document.activeElement.tagName : "";
      var isSlash = ev.key === "/" && activeTag !== "INPUT" && activeTag !== "TEXTAREA";

      if (isCmdK || isSlash) {
        ev.preventDefault();
        if (modal.classList.contains("open")) {
          closeModal();
        } else {
          openModal();
        }
        return;
      }

      if (!modal.classList.contains("open")) return;

      if (ev.key === "Escape") {
        ev.preventDefault();
        closeModal();
      } else if (ev.key === "ArrowDown") {
        ev.preventDefault();
        updateSelection(selectedIdx + 1);
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        updateSelection(selectedIdx - 1);
      } else if (ev.key === "Enter" && currentLinks[selectedIdx]) {
        ev.preventDefault();
        var dest = currentLinks[selectedIdx].getAttribute("href");
        closeModal();
        if (dest) window.location.href = dest;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initThemeToggle();
    initMobileSidebar();
    initCopyButtons();
    initTocScrollSpy();
    initSearch();
  });
})();
