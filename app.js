/**
 * FIFA 2026 Smart Stadium Command Center & Fan Companion
 * Core Logic & Simulated GenAI Engine
 */

window.initAll = function() {
  // Initialize Systems
  initClock();
  initAudio();
  initViewToggle();
  initThemeToggle();
  initFanAssistant();
  initMapInteractivity();
  initSimulator();
  initEcoQuest();
  initIncidents();
  initA11yServices();

  // On mobile devices, force Fan Mode view state by default
  if (window.innerWidth <= 768) {
    const toggle = document.getElementById('interface-toggle');
    if (toggle) {
      toggle.checked = false;
      const fanSection = document.getElementById('fan-interface-section');
      const opsSection = document.getElementById('ops-interface-section');
      if (opsSection) opsSection.classList.add('hidden');
      if (fanSection) fanSection.classList.remove('hidden');
    }
  }
};

if (!window.hasInitializedListener) {
  window.hasInitializedListener = true;
  document.addEventListener('DOMContentLoaded', () => {
    window.initAll();
  });
}

// ==========================================================================
// 1. DYNAMIC SYSTEM CLOCK
// ==========================================================================
function initClock() {
  const clockElement = document.getElementById('simulation-clock');
  const statusTimeElement = document.querySelector('.status-time');
  
  function tick() {
    const now = new Date();
    // Simulate kick-off approaching
    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();
    
    // Format pad
    const pad = (num) => String(num).padStart(2, '0');
    
    const timeStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    const phoneTimeStr = `${pad(hours)}:${pad(minutes)}`;
    
    if (clockElement) clockElement.textContent = timeStr;
    if (statusTimeElement) statusTimeElement.textContent = phoneTimeStr;
  }
  
  tick();
  if (window.clockIntervalId) {
    clearInterval(window.clockIntervalId);
  }
  window.clockIntervalId = setInterval(tick, 1000);
}

// ==========================================================================
// 2. SYNTHESIZED SOUND EFFECTS (Web Audio API)
// ==========================================================================
let audioCtx = null;

function initAudio() {
  if (window.hasInitializedAudioListener) return;
  window.hasInitializedAudioListener = true;
  // Lazily initialized on first user interaction to comply with browser policy
  document.body.addEventListener('click', () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }, { once: true });
}

function playSound(type) {
  if (!audioCtx) return;
  
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    const now = audioCtx.currentTime;
    
    if (type === 'success') {
      // High-pitched double beep
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880, now + 0.08); // A5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'click') {
      // Quiet pop
      osc.frequency.setValueAtTime(330, now); // E4
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === 'alert') {
      // Double warning chime
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now); // A3
      osc.frequency.setValueAtTime(293.66, now + 0.12); // D4
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'info') {
      // Soft ping
      osc.frequency.setValueAtTime(659.25, now); // E5
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  } catch (e) {
    console.error("Audio Synthesis error: ", e);
  }
}

// ==========================================================================
// 3. INTERFACE PANE SWITCHING
// ==========================================================================
function initViewToggle() {
  const toggle = document.getElementById('interface-toggle');
  const fanSection = document.getElementById('fan-interface-section');
  const opsSection = document.getElementById('ops-interface-section');
  
  toggle.addEventListener('change', (e) => {
    playSound('click');
    if (e.target.checked) {
      // Show Ops Dashboard
      opsSection.classList.remove('hidden');
      fanSection.classList.add('hidden');
    } else {
      // Show Fan App Mockup
      fanSection.classList.remove('hidden');
      opsSection.classList.add('hidden');
    }
  });
}

// ==========================================================================
// 3B. THEME STYLE TOGGLE (GLASS VS SOLID DESIGN)
// ==========================================================================
function initThemeToggle() {
  const themeBtn = document.getElementById('theme-style-toggle');
  const label = themeBtn.querySelector('span');
  const icon = themeBtn.querySelector('i');
  
  // Load saved theme from storage
  const savedTheme = localStorage.getItem('theme-design') || 'glass';
  if (savedTheme === 'solid') {
    document.body.classList.add('theme-solid');
    label.textContent = "Glass Theme";
    icon.className = "fa-solid fa-gem";
  } else {
    document.body.classList.remove('theme-solid');
    label.textContent = "Solid Theme";
    icon.className = "fa-solid fa-wand-magic-sparkles";
  }
  
  themeBtn.addEventListener('click', () => {
    playSound('click');
    const isSolid = document.body.classList.toggle('theme-solid');
    if (isSolid) {
      localStorage.setItem('theme-design', 'solid');
      label.textContent = "Glass Theme";
      icon.className = "fa-solid fa-gem";
    } else {
      localStorage.setItem('theme-design', 'glass');
      label.textContent = "Solid Theme";
      icon.className = "fa-solid fa-wand-magic-sparkles";
    }
  });
}

