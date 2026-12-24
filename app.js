(() => {
  // src/lib/canvas.ts
  function fitCanvas(canvas) {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const context = canvas.getContext("2d");
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { context, width: width / ratio, height: height / ratio };
  }

  // src/i18n/locales.ts
  var locales = {
    en: { label: "English", hreflang: "en" },
    "zh-hans": { label: "\u7B80\u4F53\u4E2D\u6587", hreflang: "zh-Hans" },
    hi: { label: "\u0939\u093F\u0928\u094D\u0926\u0940", hreflang: "hi" },
    es: { label: "Espa\xF1ol", hreflang: "es" },
    ar: {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0641\u0635\u062D\u0649",
      hreflang: "ar",
      rtl: true,
    },
    fr: { label: "Fran\xE7ais", hreflang: "fr" },
    bn: { label: "\u09AC\u09BE\u0982\u09B2\u09BE", hreflang: "bn" },
    pt: { label: "Portugu\xEAs", hreflang: "pt" },
    id: { label: "Bahasa Indonesia", hreflang: "id" },
    ur: { label: "\u0627\u0631\u062F\u0648", hreflang: "ur", rtl: true },
    ru: { label: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", hreflang: "ru" },
    de: { label: "Deutsch", hreflang: "de" },
    ja: { label: "\u65E5\u672C\u8A9E", hreflang: "ja" },
    pcm: { label: "Naij\xE1", hreflang: null },
    "ar-eg": {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629",
      hreflang: "ar-EG",
      rtl: true,
    },
  };
  var localeIds = Object.keys(locales);

  // src/i18n/client.ts
  var rules = /* @__PURE__ */ new Map();
  var ruleFor = (locale) => {
    let rule = rules.get(locale);
    if (!rule) rules.set(locale, (rule = new Intl.PluralRules(locale)));
    return rule;
  };
  function fill(message, values = {}) {
    return message.replace(/\{(\w+)\}/g, (hole, name) =>
      name in values ? String(values[name]) : hole,
    );
  }
  function plural(
    message,
    count,
    values = {},
    locale = document.documentElement.lang,
  ) {
    const category = ruleFor(locale).select(count);
    const text =
      message[category] ??
      message.other ??
      Object.values(message).find((form) => typeof form === "string") ??
      "";
    return fill(text, { n: count, ...values });
  }
  function readText(root) {
    return JSON.parse(root.getAttribute("data-ui") ?? "{}");
  }

  // src/lib/dom.ts
  function scoped(selector) {
    const root = document.querySelector(selector);
    if (!root) return void 0;
    return {
      root,
      el: (inner) => {
        const node = root.querySelector(inner);
        if (!node) throw new Error(`Missing ${inner} inside ${selector}`);
        return node;
      },
    };
  }

  // src/lib/fullscreen.ts
  function fullscreenControl(target, button, { labels, onChange, onFail }) {
    if (!target.requestFullscreen) {
      button.hidden = true;
      return;
    }
    button.addEventListener("click", () => {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
        return;
      }
      void target.requestFullscreen().catch(() => onFail?.());
    });
    const sync = () => {
      const on = document.fullscreenElement === target;
      button.textContent = on ? labels.exit : labels.enter;
      onChange?.(on);
    };
    document.addEventListener("fullscreenchange", sync);
    window.addEventListener(
      "pagehide",
      () => document.removeEventListener("fullscreenchange", sync),
      { once: true },
    );
  }

  // src/tools/touch-screen-test/grid.ts
  var COLUMNS = 5;
  var ROWS = 3;

  // src/tools/touch-screen-test/tools/touch-screen-test/Tool.astro
  var scope = scoped("[data-touch]");
  if (scope) {
    const text = readText(scope.root);
    const { el } = scope;
    const board = el("[data-board]");
    const canvas = el("[data-canvas]");
    const hint = el("[data-hint]");
    const clear = el("[data-clear]");
    const fullscreen = el("[data-fullscreen]");
    const status = el("[data-status]");
    const cells = {};
    for (const cell of scope.root.querySelectorAll("[data-k]"))
      cells[cell.dataset.k] = cell;
    const palette = [
      "#66e4c0",
      "#8ab4ff",
      "#ffcf7a",
      "#ff8fab",
      "#c9a6ff",
      "#a8e063",
    ];
    const trails = /* @__PURE__ */ new Map();
    const active = /* @__PURE__ */ new Map();
    const grid = el("[data-grid]");
    const percent = el("[data-percent]");
    const missed = el("[data-missed]");
    const map = el("[data-map]");
    const grids = Array.from(grid.options, ({ value }) => ({
      columns: COLUMNS * Number(value),
      rows: ROWS * Number(value),
      hits: /* @__PURE__ */ new Set(),
    }));
    let current = grids[grid.selectedIndex];
    const report = () => {
      const { columns, rows, hits } = current;
      const total = columns * rows;
      cells.zones.textContent = `${hits.size} / ${total}`;
      percent.textContent = `${Math.round((100 * hits.size) / total)}%`;
      missed.textContent = String(total - hits.size);
      map.style.setProperty("--columns", String(columns));
      map.replaceChildren(
        ...Array.from({ length: total }, (_, index) => {
          const box = document.createElement("span");
          if (hits.has(index)) box.className = "hit";
          return box;
        }),
      );
    };
    let most = 0;
    let frame = 0;
    let painted = { x: 0, y: 0 };
    const paint = () => {
      frame = 0;
      const { context, width, height } = fitCanvas(canvas);
      if (!context) return;
      if (painted.x && (painted.x !== width || painted.y !== height)) {
        const scaleX = width / painted.x;
        const scaleY = height / painted.y;
        trails.forEach((trail) =>
          trail.points.forEach((point) => {
            point.x *= scaleX;
            point.y *= scaleY;
          }),
        );
      }
      painted = { x: width, y: height };
      const { columns, rows, hits } = current;
      const cellWidth = width / columns;
      const cellHeight = height / rows;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#66e4c026";
      hits.forEach((zone) => {
        context.fillRect(
          (zone % columns) * cellWidth,
          Math.floor(zone / columns) * cellHeight,
          cellWidth,
          cellHeight,
        );
      });
      context.strokeStyle = "#344149";
      context.lineWidth = 1;
      context.beginPath();
      for (let column = 1; column < columns; column++) {
        context.moveTo(column * cellWidth, 0);
        context.lineTo(column * cellWidth, height);
      }
      for (let row = 1; row < rows; row++) {
        context.moveTo(0, row * cellHeight);
        context.lineTo(width, row * cellHeight);
      }
      context.stroke();
      context.lineCap = "round";
      context.lineJoin = "round";
      context.lineWidth = 4;
      trails.forEach(({ color, points }) => {
        context.strokeStyle = color;
        context.fillStyle = color;
        context.beginPath();
        points.forEach((point, index) => {
          if (index === 0) context.moveTo(point.x, point.y);
          else context.lineTo(point.x, point.y);
        });
        context.stroke();
        const only = points[0];
        if (points.length === 1 && only) {
          context.beginPath();
          context.arc(only.x, only.y, 2, 0, Math.PI * 2);
          context.fill();
        }
      });
      Array.from(active.values()).forEach((point, index) => {
        context.beginPath();
        context.arc(point.x, point.y, 13, 0, Math.PI * 2);
        context.fillStyle = palette[index % palette.length];
        context.fill();
        context.fillStyle = "#0d241f";
        context.font = "700 13px system-ui, sans-serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(String(index + 1), point.x, point.y + 0.5);
      });
    };
    const requestPaint = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const local = (event) => {
      const box = board.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const counts = () => {
      cells.now.textContent = String(active.size);
      most = Math.max(most, active.size);
      cells.max.textContent = String(most);
    };
    const reach = ({ x, y }) => {
      const u = x / canvas.clientWidth;
      const v = y / canvas.clientHeight;
      if (!(u >= 0 && u < 1 && v >= 0 && v < 1)) return;
      const before = current.hits.size;
      for (const { columns, rows, hits } of grids) {
        hits.add(Math.floor(v * rows) * columns + Math.floor(u * columns));
      }
      if (before !== current.hits.size) report();
    };
    grid.addEventListener("change", () => {
      current = grids[grid.selectedIndex];
      status.textContent = fill(text.intro, {
        count: current.columns * current.rows,
      });
      report();
      requestPaint();
    });
    report();
    const down = (id, point, type) => {
      trails.set(id, {
        color: palette[trails.size % palette.length],
        points: [point],
      });
      active.set(id, point);
      reach(point);
      hint.hidden = true;
      status.textContent =
        type === "touch"
          ? text.drawingFinger
          : type === "pen"
            ? text.drawingStylus
            : text.drawingMouse;
      counts();
      requestPaint();
    };
    const move = (id, point) => {
      const trail = trails.get(id);
      if (!trail) return;
      const last = trail.points[trail.points.length - 1];
      reach(point);
      if (last && Math.hypot(point.x - last.x, point.y - last.y) < 1.5) return;
      trail.points.push(point);
      active.set(id, point);
      requestPaint();
    };
    const up = (id) => {
      active.delete(id);
      counts();
      requestPaint();
    };
    if ("PointerEvent" in window) {
      board.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.preventDefault();
        try {
          board.setPointerCapture(event.pointerId);
        } catch {}
        down(event.pointerId, local(event), event.pointerType);
      });
      board.addEventListener("pointermove", (event) => {
        if (active.has(event.pointerId)) move(event.pointerId, local(event));
      });
      const end = (event) => up(event.pointerId);
      board.addEventListener("pointerup", end);
      board.addEventListener("pointercancel", end);
      board.addEventListener("lostpointercapture", end);
    } else {
      const each = (list, visit) => {
        Array.from(list).forEach((touch) =>
          visit(touch.identifier, local(touch)),
        );
      };
      board.addEventListener(
        "touchstart",
        (event) => {
          event.preventDefault();
          each(event.changedTouches, (id, point) => down(id, point, "touch"));
        },
        { passive: false },
      );
      board.addEventListener(
        "touchmove",
        (event) => {
          event.preventDefault();
          each(event.changedTouches, move);
        },
        { passive: false },
      );
      const end = (event) => each(event.changedTouches, (id) => up(id));
      board.addEventListener("touchend", end);
      board.addEventListener("touchcancel", end);
    }
    board.addEventListener("contextmenu", (event) => event.preventDefault());
    clear.addEventListener("click", () => {
      trails.clear();
      active.clear();
      grids.forEach(({ hits }) => hits.clear());
      hint.hidden = false;
      report();
      most = 0;
      cells.now.textContent = "0";
      cells.max.textContent = "0";
      status.textContent = text.cleared;
      requestPaint();
    });
    fullscreenControl(scope.root, fullscreen, {
      labels: { enter: text.fullscreen, exit: text.exitFullscreen },
      onChange: () => requestPaint(),
      onFail: () => {
        status.textContent = text.fullscreenUnavailable;
      },
    });
    fullscreen.disabled = false;
    const reported = navigator.maxTouchPoints;
    cells.supported.textContent =
      reported > 0 ? plural(text.pointsReported, reported) : text.none;
    const observer = new ResizeObserver(() => requestPaint());
    observer.observe(board);
    window.addEventListener("pagehide", () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    });
    paint();
  }
})();
