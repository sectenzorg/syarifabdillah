// Site enhancements: reading progress, back-to-top, copy buttons, heading anchors, search.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Clipboard with a fallback for older browsers and non-secure contexts.
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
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
        document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
      } catch (e) {
        reject(e);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  function flash(el, labelEl, text, original, ms) {
    labelEl.textContent = text;
    el.classList.add("copied");
    setTimeout(function () {
      labelEl.textContent = original;
      el.classList.remove("copied");
    }, ms || 2000);
  }

  // 1. Reading progress bar + back-to-top, driven by one rAF-throttled passive listener.
  var isArticle = !!document.querySelector(".post-content");
  var progressBar = null;
  if (isArticle) {
    progressBar = document.createElement("div");
    progressBar.id = "reading-progress-bar";
    progressBar.setAttribute("aria-hidden", "true");
    document.body.appendChild(progressBar);
  }

  var backToTop = document.createElement("button");
  backToTop.type = "button";
  backToTop.id = "back-to-top";
  backToTop.setAttribute("aria-label", "Back to top");
  backToTop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(backToTop);
  backToTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  var footer = document.querySelector(".footer");
  var ticking = false;
  function onScroll() {
    var doc = document.documentElement;
    var top = window.scrollY || doc.scrollTop;
    if (progressBar) {
      var height = doc.scrollHeight - doc.clientHeight;
      progressBar.style.transform = "scaleX(" + (height > 0 ? top / height : 0) + ")";
    }
    // The footer has its own "Back to top" link, so hide the button once it is in view.
    var atFooter = footer && footer.getBoundingClientRect().top < doc.clientHeight;
    backToTop.classList.toggle("show", top > 300 && !atFooter);
    ticking = false;
  }
  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  onScroll();

  // 2. Copy buttons on code blocks.
  document.querySelectorAll(".post-content pre").forEach(function (pre) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-code-btn";
    btn.setAttribute("aria-label", "Copy code to clipboard");
    btn.textContent = "Copy";
    btn.addEventListener("click", function () {
      var code = pre.querySelector("code") || pre;
      copyText(code.innerText).then(
        function () { flash(btn, btn, "Copied", "Copy"); },
        function () { flash(btn, btn, "Failed", "Copy"); }
      );
    });
    pre.appendChild(btn);
  });

  // 3. Heading anchor links (click copies the section URL).
  document.querySelectorAll(".post-content h2[id], .post-content h3[id]").forEach(function (h) {
    var a = document.createElement("a");
    a.className = "heading-anchor";
    a.href = "#" + h.id;
    a.textContent = " #";
    a.setAttribute("aria-label", "Copy link to section: " + h.textContent.trim());
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var url = location.origin + location.pathname + "#" + h.id;
      history.replaceState(null, "", "#" + h.id);
      copyText(url).then(function () { flash(a, a, " ✓", " #", 1500); }, function () {});
    });
    h.appendChild(a);
  });

  // 4. Share bar "Copy Link".
  document.querySelectorAll(".copy-share-url-btn").forEach(function (btn) {
    var label = btn.querySelector(".copy-label") || btn;
    var original = label.textContent;
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-url") || location.href).then(
        function () { flash(btn, label, "Copied", original); },
        function () { flash(btn, label, "Failed", original); }
      );
    });
  });

  // Table of contents: mark the section being read.
  var tocLinks = {};
  document.querySelectorAll(".toc a").forEach(function (a) {
    tocLinks[decodeURIComponent(a.hash.slice(1))] = a;
  });
  var tocHeads = Array.prototype.filter.call(
    document.querySelectorAll(".post-content h2[id], .post-content h3[id]"),
    function (h) { return tocLinks[h.id]; }
  );
  if (tocHeads.length) {
    var current = null;
    var mark = function () {
      var active = tocHeads[0];
      tocHeads.forEach(function (h) { if (h.getBoundingClientRect().top < 140) active = h; });
      var link = tocLinks[active.id];
      if (link === current) return;
      if (current) current.removeAttribute("aria-current");
      link.setAttribute("aria-current", "true");
      current = link;
    };
    var queued = false;
    window.addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () { queued = false; mark(); });
    }, { passive: true });
    mark();
  }

  // 5. Article search + topic filters (matches title, tags and description).
  var input = document.getElementById("post-search-input");
  if (input) {
    var items = Array.prototype.slice.call(document.querySelectorAll(".post-item"));
    var groups = Array.prototype.slice.call(document.querySelectorAll(".posts-group"));
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".doc-tag-btn"));
    var status = document.getElementById("post-search-status");
    var activeTopic = "";

    function apply() {
      var terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      var shown = 0;
      items.forEach(function (item) {
        var hay = item.getAttribute("data-search") || "";
        var matchText = terms.every(function (t) { return hay.indexOf(t) !== -1; });
        var topics = (item.getAttribute("data-topics") || "").split("|");
        var matchTopic = !activeTopic || topics.indexOf(activeTopic) !== -1;
        var visible = matchText && matchTopic;
        item.hidden = !visible;
        if (visible) shown++;
      });
      groups.forEach(function (g) {
        g.hidden = !g.querySelector(".post-item:not([hidden])");
      });
      if (status) {
        var filtered = terms.length || activeTopic;
        status.textContent = filtered ? (shown ? shown + " article" + (shown === 1 ? "" : "s") + " found" : "No articles match your search.") : "";
      }
    }

    input.addEventListener("input", apply);
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeTopic = btn.getAttribute("data-topic") || "";
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        var url = new URL(location.href);
        if (activeTopic) url.searchParams.set("topic", btn.textContent.trim());
        else url.searchParams.delete("topic");
        history.replaceState(null, "", url);
        apply();
      });
    });

    // Press "/" anywhere on the page to jump to the search box (like GitHub, MDN).
    document.addEventListener("keydown", function (e) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      input.focus();
      input.select();
    });

    // Escape clears the search.
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && input.value) {
        input.value = "";
        apply();
      }
    });

    // Keep the query in the URL so a filtered list can be shared or bookmarked.
    input.addEventListener("input", function () {
      var url = new URL(location.href);
      if (input.value.trim()) url.searchParams.set("q", input.value.trim());
      else url.searchParams.delete("q");
      history.replaceState(null, "", url);
    });

    // Support /posts/?q=kubernetes deep links.
    var q = new URLSearchParams(location.search).get("q");
    if (q) { input.value = q; apply(); }

    // Support /posts/?topic=Kubernetes deep links (used by the home page topic cards).
    var topic = new URLSearchParams(location.search).get("topic");
    if (topic) {
      buttons.forEach(function (b) {
        if (b.textContent.trim().toLowerCase() === topic.toLowerCase()) b.click();
      });
    }
  }
})();
