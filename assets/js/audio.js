
/* =========================================
   THE SYSTEM — AUDIO ENGINE
   Dark Ambient + Solo Leveling Inspired SFX
========================================= */

(() => {
  if (window.SystemAudio) return;

  const defaults = {
    sfx: true,
    music: false,
    sfxVolume: 0.45,
    musicVolume: 0.16
  };

  let settings = { ...defaults };

  try {
    settings = {
      ...defaults,
      ...JSON.parse(
        localStorage.getItem("system-audio-settings") || "{}"
      )
    };
  } catch {}

  let context = null;
  let masterSfx = null;
  let masterMusic = null;
  let ambientNodes = [];
  let started = false;
   
function updateGains() {
  if (!context || !masterSfx || !masterMusic) return;

  masterSfx.gain.setTargetAtTime(
    settings.sfx ? settings.sfxVolume : 0,
    context.currentTime,
    0.08
  );

  masterMusic.gain.setTargetAtTime(
    settings.music ? settings.musicVolume : 0,
    context.currentTime,
    0.08
  );

  if (settings.music && ambientNodes.length === 0) {
    startAmbient();
  }
}
  function save() {
    localStorage.setItem(
      "system-audio-settings",
      JSON.stringify(settings)
    );
  }

  function audioContext() {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return null;

    if (!context) {
      context = new AudioContextClass();

      masterSfx = context.createGain();
      masterMusic = context.createGain();

      masterSfx.connect(context.destination);
      masterMusic.connect(context.destination);

      masterSfx.gain.value = settings.sfx
        ? settings.sfxVolume : 0;

      masterMusic.gain.value = settings.music
        ? settings.musicVolume : 0;
    }

    if (context.state === "suspended") {
      context.resume();
    }

    return context;
  }

  function tone(
    frequency,
    duration,
    type = "sine",
    volume = 0.18,
    delay = 0,
    endFrequency = null
  ) {
    const ctx = audioContext();

    if (!ctx || !settings.sfx) return;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    const start = ctx.currentTime + delay;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
      frequency, start
    );

    if (endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(1, endFrequency),
        start + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, start);

    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0002, volume),
      start + 0.025
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      start + duration
    );

    oscillator.connect(gain);
    gain.connect(masterSfx);

    oscillator.start(start);
    oscillator.stop(start + duration + 0.04);
  }

  // SYSTEM SOUND EFFECTS

  const patterns = {

    "ui-open": () => {
      tone(260, 0.16, "sine", 0.11, 0, 520);
      tone(780, 0.22, "triangle", 0.06, 0.06, 420);
    },

    "ui-click": () => {
      tone(620, 0.07, "sine", 0.055, 0, 440);
    },

    notification: () => {
      tone(520, 0.18, "sine", 0.10);
      tone(780, 0.25, "sine", 0.07, 0.13);
    },

    "quest-complete": () => {
      [440, 554, 659, 880].forEach((f, i) => {
        tone(f, 0.34, "sine", 0.11, i * 0.10);
      });
    },

    "quest-failed": () => {
      tone(220, 0.28, "triangle", 0.12, 0, 130);
      tone(150, 0.38, "sine", 0.08, 0.12, 75);
    },

    "hp-loss": () => {
      tone(180, 0.22, "sawtooth", 0.10, 0, 65);
    },

    "item-obtain": () => {
      tone(700, 0.16, "triangle", 0.10, 0, 1100);
      tone(980, 0.28, "sine", 0.07, 0.12, 1450);
    },

    "item-equip": () => {
      tone(330, 0.12, "triangle", 0.09, 0, 660);
      tone(660, 0.16, "sine", 0.06, 0.08, 880);
    },

    "level-up": () => {
      [392, 494, 587, 784, 988].forEach((f, i) => {
        tone(f, 0.48, "sine", 0.12, i * 0.12);
      });
    },

    achievement: () => {
      [523, 659, 784].forEach((f, i) => {
        tone(f, 0.42, "triangle", 0.10, i * 0.14);
      });
    }
  };
  function play(name) {
  if (!settings.sfx) return;

  const sound = patterns[name];

  if (typeof sound === "function") {
    sound();
  }
}

