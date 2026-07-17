import { lighten } from "./colors.js";

const workbenchColors = (palette, form) => {
  const { bg, frame, text, accent } = palette;
  const colors = {
    "editor.background": bg,
    "panel.background": bg,
    "terminal.background": bg,
    "sideBar.background": frame,
    "activityBar.background": frame,
    "statusBar.background": frame,
    "titleBar.activeBackground": frame,
    "editorGroupHeader.tabsBackground": frame,
    "tab.inactiveBackground": frame,
    "tab.activeBackground": bg,
    "editor.foreground": text,
    "terminal.foreground": text,
    "editorCursor.foreground": accent,
    "editor.selectionBackground": `${accent}26`,
    "editor.lineHighlightBackground": lighten(bg, 0.02),
  };

  if (form.flatTabs) {
    Object.assign(colors, {
      "tab.border": frame,
      "editorGroupHeader.tabsBorder": frame,
      "editorGroupHeader.border": frame,
      "tab.activeBorder": bg,
      "tab.activeBorderTop": accent,
    });
  }

  if (form.ansi) {
    Object.assign(colors, {
      "terminal.ansiBlack": bg,
      "terminal.ansiRed": "#FF7070",
      "terminal.ansiGreen": palette.st,
      "terminal.ansiYellow": palette.fn,
      "terminal.ansiBlue": palette.kw,
      "terminal.ansiMagenta": palette.ty,
      "terminal.ansiCyan": lighten(palette.kw, 0.08),
      "terminal.ansiWhite": text,
      "terminal.ansiBrightBlack": "#7E7E7E",
      "terminal.ansiBrightRed": "#FF8A8A",
      "terminal.ansiBrightGreen": lighten(palette.st, 0.08),
      "terminal.ansiBrightYellow": lighten(palette.fn, 0.08),
      "terminal.ansiBrightBlue": lighten(palette.kw, 0.1),
      "terminal.ansiBrightMagenta": lighten(palette.ty, 0.1),
      "terminal.ansiBrightCyan": lighten(palette.kw, 0.16),
      "terminal.ansiBrightWhite": lighten(text, 0.1),
    });
  }

  return colors;
};

const tokenRules = (palette) => [
  { scope: ["keyword", "storage.type", "storage.modifier"], settings: { foreground: palette.kw } },
  { scope: ["entity.name.function", "support.function", "constant", "constant.numeric"], settings: { foreground: palette.fn } },
  { scope: ["string", "string.quoted", "string.template"], settings: { foreground: palette.st } },
  { scope: ["entity.name.type", "entity.name.class", "support.type", "support.class", "entity.name.tag"], settings: { foreground: palette.ty } },
  { scope: ["variable", "variable.other", "punctuation"], settings: { foreground: palette.vr } },
  { scope: ["entity.other.attribute-name", "support.type.property-name.css"], settings: { foreground: palette.at } },
  { scope: ["comment"], settings: { foreground: palette.cm } },
];

export const buildSettings = (palette, form) => ({
  "workbench.colorTheme": "Vesper",
  "workbench.colorCustomizations": { "[Vesper]": workbenchColors(palette, form) },
  "editor.tokenColorCustomizations": { "[Vesper]": { textMateRules: tokenRules(palette) } },
  "editor.fontFamily": form.font,
  "terminal.integrated.fontFamily": form.font,
  "debug.console.fontFamily": form.font,
  "editor.fontSize": form.fsize,
  "editor.lineHeight": form.lheight,
  "editor.fontLigatures": form.liga,
  "editor.minimap.enabled": form.minimap,
  "breadcrumbs.enabled": form.crumbs,
  "editor.wordWrap": form.wrap ? "on" : "off",
  "editor.lightbulb.enabled": form.bulb ? "onCode" : "off",
  "editor.bracketPairColorization.enabled": form.brackets,
  "editor.formatOnSave": form.fmtsave,
  "editor.cursorStyle": form.cursor,
  "editor.tabSize": form.tabsize,
  "window.commandCenter": form.cmdcenter,
  "workbench.startupEditor": form.welcome ? "welcomePage" : "none",
  "window.zoomLevel": form.zoom,
  "terminal.integrated.cursorStyle": form.tcursor ? "block" : "line",
  "terminal.integrated.cursorBlinking": !form.tblink,
});
