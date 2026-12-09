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

  var LUNAR = window.XingxiangLunar || null;
  var BIRTH_YEAR = window.XINGXIANG_BIRTH_YEAR || null;

  var main = document.getElementById("main");
  var signNav = document.getElementById("sign-nav");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var booted = false;
  var current = null;
  var currentBirth = null;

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
    var query = "";
    var qi = raw.indexOf("?");
    if (qi !== -1) {
      query = raw.slice(qi + 1);
      raw = raw.slice(0, qi);
    }
    var birth = null;
    var bm = /(?:^|&)b=(\d{4})-(\d{2})-(\d{2})(?:&|$)/.exec(query);
    if (bm && LUNAR) {
      var by = Number(bm[1]), bmo = Number(bm[2]), bd = Number(bm[3]);
      if (LUNAR.isValidSolar(by, bmo, bd)) birth = { y: by, m: bmo, d: bd };
    }
    var parts = raw.split("/").filter(Boolean);
    if (!parts.length) return { view: "home", birth: birth };
    var sign = byId(parts[0]);
    if (!sign) return { view: "home", birth: birth };
    var cat = CATS[0].id;
    if (parts[1]) {
      for (var i = 0; i < CATS.length; i++) if (CATS[i].id === parts[1]) cat = parts[1];
    }
    return { view: "sign", id: sign.id, cat: cat, birth: birth };
  }

  function birthQuery(birth) {
    if (!birth) return "";
    return "?b=" + birth.y + "-" + pad2(birth.m) + "-" + pad2(birth.d);
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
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

  /* ---- 按生日查找：公历 / 农历 ---- */
  var finderState = null;

  function todaySolar() {
    var now = new Date();
    var t = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
    if (!LUNAR || !LUNAR.isValidSolar(t.y, t.m, t.d)) return { y: 2026, m: 12, d: 9 };
    return t;
  }

  function sameSolar(a, b) {
    return !!a && !!b && a.y === b.y && a.m === b.m && a.d === b.d;
  }

  function ensureFinderState() {
    if (finderState) return finderState;
    var solar = todaySolar();
    finderState = { cal: "solar", solar: solar, lunar: LUNAR ? LUNAR.solarToLunar(solar.y, solar.m, solar.d) : null };
    return finderState;
  }

  function optionsHtml(items, selected) {
    return items.map(function (item) {
      return '<option value="' + esc(item.v) + '"' + (String(item.v) === String(selected) ? " selected" : "") + ">" + esc(item.t) + "</option>";
    }).join("");
  }

  function solarYearItems() {
    var items = [];
    for (var y = 1900; y <= 2100; y++) items.push({ v: y, t: y + " 年" });
    // 农历 2100 年腊月落在公历 2101 年 1 月，切换时需要能显示
    if (finderState && finderState.solar && finderState.solar.y === 2101) items.push({ v: 2101, t: "2101 年" });
    return items;
  }

  function lunarYearItems() {
    var items = [];
    // 公历 1900 年 1 月 1 日至 30 日属农历一八九九年腊月，切换时需要能显示
    if (finderState && finderState.lunar && finderState.lunar.y === 1899) items.push({ v: 1899, t: LUNAR.cnYear(1899) });
    for (var y = 1900; y <= 2100; y++) items.push({ v: y, t: LUNAR.cnYear(y) });
    return items;
  }

  function solarMonthItems() {
    var items = [];
    for (var m = 1; m <= 12; m++) items.push({ v: m, t: m + " 月" });
    return items;
  }

  function solarDayItems(y, m) {
    var max = LUNAR.solarDaysInMonth(y, m);
    var items = [];
    for (var d = 1; d <= max; d++) items.push({ v: d, t: d + " 日" });
    return items;
  }

  function lunarMonthKey(m, leap) {
    return (leap ? "L" : "") + m;
  }

  function parseLunarMonthKey(v) {
    var str = String(v || "");
    var leap = str.charAt(0) === "L";
    return { month: Number(leap ? str.slice(1) : str), leap: leap };
  }

  function lunarMonthItems(y) {
    return LUNAR.monthsOf(y).map(function (mo) {
      return { v: lunarMonthKey(mo.month, mo.leap), t: mo.label };
    });
  }

  function lunarDayItems(y, m, leap) {
    var max = LUNAR.lunarMonthDays(y, m, leap);
    var items = [];
    for (var d = 1; d <= max; d++) items.push({ v: d, t: LUNAR.lunarDayLabel(d) });
    return items;
  }

  function finderHtml() {
    if (!LUNAR) {
      return '<form class="finder" id="finder"><fieldset><legend>按生日查找</legend>' +
        '<div class="finder-row"><label>月份<select id="birth-month" name="month"></select></label>' +
        '<label>日期<select id="birth-day" name="day"></select></label>' +
        '<button type="submit">打开这个星座</button></div></fieldset></form>';
    }
    return '<form class="finder" id="finder" novalidate>' +
      '<fieldset>' +
        '<div class="finder-head">' +
          '<legend>按生日查找</legend>' +
          '<div class="cal-switch" role="radiogroup" aria-label="选择公历或农历">' +
            '<span class="cal-thumb" aria-hidden="true"></span>' +
            '<button type="button" class="cal-opt" role="radio" data-cal="solar" aria-checked="true" tabindex="0">公历</button>' +
            '<button type="button" class="cal-opt" role="radio" data-cal="lunar" aria-checked="false" tabindex="-1">农历</button>' +
          "</div>" +
        "</div>" +
        '<div class="finder-row">' +
          '<label class="finder-field field-year"><span class="finder-k" id="k-year">年份</span><select id="birth-year" name="year" aria-labelledby="k-year"></select></label>' +
          '<label class="finder-field field-month"><span class="finder-k" id="k-month">月份</span><select id="birth-month" name="month" aria-labelledby="k-month"></select></label>' +
          '<label class="finder-field field-day"><span class="finder-k" id="k-day">日期</span><select id="birth-day" name="day" aria-labelledby="k-day"></select></label>' +
          '<button type="submit" class="finder-go">打开这个星座</button>' +
        "</div>" +
        '<p class="finder-echo" id="finder-echo" aria-live="polite"></p>' +
        '<p class="finder-zodiac" id="finder-zodiac"></p>' +
      "</fieldset>" +
    "</form>";
  }

  function paintFinderControls(note) {
    var st = finderState;
    var yearSel = document.getElementById("birth-year");
    var monthSel = document.getElementById("birth-month");
    var daySel = document.getElementById("birth-day");
    if (!yearSel) return;
    var lunarMode = st.cal === "lunar";
    document.getElementById("k-year").textContent = lunarMode ? "农历年" : "年份";
    document.getElementById("k-month").textContent = lunarMode ? "农历月" : "月份";
    document.getElementById("k-day").textContent = lunarMode ? "农历日" : "日期";
    if (lunarMode) {
      var l = st.lunar;
      yearSel.innerHTML = optionsHtml(lunarYearItems(), l.y);
      monthSel.innerHTML = optionsHtml(lunarMonthItems(l.y), lunarMonthKey(l.m, l.leap));
      daySel.innerHTML = optionsHtml(lunarDayItems(l.y, l.m, l.leap), l.d);
    } else {
      var so = st.solar;
      yearSel.innerHTML = optionsHtml(solarYearItems(), so.y);
      monthSel.innerHTML = optionsHtml(solarMonthItems(), so.m);
      daySel.innerHTML = optionsHtml(solarDayItems(so.y, so.m), so.d);
    }
    var opts = document.querySelectorAll("#finder .cal-opt");
    for (var i = 0; i < opts.length; i++) {
      var on = opts[i].getAttribute("data-cal") === st.cal;
      opts[i].setAttribute("aria-checked", on ? "true" : "false");
      opts[i].tabIndex = on ? 0 : -1;
    }
    var sw = document.querySelector("#finder .cal-switch");
    if (sw) sw.setAttribute("data-active", st.cal);
    paintFinderEcho(note);
  }

  function paintFinderEcho(note) {
    var st = finderState;
    var echo = document.getElementById("finder-echo");
    var zodiac = document.getElementById("finder-zodiac");
    if (!echo || !zodiac) return;
    var solarText = LUNAR.formatSolar(st.solar);
    var lunarText = LUNAR.formatLunar(st.lunar);
    var animal = st.lunar ? LUNAR.zodiacOf(st.lunar.y) : "";
    echo.innerHTML = '<span class="echo-part' + (st.cal === "solar" ? " is-active" : "") + '">' + esc(solarText) + "</span>" +
      '<span class="echo-dot" aria-hidden="true">·</span>' +
      '<span class="echo-part' + (st.cal === "lunar" ? " is-active" : "") + '">' + esc(lunarText) + "</span>" +
      (animal ? '<span class="echo-dot" aria-hidden="true">·</span><span class="echo-part">属' + esc(animal) + "</span>" : "");
    var text = note || "";
    if (!text && st.lunar) {
      text = "生肖按农历年算，以农历正月初一为界。";
      if (st.solar.y !== st.lunar.y) {
        text = "这一天在农历" + LUNAR.cnYear(st.lunar.y + 1) + "年正月初一之前，所以生肖仍属农历" + LUNAR.cnYear(st.lunar.y) + "年的" + animal + "。";
      }
    }
    zodiac.textContent = text;
  }

  function bindFinder() {
    var form = document.getElementById("finder");
    if (!form) return;
    var yearSel = document.getElementById("birth-year");
    var monthSel = document.getElementById("birth-month");
    var daySel = document.getElementById("birth-day");

    if (!LUNAR) {
      monthSel.innerHTML = legacyMonthOptions(12);
      daySel.innerHTML = legacyDayOptions(12, 9);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        location.hash = "#/" + findSign(Number(monthSel.value), Number(daySel.value));
      });
      return;
    }

    ensureFinderState();
    paintFinderControls();

    // 读出当前下拉框的值。若新选的年份让原来的月份或日期不存在（例如没有闰月、当月没有三十），
    // 就改到最接近的有效日期，并用一句白话说明。
    function readControls() {
      var st = finderState;
      var y = Number(yearSel.value);
      var d = Number(daySel.value);
      var note = "";
      if (st.cal === "lunar") {
        var mk = parseLunarMonthKey(monthSel.value);
        var leap = mk.leap;
        if (leap && LUNAR.lunarMonthDays(y, mk.month, true) === 0) {
          leap = false;
          note = "农历" + LUNAR.cnYear(y) + "年没有" + LUNAR.lunarMonthLabel(mk.month, true) + "，已改为" + LUNAR.lunarMonthLabel(mk.month, false) + "。";
        }
        var max = LUNAR.lunarMonthDays(y, mk.month, leap);
        if (d > max) {
          note += (note ? "" : "") + "农历" + LUNAR.cnYear(y) + "年" + LUNAR.lunarMonthLabel(mk.month, leap) + "只有" + LUNAR.lunarDayLabel(max) + "，已改为" + LUNAR.lunarDayLabel(max) + "。";
          d = max;
        }
        var solar = LUNAR.lunarToSolar(y, mk.month, d, leap);
        if (!solar) return null;
        st.lunar = { y: y, m: mk.month, d: d, leap: leap };
        st.solar = solar;
      } else {
        var m = Number(monthSel.value);
        var smax = LUNAR.solarDaysInMonth(y, m);
        if (d > smax) {
          note = "公历 " + y + " 年 " + m + " 月只有 " + smax + " 天，已改为 " + smax + " 日。";
          d = smax;
        }
        var lunar = LUNAR.solarToLunar(y, m, d);
        if (!lunar) return null;
        st.solar = { y: y, m: m, d: d };
        st.lunar = lunar;
      }
      return note;
    }

    function onFieldChange() {
      var note = readControls();
      if (note === null) {
        paintFinderEcho("这个日期不在可换算的范围里，请重新选一下年月日。");
        return;
      }
      paintFinderControls(note);
    }
    yearSel.addEventListener("change", onFieldChange);
    monthSel.addEventListener("change", onFieldChange);
    daySel.addEventListener("change", onFieldChange);

    function switchCal(next) {
      if (next !== "solar" && next !== "lunar") return;
      if (finderState.cal === next) return;
      finderState.cal = next;
      // 切换历法时保留同一天，只换一种写法
      paintFinderControls("已换成" + (next === "lunar" ? "农历" : "公历") + "写法，还是同一天。");
    }

    var switchBox = form.querySelector(".cal-switch");
    switchBox.addEventListener("click", function (event) {
      var btn = event.target.closest(".cal-opt");
      if (btn) switchCal(btn.getAttribute("data-cal"));
    });
    switchBox.addEventListener("keydown", function (event) {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(event.key) === -1) return;
      event.preventDefault();
      var next = finderState.cal === "solar" ? "lunar" : "solar";
      switchCal(next);
      var target = switchBox.querySelector('.cal-opt[data-cal="' + next + '"]');
      if (target) target.focus();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var note = readControls();
      if (note === null) {
        paintFinderEcho("这个日期不在可换算的范围里，请重新选一下年月日。");
        return;
      }
      if (note) {
        paintFinderControls(note + "请确认后再点一次「打开这个星座」。");
        return;
      }
      // 星座一律按换算后的公历月、日判断
      var id = findSign(finderState.solar.m, finderState.solar.d);
      location.hash = "#/" + id + birthQuery(finderState.solar);
    });
  }

  function legacyMonthOptions(selected) {
    var html = "";
    for (var m = 1; m <= 12; m++) {
      html += '<option value="' + m + '"' + (m === selected ? " selected" : "") + ">" + m + " 月</option>";
    }
    return html;
  }

  function legacyDayOptions(month, selected) {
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
      return '<a class="sign-card" href="#/' + sign.id + birthQueryOfRoute() + '" style="--accent:' + esc(sign.accent) + '">' +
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
        finderHtml() +
        '<p class="section-label">十二星座</p>' +
        '<div class="sign-grid">' + cards + "</div>" +
      "</div>";

    bindFinder();
    rise();
  }


  /* ---- 出生年份 · 生肖 ---- */
  function birthProfile(birth) {
    if (!birth || !LUNAR) return null;
    var lunar = LUNAR.solarToLunar(birth.y, birth.m, birth.d);
    if (!lunar) return null;
    return {
      solar: birth,
      lunar: lunar,
      animal: LUNAR.zodiacOf(lunar.y),
      ganzhi: LUNAR.ganzhiOf(lunar.y),
      beforeNewYear: birth.y !== lunar.y
    };
  }

  function birthMatchesSign(sign, birth) {
    return !!birth && findSign(birth.m, birth.d) === sign.id;
  }

  function pairContent(sign, animal) {
    if (!BIRTH_YEAR) return null;
    var custom = BIRTH_YEAR.pairs[sign.id + ":" + animal];
    if (custom) return custom;
    var a = BIRTH_YEAR.animals[animal];
    var sg = BIRTH_YEAR.signs[sign.id];
    if (!a || !sg) return null;
    return {
      personality: sg.core + "。属" + animal + "的一面则" + a.trait + "。两层叠在一起，" + sg.name + "的你会在" + sg.pace + "之外，多一分属" + animal + "的" + a.gift + "；也要留意" + a.shadow + "。",
      y2026: a.y2026 + "放在" + sg.name + "身上，这一年的重点会落在" + sg.pace + "：先把最重要的一件事推进，再照顾其余。",
      y2027: a.y2027 + "对" + sg.name + "来说，明年适合" + sg.soft + "。"
    };
  }

  function birthQueryOfRoute() {
    return birthQuery(current && current.birth ? current.birth : null);
  }

  function birthStripHtml(sign, routeBirth) {
    var profile = birthMatchesSign(sign, routeBirth) ? birthProfile(routeBirth) : null;
    if (!profile) return "";
    var lunarText = LUNAR.cnYear(profile.lunar.y) + "年" + LUNAR.lunarMonthLabel(profile.lunar.m, profile.lunar.leap) + LUNAR.lunarDayLabel(profile.lunar.d);
    return '<p class="birth-strip">' +
      '<span class="birth-strip-animal">属' + esc(profile.animal) + " · " + esc(profile.ganzhi) + "年</span>" +
      '<span>公历 ' + esc(profile.solar.y + "年" + profile.solar.m + "月" + profile.solar.d + "日") + "</span>" +
      '<span>农历 ' + esc(lunarText) + "</span>" +
      '<button type="button" class="birth-jump" data-birth-jump>看出生年份差异</button>' +
    "</p>";
  }

  function birthBlockHtml(sign, routeBirth) {
    var profile = birthMatchesSign(sign, routeBirth) ? birthProfile(routeBirth) : null;
    if (!profile) return "";
    var pair = pairContent(sign, profile.animal) || {};
    var boundary = profile.beforeNewYear
      ? "这一天在农历" + LUNAR.cnYear(profile.lunar.y + 1) + "年正月初一之前，所以生肖按农历" + LUNAR.cnYear(profile.lunar.y) + "年算，属" + profile.animal + "。"
      : "生肖按农历年算，以农历正月初一为界，不是公历一月一日。";
    return '<section class="birth" id="birth-year" aria-labelledby="birth-title">' +
      '<div class="birth-head">' +
        '<p class="birth-k" id="birth-title">出生年份 · 生肖</p>' +
        '<a class="birth-edit" href="#/' + birthQueryOfRoute() + '">换个生日</a>' +
      "</div>" +
      '<dl class="birth-facts">' +
        '<div class="birth-fact"><dt>公历生日</dt><dd>' + esc(profile.solar.y + "年" + profile.solar.m + "月" + profile.solar.d + "日") + "</dd></div>" +
        '<div class="birth-fact"><dt>农历生日</dt><dd><span class="nowrap">' + esc(LUNAR.cnYear(profile.lunar.y) + "年") + '</span><wbr><span class="nowrap">' + esc(LUNAR.lunarMonthLabel(profile.lunar.m, profile.lunar.leap) + LUNAR.lunarDayLabel(profile.lunar.d)) + "</span></dd></div>" +
        '<div class="birth-fact birth-fact-animal"><dt>生肖</dt><dd>属' + esc(profile.animal) + ' <span class="birth-gz">' + esc(profile.ganzhi) + "年</span></dd></div>" +
      "</dl>" +
      '<p class="birth-boundary">' + esc(boundary) + "</p>" +
      '<div class="birth-sec">' +
        '<h3 class="birth-h"><span class="sub-mark" aria-hidden="true"></span>属' + esc(profile.animal) + "的" + esc(sign.name) + " · 性格差异</h3>" +
        "<p>" + esc(pair.personality || "") + "</p>" +
      "</div>" +
      '<div class="birth-years">' +
        '<div class="birth-year"><h3 class="birth-h"><span class="sub-mark" aria-hidden="true"></span>二〇二六年 · 丙午马年</h3><p>' + esc(pair.y2026 || "") + "</p></div>" +
        '<div class="birth-year"><h3 class="birth-h"><span class="sub-mark" aria-hidden="true"></span>二〇二七年 · 丁未羊年</h3><p>' + esc(pair.y2027 || "") + "</p></div>" +
      "</div>" +
      '<p class="birth-note">生肖叠在星座上的说法，只是一种帮你看见自己的角度，娱乐参考，并非科学预测。</p>' +
    "</section>";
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
        '<p class="crumb"><a href="#/' + birthQueryOfRoute() + '">返回星图</a></p>' +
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
        birthStripHtml(sign, currentBirth) +
        '<div class="tablist-wrap">' + tabsHtml(sign, catId) + "</div>" +
        '<div id="panel-slot">' + panelHtml(sign, catId) + "</div>" +
        birthBlockHtml(sign, currentBirth) +
        '<nav class="pager" aria-label="相邻星座">' +
          '<a href="#/' + prev.id + "/" + catId + birthQueryOfRoute() + '"><span>上一星座</span><strong>' + esc(prev.name) + "</strong></a>" +
          '<a href="#/' + next.id + "/" + catId + birthQueryOfRoute() + '"><span>下一星座</span><strong>' + esc(next.name) + "</strong></a>" +
        "</nav>" +
      "</article></div>";
    bindTabs(sign);
    bindToc();
    bindBirthJump();
    rise();
    requestAnimationFrame(function () { centerActiveTab(false); });
  }

  function bindTabs(sign) {
    var list = main.querySelector(".tablist");
    if (!list) return;
    list.addEventListener("click", function (event) {
      var button = event.target.closest("button[data-cat]");
      if (!button) return;
      location.hash = "#/" + sign.id + "/" + button.getAttribute("data-cat") + birthQueryOfRoute();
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
      location.hash = "#/" + sign.id + "/" + buttons[index].getAttribute("data-cat") + birthQueryOfRoute();
    });
  }

  function bindBirthJump() {
    if (!main || main.getAttribute("data-birth-jump-bound")) return;
    main.setAttribute("data-birth-jump-bound", "1");
    main.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-birth-jump]");
      if (!btn) return;
      var target = document.getElementById("birth-year");
      if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  }

  function syncBrandHome() {
    var brand = document.querySelector(".brand");
    if (brand) brand.setAttribute("href", "#/" + birthQueryOfRoute());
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
      var keepBirth = birthQueryOfRoute();
      pager[0].setAttribute("href", "#/" + prev.id + "/" + catId + keepBirth);
      pager[1].setAttribute("href", "#/" + next.id + "/" + catId + keepBirth);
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
      var keep = birthQuery(route.birth);
      links[i].setAttribute("href", (onSign ? "#/" + id + "/" + route.cat : "#/" + id) + keep);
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
    var sameBirth = current && sameSolar(current.birth, next.birth) || (current && !current.birth && !next.birth);
    var tabOnly = current && next.view === "sign" && current.view === "sign" && current.id === next.id && current.cat !== next.cat && sameBirth && document.getElementById("panel-slot");
    current = next;
    if (next.view === "sign") {
      currentBirth = birthMatchesSign(byId(next.id), next.birth) ? next.birth : null;
      if (currentBirth && LUNAR) {
        var fst = ensureFinderState();
        fst.solar = { y: currentBirth.y, m: currentBirth.m, d: currentBirth.d };
        fst.lunar = LUNAR.solarToLunar(currentBirth.y, currentBirth.m, currentBirth.d);
      }
    } else {
      currentBirth = null;
      if (next.birth && LUNAR) {
        var st = ensureFinderState();
        st.solar = next.birth;
        st.lunar = LUNAR.solarToLunar(next.birth.y, next.birth.m, next.birth.d);
      }
    }
    document.title = titleFor(next);
    if (tabOnly) {
      paintPanel(byId(next.id), next.cat);
      syncSignNav(next);
      return;
    }
    if (next.view === "home") paintHome();
    else paintSign(byId(next.id), next.cat);
    syncSignNav(next);
    syncBrandHome();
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
