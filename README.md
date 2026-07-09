# FIFA World Cup 2026 - Smart Stadium Command & Fan Companion

A GenAI-enabled stadium operations and tournament experience system built for the FIFA World Cup 2026. This application features a dual-interface: a mobile-first **Fan Companion App** (with multilingual voice assistance, eco-quest gamification, and digital ticketing) and a large-screen **Operations Control Center** (with live SVG crowd density heatmaps, predictive GenAI recommendations, incident tracking, and a live scenario simulator).

---

## 🌟 Key Features

### 1. Fan Companion (Mobile Interface)
* **GenAI Assistant ("FIFA Assist 2026")**: A conversational agent that parses natural language queries about restrooms, concession lines, accessibility routes, and transit.
* **Multilingual Support**: Real-time interface translation and local NLP responses in **English, Español, Français, Deutsch, Arabic, Português, and 日本語 (Japanese)**.
* **Web Speech Synthesis (Accessibility)**: Toggleable audio read-back (text-to-speech) that reads AI responses aloud using native speech synthesis voices with correct accents (e.g., Japanese text read with Japanese voice/accent).
* **Eco-Quest Challenge**: A gamified tracker encouraging fans to log sustainable actions (recycling plastic bottles, taking green mass transit) to earn points and update global carbon offset statistics.
* **Accessibility Services**: Access to audio description audio feeds and quiet zone spatial layouts.

### 2. Operations Command Center (Large Screen)
* **Dual Design Themes**:
  * *Theme A (Glassmorphism)*: Premium dark neon space theme using translucent glass card blurs, glowing border highlights, and dark-themed maps.
  * *Theme B (Solid Theme)*: Completely restructured **High-Contrast Light Dashboard** (pure white cards, light grey background, dark text, clean slate borders, and a matching light-mode layout for the mobile phone screen).
* **Interactive SVG Stadium Map**: Color-coded crowd density heatmaps (Green: low, Yellow: medium, Red: congested) and animated path overlays showing real-time route guidance. Emojis and hubs are centered using `transform-box: fill-box;` for stable, hover-friendly clicking.
* **GenAI Operational Intelligence**: Generates predictive logistics recommendations based on active weather, gate queues, transit delays, and safety indices.
* **Live Scenario Simulator**: Trigger unexpected situations to see how the GenAI recommendations and map paths dynamically adjust in real-time (Heavy Downpour, Metro North Delay, Gate B Surge, Extreme Heat).
* **Incident Log & Dispatcher**: Interactive queue showing active stadium safety items. Operators can dispatch volunteers with one click, triggering UI confirmations and synthesized sound effects.
* **Web Audio Synthesis**: Custom sound effects (success chime, click pop, warning chime) generated natively using the browser's Web Audio API (no external asset dependencies).

---

## 🛠️ Technology Stack
* **Markup**: Semantic HTML5 (native overlays, `<details>`, `<summary>`, custom tooltips).
* **Styling**: Vanilla CSS3 (Glassmorphic variables, flexbox, CSS Grid, SVG layout animations).
* **Logic**: Client-side JavaScript (Native local NLP parser, Web Audio API, Web Speech Synthesis, interactive SVG event binding).
* **Zero Dependencies**: Completely stand-alone, lightweight, and requires no build steps or packages.

---

## 🚀 How to Run Locally

1. Open your terminal in the project directory:
   ```bash
   cd /Users/mithunraj/Downloads/Projects_MRP/smartstadium
   ```

2. Start a local HTTP server:
   ```bash
   python3 -m http.server 9000
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:9000
   ```

---

## 🔍 Verification & Testing Guide

### Test Case 1: Fan Mode NLP & Voice Read-back (Portuguese & Japanese)
1. Toggle the header switch to **Fan Mode** (mobile frame).
2. Select **Português** or **日本語** from the language dropdown. Verify the welcome text and quick chips translate.
3. Click the **🚻 Filas de banheiro?** / **🚻 トイレの待ち時間は？** chip.
4. Verify that:
   * The chatbot responds in Portuguese/Japanese.
   * Restroom 2 is highlighted on the map.
5. Click the **Volume/Speaker** icon next to the AI title to enable voice feedback. Ask a question and verify the browser reads the Portuguese/Japanese response aloud in the correct accent.

### Test Case 2: Redesigned Solid Theme
1. Toggle the **Solid Theme** button in the header.
2. Verify that:
   * The background changes from deep space blue to light grey (`#f8fafc`).
   * Cards change from semi-transparent blur to pure solid white.
   * Text changes to readable slate-black.
   * The mobile phone screen background turns white with solid cards.
   * The stadium map container turns into a light gray canvas (`#f1f5f9`) with visible grey outer rings.
3. Click the button again (now labeled **Glass Theme**). Verify it restores the dark glassmorphic neon layout.

### Test Case 3: Stable Emoji Clicking
1. Go to the stadium map (either theme).
2. Hover your mouse over the concessions (burger, hot dog, restroom).
3. Verify they scale up smoothly in place (without shifting position or drifting away from the cursor) and can be clicked easily to log details.
