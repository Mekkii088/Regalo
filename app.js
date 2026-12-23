(function () {
  "use strict";

  const STORAGE_KEY = "amor_3meses_custom_v2";
  const baseConfig = window.AMOR_CONFIG || {};
  const mediaList = Array.isArray(window.AMOR_MEDIA) ? window.AMOR_MEDIA : [];

  function loadCustom() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveCustom(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      alert("La imagen es demasiado grande para guardarse en el navegador. Podés copiarla directamente a la carpeta assets/.");
    }
  }

  let custom = loadCustom();

  function encodeMediaPath(path) {
    if (!path) return "";
    if (path.startsWith("data:") || path.startsWith("http://") || path.startsWith("https://")) {
      return path;
    }
    return path
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
  }

  function formatSpanishDate(dateInput) {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return "";
    const months = [
      "enero", "febrero", "marzo", "abril", "mayo", "junio",
      "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
    ];
    return `${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()}`;
  }

  function toDatetimeLocalValue(isoString) {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function getActiveDates() {
    const c = baseConfig.contadores || {};
    return {
      nosHablamos: custom.dateChat || c.nosHablamos?.fechaISO || "2026-08-06T20:00:00-03:00",
      primerDiaVimos: custom.dateMet || c.primerDiaVimos?.fechaISO || "2026-08-29T10:00:00-03:00",
      estamosJuntos: custom.dateTogether || c.estamosJuntos?.fechaISO || "2026-09-19T00:00:00-03:00"
    };
  }

  function getActiveLetter() {
    const s = baseConfig.sobre || {};
    return {
      saludo: custom.salutation !== undefined ? custom.salutation : (s.saludo || "Mi amor,"),
      parrafos: Array.isArray(custom.parrafos) && custom.parrafos.length
        ? custom.parrafos
        : (s.parrafos || []),
      firma: custom.signature !== undefined ? custom.signature : (s.firma || "Con todo mi amor ♡")
    };
  }

  function applyContent() {
    if (baseConfig.tituloPagina) document.title = baseConfig.tituloPagina;

    const p = baseConfig.portada || {};
    const heroEyebrowText = document.querySelector("#heroEyebrow .eyebrow-text");
    if (heroEyebrowText && p.etiqueta) heroEyebrowText.textContent = p.etiqueta;
    if (p.linea1) document.getElementById("heroLine1").textContent = p.linea1;
    if (p.linea2) document.getElementById("heroLine2").textContent = p.linea2;
    if (p.subtitulo) document.getElementById("heroSubtitle").textContent = p.subtitulo;
    if (p.textoDeslizar) document.getElementById("heroScrollText").textContent = p.textoDeslizar;

    const m = baseConfig.primerosMensajes || {};
    if (m.etiqueta) document.getElementById("msgEyebrow").textContent = m.etiqueta;
    if (m.titulo) document.getElementById("msgTitle").textContent = m.titulo;
    if (m.fechaTexto) document.getElementById("msgDate").textContent = m.fechaTexto;
    if (m.nota) document.getElementById("msgNote").textContent = m.nota;

    const bubblesWrap = document.getElementById("msgPreviewBubbles");
    bubblesWrap.innerHTML = "";
    (m.vistaPreviaMensajes || []).forEach((b) => {
      const div = document.createElement("div");
      div.className = `bubble bubble--${b.lado === "yo" ? "yo" : "ella"}`;
      div.innerHTML = `${escapeHtml(b.texto)}<span class="bubble__time">${escapeHtml(b.hora || "")}</span>`;
      bubblesWrap.appendChild(div);
    });

    const msgImg = document.getElementById("msgRealImage");
    const msgPlaceholder = document.getElementById("msgPlaceholder");
    const desiredMsgSrc = custom.msgImage || encodeMediaPath(m.imagen || "");

    if (desiredMsgSrc) {
      msgImg.onload = () => {
        msgImg.classList.remove("is-hidden");
        msgPlaceholder.classList.add("is-hidden");
      };
      msgImg.onerror = () => {
        msgImg.classList.add("is-hidden");
        msgPlaceholder.classList.remove("is-hidden");
      };
      msgImg.src = desiredMsgSrc;
    } else {
      msgImg.classList.add("is-hidden");
      msgPlaceholder.classList.remove("is-hidden");
    }

    const fp = baseConfig.primeraFoto || {};
    if (fp.etiqueta) document.getElementById("firstPhotoEyebrow").textContent = fp.etiqueta;
    if (fp.titulo) document.getElementById("firstPhotoTitle").textContent = fp.titulo;
    if (fp.fechaTexto) document.getElementById("firstPhotoDate").textContent = fp.fechaTexto;
    if (fp.pieDeFoto) document.getElementById("firstPhotoCaption").textContent = fp.pieDeFoto;
    if (fp.nota) document.getElementById("firstPhotoNote").textContent = fp.nota;
    document.getElementById("firstPhotoImg").src =
      custom.firstPhoto || encodeMediaPath(fp.imagen || "");

    const ct = baseConfig.contadores || {};
    if (ct.tituloSeccion) document.getElementById("countersTitle").textContent = ct.tituloSeccion;
    if (ct.subtituloSeccion) document.getElementById("countersSub").textContent = ct.subtituloSeccion;

    const dates = getActiveDates();
    const mapMeta = [
      { prefix: "c1", cfg: ct.nosHablamos, iso: dates.nosHablamos },
      { prefix: "c2", cfg: ct.primerDiaVimos, iso: dates.primerDiaVimos },
      { prefix: "c3", cfg: ct.estamosJuntos, iso: dates.estamosJuntos }
    ];
    mapMeta.forEach(({ prefix, cfg, iso }) => {
      if (cfg?.titulo) document.getElementById(`${prefix}Title`).textContent = cfg.titulo;
      if (cfg?.frase) document.getElementById(`${prefix}Sub`).textContent = cfg.frase;
      const customKey = prefix === "c1" ? "dateChat" : (prefix === "c2" ? "dateMet" : "dateTogether");
      const niceDate = (!custom[customKey] && cfg?.etiquetaFecha)
        ? cfg.etiquetaFecha
        : formatSpanishDate(iso);
      document.getElementById(`${prefix}DateLabel`).textContent = niceDate
        ? `desde el ${niceDate}`
        : "";
    });

    const s = baseConfig.sobre || {};
    if (s.etiqueta) document.getElementById("envEyebrow").textContent = s.etiqueta;
    if (s.titulo) document.getElementById("envTitle").textContent = s.titulo;
    if (s.subtitulo) document.getElementById("envSub").textContent = s.subtitulo;
    if (s.remitente) document.getElementById("envRecipient").textContent = s.remitente;
    if (s.fechaCarta) document.getElementById("letterDate").textContent = s.fechaCarta;

    const total = mediaList.length;
    document.getElementById("memoriesCountBadge").textContent = `${total} fotos adentro`;
    document.getElementById("galleryBtnCount").textContent = total;
    document.getElementById("gallerySubtitle").textContent = `${total} mejores fotos juntos`;

    const letter = getActiveLetter();
    document.getElementById("letterSalutation").textContent = letter.saludo;
    document.getElementById("letterSignature").textContent = letter.firma;
    const pWrap = document.getElementById("letterParagraphs");
    pWrap.innerHTML = "";
    letter.parrafos.forEach((text) => {
      const pEl = document.createElement("p");
      pEl.textContent = text;
      pWrap.appendChild(pEl);
    });

    const ci = baseConfig.cierre || {};
    if (ci.linea1) document.getElementById("infLine1").textContent = ci.linea1;
    if (ci.linea2) document.getElementById("infLine2").textContent = ci.linea2;
    if (ci.fraseInfinito) document.getElementById("infPhrase").textContent = ci.fraseInfinito;
    if (ci.despedida) document.getElementById("infFarewell").textContent = ci.despedida;

    const togetherNice = formatSpanishDate(dates.estamosJuntos);
    document.getElementById("infDate").textContent =
      custom.dateTogether ? togetherNice : (ci.fechaElegida || togetherNice);
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // CONTADORES EN VIVO: HORAS TOTALES ACUMULADAS : MINUTOS : SEGUNDOS + DÍAS
  function updateCounters() {
    const now = Date.now();
    const dates = getActiveDates();
    const entries = [
      { prefix: "c1", iso: dates.nosHablamos },
      { prefix: "c2", iso: dates.primerDiaVimos },
      { prefix: "c3", iso: dates.estamosJuntos }
    ];
    const pad = (n) => String(n).padStart(2, "0");

    entries.forEach(({ prefix, iso }) => {
      const start = new Date(iso).getTime();
      const diffMs = Math.max(0, now - (Number.isNaN(start) ? now : start));
      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const totalHours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      document.getElementById(`${prefix}Hours`).textContent = totalHours.toLocaleString("es-AR");
      document.getElementById(`${prefix}Minutes`).textContent = pad(minutes);
      document.getElementById(`${prefix}Seconds`).textContent = pad(seconds);
      document.getElementById(`${prefix}Days`).textContent = days.toLocaleString("es-AR");
      document.getElementById(`${prefix}DaysWord`).textContent = days === 1 ? "día" : "días";
    });
  }

  function initNavigation() {
    document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.scrollTo);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    const dots = Array.from(document.querySelectorAll(".chapter-dot"));
    const sectionIds = dots.map((d) => d.dataset.target);
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = document.getElementById(dot.dataset.target);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
    });

    const progressBar = document.getElementById("scrollProgressBar");
    window.addEventListener("scroll", () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
      progressBar.style.width = `${pct}%`;

      let activeIdx = 0;
      sectionIds.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          activeIdx = idx;
        }
      });
      dots.forEach((d, idx) => d.classList.toggle("is-active", idx === activeIdx));
    }, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".reveal-slide").forEach((el) => observer.observe(el));
  }

  const openEnvelopeBtn = document.getElementById("openEnvelopeBtn");
  const envelopeVisual = document.getElementById("envelopeVisual");
  const letterOverlay = document.getElementById("letterOverlay");
  const letterBackdrop = document.getElementById("letterBackdrop");
  const memoryStage = document.getElementById("memoryStage");
  const slideProgressFill = document.getElementById("slideProgressFill");
  const slideTypeBadge = document.getElementById("slideTypeBadge");
  const slideDateLabel = document.getElementById("slideDateLabel");
  const slideCounter = document.getElementById("slideCounter");
  const togglePlayBtn = document.getElementById("togglePlayBtn");
  const toggleMuteBtn = document.getElementById("toggleMuteBtn");
  const infinityOverlay = document.getElementById("infinityOverlay");

  let slideIndex = 0;
  let isPlaying = true;
  let isMuted = true;
  let slideTimer = null;
  let progressRaf = null;
  let slideStartTime = 0;
  let slideDuration = 4800;
  let activeSlideEl = null;
  let activeVideoEl = null;
  let isLetterOpen = false;

  const photoIntervalMs = baseConfig.sobre?.intervaloFotoMs || 4800;
  const maxVideoMs = baseConfig.sobre?.maxVideoMs || 14000;

  function openEnvelope() {
    if (isLetterOpen) return;
    envelopeVisual.classList.add("is-opening");
    onLetterOpenedMusic();
    setTimeout(() => {
      isLetterOpen = true;
      letterOverlay.classList.add("is-open");
      letterOverlay.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      document.getElementById("letterScrollArea").scrollTop = 0;
      startSlideshow();
    }, 680);
  }

  function clearSlideTimers() {
    if (slideTimer) {
      clearTimeout(slideTimer);
      slideTimer = null;
    }
    if (progressRaf) {
      cancelAnimationFrame(progressRaf);
      progressRaf = null;
    }
    if (activeVideoEl) {
      try { activeVideoEl.pause(); } catch {}
      activeVideoEl = null;
    }
  }

  function animateProgress() {
    if (!isPlaying || !isLetterOpen) return;
    const elapsed = performance.now() - slideStartTime;
    const pct = Math.min(100, (elapsed / slideDuration) * 100);
    slideProgressFill.style.width = `${pct}%`;
    if (pct < 100) {
      progressRaf = requestAnimationFrame(animateProgress);
    }
  }

  function scheduleAdvance(ms) {
    if (slideTimer) clearTimeout(slideTimer);
    if (progressRaf) cancelAnimationFrame(progressRaf);
    slideDuration = Math.max(2500, ms);
    slideStartTime = performance.now();
    slideProgressFill.style.width = "0%";
    if (!isPlaying || !isLetterOpen) return;
    progressRaf = requestAnimationFrame(animateProgress);
    slideTimer = setTimeout(() => goToSlide(slideIndex + 1), slideDuration);
  }

  function goToSlide(index) {
    if (!mediaList.length) {
      slideCounter.textContent = "0 / 0";
      return;
    }
    clearSlideTimers();
    slideIndex = (index + mediaList.length) % mediaList.length;
    const item = mediaList[slideIndex];
    const encodedSrc = encodeMediaPath(item.src);

    slideCounter.textContent = `${slideIndex + 1} / ${mediaList.length}`;
    slideTypeBadge.textContent = item.type === "video" ? "Video" : "Foto";
    slideDateLabel.textContent = item.label || "";

    const oldSlide = activeSlideEl;
    const slideEl = document.createElement("div");
    slideEl.className = "memory-slide";

    if (item.type === "image") {
      const blur = document.createElement("div");
      blur.className = "memory-slide__blur";
      blur.style.backgroundImage = `url("${encodedSrc}")`;
      slideEl.appendChild(blur);

      const img = document.createElement("img");
      img.src = encodedSrc;
      img.alt = item.label || "Recuerdo juntos";
      img.loading = "eager";
      slideEl.appendChild(img);

      letterBackdrop.style.backgroundImage = `url("${encodedSrc}")`;
      memoryStage.appendChild(slideEl);
      requestAnimationFrame(() => slideEl.classList.add("is-active"));
      scheduleAdvance(photoIntervalMs);

      const nextItem = mediaList[(slideIndex + 1) % mediaList.length];
      if (nextItem && nextItem.type === "image") {
        const preload = new Image();
        preload.src = encodeMediaPath(nextItem.src);
      }
    } else {
      const video = document.createElement("video");
      video.src = encodedSrc;
      video.playsInline = true;
      video.muted = isMuted;
      video.autoplay = true;
      video.preload = "auto";
      video.controls = false;
      activeVideoEl = video;

      video.addEventListener("loadedmetadata", () => {
        if (activeVideoEl !== video) return;
        const durMs = Number.isFinite(video.duration) && video.duration > 0
          ? Math.min(maxVideoMs, video.duration * 1000)
          : maxVideoMs;
        scheduleAdvance(durMs);
      });

      video.addEventListener("ended", () => {
        if (activeVideoEl === video && isPlaying && isLetterOpen) {
          goToSlide(slideIndex + 1);
        }
      });

      video.addEventListener("error", () => {
        if (activeVideoEl === video && isPlaying && isLetterOpen) {
          goToSlide(slideIndex + 1);
        }
      });

      slideEl.appendChild(video);
      memoryStage.appendChild(slideEl);
      requestAnimationFrame(() => slideEl.classList.add("is-active"));
      if (isPlaying) {
        video.play().catch(() => {});
      }
      scheduleAdvance(maxVideoMs);
    }

    activeSlideEl = slideEl;
    if (oldSlide) {
      oldSlide.classList.remove("is-active");
      setTimeout(() => oldSlide.remove(), 1050);
    }
  }

  function startSlideshow() {
    isPlaying = true;
    togglePlayBtn.textContent = "❚❚";
    goToSlide(slideIndex);
  }

  function closeLetterToInfinity() {
    clearSlideTimers();
    isLetterOpen = false;
    letterOverlay.classList.remove("is-open");
    letterOverlay.setAttribute("aria-hidden", "true");
    if (typeof setMusicDrawer === "function") setMusicDrawer(false);

    const infPath = document.getElementById("infPathDraw");
    infPath.style.animation = "none";
    void infPath.getBoundingClientRect();
    infPath.style.animation = "";

    setTimeout(() => {
      infinityOverlay.classList.add("is-open");
      infinityOverlay.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      envelopeVisual.classList.remove("is-opening");
      startStarsCanvas();
    }, 320);
  }

  openEnvelopeBtn.addEventListener("click", openEnvelope);
  document.getElementById("closeLetterBtn").addEventListener("click", closeLetterToInfinity);
  document.getElementById("topCloseLetterBtn").addEventListener("click", closeLetterToInfinity);

  document.getElementById("prevSlideBtn").addEventListener("click", () => goToSlide(slideIndex - 1));
  document.getElementById("nextSlideBtn").addEventListener("click", () => goToSlide(slideIndex + 1));

  togglePlayBtn.addEventListener("click", () => {
    isPlaying = !isPlaying;
    togglePlayBtn.textContent = isPlaying ? "❚❚" : "▶";
    if (isPlaying) {
      if (activeVideoEl) activeVideoEl.play().catch(() => {});
      scheduleAdvance(slideDuration);
    } else {
      if (slideTimer) clearTimeout(slideTimer);
      if (progressRaf) cancelAnimationFrame(progressRaf);
      if (activeVideoEl) activeVideoEl.pause();
    }
  });

  if (toggleMuteBtn) {
    toggleMuteBtn.addEventListener("click", () => {
      isMuted = !isMuted;
      toggleMuteBtn.textContent = isMuted ? "🔇" : "🔊";
      if (activeVideoEl) activeVideoEl.muted = isMuted;
    });
  }

  document.getElementById("reopenLetterBtn").addEventListener("click", () => {
    infinityOverlay.classList.remove("is-open");
    infinityOverlay.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      isLetterOpen = true;
      letterOverlay.classList.add("is-open");
      letterOverlay.setAttribute("aria-hidden", "false");
      startSlideshow();
    }, 450);
  });

  document.getElementById("backToTopBtn").addEventListener("click", () => {
    infinityOverlay.classList.remove("is-open");
    infinityOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const galleryModal = document.getElementById("galleryModal");
  const galleryGrid = document.getElementById("galleryGrid");
  const lightbox = document.getElementById("lightbox");
  const lightboxStage = document.getElementById("lightboxStage");
  const lightboxCaption = document.getElementById("lightboxCaption");

  let galleryRendered = false;
  let galleryFilter = "all";
  let lightboxItems = [];
  let lightboxIndex = 0;

  function renderGallery() {
    galleryGrid.innerHTML = "";
    const filtered = mediaList.filter((it) => galleryFilter === "all" || it.type === galleryFilter);
    lightboxItems = filtered;

    filtered.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-item";
      const src = encodeMediaPath(item.src);

      if (item.type === "image") {
        const img = document.createElement("img");
        img.src = src;
        img.alt = item.label || "Recuerdo";
        img.loading = "lazy";
        btn.appendChild(img);
      } else {
        const vid = document.createElement("video");
        vid.src = `${src}#t=0.5`;
        vid.muted = true;
        vid.preload = "metadata";
        btn.appendChild(vid);

        const badge = document.createElement("span");
        badge.className = "gallery-item__badge";
        badge.textContent = "▶ Video";
        btn.appendChild(badge);
      }

      btn.addEventListener("click", () => openLightbox(filtered, idx));
      galleryGrid.appendChild(btn);
    });
    galleryRendered = true;
  }

  function openLightbox(items, idx) {
    lightboxItems = items;
    lightboxIndex = (idx + items.length) % items.length;
    const item = lightboxItems[lightboxIndex];
    const src = encodeMediaPath(item.src);

    lightboxStage.innerHTML = "";
    if (item.type === "video") {
      const v = document.createElement("video");
      v.src = src;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      lightboxStage.appendChild(v);
    } else {
      const img = document.createElement("img");
      img.src = src;
      img.alt = item.label || "Recuerdo";
      lightboxStage.appendChild(img);
    }
    lightboxCaption.textContent = item.label || "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxStage.innerHTML = "";
  }

  document.getElementById("openGalleryBtn").addEventListener("click", () => {
    if (!galleryRendered) renderGallery();
    galleryModal.classList.add("is-open");
    galleryModal.setAttribute("aria-hidden", "false");
  });

  document.getElementById("closeGalleryBtn").addEventListener("click", () => {
    galleryModal.classList.remove("is-open");
    galleryModal.setAttribute("aria-hidden", "true");
  });

  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      galleryFilter = chip.dataset.filter;
      renderGallery();
    });
  });

  document.getElementById("lightboxCloseBtn").addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrevBtn").addEventListener("click", () => openLightbox(lightboxItems, lightboxIndex - 1));
  document.getElementById("lightboxNextBtn").addEventListener("click", () => openLightbox(lightboxItems, lightboxIndex + 1));

  document.getElementById("firstPhotoTrigger").addEventListener("click", () => {
    const src = document.getElementById("firstPhotoImg").src;
    openLightbox([{ src, type: "image", label: baseConfig.primeraFoto?.pieDeFoto || "" }], 0);
  });
  document.getElementById("msgRealImage").addEventListener("click", () => {
    const src = document.getElementById("msgRealImage").src;
    if (src) openLightbox([{ src, type: "image", label: "Nuestros primeros mensajes" }], 0);
  });

  window.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("is-open")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(lightboxItems, lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(lightboxItems, lightboxIndex + 1);
    } else if (galleryModal.classList.contains("is-open") && e.key === "Escape") {
      galleryModal.classList.remove("is-open");
    }
  });

  function readFileAsDataUrl(file, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => callback(reader.result);
    reader.readAsDataURL(file);
  }

  document.getElementById("quickUploadMsgBtn").addEventListener("click", () => {
    document.getElementById("quickUploadMsgInput").click();
  });
  document.getElementById("quickUploadMsgInput").addEventListener("change", (e) => {
    readFileAsDataUrl(e.target.files?.[0], (dataUrl) => {
      custom.msgImage = dataUrl;
      saveCustom(custom);
      applyContent();
    });
  });

  const editorModal = document.getElementById("editorModal");
  document.getElementById("openEditorBtn").addEventListener("click", () => {
    const dates = getActiveDates();
    const letter = getActiveLetter();
    document.getElementById("edDateChat").value = toDatetimeLocalValue(dates.nosHablamos);
    document.getElementById("edDateMet").value = toDatetimeLocalValue(dates.primerDiaVimos);
    document.getElementById("edDateTogether").value = toDatetimeLocalValue(dates.estamosJuntos);
    document.getElementById("edSalutation").value = letter.saludo;
    document.getElementById("edLetter").value = letter.parrafos.join("\n\n");
    document.getElementById("edSignature").value = letter.firma;
    editorModal.classList.add("is-open");
    editorModal.setAttribute("aria-hidden", "false");
  });

  document.getElementById("closeEditorBtn").addEventListener("click", () => {
    editorModal.classList.remove("is-open");
    editorModal.setAttribute("aria-hidden", "true");
  });

  document.getElementById("edUploadMsg").addEventListener("change", (e) => {
    readFileAsDataUrl(e.target.files?.[0], (dataUrl) => {
      custom.msgImage = dataUrl;
      saveCustom(custom);
      applyContent();
    });
  });
  document.getElementById("edUploadFirstPhoto").addEventListener("change", (e) => {
    readFileAsDataUrl(e.target.files?.[0], (dataUrl) => {
      custom.firstPhoto = dataUrl;
      saveCustom(custom);
      applyContent();
    });
  });

  document.getElementById("editorForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const dc = document.getElementById("edDateChat").value;
    const dm = document.getElementById("edDateMet").value;
    const dt = document.getElementById("edDateTogether").value;
    if (dc) custom.dateChat = new Date(dc).toISOString();
    if (dm) custom.dateMet = new Date(dm).toISOString();
    if (dt) custom.dateTogether = new Date(dt).toISOString();

    custom.salutation = document.getElementById("edSalutation").value.trim();
    custom.parrafos = document.getElementById("edLetter").value
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    custom.signature = document.getElementById("edSignature").value.trim();

    saveCustom(custom);
    applyContent();
    updateCounters();
    editorModal.classList.remove("is-open");
    editorModal.setAttribute("aria-hidden", "true");
  });

  document.getElementById("resetEditorBtn").addEventListener("click", () => {
    if (!confirm("¿Querés restaurar los textos y fechas originales de config.js?")) return;
    localStorage.removeItem(STORAGE_KEY);
    custom = {};
    applyContent();
    updateCounters();
    editorModal.classList.remove("is-open");
  });

  function createFloatingCanvas(canvasId, count, palette, withHearts) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = canvas.width = Math.max(1, rect.width);
      h = canvas.height = Math.max(1, rect.height);
    }
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.5 + Math.random() * 3.8,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -(0.18 + Math.random() * 0.42),
      alpha: 0.2 + Math.random() * 0.55,
      color: palette[i % palette.length],
      heart: withHearts && i % 5 === 0
    }));

    function drawHeart(x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s, y, x - s, y + s * 0.55);
      ctx.bezierCurveTo(x - s, y + s, x, y + s * 1.35, x, y + s * 1.6);
      ctx.bezierCurveTo(x, y + s * 1.35, x + s, y + s, x + s, y + s * 0.55);
      ctx.bezierCurveTo(x + s, y, x, y, x, y + s * 0.3);
      ctx.fill();
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -16) {
          p.y = h + 16;
          p.x = Math.random() * w;
        }
        if (p.x < -16) p.x = w + 16;
        if (p.x > w + 16) p.x = -16;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        if (p.heart) {
          drawHeart(p.x, p.y, p.r * 1.6);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  let starsStarted = false;
  function startStarsCanvas() {
    if (starsStarted) return;
    starsStarted = true;
    const canvas = document.getElementById("starsCanvas");
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const stars = Array.from({ length: 130 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.025
    }));

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.phase += s.speed;
        const a = 0.25 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.72;
        ctx.fillStyle = `rgba(255, 240, 224, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  const musicWidget = document.getElementById("musicWidget");
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const localAudio = document.getElementById("localAudioPlayer");
  const localAudioControls = document.getElementById("localAudioControls");
  const localAudioToggle = document.getElementById("localAudioToggle");
  const spotifyFrame = document.getElementById("spotifyEmbedFrame");
  const musicCfg = baseConfig.musica || {};
  let hasLocalAudio = false;

  if (musicCfg.titulo) document.getElementById("musicTitle").textContent = musicCfg.titulo;
  if (musicCfg.artista) document.getElementById("musicArtist").textContent = musicCfg.artista;
  if (spotifyFrame && musicCfg.spotifyEmbedUrl) {
    spotifyFrame.src = musicCfg.spotifyEmbedUrl;
  }

  if (localAudio && musicCfg.usarArchivoLocal && musicCfg.archivoLocal) {
    localAudio.src = encodeMediaPath(musicCfg.archivoLocal);
    localAudio.addEventListener("canplaythrough", () => {
      hasLocalAudio = true;
      if (spotifyFrame) spotifyFrame.classList.add("is-hidden");
      if (localAudioControls) localAudioControls.classList.remove("is-hidden");
    }, { once: true });
    localAudio.addEventListener("error", () => {
      hasLocalAudio = false;
    }, { once: true });
  }

  function setMusicDrawer(open) {
    if (!musicWidget || !musicToggleBtn) return;
    musicWidget.classList.toggle("is-expanded", open);
    musicToggleBtn.setAttribute("aria-expanded", String(open));
  }

  function onLetterOpenedMusic() {
    if (hasLocalAudio && localAudio) {
      localAudio.volume = 0.72;
      localAudio.play().then(() => {
        if (localAudioToggle) localAudioToggle.textContent = "❚❚ Pausar";
      }).catch(() => {});
    } else if (musicToggleBtn) {
      musicToggleBtn.classList.remove("is-attention");
      void musicToggleBtn.offsetWidth;
      musicToggleBtn.classList.add("is-attention");
    }
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener("click", () => {
      const next = !musicWidget.classList.contains("is-expanded");
      setMusicDrawer(next);
    });
  }

  if (localAudioToggle && localAudio) {
    localAudioToggle.addEventListener("click", () => {
      if (localAudio.paused) {
        localAudio.play().catch(() => {});
        localAudioToggle.textContent = "❚❚ Pausar";
      } else {
        localAudio.pause();
        localAudioToggle.textContent = "▶ Reproducir";
      }
    });
  }

  applyContent();
  updateCounters();
  setInterval(updateCounters, 1000);
  initNavigation();
  createFloatingCanvas("heroCanvas", 46, ["#f3c4cf", "#e9c487", "#fff3ec"], true);
  createFloatingCanvas("countersCanvas", 28, ["#e9c487", "#f1bac6"], false);
})();
