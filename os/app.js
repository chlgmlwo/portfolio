// 프로젝트 뷰어: 왼쪽 목차가 지금 읽는 섹션을 따라가고, 목차를 누르면 그 섹션으로 부드럽게 이동한다.
(() => {
  const content = document.getElementById("content");
  const toc = document.querySelector(".toc");
  if (!content || !toc) return;
  const links = [...toc.querySelectorAll("a")];
  const panes = links.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  const scroller = () => (content.scrollHeight > content.clientHeight + 4 && getComputedStyle(content).overflowY !== "visible" ? content : null);

  const mark = () => {
    const sc = scroller();
    const top = sc ? sc.getBoundingClientRect().top : 0;
    const line = top + (sc ? sc.clientHeight : innerHeight) * 0.25;
    let cur = panes[0];
    for (const p of panes) if (p.getBoundingClientRect().top <= line) cur = p;
    const atEnd = sc ? sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4 : innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    if (atEnd) cur = panes[panes.length - 1];
    links.forEach((a) => {
      const on = a.getAttribute("href") === "#" + cur.id;
      a.classList.toggle("on", on);
      if (on && toc.scrollWidth > toc.clientWidth) a.scrollIntoView({ block: "nearest", inline: "center" });
    });
  };
  content.addEventListener("scroll", mark, { passive: true });
  addEventListener("scroll", mark, { passive: true });
  addEventListener("resize", mark);

  document.querySelectorAll('.toc a, .rail a').forEach((a) => a.addEventListener("click", (e) => {
    const t = document.getElementById(a.getAttribute("href").slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", "#" + t.id);
  }));

  // 지금 프로젝트 탭이 보이도록
  document.querySelector(".tab.on")?.scrollIntoView({ block: "nearest", inline: "center" });
  // 주소의 #위치로 이동: 창 배치와 이미지가 자리 잡은 뒤에도 한 번 더
  if (location.hash) {
    const go = () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "start" });
    go(); setTimeout(go, 300); addEventListener("load", go, { once: true });
  }
  mark();
})();

// 배너 아래 스크린샷: 누르면 사진 보기 창으로 크게 (좌우로 넘기기, Esc로 닫기)
(() => {
  const links = [...document.querySelectorAll(".rail a.zoom")];
  if (!links.length) return;
  const dlg = document.createElement("dialog");
  dlg.className = "photoview";
  dlg.setAttribute("aria-label", "사진 보기");
  dlg.innerHTML = `<div class="pv-bar"><span>사진</span><span class="pv-n"></span><button type="button" class="pv-x" aria-label="닫기">✕</button></div>
    <div class="pv-stage"><button type="button" class="pv-prev" aria-label="이전 사진">‹</button><img alt=""><button type="button" class="pv-next" aria-label="다음 사진">›</button></div>
    <p class="pv-cap"></p>`;
  document.body.appendChild(dlg);
  const img = dlg.querySelector("img"), cap = dlg.querySelector(".pv-cap"), num = dlg.querySelector(".pv-n");
  let i = 0;
  const show = (k) => {
    i = (k + links.length) % links.length;
    const t = links[i].querySelector("img");
    img.src = links[i].href; img.alt = t.alt; cap.textContent = links[i].dataset.cap || t.alt; num.textContent = `${i + 1} / ${links.length}`;
  };
  links.forEach((a, k) => a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); show(k);
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }));
  dlg.querySelector(".pv-prev").addEventListener("click", () => show(i - 1));
  dlg.querySelector(".pv-next").addEventListener("click", () => show(i + 1));
  dlg.querySelector(".pv-x").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); });
})();
