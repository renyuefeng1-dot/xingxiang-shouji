/* 星象手记 · 公历 / 农历互换（自包含，无依赖）
 * 农历数据表 1900–2100，依据 6tail lunar-javascript v1.7.8（MIT License, Copyright (c) 6tail）逐日核对生成。
 * 每个数的编码：低 4 位 = 该农历年的闰月（0 为无闰）；0x10000 位 = 闰月为大月（30 天）；
 * 0x8000 起依次右移 = 正月至腊月是否为大月。
 * 基准：农历一九〇〇年正月初一 = 公历 1900-01-31。
 * 可用范围：公历 1900-01-01 至 2101-01-28（农历 1899 年腊月初一 至 2100 年腊月廿九）。
 */
(function (root) {
  "use strict";

  var LUNAR_INFO = [
    0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,
    0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,
    0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,
    0x06566,0x0d4a0,0x0ea50,0x16a95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,
    0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,
    0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,
    0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,
    0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,
    0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,
    0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,
    0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,
    0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,
    0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,
    0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,
    0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,
    0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0,
    0x092e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,
    0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,
    0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,
    0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252,
    0x0d520
  ];

  var BASE_DAY = daysFromCivil(1900, 1, 31); // 农历 1900 年正月初一
  var MIN_YEAR = 1900;
  var MAX_YEAR = 2100;

  var MONTH_LABELS = ["", "正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "腊月"];
  var DAY_LABELS = ["", "初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十",
    "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十",
    "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"];
  var ZODIAC = ["鼠", "牛", "虎", "兔", "龙", "蛇", "马", "羊", "猴", "鸡", "狗", "猪"];
  var GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  var ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  var CN_DIGITS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

  // 公历日期 → 连续日数（Howard Hinnant 算法，按 UTC 整天计）
  function daysFromCivil(y, m, d) {
    y = m <= 2 ? y - 1 : y;
    var era = Math.floor(y / 400);
    var yoe = y - era * 400;
    var doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
    var doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
  }

  function civilFromDays(z) {
    z += 719468;
    var era = Math.floor(z / 146097);
    var doe = z - era * 146097;
    var yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
    var y = yoe + era * 400;
    var doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
    var mp = Math.floor((5 * doy + 2) / 153);
    var d = doy - Math.floor((153 * mp + 2) / 5) + 1;
    var m = mp + (mp < 10 ? 3 : -9);
    return { y: m <= 2 ? y + 1 : y, m: m, d: d };
  }

  function info(y) { return LUNAR_INFO[y - 1900]; }
  function leapMonth(y) { return info(y) & 0xf; }
  function leapDays(y) { return leapMonth(y) ? ((info(y) & 0x10000) ? 30 : 29) : 0; }
  function monthDays(y, m) { return (info(y) & (0x10000 >> m)) ? 30 : 29; }
  function yearDays(y) {
    var sum = 348;
    for (var i = 0x8000; i > 0x8; i >>= 1) sum += (info(y) & i) ? 1 : 0;
    return sum + leapDays(y);
  }

  function solarDaysInMonth(y, m) {
    if (m === 2) return ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 29 : 28;
    return [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  }

  function isValidSolar(y, m, d) {
    if (!isFinite(y) || !isFinite(m) || !isFinite(d)) return false;
    if (m < 1 || m > 12 || d < 1) return false;
    if (d > solarDaysInMonth(y, m)) return false;
    var n = daysFromCivil(y, m, d);
    return n >= daysFromCivil(1900, 1, 1) && n <= MAX_DAY;
  }

  // 某农历年按先后顺序列出的月份
  function monthsOf(y) {
    if (y === 1899) return [{ month: 12, leap: false, days: 30, label: MONTH_LABELS[12] }];
    if (y < MIN_YEAR || y > MAX_YEAR) return [];
    var leap = leapMonth(y);
    var out = [];
    for (var m = 1; m <= 12; m++) {
      out.push({ month: m, leap: false, days: monthDays(y, m), label: MONTH_LABELS[m] });
      if (leap === m) out.push({ month: m, leap: true, days: leapDays(y), label: "闰" + MONTH_LABELS[m] });
    }
    return out;
  }

  function lunarMonthDays(y, m, leap) {
    if (y === 1899) return (m === 12 && !leap) ? 30 : 0;
    if (y < MIN_YEAR || y > MAX_YEAR || m < 1 || m > 12) return 0;
    if (leap) return leapMonth(y) === m ? leapDays(y) : 0;
    return monthDays(y, m);
  }

  function isValidLunar(y, m, d, leap) {
    var days = lunarMonthDays(y, m, !!leap);
    return days > 0 && d >= 1 && d <= days;
  }

  // 农历 → 距基准的天数；无效返回 null
  function lunarOffset(y, m, d, leap) {
    if (!isValidLunar(y, m, d, leap)) return null;
    var offset = 0;
    for (var yy = MIN_YEAR; yy < y; yy++) offset += yearDays(yy);
    var ms = monthsOf(y);
    for (var i = 0; i < ms.length; i++) {
      if (ms[i].month === m && ms[i].leap === !!leap) break;
      offset += ms[i].days;
    }
    return offset + d - 1;
  }

  function lunarToSolar(y, m, d, leap) {
    if (y === 1899 && m === 12 && !leap && d >= 1 && d <= 30) return civilFromDays(BASE_DAY - 30 + d - 1);
    var offset = lunarOffset(y, m, d, leap);
    if (offset === null) return null;
    return civilFromDays(BASE_DAY + offset);
  }

  var MAX_DAY = (function () {
    // 农历 2100 年最后一天
    var offset = 0;
    for (var yy = MIN_YEAR; yy <= MAX_YEAR; yy++) offset += yearDays(yy);
    return BASE_DAY + offset - 1;
  })();

  function solarToLunar(y, m, d) {
    if (!isValidSolar(y, m, d)) return null;
    var offset = daysFromCivil(y, m, d) - BASE_DAY;
    // 公历 1900-01-01 至 1900-01-30 属农历 1899 年腊月（三十天）
    if (offset < 0) return { y: 1899, m: 12, d: 30 + offset + 1, leap: false };
    var year = MIN_YEAR;
    while (year <= MAX_YEAR) {
      var yd = yearDays(year);
      if (offset < yd) break;
      offset -= yd;
      year++;
    }
    var ms = monthsOf(year);
    for (var i = 0; i < ms.length; i++) {
      if (offset < ms[i].days) {
        return { y: year, m: ms[i].month, d: offset + 1, leap: ms[i].leap };
      }
      offset -= ms[i].days;
    }
    return null;
  }

  function zodiacOf(lunarYear) {
    return ZODIAC[(((lunarYear - 4) % 12) + 12) % 12];
  }

  function ganzhiOf(lunarYear) {
    var i = (((lunarYear - 4) % 60) + 60) % 60;
    return GAN[i % 10] + ZHI[i % 12];
  }

  function cnYear(y) {
    return String(y).replace(/\d/g, function (c) { return CN_DIGITS[Number(c)]; });
  }

  function lunarMonthLabel(m, leap) {
    return (leap ? "闰" : "") + (MONTH_LABELS[m] || m + "月");
  }

  function lunarDayLabel(d) {
    return DAY_LABELS[d] || d + "日";
  }

  function formatLunar(l) {
    if (!l) return "";
    return "农历 " + cnYear(l.y) + "年" + lunarMonthLabel(l.m, l.leap) + lunarDayLabel(l.d);
  }

  function formatSolar(s) {
    if (!s) return "";
    return "公历 " + s.y + "年" + s.m + "月" + s.d + "日";
  }

  root.XingxiangLunar = {
    MIN_YEAR: MIN_YEAR,
    MAX_YEAR: MAX_YEAR,
    monthsOf: monthsOf,
    lunarMonthDays: lunarMonthDays,
    solarDaysInMonth: solarDaysInMonth,
    isValidLunar: isValidLunar,
    isValidSolar: isValidSolar,
    lunarToSolar: lunarToSolar,
    solarToLunar: solarToLunar,
    zodiacOf: zodiacOf,
    ganzhiOf: ganzhiOf,
    cnYear: cnYear,
    lunarMonthLabel: lunarMonthLabel,
    lunarDayLabel: lunarDayLabel,
    formatLunar: formatLunar,
    formatSolar: formatSolar
  };
})(typeof window !== "undefined" ? window : globalThis);
