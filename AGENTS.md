# AGENTS.md: Formula 1 Website Template

The official Formula 1 showcase website adapted for vibe coding with GSAP, ScrollTrigger, and Lenis smooth scrolling. One file, `index.html`, with inline CSS and scripts; zero build step required.

Designed by **Gunjan**.

## Files
- `index.html`: The complete single-file animated web application.
- `README.md`: Project documentation and quick start.
- `CREDITS.md`: Unsplash motorsport photo licenses and font credits.
- `LICENSE`: MIT License.

## Design Architecture
- Colors & variables in `:root`:
  - `--color-1`: #ffffff (aerodynamic white)
  - `--color-2`: #0b0f17 (carbon track black)
  - `--color-3`: #121622 (paddock dark titanium)
  - `--color-4`: #e2e8f0 (asphalt metallic silver-grey)
  - `--color-5`: #94a3b8 (telemetry slate)
  - `--color-6`: #475569 (technical slate secondary)
  - `--color-7`: #e10600 (iconic Formula 1 racing red)
  - `--color-8`: #f8fafc (crisp aerodynamic off-white)
- Dynamic display lines with `style="--len:N"`:
  - Opening headline: `Faster than` (11), `pure sound` (10), `at 370 km/h` (11)
  - Manifesto card: `Ground effect®` (14)
  - Disciplines title: `Design. Drive. Dominate.` (24)
  - Footer wordmark: `formula 1®` (10)

## Running
Run any static HTTP server in the repository root:
```bash
python -m http.server 3000
```
Open `http://localhost:3000/`.
