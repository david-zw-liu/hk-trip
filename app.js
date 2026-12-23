(function () {
  const T = window.TRIP;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const paths = {
    arrival: "M3 20h18M3 5l2 1 2 5 5 1-1-9 3 1 3 10 4 1q2 1 0 3L4 14z",
    flight: "M3 20h18M2 10l4 2 5-2-5-7 3-1 7 6 4-1q3 0 2 3L5 16z",
    住宿: "M2 18V6m0 9h20v4M2 11h8V8h8q4 0 4 4v3M6 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
    交通: "M3 11l2-6h14l2 6M3 11h18v7H3zM5 18v2m14-2v2M6 14h1m10 0h1",
    美食: "M4 3v6q0 3 4 3t4-3V3M8 3v18M20 3q-5 2-5 11h5m0-11v18",
    景點: "M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
    購物: "M4 7h16l1 14H3zM8 10V6a4 4 0 1 1 8 0v4",
    train: "M8 3h8q4 0 4 4v9q0 2-3 2H7q-3 0-3-2V7q0-4 4-4ZM4 11h16M12 3v8M8 15h.1M16 15h.1M8 18l-3 3m11-3 3 3",
    weather: "M12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
    walk: "M13 6a2 2 0 1 1 .1 0ZM5 14l2-4 5-2 3 5 4 1M12 8l-2 7 5 2 1 5M10 15l-2 5-4 2",
    ferry: "M4 17l-2-5 10-4 10 4-2 5M6 10V5h12v5M10 5V2h4v3m-2 3v8M2 20q3 2 5-1 5 3 10 0 2 3 5 1",
    pin: "M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
    menu: "M3 5h18M3 12h18M3 19h18",
    arrow: "M6 18 18 6M7 6h11v11",
    down: "m6 9 6 6 6-6",
  };
  const icon = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
  const book = { booked: "已預約", bookable: "可預訂", ask: "致電確認", walkin: "現場排隊" };
  const bookBadge = (k) => book[k] ? `<span class="badge ${k}">${book[k]}</span>` : "";
  const micBadge = (m) => m ? `<span class="badge mic">米芝蓮${esc(m)}</span>` : "";
  const places = new Map(T.food.map((f) => [f.name, f]));
  const address = (f) => `${f.area} ${f.place || f.name}`;
  function mapLink(label, place) {
    if (!place) return esc(label);
    const query = encodeURIComponent("香港 " + place);
    return `<a class="map" href="https://www.google.com/maps/search/?api=1&amp;query=${query}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label)}，開啟地圖查詢${esc(place)}">${esc(label)}${icon("pin")}</a>`;
  }

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  };

  document.title = T.title;
  $("title").textContent = T.title;
  $("subtitle").textContent = T.subtitle;
  $("dates").textContent = `${T.dates.start} — ${T.dates.end}`;
  $("overview").innerHTML = T.overview.map((o) =>
    `<div><dt>${icon(o.icon)}${esc(o.label)}</dt><dd>${esc(o.value)}</dd></div>`
  ).join("");

  function disclosure(id, name) {
    const button = $(id);
    button.insertAdjacentHTML("beforeend", icon(name));
    button.addEventListener("click", () => {
      button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") !== "true"));
      if (id === "more") $("overview").classList.toggle("expanded", button.getAttribute("aria-expanded") === "true");
    });
  }
  disclosure("more", "down");
  disclosure("jump", "menu");
  const nav = document.querySelector(".nav");
  const closeMenu = () => $("jump").setAttribute("aria-expanded", "false");
  document.addEventListener("click", (event) => {
    if (!$("jump").contains(event.target)) closeMenu();
  });
  nav.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && $("jump").getAttribute("aria-expanded") === "true") {
      closeMenu();
      $("jump").focus();
    }
  });
  nav.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) closeMenu();
  });

  function renderStop(it) {
    const f = places.get(it.food);
    const title = f ? mapLink(f.name, address(f)) : mapLink(it.title, it.place);
    const badges = micBadge(f?.michelin) + bookBadge(f?.book || it.book);
    const timing = [
      it.ride && `<span>${esc(it.ride)}</span>`,
      it.gap && `<span>班距 ${esc(it.gap)}</span>`,
      it.total && `<strong>預留 ${esc(it.total)}</strong>`,
    ].filter(Boolean).join("");
    return `<li data-tag="${esc(it.tag)}">
      <time>${esc(it.time)}</time>
      <span class="marker" role="img" aria-label="${esc(it.tag)}">${icon(it.icon || it.tag)}</span>
      <div class="stop">
        <div class="stop-head"><h3>${title}</h3>${badges}</div>
        ${timing ? `<div class="timing">${timing}</div>` : ""}
        <p>${esc(it.note)}${it.extra ? " " + mapLink(it.extra, it.extra) : ""}</p>
        ${it.alt ? `<details><summary>備案</summary><p>${esc(it.alt)} ${it.altPlace ? mapLink(it.altPlace, it.altPlace) : ""}</p></details>` : ""}
      </div>
    </li>`;
  }

  const tabs = $("tabs");
  const panel = $("days");
  function showDay(i, scroll = true) {
    const d = T.days[i];
    [...tabs.children].forEach((button, j) => {
      button.setAttribute("aria-selected", String(j === i));
      button.tabIndex = j === i ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", tabs.children[i].id);
    panel.innerHTML = `
      <h2>${esc(d.title)}</h2>
      <p class="day-theme">${esc(d.theme)}</p>
      <ol class="timeline">${d.items.map(renderStop).join("")}</ol>`;
    store.set("hk-trip:day", i);
    if (scroll) {
      closeMenu();
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
      panel.scrollIntoView({ block: "start" });
    }
  }
  T.days.forEach((d, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = `day-${i + 1}`;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", "days");
    button.innerHTML = `第 ${i + 1} 天<span>${esc(d.date)}（${esc(d.weekday)}）</span>`;
    button.addEventListener("click", () => showDay(i));
    tabs.appendChild(button);
  });
  tabs.addEventListener("keydown", (event) => {
    const i = [...tabs.children].indexOf(event.target);
    const n = T.days.length;
    const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs.children[next].focus({ preventScroll: true });
    showDay(next);
  });
  const saved = store.get("hk-trip:day");
  showDay(Number.isInteger(saved) && saved >= 0 && saved < T.days.length ? saved : 0, false);

  $("food").tBodies[0].innerHTML = T.food.map((f) => `<tr>
    <th scope="row">${mapLink(f.name, address(f))}</th>
    <td>${esc(f.area)}</td><td>${esc(f.cat)}</td>
    <td class="${f.michelin ? "" : "unrated"}">${micBadge(f.michelin) || '<span class="dim">—</span>'}</td>
    <td>${bookBadge(f.book)}</td><td>${esc(f.day)}</td>
  </tr>`).join("");

  const previous = store.get("hk-trip:checked");
  const checked = new Set(T.checklist.filter((c) => Array.isArray(previous) && previous.includes(c)));
  const updateCount = () => { $("count").textContent = `${checked.size} / ${T.checklist.length}`; };
  $("checklist").innerHTML = T.checklist
    .map((c) => `<li><label><input type="checkbox" value="${esc(c)}" ${checked.has(c) ? "checked" : ""}><span>${esc(c)}</span></label></li>`)
    .join("");
  updateCount();
  $("checklist").addEventListener("change", (e) => {
    if (e.target.checked) checked.add(e.target.value); else checked.delete(e.target.value);
    updateCount();
    if (!store.set("hk-trip:checked", [...checked])) $("saved").textContent = "瀏覽器無法儲存這次勾選。";
  });

  $("tips").innerHTML = T.tips.map((t) => `<dt>${esc(t.title)}</dt><dd>${esc(t.body)}</dd>`).join("");
  $("links").innerHTML = T.links.map((l) =>
    `<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}${icon("arrow")}</a></li>`
  ).join("");

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then(() => {
      $("offline").textContent = "行程可離線瀏覽。開啟地圖與外部連結需要網路。";
    }).catch(() => {
      $("offline").textContent = "未能儲存離線行程。請連上網路後重新整理。";
    });
  }
})();
