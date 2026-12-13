/* Lightweight reading progress, diagram lightbox zoom, and code copy */
(function () {
  // 1. Reading progress bar
  const bar = document.getElementById("readProgress");
  if (bar) {
    const update = () => {
      const h = document.documentElement;
      const total = h.scrollHeight - h.clientHeight;
      bar.style.width = total > 0 ? Math.min(100, (h.scrollTop / total) * 100) + "%" : "0%";
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // 2. Lightbox modal for 1:1 diagrams
  const lb = document.createElement("dialog");
  lb.className = "lightbox";
  lb.setAttribute("aria-labelledby", "lbTitle");
  lb.innerHTML =
    '<div class="lightbox-bar">' +
    '<span id="lbTitle"></span>' +
    '<button type="button" class="btn-tool primary" id="lbZoom" autofocus>原尺寸 100%</button>' +
    '<a id="lbDl" class="btn-tool" download>下载 PNG</a>' +
    '<button type="button" id="lbClose" class="btn-tool">关闭</button>' +
    '</div>' +
    '<div class="lightbox-view" tabindex="0" aria-label="配图预览，原尺寸下可拖动查看">' +
    '<img id="lbImg" draggable="false" alt="架构图高清预览" width="1080" height="1080">' +
    '</div>' +
    '<span id="lbHint"></span>';
  document.body.appendChild(lb);

  const lbImg = document.getElementById("lbImg");
  const lbTitle = document.getElementById("lbTitle");
  const lbDl = document.getElementById("lbDl");
  const zoom = document.getElementById("lbZoom");
  const view = lb.querySelector(".lightbox-view");
  const setOriginal = (original) => {
    view.classList.toggle("original", original);
    zoom.textContent = original ? "适应屏幕" : "原尺寸 100%";
    document.getElementById("lbHint").textContent = original ? "拖动图片查看细节" : "点按图片可放大局部";
    view.scrollTo(0, 0);
  };

  document.getElementById("lbClose").addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target === view) lb.close();
  });
  zoom.addEventListener("click", () => setOriginal(!view.classList.contains("original")));
  lbImg.addEventListener("click", (e) => {
    if (view.classList.contains("original")) return;
    const x = e.offsetX / lbImg.clientWidth;
    const y = e.offsetY / lbImg.clientHeight;
    setOriginal(true);
    view.scrollTo(x * lbImg.clientWidth - view.clientWidth / 2,
                  y * lbImg.clientHeight - view.clientHeight / 2);
  });

  // Touchscreens use native scrolling. Mouse users can grab the full-size image.
  lbImg.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !view.classList.contains("original")) return;
    const left = view.scrollLeft + e.clientX;
    const top = view.scrollTop + e.clientY;
    const drag = (event) => view.scrollTo(left - event.clientX, top - event.clientY);
    lbImg.setPointerCapture(e.pointerId);
    lbImg.addEventListener("pointermove", drag);
    lbImg.addEventListener("lostpointercapture", () => lbImg.removeEventListener("pointermove", drag), { once: true });
  });

  const openFromCard = (card) => {
    const img = card.querySelector(".diagram-stage img");
    const dl = card.querySelector("a[download]");
    const cap = card.querySelector(".diagram-caption strong");
    if (!img) return;
    lbImg.src = img.getAttribute("src");
    lbImg.alt = img.getAttribute("alt") || "";
    lbTitle.textContent = cap ? cap.textContent : "";
    if (dl) {
      lbDl.href = dl.getAttribute("href");
      lbDl.setAttribute("download", dl.getAttribute("download") || "diagram.png");
      lbDl.style.display = "inline-flex";
    } else {
      lbDl.style.display = "none";
    }
    setOriginal(false);
    lb.showModal();
  };

  document.querySelectorAll(".diagram-card").forEach((card) => {
    const stage = card.querySelector(".diagram-stage");
    const zoomBtn = card.querySelector(".js-zoom");
    if (stage) stage.addEventListener("click", () => openFromCard(card));
    if (zoomBtn) zoomBtn.addEventListener("click", () => openFromCard(card));
  });

  // 3. Copy code button
  document.querySelectorAll(".js-copy-code").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.innerText);
        const old = btn.textContent;
        btn.textContent = "✓ 已复制代码";
        setTimeout(() => (btn.textContent = old), 1800);
      } catch (_) {
        btn.textContent = "请手动全选复制";
      }
    });
  });

  // 4. Copy pure-text spoken script button
  document.querySelectorAll(".js-copy-script").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      const paragraphs = Array.from(target.querySelectorAll("p"))
        .map((p) => p.innerText.trim())
        .filter(Boolean);
      const plainText = paragraphs.join("\n\n");
      try {
        await navigator.clipboard.writeText(plainText);
        const old = btn.textContent;
        btn.textContent = "✓ 已复制全文，可直接粘贴提词器";
        setTimeout(() => (btn.textContent = old), 2200);
      } catch (_) {
        btn.textContent = "请手动全选复制";
      }
    });
  });
})();