// ==========================================================================
// 4. GENAI MULTILINGUAL ASSISTANT & LOCAL NLP ENGINE
// ==========================================================================
const TRANSLATION_MATRIX = {
  en: {
    welcome: "Hello! I am your AI assistant for the World Cup 2026. Ask me for accessibility routes, restroom wait times, quick food options, or eco-friendly transport back home!",
    placeholder: "Type a question in any language...",
    status: "GenAI Online • Multilingual",
    invalid: "I'm not sure how to assist with that yet. Try asking 'Toilet wait times', 'Accessible route', or 'Green transit'!",
    toilet: "The restroom near Section 104 currently has an 8-minute wait, while the one at Section 118 has a 2-minute wait. I recommend Section 118.",
    a11y: "Wheelchair accessibility route activated. The elevator is located in the west concourse near Section 140. Route path highlighted on map.",
    food: "Concession 1 (Burgers, Sec 104) queue time is 15 minutes. Concession 2 (Hotdogs, Sec 130) queue is only 4 minutes. I suggest Concession 2.",
    transit: "Metro North is running every 5 mins. However, you can save 2.4kg of CO2 and skip traffic by taking the Metro West line from Gate D. Green route highlighted."
  },
  es: {
    welcome: "¡Hola! Soy tu asistente de IA para la Copa Mundial 2026. ¡Pregúntame sobre rutas accesibles, tiempos de espera en baños, comida rápida o transporte ecológico!",
    placeholder: "Escribe una pregunta en cualquier idioma...",
    status: "GenAI en línea • Multilingüe",
    invalid: "No estoy seguro de cómo ayudar con eso. ¡Intente preguntar por 'tiempos de espera en el baño', 'ruta accesible' o 'tránsito ecológico'!",
    toilet: "El baño cerca de la Sección 104 tiene 8 minutos de espera, mientras que el de la Sección 118 solo tiene 2 minutos. Te recomiendo la Sección 118.",
    a11y: "Ruta de accesibilidad para silla de ruedas activa. El ascensor está en el pasillo oeste cerca de la Sección 140. Ruta marcada en el mapa.",
    food: "Concesión 1 (Hamburguesas, Sec 104) tiene 15 minutos de fila. Concesión 2 (Perritos, Sec 130) tiene solo 4 minutos. Te sugiero la Concesión 2.",
    transit: "El Metro del Norte pasa cada 5 min. Pero puedes ahorrar 2.4kg de CO2 y evitar tráfico tomando la Línea Oeste del Metro desde la Puerta D. Ruta verde resaltada."
  },
  fr: {
    welcome: "Bonjour! Je suis votre assistant IA pour la Coupe du Monde 2026. Posez-moi des questions sur l'accessibilité, l'attente aux toilettes ou les transports verts!",
    placeholder: "Posez votre question...",
    status: "IA en ligne • Multilingue",
    invalid: "Désolé, je ne comprends pas. Demandez-moi 'attente toilettes', 'itinéraire accessible' ou 'transport écologique'!",
    toilet: "Les toilettes de la Section 104 ont 8 minutes d'attente. Celles de la Section 118 ont seulement 2 minutes. Je recommande la Section 118.",
    a11y: "Itinéraire accessible activé. L'ascenseur est situé dans le hall ouest près de la Section 140. Chemin tracé sur la carte.",
    food: "Le stand Concession 1 (Hamburgers, Sec 104) a 15 minutes d'attente. Concession 2 (Hot-dogs, Sec 130) a seulement 4 minutes. Optez pour Concession 2.",
    transit: "Le Métro Nord circule toutes les 5 min. Économisez 2.4kg de CO2 et évitez les embouteillages en prenant la ligne Métro Ouest à la Porte D. Chemin vert activé."
  },
  ar: {
    welcome: "مرحباً! أنا مساعد الذكاء الاصطناعي لكأس العالم 2026. اسألني عن مسارات ذوي الاحتياجات الخاصة، أوقات انتظار دورات المياه، أو خيارات النقل الأخضر!",
    placeholder: "اكتب سؤالك بأي لغة...",
    status: "الذكاء الاصطناعي نشط • متعدد اللغات",
    invalid: "عذراً، لم أفهم السؤال. جرب الاستفسار عن 'أوقات انتظار الحمامات'، 'مسار الكراسي المتحركة'، أو 'النقل الأخضر'!",
    toilet: "دورة المياه القريبة من قسم 104 بها انتظار 8 دقائق، بينما قسم 118 بها دقيقتان فقط. أنصحك بالذهاب إلى قسم 118.",
    a11y: "تم تفعيل مسار ذوي الاحتياجات الخاصة. المصعد يقع في البهو الغربي بالقرب من قسم 140. تم توضيح المسار على الخريطة.",
    food: "منفذ البيع 1 (برجر، قسم 104) وقت الانتظار 15 دقيقة. منفذ 2 (هوت دوج، قسم 130) الانتظار 4 دقائق فقط. أنصحك بالمنفذ 2.",
    transit: "مترو الشمال يعمل كل 5 دقائق. ومع ذلك، يمكنك توفير 2.4 كجم من غاز CO2 وتجنب الزحام عبر ركوب مترو الغرب من البوابة D. تم تمييز المسار الأخضر."
  },
  de: {
    welcome: "Hallo! Ich bin Ihr KI-Assistent für die WM 2026. Fragen Sie mich nach barrierefreien Wegen, Wartezeiten an den WCs oder umweltfreundlichen Routen!",
    placeholder: "Stellen Sie eine Frage...",
    status: "KI Online • Mehrsprachig",
    invalid: "Ich bin mir nicht sicher. Fragen Sie nach 'Wartezeit Toilette', 'barrierefreier Weg' oder 'umweltfreundliche Route'!",
    toilet: "Das WC bei Sektor 104 hat 8 Minuten Wartezeit, bei Sektor 118 sind es nur 2 Minuten. Ich empfehle Sektor 118.",
    a11y: "Barrierefreie Route aktiviert. Der Aufzug befindet sich im westlichen Korridor bei Sektor 140. Route auf dem Plan markiert.",
    food: "Der Stand Concession 1 (Burger, Sekt 104) hat 15 Min Wartezeit. Concession 2 (Hotdogs, Sekt 130) hat nur 4 Min. Ich empfehle Concession 2.",
    transit: "Metro Nord fährt alle 5 Min. Sie können jedoch 2,4 kg CO2 sparen und Staus umgehen, indem Sie die Metro West ab Tor D nehmen. Grüne Route markiert."
  },
  pt: {
    welcome: "Olá! Sou o seu assistente de IA para a Copa do Mundo 2026. Pergunte-me sobre rotas acessíveis, tempos de espera em banheiros, comida rápida ou transporte ecológico!",
    placeholder: "Digite uma pergunta em qualquer idioma...",
    status: "IA Online • Multilingue",
    invalid: "Não tenho certeza de como ajudar com isso. Tente perguntar sobre 'tempos de espera em banheiros', 'rota acessível' ou 'transporte ecológico'!",
    toilet: "O banheiro perto da Seção 104 tem 8 minutos de espera, enquanto o da Seção 118 tem apenas 2 minutos. Recomendo a Seção 118.",
    a11y: "Rota de acessibilidade ativada. O elevador fica no saguão oeste perto da Seção 140. Rota destacada no mapa.",
    food: "A fila da Concessão 1 (Burgers, Sec 104) é de 15 minutos. A da Concessão 2 (Cachorro-quente, Sec 130) é de apenas 4 minutos. Sugiro a Concessão 2.",
    transit: "O Metro Norte está operando a cada 5 min. Mas você pode economizar 2.4kg de CO2 pegando o Metro Oeste no Portão D. Rota verde destacada."
  },
  ja: {
    welcome: "こんにちは！2026年ワールドカップのAIアシスタントです。バリアフリールート、トイレの待ち時間、フードスタンド、または環境に優しい帰宅方法についてご質問ください！",
    placeholder: "何でも質問してください...",
    status: "AI オンライン • 多言語対応",
    invalid: "お役に立てず申し訳ありません。'トイレの待ち時間'、'バリアフリールート'、または'エコルート'とお尋ねください。",
    toilet: "セクション104近くのトイレの待ち時間は8分ですが、セクション118はわずか2分です。セクション118をお勧めします。",
    a11y: "車椅子用バリアフリールートを有効にしました。エレベーターはセクション140近くの西コンコースにあります。マップ上にルートを表示しています。",
    food: "売店1（ハンバーガー、セクション104）の待ち時間は15分です。売店2（ホットドッグ、セクション130）の待ち時間はわずか4分です。売店2をお勧めします。",
    transit: "メトロノース線は5分間隔で運行しています。しかし、ゲートDからメトロウェスト線を利用すると、2.4kg of CO2を削減し、渋滞を回避できます。エコルートを表示しています。"
  }
};

let voiceSpeechEnabled = false;

