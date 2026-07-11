// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi, beforeAll } from "vitest";
import fs from "fs";
import path from "path";

// Mock Web Audio, Web Speech, and Storage APIs before executing app.js
global.window = global;
global.localStorage = {
  getItem: vi.fn().mockReturnValue(null),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

global.AudioContext = vi.fn().mockImplementation(() => ({
  createOscillator: vi.fn().mockImplementation(() => ({
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    frequency: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    type: "sine",
  })),
  createGain: vi.fn().mockImplementation(() => ({
    connect: vi.fn(),
    gain: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
  })),
  destination: {},
  currentTime: 0,
}));

global.webkitAudioContext = global.AudioContext;

global.speechSynthesis = {
  speak: vi.fn(),
  cancel: vi.fn(),
  getVoices: vi.fn().mockReturnValue([
    { lang: "en-US", name: "English" },
    { lang: "es-ES", name: "Spanish" },
    { lang: "fr-FR", name: "French" },
    { lang: "ar-SA", name: "Arabic" },
    { lang: "de-DE", name: "German" },
    { lang: "pt-PT", name: "Portuguese" },
    { lang: "ja-JP", name: "Japanese" }
  ]),
};

global.SpeechSynthesisUtterance = vi.fn().mockImplementation((text) => ({
  text,
  lang: "en-US",
  rate: 1.0,
  pitch: 1.0,
}));

describe("FIFA 2026 Smart Stadium Logic Suite", () => {
  let appCode;

  beforeAll(() => {
    // Load app.js file content
    const appPath = path.resolve(__dirname, "app.js");
    appCode = fs.readFileSync(appPath, "utf-8");
  });

  beforeEach(() => {
    // Setup basic mock DOM structure required by app.js during init
    document.body.innerHTML = `
      <div id="simulation-clock">17:00:00</div>
      <div class="status-time">17:00</div>
      <input type="checkbox" id="interface-toggle" checked>
      <div id="fan-interface-section"></div>
      <div id="ops-interface-section"></div>
      <button id="theme-style-toggle"><span>Solid Theme</span><i></i></button>
      <select id="fan-language-select">
        <option value="en">EN</option>
      </select>
      <input type="text" id="fan-chat-input">
      <div id="fan-chat-log"></div>
      <form id="fan-chat-form"></form>
      <div id="welcome-msg"></div>
      <span id="ai-status-text"></span>
      <button id="speech-toggle-btn"><i id="speech-icon"></i></button>
      <button id="chip-restroom"></button>
      <button id="chip-route"></button>
      <button id="chip-concession"></button>
      <button id="chip-transit"></button>
      <div class="map-container">
        <div id="map-tooltip" class="hidden">
          <div id="tooltip-title"></div>
          <div id="tooltip-content"></div>
        </div>
      </div>
      <svg id="stadium-svg">
        <g id="gate-a" class="interactive-element"><rect/></g>
        <g id="gate-b" class="interactive-element"><rect/></g>
        <g id="gate-c" class="interactive-element"><rect/></g>
        <g id="gate-d" class="interactive-element"><rect/></g>
        <g id="station-metro-north" class="interactive-element"><circle/></g>
        <div id="station-metro-north-wait"></div>
        <g id="station-bus-west" class="interactive-element"><circle/></g>
        <div id="station-bus-west-wait"></div>
        <g id="station-rideshare-east" class="interactive-element"><circle/></g>
        <div id="station-rideshare-east-wait"></div>
        <g id="station-train-south" class="interactive-element"><circle/></g>
        <div id="station-parking-south-wait"></div>
        <path id="sec-100" class="stadium-sec"></path>
        <path id="sec-110" class="stadium-sec"></path>
        <path id="sec-120" class="stadium-sec"></path>
        <path id="sec-130" class="stadium-sec"></path>
        <path id="sec-135" class="stadium-sec"></path>
        <path id="sec-140" class="stadium-sec"></path>
        <g id="concession-1" class="interactive-element"><circle/><text class="concession-text"></text></g>
        <g id="concession-2" class="interactive-element"><circle/><text class="concession-text"></text></g>
        <g id="restroom-1" class="interactive-element"><circle/><text class="concession-text"></text></g>
        <g id="restroom-2" class="interactive-element"><circle/><text class="concession-text"></text></g>
        <g id="accessibility-lift-1" class="interactive-element"><circle/><text class="concession-text"></text></g>
        <path id="route-path-a-110" class="nav-route-path"></path>
        <path id="route-path-b-108" class="nav-route-path"></path>
        <path id="route-metro-gate-b" class="nav-route-path"></path>
        <path id="route-a11y-lift" class="nav-route-path"></path>
      </svg>
      <button id="sim-rain-btn" class="btn-scenario"></button>
      <button id="sim-metro-btn" class="btn-scenario"></button>
      <button id="sim-gate-btn" class="btn-scenario"></button>
      <button id="sim-heat-btn" class="btn-scenario"></button>
      <button id="reset-sim-btn"></button>
      <div class="rec-alert-wrapper"></div>
      <div id="rec-alert-title"></div>
      <div id="rec-alert-text"></div>
      <div id="rec-reasoning-text"></div>
      <div id="stat-gate-wait"></div>
      <div id="stat-metro-flow"></div>
      <button id="ops-query-btn"></button>
      <input type="text" id="ops-ai-query">
      <div id="ops-response-box"></div>
      <div id="ops-response-text"></div>
      <button id="eco-recycle-btn"></button>
      <button id="eco-transit-btn"></button>
      <span id="eco-points-count">0</span>
      <span id="stat-carbon-saved">0</span>
      <div id="incident-container">
        <div id="incident-1"><button class="dispatch-btn" data-incident-id="1"></button></div>
      </div>
      <span id="active-incidents-count"></span>
      <div id="dispatch-toast"></div>
      <button id="toggle-screen-desc"></button>
      <button id="toggle-quiet-zones"></button>
    `;

    // Run the app.js code to define its global functions on the window context
    const runCode = new Function(appCode);
    runCode();

    // Trigger DOMContentLoaded manually to initialize code state
    const event = new Event("DOMContentLoaded");
    document.dispatchEvent(event);
  });

  describe("Multilingual Translations Matrix", () => {
    const expectedLanguages = ["en", "es", "fr", "ar", "de", "pt", "ja"];

    it("should support all required languages", () => {
      expectedLanguages.forEach((lang) => {
        expect(window.TRANSLATION_MATRIX).toHaveProperty(lang);
      });
    });

    it("should possess all translation strings for each language", () => {
      const keys = ["welcome", "placeholder", "status", "invalid", "toilet", "a11y", "food", "transit"];
      expectedLanguages.forEach((lang) => {
        keys.forEach((key) => {
          expect(window.TRANSLATION_MATRIX[lang]).toHaveProperty(key);
          expect(typeof window.TRANSLATION_MATRIX[lang][key]).toBe("string");
          expect(window.TRANSLATION_MATRIX[lang][key].length).toBeGreaterThan(0);
        });
      });
    });
  });

  describe("Natural Language Intent Detection (detectIntent)", () => {
    it("should detect restroom intents correctly", () => {
      expect(window.detectIntent("toilet")).toBe("toilet");
      expect(window.detectIntent("where is the bathroom?")).toBe("toilet");
      expect(window.detectIntent("restroom wait time")).toBe("toilet");
      expect(window.detectIntent("トイレ")).toBe("toilet");
      expect(window.detectIntent("baño")).toBe("toilet");
    });

    it("should detect accessibility intents correctly", () => {
      expect(window.detectIntent("wheelchair route")).toBe("a11y");
      expect(window.detectIntent("is there an elevator?")).toBe("a11y");
      expect(window.detectIntent("ramp access")).toBe("a11y");
      expect(window.detectIntent("車椅子")).toBe("a11y");
    });

    it("should detect food intents correctly", () => {
      expect(window.detectIntent("burger stand wait")).toBe("food");
      expect(window.detectIntent("where to eat?")).toBe("food");
      expect(window.detectIntent("quick food option")).toBe("food");
      expect(window.detectIntent("食べ物")).toBe("food");
    });

    it("should detect transit intents correctly", () => {
      expect(window.detectIntent("green route to downtown")).toBe("transit");
      expect(window.detectIntent("metro schedules")).toBe("transit");
      expect(window.detectIntent("bus gate b")).toBe("transit");
      expect(window.detectIntent("メトロ")).toBe("transit");
    });

    it("should fall back to invalid intent for generic queries", () => {
      expect(window.detectIntent("who is playing today?")).toBe("invalid");
      expect(window.detectIntent("hello assistant")).toBe("invalid");
    });
  });

  describe("Scenario Simulation States", () => {
    it("should map default, rain, metro, surge, and heat scenarios", () => {
      const scenarios = ["default", "rain", "metro", "surge", "heat"];
      scenarios.forEach((sc) => {
        expect(window.SCENARIOS).toHaveProperty(sc);
        const data = window.SCENARIOS[sc];
        expect(data).toHaveProperty("alertTitle");
        expect(data).toHaveProperty("alertText");
        expect(data).toHaveProperty("reasoning");
        expect(data).toHaveProperty("gateWait");
        expect(data).toHaveProperty("metroFlow");
      });
    });
  });

  describe("DOM Interactivity & Flow Functions", () => {
    it("should format and tick the clock correctly", () => {
      const clock = document.getElementById("simulation-clock");
      const phoneTime = document.querySelector(".status-time");
      expect(clock.textContent).toMatch(/^\d{2}:\d{2}:\d{2}$/);
      expect(phoneTime.textContent).toMatch(/^\d{2}:\d{2}$/);
    });

    it("should play different synthesized sound categories without throwing", () => {
      expect(() => window.playSound("success")).not.toThrow();
      expect(() => window.playSound("click")).not.toThrow();
      expect(() => window.playSound("alert")).not.toThrow();
      expect(() => window.playSound("info")).not.toThrow();
    });
  });
});
