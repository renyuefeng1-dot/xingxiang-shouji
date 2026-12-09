(function () {
  var SIGNS = window.ZODIAC_SIGNS || [];
  var CATS = [
    { id: "personality", label: "性格特征", title: "性格特征", dek: "本质、优点与盲点，以及爱与工作里的你" },
    { id: "overview", label: "综合", title: "综合运势", dek: "气质、节奏，与眼下可以轻轻握住的事" },
    { id: "y2026", label: "今年 2026", title: "今年运势", dek: "二〇二六 · 把力气用在真正要走的路上" },
    { id: "y2027", label: "明年 2027", title: "明年运势", dek: "二〇二七 · 让已经开始的事长出形状" },
    { id: "love", label: "爱情", title: "爱情运势", dek: "亲密、边界，与把话说清楚的温度" },
    { id: "career", label: "事业", title: "事业运势", dek: "工作的节奏、责任，与值得留下的位置" },
    { id: "wealth", label: "财运", title: "财运", dek: "金钱只是生活的器具，不是对人的评分" },
    { id: "health", label: "健康", title: "健康运势", dek: "身体的节奏。以下只是生活提醒，不能代替医疗" },
    { id: "month", label: "十二月", title: "本月运势", dek: "二〇二六年十二月 · 岁末宜收，冬至在望" }
  ];

  var main = document.getElementById("main");
  var signNav = document.getElementById("sign-nav");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var booted = false;
  var current = null;

  if (!SIGNS.length) {
    main.innerHTML = '<div class="wrap noscript"><h1>星象手记</h1><p>内容没有载入。请确认 js 目录与本页放在一起，然后重新打开。</p></div>';
    return;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function byId(id) {
    for (var i = 0; i < SIGNS.length; i++) if (SIGNS[i].id === id) return SIGNS[i];
    return null;
  }

  function signIndex(id) {
    for (var i = 0; i < SIGNS.length; i++) if (SIGNS[i].id === id) return i;
    return 0;
  }

  function parseRoute() {
    var raw = "/";
    try {
      raw = decodeURIComponent((location.hash || "#/").replace(/^#/, "")) || "/";
    } catch (e) {
      raw = "/";
    }
    var parts = raw.split("/").filter(Boolean);
    if (!parts.length) return { view: "home" };
    var sign = byId(parts[0]);
    if (!sign) return { view: "home" };
    var cat = CATS[0].id;
    if (parts[1]) {
      for (var i = 0; i < CATS.length; i++) if (CATS[i].id === parts[1]) cat = parts[1];
    }
    return { view: "sign", id: sign.id, cat: cat };
  }

  function catMeta(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return CATS[0];
  }

  function glyph(sign) {
    var strokes = (sign.strokes || []).map(function (line) {
      var d = line.map(function (p, i) { return (i ? "L" : "M") + p[0] + " " + p[1]; }).join(" ");
      return '<path d="' + d + '"/>';
    }).join("");
    var stars = (sign.stars || []).map(function (p) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.45"/>';
    }).join("");
    return '<svg class="glyph" viewBox="0 0 72 72" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">' +
      strokes + '<g fill="currentColor" stroke="none">' + stars + "</g></svg>";
  }

  function ring() {
    var parts = ['<svg class="hero-ornament" viewBox="0 0 400 400" aria-hidden="true">'];
    parts.push('<circle cx="200" cy="200" r="156" fill="none" stroke="rgba(228,211,176,0.35)" stroke-width="0.7"/>');
    parts.push('<circle cx="200" cy="200" r="112" fill="none" stroke="rgba(228,211,176,0.2)" stroke-width="0.6"/>');
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      var x1 = 200 + Math.cos(a) * 112;
      var y1 = 200 + Math.sin(a) * 112;
      var x2 = 200 + Math.cos(a) * 156;
      var y2 = 200 + Math.sin(a) * 156;
      parts.push('<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="rgba(228,211,176,0.28)" stroke-width="0.6"/>');
      parts.push('<circle cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="2.3" fill="#e4d3b0"/>');
    }
    parts.push('<circle cx="200" cy="200" r="2" fill="#e4d3b0"/>');
    parts.push("</svg>");
    return parts.join("");
  }

  function slug(i) {
    return "sec-" + i;
  }

  function listHtml(items, cls) {
    return '<ul' + (cls ? ' class="' + cls + '"' : "") + ">" + items.map(function (item) {
      if (item && typeof item === "object") {
        return "<li>" + (item.t ? '<strong class="li-title">' + esc(item.t) + "</strong>" : "") + esc(item.d || "") + "</li>";
      }
      return "<li>" + esc(item) + "</li>";
    }).join("") + "</ul>";
  }

  function blocksHtml(blocks) {
    var seenP = false;
    var headingIndex = 0;
    return (blocks || []).map(function (block) {
      if (block.p) {
        var cls = seenP ? "" : ' class="lede"';
        seenP = true;
        return "<p" + cls + ">" + esc(block.p) + "</p>";
      }
      if (block.ul) return listHtml(block.ul);
      if (block.h) {
        headingIndex += 1;
        return '<h3 class="sub" id="' + slug(headingIndex) + '"><span class="sub-mark" aria-hidden="true"></span>' + esc(block.h) + "</h3>";
      }
      if (block.facts) {
        return '<dl class="facts">' + block.facts.map(function (f) {
          return '<div class="fact"><dt>' + esc(f.k) + "</dt><dd>" + esc(f.v) + "</dd></div>";
        }).join("") + "</dl>";
      }
      if (block.duo) {
        return '<div class="duo">' + block.duo.map(function (col) {
          return '<section class="duo-col duo-' + esc(col.tone || "light") + '"><h4>' + esc(col.title) + "</h4>" + listHtml(col.items || []) + "</section>";
        }).join("") + "</div>";
      }
      if (block.kw) {
        return '<ul class="keywords" aria-label="性格关键词">' + block.kw.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul>";
      }
      if (block.quote) {
        return '<blockquote class="quote"><p>' + esc(block.quote) + "</p></blockquote>";
      }
      if (block.note) {
        return '<p class="note">' + esc(block.note) + "</p>";
      }
      return "";
    }).join("");
  }

  function tocHtml(blocks) {
    var heads = (blocks || []).filter(function (b) { return b.h; });
    if (heads.length < 3) return "";
    return '<nav class="toc" aria-label="本篇小节"><span class="toc-label">本篇</span>' +
      heads.map(function (b, i) {
        return '<button type="button" data-sec="' + slug(i + 1) + '">' + esc(b.h) + "</button>";
      }).join("") + "</nav>";
  }

  function titleFor(route) {
    if (route.view === "home") return "星象手记 · 十二星座";
    var sign = byId(route.id);
    var cat = catMeta(route.cat);
    return sign.name + " · " + cat.title + " · 星象手记";
  }

  function monthOptions(selected) {
    var html = "";
    for (var m = 1; m <= 12; m++) {
      html += '<option value="' + m + '"' + (m === selected ? " selected" : "") + ">" + m + " 月</option>";
    }
    return html;
  }

  function dayOptions(month, selected) {
    var max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
    var html = "";
    for (var d = 1; d <= max; d++) {
      html += '<option value="' + d + '"' + (d === selected ? " selected" : "") + ">" + d + " 日</option>";
    }
    return html;
  }

  function findSign(month, day) {
    var md = month * 100 + day;
    var ranges = [
      ["capricorn", 101, 119],
      ["aquarius", 120, 218],
      ["pisces", 219, 320],
      ["aries", 321, 419],
      ["taurus", 420, 520],
      ["gemini", 521, 621],
      ["cancer", 622, 722],
      ["leo", 723, 822],
      ["virgo", 823, 922],
      ["libra", 923, 1023],
      ["scorpio", 1024, 1122],
      ["sagittarius", 1123, 1221],
      ["capricorn", 1222, 1231]
    ];
    for (var i = 0; i < ranges.length; i++) {
      if (md >= ranges[i][1] && md <= ranges[i][2]) return ranges[i][0];
    }
    return "capricorn";
  }

  function paintHome() {
    var cards = SIGNS.map(function (sign) {
      return '<a class="sign-card" href="#/' + sign.id + '" style="--accent:' + esc(sign.accent) + '">' +
        glyph(sign) +
        '<div class="card-top"><span class="chip">' + esc(sign.element) + "</span>" +
        '<span class="en-name">' + esc(sign.en) + "</span></div>" +
        "<h2>" + esc(sign.name) + "</h2>" +
        '<p class="epithet">' + esc(sign.epithet) + "</p>" +
        '<p class="dates">' + esc(sign.dates) + "</p></a>";
    }).join("");

    main.innerHTML =
      '<div class="wrap">' +
        '<section class="hero">' +
          ring() +
          '<div class="hero-copy">' +
            '<p class="eyebrow">十二星座 · 二〇二六年十二月</p>' +
            "<h1>夜色很安静</h1>" +
            '<p class="lede">十二种气质，十二条可以慢慢走的路。这里没有恐吓，也没有标准答案，只有一些可以放在枕边的话。</p>' +
            '<p class="hero-note">眼下是二〇二六年十二月。按热带黄道，上旬太阳仍走在射手座，冬至时刻（北京时间十二月二十二日凌晨）进入摩羯座。你不必只读「当下太阳」的那一页，读自己的星座就好。</p>' +
            '<p class="disclaimer-inline">娱乐参考，并非科学预测。请理性看待，并把选择权留在自己手里。</p>' +
          "</div>" +
        "</section>" +
        '<form class="finder" id="finder">' +
          "<fieldset>" +
            "<legend>按生日查找</legend>" +
            '<div class="finder-row">' +
              '<label>月份<select id="birth-month" name="month">' + monthOptions(12) + "</select></label>" +
              '<label>日期<select id="birth-day" name="day">' + dayOptions(12, 9) + "</select></label>" +
              '<button type="submit">打开这个星座</button>' +
            "</div>" +
          "</fieldset>" +
        "</form>" +
        '<p class="section-label">十二星座</p>' +
        '<div class="sign-grid">' + cards + "</div>" +
      "</div>";

    var form = document.getElementById("finder");
    var monthSel = document.getElementById("birth-month");
    var daySel = document.getElementById("birth-day");
    monthSel.addEventListener("change", function () {
      var month = Number(monthSel.value);
      var prev = Number(daySel.value) || 1;
      var max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
      if (prev > max) prev = max;
      daySel.innerHTML = dayOptions(month, prev);
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var id = findSign(Number(monthSel.value), Number(daySel.value));
      location.hash = "#/" + id;
    });
    rise();
  }

  function panelHtml(sign, catId) {
    var cat = catMeta(catId);
    var data = sign.sections[catId] || [];
    var extra = "";
    if (catId === "health") {
      extra = '<p class="aside-note">这些话只谈生活节奏，不是诊断，也不能代替医生。</p>';
    } else if (catId === "wealth") {
      extra = '<p class="aside-note">关于金钱的说法是象征性的参考，不是投资或理财建议。</p>';
    }
    return '<article class="panel enter" id="panel" role="tabpanel" tabindex="0" aria-labelledby="tab-' + cat.id + '">' +
      "<h2>" + esc(cat.title) + "</h2>" +
      '<p class="dek">' + esc(cat.dek) + "</p>" +
      tocHtml(data) +
      blocksHtml(data) + extra +
      "</article>";
  }

  function tabsHtml(sign, catId) {
    return '<div class="tablist" role="tablist" aria-label="' + esc(sign.name) + '的运势分类">' +
      CATS.map(function (cat) {
        var selected = cat.id === catId;
        return '<button class="tab" type="button" role="tab" id="tab-' + cat.id + '" data-cat="' + cat.id + '" aria-selected="' + (selected ? "true" : "false") + '" aria-controls="panel" tabindex="' + (selected ? "0" : "-1") + '">' + esc(cat.label) + "</button>";
      }).join("") +
      "</div>";
  }

  function paintSign(sign, catId) {
    var index = signIndex(sign.id);
    var prev = SIGNS[(index + SIGNS.length - 1) % SIGNS.length];
    var next = SIGNS[(index + 1) % SIGNS.length];
    main.innerHTML =
      '<div class="wrap"><article class="detail" style="--accent:' + esc(sign.accent) + '">' +
        '<p class="crumb"><a href="#/">返回星图</a></p>' +
        '<header class="sign-hero">' +
          glyph(sign) +
          '<div class="meta-row"><span class="en-name">' + esc(sign.en) + "</span><span>" + esc(sign.dates) + "</span><span>" + esc(sign.element) + " · 传统守护 " + esc(sign.ruler) + "</span></div>" +
          "<h1>" + esc(sign.name) + "</h1>" +
          '<p class="epithet">' + esc(sign.epithet) + "</p>" +
          '<ul class="traits">' + sign.traits.map(function (trait) { return "<li>" + esc(trait) + "</li>"; }).join("") + "</ul>" +
        "</header>" +
        '<section class="lucky" aria-label="幸运提示">' +
          '<div class="lucky-item"><span class="swatch" style="background:' + esc(sign.luckyHex) + '"></span><span><span class="k">幸运色</span><span class="color-name">' + esc(sign.luckyColor) + "</span></span></div>" +
          '<div class="lucky-item"><span class="lucky-num">' + esc(sign.luckyNumber) + '</span><span class="k">幸运数字</span></div>' +
          '<div class="lucky-advice"><span class="k">开运建议</span><p>' + esc(sign.luckyAdvice) + "</p></div>" +
        "</section>" +
        '<div class="tablist-wrap">' + tabsHtml(sign, catId) + "</div>" +
        '<div id="panel-slot">' + panelHtml(sign, catId) + "</div>" +
        '<nav class="pager" aria-label="相邻星座">' +
          '<a href="#/' + prev.id + "/" + catId + '"><span>上一星座</span><strong>' + esc(prev.name) + "</strong></a>" +
          '<a href="#/' + next.id + "/" + catId + '"><span>下一星座</span><strong>' + esc(next.name) + "</strong></a>" +
        "</nav>" +
      "</article></div>";
    bindTabs(sign);
    bindToc();
    rise();
    requestAnimationFrame(function () { centerActiveTab(false); });
  }

  function bindTabs(sign) {
    var list = main.querySelector(".tablist");
    if (!list) return;
    list.addEventListener("click", function (event) {
      var button = event.target.closest("button[data-cat]");
      if (!button) return;
      location.hash = "#/" + sign.id + "/" + button.getAttribute("data-cat");
    });
    list.addEventListener("keydown", function (event) {
      var keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
      if (keys.indexOf(event.key) === -1) return;
      var buttons = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      var index = buttons.indexOf(document.activeElement);
      if (index < 0) return;
      event.preventDefault();
      if (event.key === "ArrowRight") index = (index + 1) % buttons.length;
      if (event.key === "ArrowLeft") index = (index - 1 + buttons.length) % buttons.length;
      if (event.key === "Home") index = 0;
      if (event.key === "End") index = buttons.length - 1;
      buttons[index].focus();
      location.hash = "#/" + sign.id + "/" + buttons[index].getAttribute("data-cat");
    });
  }

  function bindToc() {
    var toc = document.getElementById("panel-slot");
    if (!toc || toc.getAttribute("data-toc-bound")) return;
    toc.setAttribute("data-toc-bound", "1");
    toc.addEventListener("click", function (event) {
      var link = event.target.closest("button[data-sec]");
      if (!link) return;
      var target = document.getElementById(link.getAttribute("data-sec"));
      if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  }

  function paintPanel(sign, catId) {
    var slot = document.getElementById("panel-slot");
    if (!slot) {
      paintSign(sign, catId);
      return;
    }
    slot.innerHTML = panelHtml(sign, catId);
    var buttons = main.querySelectorAll('[role="tab"]');
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute("data-cat") === catId;
      buttons[i].setAttribute("aria-selected", on ? "true" : "false");
      buttons[i].tabIndex = on ? 0 : -1;
    }
    var pager = main.querySelectorAll(".pager a");
    if (pager.length === 2) {
      var index = signIndex(sign.id);
      var prev = SIGNS[(index + SIGNS.length - 1) % SIGNS.length];
      var next = SIGNS[(index + 1) % SIGNS.length];
      pager[0].setAttribute("href", "#/" + prev.id + "/" + catId);
      pager[1].setAttribute("href", "#/" + next.id + "/" + catId);
    }
    centerActiveTab(true);
  }

  function centerActiveTab(smooth) {
    var active = main.querySelector('[role="tab"][aria-selected="true"]');
    if (!active || !active.parentElement) return;
    var parent = active.parentElement;
    var parentBox = parent.getBoundingClientRect();
    var box = active.getBoundingClientRect();
    var delta = 0;
    if (box.left < parentBox.left + 6) delta = box.left - (parentBox.left + 6);
    else if (box.right > parentBox.right - 6) delta = box.right - (parentBox.right - 6);
    if (Math.abs(delta) < 1) return;
    parent.scrollBy({ left: delta, behavior: smooth && !reduced ? "smooth" : "auto" });
  }

  function buildSignNav() {
    signNav.innerHTML = SIGNS.map(function (sign) {
      return '<a href="#/' + sign.id + '" data-id="' + sign.id + '">' + esc(sign.name) + "</a>";
    }).join("");
  }

  function syncSignNav(route) {
    var onSign = route.view === "sign";
    signNav.hidden = !onSign;
    var links = signNav.querySelectorAll("a");
    var currentLink = null;
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute("data-id");
      links[i].setAttribute("href", onSign ? "#/" + id + "/" + route.cat : "#/" + id);
      if (onSign && id === route.id) {
        links[i].setAttribute("aria-current", "page");
        currentLink = links[i];
      } else {
        links[i].removeAttribute("aria-current");
      }
    }
    if (currentLink) {
      var left = currentLink.offsetLeft - (signNav.clientWidth - currentLink.offsetWidth) / 2;
      signNav.scrollTo({ left: Math.max(0, left), behavior: reduced ? "auto" : "smooth" });
    }
    requestAnimationFrame(syncSticky);
  }

  function syncSticky() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    document.documentElement.style.setProperty("--sticky-top", header.offsetHeight + "px");
  }

  function rise() {
    main.classList.remove("rise");
    void main.offsetWidth;
    main.classList.add("rise");
  }

  function render() {
    var next = parseRoute();
    var tabOnly = current && next.view === "sign" && current.view === "sign" && current.id === next.id && current.cat !== next.cat && document.getElementById("panel-slot");
    current = next;
    document.title = titleFor(next);
    if (tabOnly) {
      paintPanel(byId(next.id), next.cat);
      syncSignNav(next);
      return;
    }
    if (next.view === "home") paintHome();
    else paintSign(byId(next.id), next.cat);
    syncSignNav(next);
    if (booted) {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    }
    booted = true;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function paintStars() {
    var canvas = document.getElementById("stars");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = Math.max(window.innerHeight, 700);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    var rand = mulberry32(20261209);
    var count = Math.max(80, Math.round((w * h) / 15000));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = 0; i < count; i++) {
      var x = rand() * canvas.width;
      var y = rand() * canvas.height;
      var r = (0.25 + rand() * 1.15) * dpr;
      ctx.beginPath();
      ctx.fillStyle = "rgba(244,240,230," + (0.15 + rand() * 0.55).toFixed(3) + ")";
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (var j = 0; j < 16; j++) {
      ctx.beginPath();
      ctx.fillStyle = "rgba(228,211,176," + (0.25 + rand() * 0.45).toFixed(3) + ")";
      ctx.arc(rand() * canvas.width, rand() * canvas.height, (0.7 + rand() * 0.9) * dpr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      paintStars();
      syncSticky();
    }, 120);
  });

  buildSignNav();
  paintStars();
  window.addEventListener("hashchange", render);
  render();
  syncSticky();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      centerActiveTab(false);
      syncSignNav(current || parseRoute());
    });
  }
})();