function initFanAssistant() {
  const select = document.getElementById('fan-language-select');
  const chatInput = document.getElementById('fan-chat-input');
  const chatLog = document.getElementById('fan-chat-log');
  const chatForm = document.getElementById('fan-chat-form');
  const aiStatus = document.getElementById('ai-status-text');
  const speechBtn = document.getElementById('speech-toggle-btn');
  const speechIcon = document.getElementById('speech-icon');
  
  // Quick Chips
  const chipRestroom = document.getElementById('chip-restroom');
  const chipRoute = document.getElementById('chip-route');
  const chipConcession = document.getElementById('chip-concession');
  const chipTransit = document.getElementById('chip-transit');

  // Change language UI strings
  select.addEventListener('change', (e) => {
    const lang = e.target.value;
    playSound('click');
    
    // Update input placeholder and status
    chatInput.placeholder = TRANSLATION_MATRIX[lang].placeholder;
    aiStatus.textContent = TRANSLATION_MATRIX[lang].status;
    
    // Clean chat and reset welcome
    chatLog.textContent = "";
    const welcomeDiv = document.createElement("div");
    welcomeDiv.className = "chat-message bot-message";
    const welcomeP = document.createElement("p");
    welcomeP.textContent = TRANSLATION_MATRIX[lang].welcome;
    welcomeDiv.appendChild(welcomeP);
    chatLog.appendChild(welcomeDiv);
    
    // Speak welcome message if voice is enabled
    if (voiceSpeechEnabled) {
      speakAI(TRANSLATION_MATRIX[lang].welcome, lang);
    }
    
    // Translate Quick Chips text
    if (lang === 'es') {
      chipRestroom.textContent = "🚻 Esperas en baño";
      chipRoute.textContent = "♿ Ruta accesible Sec 108";
      chipConcession.textContent = "🍔 Comida rápida";
      chipTransit.textContent = "🌱 Tránsito verde centro";
    } else if (lang === 'fr') {
      chipRestroom.textContent = "🚻 Attente toilettes";
      chipRoute.textContent = "♿ Itinéraire accessible";
      chipConcession.textContent = "🍔 Stand rapide";
      chipTransit.textContent = "🌱 Transport vert";
    } else if (lang === 'ar') {
      chipRestroom.textContent = "🚻 انتظار الحمامات";
      chipRoute.textContent = "♿ مسار الكراسي المتحركة";
      chipConcession.textContent = "🍔 أسرع مطعم";
      chipTransit.textContent = "🌱 مسار بيئي";
    } else if (lang === 'de') {
      chipRestroom.textContent = "🚻 WC Wartezeit?";
      chipRoute.textContent = "♿ Barrierefrei Sekt 108";
      chipConcession.textContent = "🍔 Schnellster Imbiss?";
      chipTransit.textContent = "🌱 Umweltfreundliche Route";
    } else if (lang === 'pt') {
      chipRestroom.textContent = "🚻 Filas de banheiro?";
      chipRoute.textContent = "♿ Rota acessível Sec 108";
      chipConcession.textContent = "🍔 Comida rápida?";
      chipTransit.textContent = "🌱 Trânsito ecológico?";
    } else if (lang === 'ja') {
      chipRestroom.textContent = "🚻 トイレの待ち時間は？";
      chipRoute.textContent = "♿ セクション108へのルート";
      chipConcession.textContent = "🍔 一番早いフードスタンド";
      chipTransit.textContent = "🌱 中心部へのエコルート";
    } else {
      chipRestroom.textContent = "🚻 Toilet wait times?";
      chipRoute.textContent = "♿ Accessible route to Sec 108";
      chipConcession.textContent = "🍔 Quickest food stand?";
      chipTransit.textContent = "🌱 Green route to downtown?";
    }
  });

  // Toggle Voice Read-back (TTS)
  speechBtn.addEventListener('click', () => {
    voiceSpeechEnabled = !voiceSpeechEnabled;
    playSound('click');
    if (voiceSpeechEnabled) {
      speechIcon.className = "fa-solid fa-volume-high";
      speechBtn.style.color = "var(--color-purple)";
      speechBtn.setAttribute('data-tooltip', 'Mute Read-back');
      // Speak quick confirmation
      speakAI("Voice feedback active", "en");
    } else {
      speechIcon.className = "fa-solid fa-volume-xmark";
      speechBtn.style.color = "var(--text-secondary)";
      speechBtn.setAttribute('data-tooltip', 'Voice Read-back');
      // Cancel speech
      window.speechSynthesis.cancel();
    }
  });

  // Form Submit Action
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserQuery(chatInput.value);
    chatInput.value = '';
  });

  // Chip Clicks
  chipRestroom.addEventListener('click', () => handleUserQuery(chipRestroom.textContent, 'toilet'));
  chipRoute.addEventListener('click', () => handleUserQuery(chipRoute.textContent, 'a11y'));
  chipConcession.addEventListener('click', () => handleUserQuery(chipConcession.textContent, 'food'));
  chipTransit.addEventListener('click', () => handleUserQuery(chipTransit.textContent, 'transit'));
}

// Handle chatbot query
function handleUserQuery(text, forcedIntent = null) {
  if (!text.trim()) return;
  
  playSound('click');
  const lang = document.getElementById('fan-language-select').value;
  const chatLog = document.getElementById('fan-chat-log');
  
  // Append User message
  appendChatMessage(text, 'user');
  
  // Trigger loading state briefly
  const botLoader = document.createElement('div');
  botLoader.className = 'chat-message bot-message bot-typing';
  const loadSpan = document.createElement("span");
  loadSpan.className = "animate-pulse";
  loadSpan.textContent = "Thinking...";
  botLoader.appendChild(loadSpan);
  chatLog.appendChild(botLoader);
  chatLog.scrollTop = chatLog.scrollHeight;
  
  setTimeout(() => {
    // Remove loader
    botLoader.remove();
    
    // Parse Intent
    let intent = forcedIntent || detectIntent(text);
    let reply = TRANSLATION_MATRIX[lang][intent];
    
    // Append Bot message
    appendChatMessage(reply, 'bot');
    
    // Execute map visual triggers based on intent
    executeMapVisualAction(intent);
    
    // Speak aloud if voice enabled
    if (voiceSpeechEnabled) {
      speakAI(reply, lang);
    }
  }, 600);
}

function appendChatMessage(text, sender) {
  const chatLog = document.getElementById('fan-chat-log');
  const msg = document.createElement('div');
  msg.className = `chat-message ${sender}-message`;
  const p = document.createElement('p');
  p.textContent = text;
  msg.appendChild(p);
  chatLog.appendChild(msg);
  chatLog.scrollTop = chatLog.scrollHeight;
}

// NLP Keyword Matching
function detectIntent(text) {
  const raw = text.toLowerCase();
  
  // Toilet keywords
  if (raw.includes('toilet') || raw.includes('bathroom') || raw.includes('restroom') || raw.includes('baño') || raw.includes('wc') || raw.includes('toilette') || raw.includes('حمام') || raw.includes('دورة') || raw.includes('banheiro') || raw.includes('トイレ') || raw.includes('お手洗い')) {
    return 'toilet';
  }
  // Accessibility keywords
  if (raw.includes('wheelchair') || raw.includes('access') || raw.includes('ramp') || raw.includes('elevator') || raw.includes('a11y') || raw.includes('silla') || raw.includes('handicap') || raw.includes('موقع') || raw.includes('مصعد') || raw.includes('rollstuhl') || raw.includes('acess') || raw.includes('cadeira') || raw.includes('バリアフリー') || raw.includes('車椅子') || raw.includes('エレベーター') || raw.includes('スロープ')) {
    return 'a11y';
  }
  // Food keywords
  if (raw.includes('food') || raw.includes('eat') || raw.includes('concession') || raw.includes('burger') || raw.includes('hotdog') || raw.includes('comida') || raw.includes('faim') || raw.includes('أكل') || raw.includes('essen') || raw.includes('hunger') || raw.includes('aliment') || raw.includes('フード') || raw.includes('バーガー') || raw.includes('食べ物')) {
    return 'food';
  }
  // Transit keywords
  if (raw.includes('transit') || raw.includes('green') || raw.includes('metro') || raw.includes('bus') || raw.includes('carbon') || raw.includes('eco') || raw.includes('downtown') || raw.includes('نقل') || raw.includes('بيئ') || raw.includes('ônibus') || raw.includes('メトロ') || raw.includes('バス') || raw.includes('電車')) {
    return 'transit';
  }
  
  return 'invalid';
}

