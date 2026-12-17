(() => {
  const isSubpage = window.location.pathname.includes("/projects/");
  const rootPrefix = isSubpage ? "../" : "";

  /* 1. Live formatted date in fixed header */
  const dateEl = document.getElementById("header-date-text");
  if (dateEl) {
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(now);
      dateEl.textContent = formatted;
      dateEl.setAttribute("datetime", now.toISOString().slice(0, 10));
    } catch {
      dateEl.textContent = "2026";
    }
  }

  /* 2. Toast helper */
  let toastTimer = null;
  function showToast(message) {
    let toast = document.querySelector(".cmd-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "cmd-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.remove();
    }, 2000);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label || "Copied to clipboard");
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      showToast(label || "Copied to clipboard");
      return true;
    }
  }

  /* 3. Heart / Like buttons with localStorage persistence */
  const LIKE_KEY = "pk_portfolio_likes_v1";
  function getLikes() {
    try {
      return JSON.parse(localStorage.getItem(LIKE_KEY) || "{}");
    } catch {
      return {};
    }
  }
  function saveLikes(likes) {
    try {
      localStorage.setItem(LIKE_KEY, JSON.stringify(likes));
    } catch {
      /* ignore storage quota errors */
    }
  }

  const likesState = getLikes();
  document.querySelectorAll(".heart-btn[data-project]").forEach((btn) => {
    const slug = btn.dataset.project;
    if (likesState[slug]) {
      btn.dataset.liked = "true";
      btn.setAttribute("aria-pressed", "true");
    }

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const next = btn.dataset.liked !== "true";
      btn.dataset.liked = String(next);
      btn.setAttribute("aria-pressed", String(next));
      btn.dataset.pop = "false";
      void btn.offsetWidth;
      btn.dataset.pop = "true";

      const current = getLikes();
      if (next) current[slug] = true;
      else delete current[slug];
      saveLikes(current);

      if (next) showToast(`Liked ${btn.dataset.label || slug}`);
    });
  });

  /* 4. Expandable experience rows on homepage */
  document.querySelectorAll(".exp-toggle").forEach((btn) => {
    const targetId = btn.getAttribute("aria-controls");
    const panel = targetId ? document.getElementById(targetId) : null;
    if (!panel) return;

    btn.addEventListener("click", () => {
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isOpen));
      panel.dataset.open = String(!isOpen);
    });
  });

  /* 5. Copy buttons (code pills & inline copy triggers) */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.dataset.copy || btn.closest(".code-pill")?.querySelector("code")?.textContent || "";
      if (!code) return;
      await copyText(code.trim(), "Command copied");
      const original = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => {
        btn.textContent = original;
      }, 1600);
    });
  });

  document.querySelectorAll("[data-copy-text]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(btn.dataset.copyText, btn.dataset.copyLabel || "Copied");
    });
  });

  /* 6. Left rail collapse on scroll + Floating TOC Island (Article pages) */
  const leftRail = document.querySelector(".left-rail");
  const enFloat = document.querySelector(".en-float");
  const enIsland = document.querySelector(".en-island");
  const enTrigger = document.querySelector(".en-trigger");
  const enLabel = document.querySelector(".en-label-morph");
  const enProgressCircle = document.querySelector(".en-ring-progress");
  const tocLinks = [...document.querySelectorAll(".en-toc-link[data-target]")];
  const articleHeadings = tocLinks
    .map((btn) => document.getElementById(btn.dataset.target))
    .filter(Boolean);

  if (enTrigger && enIsland) {
    enTrigger.addEventListener("click", () => {
      const open = enIsland.dataset.open === "true";
      enIsland.dataset.open = String(!open);
      enTrigger.setAttribute("aria-expanded", String(!open));
    });

    document.addEventListener("click", (e) => {
      if (enIsland.dataset.open === "true" && !enIsland.contains(e.target)) {
        enIsland.dataset.open = "false";
        enTrigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  tocLinks.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (enIsland && enTrigger) {
        enIsland.dataset.open = "false";
        enTrigger.setAttribute("aria-expanded", "false");
      }
    });
  });

  const ringCircumference = 2 * Math.PI * 5.5;
  if (enProgressCircle) {
    enProgressCircle.setAttribute("stroke-dasharray", String(ringCircumference));
    enProgressCircle.setAttribute("stroke-dashoffset", String(ringCircumference));
  }

  const defaultArticleTitle = enLabel ? enLabel.textContent : "";

  function updateScrollUI() {
    const scrollY = window.scrollY;
    if (leftRail) {
      leftRail.dataset.collapsed = String(scrollY > 90);
    }

    if (enFloat) {
      enFloat.dataset.on = String(scrollY > 140);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      if (enProgressCircle) {
        enProgressCircle.setAttribute(
          "stroke-dashoffset",
          String(ringCircumference * (1 - progress))
        );
      }

      if (articleHeadings.length > 0) {
        let activeIdx = -1;
        for (let i = 0; i < articleHeadings.length; i++) {
          if (articleHeadings[i].getBoundingClientRect().top <= 170) {
            activeIdx = i;
          }
        }
        tocLinks.forEach((btn, idx) => {
          const isActive = idx === activeIdx;
          btn.dataset.active = String(isActive);
          const check = btn.querySelector(".en-toc-check");
          if (check) check.textContent = isActive ? "•" : "";
        });
        if (enLabel) {
          enLabel.textContent =
            activeIdx >= 0 ? articleHeadings[activeIdx].textContent.trim() : defaultArticleTitle;
        }
      }
    }
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        requestAnimationFrame(() => {
          updateScrollUI();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* 7. Lightbox for clickable screenshots */
  document.querySelectorAll(".screenshot-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const img = btn.querySelector("img");
      if (!img) return;
      const caption = btn.closest("figure")?.querySelector("figcaption")?.textContent || img.alt || "";

      const backdrop = document.createElement("div");
      backdrop.className = "lightbox-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.innerHTML = `
        <div class="lightbox-inner">
          <div class="lightbox-bar">
            <span class="lightbox-caption"></span>
            <button type="button" class="cmd-esc">Esc</button>
          </div>
          <img class="lightbox-img" src="${img.getAttribute("src")}" alt="${img.alt || ""}" />
        </div>
      `;
      backdrop.querySelector(".lightbox-caption").textContent = caption;

      const close = () => {
        backdrop.remove();
        document.removeEventListener("keydown", onKey);
      };
      const onKey = (e) => {
        if (e.key === "Escape") close();
      };

      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) close();
      });
      backdrop.querySelector(".cmd-esc").addEventListener("click", close);
      document.addEventListener("keydown", onKey);
      document.body.appendChild(backdrop);
    });
  });

  /* 8. Command Palette (Cmd+K / Ctrl+K) */
  const commands = [
    {
      group: "Pages",
      title: "Index",
      sub: "Home & overview",
      action: () => (window.location.href = `${rootPrefix}index.html`),
    },
    {
      group: "Projects",
      title: "Stock-Agent MLOps",
      sub: "LSTM + multi-agent MLOps platform",
      action: () => (window.location.href = `${rootPrefix}projects/stock-agent.html`),
    },
    {
      group: "Projects",
      title: "DocQuery RAG",
      sub: "Privacy-first local document Q&A",
      action: () => (window.location.href = `${rootPrefix}projects/docquery-rag.html`),
    },
    {
      group: "Projects",
      title: "GPT From Scratch",
      sub: "Decoder-only transformer in PyTorch",
      action: () => (window.location.href = `${rootPrefix}projects/gpt-from-scratch.html`),
    },
    {
      group: "Projects",
      title: "YOLO From First Principles",
      sub: "Single-stage object detection study",
      action: () => (window.location.href = `${rootPrefix}projects/yolo-first-principles.html`),
    },
    {
      group: "Elsewhere",
      title: "GitHub",
      sub: "github.com/prijall",
      action: () => window.open("https://github.com/prijall", "_blank", "noreferrer"),
    },
    {
      group: "Elsewhere",
      title: "LinkedIn",
      sub: "linkedin.com/in/prijalkhadka",
      action: () => window.open("https://linkedin.com/in/prijalkhadka", "_blank", "noreferrer"),
    },
    {
      group: "Elsewhere",
      title: "Résumé (PDF)",
      sub: "Open latest résumé",
      action: () => window.open(`${rootPrefix}asset/Prijal-Khadka-Resume.pdf`, "_blank", "noreferrer"),
    },
    {
      group: "Actions",
      title: "Copy email address",
      sub: "khadkaprijal@gmail.com",
      action: () => copyText("khadkaprijal@gmail.com", "Copied khadkaprijal@gmail.com"),
    },
  ];

  let cmdBackdrop = null;
  let cmdInput = null;
  let cmdList = null;
  let activeIndex = 0;
  let filteredCommands = commands;

  function ensurePalette() {
    if (cmdBackdrop) return;
    cmdBackdrop = document.createElement("div");
    cmdBackdrop.className = "cmd-backdrop";
    cmdBackdrop.hidden = true;
    cmdBackdrop.setAttribute("role", "dialog");
    cmdBackdrop.setAttribute("aria-modal", "true");
    cmdBackdrop.setAttribute("aria-label", "Quick navigation");
    cmdBackdrop.innerHTML = `
      <div class="cmd-card">
        <div class="cmd-input-row">
          <input type="text" class="cmd-input" placeholder="Jump to project, link, or action…" autocomplete="off" />
          <button type="button" class="cmd-esc">Esc</button>
        </div>
        <div class="cmd-list" role="listbox"></div>
      </div>
    `;
    document.body.appendChild(cmdBackdrop);
    cmdInput = cmdBackdrop.querySelector(".cmd-input");
    cmdList = cmdBackdrop.querySelector(".cmd-list");

    cmdBackdrop.addEventListener("click", (e) => {
      if (e.target === cmdBackdrop) closePalette();
    });
    cmdBackdrop.querySelector(".cmd-esc").addEventListener("click", closePalette);

    cmdInput.addEventListener("input", () => {
      const q = cmdInput.value.trim().toLowerCase();
      filteredCommands = q
        ? commands.filter(
            (c) =>
              c.title.toLowerCase().includes(q) ||
              c.sub.toLowerCase().includes(q) ||
              c.group.toLowerCase().includes(q)
          )
        : commands;
      activeIndex = 0;
      renderCommands();
    });

    cmdInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filteredCommands.length) {
          activeIndex = (activeIndex + 1) % filteredCommands.length;
          renderCommands();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filteredCommands.length) {
          activeIndex = (activeIndex - 1 + filteredCommands.length) % filteredCommands.length;
          renderCommands();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = filteredCommands[activeIndex];
        if (item) {
          closePalette();
          item.action();
        }
      } else if (e.key === "Escape") {
        closePalette();
      }
    });
  }

  function renderCommands() {
    if (!cmdList) return;
    if (!filteredCommands.length) {
      cmdList.innerHTML = `<div class="cmd-empty">No matching results</div>`;
      return;
    }

    let html = "";
    let lastGroup = "";
    filteredCommands.forEach((cmd, idx) => {
      if (cmd.group !== lastGroup) {
        html += `<div class="cmd-group-label">${cmd.group}</div>`;
        lastGroup = cmd.group;
      }
      html += `
        <button type="button" class="cmd-row" data-idx="${idx}" data-active="${idx === activeIndex}" role="option">
          <span class="cmd-row-title">${cmd.title}</span>
          <span class="cmd-row-sub">${cmd.sub}</span>
        </button>
      `;
    });
    cmdList.innerHTML = html;

    cmdList.querySelectorAll(".cmd-row").forEach((row) => {
      row.addEventListener("mouseenter", () => {
        activeIndex = Number(row.dataset.idx);
        cmdList.querySelectorAll(".cmd-row").forEach((r, i) => {
          r.dataset.active = String(i === activeIndex);
        });
      });
      row.addEventListener("click", () => {
        const item = filteredCommands[Number(row.dataset.idx)];
        closePalette();
        if (item) item.action();
      });
    });
  }

  function openPalette() {
    ensurePalette();
    cmdBackdrop.hidden = false;
    cmdInput.value = "";
    filteredCommands = commands;
    activeIndex = 0;
    renderCommands();
    requestAnimationFrame(() => cmdInput.focus());
  }

  function closePalette() {
    if (!cmdBackdrop) return;
    cmdBackdrop.hidden = true;
  }

  document.querySelectorAll(".cmd-hint-btn").forEach((btn) => {
    btn.addEventListener("click", openPalette);
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdBackdrop && !cmdBackdrop.hidden) closePalette();
      else openPalette();
    } else if (e.key === "Escape" && cmdBackdrop && !cmdBackdrop.hidden) {
      closePalette();
    }
  });
})();
