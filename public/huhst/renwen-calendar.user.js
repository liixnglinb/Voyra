// ==UserScript==
// @name         人文日课 · 课表同步
// @namespace    https://lxlrwxs.top/huhst/
// @version      1.0.0
// @description  从人文日课发起，在本标签页内读取本人学期课表和周历，不读取账号、密码、验证码或 Cookie。
// @match        https://lxlrwxs.top/huhst/*
// @match        http://10.1.1.149/jsxsd/framework/xsMain.htmlx*
// @match        http://vpn.huhst.edu.cn/http/77726476706e69737468656265737421a1a70fcd696126012a51/jsxsd/framework/xsMain.htmlx*
// @match        http://vpn.huhst.edu.cn/
// @grant        GM_getTab
// @grant        GM_saveTab
// @noframes
// @run-at       document-idle
// @downloadURL  https://lxlrwxs.top/huhst/renwen-calendar.user.js
// @updateURL    https://lxlrwxs.top/huhst/renwen-calendar.user.js
// ==/UserScript==
(() => {
  // app/calendar.js
  var DAY = 864e5;
  var midnight = (d) => Date.parse(d + "T00:00Z");
  var iso = (n) => new Date(n).toISOString().slice(0, 10);
  var valid = (d) => /^(?:19|20|21)\d\d-\d\d-\d\d$/.test(d) && Number.isFinite(midnight(d)) && iso(midnight(d)) === d;
  var plus = (day, amount) => iso(midnight(day) + amount * DAY);
  var weekday = (d) => (new Date(midnight(d)).getUTCDay() + 6) % 7;

  // app/academic.js
  var schoolPaths = {
    campus: "http://10.1.1.149/jsxsd/",
    vpn: "http://vpn.huhst.edu.cn:9900/http/77726476706e69737468656265737421a1a70fcd696126012a51/jsxsd/"
  };
  var dailyUrl = "https://lxlrwxs.top/huhst/";
  var channel = "huhst-semester-v1";
  var expiry = 10 * 60 * 1e3;
  var clean = (s) => (s || "").replace(/[\s\u200b]+/g, " ").trim();
  var text = (e) => clean(e?.textContent);
  var requireField = (condition, code = "format") => {
    if (!condition) throw Error(code);
  };
  function decodePeriod(value) {
    const s = clean(value).normalize("NFKC").replace(/\s/g, "").replace(/[，、]/g, ",").replace(/[–—－~至]/g, "-");
    const m = s.match(/^([\d,\-]+)(?:\((单|双)?周\)|周(?:\((单|双)\))?)\[(\d{1,2})(?:-(\d{1,2}))?节\]$/);
    requireField(m);
    const a = Number(m[4]), b = Number(m[5] || m[4]);
    requireField(a >= 1 && a <= b && b <= 10, "period");
    const weeks = /* @__PURE__ */ new Set(), parity = m[2] || m[3];
    for (const group of m[1].split(",")) {
      const range = group.match(/^(\d{1,2})(?:-(\d{1,2}))?$/);
      requireField(range);
      const start = +range[1], end = +(range[2] || range[1]);
      requireField(start >= 1 && start <= end && end <= 32);
      for (let n = start; n <= end; n++) if (!parity || n % 2 === Number(parity === "单")) weeks.add(n);
    }
    requireField(weeks.size);
    return { a, b, weeks: [...weeks].sort((a2, b2) => a2 - b2) };
  }
  var termOf = (doc) => clean(doc.querySelector("select#xnxq01id")?.selectedOptions[0]?.textContent);
  function checkedHeaders(row) {
    requireField(row?.cells.length >= 8);
    for (let i = 1; i <= 7; i++)
      requireField(text(row.cells[i]).replace(/\s/g, "") === "星期" + "一二三四五六日"[i - 1]);
  }
  function semesterStart(doc, term) {
    requireField(term === termOf(doc), "term");
    const [y, end, part] = term.split("-").map(Number);
    requireField(/^\d{4}-\d{4}-[12]$/.test(term) && end === y + 1, "term");
    const rows = Array.from(doc.querySelector("#kbtable")?.rows || []);
    checkedHeaders(rows.shift());
    const first = rows.find((r) => text(r.cells[0]) === "1");
    requireField(first, "calendar");
    const cells = Array.from(first.cells).slice(1, 8).map(text);
    for (const [i, s] of cells.entries()) {
      const m = /^(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日?$/.exec(s);
      if (!m) continue;
      const anchor = (m[1] || (part === 1 ? y : end)) + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0");
      requireField(valid(anchor) && weekday(anchor) === i, "calendar");
      const start = plus(anchor, -i);
      requireField(start >= y + "-07-01" && start < end + "-08-01", "calendar");
      requireField(
        cells.length === 7 && cells.every((day, d) => {
          const date = plus(start, d), v = day.match(/^(?:(?:\d{4}年)?(\d{1,2})月)?(\d{1,2})日?$/);
          return v && +v[2] === +date.slice(-2) && (!v[1] || +v[1] === +date.slice(5, 7));
        }),
        "calendar"
      );
      return start;
    }
    throw Error("calendar");
  }
  function readCell(cell, day, lo, hi) {
    const visible = [...cell.querySelectorAll(".kbcontent")].filter((el) => el.getClientRects().length);
    requireField(visible.length === 1);
    const block = visible[0];
    if (!clean(block.innerText)) return [];
    const fields = [...block.children].filter((f) => f.tagName === "FONT" && f.getClientRects().length);
    const items = [];
    let item = null;
    for (const f of fields) {
      const value = clean(f.innerText);
      if (!value) continue;
      const key = f.title;
      if (!key) {
        if (/^[-—]+$/.test(value)) continue;
        requireField(!item || item.weeks);
        item = { name: value, teacher: "", day, room: "" };
        items.push(item);
      } else if (key === "教师") {
        requireField(item);
        item.teacher = value;
      } else if (key === "周次(节次)" || key === "周次（节次）") {
        requireField(item && !item.weeks);
        Object.assign(item, decodePeriod(value));
        requireField(item.a >= lo && item.b <= hi);
      } else if (key === "教室") {
        requireField(item);
        item.room = value;
      }
    }
    requireField(items.length && items.every((i) => i.weeks?.length));
    return items;
  }
  function floatingCourses(doc) {
    const table = [...doc.querySelectorAll("table#dataTables")].find(
      (t) => text(t.rows[0]).includes("无课表课程")
    );
    if (!table) return [];
    const rows = [...table.rows];
    const headers = Array.from(rows[1]?.cells || []).map(text);
    const col = headers.indexOf("课程名称"), teacher = headers.indexOf("授课教师");
    if (col < 0 && rows.length <= 2 && /暂无|没有|无记录/.test(text(table))) return [];
    requireField(col >= 0);
    return rows.slice(2).flatMap((row) => {
      if (row.cells.length === 1 && /暂无|没有|无记录/.test(text(row))) return [];
      const name = text(row.cells[col]);
      requireField(name);
      return [{ name, teacher: text(row.cells[teacher]) }];
    });
  }
  function readSemester(doc, calendar) {
    const term = termOf(doc);
    requireField(term, "session");
    const week = clean(doc.querySelector("select#zc")?.selectedOptions[0]?.textContent);
    requireField(/^(?:全部|[（(]全部[）)])$/.test(week.replace(/\s+/g, "")), "partial");
    const first = semesterStart(calendar, term);
    const rows = [...doc.querySelector("#timetable")?.rows || []];
    checkedHeaders(rows.shift());
    const classes = [];
    let next = 1, remarks = "";
    for (const r of rows) {
      if (/^备注/.test(text(r.cells[0]))) {
        remarks = clean(r.cells[1]?.innerText);
        continue;
      }
      const match = text(r.cells[0]).normalize("NFKC").replace(/\s/g, "").match(/\((\d+)[,、-](\d+)小节\)/);
      requireField(match && r.cells.length === 8 && +match[1] === next && +match[2] === next + 1);
      for (let d = 0; d < 7; d++) classes.push(...readCell(r.cells[d + 1], d, next, next + 1));
      next += 2;
    }
    requireField(next === 11, "partial");
    requireField(classes.length, "empty");
    const floating = floatingCourses(doc);
    return { term, first, classes, floating, remarks, complete: true, exams: [], source: "huhst" };
  }

  // app/companion.js
  var get = () => new Promise((resolve) => GM_getTab((t) => resolve(t || {})));
  var save = (t) => new Promise((resolve) => GM_saveTab(t, resolve));
  var here = location.origin + location.pathname;
  var valid2 = (r) => r && /^[a-f0-9]{32}$/.test(r.id) && ["campus", "vpn"].includes(r.route) && Date.now() >= r.at && Date.now() - r.at < expiry;
  var origin = new URL(dailyUrl).origin;
  async function client() {
    const send = (type, props = {}) => window.postMessage({ channel, type, ...props }, origin);
    let running = false;
    window.addEventListener("message", async (event) => {
      const m = event.data;
      if (event.source !== window || event.origin !== origin || m?.channel !== channel) return;
      if (m.type === "ping") return send("ready");
      if (!["start", "collect", "cancel", "consumed"].includes(m.type) || !m.id || running) return;
      running = true;
      try {
        const tab = await get();
        if (m.type === "start") {
          const job = { id: m.id, route: m.route, at: Date.now() };
          if (!valid2(job)) return;
          tab.daily = job;
          await save(tab);
          send("leaving", { id: m.id });
          location.assign(schoolPaths[job.route] + "?by=history&from=kkframenew");
        } else if (tab.daily?.id === m.id) {
          const job = tab.daily;
          if (m.type === "collect" && valid2(job) && job.done) {
            send("result", { id: job.id, packet: job.packet, error: job.error });
          } else if (m.type !== "collect" || !valid2(job)) {
            delete tab.daily;
            await save(tab);
          }
        }
      } finally {
        running = false;
      }
    });
    send("ready");
  }
  var screen = (route, tail) => schoolPaths[route] + tail;
  function readView(base, path, selector, signal) {
    return new Promise((resolve, reject) => {
      const frame = document.createElement("iframe");
      frame.title = "人文日课 · " + (path.startsWith("jxzl") ? "教学周历" : "学期理论课表");
      frame.setAttribute("aria-hidden", "true");
      frame.tabIndex = -1;
      frame.style.cssText = "position:fixed;left:-3000px;top:0;width:1150px;height:840px;opacity:0;pointer-events:none";
      const finish = (err) => {
        clearTimeout(timer);
        frame.onload = null;
        if (err) reject(Error(err));
        else resolve(frame.contentDocument);
      };
      const timer = setTimeout(() => finish("timeout"), 22e3);
      signal.addEventListener(
        "abort",
        () => {
          finish("cancel");
          frame.remove();
        },
        { once: true }
      );
      frame.onload = () => {
        try {
          const view = frame.contentDocument;
          if (!view || view.location.origin + view.location.pathname !== base + path) return finish("session");
          if (!view.querySelector(selector))
            return finish(view.querySelector("select#xnxq01id") ? "format" : "session");
          finish();
        } catch {
          finish("session");
        }
      };
      frame.src = base + path;
      document.body.appendChild(frame);
    });
  }
  async function run() {
    if (self !== top || typeof GM_getTab !== "function" || typeof GM_saveTab !== "function") return;
    if (here === dailyUrl) return client();
    const tab = await get();
    const job = tab.daily;
    if (job && !valid2(job)) {
      delete tab.daily;
      await save(tab);
      return;
    }
    if (!job || job.done) return;
    const base = schoolPaths[job.route];
    if (here === "http://vpn.huhst.edu.cn:9900/" && job.route === "vpn" && !job.forwarded && document.querySelector("#go")) {
      job.forwarded = true;
      await save(tab);
      location.replace(base + "?by=history&from=kkframenew");
      return;
    }
    if (here !== screen(job.route, "framework/xsMain.htmlx")) return;
    const abort = new AbortController();
    const banner = document.createElement("div");
    banner.style.cssText = "position:fixed;z-index:2147483646;top:12px;left:50%;transform:translateX(-50%);width:max-content;max-width:86vw;display:flex;align-items:center;gap:14px;padding:10px 16px;background:#13376c;color:white;border-radius:14px;box-shadow:0 6px 22px #102b5144;font:15px/1.5 sans-serif";
    banner.textContent = "人文日课 · 正在同步本学期课表";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.textContent = "取消";
    cancel.style.cssText = "padding:7px 12px;border:0;border-radius:9px;color:#173465;background:white;cursor:pointer";
    cancel.onclick = () => abort.abort();
    banner.append(cancel);
    document.body.appendChild(banner);
    try {
      const [schedule, calendar] = await Promise.all([
        readView(base, "xskb/xskb_list.do", "#timetable", abort.signal),
        readView(base, "jxzl/jxzl_query", "#kbtable", abort.signal)
      ]);
      job.packet = readSemester(schedule, calendar);
    } catch (err) {
      const codes = ["partial", "session", "term", "calendar", "timeout", "cancel", "empty", "period"];
      job.error = codes.includes(err.message) ? err.message : "format";
    } finally {
      abort.abort();
      banner.remove();
    }
    const latest = await get();
    if (latest.daily?.id !== job.id || !valid2(job)) return;
    latest.daily = { ...job, done: true };
    await save(latest);
    location.replace(dailyUrl + "#sync");
  }
  run();
})();