// Speak AI Response using native SpeechSynthesis
function speakAI(text, langCode) {
  if (!('speechSynthesis' in window)) return;
  
  window.speechSynthesis.cancel(); // cancel current speech
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Set voice locale
  const langLocales = {
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
    ar: 'ar-SA',
    de: 'de-DE',
    pt: 'pt-PT',
    ja: 'ja-JP'
  };
  utterance.lang = langLocales[langCode] || 'en-US';
  
  // Try to find matching voice on system
  const voices = window.speechSynthesis.getVoices();
  const matchingVoice = voices.find(voice => voice.lang.startsWith(utterance.lang));
  if (matchingVoice) utterance.voice = matchingVoice;
  
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  
  window.speechSynthesis.speak(utterance);
}

// Trigger Map Highlights
function executeMapVisualAction(intent) {
  // Clear other route paths first
  const paths = document.querySelectorAll('.nav-route-path');
  paths.forEach(p => p.classList.remove('active'));
  
  if (intent === 'a11y') {
    // Activate Accessibility route
    const a11yRoute = document.getElementById('route-a11y-lift');
    if (a11yRoute) a11yRoute.classList.add('active');
    
    // Highlight Section and Lift dots
    flashMapElement('accessibility-lift-1');
  } else if (intent === 'toilet') {
    // Highlight toilet dots
    flashMapElement('restroom-2');
  } else if (intent === 'food') {
    // Highlight concessions
    flashMapElement('concession-2');
  } else if (intent === 'transit') {
    // Highlight metro
    const transitRoute = document.getElementById('route-metro-gate-b');
    if (transitRoute) transitRoute.classList.add('active');
  }
}

function flashMapElement(id) {
  const el = document.getElementById(id);
  if (!el) return;
  
  el.style.transform = 'scale(1.5)';
  setTimeout(() => {
    el.style.transform = '';
  }, 1500);
}

// ==========================================================================
// 5. INTERACTIVE SVG MAP & TOOLTIPS
// ==========================================================================
const MAP_METRICS_DB = {
  'gate-a': { title: 'Gate A (North)', wait: '4 mins', flow: '85/min', status: 'Normal flow, smooth queue.' },
  'gate-b': { title: 'Gate B (East)', wait: '14 mins', flow: '180/min', status: 'Moderate queue. Directing some fans to Gate C.' },
  'gate-c': { title: 'Gate C (South)', wait: '3 mins', flow: '50/min', status: 'Very light flow, recommended entry.' },
  'gate-d': { title: 'Gate D (West)', wait: '5 mins', flow: '90/min', status: 'Normal flow, green metro transit shuttles arriving.' },
  
  'station-metro-north': { title: 'Metro North Hub', wait: '5 mins', flow: '2,800/hr', status: 'Trains arriving every 4 mins. Capacity at 52%.' },
  'station-bus-west': { title: 'Bus West Shuttle Terminal', wait: '8 mins', flow: '1,200/hr', status: 'Eco-shuttles to center running on schedule.' },
  'station-rideshare-east': { title: 'Rideshare Parking Lot G', wait: '12 mins', flow: '450/hr', status: 'Active zones. Drivers queued.' },
  'station-train-south': { title: 'Parking South Terminal', wait: '2 mins', flow: '800/hr', status: 'Free shuttle trains operational.' },
  
  'concession-1': { title: 'Concession Stand 1 (Burgers)', wait: '15 mins', flow: 'High', status: 'Located near Section 104. Long queues due to lunch rush.' },
  'concession-2': { title: 'Concession Stand 2 (Hotdogs)', wait: '4 mins', flow: 'Low', status: 'Located near Section 130. Fast service.' },
  'restroom-1': { title: 'Restroom North-West', wait: '9 mins', flow: 'Moderate', status: 'Queue line is active. 6 active stalls.' },
  'restroom-2': { title: 'Restroom South-East', wait: '2 mins', flow: 'Low', status: 'No wait times. 8 active stalls.' },
  'accessibility-lift-1': { title: 'Accessibility Lift & Ramp B', wait: '0 mins', flow: 'Clear', status: 'Operational. Connects West concourse directly to Row F.' }
};

function initMapInteractivity() {
  const tooltip = document.getElementById('map-tooltip');
  const tTitle = document.getElementById('tooltip-title');
  const tContent = document.getElementById('tooltip-content');
  const container = document.querySelector('.map-container');
  
  // Interactive nodes
  const interactiveElements = document.querySelectorAll('.interactive-element');
  
  interactiveElements.forEach(el => {
    // Show Tooltip on Mouse Move
    el.addEventListener('mousemove', (e) => {
      const id = el.id;
      const data = MAP_METRICS_DB[id];
      if (!data) return;
      
      tTitle.textContent = data.title;
      tContent.textContent = "";
      const strongWait = document.createElement("strong");
      strongWait.textContent = "Wait time: ";
      const waitVal = document.createTextNode(data.wait);
      const br = document.createElement("br");
      const strongStatus = document.createElement("strong");
      strongStatus.textContent = "Status: ";
      const statusVal = document.createTextNode(data.status);
      tContent.appendChild(strongWait);
      tContent.appendChild(waitVal);
      tContent.appendChild(br);
      tContent.appendChild(strongStatus);
      tContent.appendChild(statusVal);
      
      // Calculate coordinates relative to map container
      const containerRect = container.getBoundingClientRect();
      const x = e.clientX - containerRect.left + 15;
      const y = e.clientY - containerRect.top + 15;
      
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
      tooltip.classList.remove('hidden');
      tooltip.setAttribute('aria-hidden', 'false');
    });
    
    // Hide Tooltip on Mouse Leave
    el.addEventListener('mouseleave', () => {
      tooltip.classList.add('hidden');
      tooltip.setAttribute('aria-hidden', 'true');
    });
    
    // Click action: trigger interactive popovers or highlights
    el.addEventListener('click', () => {
      playSound('info');
      const id = el.id;
      const data = MAP_METRICS_DB[id];
      if (!data) return;
      
      // If clicking from Fan view context, suggest routing
      if (document.getElementById('interface-toggle').checked === false) {
        // We are in fan view mode, click details can trigger AI chat feedback!
        const chatInput = document.getElementById('fan-chat-input');
        chatInput.value = `Tell me more about ${data.title}`;
        handleUserQuery(chatInput.value);
        chatInput.value = '';
      }
    });

    // Keyboard keydown action (Enter or Space)
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (typeof el.click === 'function') {
          el.click();
        } else {
          const clickEvt = new MouseEvent('click', { bubbles: true, cancelable: true });
          el.dispatchEvent(clickEvt);
        }
      }
    });
  });
}

