import { saturate } from "./colors.js";
import { PRESETS, DEFAULT_PRESET, SYNTAX_KEYS } from "./presets.js";
import { SAMPLES } from "./samples.js";
import { buildSettings } from "./settings.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const state = {
  colors: { ...PRESETS[DEFAULT_PRESET] },
  sat: 0,
  file: "app.jsx",
};

const effective = (key) =>
  SYNTAX_KEYS.includes(key) ? saturate(state.colors[key], state.sat / 100) : state.colors[key];

const palette = () =>
  Object.fromEntries(Object.keys(state.colors).map((key) => [key, effective(key)]));

const readForm = () => ({
  font: $("#font").value,
  fsize: parseFloat($("#fsize").value),
  lheight: Math.round(parseFloat($("#lheight").value) * 10) / 10,
  liga: $("#liga").checked,
  minimap: $("#minimap").checked,
  crumbs: $("#crumbs").checked,
  wrap: $("#wrap").checked,
  bulb: $("#bulb").checked,
  brackets: $("#brackets").checked,
  fmtsave: $("#fmtsave").checked,
  cursor: $("#cursor").value,
  tabsize: parseInt($("#tabsize").value, 10),
  cmdcenter: $("#cmdcenter").checked,
  welcome: $("#welcome").checked,
  flatTabs: $("#flatTabs").checked,
  zoom: parseFloat($("#zoom").value),
  ansi: $("#ansi").checked,
  tcursor: $("#tcursor").checked,
  tblink: $("#tblink").checked,
});

const renderCode = () => {
  const sample = SAMPLES[state.file];
  $("#src").innerHTML = sample.lines.map((line) => line || " ").join("\n");
  $("#gutter").textContent = sample.lines.map((_, i) => i + 1).join("\n");
  $("#bcFile").textContent = state.file;
  $("#stLang").textContent = sample.lang;
};

const renderMinimap = () => {
  const roles = ["cm", "kw", "vr", "fn", "st", "ty"];
  $("#mini").innerHTML = SAMPLES[state.file].lines
    .map((line, i) => {
      const width = Math.min(100, (line || "").replace(/<[^>]+>/g, "").length * 1.6);
      return `<div class="ln" style="width:${width}%;background:${effective(roles[i % roles.length])}"></div>`;
    })
    .join("");
};

const renderTerminal = () => {
  const p = palette();
  const dim = state.colors.cm;
  $("#termOut").innerHTML = [
    `<span style="color:${p.fn}">~/project</span> <span style="color:${dim}">·</span> <span style="color:${p.ty}">main</span>`,
    `<span style="color:${dim}">$</span> npm run build`,
    "",
    `<span style="color:${p.kw}">vite v6.0</span> building for production...`,
    `<span style="color:${p.st}">✓ 214 modules transformed</span>`,
    `<span style="color:${p.st}">✓ built in 1.9s</span>`,
    "",
    `<span style="color:${dim}">$</span> git status`,
    `On branch <span style="color:${p.ty}">main</span>`,
    `<span style="color:${p.st}">nothing to commit, working tree clean</span>`,
    "",
    `<span style="color:${dim}">$</span> <span style="border-left:7px solid ${state.colors.accent}">&nbsp;</span>`,
  ].join("\n");
};

const settingsJson = () => JSON.stringify(buildSettings(palette(), readForm()), null, 2);

const renderJson = () => {
  $("#jsonOut").innerHTML = settingsJson()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"([^"]+)":/g, '<span class="jk">"$1"</span>:')
    .replace(/: "([^"]*)"/g, ': <span class="js">"$1"</span>')
    .replace(/: (-?\d+\.?\d*)/g, ': <span class="jn">$1</span>')
    .replace(/: (true|false)/g, ': <span class="jb">$1</span>');
};

const renderAll = () => {
  const root = document.documentElement.style;
  for (const key of Object.keys(state.colors)) root.setProperty(`--${key}`, effective(key));
  root.setProperty("--fsize", `${$("#fsize").value}px`);
  root.setProperty("--lheight", $("#lheight").value);
  root.setProperty("--font", `"${$("#font").value}", ui-monospace, monospace`);
  root.setProperty("--liga", $("#liga").checked ? "normal" : "none");

  $("#mini").hidden = !$("#minimap").checked;
  $("#bc").hidden = !$("#crumbs").checked;
  $("#src").style.whiteSpace = $("#wrap").checked ? "pre-wrap" : "pre";
  $("#stFont").textContent = `${$("#font").value} ${$("#fsize").value}`;
  $("#satVal").textContent = $("#sat").value;
  $("#lhVal").textContent = $("#lheight").value;
  $("#zoomVal").textContent = $("#zoom").value;
  $("#swatches").innerHTML = ["kw", "fn", "st", "ty", "vr"]
    .map((key) => `<span class="sw" style="background:${effective(key)}"></span>`)
    .join("");

  renderCode();
  renderMinimap();
  renderTerminal();
  renderJson();
};

const loadPreset = (name) => {
  state.colors = { ...PRESETS[name] };
  state.sat = 0;
  $("#sat").value = 0;
  $$('input[type="color"]').forEach((input) => (input.value = state.colors[input.dataset.key]));
  $$(".preset").forEach((button) => button.classList.toggle("on", button.dataset.name === name));
  renderAll();
};

const renderPresets = () => {
  $("#presets").innerHTML = Object.entries(PRESETS)
    .map(([name, c]) => {
      const dots = ["kw", "fn", "st", "ty"]
        .map((key) => `<span class="d" style="background:${c[key]}"></span>`)
        .join("");
      return `<button class="preset${name === DEFAULT_PRESET ? " on" : ""}" data-name="${name}">
        <span class="dots">${dots}<span class="d" style="background:${c.bg};border:1px solid #3a3a3a"></span></span>${name}
      </button>`;
    })
    .join("");
  $$(".preset").forEach((button) =>
    button.addEventListener("click", () => loadPreset(button.dataset.name)),
  );
};

const showToast = () => {
  const toast = $("#toast");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
};

const bindEvents = () => {
  $$('input[type="color"]').forEach((input) =>
    input.addEventListener("input", () => {
      state.colors[input.dataset.key] = input.value.toUpperCase();
      $$(".preset").forEach((button) => button.classList.remove("on"));
      renderAll();
    }),
  );

  $("#sat").addEventListener("input", () => {
    state.sat = parseInt($("#sat").value, 10);
    renderAll();
  });

  $$("select, input[type=number], input[type=range], input[type=checkbox]").forEach((el) =>
    el.addEventListener("input", renderAll),
  );

  $$(".tab").forEach((tab) =>
    tab.addEventListener("click", () => {
      $$(".tab").forEach((t) => t.classList.toggle("on", t === tab));
      $$(".pane").forEach((pane) => pane.classList.toggle("on", pane.id === tab.dataset.pane));
      if (tab.dataset.file) {
        state.file = tab.dataset.file;
        renderCode();
        renderMinimap();
      }
    }),
  );

  $("#btnCopy").addEventListener("click", async () => {
    await navigator.clipboard.writeText(settingsJson());
    showToast();
  });

  $("#btnDl").addEventListener("click", () => {
    const blob = new Blob([settingsJson()], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "settings.json";
    link.click();
    URL.revokeObjectURL(link.href);
  });

  $("#btnPanel").addEventListener("click", () => {
    document.body.classList.toggle("nosidebar");
    $("#btnPanel").classList.toggle("on");
  });

  $("#btnReset").addEventListener("click", () => loadPreset(DEFAULT_PRESET));
};

renderPresets();
bindEvents();
renderAll();
