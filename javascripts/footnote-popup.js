/* 각주 번호에 마우스를 올리면(휴대폰은 누르면) 각주 내용을 그 자리에 띄운다. */
(function () {
  var pop = null, hideTimer = null, showTimer = null, current = null;
  var touch = window.matchMedia("(hover: none)").matches;

  function ensure() {
    if (pop) return pop;
    pop = document.createElement("div");
    pop.className = "fn-pop";
    pop.setAttribute("role", "tooltip");
    pop.addEventListener("mouseenter", function () { clearTimeout(hideTimer); });
    pop.addEventListener("mouseleave", function () { hideSoon(); });
    document.body.appendChild(pop);
    return pop;
  }
  function target(a) {
    var id = decodeURIComponent((a.getAttribute("href") || "").split("#")[1] || "");
    return id ? document.getElementById(id) : null;
  }
  function show(a) {
    var li = target(a);
    if (!li) return;
    var p = ensure(), body = li.cloneNode(true);
    body.querySelectorAll(".footnote-backref").forEach(function (e) { e.remove(); });
    p.innerHTML = '<div class="fn-pop__head">각주 ' + a.textContent.trim() + '</div>' +
      '<div class="fn-pop__body"></div>' +
      '<a class="fn-pop__go" href="#' + li.id + '">각주 자리로 가기 ↓</a>';
    p.querySelector(".fn-pop__body").innerHTML = body.innerHTML;
    p.querySelector(".fn-pop__go").addEventListener("click", hide);
    p.classList.add("is-open");
    current = a;
    place(a);
  }
  function place(a) {
    var r = a.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    var w = Math.min(460, vw - 24);
    pop.style.width = w + "px";
    var left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, vw - w - 12));
    var h = pop.offsetHeight, below = window.innerHeight - r.bottom;
    var top = (below > h + 16 || r.top < h + 16) ? r.bottom + 8 : r.top - h - 8;
    pop.style.left = (left + window.scrollX) + "px";
    pop.style.top = (top + window.scrollY) + "px";
  }
  function hide() {
    clearTimeout(showTimer); clearTimeout(hideTimer);
    if (pop) pop.classList.remove("is-open");
    current = null;
  }
  function hideSoon() { clearTimeout(hideTimer); hideTimer = setTimeout(hide, 300); }

  document.addEventListener("mouseover", function (e) {
    if (touch) return;
    var a = e.target.closest && e.target.closest("a.footnote-ref");
    if (!a) return;
    clearTimeout(hideTimer); clearTimeout(showTimer);
    showTimer = setTimeout(function () { show(a); }, 120);
  });
  document.addEventListener("mouseout", function (e) {
    if (touch) return;
    var a = e.target.closest && e.target.closest("a.footnote-ref");
    if (a) { clearTimeout(showTimer); hideSoon(); }
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.footnote-ref");
    if (a && touch) {
      e.preventDefault(); e.stopPropagation();
      if (current === a) hide(); else show(a);
      return;
    }
    if (pop && pop.classList.contains("is-open") && !pop.contains(e.target)) hide();
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
  window.addEventListener("resize", hide);
  if (window.document$) window.document$.subscribe(hide);  /* 페이지 이동 시 닫기 */
})();
