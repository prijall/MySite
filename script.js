(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scroller = document.querySelector(".scroller");
  const topbar = document.querySelector(".topbar");
  const nav = document.querySelector(".nav");
  const burger = document.querySelector(".nav__burger");

  /* 1. Live Nepal Clock (Lalitpur, NP) */
  function updateClock() {
    const now = new Date();
    document.querySelectorAll("[data-clock]").forEach((el) => {
      try {
        const parts = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kathmandu",
          weekday: "short",
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).formatToParts(now);
        const get = (t) => parts.find((p) => p.type === t)?.value || "";
        el.textContent = `${get("weekday")} ${get("day")} ${get("month")}, ${get("hour")}:${get("minute")}`;
      } catch {
        el.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
    });
    document.querySelectorAll("[data-now]").forEach((el) => {
      try {
        el.textContent = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Kathmandu",
          hour: "numeric",
          minute: "2-digit",
        }).format(now);
      } catch {
        el.textContent = "now";
      }
    });
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* 2. Topbar liquid glass on scroll + mobile burger */
  if (scroller && topbar) {
    const syncGlass = () => {
      topbar.classList.toggle("is-glass", scroller.scrollTop > 12);
    };
    scroller.addEventListener("scroll", syncGlass, { passive: true });
    syncGlass();
  }

  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && !nav.contains(e.target)) {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* 3. Ambient fluid sky sheen + interactive pixel dust trail */
  const fluidCanvas = document.querySelector(".bg-fluid");
  const pixelCanvas = document.querySelector(".bg-pixels");

  if (fluidCanvas && !prefersReduced) {
    const ctx = fluidCanvas.getContext("2d");
    const blobs = [
      { x: 0.25, y: 0.3, r: 0.38, vx: 0.00018, vy: 0.00012, c: "rgba(255,255,255,0.55)" },
      { x: 0.78, y: 0.28, r: 0.34, vx: -0.00014, vy: 0.00016, c: "rgba(162,201,247,0.5)" },
      { x: 0.52, y: 0.78, r: 0.42, vx: 0.00012, vy: -0.00014, c: "rgba(255,255,255,0.48)" },
    ];
    const resizeFluid = () => {
      const rect = fluidCanvas.getBoundingClientRect();
      fluidCanvas.width = Math.max(1, Math.floor(rect.width * 0.4));
      fluidCanvas.height = Math.max(1, Math.floor(rect.height * 0.4));
    };
    resizeFluid();
    window.addEventListener("resize", resizeFluid);

    function drawFluid() {
      const w = fluidCanvas.width;
      const h = fluidCanvas.height;
      ctx.clearRect(0, 0, w, h);
      for (const b of blobs) {
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < 0.08 || b.x > 0.92) b.vx *= -1;
        if (b.y < 0.08 || b.y > 0.92) b.vy *= -1;
        const gx = b.x * w;
        const gy = b.y * h;
        const gr = b.r * Math.max(w, h);
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        grad.addColorStop(0, b.c);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      requestAnimationFrame(drawFluid);
    }
    requestAnimationFrame(drawFluid);
  }

  if (pixelCanvas && !prefersReduced) {
    const ctx = pixelCanvas.getContext("2d");
    const cell = 12;
    const trails = new Map();
    const resizePixels = () => {
      const rect = pixelCanvas.getBoundingClientRect();
      pixelCanvas.width = Math.max(1, Math.floor(rect.width));
      pixelCanvas.height = Math.max(1, Math.floor(rect.height));
    };
    resizePixels();
    window.addEventListener("resize", resizePixels);

    window.addEventListener(
      "pointermove",
      (e) => {
        const rect = pixelCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
        const gx = Math.floor(x / cell);
        const gy = Math.floor(y / cell);
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            if (Math.random() > 0.45) {
              const key = `${gx + dx},${gy + dy}`;
              trails.set(key, { x: (gx + dx) * cell, y: (gy + dy) * cell, a: 0.22 + Math.random() * 0.16 });
            }
          }
        }
      },
      { passive: true }
    );

    function drawPixels() {
      ctx.clearRect(0, 0, pixelCanvas.width, pixelCanvas.height);
      for (const [k, p] of trails) {
        p.a *= 0.93;
        if (p.a < 0.01) {
          trails.delete(k);
          continue;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${p.a.toFixed(3)})`;
        ctx.fillRect(p.x, p.y, cell - 2, cell - 2);
      }
      requestAnimationFrame(drawPixels);
    }
    requestAnimationFrame(drawPixels);
  }

  /* 4. Portrait 3D tilt tracking */
  const faceTilts = [...document.querySelectorAll(".face__tilt")];
  if (faceTilts.length && !prefersReduced) {
    window.addEventListener(
      "pointermove",
      (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        faceTilts.forEach((el) => {
          el.style.transform = `perspective(700px) rotateY(${(nx * 8).toFixed(2)}deg) rotateX(${(-ny * 6).toFixed(2)}deg)`;
        });
      },
      { passive: true }
    );
  }

  /* 5. HOME STAGE: Loading bubble -> Orbit fan-out -> Typewriter -> Quick Look + Drag */
  const stage = document.querySelector(".stage");
  const origin = document.querySelector(".stage__origin");
  const hero = document.querySelector(".hero");
  const bubbleWrap = document.querySelector(".bubble-wrap");
  const bubbleText = document.querySelector(".bubble__text");
  const introEl = document.querySelector(".hero__intro");
  const orbitFiles = [...document.querySelectorAll(".logos .file")];

  function fitStage() {
    if (!stage || !origin) return;
    const rect = stage.getBoundingClientRect();
    const isMobile = window.innerWidth <= 760;
    const baseW = isMobile ? 370 : 1020;
    const baseH = isMobile ? 720 : 680;
    const s = Math.min(1, rect.width / baseW, rect.height / baseH);
    origin.style.setProperty("--s", String(Math.max(0.68, s)));
  }
  if (stage) {
    fitStage();
    window.addEventListener("resize", fitStage);
  }

  function setBubble(msg) {
    if (!bubbleText) return;
    if (bubbleText.textContent === msg) return;
    bubbleText.classList.add("is-swap");
    setTimeout(() => {
      bubbleText.textContent = msg;
      bubbleText.classList.remove("is-swap");
    }, 150);
  }

  if (hero && bubbleWrap && bubbleText) {
    const defaultGreet = "Hey, welcome to my desk :)";
    const clickQuips = [
      "Building ML that survives production.",
      "Drag any icon around the sky!",
      "Click a project to inspect it.",
      "Always down for thoughtful AI work.",
      defaultGreet,
    ];
    let quipIndex = 0;

    const finishIntro = () => {
      bubbleWrap.style.setProperty("--lp", "1");
      bubbleWrap.classList.add("is-light");
      setBubble(defaultGreet);

      orbitFiles.forEach((f, idx) => {
        f.style.setProperty("--d", `${idx * 65}ms`);
        f.classList.add("is-in");
        f.classList.remove("is-hidden");
      });

      if (introEl) {
        hero.classList.add("is-typed");
        if (!prefersReduced) {
          const walker = document.createTreeWalker(introEl, NodeFilter.SHOW_TEXT);
          const nodes = [];
          while (walker.nextNode()) nodes.push(walker.currentNode);
          const spans = [];
          nodes.forEach((node) => {
            const frag = document.createDocumentFragment();
            for (const ch of node.textContent) {
              const s = document.createElement("span");
              s.className = "ch";
              s.textContent = ch;
              frag.appendChild(s);
              spans.push(s);
            }
            node.parentNode.replaceChild(frag, node);
          });
          const caret = document.createElement("span");
          caret.className = "caret";
          introEl.appendChild(caret);

          let i = 0;
          const step = () => {
            if (i < spans.length) {
              spans[i++].classList.add("on");
              setTimeout(step, 24);
            } else {
              setTimeout(() => caret.remove(), 1800);
            }
          };
          setTimeout(step, 180);
        }
      }
    };

    if (prefersReduced || sessionStorage.getItem("pk_loaded")) {
      finishIntro();
    } else {
      let pct = 0;
      const tick = () => {
        pct = Math.min(100, pct + Math.floor(14 + Math.random() * 18));
        bubbleWrap.style.setProperty("--lp", String(pct / 100));
        bubbleText.textContent = `loading ${pct}%`;
        if (pct < 100) {
          setTimeout(tick, 70);
        } else {
          sessionStorage.setItem("pk_loaded", "1");
          setTimeout(finishIntro, 180);
        }
      };
      setTimeout(tick, 120);
    }

    const faceEl = hero.querySelector(".face");
    if (faceEl) {
      faceEl.addEventListener("click", () => {
        setBubble(clickQuips[quipIndex % clickQuips.length]);
        quipIndex++;
      });
    }

    /* Quick Look Preview Card + Draggable Finder Icons */
    if (orbitFiles.length) {
      const ql = document.createElement("div");
      ql.className = "ql";
      ql.setAttribute("aria-hidden", "true");
      ql.innerHTML = `
        <div class="ql__preview"></div>
        <div class="ql__head"><span class="ql__title"></span><span class="ql__kind"></span></div>
        <p class="ql__line"></p>
        <p class="ql__hint">Click to open ↗</p>
      `;
      document.body.appendChild(ql);

      const showQL = (fileEl) => {
        const title = fileEl.dataset.qlTitle || "";
        const kind = fileEl.dataset.qlKind || "";
        const line = fileEl.dataset.qlLine || "";
        const bg = fileEl.dataset.qlBg || "linear-gradient(135deg,#e8f0fc,#d3e3fa)";
        const accent = fileEl.dataset.qlAccent || "#162338";
        const badge = fileEl.dataset.qlBadge || title;

        ql.querySelector(".ql__title").textContent = title;
        ql.querySelector(".ql__kind").textContent = kind;
        ql.querySelector(".ql__line").textContent = line;
        const prev = ql.querySelector(".ql__preview");
        prev.style.background = bg;
        prev.innerHTML = `<div style="text-align:center;padding:16px;color:${accent}"><div style="font-size:20px;font-weight:500;letter-spacing:-0.02em">${badge}</div><div style="font-size:11.5px;opacity:0.7;margin-top:4px">${kind}</div></div>`;

        const rect = fileEl.getBoundingClientRect();
        const qlW = 248;
        const qlH = 250;
        let left = rect.right + 14;
        if (left + qlW > window.innerWidth - 16) left = rect.left - qlW - 14;
        if (left < 16) left = Math.max(16, (window.innerWidth - qlW) / 2);
        let top = rect.top + rect.height / 2 - qlH / 2;
        top = Math.max(76, Math.min(window.innerHeight - qlH - 16, top));

        ql.style.left = `${left}px`;
        ql.style.top = `${top}px`;
        ql.classList.add("is-on");

        if (fileEl.dataset.qlBubble) setBubble(fileEl.dataset.qlBubble);
      };

      const hideQL = () => {
        ql.classList.remove("is-on");
      };

      orbitFiles.forEach((fileEl) => {
        let dragging = false;
        let moved = false;
        let startX = 0;
        let startY = 0;
        let offsetX = 0;
        let offsetY = 0;

        fileEl.addEventListener("pointerenter", () => {
          if (!dragging && window.innerWidth > 760) showQL(fileEl);
        });
        fileEl.addEventListener("pointerleave", hideQL);

        fileEl.addEventListener("pointerdown", (e) => {
          if (e.button !== 0) return;
          dragging = true;
          moved = false;
          startX = e.clientX - offsetX;
          startY = e.clientY - offsetY;
          fileEl.setPointerCapture(e.pointerId);
          orbitFiles.forEach((o) => o.classList.remove("is-selected"));
          fileEl.classList.add("is-selected");
        });

        fileEl.addEventListener("pointermove", (e) => {
          if (!dragging) return;
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          if (Math.hypot(dx - offsetX, dy - offsetY) > 5) {
            moved = true;
            hideQL();
            fileEl.classList.add("is-dragging");
          }
          if (moved) {
            offsetX = dx;
            offsetY = dy;
            fileEl.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
          }
        });

        fileEl.addEventListener("pointerup", () => {
          dragging = false;
          fileEl.classList.remove("is-dragging");
        });

        fileEl.addEventListener("click", (e) => {
          if (moved) {
            e.preventDefault();
            moved = false;
          }
        });
      });

      document.addEventListener("pointerdown", (e) => {
        if (!e.target.closest(".logos .file")) {
          orbitFiles.forEach((o) => o.classList.remove("is-selected"));
        }
      });
    }
  }

  /* 6. ABOUT PAGE: scroll button + experience reveal */
  const scrollBtn = document.querySelector(".pill--scroll");
  if (scrollBtn) {
    scrollBtn.addEventListener("click", () => {
      document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  const expItems = [...document.querySelectorAll(".exp__item")];
  if (expItems.length) {
    if ("IntersectionObserver" in window && scroller) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { root: scroller, threshold: 0.15 }
      );
      expItems.forEach((el) => io.observe(el));
    } else {
      expItems.forEach((el) => el.classList.add("is-in"));
    }
  }

  /* 7. Copy buttons on project pages */
  document.querySelectorAll(".code-bar button").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.closest(".code-bar")?.querySelector("code")?.textContent?.trim();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        /* fallback ignored */
      }
      const prev = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => (btn.textContent = prev), 1600);
    });
  });

  /* 8. CONTACT PAGE: Interactive iMessage Composer */
  const composer = document.querySelector(".composer");
  const threadBody = document.querySelector(".thread__body");
  if (composer && threadBody) {
    const textarea = composer.querySelector("textarea");
    const syncText = () => {
      composer.classList.toggle("has-text", textarea.value.trim().length > 0);
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(90, textarea.scrollHeight)}px`;
    };
    textarea.addEventListener("input", syncText);
    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        composer.requestSubmit();
      }
    });

    const endpoint = (composer.dataset.chatEndpoint || "").trim();
    const sitekey = (composer.dataset.turnstileSitekey || "").trim();
    const history = []; // the visitor's conversation with the AI assistant
    let busy = false;

    const scrollDown = () => {
      threadBody.scrollTop = threadBody.scrollHeight;
    };

    // Escape HTML, then turn **bold**, links and email addresses into markup.
    const formatReply = (raw) => {
      const esc = raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return esc
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,!?])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
        .replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]*\w)/g, '$1<a href="mailto:$2">$2</a>');
    };

    if (endpoint) {
      const tag = document.querySelector(".thread__tag");
      if (tag) tag.hidden = false;
      const intro = threadBody.querySelectorAll(".msg-group .msg");
      if (intro.length >= 3) {
        intro[1].innerHTML = "I’m Prijal’s AI assistant. Ask me anything about his work, projects, experience or skills.";
        intro[2].innerHTML =
          'Want to reach Prijal himself? Email <a href="mailto:khadkaprijal@gmail.com">khadkaprijal@gmail.com</a> :)';
      }
    }

    // Cloudflare Turnstile bot check. Runs invisibly in the background; a checkbox only shows
    // if Cloudflare wants the visitor to confirm. Each token is single use and lasts 5 minutes,
    // so the next one is fetched in advance right after each message.
    const botCheck = (() => {
      if (!endpoint || !sitekey) return null;
      const box = document.querySelector(".chat-check");
      let widget = null;
      let token = null;
      let tokenAt = 0;
      let running = false;
      let waiters = [];
      const settle = (fn) => {
        const list = waiters;
        waiters = [];
        list.forEach(fn);
      };
      const run = () => {
        if (widget === null || running) return;
        running = true;
        window.turnstile.reset(widget);
        window.turnstile.execute(widget);
      };
      const ready = new Promise((resolve, reject) => {
        window.onChatTurnstileLoad = () => {
          widget = window.turnstile.render(box, {
            sitekey,
            execution: "execute",
            appearance: "interaction-only",
            theme: "light",
            action: "chat",
            callback: (t) => {
              running = false;
              token = t;
              tokenAt = Date.now();
              settle((w) => w.resolve());
            },
            "expired-callback": () => {
              token = null;
            },
            "error-callback": () => {
              running = false;
              settle((w) => w.reject(new Error("verify")));
              return true;
            },
          });
          resolve();
          run();
        };
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onChatTurnstileLoad";
        script.async = true;
        script.onerror = () => reject(new Error("verify"));
        document.head.appendChild(script);
      });
      ready.catch(() => {});
      return {
        async take() {
          await ready;
          if (!token || Date.now() - tokenAt > 270000) {
            token = null;
            const wait = new Promise((resolve, reject) => {
              waiters.push({ resolve, reject });
              setTimeout(() => reject(new Error("verify")), 60000);
            });
            run();
            await wait;
          }
          const t = token;
          token = null;
          return t;
        },
        refill() {
          ready.then(run, () => {});
        },
      };
    })();

    // Reads signed assistant replies aloud in an AI copy of Prijal's voice (via the Worker's /speak).
    const speakUrl = endpoint.replace(/\/chat$/, "/speak");
    const speaker = (() => {
      const player = new Audio();
      // A tiny silent clip, played on a tap so the browser lets the reply play later.
      const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
      let session = 0;
      let finish = null;
      const fetchPart = async (signed, part) => {
        const res = await fetch(speakUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...signed, part }),
        });
        if (!res.ok) throw new Error("voice");
        return { blob: await res.blob(), parts: Number(res.headers.get("X-Parts")) || 1 };
      };
      const play = (blob, id) =>
        new Promise((resolve, reject) => {
          if (id !== session) return resolve();
          const url = URL.createObjectURL(blob);
          const done = (fn) => () => {
            URL.revokeObjectURL(url);
            finish = null;
            fn();
          };
          finish = done(resolve);
          player.onended = finish;
          player.onerror = done(() => reject(new Error("voice")));
          player.src = url;
          player.play().catch(done(() => reject(new Error("voice"))));
        });
      return {
        unlock() {
          player.src = SILENT;
          player.play().catch(() => {});
        },
        stop() {
          session++;
          player.onended = player.onerror = null;
          player.pause();
          if (finish) finish(); // let a waiting say() finish
        },
        // Resolves true once the whole reply has played, false if it was stopped, and throws if voice failed.
        async say(signed, onFirstAudio) {
          this.stop();
          const id = session;
          let next = fetchPart(signed, 0);
          for (let part = 0, total = 1; part < total; part++) {
            const got = await next;
            if (id !== session) return false;
            total = got.parts;
            if (part + 1 < total) {
              next = fetchPart(signed, part + 1); // fetch the next sentence while this one plays
              next.catch(() => {});
            }
            if (part === 0 && onFirstAudio) onFirstAudio();
            await play(got.blob, id);
            if (id !== session) return false;
          }
          return true;
        },
      };
    })();

    const addMine = (text) => {
      const meGroup = document.createElement("div");
      meGroup.className = "msg-group msg-group--me";
      const meBubble = document.createElement("p");
      meBubble.className = "msg has-tail pop-in";
      meBubble.textContent = text;
      const status = document.createElement("span");
      status.className = "msg-status";
      status.textContent = "Delivered";
      meGroup.append(meBubble, status);
      threadBody.appendChild(meGroup);
      scrollDown();
    };

    const addTyping = () => {
      const typingGroup = document.createElement("div");
      typingGroup.className = "msg-group";
      typingGroup.innerHTML = `<div class="msg typing has-tail pop-in"><i></i><i></i><i></i></div>`;
      threadBody.appendChild(typingGroup);
      scrollDown();
      return typingGroup;
    };

    const mailReply = (text) => {
      const replyGroup = document.createElement("div");
      replyGroup.className = "msg-group";
      const mailHref = `mailto:khadkaprijal@gmail.com?subject=${encodeURIComponent("Hello from prijalkhadka.com.np")}&body=${encodeURIComponent(text)}`;
      replyGroup.innerHTML = `
          <p class="msg pop-in">Thanks for reaching out!</p>
          <p class="msg has-tail pop-in">Tap <a href="${mailHref}">open in Mail ↗</a> to send it straight to <strong>khadkaprijal@gmail.com</strong>.</p>
        `;
      threadBody.appendChild(replyGroup);
      scrollDown();
    };

    const askAssistant = async (typingGroup) => {
      let bubble = null;
      let answer = "";
      try {
        const payload = { messages: history.slice(-8) };
        if (botCheck) {
          payload.turnstile = await botCheck.take();
          botCheck.refill(); // get the next message's token ready in the background
        }
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok || !res.body) {
          const err = new Error(
            res.status === 429 ? "busy" : res.status === 503 ? "unavailable" : res.status === 401 ? "verify" : "failed"
          );
          err.detail = res.status === 400 ? await res.text() : "";
          throw err;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          answer += decoder.decode(value, { stream: true });
          const shown = answer.split("\u001e")[0];
          if (!shown.trim()) continue;
          if (!bubble) {
            typingGroup.innerHTML = "";
            bubble = document.createElement("p");
            bubble.className = "msg has-tail pop-in";
            typingGroup.appendChild(bubble);
          }
          bubble.innerHTML = formatReply(shown.trim());
          scrollDown();
        }
        answer = answer.split("\u001e")[0].trim();
        if (!answer) throw new Error("failed");
        history.push({ role: "assistant", content: answer });
      } catch (err) {
        history.pop(); // forget the question that got no answer
        const messages = {
          busy: "You’re sending messages a little fast. Give it a minute and try again.",
          unavailable:
            'I’ve answered all I can for today. Email Prijal at <a href="mailto:khadkaprijal@gmail.com">khadkaprijal@gmail.com</a> and he’ll get back to you!',
          verify:
            'I couldn’t confirm you’re not a bot, so please try again. If it keeps happening, email Prijal at <a href="mailto:khadkaprijal@gmail.com">khadkaprijal@gmail.com</a>.',
          failed:
            'Sorry, something went wrong on my side. You can email Prijal at <a href="mailto:khadkaprijal@gmail.com">khadkaprijal@gmail.com</a>.',
        };
        typingGroup.innerHTML = "";
        const errBubble = document.createElement("p");
        errBubble.className = "msg has-tail pop-in";
        if (err.detail) errBubble.textContent = err.detail;
        else errBubble.innerHTML = messages[err.message] || messages.failed;
        typingGroup.appendChild(errBubble);
        scrollDown();
      }
    };

    composer.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = textarea.value.trim();
      if (!text || busy) return;

      addMine(text);
      textarea.value = "";
      syncText();

      if (!endpoint) {
        // No assistant deployed yet: keep the "open in Mail" reply.
        let typingGroup;
        setTimeout(() => (typingGroup = addTyping()), 350);
        setTimeout(() => {
          typingGroup && typingGroup.remove();
          mailReply(text);
        }, 1250);
        return;
      }

      busy = true;
      composer.classList.add("is-busy");
      history.push({ role: "user", content: text.slice(0, 600) });
      const typingGroup = addTyping();
      try {
        await askAssistant(typingGroup);
      } finally {
        busy = false;
        composer.classList.remove("is-busy");
        textarea.focus();
      }
    });

    /* Phone home screen: Chat and Talk apps */
    const phone = document.querySelector(".phone");
    const talkScreen = document.querySelector(".talk");
    const talkIcon = phone && phone.querySelector('.app-icon[data-go="talk"]');
    const canTalk =
      Boolean(endpoint && talkScreen && composer.dataset.voice === "on") &&
      Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    if (talkIcon) talkIcon.hidden = !canTalk;

    let talk = null;
    if (phone) {
      phone.querySelectorAll("[data-go]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const screen = btn.dataset.go;
          if (screen !== "talk" && talk) talk.reset();
          phone.dataset.screen = screen;
          if (screen === "chat") setTimeout(() => textarea.focus({ preventScroll: true }), 350);
          if (screen === "talk") setTimeout(() => talkScreen.querySelector(".talk__mic").focus({ preventScroll: true }), 350);
          if (screen === "home") setTimeout(() => phone.querySelector(`.app-icon[data-go]`).focus({ preventScroll: true }), 350);
        })
      );
    }

    /* Talk: ask out loud, hear the answer in Prijal's (AI) voice */
    if (canTalk) {
      const talkUrl = endpoint.replace(/\/chat$/, "/talk");
      const mic = talkScreen.querySelector(".talk__mic");
      const status = talkScreen.querySelector(".talk__status");
      const youLine = talkScreen.querySelector(".talk__you");
      const replyLine = talkScreen.querySelector(".talk__reply");
      const talkHistory = [];
      const MAX_SECONDS = 15;
      let state = "idle";
      let recorder = null;
      let stream = null;
      let meter = null;
      let stopTimer = null;

      const setState = (next, text) => {
        state = next;
        talkScreen.dataset.state = next;
        status.textContent = text;
        mic.disabled = next === "thinking";
        mic.setAttribute(
          "aria-label",
          next === "listening" ? "Stop and send" : next === "speaking" ? "Stop speaking" : "Start speaking"
        );
      };
      setState("idle", "Tap the mic and ask about Prijal");

      const release = () => {
        clearTimeout(stopTimer);
        if (meter) {
          cancelAnimationFrame(meter.raf);
          meter.ctx.close().catch(() => {});
          meter = null;
        }
        if (stream) stream.getTracks().forEach((t) => t.stop());
        stream = null;
        talkScreen.style.removeProperty("--level");
      };

      const toBase64 = (blob) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
          reader.onerror = () => reject(new Error("failed"));
          reader.readAsDataURL(blob);
        });

      const startListening = async () => {
        speaker.unlock(); // this tap lets the answer play later
        if (botCheck) botCheck.refill();
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        } catch {
          setState("idle", "Talk needs your microphone. You can use Chat instead.");
          return;
        }
        const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find(
          (t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)
        );
        const chunks = [];
        recorder = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : undefined);
        recorder.ondataavailable = (e) => e.data && e.data.size && chunks.push(e.data);
        recorder.onstop = () => {
          release();
          const blob = new Blob(chunks, { type: recorder.mimeType || type || "audio/webm" });
          recorder = null;
          if (blob.size < 1500) {
            setState("idle", "That was too short. Tap and ask again.");
            return;
          }
          ask(blob);
        };
        recorder.start();
        // Live level meter on the ring, so visitors can see they're being heard.
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          ctx.createMediaStreamSource(stream).connect(analyser);
          const data = new Uint8Array(analyser.fftSize);
          meter = { ctx, raf: 0 };
          const tick = () => {
            analyser.getByteTimeDomainData(data);
            let peak = 0;
            for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
            talkScreen.style.setProperty("--level", Math.min(1, peak / 64).toFixed(2));
            if (meter) meter.raf = requestAnimationFrame(tick);
          };
          tick();
        } catch {
          // no meter, still works
        }
        stopTimer = setTimeout(() => recorder && recorder.state === "recording" && recorder.stop(), MAX_SECONDS * 1000);
        youLine.textContent = "";
        replyLine.textContent = "";
        setState("listening", "Listening… tap to send");
      };

      const ask = async (blob) => {
        setState("thinking", "Thinking…");
        try {
          const payload = { audio: await toBase64(blob), messages: talkHistory.slice(-6) };
          if (botCheck) {
            payload.turnstile = await botCheck.take();
            botCheck.refill();
          }
          const res = await fetch(talkUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (!res.ok || !res.body) {
            throw new Error(
              res.status === 422 ? "no-speech" : res.status === 429 ? "busy" : res.status === 401 ? "verify" : res.status === 503 ? "unavailable" : "failed"
            );
          }
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let raw = "";
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            raw += decoder.decode(value, { stream: true });
            const [heard, rest = ""] = raw.split("\u001d");
            youLine.textContent = heard;
            replyLine.textContent = rest.split("\u001e")[0];
          }
          const [heard, rest = ""] = raw.split("\u001d");
          const [replyText, signature = ""] = rest.split("\u001e");
          const reply = replyText.trim();
          const [ts, sig] = signature.split(".");
          if (!reply || !ts || !sig) throw new Error("failed");
          talkHistory.push({ role: "user", content: heard.trim() }, { role: "assistant", content: reply });
          if (phone.dataset.screen !== "talk") {
            setState("idle", "Tap the mic to ask something else"); // visitor left Talk; don't start speaking
            return;
          }
          setState("thinking", "Getting Prijal’s voice ready…");
          try {
            const finished = await speaker.say({ reply, ts: Number(ts), sig }, () => setState("speaking", "Speaking… tap to stop"));
            if (finished || state === "speaking") setState("idle", "Tap the mic to ask something else");
          } catch {
            setState("idle", "The voice isn’t available right now, but the answer is above.");
          }
        } catch (err) {
          const messages = {
            "no-speech": "I didn’t catch that. Tap and try again.",
            busy: "You’re asking a little fast. Give it a minute and try again.",
            verify: "I couldn’t confirm you’re not a bot. Please try again.",
            unavailable: "I’ve answered all I can for today. Try Chat or email Prijal.",
            failed: "Sorry, something went wrong. Tap to try again, or use Chat.",
          };
          setState("idle", messages[err.message] || messages.failed);
        }
      };

      mic.addEventListener("click", () => {
        if (state === "idle") startListening();
        else if (state === "listening" && recorder) recorder.stop();
        else if (state === "speaking") {
          speaker.stop();
          setState("idle", "Tap the mic to ask something else");
        }
      });

      talk = {
        reset() {
          if (recorder && recorder.state === "recording") {
            recorder.onstop = null;
            recorder.stop();
            recorder = null;
          }
          release();
          speaker.stop();
          if (state !== "thinking") setState("idle", "Tap the mic and ask about Prijal");
        },
      };
    }
  }
})();