// ==========================================================================
// 6. SCENARIO SIMULATOR
// ==========================================================================
const SCENARIOS = {
  default: {
    alertTitle: "Normal Operations",
    alertText: "All stadium parameters within nominal boundaries. Generative AI monitoring crowd density, queues, and regional weather feeds.",
    reasoning: "Current inflow distributed evenly. Local weather is clear. Metro operation running at standard 5-minute headways. Carbon efficiency score at 92% of target.",
    gateWait: "8 mins",
    metroFlow: "12,500/hr",
    concourseDensity: 'density-low'
  },
  rain: {
    alertTitle: "HEAVY DOWNPOUR WARNING",
    alertText: "Localized convective rain cells directly overhead. High risk of queue delays at uncovered entrances (Gate B, Gate A).",
    reasoning: "GenAI RECOMMENDATION: Deploy shelter overhead canopies at Gates A and B. Send push alerts to stadium app: 'Rain alert - Fans advised to seek shelter under inner concourse rings'. Increase ventilation in food courts. Divert metro shuttle buses closer to covered exit Gate C.",
    gateWait: "18 mins",
    metroFlow: "14,800/hr",
    concourseDensity: 'density-high'
  },
  metro: {
    alertTitle: "METRO SIGNAL FAILURE DELAY",
    alertText: "Metro North line reported power grid delay. Metro trains suspended temporarily. Expected resolution: 45 minutes.",
    reasoning: "GenAI DECISION SUPPORT: Reroute exiting fans immediately. De-emphasize Metro North station icons on Stadium App. Increase shuttle bus counts at Bus West from 12 to 24 units/hr. Highlight Rideshare East lot routes as secondary green backup. Active volunteers dispatched to Metro North turnstiles to assist crowd.",
    gateWait: "24 mins",
    metroFlow: "1,200/hr",
    concourseDensity: 'density-med'
  },
  surge: {
    alertTitle: "GATE B CROWD SURGE ALERT",
    alertText: "Concourse congestion at Gate B. Queue wait exceeds 30 minutes due to bulk security screening constraints.",
    reasoning: "GenAI DECISION SUPPORT: Push app notifications to fans inside Sector 110-120: 'Gate B is highly congested. Alternative exit Gate C is clear (2m wait)'. Activate dynamic arrow signage in Sector 120 concourse towards Gate C. Dispatch 4 guest relation volunteers to Gate B queue lines.",
    gateWait: "28 mins",
    metroFlow: "12,500/hr",
    concourseDensity: 'density-high'
  },
  heat: {
    alertTitle: "EXTREME TEMPERATURE ADVISORY",
    alertText: "Wet-bulb globe temperature reaches 34°C. High risk of fan heat exhaustion. High loading on concourse cooling units.",
    reasoning: "GenAI LOGISTICS PLAN: Establish 4 hydration volunteer posts at main gates. Concession kiosks 1 and 2 to distribute free cooling towels. Broadcast health advisory in stadium app: 'Stay hydrated. Misting zones are available near Section 104 & 130.' Medics dispatched to Section 108/Row F.",
    gateWait: "9 mins",
    metroFlow: "11,000/hr",
    concourseDensity: 'density-low'
  }
};

