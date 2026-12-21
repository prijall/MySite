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

  /* 5. HOME: greeting bubble on the photo. It loads, says hello, then moves on to the next message every
     2 seconds. It stops once the page is scrolled down and carries on back at the top. */
  const bubbleWrap = document.querySelector(".bubble-wrap");
  const bubbleText = document.querySelector(".bubble__text");
  if (bubbleWrap && bubbleText && scroller) {
    const messages = [
      "Hey, welcome to my desk :)",
      "Building ML that survives production.",
      "Scroll down, the text makes way for me.",
      "Always down for thoughtful AI work.",
    ];
    let messageIndex = 0;
    let greeted = false;
    let rotateTimer = 0;
    const atTop = () => scroller.scrollTop <= 24;

    const setBubble = (msg) => {
      if (bubbleText.textContent === msg) return;
      bubbleText.classList.add("is-swap");
      setTimeout(() => {
        bubbleText.textContent = msg;
        bubbleText.classList.remove("is-swap");
      }, 150);
    };

    const nextMessage = () => {
      messageIndex = (messageIndex + 1) % messages.length;
      setBubble(messages[messageIndex]);
    };
    const stopRotation = () => {
      clearInterval(rotateTimer);
      rotateTimer = 0;
    };
    const syncRotation = () => {
      if (!greeted || prefersReduced || document.hidden || !atTop()) stopRotation();
      else if (!rotateTimer) rotateTimer = setInterval(nextMessage, 2000);
    };
    scroller.addEventListener("scroll", syncRotation, { passive: true });
    document.addEventListener("visibilitychange", syncRotation);

    // Where the photo is pinned, the bubble steps aside while the page scrolls past it.
    // Clicking the photo brings it back for a moment.
    const pinned = window.matchMedia("(min-width: 1000px)");
    let popTimer = 0;
    const syncAway = () => {
      bubbleWrap.classList.toggle("is-away", pinned.matches && !atTop() && !popTimer);
    };
    scroller.addEventListener("scroll", syncAway, { passive: true });
    window.addEventListener("resize", syncAway);
    syncAway();

    const greet = () => {
      bubbleWrap.style.setProperty("--lp", "1");
      bubbleWrap.classList.add("is-light");
      setBubble(messages[0]);
      greeted = true;
      syncRotation();
    };

    if (prefersReduced || sessionStorage.getItem("pk_loaded")) {
      greet();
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
          setTimeout(greet, 180);
        }
      };
      setTimeout(tick, 120);
    }

    bubbleWrap.closest(".face").addEventListener("click", () => {
      if (!greeted) return;
      nextMessage();
      stopRotation(); // give the clicked message its full 2 seconds
      syncRotation();
      clearTimeout(popTimer);
      popTimer = setTimeout(() => {
        popTimer = 0;
        syncAway();
      }, 2600);
      syncAway();
    });
  }

  /* 6. HOME: experience reveal + scroll motion */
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

  // Scroll motion (after dayeon.design): the photo eases from above the intro to the centre of the
  // screen and stays pinned there. The intro and experience lines part around it, the skills bar opens to let
  // it through, and it comes to rest between the skills and the resume.
  const aboutFlow = document.querySelector(".about-flow");
  if (aboutFlow && scroller && topbar) {
    const face = aboutFlow.querySelector(".about-face");
    const intro = aboutFlow.querySelector(".about-hero__text");
    const scrollBtn = aboutFlow.querySelector(".pill--scroll");
    const exp = aboutFlow.querySelector(".exp");
    const expLabel = exp.querySelector(".section-label");
    const labels = [...aboutFlow.querySelectorAll(".section-label")];
    const stack = aboutFlow.querySelector(".stack");
    const lines = [...exp.querySelectorAll(".exp__item > span")].map((el) => ({
      el,
      side: el.closest(".exp__col--l") ? -1 : 1,
      x: 0,
    }));
    // The intro is wrapped word by word, so each of its lines can open in the middle and close again.
    const words = intro.textContent.trim().split(/\s+/).map((word) => {
      const el = document.createElement("span");
      el.className = "about-word";
      el.textContent = word;
      return el;
    });
    intro.replaceChildren(...words.flatMap((el, i) => (i ? [" ", el] : [el])));
    let introLines = []; // one per rendered line: its position, its two halves and how far it is open

    // Group the words by rendered line and split each line at the space nearest its middle.
    const readIntroLines = () => {
      const middle = intro.offsetWidth / 2;
      const rows = new Map();
      words.forEach((el) => {
        const key = el.offsetTop;
        if (!rows.has(key)) rows.set(key, []);
        rows.get(key).push({ el, left: el.offsetLeft, right: el.offsetLeft + el.offsetWidth });
      });
      introLines = [...rows].map(([top, row]) => {
        let cut = row.length > 1 ? 1 : 0;
        const off = (i) => Math.abs((row[i - 1].right + row[i].left) / 2 - middle);
        for (let i = 2; i < row.length; i++) if (off(i) < off(cut)) cut = i;
        return {
          top,
          bottom: top + row[0].el.offsetHeight,
          left: row.slice(0, cut),
          right: row.slice(cut),
          leftEdge: cut ? row[cut - 1].right - middle : 0,
          rightEdge: row[cut].left - middle,
          open: introLines.find((l) => l.top === top)?.open || 0,
        };
      });
    };

    const wide = window.matchMedia("(min-width: 1000px)"); // below this the photo isn't pinned
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const smoothstep = (t) => t * t * (3 - 2 * t);
    const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    // Lenis gives the mouse wheel its soft glide. Touch keeps the phone's own scrolling.
    const lenis =
      window.Lenis && !prefersReduced
        ? new window.Lenis({ wrapper: scroller, content: scroller, lerp: 0.1, autoRaf: true })
        : null;

    let heroOffset = 0; // how far above its pinned spot the photo starts
    let introGap = 38; // space between the photo and the intro at the top of the page
    let firstStop = 0; // scroll position where the photo sits between the intro and "My experience"

    const layout = () => {
      if (wide.matches) {
        readIntroLines();
        const H = scroller.clientHeight;
        const top = topbar.offsetHeight;
        const faceH = face.offsetHeight;
        const gap = parseFloat(getComputedStyle(intro).marginTop) || 38;
        const bubbleH = bubbleWrap ? bubbleWrap.offsetHeight + 10 : 0;
        introGap = gap;
        const heroTop = Math.max(top + 6 + bubbleH, (H + bubbleH - faceH - gap - intro.offsetHeight) / 2);
        const pinTop = Math.max(top + 16, (H - faceH) / 2);
        heroOffset = Math.min(0, heroTop - pinTop);
        aboutFlow.style.setProperty("--hero-top", `${heroTop - top}px`);
        aboutFlow.style.setProperty("--pin-top", `${pinTop}px`);

        // Scroll button at the bottom of the first screen, or under the intro if the window is short.
        const introEnd = intro.offsetTop + intro.offsetHeight;
        const btnTop = Math.max(introEnd + 14, H - top - 58);
        aboutFlow.style.setProperty("--btn-top", `${btnTop}px`);
        // Always leave room for the photo to rest between the intro and "My experience".
        const expGap = Math.max(btnTop + scrollBtn.offsetHeight - introEnd + 160, faceH + 90);
        aboutFlow.style.setProperty("--exp-gap", `${expGap}px`);

        const gapMiddle = aboutFlow.offsetTop + (introEnd + exp.offsetTop + expLabel.offsetTop) / 2;
        firstStop = Math.max(0, Math.round(gapMiddle - (pinTop + faceH / 2)));
      }
      if (lenis) lenis.resize();
      queue();
    };

    let queued = false;
    let last = 0; // time of the previous frame while something is still moving, else 0
    const update = (now) => {
      queued = false;
      if (!wide.matches) {
        face.style.removeProperty("translate");
        stack.style.removeProperty("--split");
        words.forEach((el) => el.style.removeProperty("translate"));
        introLines = [];
        labels.forEach((el) => el.style.removeProperty("filter"));
        lines.forEach((l) => {
          l.x = 0;
          l.el.style.removeProperty("--push");
        });
        return;
      }

      const p = clamp01(scroller.scrollTop / Math.max(320, firstStop));
      face.style.translate = `0 ${(heroOffset * (1 - smoothstep(p))).toFixed(1)}px`;

      const f = face.getBoundingClientRect();
      const cy = f.top + f.height / 2;

      // Each line slides out along an oval around the photo, measured from the line's nearest edge.
      const rx = f.width / 2 + 14;
      const ry = f.height / 2 + 40;
      // Real elapsed time, so everything settles just as fast when the browser draws few frames.
      const ease = prefersReduced ? 1 : 1 - Math.exp(-(last ? Math.max(1, now - last) : 16) / 65);
      let moving = false;
      const rects = lines.map((l) => l.el.getBoundingClientRect());
      lines.forEach((l, i) => {
        const dy = Math.max(0, rects[i].top - cy, cy - rects[i].bottom);
        const target = dy < ry ? l.side * rx * Math.sqrt(1 - (dy / ry) ** 2) : 0;
        l.x += (target - l.x) * ease;
        if (Math.abs(target - l.x) > 0.3) moving = true;
        else l.x = target;
        l.el.style.setProperty("--push", `${l.x.toFixed(1)}px`);
      });

      // The intro opens the same way: both halves of a line slide out until the photo fits between them.
      const introTop = intro.getBoundingClientRect().top;
      const half = f.width / 2 + 38;
      // Lines start opening just inside the gap above the intro, so it is always closed at the top.
      const reachY = f.height / 2 + Math.min(30, introGap - 4);
      introLines.forEach((l) => {
        const dy = Math.max(0, introTop + l.top - cy, cy - introTop - l.bottom);
        const target = dy < reachY ? Math.sqrt(1 - (dy / reachY) ** 2) : 0;
        l.open += (target - l.open) * ease;
        if (Math.abs(target - l.open) > 0.003) moving = true;
        else l.open = target;
        const out = `${(-l.open * (half + l.leftEdge)).toFixed(1)}px`;
        const back = `${(l.open * (half - l.rightEdge)).toFixed(1)}px`;
        l.left.forEach((w) => (w.el.style.translate = out));
        l.right.forEach((w) => (w.el.style.translate = back));
      });

      // The skills bar is fully open by the time it touches the photo, and closed again once it rests above it.
      const b = stack.getBoundingClientRect();
      const touch = (f.height + b.height) / 2 + 8;
      const dist = Math.abs(b.top + b.height / 2 - cy);
      const open = smoothstep(clamp01((touch + 64 - dist) / 64));
      stack.style.setProperty("--split", `${(open * (f.width + 28)).toFixed(1)}px`);

      // The short centred headings fade out while they pass behind the photo.
      for (const el of labels) {
        const r = el.getBoundingClientRect();
        const overlap = Math.min(r.bottom, f.bottom) - Math.max(r.top, f.top);
        const v = clamp01((10 - overlap) / 40);
        el.style.filter = v >= 1 ? "" : `opacity(${v.toFixed(2)})`;
      }

      last = moving ? now : 0;
      if (moving) queue();
    };
    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };

    scroller.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", layout);
    if (document.fonts) document.fonts.ready.then(layout);
    layout();

    // The Scroll button is only useful at the top, so it fades away once you scroll down.
    const syncScrollBtn = () => scrollBtn.classList.toggle("is-gone", scroller.scrollTop > 24);
    scroller.addEventListener("scroll", syncScrollBtn, { passive: true });
    syncScrollBtn();

    scrollBtn.addEventListener("click", () => {
      if (!wide.matches) exp.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
      else if (lenis) lenis.scrollTo(firstStop, { duration: 0.9, easing: easeInOut });
      else scroller.scrollTo({ top: firstStop, behavior: "auto" });
    });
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

    /* Mic: ask by voice in the chat. The question shows as your bubble, and the answer
       appears as text and is read aloud in an AI copy of Prijal's voice. */
    const mic = composer.querySelector(".composer__mic");
    const canTalk =
      Boolean(endpoint && mic && composer.dataset.voice === "on") &&
      Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    if (canTalk) {
      const talkUrl = endpoint.replace(/\/chat$/, "/talk");
      const placeholder = textarea.placeholder;
      const MAX_SECONDS = 15;
      let recorder = null;
      let stream = null;
      let meter = null;
      let stopTimer = null;
      let speaking = false;
      mic.disabled = false;

      const setMic = (mode) => {
        mic.classList.toggle("is-recording", mode === "recording");
        mic.classList.toggle("is-speaking", mode === "speaking");
        speaking = mode === "speaking";
        mic.setAttribute(
          "aria-label",
          mode === "recording" ? "Stop and send your question" : mode === "speaking" ? "Stop the voice" : "Ask by voice: Prijal’s AI voice answers"
        );
        textarea.placeholder = mode === "recording" ? "Listening… tap ■ to send" : placeholder;
        textarea.disabled = mode === "recording";
      };

      const release = () => {
        clearTimeout(stopTimer);
        if (meter) {
          cancelAnimationFrame(meter.raf);
          meter.ctx.close().catch(() => {});
          meter = null;
        }
        if (stream) stream.getTracks().forEach((t) => t.stop());
        stream = null;
        mic.style.removeProperty("--level");
      };

      const toBase64 = (blob) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
          reader.onerror = () => reject(new Error("failed"));
          reader.readAsDataURL(blob);
        });

      const botReply = (html) => {
        const group = document.createElement("div");
        group.className = "msg-group";
        group.innerHTML = `<p class="msg has-tail pop-in">${html}</p>`;
        threadBody.appendChild(group);
        scrollDown();
      };

      const startRecording = async () => {
        speaker.unlock(); // this tap lets the spoken answer play later
        if (botCheck) botCheck.refill();
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        } catch {
          botReply("To ask by voice, please allow the microphone. You can also type your question.");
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
          setMic("idle");
          const blob = new Blob(chunks, { type: recorder.mimeType || type || "audio/webm" });
          recorder = null;
          if (blob.size < 1500) return; // tapped by mistake
          askByVoice(blob);
        };
        recorder.start();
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
            mic.style.setProperty("--level", Math.min(1, peak / 64).toFixed(2));
            if (meter) meter.raf = requestAnimationFrame(tick);
          };
          tick();
        } catch {
          // no level meter; recording still works
        }
        stopTimer = setTimeout(() => recorder && recorder.state === "recording" && recorder.stop(), MAX_SECONDS * 1000);
        setMic("recording");
      };

      const askByVoice = async (blob) => {
        busy = true;
        composer.classList.add("is-busy");
        mic.disabled = true;
        // Your bubble shows "…" until we know what you said.
        const meGroup = document.createElement("div");
        meGroup.className = "msg-group msg-group--me";
        const meBubble = document.createElement("p");
        meBubble.className = "msg has-tail pop-in";
        meBubble.textContent = "🎤 …";
        meGroup.appendChild(meBubble);
        threadBody.appendChild(meGroup);
        const typingGroup = addTyping();
        let bubble = null;
        try {
          const payload = { audio: await toBase64(blob), messages: history.slice(-7) };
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
            const [heard, rest] = raw.split("\u001d");
            if (rest === undefined) continue;
            meBubble.textContent = heard;
            const shown = rest.split("\u001e")[0].trim();
            if (!shown) continue;
            if (!bubble) {
              typingGroup.innerHTML = "";
              bubble = document.createElement("p");
              bubble.className = "msg has-tail pop-in";
              typingGroup.appendChild(bubble);
            }
            bubble.innerHTML = formatReply(shown);
            scrollDown();
          }
          const [heard, rest = ""] = raw.split("\u001d");
          const [replyText, signature = ""] = rest.split("\u001e");
          const reply = replyText.trim();
          const [ts, sig] = signature.split(".");
          if (!reply || !ts || !sig) throw new Error("failed");
          history.push({ role: "user", content: heard.trim() }, { role: "assistant", content: reply });
          busy = false;
          composer.classList.remove("is-busy");
          mic.disabled = false;
          try {
            const done = await speaker.say({ reply, ts: Number(ts), sig }, () => setMic("speaking"));
            if (done || speaking) setMic("idle");
          } catch {
            setMic("idle");
            const note = document.createElement("span");
            note.className = "msg-status";
            note.textContent = "Voice unavailable right now";
            typingGroup.appendChild(note);
          }
        } catch (err) {
          const messages = {
            "no-speech": "Sorry, I didn’t catch that. Tap the mic and try again, or type your question.",
            busy: "You’re sending messages a little fast. Give it a minute and try again.",
            verify: "I couldn’t confirm you’re not a bot, so please try again.",
            unavailable:
              'I’ve answered all I can for today. Email Prijal at <a href="mailto:khadkaprijal@gmail.com">khadkaprijal@gmail.com</a>!',
            failed: "Sorry, something went wrong. Please try again, or type your question.",
          };
          if (meBubble.textContent === "🎤 …") meGroup.remove();
          typingGroup.remove();
          botReply(messages[err.message] || messages.failed);
        } finally {
          busy = false;
          composer.classList.remove("is-busy");
          mic.disabled = false;
          scrollDown();
        }
      };

      mic.addEventListener("click", () => {
        if (recorder && recorder.state === "recording") recorder.stop();
        else if (speaking) {
          speaker.stop();
          setMic("idle");
        } else if (!busy) startRecording();
      });
      // Typing a new question stops the voice.
      composer.addEventListener("submit", () => {
        if (speaking) {
          speaker.stop();
          setMic("idle");
        }
      });
    }
  }
})();
