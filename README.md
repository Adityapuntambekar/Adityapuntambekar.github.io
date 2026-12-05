# Aditya Puntambekar: portfolio

Live at **https://adityapuntambekar.github.io/**

A hand-built portfolio: plain HTML, CSS and JavaScript, no framework and no build step.
The visuals (boot neuron, spiking hero network, LiDAR point cloud, V2X intersection,
federated-learning rounds) are drawn live on `<canvas>`.

## Editing content

**All text lives in [`js/content.js`](js/content.js).** Open it, change a value, save, push.
GitHub Pages redeploys in about a minute.

| To change… | Edit in `content.js` |
|---|---|
| Name, roles, email, links, status line | `profile` |
| Hero domains + captions | `modes` |
| Scrolling tech strip | `marquee` |
| Bio, quote, capability cards, `--now` terminal, education | `about` |
| Timeline | `journey` |
| Papers | `research` |
| Featured case studies | `projects` (`viz` picks the live visual) |
| Smaller repos grid | `builds` |
| "How I build" steps | `approach` |
| Skills + levels (3 core, 2 proficient, 1 familiar) | `skills` |
| Wide featured award, counters, award cards | `recognition` (`featured`, `stats`, `items`) |
| Prize badge on a project card | `award` + `awardLink` on that project |

Swap the photo or résumé by replacing `assets/aditya.jpg` and
`assets/Aditya_Puntambekar_Resume.pdf` (keep the names, or update `profile.photo` and `profile.resume`).

Colours and fonts are CSS variables at the top of [`css/style.css`](css/style.css).

## Run locally

```bash
python -m http.server 5173
# open http://localhost:5173
```

## Little details

- Press **Ctrl / ⌘ + K** (or `/`) to open the command menu.
- Click the hero network to fire spikes. The domain buttons recolour the whole site.
- Light / dark theme is remembered. `prefers-reduced-motion` is respected.
- The Open-source section reads live data from the GitHub API, cached for 10 minutes.
