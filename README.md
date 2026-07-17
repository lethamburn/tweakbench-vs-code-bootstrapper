# Tweakbench

Visual VS Code configurator. You tweak colors, typography, and behavior on a live-updating replica of the editor, and walk away with a `settings.json` ready to paste into your real configuration.

The idea comes from a concrete problem: properly configuring VS Code means picking colors by reading hex codes, trying out fonts by editing settings by hand, and finding out too late that half the options don't do what you expected. Here, everything is visible before it's applied.

## Running

There are no dependencies and no build step. It just needs to be served over HTTP because it uses ES modules (double-clicking `index.html` doesn't work in Chrome due to CORS restrictions on `file://`).

Any of these options will do:

```sh
npx serve .
python3 -m http.server 8000
```

Or from VS Code, right-click `index.html` → *Open with Live Server*.

## Usage

The interface replicates the VS Code layout: activity bar, side panel with controls, tabbed editor, and status bar.

1. Start from a preset (*Presets* section) or go straight to the controls. Cosecha is the default theme; the rest are well-known palettes (Catppuccin, Rosé Pine, Tokyo Night, Nord...) that serve as starting points.
2. Adjust syntax colors by role: keywords, functions, strings, types, variables, attributes, and comments. The global saturation slider shifts the whole palette at once while keeping the harmony between roles.
3. Switch between the `app.jsx`, `index.html`, `styles.css`, and `main.js` tabs to see the palette applied to each language. A palette that works in JS can fall apart in CSS, where colors are distributed differently.
4. The `terminal` tab shows the ANSI palette automatically derived from your syntax colors.
5. The `settings.json` tab shows the final output being generated in real time. *Copy* puts it on the clipboard; *Download* saves it as a file.

To apply it in VS Code: `Cmd+Shift+P` → *Open User Settings (JSON)* and paste the content. The colors are scoped to the Vesper theme (`[Vesper]`), so it's best to have that extension installed as a base; if you use a different theme, change the scope name in the generated JSON.

The gear icon in the activity bar collapses the controls panel to view the preview full screen. The ↺ button restores the default preset.

## Structure

```
tweakbench/
├── index.html        Interface markup
├── styles.css        Styles (the configurator itself uses the variables it edits)
└── js/
    ├── app.js        State, rendering, and events. Entry point
    ├── colors.js     Hex/HSL conversion and transformations (lighten, saturate)
    ├── presets.js    Predefined palettes and syntax keys
    ├── samples.js    Code samples per language
    └── settings.js   Builds the settings.json from palette + form
```

Data flows in a single direction: the controls mutate a state object (`colors`, `sat`, `file`), and `renderAll()` projects that state onto three targets at once: the CSS custom properties (which repaint the preview), the simulated minimap and terminal, and the output JSON. There's no framework and no dependencies; the preview DOM is recolored via CSS variables, so the cost of each change is minimal.

`settings.js` is a pure function: it takes the effective palette and the form values, and returns the settings object. Everything it emits is official VS Code configuration API (`workbench.colorCustomizations`, `editor.tokenColorCustomizations`, editor and terminal settings) — no patches, no injected CSS.

## Extending

- **Add a preset**: one more entry in `PRESETS` (`js/presets.js`) with the eleven color keys. It shows up in the interface automatically.
- **Add a language sample**: an entry in `SAMPLES` (`js/samples.js`) with `lang` and `lines` (HTML with spans using the classes `kw`, `fn`, `st`, `ty`, `vr`, `at`, `cm`) and its corresponding tab in `index.html` with `data-file`.
- **Add a control**: the input in `index.html`, its reading in `readForm()` (`js/app.js`), and the key it generates in `buildSettings()` (`js/settings.js`).

## Known limitations

- The fonts in the selector only render if they're installed on the system; otherwise, the browser falls back to the default monospace font.
- The syntax preview uses its own simplified highlighting, not the real TextMate grammars, so exotic tokenization cases may differ slightly from the result in VS Code.
- The gutter doesn't renumber lines when word wrap splits a long line — the same way the logical line number doesn't in VS Code either.