// CINEMATIC DARK MELODY GENERATOR

let melodyTimer = null;
let melodyStep = 0;

function startAmbient() {
  const ctx = audioContext();

  if (!ctx || ambientNodes.length) return;

  // Deep atmospheric pad
  const pad = ctx.createOscillator();
  const pad2 = ctx.createOscillator();
  const padGain = ctx.createGain();
  const padFilter = ctx.createBiquadFilter();

  pad.type = "sine";
  pad.frequency.value = 73.42; // D2

  pad2.type = "triangle";
  pad2.frequency.value = 110; // A2
  pad2.detune.value = -5;

  padGain.gain.value = 0.0001;

  padFilter.type = "lowpass";
  padFilter.frequency.value = 420;
  padFilter.Q.value = 0.5;

  pad.connect(padFilter);
  pad2.connect(padFilter);
  padFilter.connect(padGain);
  padGain.connect(masterMusic);

  pad.start();
  pad2.start();

  padGain.gain.setTargetAtTime(
    0.12,
    ctx.currentTime,
    3
  );

   // FANTASY RPG - MYSTICAL MELODY
  const melody = [
    293.66, 349.23, 440.00, 587.33,
    523.25, 440.00, 392.00, 349.23,
    261.63, 329.63, 392.00, 523.25,
    440.00, 392.00, 329.63, 293.66
  ];

  const noteDurations = [
    1, 1, 1.5, 2,
    1, 1, 1.5, 2,
    1, 1, 1.5, 2,
    1, 1, 1.5, 2
  ];

  function playMelodyNote() {
    if (!context || !settings.music) return;

    const index = melodyStep % melody.length;
    const frequency = melody[index];
    const duration = noteDurations[index];

    melodyStep++;

    const now = ctx.currentTime;

    // Magical bell / soft piano tone
    const note = ctx.createOscillator();
    const volume = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    note.type = "sine";
    note.frequency.value = frequency;

    filter.type = "lowpass";
    filter.frequency.value = 1600;

    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(
      0.035,
      now + 0.25
    );
    volume.gain.exponentialRampToValueAtTime(
      0.0001,
      now + 2.8 * duration
    );

    note.connect(filter);
    filter.connect(volume);
    volume.connect(masterMusic);

    note.start(now);
    note.stop(now + 3 * duration);

    // Magical upper harmonic
    const harmonic = ctx.createOscillator();
    const harmonicGain = ctx.createGain();

    harmonic.type = "sine";
    harmonic.frequency.value = frequency * 2;

    harmonicGain.gain.setValueAtTime(0.0001, now);
    harmonicGain.gain.exponentialRampToValueAtTime(
      0.008,
      now + 0.3
    );
    harmonicGain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + 2.5 * duration
    );

    harmonic.connect(harmonicGain);
    harmonicGain.connect(masterMusic);

    harmonic.start(now);
    harmonic.stop(now + 2.7 * duration);
  }

  playMelodyNote();

  melodyTimer = setInterval(() => {
    playMelodyNote();
  }, 2400);
  // Start with a gentle musical introduction
  playMelodyNote();

  melodyTimer = setInterval(
    playMelodyNote,
    2400
  );

  ambientNodes = [
    pad,
    pad2,
    padGain,
    padFilter
  ];
}


  // AUDIO SETTINGS PANEL

  function buildPanel() {
    if (document.getElementById("systemAudioPanel")) return;

    const style = document.createElement("style");

    style.textContent = `
      #systemAudioToggle {
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 9998;
        width: 48px;
        height: 48px;
        border: 1px solid #39718a;
        background: rgba(8,18,31,.94);
        color: #76e5dc;
        border-radius: 50%;
        font-size: 19px;
        cursor: pointer;
        box-shadow: 0 0 22px #35b9d522;
      }

      #systemAudioPanel {
        position: fixed;
        right: 20px;
        bottom: 78px;
        z-index: 9999;
        width: min(310px, calc(100vw - 32px));
        padding: 20px;
        background: rgba(9,19,32,.97);
        border: 1px solid #31546d;
        box-shadow: 0 12px 45px #0009;
        color: #e8f2ff;
        font: 12px Arial, sans-serif;
        letter-spacing: 1px;
      }

      #systemAudioPanel[hidden] {
        display: none;
      }

      #systemAudioPanel h3 {
        color: #76e5dc;
        font-size: 13px;
        letter-spacing: 2px;
        margin: 0 0 18px;
      }

      #systemAudioPanel .audio-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 14px 0;
      }

      #systemAudioPanel label {
        color: #a8bed0;
      }

      #systemAudioPanel input[type=range] {
        width: 100%;
        accent-color: #76e5dc;
      }

      #systemAudioPanel input[type=checkbox] {
        accent-color: #76e5dc;
        width: 16px;
        height: 16px;
      }

      #systemAudioPanel .audio-volume {
        margin: 8px 0 18px;
      }

      #systemAudioPanel small {
        color: #718da4;
      }
    `;

    document.head.appendChild(style);

    const toggle = document.createElement("button");

    toggle.id = "systemAudioToggle";
    toggle.type = "button";
    toggle.title = "Audio settings";
    toggle.setAttribute("aria-label", "Audio settings");
    toggle.textContent = "♫";

    const panel = document.createElement("section");

    panel.id = "systemAudioPanel";
    panel.hidden = true;

    panel.innerHTML = `
      <h3>◈ SYSTEM AUDIO</h3>

      <div class="audio-row">
        <label for="systemSfxEnabled">SOUND EFFECTS</label>
        <input id="systemSfxEnabled" type="checkbox">
      </div>

      <div class="audio-volume">
        <input id="systemSfxVolume"
          aria-label="Sound effects volume"
          type="range" min="0" max="1" step=".01">
      </div>

      <div class="audio-row">
        <label for="systemMusicEnabled">DARK AMBIENT</label>
        <input id="systemMusicEnabled" type="checkbox">
      </div>

      <div class="audio-volume">
        <input id="systemMusicVolume"
          aria-label="Ambient music volume"
          type="range" min="0" max=".5" step=".01">
      </div>

      <small>Audio starts after your first interaction.</small>
    `;

    document.body.append(toggle, panel);

    const sfx = panel.querySelector("#systemSfxEnabled");
    const music = panel.querySelector("#systemMusicEnabled");

    const sfxVol = panel.querySelector("#systemSfxVolume");
    const musicVol = panel.querySelector("#systemMusicVolume");

    sfx.checked = settings.sfx;
    music.checked = settings.music;

    sfxVol.value = settings.sfxVolume;
    musicVol.value = settings.musicVolume;

    toggle.addEventListener("click", () => {
      started = true;
      audioContext();
      panel.hidden = !panel.hidden;
      play("ui-open");
    });

    sfx.addEventListener("change", () => {
      settings.sfx = sfx.checked;
      save();
      updateGains();
      play("ui-click");
    });

    music.addEventListener("change", () => {
      started = true;
      settings.music = music.checked;
      save();
      audioContext();
      updateGains();
    });

    sfxVol.addEventListener("input", () => {
      settings.sfxVolume = Number(sfxVol.value);
      save();
      updateGains();
    });

    musicVol.addEventListener("input", () => {
      settings.musicVolume = Number(musicVol.value);
      save();
      updateGains();
    });
  }

  // BROWSER AUTOPLAY POLICY

  document.addEventListener("pointerdown", () => {
    if (!started) {
      started = true;
      audioContext();
      updateGains();
    }
  }, { once: true, passive: true });

  document.addEventListener("click", event => {
    if (event.target.closest(
      "button, .button, .nav-link, a[href]"
    )) {
      play("ui-click");
    }
  });

  window.addEventListener("system-audio", event => {
    play(event.detail);
  });

  window.SystemAudio = {
    play,
    settings: () => ({ ...settings })
  };

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      buildPanel,
      { once: true }
    );
  } else {
    buildPanel();
  }
})();