function initSimulator() {
  const rainBtn = document.getElementById('sim-rain-btn');
  const metroBtn = document.getElementById('sim-metro-btn');
  const surgeBtn = document.getElementById('sim-gate-btn');
  const heatBtn = document.getElementById('sim-heat-btn');
  const resetBtn = document.getElementById('reset-sim-btn');
  
  // AI Ops assistant input
  const opsQueryBtn = document.getElementById('ops-query-btn');
  const opsQueryInput = document.getElementById('ops-ai-query');
  const opsResponseBox = document.getElementById('ops-response-box');
  const opsResponseText = document.getElementById('ops-response-text');

  // Trigger Rain Scenario
  rainBtn.addEventListener('click', () => {
    setActiveScenario(rainBtn, 'rain');
    applyScenarioImpacts('rain');
  });

  // Trigger Metro Failure
  metroBtn.addEventListener('click', () => {
    setActiveScenario(metroBtn, 'metro');
    applyScenarioImpacts('metro');
  });

  // Trigger Gate Surge
  surgeBtn.addEventListener('click', () => {
    setActiveScenario(surgeBtn, 'surge');
    applyScenarioImpacts('surge');
  });

  // Trigger Heat Advisory
  heatBtn.addEventListener('click', () => {
    setActiveScenario(heatBtn, 'heat');
    applyScenarioImpacts('heat');
  });

  // Reset
  resetBtn.addEventListener('click', () => {
    setActiveScenario(null, 'default');
    applyScenarioImpacts('default');
  });
  
  // Ops Query Assistant
  opsQueryBtn.addEventListener('click', () => {
    const query = opsQueryInput.value.trim();
    if (!query) return;
    
    playSound('info');
    opsResponseBox.classList.remove('hidden');
    opsResponseText.textContent = "Analyzing query based on current stadium metrics...";
    
    // Simulate AI summary reply
    setTimeout(() => {
      let activeScenarioBtn = document.querySelector('.btn-scenario.active');
      let scenario = activeScenarioBtn ? activeScenarioBtn.id.replace('sim-', '').replace('-btn', '') : 'default';
      
      const raw = query.toLowerCase();
      let topic = 'default';
      
      if (raw.includes('gate') || raw.includes('queue') || raw.includes('line') || raw.includes('wait') || raw.includes('bottleneck') || raw.includes('security')) {
        topic = 'gates';
      } else if (raw.includes('metro') || raw.includes('transit') || raw.includes('bus') || raw.includes('train') || raw.includes('rideshare') || raw.includes('transport') || raw.includes('shuttle')) {
        topic = 'transit';
      } else if (raw.includes('weather') || raw.includes('rain') || raw.includes('downpour') || raw.includes('heat') || raw.includes('temp') || raw.includes('degree') || raw.includes('hot') || raw.includes('advisory') || raw.includes('sun')) {
        topic = 'weather';
      } else if (raw.includes('concession') || raw.includes('food') || raw.includes('eat') || raw.includes('restroom') || raw.includes('bathroom') || raw.includes('toilet') || raw.includes('water') || raw.includes('drink') || raw.includes('burger') || raw.includes('wc')) {
        topic = 'concessions';
      } else if (raw.includes('incident') || raw.includes('medical') || raw.includes('volunteer') || raw.includes('emergency') || raw.includes('help') || raw.includes('dispatch') || raw.includes('safety')) {
        topic = 'incidents';
      } else if (raw.includes('eco') || raw.includes('carbon') || raw.includes('offset') || raw.includes('green') || raw.includes('recycle')) {
        topic = 'eco';
      }

      let answer = "";
      
      if (topic === 'gates') {
        if (scenario === 'rain') {
          answer = "Gates A & B queue wait times are elevated (14 mins and 12 mins) due to slow scanning in heavy rain. Gate C is at 5 mins. Recommend routing fans to Gate C.";
        } else if (scenario === 'metro') {
          answer = "Due to the Metro shutdown, Gate A is blocked. Security lines at Gate A are closed. Commuters are being diverted to Gates B and C. Gates C and D remain under 5 minutes.";
        } else if (scenario === 'surge') {
          answer = "Gate B is experiencing a severe bottleneck surge (42 mins wait). Gates A, C, and D are running smoothly (under 5 mins). Recommend dispatching volunteer squads to assist and divert fans to Gate C.";
        } else if (scenario === 'heat') {
          answer = "Under extreme heat, gate security lines are stable (under 8 mins), but fans are showing fatigue. Suggest prioritizing entry speeds at Gate B and C to minimize outdoor exposure.";
        } else {
          answer = "All gates (A, B, C, D) are running optimally with wait times under 5 minutes. Security flows are fast.";
        }
      } else if (topic === 'transit') {
        if (scenario === 'rain') {
          answer = "Metro North is running on schedule (5m wait). Bus lines are active, but wet pathways slow down boarding. Advise transit monitors to keep bus queues undercover.";
        } else if (scenario === 'metro') {
          answer = "Metro North line is fully down (grid failure, 45m delay). 12 supplementary shuttle buses have been dispatched from Depot West to Gate D to absorb the outflow.";
        } else if (scenario === 'surge') {
          answer = "Transit lines are normal. Metro North (5m wait) and Bus West (8m wait) are processing crowds normally.";
        } else if (scenario === 'heat') {
          answer = "Metro North and Bus West are running at normal schedules. However, transit queues are warm. Misting fans have been active at the Metro terminal.";
        } else {
          answer = "All transportation networks are green. Metro North is operating at 5m headways. Bus West and Rideshare East have low queues.";
        }
      } else if (topic === 'weather') {
        if (scenario === 'rain') {
          answer = "Active heavy downpour detected. Total rainfall is 12mm/hr. Stadium roof canopies are closed. Concourse shelters are operating at high density.";
        } else if (scenario === 'metro') {
          answer = "Weather is clear and temperate (68°F). No active weather warnings.";
        } else if (scenario === 'surge') {
          answer = "Weather is clear and temperate (70°F). No active weather warnings.";
        } else if (scenario === 'heat') {
          answer = "Extreme Heat Warning active (95°F / 35°C). Concourse temperatures are high. Dynamic hydration protocols are in effect. Misting fans running at capacity.";
        } else {
          answer = "Weather is clear and sunny (72°F / 22°C). Humidity is at 45%. Perfect match conditions.";
        }
      } else if (topic === 'concessions') {
        if (scenario === 'rain') {
          answer = "Due to rain, indoor food courts (Concessions 1 and 2) are experiencing high traffic (15m and 12m waits respectively) as fans seek shelter.";
        } else if (scenario === 'metro') {
          answer = "Concessions queues are stable. Concession 1 (Burger) has a 15m wait, Concession 2 (Hotdogs) has a 4m wait. Restrooms: Sec 104 (8m), Sec 118 (2m).";
        } else if (scenario === 'surge') {
          answer = "Concessions queues are normal. Restrooms are operating at standard capacity. Recommend fans use restrooms near Section 118 (2m wait).";
        } else if (scenario === 'heat') {
          answer = "Concourse hydration cart queues are at 18 minutes. Beverage sales have surged by 65%. Emergency water distribution points have been established near Sec 104 and 130.";
        } else {
          answer = "Concessions queues are normal. Restroom wait times: Sec 104 (8 mins), Sec 118 (2 mins). Food wait times: Concession 1 (15 mins), Concession 2 (4 mins).";
        }
      } else if (topic === 'incidents') {
        if (scenario === 'rain') {
          answer = "Active weather protocol. Volunteers are stationed at entrances to hand out emergency rain gear and manage wet flooring slips. 2 minor slip incidents reported.";
        } else if (scenario === 'metro') {
          answer = "Volunteers have been dispatched to Gate A and Metro terminal to coordinate bus boarding and direct stranded fans.";
        } else if (scenario === 'surge') {
          answer = "Gate B surge is active. Volunteers have been successfully dispatched to set up queuing barriers and guide fans to Gate C.";
        } else if (scenario === 'heat') {
          answer = "Extreme heat medical warning. 1 active medical case reported in Section 108 (heat exhaustion). First-aid teams have been dispatched.";
        } else {
          answer = "All systems clear. 0 critical safety incidents active. Incident queue is clear.";
        }
      } else if (topic === 'eco') {
        answer = "Stadium carbon offset is at 4.8 tons saved. Eco-Quest matches show high fan recycling rates. Trash concourses are being monitored.";
      } else {
        if (scenario === 'rain') {
          answer = "Our live sensors show outdoor pathways are wet. All roof canopies are closed. AI recommendations: We should hold transit buses closer to Gate C and dispatch volunteers with emergency ponchos to Gate B queue lines immediately.";
        } else if (scenario === 'metro') {
          answer = "Metro North grid failure. Commuter flow has stalled. Transit backup plans are active. 12 additional clean-fuel shuttle buses are currently leaving Depot West toward Gate D to absorb the passenger load.";
        } else if (scenario === 'surge') {
          answer = "Gate B queue overflow detected. Screenings are taking 3 minutes per passenger. Dynamic route guidance has been pushed to the Fan App to re-route incoming users to Gate C (wait time: 3m).";
        } else if (scenario === 'heat') {
          answer = "Extreme heat warning active. Concourse water queue wait times are at 18 mins. Recommendation: Open auxiliary hydration carts at Gate A/D, distribute cooling kits, and monitor Section 112 medical report.";
        } else {
          answer = "Stadium status is normal. 64,250 attendees seated. Security flows at Gates A, C, and D are under 5 minutes. No active bottleneck threats predicted for the next 30 minutes.";
        }
      }
      
      opsResponseText.textContent = answer;
    }, 800);
  });
}

function setActiveScenario(button, type) {
  // Clear active buttons
  const buttons = document.querySelectorAll('.btn-scenario');
  buttons.forEach(b => b.classList.remove('active'));
  
  if (button) {
    button.classList.add('active');
    playSound('alert');
  } else {
    playSound('success');
  }
  
  // Set AI recommendations layout
  const alertWrapper = document.querySelector('.rec-alert-wrapper');
  alertWrapper.className = "rec-alert-wrapper"; // Reset
  
  if (type === 'rain') {
    alertWrapper.classList.add('alert-warning');
  } else if (type === 'metro') {
    alertWrapper.classList.add('alert-danger');
  } else if (type === 'surge') {
    alertWrapper.classList.add('alert-danger');
  } else if (type === 'heat') {
    alertWrapper.classList.add('alert-warning');
  }
  
  const scData = SCENARIOS[type];
  document.getElementById('rec-alert-title').textContent = scData.alertTitle;
  document.getElementById('rec-alert-text').textContent = scData.alertText;
  const recReasoningText = document.getElementById('rec-reasoning-text');
  recReasoningText.textContent = "";
  const p = document.createElement('p');
  p.textContent = scData.reasoning;
  recReasoningText.appendChild(p);
  
  // Stats
  document.getElementById('stat-gate-wait').textContent = scData.gateWait;
  document.getElementById('stat-metro-flow').textContent = scData.metroFlow;
}

