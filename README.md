# Tweakbench

Configurador visual de VS Code. Ajustas colores, tipografía y comportamiento sobre una réplica del editor que se actualiza en vivo, y te llevas un `settings.json` listo para pegar en tu configuración real.

La idea surge de un problema concreto: configurar bien VS Code implica elegir colores leyendo códigos hexadecimales, probar fuentes editando settings a mano y descubrir tarde que la mitad de las opciones no hacen lo que esperabas. Aquí todo se ve antes de aplicarse.

## Ejecutar

No hay dependencias ni build. Solo necesita servirse por HTTP porque usa módulos ES (abrir el `index.html` con doble clic no funciona en Chrome por las restricciones de CORS sobre `file://`).

Cualquiera de estas opciones vale:

```sh
npx serve .
python3 -m http.server 8000
```

O desde VS Code, botón derecho sobre `index.html` → *Open with Live Server*.

## Uso

La interfaz replica el layout de VS Code: activity bar, panel lateral de controles, editor con pestañas y status bar.

1. Parte de un preset (sección *Presets*) o directamente de los controles. Cosecha es el tema por defecto; el resto son paletas conocidas (Catppuccin, Rosé Pine, Tokyo Night, Nord...) que sirven como punto de partida.
2. Ajusta los colores de sintaxis por rol: keywords, funciones, strings, tipos, variables, atributos y comentarios. El slider de saturación global mueve toda la paleta a la vez manteniendo la armonía entre roles.
3. Cambia entre las pestañas `app.jsx`, `index.html`, `styles.css` y `main.js` para ver la paleta aplicada a cada lenguaje. Una paleta que funciona en JS puede caerse en CSS, donde los colores se reparten de otra forma.
4. La pestaña `terminal` muestra la paleta ANSI que se deriva automáticamente de tus colores de sintaxis.
5. En `settings.json` está el resultado final generándose en tiempo real. *Copy* lo lleva al portapapeles; *Download* lo descarga.

Para aplicarlo en VS Code: `Cmd+Shift+P` → *Open User Settings (JSON)* y pega el contenido. Los colores van scoped al tema Vesper (`[Vesper]`), así que conviene tener instalada esa extensión como base; si usas otro tema, cambia el nombre del scope en el JSON generado.

El engranaje de la activity bar pliega el panel de controles para ver el preview a pantalla completa. El botón ↺ restaura el preset por defecto.

## Estructura

```
tweakbench/
├── index.html        Markup de la interfaz
├── styles.css        Estilos (el propio configurador usa las variables que edita)
└── js/
    ├── app.js        Estado, render y eventos. Punto de entrada
    ├── colors.js     Conversión hex/HSL y transformaciones (lighten, saturate)
    ├── presets.js    Paletas predefinidas y claves de sintaxis
    ├── samples.js    Muestras de código por lenguaje
    └── settings.js   Construcción del settings.json a partir de paleta + formulario
```

El flujo de datos es de una sola dirección: los controles mutan un objeto de estado (`colors`, `sat`, `file`), y `renderAll()` proyecta ese estado sobre tres destinos a la vez: las custom properties de CSS (que repintan el preview), el minimap y terminal simulados, y el JSON de salida. No hay framework ni dependencias; el DOM del preview se recolorea vía variables CSS, así que el coste de cada cambio es mínimo.

`settings.js` es una función pura: recibe la paleta efectiva y los valores del formulario, devuelve el objeto de settings. Todo lo que emite es API oficial de configuración de VS Code (`workbench.colorCustomizations`, `editor.tokenColorCustomizations`, settings de editor y terminal), nada de parches ni CSS inyectado.

## Ampliar

- **Añadir un preset**: una entrada más en `PRESETS` (`js/presets.js`) con las once claves de color. Aparece solo en la interfaz.
- **Añadir una muestra de lenguaje**: una entrada en `SAMPLES` (`js/samples.js`) con `lang` y `lines` (HTML con spans de las clases `kw`, `fn`, `st`, `ty`, `vr`, `at`, `cm`) y su pestaña correspondiente en `index.html` con `data-file`.
- **Añadir un control**: el input en `index.html`, su lectura en `readForm()` (`js/app.js`) y la clave que genera en `buildSettings()` (`js/settings.js`).

## Limitaciones conocidas

- Las fuentes del selector se renderizan solo si están instaladas en el sistema; si no, el navegador cae a la monoespaciada por defecto.
- El preview de sintaxis usa un resaltado propio simplificado, no las gramáticas TextMate reales, así que casos exóticos de tokenización pueden diferir ligeramente del resultado en VS Code.
- El gutter no renumera las líneas cuando word wrap parte una línea larga, igual que tampoco lo hace el número lógico de línea en VS Code.
