# LerO Slate™ — Open Source Kids Learning Slate

**LerO Slate™** is a lightweight, offline-first React Native (Expo) mobile learning slate designed for toddlers and young children. It combines a classic free-drawing chalkboard/paper pad with interactive, guided handwriting practice for **Pre-Writing Lines**, **Alphabet (`A–Z`)**, and **Numbers (`0–9`)**.

📲 **[Download Latest Android APK (`LerO-Slate.apk`)](https://github.com/Jaffar-Vali/JvSlate/releases/latest/download/LerO-Slate.apk)**

<img width="230" height="400" alt="slate" src="https://github.com/user-attachments/assets/dd4c0f4b-bdfa-4c93-8a49-1de1453eb467" /> <img width="230" height="400" alt="theam2" src="https://github.com/user-attachments/assets/e515a32c-dacf-4d36-b32e-389e6f608949" /> <img width="230" height="400" alt="theam3" src="https://github.com/user-attachments/assets/7149667d-c969-46b1-8cf1-5e087fadf416" /> <img width="230" height="400" alt="teach_lines" src="https://github.com/user-attachments/assets/1a53be5c-efef-44b1-ac61-1f456cba8ba9" /> <img width="230" height="400" alt="ABC" src="https://github.com/user-attachments/assets/b723bc23-e2b6-449b-bd41-7b18d42fed9f" /> <img width="230" height="400" alt="share" src="https://github.com/user-attachments/assets/6f00724a-0846-4c8b-9a72-ab9c955d498d" />





---

## ✨ Key Features

- **Free Drawing Slate:** Draw freely with 8 vibrant chalk/pencil colors, Thin/Thick stroke sizes, Undo, and Erase.
- **Seasonal & Surface Themes:** Switch seamlessly between **Chalkboard**, **Paper Pad**, **Spring**, and **Winter** themes.
- **Pre-Writing `Lines` Mode:** Teaches foundational strokes (*Standing, Sleeping, Right Slant, Left Slant, Right Curve, Left Curve, Up Curve, Down Curve*) before moving to letters and digits.
- **Interactive `Teach` & `Strict Teach` Modes:**
  - **`Teach` (Encouraging Mode):** Animates each stroke step-by-step, blinks at the start/resume point, speaks warm voice cues, and celebrates completion with bursting stars.
  - **`Strict Teach` (Precision Mode):** Gently corrects off-track or broken strokes by erasing only the mistaken stroke while preserving previously completed strokes of the letter.
- **WhatsApp Status Achievement Cards:** Share a vertical 9:16 poster of the child's current drawing or a **Full A–Z / 123 / Lines Progress Grid** with their name and star count—zero persistent personal data stored on disk.

---

## 🛠️ Tech Stack & Installed Packages

Built with **React Native** and **Expo**:

| Package | Purpose |
| :--- | :--- |
| `expo` & `react-native` | Core cross-platform mobile framework (Android, iOS, Web) |
| `react-native-svg` | Smooth vector stroke rendering & single-line dotted handwriting guides |
| `expo-audio` | Low-latency playback for teacher voice prompts & celebration cues |
| `react-native-safe-area-context` | Native `WindowInsets` handling for Android & iOS status/navigation bars |
| `expo-build-properties` | Custom Android Gradle & release build configuration |
| `expo-speech` | Optional fallback speech engine |
| `react-native-view-shot` | Captures achievement posters as high-resolution PNG images |
| `expo-sharing` | Native share sheet integration for WhatsApp Status & social apps |
| `react-dom`, `react-native-web`, `@expo/metro-runtime` | Browser preview & offline desktop testing |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `v22.13+` or `v24 LTS` (Verify with `node -v`)
- **Expo Go** app installed on your Android or iOS device (optional for mobile testing)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com
cd JvSlate
npm install
```

*(If setting up from scratch, these were the exact Expo packages installed:)*
```bash
npx expo install react-native-svg expo-audio expo-speech react-native-view-shot expo-sharing react-native-safe-area-context expo-build-properties
npx expo install react-dom react-native-web @expo/metro-runtime
```

### 2. Run the App

**Run in Desktop Browser (Fastest for testing):**
```bash
npx expo start --web
```

**Run on Android / iOS Phone via Wi-Fi:**
```bash
npx expo start
```
Scan the QR code in the terminal using the **Expo Go** app.

**Run Completely Offline:**
```bash
npx expo start --web --offline
```

---

## 📦 Building a Standalone Android APK (EAS Build)

To generate an installable `.apk` file for Android devices:

1. **Install Expo Application Services (EAS) CLI:**
   ```bash
   npm install -g eas-cli
   ```
2. **Log in to your Expo account:**
   ```bash
   eas login
   ```
3. **Configure EAS Build:**
   ```bash
   eas build:configure
   ```
4. **Build the Android APK:**
   ```bash
   eas build -p android --profile preview
   ```
   *(Ensure `"buildType": "apk"` is set under `preview` in `eas.json` to download a direct `.apk` installer instead of a Play Store `.aab` bundle.)*

---

## 📂 Project Structure

```text
JvSlate/
├── App.js                          # Main state coordinator & navigation
├── assets/
│   └── sounds/
│       └── voice/                  # Human teacher voice MP3 prompts & cheers
└── src/
    ├── components/
    │   ├── BottomToolbar.js        # Color swatches, Thin/Thick, Undo, Erase, Share
    │   ├── BrandFooter.js          # LerO Slate™ open-source signature
    │   ├── PracticeControls.js     # Prev / Current Character / Next navigation
    │   ├── ShareStatusModal.js     # Child name input & WhatsApp Status share modal
    │   ├── SlateBoard.js           # Framed drawing canvas & touch/pointer capture
    │   ├── StatusPosterCard.js     # 9:16 single & full-grid achievement poster
    │   ├── TeachOverlay.js         # Dotted guide, animated stroke & blink beacon
    │   ├── StarCelebration.js      # Fireworks star burst animation on completion
    │   └── TopNavBar.js            # Lines, ABC, 123, Teach, Strict Teach & Themes
    ├── constants/
    │   ├── themes.js               # Seasonal color palettes (Chalk, Paper, Spring, Winter)
    │   └── tracePaths.js           # Normalized 200x200 multi-stroke SVG handwriting paths
    ├── hooks/
    │   ├── useTeachAnimation.js    # 60fps demo stroke & blinking beacon timer hook
    │   └── useTeachGuide.js        # Interactive hand-holding & strict-mode state machine
    └── utils/
        ├── teacherVoice.js         # Anti-overlap MP3 audio queue & random cheer selector
        └── teachEngine.js          # SVG path sampling, stroke classification & projection
```

---

## 🎨 Customizing Themes & Audio

- **Add a New Seasonal Theme:** Open `src/constants/themes.js`, add a new theme object to `THEMES`, and add its key to `THEME_ORDER`.
- **Add Custom Voice Clips:** Drop `.mp3` files into `assets/sounds/voice/` and map them inside `VOICE_CLIPS` in `src/utils/teacherVoice.js`.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.  
**LerO Slate™** — Created by **Jaffar Vali**.

## 🙏 Acknowledgments & Free Tools

**LerO Slate™** was made possible thanks to these amazing open-source frameworks and free creator tools:

- **[Expo](https://expo.dev)** & **[React Native](https://reactnative.dev)** — Cross-platform mobile framework powering Android, iOS, and Web.
- **[react-native-svg](https://github.com)** — Vector rendering for smooth chalk/pencil strokes and dotted tracing guides.
- **[react-native-view-shot](https://github.com)** & **[expo-sharing](https://expo.dev)** — High-resolution achievement card capture and native WhatsApp Status sharing.
- **[Crikk Text to Speech](https://crikk.com/text-to-speech)** — Generated the warm teacher voice prompts and celebration cues using Crikk's Free Plan (permitted for personal, open-source, and commercial use under Section 5.1 of Crikk's Terms of Service).