function setSVGClass(element, className) {
  if (!element) return;
  if (element.className && typeof element.className === 'object' && 'baseVal' in element.className) {
    element.className.baseVal = className;
  } else {
    element.setAttribute('class', className);
  }
}

function applyScenarioImpacts(type) {
  const gateA = document.getElementById('gate-a');
  const gateB = document.getElementById('gate-b');
  const gateC = document.getElementById('gate-c');
  const metroNorthWait = document.getElementById('station-metro-north-wait');
  
  // Reset classes
  setSVGClass(gateA, "stadium-gate interactive-element gate-status-normal");
  setSVGClass(gateB, "stadium-gate interactive-element gate-status-normal");
  setSVGClass(gateC, "stadium-gate interactive-element gate-status-normal");
  
  // Clear paths
  const paths = document.querySelectorAll('.nav-route-path');
  paths.forEach(p => p.classList.remove('active'));
  
  // Reset Seating density classes
  setSVGClass(document.getElementById('sec-100'), "stadium-sec density-low interactive-element");
  setSVGClass(document.getElementById('sec-110'), "stadium-sec density-med interactive-element");
  setSVGClass(document.getElementById('sec-120'), "stadium-sec density-high interactive-element");
  setSVGClass(document.getElementById('sec-130'), "stadium-sec density-med interactive-element");
  setSVGClass(document.getElementById('sec-135'), "stadium-sec density-low interactive-element");
  setSVGClass(document.getElementById('sec-140'), "stadium-sec density-low interactive-element");
  
  metroNorthWait.textContent = "Wait: 5m";
  
  if (type === 'rain') {
    // Rain changes
    setSVGClass(gateB, "stadium-gate interactive-element gate-status-warning");
    setSVGClass(gateA, "stadium-gate interactive-element gate-status-warning");
    
    // High concourse congestion
    setSVGClass(document.getElementById('sec-110'), "stadium-sec density-high interactive-element");
    setSVGClass(document.getElementById('sec-130'), "stadium-sec density-high interactive-element");
    
    // Highlight routes
    document.getElementById('route-path-a-110').classList.add('active');
    
    // Update live metrics
    MAP_METRICS_DB['gate-b'].wait = "25 mins";
    MAP_METRICS_DB['gate-b'].status = "High security check queues due to storm shelter setup.";
  } else if (type === 'metro') {
    // Metro fail changes
    setSVGClass(gateA, "stadium-gate interactive-element gate-status-blocked");
    metroNorthWait.textContent = "Delay: 45m";
    
    // Crowd piles up around northern sectors
    setSVGClass(document.getElementById('sec-100'), "stadium-sec density-high interactive-element");
    setSVGClass(document.getElementById('sec-110'), "stadium-sec density-high interactive-element");
    
    // Show rerouting pathways on map
    document.getElementById('route-metro-gate-b').classList.add('active');
    
    MAP_METRICS_DB['gate-a'].wait = "35 mins";
    MAP_METRICS_DB['gate-a'].status = "Blocked. Commuters backing up due to Metro North shutdown.";
  } else if (type === 'surge') {
    // Surge changes
    setSVGClass(gateB, "stadium-gate interactive-element gate-status-blocked");
    setSVGClass(document.getElementById('sec-120'), "stadium-sec density-high interactive-element");
    
    // Suggest rerouting path to C
    document.getElementById('route-path-b-108').classList.add('active');
    
    MAP_METRICS_DB['gate-b'].wait = "42 mins";
    MAP_METRICS_DB['gate-b'].status = "Critical surge alert. Security teams resolving screening bottleneck.";
  } else if (type === 'heat') {
    // Heat changes
    // Incidents list will append heat stroke
    triggerHeatIncident();
    
    MAP_METRICS_DB['concession-1'].wait = "25 mins";
    MAP_METRICS_DB['concession-1'].status = "Water purchases surge. Auxiliary carts being deployed.";
  } else if (type === 'default') {
    // Restore DB values
    MAP_METRICS_DB['gate-a'].wait = "4 mins";
    MAP_METRICS_DB['gate-b'].wait = "14 mins";
    MAP_METRICS_DB['concession-1'].wait = "15 mins";
    MAP_METRICS_DB['gate-a'].status = "Normal flow, smooth queue.";
    MAP_METRICS_DB['gate-b'].status = "Moderate queue. Directing some fans to Gate C.";
    
    // Clear heat incidents
    const heatInc = document.getElementById('incident-heat');
    if (heatInc) heatInc.remove();
    updateIncidentCounter();
  }
}

// ==========================================================================
// 7. ECO-QUEST SUSTAINABILITY TRACKER
// ==========================================================================
function initEcoQuest() {
  const recycleBtn = document.getElementById('eco-recycle-btn');
  const transitBtn = document.getElementById('eco-transit-btn');
  const pointsCount = document.getElementById('eco-points-count');
  const statCarbonSaved = document.getElementById('stat-carbon-saved');
  
  let points = 120;
  let carbonOffset = 4.8;

  recycleBtn.addEventListener('click', () => {
    playSound('success');
    points += 30;
    carbonOffset += 0.05;
    
    pointsCount.textContent = points;
    statCarbonSaved.textContent = "";
    const leafIcon = document.createElement('i');
    leafIcon.className = "fa-solid fa-leaf";
    statCarbonSaved.appendChild(leafIcon);
    statCarbonSaved.appendChild(document.createTextNode(` ${carbonOffset.toFixed(2)} tons`));
    
    // Visual feedback
    recycleBtn.textContent = "";
    const checkIcon = document.createElement("i");
    checkIcon.className = "fa-solid fa-check";
    recycleBtn.appendChild(checkIcon);
    recycleBtn.appendChild(document.createTextNode(" Recycled!"));
    recycleBtn.style.background = 'rgba(16, 185, 129, 0.2)';
    recycleBtn.style.borderColor = 'var(--color-green)';
    
    // Notify chatbot
    appendChatMessage("Awesome job! You recycled a beverage bottle. 30 Eco-Points added to your Stadium Pass.", 'bot');
  });

  transitBtn.addEventListener('click', () => {
    playSound('success');
    points += 50;
    carbonOffset += 0.22;
    
    pointsCount.textContent = points;
    statCarbonSaved.textContent = "";
    const leafIcon2 = document.createElement('i');
    leafIcon2.className = "fa-solid fa-leaf";
    statCarbonSaved.appendChild(leafIcon2);
    statCarbonSaved.appendChild(document.createTextNode(` ${carbonOffset.toFixed(2)} tons`));
    
    transitBtn.textContent = "";
    const checkIcon2 = document.createElement("i");
    checkIcon2.className = "fa-solid fa-check";
    transitBtn.appendChild(checkIcon2);
    transitBtn.appendChild(document.createTextNode(" Metro Logged!"));
    transitBtn.style.background = 'rgba(16, 185, 129, 0.2)';
    transitBtn.style.borderColor = 'var(--color-green)';
    
    appendChatMessage("Green choice! You logged Metro transit to/from the match. 50 Eco-Points added. You saved 2.4kg of CO2 today.", 'bot');
  });
}

