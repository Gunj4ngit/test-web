# formula 1® — The Pinnacle of Worldwide Motorsport

An ultra-premium, interactive Formula 1® showcase website designed for vibe coding with **GSAP 3.13**, **ScrollTrigger**, and **Lenis** smooth scrolling. Built as a single-file zero-build web experience adhering to modern web design standards, rich aerodynamics typography, and dynamic scroll-driven animation scenes.

Designed by **Gunjan**.

---

## 🏎️ Features & Interactive Sections

1. **Top Navigation (`#navigation`)**: Frosted glass sticky navbar with `formula 1®` branding, section jump links, mobile full-screen overlay drawer, and "Book Pass" CTA.
2. **Hero Stage (`#opening`)**: GSAP pinned opening timeline featuring an orbital telemetry ring, high-speed night track imagery, and dynamic width-filling typography (`Faster than` / `pure sound` / `at 370 km/h`).
3. **Ground Effect Manifesto**: Second opening transition card exploring 800 kg carbon-fibre monocoques and aerodynamic downforce exceeding 2.5x car weight.
4. **Grand Prix Weekend Architecture (`#method`)**: 3-step breakdown (*01 Practice*, *02 Knockout Qualifying*, *03 Grand Prix*) alongside an interactive headline with live telemetry and driver photo chips.
5. **Constructors & Power Units (`#disciplines`)**: Interactive multi-card grid highlighting *Scuderia Ferrari*, *McLaren-Mercedes*, *Red Bull Ford*, *Mercedes-AMG*, *Audi Works*, and *Cadillac Racing* under the $215M cost cap.
6. **World Champions & Legends (`#coaches`)**: High-impact portrait gallery honoring 7-time champions *Lewis Hamilton* and *Michael Schumacher*, *Max Verstappen*, and *Ayrton Senna*.
7. **Telemetry & Aerodynamics Lab (`#lab`)**: Diagnostic lens with a rotating SVG calibration ring and four angle-positioned telemetry callouts (*1.6L V6 Turbo Hybrid*, *Ground Effect Venturi*, *Carbon-Carbon Brakes*, *Pirelli 18" Slicks*).
8. **2026 Circuit Odyssey (`#week`)**: **Horizontal-scrolling track** with a live progress bar showcasing 7 iconic circuits: *Monaco*, *Silverstone*, *Spa-Francorchamps*, *Monza*, *Suzuka*, *Las Vegas Strip*, and *Yas Marina*.
9. **Paddock Voices (`#stories`)**: Editorial quote by *Adrian Newey* on aerodynamic supremacy and insights from team principals and GPDA drivers.
10. **Safety Science (`#recovery`)**: Highlighting the *Titanium Halo (120 kN load)*, the *Mercedes-AMG & Aston Martin Safety Cars* (piloted by Bernd Mayländer), the *Virtual Safety Car (VSC)*, and the *FIA Super Licence standard*.
11. **Grand Prix Access & Hospitality (`#membership`)**: 3-tier ticketing cards: *General Admission (€149)*, *Grandstand Pit Straight (€495)*, and *Paddock Club™ VIP (€2,450)*.
12. **Formula 1 Regulations & FAQ (`#faq`)**: Interactive details accordion with rolling marble animation explaining the *107% rule*, *tyre compounds*, *points system*, *cost cap*, and *2026 engine rules*.
13. **VIP Inquiries (`#contact`)**: Interactive hospitality booking form with validation and instant status feedback.
14. **Footer (`#footer`)**: Oversized `formula 1®` typography wordmark, official links, social channels, and credit preservation.

---

## 🛠️ Technology Stack

- **Core**: Pure semantic HTML5 & modern JavaScript.
- **Styling**: Vanilla CSS utilizing CSS `@layer` tokens (`tokens`, `base`, `atoms`, `layout`, `sections`, `scenes`), HSL-tailored colors, sleek dark titanium modes, and Formula 1 racing red (`#e10600`).
- **Animations**: [GSAP 3.13.0](https://gsap.com/) & [ScrollTrigger](https://gsap.com/scrolltrigger/).
- **Smooth Scroll**: [Lenis 1.3.27](https://github.com/darkroomengineering/lenis).
- **Typography**: Google Fonts [Geist](https://fonts.google.com/specimen/Geist) and [Titillium Web](https://fonts.google.com/specimen/Titillium+Web).
- **Zero Build Step**: No bundler, no transpilation, and no npm dependencies required.

---

## 🚀 Running Locally

You can run this project with any static web server:

### Python
```bash
python -m http.server 3000
```
Then navigate to `http://localhost:3000/`.

### Node.js / npx
```bash
npx serve .
```

Or simply double-click `index.html` to open directly in any modern browser!

---

## 📄 License & Credits

- Code: MIT License (see [LICENSE](LICENSE))
- Photography: Free under the [Unsplash License](https://unsplash.com/license) (see [CREDITS.md](CREDITS.md))
- Template Architecture: 8B Templates
- Design & Adaptation: **Gunjan**
