// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi, beforeAll } from "vitest";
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
    document.body.className = "";
    vi.useFakeTimers();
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

  afterEach(() => {
    vi.useRealTimers();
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

  describe("Natural Language Intent Detection (detectIntent) - Multilingual", () => {
    it("should detect restroom query in English", () => {
      expect(window.detectIntent("where is the restroom?")).toBe("toilet");
    });
    it("should detect restroom query in Spanish", () => {
      expect(window.detectIntent("¿dónde está el baño?")).toBe("toilet");
    });
    it("should detect restroom query in Japanese", () => {
      expect(window.detectIntent("トイレはどこですか？")).toBe("toilet");
    });
    it("should detect restroom query in Portuguese", () => {
      expect(window.detectIntent("onde fica o banheiro?")).toBe("toilet");
    });

    it("should detect accessibility query in English", () => {
      expect(window.detectIntent("wheelchair ramp access")).toBe("a11y");
    });
    it("should detect accessibility query in German", () => {
      expect(window.detectIntent("rollstuhl zugang")).toBe("a11y");
    });
    it("should detect accessibility query in Japanese", () => {
      expect(window.detectIntent("エレベーターはありますか？")).toBe("a11y");
    });

    it("should detect food query in English", () => {
      expect(window.detectIntent("burger queue times")).toBe("food");
    });
    it("should detect food query in French", () => {
      expect(window.detectIntent("j'ai faim, manger")).toBe("food");
    });
    it("should detect food query in Japanese", () => {
      expect(window.detectIntent("ハンバーガー売り場")).toBe("food");
    });

    it("should detect transit query in English", () => {
      expect(window.detectIntent("green metro route")).toBe("transit");
    });
    it("should detect transit query in Portuguese", () => {
      expect(window.detectIntent("ônibus para o centro")).toBe("transit");
    });
    it("should detect transit query in Japanese", () => {
      expect(window.detectIntent("バスの乗り場")).toBe("transit");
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

  describe("Theme and Style Configuration", () => {
    it("should toggle theme successfully between solid and glass when theme button is clicked", () => {
      const themeBtn = document.getElementById("theme-style-toggle");
      expect(document.body.classList.contains("theme-solid")).toBe(false);
      
      themeBtn.click();
      expect(document.body.classList.contains("theme-solid")).toBe(true);
      
      themeBtn.click();
      expect(document.body.classList.contains("theme-solid")).toBe(false);
    });
  });

  describe("Eco-Quest Challenge Logic", () => {
    it("should increment points and offset carbon when recycling bottle", () => {
      const recycleBtn = document.getElementById("eco-recycle-btn");
      const pointsCount = document.getElementById("eco-points-count");
      
      recycleBtn.click();
      expect(pointsCount.textContent).toBe("150");
      expect(recycleBtn.textContent).toContain("Recycled!");
    });

    it("should increment points and offset carbon when taking metro transit", () => {
      const transitBtn = document.getElementById("eco-transit-btn");
      const pointsCount = document.getElementById("eco-points-count");
      
      transitBtn.click();
      expect(pointsCount.textContent).toBe("170");
      expect(transitBtn.textContent).toContain("Metro Logged!");
    });
  });

  describe("Incident Log & Dispatcher Actions", () => {
    it("should successfully dispatch volunteers and update counts", () => {
      const incidentBtn = document.querySelector("#incident-1 .dispatch-btn");
      expect(incidentBtn.disabled).toBe(false);
      
      incidentBtn.click();
      vi.advanceTimersByTime(1000);
      
      expect(incidentBtn.disabled).toBe(true);
      expect(incidentBtn.textContent).toContain("Volunteer Dispatched");
      
      const badge = document.getElementById("active-incidents-count");
      expect(badge.textContent).toBe("All Clear");
    });
  });

  describe("Accessibility Services (AD & Quiet Zones)", () => {
    it("should toggle audio description active class and trigger voice synthesizer", () => {
      const toggleAD = document.getElementById("toggle-screen-desc");
      expect(toggleAD.classList.contains("active")).toBe(false);
      
      toggleAD.click();
      expect(toggleAD.classList.contains("active")).toBe(true);
      expect(toggleAD.textContent).toContain("Audio Feed ON");
      expect(global.speechSynthesis.speak).toHaveBeenCalled();
      
      toggleAD.click();
      expect(toggleAD.classList.contains("active")).toBe(false);
      expect(toggleAD.textContent).toContain("Audio Description");
    });

    it("should highlight sensory quiet zones on map when quiet zones are toggled", () => {
      const toggleQZ = document.getElementById("toggle-quiet-zones");
      const sec135 = document.getElementById("sec-135");
      const sec140 = document.getElementById("sec-140");
      
      expect(sec135.classList.contains("quiet-zone-highlight")).toBe(false);
      expect(sec140.classList.contains("quiet-zone-highlight")).toBe(false);
      
      toggleQZ.click();
      expect(sec135.classList.contains("quiet-zone-highlight")).toBe(true);
      expect(sec140.classList.contains("quiet-zone-highlight")).toBe(true);
      
      toggleQZ.click();
      expect(sec135.classList.contains("quiet-zone-highlight")).toBe(false);
      expect(sec140.classList.contains("quiet-zone-highlight")).toBe(false);
    });
  });

  describe("Scenario Simulation Engine", () => {
    const getClassName = (el) => el.className.baseVal !== undefined ? el.className.baseVal : el.className;

    it("should update DOM and parameters for Heavy Downpour scenario", () => {
      const rainBtn = document.getElementById("sim-rain-btn");
      rainBtn.click();
      
      const gateB = document.getElementById("gate-b");
      expect(getClassName(gateB)).toContain("gate-status-warning");
      
      const reasoning = document.getElementById("rec-reasoning-text");
      expect(reasoning.textContent).toContain("Deploy shelter overhead canopies");
      
      const statGate = document.getElementById("stat-gate-wait");
      expect(statGate.textContent).toBe("18 mins");
    });

    it("should update DOM for Metro North Delay scenario", () => {
      const metroBtn = document.getElementById("sim-metro-btn");
      metroBtn.click();
      
      const gateA = document.getElementById("gate-a");
      expect(getClassName(gateA)).toContain("gate-status-blocked");
      
      const waitLabel = document.getElementById("station-metro-north-wait");
      expect(waitLabel.textContent).toBe("Delay: 45m");
    });

    it("should update DOM for Gate B Surge scenario", () => {
      const surgeBtn = document.getElementById("sim-gate-btn");
      surgeBtn.click();
      
      const gateB = document.getElementById("gate-b");
      expect(getClassName(gateB)).toContain("gate-status-blocked");
    });

    it("should update DOM and append incident for Extreme Heat scenario", () => {
      const heatBtn = document.getElementById("sim-heat-btn");
      heatBtn.click();
      
      const heatIncident = document.getElementById("incident-heat");
      expect(heatIncident).not.toBeNull();
      expect(heatIncident.textContent).toContain("signs of heat stroke");
    });

    it("should restore normal operations when reset button is clicked", () => {
      const resetBtn = document.getElementById("reset-sim-btn");
      resetBtn.click();
      
      const gateA = document.getElementById("gate-a");
      expect(getClassName(gateA)).toContain("gate-status-normal");
      
      const heatIncident = document.getElementById("incident-heat");
      expect(heatIncident).toBeNull();
    });
  });

  describe("Keyboard Activation", () => {
    it("should trigger click handlers when Enter or Space is pressed on focused interactive elements", () => {
      const element = document.getElementById("gate-a");
      let clicked = false;
      element.addEventListener("click", () => { clicked = true; });
      
      if (typeof element.click !== "function") {
        element.click = function() {
          const clickEvt = new MouseEvent("click", { bubbles: true, cancelable: true });
          this.dispatchEvent(clickEvt);
        };
      }

      const enterEvent = new KeyboardEvent("keydown", { key: "Enter" });
      element.dispatchEvent(enterEvent);
      expect(clicked).toBe(true);
      
      clicked = false;
      const spaceEvent = new KeyboardEvent("keydown", { key: " " });
      element.dispatchEvent(spaceEvent);
      expect(clicked).toBe(true);
    });
  });
});