// ==========================================================================
// 7B. ACCESSIBILITY SERVICES (Audio Description & Quiet Zones)
// ==========================================================================
function initA11yServices() {
  const toggleScreenDesc = document.getElementById('toggle-screen-desc');
  const toggleQuietZones = document.getElementById('toggle-quiet-zones');
  
  let screenDescActive = false;
  let quietZonesActive = false;
  
  if (toggleScreenDesc) {
    toggleScreenDesc.addEventListener('click', () => {
      screenDescActive = !screenDescActive;
      playSound('click');
      
      if (screenDescActive) {
        toggleScreenDesc.classList.add('active');
        toggleScreenDesc.textContent = "";
        const audioIcon = document.createElement("i");
        audioIcon.className = "fa-solid fa-audio-description";
        toggleScreenDesc.appendChild(audioIcon);
        toggleScreenDesc.appendChild(document.createTextNode(" Audio Feed ON"));
        
        // Speak description
        const descText = "Audio description feed activated. Currently simulating match day between Argentina and Brazil. Kick-off is approaching at 18:00. General crowd density is low to medium, and Gate B has a moderate queue of 14 minutes. Metro North is running normally.";
        speakAI(descText, "en");
        
        appendChatMessage("Audio description feed enabled. Listening to live match-day status...", "bot");
      } else {
        toggleScreenDesc.classList.remove('active');
        toggleScreenDesc.textContent = "";
        const audioIcon2 = document.createElement("i");
        audioIcon2.className = "fa-solid fa-audio-description";
        toggleScreenDesc.appendChild(audioIcon2);
        toggleScreenDesc.appendChild(document.createTextNode(" Audio Description"));
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        appendChatMessage("Audio description feed disabled.", "bot");
      }
    });
  }
  
  if (toggleQuietZones) {
    toggleQuietZones.addEventListener('click', () => {
      quietZonesActive = !quietZonesActive;
      playSound('click');
      
      const quietSecs = ['sec-135', 'sec-140'];
      
      if (quietZonesActive) {
        toggleQuietZones.classList.add('active');
        toggleQuietZones.textContent = "";
        const quietIcon = document.createElement("i");
        quietIcon.className = "fa-solid fa-circle-check";
        toggleQuietZones.appendChild(quietIcon);
        toggleQuietZones.appendChild(document.createTextNode(" Quiet Zones Show"));
        
        // Highlight on SVG map
        quietSecs.forEach(secId => {
          const el = document.getElementById(secId);
          if (el) el.classList.add('quiet-zone-highlight');
        });
        
        // Speak or show message
        appendChatMessage("Sensory Quiet Zones highlighted on map (Sections 135 and 140). These spaces feature lower decibel levels and sensory kits.", "bot");
        if (voiceSpeechEnabled) {
          speakAI("Sensory Quiet Zones highlighted on map, sections 135 and 140.", "en");
        }
      } else {
        toggleQuietZones.classList.remove('active');
        toggleQuietZones.textContent = "";
        const quietIcon2 = document.createElement("i");
        quietIcon2.className = "fa-solid fa-circle-info";
        toggleQuietZones.appendChild(quietIcon2);
        toggleQuietZones.appendChild(document.createTextNode(" Quiet Zone Map"));
        
        // Remove highlight from SVG map
        quietSecs.forEach(secId => {
          const el = document.getElementById(secId);
          if (el) el.classList.remove('quiet-zone-highlight');
        });
        
        appendChatMessage("Sensory Quiet Zones hidden.", "bot");
      }
    });
  }
}


// ==========================================================================
// 8. INCIDENT LOGS & VOLUNTEER DISPATCH
// ==========================================================================
function initIncidents() {
  const container = document.getElementById('incident-container');
  
  // Event Delegation for Dispatch buttons
  container.addEventListener('click', (e) => {
    if (e.target.classList.contains('dispatch-btn')) {
      const btn = e.target;
      const incidentId = btn.getAttribute('data-incident-id');
      const incidentItem = document.getElementById(`incident-${incidentId}`);
      
      playSound('success');
      
      // Update UI button state
      btn.disabled = true;
      btn.textContent = "";
      const dispatchIcon = document.createElement("i");
      dispatchIcon.className = "fa-solid fa-circle-check";
      btn.appendChild(dispatchIcon);
      btn.appendChild(document.createTextNode(" Volunteer Dispatched"));
      btn.style.background = 'rgba(16, 185, 129, 0.15)';
      btn.style.color = '#34d399';
      btn.style.borderColor = '#10b981';
      
      // Toast confirmation
      showToast();
      
      // Fade out incident item after short delay
      setTimeout(() => {
        incidentItem.style.opacity = '0.5';
        incidentItem.style.transition = 'opacity 0.5s';
        
        // Remove badge from counter
        updateIncidentCounter();
      }, 1000);
    }
  });
}

function updateIncidentCounter() {
  const container = document.getElementById('incident-container');
  const badge = document.getElementById('active-incidents-count');
  
  // Count active non-dispatched incidents
  const activeBtns = container.querySelectorAll('.dispatch-btn:not([disabled])');
  badge.textContent = `${activeBtns.length} Active`;
  
  if (activeBtns.length === 0) {
    badge.className = "badge badge-purple";
    badge.textContent = "All Clear";
  } else {
    badge.className = "badge badge-red";
  }
}

function triggerHeatIncident() {
  const container = document.getElementById('incident-container');
  
  // Check if heat incident already exists
  if (document.getElementById('incident-heat')) return;
  
  const item = document.createElement('div');
  item.className = 'incident-item priority-high';
  item.id = 'incident-heat';
  const meta = document.createElement("div");
  meta.className = "inc-meta";
  const badgeSpan = document.createElement("span");
  badgeSpan.className = "priority-badge";
  badgeSpan.textContent = "HIGH";
  const timeSpan = document.createElement("span");
  timeSpan.className = "inc-time";
  timeSpan.textContent = "17:01";
  meta.appendChild(badgeSpan);
  meta.appendChild(timeSpan);
  
  const descP = document.createElement("p");
  descP.className = "inc-desc";
  descP.textContent = "HEAT ALERT: Medical response needed at Row F Sec 108. Fan exhibiting signs of heat stroke.";
  
  const actionsDiv = document.createElement("div");
  actionsDiv.className = "inc-actions";
  const dispBtn = document.createElement("button");
  dispBtn.className = "btn btn-secondary btn-xs dispatch-btn";
  dispBtn.setAttribute("data-incident-id", "heat");
  dispBtn.textContent = "Dispatch Medical Team";
  actionsDiv.appendChild(dispBtn);
  
  item.appendChild(meta);
  item.appendChild(descP);
  item.appendChild(actionsDiv);
  
  // Insert at top of list
  container.insertBefore(item, container.firstChild);
  updateIncidentCounter();
  playSound('alert');
}

function showToast() {
  const toast = document.getElementById('dispatch-toast');
  toast.classList.remove('hidden');
  
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
}

// Expose functions globally for accessibility and testing
window.detectIntent = detectIntent;
window.TRANSLATION_MATRIX = TRANSLATION_MATRIX;
window.SCENARIOS = SCENARIOS;
window.playSound = playSound;
window.initA11yServices = initA11yServices;
