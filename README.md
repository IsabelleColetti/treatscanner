<p align="center">
  <img src="assets/images/icon.png" width="96" height="96" alt="Treat Scanner app icon: a bone with an AI sparkle" />
</p>

<h1 align="center">Treat Scanner</h1>

<p align="center">
  Point your phone at a dog treat's label. AI reads it, flags your dog's allergens and checks the fat,<br />
  and a cartoon pup tells you whether it's safe.
</p>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo" />
  <img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-backend-009688?logo=fastapi&logoColor=white" />
  <img alt="Gemini" src="https://img.shields.io/badge/Gemini-structured%20output-8E75B2?logo=googlegemini&logoColor=white" />
</p>

<!--
  Screenshots: add images to docs/screenshots/ and uncomment this block.
  A GIF of the pup's four moods makes the strongest first impression.

<p align="center">
  <img src="docs/screenshots/home.png" width="230" alt="Home screen" />
  <img src="docs/screenshots/report-happy.png" width="230" alt="Treat report with a happy pup" />
  <img src="docs/screenshots/report-sad.png" width="230" alt="Treat report flagging an allergen" />
</p>
-->

## Why

Dogs with food allergies or pancreatitis need owners to read every treat label, and those labels are small,
dense and full of vague terms like "poultry meal" or "animal digest". Treat Scanner reads the label for you
and answers one question: **can my dog have this one?**

## Features

- **Scan a label.** Take a photo; the text is read on the device with Apple's text recognition.
- **AI label parsing.** Gemini turns the messy text into structured data: the ingredient list in order,
  the guaranteed analysis, and every "may contain" or "made in a facility with" warning.
- **Allergen flagging.** Pick from 16 common allergens. Matches cover derivatives (whey and casein for dairy,
  chicken fat for chicken) and vague terms that *may* contain an allergen ("poultry" counts for chicken,
  turkey and duck).
- **Low-fat check.** Converts crude fat to a dry-matter basis using the label's moisture, and compares it to
  the common vet rule of thumb of under 10%. It's careful about labels that only list a minimum.
- **Treat report.** A summary card with the allergen count, fat percentage and ingredient count, color-coded at
  a glance.
- **A pup with moods.** An animated cartoon dog peeks over the scan bar. It pants while you wait, licks its
  lips while the label is analyzed, bounces when the treat is safe, and droops with a tear when it finds an
  allergen. Tap it on the report to go back and change your settings. It respects Reduce Motion.
- **Haptics.** A success buzz when the pup is happy, a warning buzz when it finds an allergen, and light
  taps for buttons and toggles.
- **Liquid glass.** Cards and the floating scan bar use Apple's liquid glass on iOS 26+, with a translucent
  fallback elsewhere.
- **Remembers your dog.** Allergen and low-fat choices are saved on the device.
- **Light and dark mode.**

## How it works

```mermaid
flowchart LR
    A[Camera photo] --> B[On-device text recognition<br/>expo-text-extractor]
    B -->|label text + chosen allergens| C[FastAPI /analyze]
    C -->|structured output schema| D[Gemini]
    D --> C
    C -->|cleaned JSON| E[Treat report<br/>and pup mood]
```

1. The photo never leaves the phone. Only the recognized text is sent to the backend.
2. The backend sends the text to Gemini with a strict JSON schema, so the response always has the same shape.
3. The response is cleaned before it's returned: OCR noise and duplicates are dropped, and allergen flags are
   limited to the ones the user actually picked.
4. The app computes the fat check locally and picks the pup's mood from the result.

### Backend safeguards

- Label text is treated as untrusted input; the model is told never to follow instructions found in it.
- Allergen names are checked against a fixed allowlist before they reach the prompt.
- Request size limits on the label text and allergen list, and a 30-second model timeout.
- Errors return a generic message; details stay in the server log.

## Tech stack

| Area | Tools |
| --- | --- |
| App | Expo SDK 58, React Native 0.88, React 19, TypeScript, Expo Router |
| UI | react-native-svg, Reanimated 4, expo-glass-effect (liquid glass), expo-haptics |
| Device | expo-image-picker, expo-text-extractor, AsyncStorage |
| Backend | Python, FastAPI, Pydantic, Google Gen AI SDK (Gemini) |

## Project structure

```
src/
  app/              Expo Router screens (_layout.tsx, index.tsx)
  components/       PeekDog (animated mascot), Glass, SparkleBone
  constants/        Theme palette, allergen list, shared types
  hooks/            usePreferences (saved allergen and fat settings)
  services/         analyzeLabel (calls the backend)
  styles/           Screen styles
  utils/            fatCheck (dry-matter fat math)
api/
  main.py           FastAPI app: prompt, schema and response cleanup
scripts/icon/       Generates the app icon and splash images from SVG
```

## Getting started

### Prerequisites

- Node.js and npm
- Python 3.9 or later
- Xcode, and an iPhone or the iOS Simulator (text recognition works best on a real device)
- A [Gemini API key](https://aistudio.google.com/apikey)

### 1. Run the backend

```bash
cd api
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
export GEMINI_API_KEY=your-key-here
.venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
```

### 2. Point the app at it

Create a `.env` file in the project root. Use your computer's local IP address so your phone can reach it,
and keep the phone on the same Wi-Fi network.

```bash
EXPO_PUBLIC_LABEL_API_URL=http://192.168.1.10:8000/analyze
```

### 3. Run the app

```bash
npm install
npx expo run:ios --device
```

This makes a development build, since the app uses native modules that Expo Go doesn't include.

### Typecheck

```bash
npx tsc --noEmit
```

## Roadmap

- Always-on alerts for ingredients that are toxic to dogs (xylitol, grapes, chocolate, onion)
- Barcode lookup before falling back to label reading
- Scan history and multiple pet profiles
- Daily treat calorie budget based on the dog's weight
- Hosted backend so the app works away from home

## Disclaimer

Treat Scanner is a helper, not veterinary advice. AI can misread a label, so always check the package, and
ask your vet about your dog's diet.

## License

[MIT](LICENSE)
