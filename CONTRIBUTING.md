# Contributing to LerO Slate™

Thank you for your interest in improving **LerO Slate™**! Contributions that make early childhood learning more accessible, joyful, and intuitive are warmly welcome.

---

## Ways to Contribute

1. **Add Seasonal Themes:** Add new color palettes (e.g., *Autumn*, *Monsoon*, *Ocean*) in `src/constants/themes.js`.
2. **Add New Tracing Sets:** Add lowercase letters (`a–z`), basic geometric shapes, or regional language scripts in `src/constants/tracePaths.js` (normalized to a `200 × 200` coordinate grid, with each stroke starting with an `M` command).
3. **Add Localized Voice Packs:** Contribute warm voice prompts in additional languages inside `assets/sounds/voice/` and register them in `src/utils/teacherVoice.js`.
4. **Bug Fixes & UI Improvements:** Improve touch responsiveness, accessibility, or tablet layouts.

---

## Development Guidelines

- **Keep Modules Focused:** Place UI components in `src/components/`, stateful logic in `src/hooks/`, pure math/audio helpers in `src/utils/`, and static data in `src/constants/`.
- **Child-First Design:** Avoid clutter, external ads, tracking SDKs, or persistent storage of children's personal data.
- **Test Across Platforms:** Verify changes on both Web (`npx expo start --web`) and mobile (`Expo Go`).

---

## Submitting a Pull Request

1. Fork the repository and create a feature branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Commit your changes with a clear, descriptive message:
   ```bash
   git commit -m "feat: add autumn seasonal theme"
   ```
3. Push to your fork and open a Pull Request describing your changes.
