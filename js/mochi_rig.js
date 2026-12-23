/**
 * 2D Layered Storybook Rig for Mochi the Velvet Black Kitten
 * IRONCLAD VISUAL SPEC:
 *  - Warm deep charcoal velvet fur gradient (never a flat black blob)
 *  - STRICT HETEROCHROMIA:
 *      Screen-LEFT eye  = Sky-Blue  (#38BDF8)
 *      Screen-RIGHT eye = Rosy-Pink (#FB7185)
 *  - Pink nose, pink inner ears, pink toe-bean paw pads
 *  - Automatic blinking, pointer-tracking eye pupils, Peekaboo paw-cover pose
 *  - 6 persistent outfit slots (back/feet/neck/eyes/head/ear)
 *  - Hilarious expression overlays (sour lemon, milk mustache, cold freeze, star eyes, cream nose, ew, guitar, drum)
 */
(function () {
  "use strict";

  let rigCounter = 0;

  function buildOutfitSVG(slot, itemId) {
    if (!itemId) return "";
    switch (slot) {
      case "back":
        if (itemId === "cape") {
          return `
            <g class="outfit-cape">
              <path d="M84 148 Q46 164 38 214 Q86 226 120 218 Q154 226 202 214 Q194 164 156 148 Z"
                    fill="#E11D48" stroke="#881337" stroke-width="3.5" stroke-linejoin="round"/>
              <path d="M88 152 Q62 170 56 206 Q92 215 120 208 Q148 215 184 206 Q178 170 152 152 Z"
                    fill="#FB7185" opacity="0.28"/>
            </g>`;
        }
        return "";

      case "feet":
        if (itemId === "boots") {
          return `
            <g class="outfit-boots">
              <!-- Left Boot -->
              <path d="M76 202 L98 202 L100 220 Q100 228 84 228 Q70 228 70 219 Q70 212 76 210 Z"
                    fill="#FACC15" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>
              <rect x="74" y="199" width="26" height="6" rx="3" fill="#FEF08A" stroke="#B45309" stroke-width="2.2"/>
              <path d="M73 221 Q86 223 99 221" stroke="#CA8A04" stroke-width="2.5" fill="none" stroke-linecap="round"/>
              <!-- Right Boot -->
              <path d="M142 202 L164 202 L164 210 Q170 212 170 219 Q170 228 156 228 Q140 228 140 220 Z"
                    fill="#FACC15" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>
              <rect x="140" y="199" width="26" height="6" rx="3" fill="#FEF08A" stroke="#B45309" stroke-width="2.2"/>
              <path d="M141 221 Q154 223 167 221" stroke="#CA8A04" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            </g>`;
        }
        return "";

      case "neck":
        if (itemId === "scarf") {
          return `
            <g class="outfit-scarf">
              <path d="M132 156 L146 156 L154 196 Q146 200 136 196 Z" fill="#EF4444" stroke="#991B1B" stroke-width="3" stroke-linejoin="round"/>
              <path d="M135 168 L149 168 M136 179 L151 179 M137 190 L152 190" stroke="#FEF08A" stroke-width="3" stroke-linecap="round"/>
              <path d="M79 148 Q120 164 161 148 Q166 158 158 166 Q120 180 82 166 Q74 158 79 148 Z"
                    fill="#EF4444" stroke="#991B1B" stroke-width="3.2" stroke-linejoin="round"/>
              <path d="M90 156 Q106 164 120 163 Q134 164 150 156" stroke="#FEF08A" stroke-width="3" stroke-dasharray="7 6" fill="none" stroke-linecap="round"/>
            </g>`;
        }
        if (itemId === "bowtie") {
          return `
            <g class="outfit-bowtie">
              <path d="M120 159 L95 147 Q88 159 95 171 Z" fill="#EC4899" stroke="#9D174D" stroke-width="3" stroke-linejoin="round"/>
              <path d="M120 159 L145 147 Q152 159 145 171 Z" fill="#EC4899" stroke="#9D174D" stroke-width="3" stroke-linejoin="round"/>
              <circle cx="101" cy="155" r="2.6" fill="#FBCFE8"/>
              <circle cx="101" cy="164" r="2.2" fill="#FBCFE8"/>
              <circle cx="139" cy="155" r="2.6" fill="#FBCFE8"/>
              <circle cx="139" cy="164" r="2.2" fill="#FBCFE8"/>
              <rect x="112" y="151" width="16" height="16" rx="6" fill="#F472B6" stroke="#9D174D" stroke-width="3"/>
            </g>`;
        }
        return "";

      case "eyes":
        if (itemId === "glasses") {
          return `
            <g class="outfit-glasses">
              <circle cx="94" cy="116" r="22" fill="#BAE6FD" fill-opacity="0.18" stroke="#2563EB" stroke-width="5"/>
              <circle cx="146" cy="116" r="22" fill="#FECDD3" fill-opacity="0.18" stroke="#2563EB" stroke-width="5"/>
              <path d="M116 113 Q120 107 124 113" fill="none" stroke="#2563EB" stroke-width="5" stroke-linecap="round"/>
              <path d="M72 111 L58 106" stroke="#2563EB" stroke-width="4.5" stroke-linecap="round"/>
              <path d="M168 111 L182 106" stroke="#2563EB" stroke-width="4.5" stroke-linecap="round"/>
              <path d="M81 103 L88 100" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
              <path d="M133 103 L140 100" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
            </g>`;
        }
        return "";

      case "head":
        if (itemId === "hat") {
          return `
            <g class="outfit-hat">
              <ellipse cx="120" cy="69" rx="46" ry="12" fill="#FBBF24" stroke="#B45309" stroke-width="3.2"/>
              <path d="M88 68 Q90 36 120 34 Q150 36 152 68 Z" fill="#FCD34D" stroke="#B45309" stroke-width="3.2" stroke-linejoin="round"/>
              <path d="M89 59 Q120 67 151 59 L151 66 Q120 74 89 66 Z" fill="#FB7185" stroke="#BE123C" stroke-width="2"/>
              <circle cx="120" cy="34" r="5" fill="#FFFBEB" stroke="#B45309" stroke-width="2"/>
            </g>`;
        }
        if (itemId === "crown") {
          return `
            <g class="outfit-crown">
              <path d="M90 66 L85 38 L106 50 L120 28 L134 50 L155 38 L150 66 Z"
                    fill="#FBBF24" stroke="#B45309" stroke-width="3.2" stroke-linejoin="round"/>
              <rect x="90" y="61" width="60" height="10" rx="5" fill="#F59E0B" stroke="#B45309" stroke-width="2.6"/>
              <circle cx="104" cy="66" r="3.4" fill="#38BDF8" stroke="#FFF" stroke-width="1"/>
              <circle cx="120" cy="66" r="4" fill="#FB7185" stroke="#FFF" stroke-width="1"/>
              <circle cx="136" cy="66" r="3.4" fill="#38BDF8" stroke="#FFF" stroke-width="1"/>
              <circle cx="120" cy="28" r="4" fill="#FEF08A" stroke="#B45309" stroke-width="2"/>
            </g>`;
        }
        return "";

      case "ear":
        if (itemId === "flower") {
          return `
            <g class="outfit-flower" transform="translate(159, 69) rotate(16)">
              <circle cx="0" cy="-12" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2.2"/>
              <circle cx="11" cy="-4" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2.2"/>
              <circle cx="7" cy="10" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2.2"/>
              <circle cx="-7" cy="10" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2.2"/>
              <circle cx="-11" cy="-4" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2.2"/>
              <circle cx="0" cy="0" r="6.8" fill="#FDE047" stroke="#CA8A04" stroke-width="2"/>
            </g>`;
        }
        return "";

      default:
        return "";
    }
  }

  function buildMochiMarkup(uid) {
    return `
      <svg class="mochi-svg" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mochi the kitten">
        <defs>
          <!-- Warm velvet charcoal fur (NOT dead flat black) -->
          <radialGradient id="${uid}-fur" cx="46%" cy="30%" r="72%">
            <stop offset="0%" stop-color="#4A465A"/>
            <stop offset="52%" stop-color="#2B2738"/>
            <stop offset="100%" stop-color="#191622"/>
          </radialGradient>
          <radialGradient id="${uid}-belly" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stop-color="#565269" stop-opacity="0.78"/>
            <stop offset="100%" stop-color="#282534" stop-opacity="0"/>
          </radialGradient>
          <!-- Screen-LEFT eye: Sky-Blue (#38BDF8) -->
          <radialGradient id="${uid}-eye-blue" cx="42%" cy="36%" r="62%">
            <stop offset="0%" stop-color="#BAE6FD"/>
            <stop offset="35%" stop-color="#38BDF8"/>
            <stop offset="100%" stop-color="#0284C7"/>
          </radialGradient>
          <!-- Screen-RIGHT eye: Rosy-Pink (#FB7185) -->
          <radialGradient id="${uid}-eye-pink" cx="42%" cy="36%" r="62%">
            <stop offset="0%" stop-color="#FECDD3"/>
            <stop offset="35%" stop-color="#FB7185"/>
            <stop offset="100%" stop-color="#E11D48"/>
          </radialGradient>
          <radialGradient id="${uid}-ear-pink" cx="50%" cy="62%" r="55%">
            <stop offset="0%" stop-color="#FBCFE8"/>
            <stop offset="100%" stop-color="#FB7185"/>
          </radialGradient>
        </defs>

        <!-- Ground shadow -->
        <ellipse cx="120" cy="222" rx="68" ry="13" fill="#3B2318" opacity="0.2"/>

        <g class="mochi-body-group">
          <!-- Back outfit slot (Cape) -->
          <g class="mochi-slot-back"></g>

          <!-- Tail -->
          <g class="mochi-tail">
            <path d="M156 188 Q206 180 202 138 Q199 124 188 128 Q179 133 184 146 Q187 166 156 172 Z"
                  fill="url(#${uid}-fur)" stroke="#171420" stroke-width="3" stroke-linejoin="round"/>
            <path d="M190 132 Q196 142 192 156" stroke="#6E6A82" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.5"/>
          </g>

          <!-- Fluffy Sitting Body -->
          <ellipse cx="120" cy="182" rx="54" ry="44" fill="url(#${uid}-fur)" stroke="#171420" stroke-width="3.2"/>
          <ellipse cx="120" cy="188" rx="34" ry="27" fill="url(#${uid}-belly)"/>

          <!-- Soft Back Feet base -->
          <ellipse cx="84" cy="214" rx="18" ry="12" fill="url(#${uid}-fur)" stroke="#171420" stroke-width="2.8"/>
          <ellipse cx="156" cy="214" rx="18" ry="12" fill="url(#${uid}-fur)" stroke="#171420" stroke-width="2.8"/>
          <circle cx="77" cy="216" r="3" fill="#FDA4AF" opacity="0.65"/>
          <circle cx="84" cy="218" r="3.4" fill="#FDA4AF" opacity="0.65"/>
          <circle cx="91" cy="216" r="3" fill="#FDA4AF" opacity="0.65"/>
          <circle cx="149" cy="216" r="3" fill="#FDA4AF" opacity="0.65"/>
          <circle cx="156" cy="218" r="3.4" fill="#FDA4AF" opacity="0.65"/>
          <circle cx="163" cy="216" r="3" fill="#FDA4AF" opacity="0.65"/>

          <!-- Feet outfit slot (Boots) -->
          <g class="mochi-slot-feet"></g>

          <!-- Neck outfit slot (Scarf / Bowtie) -->
          <g class="mochi-slot-neck"></g>

          <!-- HEAD GROUP -->
          <g class="mochi-head-group">
            <!-- Left Ear -->
            <path d="M58 96 Q50 52 70 40 Q88 52 96 72 Z" fill="url(#${uid}-fur)" stroke="#171420" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M65 86 Q61 60 72 52 Q83 60 88 74 Z" fill="url(#${uid}-ear-pink)"/>
            <!-- Right Ear -->
            <path d="M182 96 Q190 52 170 40 Q152 52 144 72 Z" fill="url(#${uid}-fur)" stroke="#171420" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M175 86 Q179 60 168 52 Q157 60 152 74 Z" fill="url(#${uid}-ear-pink)"/>

            <!-- Fluffy Head Shape + Cheek Tufts -->
            <path d="M52 118 Q40 124 46 132 Q42 138 56 140 Q68 164 120 164 Q172 164 184 140 Q198 138 194 132 Q200 124 188 118 Q188 66 120 66 Q52 66 52 118 Z"
                  fill="url(#${uid}-fur)" stroke="#171420" stroke-width="3.2" stroke-linejoin="round"/>

            <!-- Soft forehead velvet rim highlight -->
            <path d="M84 82 Q120 68 156 82" stroke="#7A7491" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.38"/>

            <!-- Little rosy cheeks -->
            <ellipse cx="70" cy="134" rx="11" ry="6.5" fill="#FB7185" opacity="0.45"/>
            <ellipse cx="170" cy="134" rx="11" ry="6.5" fill="#FB7185" opacity="0.45"/>

            <!-- Whiskers -->
            <g stroke="#B8B3CC" stroke-width="2.2" stroke-linecap="round" opacity="0.72">
              <line x1="56" y1="126" x2="34" y2="121"/>
              <line x1="56" y1="134" x2="32" y2="136"/>
              <line x1="184" y1="126" x2="206" y2="121"/>
              <line x1="184" y1="134" x2="208" y2="136"/>
            </g>

            <!-- Normal Heterochromia Eyes Container -->
            <g class="mochi-eyes-normal">
              <!-- Screen-LEFT EYE: SKY-BLUE (#38BDF8) -->
              <g class="mochi-eye-left">
                <circle cx="94" cy="116" r="18.5" fill="#FFFFFF" stroke="#15131E" stroke-width="2.2"/>
                <g class="mochi-pupil-left">
                  <circle cx="94" cy="116" r="14.5" fill="url(#${uid}-eye-blue)"/>
                  <circle cx="94" cy="116" r="7.2" fill="#0F172A"/>
                  <circle cx="88" cy="109" r="4.6" fill="#FFFFFF"/>
                  <circle cx="100" cy="121" r="2.2" fill="#FFFFFF" opacity="0.92"/>
                </g>
                <ellipse class="mochi-eyelid" cx="94" cy="116" rx="20" ry="20" fill="#2B2738"/>
              </g>

              <!-- Screen-RIGHT EYE: ROSY-PINK (#FB7185) -->
              <g class="mochi-eye-right">
                <circle cx="146" cy="116" r="18.5" fill="#FFFFFF" stroke="#15131E" stroke-width="2.2"/>
                <g class="mochi-pupil-right">
                  <circle cx="146" cy="116" r="14.5" fill="url(#${uid}-eye-pink)"/>
                  <circle cx="146" cy="116" r="7.2" fill="#270E18"/>
                  <circle cx="140" cy="109" r="4.6" fill="#FFFFFF"/>
                  <circle cx="152" cy="121" r="2.2" fill="#FFFFFF" opacity="0.92"/>
                </g>
                <ellipse class="mochi-eyelid" cx="146" cy="116" rx="20" ry="20" fill="#2B2738"/>
              </g>
            </g>

            <!-- Expression Alt Eyes (hidden unless reaction active) -->
            <g class="mochi-eyes-sour hidden">
              <path d="M78 106 L106 116 L78 126" fill="none" stroke="#FDE047" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M162 106 L134 116 L162 126" fill="none" stroke="#FDE047" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
            <g class="mochi-eyes-happy hidden">
              <path d="M79 120 Q94 102 109 120" fill="none" stroke="#38BDF8" stroke-width="6" stroke-linecap="round"/>
              <path d="M131 120 Q146 102 161 120" fill="none" stroke="#FB7185" stroke-width="6" stroke-linecap="round"/>
            </g>
            <g class="mochi-eyes-star hidden">
              <polygon points="94,98 99,110 112,110 102,118 105,131 94,123 83,131 86,118 76,110 89,110" fill="#38BDF8" stroke="#FFF" stroke-width="2"/>
              <polygon points="146,98 151,110 164,110 154,118 157,131 146,123 135,131 138,118 128,110 141,110" fill="#FB7185" stroke="#FFF" stroke-width="2"/>
            </g>

            <!-- Pink Nose -->
            <ellipse cx="120" cy="132" rx="7.2" ry="5" fill="#FDA4AF" stroke="#881337" stroke-width="1.6"/>
            <ellipse cx="118" cy="130" rx="2.5" ry="1.4" fill="#FFFFFF" opacity="0.7"/>

            <!-- Mouths -->
            <g class="mochi-mouth-normal">
              <path d="M108 140 Q114 147 120 140 Q126 147 132 140" fill="none" stroke="#FDA4AF" stroke-width="3" stroke-linecap="round"/>
            </g>
            <g class="mochi-mouth-open hidden">
              <ellipse cx="120" cy="144" rx="10" ry="8" fill="#FB7185" stroke="#881337" stroke-width="2"/>
              <ellipse cx="120" cy="147" rx="6" ry="3.8" fill="#FECDD3"/>
            </g>
            <g class="mochi-mouth-sour hidden">
              <path d="M110 145 L115 140 L120 146 L125 140 L130 145" fill="none" stroke="#FDE047" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
            <g class="mochi-mouth-tongue hidden">
              <path d="M109 140 Q120 146 131 140" fill="none" stroke="#FDA4AF" stroke-width="3" stroke-linecap="round"/>
              <ellipse cx="120" cy="147" rx="6" ry="6.5" fill="#FB7185" stroke="#9D174D" stroke-width="1.8"/>
            </g>

            <!-- Reaction Overlays on Face -->
            <g class="mochi-fx-milk hidden">
              <path d="M98 139 Q109 131 120 137 Q131 131 142 139 Q136 146 120 142 Q104 146 98 139 Z" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="1.5"/>
            </g>
            <g class="mochi-fx-cream hidden">
              <path d="M113 128 Q120 116 127 128 Q120 133 113 128 Z" fill="#FFFDF7" stroke="#F9A8D4" stroke-width="2"/>
              <circle cx="120" cy="121" r="2.2" fill="#FB7185"/>
            </g>
            <g class="mochi-fx-sour hidden">
              <path d="M36 96 L48 102 L40 110 L52 116" fill="none" stroke="#FACC15" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M204 96 L192 102 L200 110 L188 116" fill="none" stroke="#FACC15" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
            <g class="mochi-fx-freeze hidden">
              <ellipse cx="120" cy="118" rx="66" ry="48" fill="#7DD3FC" opacity="0.24"/>
              <g stroke="#E0F2FE" stroke-width="3" stroke-linecap="round">
                <line x1="60" y1="62" x2="60" y2="78"/><line x1="52" y1="70" x2="68" y2="70"/>
                <line x1="184" y1="54" x2="184" y2="70"/><line x1="176" y1="62" x2="192" y2="62"/>
                <line x1="120" y1="36" x2="120" y2="50"/><line x1="113" y1="43" x2="127" y2="43"/>
              </g>
            </g>
            <g class="mochi-fx-ew hidden">
              <path d="M168 106 Q178 96 170 84" fill="none" stroke="#84CC16" stroke-width="4" stroke-linecap="round"/>
              <path d="M184 114 Q194 102 186 90" fill="none" stroke="#A3E635" stroke-width="4" stroke-linecap="round"/>
            </g>

            <!-- Eyes outfit slot (Glasses) -->
            <g class="mochi-slot-eyes"></g>
            <!-- Head outfit slot (Hat / Crown) -->
            <g class="mochi-slot-head"></g>
            <!-- Ear outfit slot (Flower) -->
            <g class="mochi-slot-ear"></g>
          </g>

          <!-- Front Paws with Pink Toe Beans (animated for Peekaboo / Eager / Cheer!) -->
          <g class="mochi-paw-left">
            <ellipse cx="86" cy="184" rx="17" ry="15" fill="url(#${uid}-fur)" stroke="#171420" stroke-width="3"/>
            <ellipse cx="86" cy="188" rx="7" ry="5.5" fill="#FDA4AF"/>
            <circle cx="78" cy="180" r="3" fill="#FDA4AF"/>
            <circle cx="86" cy="177" r="3.2" fill="#FDA4AF"/>
            <circle cx="94" cy="180" r="3" fill="#FDA4AF"/>
          </g>

          <g class="mochi-paw-right">
            <ellipse cx="154" cy="184" rx="17" ry="15" fill="url(#${uid}-fur)" stroke="#171420" stroke-width="3"/>
            <ellipse cx="154" cy="188" rx="7" ry="5.5" fill="#FDA4AF"/>
            <circle cx="146" cy="180" r="3" fill="#FDA4AF"/>
            <circle cx="154" cy="177" r="3.2" fill="#FDA4AF"/>
            <circle cx="162" cy="180" r="3" fill="#FDA4AF"/>
          </g>

          <!-- Held Toy Props during Toyhouse Jam Reactions -->
          <g class="mochi-fx-guitar hidden" transform="translate(120,180) rotate(-18)">
            <ellipse cx="-18" cy="8" rx="22" ry="17" fill="#F59E0B" stroke="#92400E" stroke-width="3"/>
            <ellipse cx="4" cy="4" rx="15" ry="12" fill="#FBBF24" stroke="#92400E" stroke-width="3"/>
            <circle cx="-12" cy="8" r="6" fill="#451A03"/>
            <rect x="14" y="0" width="44" height="8" rx="3" fill="#92400E"/>
            <rect x="54" y="-3" width="12" height="14" rx="3" fill="#D97706" stroke="#78350F" stroke-width="2"/>
          </g>
          <g class="mochi-fx-drum hidden" transform="translate(120,188)">
            <rect x="-26" y="-8" width="52" height="28" rx="8" fill="#6366F1" stroke="#312E81" stroke-width="3"/>
            <ellipse cx="0" cy="-8" rx="26" ry="9" fill="#FEF3C7" stroke="#312E81" stroke-width="3"/>
            <path d="M-24 2 L-10 18 L4 2 L18 18 L24 6" fill="none" stroke="#FBBF24" stroke-width="3" stroke-linejoin="round"/>
          </g>
        </g>
      </svg>`;
  }

  class MochiRig {
    constructor(mountEl) {
      this.mountEl = typeof mountEl === "string" ? document.getElementById(mountEl) : mountEl;
      if (!this.mountEl) return;
      rigCounter += 1;
      this.uid = `mochi-rig-${rigCounter}`;
      this.mountEl.innerHTML = buildMochiMarkup(this.uid);
      this.svg = this.mountEl.querySelector("svg.mochi-svg");
      this.pupilLeft = this.svg.querySelector(".mochi-pupil-left");
      this.pupilRight = this.svg.querySelector(".mochi-pupil-right");

      this.currentPose = "idle";
      this.activeReaction = null;
      this.reactionTimer = null;
      this.blinkTimer = null;

      this.scheduleBlink();
    }

    scheduleBlink() {
      if (!this.svg) return;
      const delay = 2600 + Math.random() * 2400;
      this.blinkTimer = setTimeout(() => {
        if (this.svg && !this.activeReaction && this.currentPose !== "peekaboo") {
          this.svg.classList.add("is-blinking");
          setTimeout(() => {
            if (this.svg) this.svg.classList.remove("is-blinking");
          }, 135);
        }
        this.scheduleBlink();
      }, delay);
    }

    lookAt(clientX, clientY) {
      if (!this.svg || !this.pupilLeft || !this.pupilRight) return;
      const rect = this.svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const eyeCenterX = rect.left + rect.width * 0.5;
      const eyeCenterY = rect.top + rect.height * (116 / 240);
      const dx = clientX - eyeCenterX;
      const dy = clientY - eyeCenterY;
      const dist = Math.hypot(dx, dy) || 1;
      const maxOffset = 4.6;
      const mag = Math.min(maxOffset, dist / 28);
      const tx = (dx / dist) * mag;
      const ty = (dy / dist) * mag;

      this.pupilLeft.setAttribute("transform", `translate(${tx.toFixed(2)}, ${ty.toFixed(2)})`);
      this.pupilRight.setAttribute("transform", `translate(${tx.toFixed(2)}, ${ty.toFixed(2)})`);
    }

    resetLook() {
      if (!this.pupilLeft || !this.pupilRight) return;
      this.pupilLeft.setAttribute("transform", "translate(0, 0)");
      this.pupilRight.setAttribute("transform", "translate(0, 0)");
    }

    setPose(pose) {
      if (!this.svg) return;
      ["idle", "peekaboo", "eager", "cheer", "listen"].forEach((p) => {
        this.svg.classList.remove(`pose-${p}`);
      });
      this.currentPose = pose || "idle";
      if (this.currentPose !== "idle") {
        this.svg.classList.add(`pose-${this.currentPose}`);
      }
      if (this.currentPose === "peekaboo") {
        this.resetLook();
      }
    }

    clearFaceFX() {
      if (!this.svg) return;
      const hide = (sel) => {
        const el = this.svg.querySelector(sel);
        if (el) el.classList.add("hidden");
      };
      const show = (sel) => {
        const el = this.svg.querySelector(sel);
        if (el) el.classList.remove("hidden");
      };
      show(".mochi-eyes-normal");
      hide(".mochi-eyes-sour");
      hide(".mochi-eyes-happy");
      hide(".mochi-eyes-star");

      show(".mochi-mouth-normal");
      hide(".mochi-mouth-open");
      hide(".mochi-mouth-sour");
      hide(".mochi-mouth-tongue");

      hide(".mochi-fx-milk");
      hide(".mochi-fx-cream");
      hide(".mochi-fx-sour");
      hide(".mochi-fx-freeze");
      hide(".mochi-fx-ew");
      hide(".mochi-fx-guitar");
      hide(".mochi-fx-drum");
    }

    triggerReaction(reaction, durationMs = 1750) {
      if (!this.svg) return;
      if (this.reactionTimer) {
        clearTimeout(this.reactionTimer);
        this.reactionTimer = null;
      }
      if (this.activeReaction) {
        this.svg.classList.remove(`react-${this.activeReaction}`);
      }
      this.clearFaceFX();

      this.activeReaction = reaction;
      this.svg.classList.add(`react-${reaction}`);

      const hide = (sel) => {
        const el = this.svg.querySelector(sel);
        if (el) el.classList.add("hidden");
      };
      const show = (sel) => {
        const el = this.svg.querySelector(sel);
        if (el) el.classList.remove("hidden");
      };

      switch (reaction) {
        case "sour_pucker":
          hide(".mochi-eyes-normal"); show(".mochi-eyes-sour");
          hide(".mochi-mouth-normal"); show(".mochi-mouth-sour");
          show(".mochi-fx-sour");
          break;
        case "cold_freeze":
          hide(".mochi-mouth-normal"); show(".mochi-mouth-tongue");
          show(".mochi-fx-freeze");
          break;
        case "milk_mustache":
          hide(".mochi-eyes-normal"); show(".mochi-eyes-happy");
          hide(".mochi-mouth-normal"); show(".mochi-mouth-tongue");
          show(".mochi-fx-milk");
          break;
        case "cake_cream":
          hide(".mochi-eyes-normal"); show(".mochi-eyes-happy");
          hide(".mochi-mouth-normal"); show(".mochi-mouth-open");
          show(".mochi-fx-cream");
          break;
        case "star_love":
        case "pose_royal":
        case "pose_super":
          hide(".mochi-eyes-normal"); show(".mochi-eyes-star");
          hide(".mochi-mouth-normal"); show(".mochi-mouth-open");
          break;
        case "ew":
          hide(".mochi-eyes-normal"); show(".mochi-eyes-sour");
          hide(".mochi-mouth-normal"); show(".mochi-mouth-sour");
          show(".mochi-fx-ew");
          break;
        case "surprised":
          hide(".mochi-mouth-normal"); show(".mochi-mouth-open");
          break;
        case "giggle":
        case "try_again":
        case "tickle":
        case "yummy_crunch":
        case "yummy_munch":
        case "pose_happy":
        case "pose_cool":
        case "pose_jump":
          hide(".mochi-eyes-normal"); show(".mochi-eyes-happy");
          hide(".mochi-mouth-normal"); show(".mochi-mouth-open");
          break;
        case "play_guitar":
          hide(".mochi-eyes-normal"); show(".mochi-eyes-happy");
          hide(".mochi-mouth-normal"); show(".mochi-mouth-open");
          show(".mochi-fx-guitar");
          break;
        case "play_drum":
          hide(".mochi-eyes-normal"); show(".mochi-eyes-happy");
          hide(".mochi-mouth-normal"); show(".mochi-mouth-open");
          show(".mochi-fx-drum");
          break;
        default:
          hide(".mochi-eyes-normal"); show(".mochi-eyes-happy");
          break;
      }

      this.reactionTimer = setTimeout(() => {
        if (!this.svg) return;
        this.svg.classList.remove(`react-${reaction}`);
        this.activeReaction = null;
        this.clearFaceFX();
      }, durationMs);
    }

    setOutfit(outfit = {}) {
      if (!this.svg) return;
      ["back", "feet", "neck", "eyes", "head", "ear"].forEach((slot) => {
        const g = this.svg.querySelector(`.mochi-slot-${slot}`);
        if (g) {
          g.innerHTML = buildOutfitSVG(slot, outfit[slot] || null);
        }
      });
    }

    destroy() {
      if (this.blinkTimer) clearTimeout(this.blinkTimer);
      if (this.reactionTimer) clearTimeout(this.reactionTimer);
    }
  }

  window.MochiRig = MochiRig;
})();
