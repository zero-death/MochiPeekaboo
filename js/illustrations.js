/**
 * 2D Picture-Book Storybook SVG Art Library
 *  - 4 Cozy Room Backgrounds (Kitchen, Bedroom, Garden, Toyhouse)
 *  - 15 Double-Layer Interactive Hiding Props (interior recess + animated outer cover/halves)
 *  - 24 High-Recognition Rounded Treasures (8 Food, 8 Outfit, 8 Toys/Pals)
 *  - 3 Silly Distractors (Stinky Sock, Sleepy Mouse, Silly Bubbles)
 *  - Lobby Room Vignettes & Toyhouse House Banner Icon
 */
(function () {
  "use strict";

  // ==================== ROOM BACKGROUNDS ====================
  function getRoomBackground(roomId) {
    switch (roomId) {
      case "kitchen":
        return `
        <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="k-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFF5E4"/><stop offset="100%" stop-color="#FFE3C2"/>
            </linearGradient>
            <pattern id="k-tile" width="44" height="44" patternUnits="userSpaceOnUse">
              <rect width="44" height="44" fill="#FFF7EE" stroke="#F4D7BC" stroke-width="2"/>
            </pattern>
            <pattern id="k-floor" width="80" height="80" patternUnits="userSpaceOnUse">
              <rect width="80" height="80" fill="#FBE5C8"/>
              <rect width="40" height="40" fill="#F3C9A2"/>
              <rect x="40" y="40" width="40" height="40" fill="#F3C9A2"/>
            </pattern>
          </defs>
          <rect width="1000" height="450" fill="url(#k-wall)"/>
          <rect y="260" width="1000" height="190" fill="url(#k-tile)"/>
          <rect y="450" width="1000" height="170" fill="url(#k-floor)"/>
          <rect y="440" width="1000" height="18" fill="#D99B66" stroke="#B07243" stroke-width="2"/>
          <!-- Bunting flags -->
          <path d="M40 30 Q260 95 500 40 Q740 95 960 28" fill="none" stroke="#C88D5E" stroke-width="3"/>
          <polygon points="120,52 152,60 132,88" fill="#FF8A5B"/>
          <polygon points="210,68 242,70 226,100" fill="#FBBF24"/>
          <polygon points="300,66 332,62 320,94" fill="#38BDF8"/>
          <polygon points="620,62 652,68 632,96" fill="#FB7185"/>
          <polygon points="710,70 742,68 728,98" fill="#34D399"/>
          <polygon points="800,56 832,48 820,80" fill="#FBBF24"/>
          <!-- Sunny window left -->
          <rect x="52" y="96" width="165" height="150" rx="22" fill="#BAE6FD" stroke="#FFFFFF" stroke-width="10"/>
          <circle cx="96" cy="138" r="22" fill="#FDE047"/>
          <ellipse cx="166" cy="156" rx="28" ry="14" fill="#FFFFFF" opacity="0.9"/>
          <line x1="134" y1="96" x2="134" y2="246" stroke="#FFFFFF" stroke-width="7"/>
          <line x1="52" y1="172" x2="217" y2="172" stroke="#FFFFFF" stroke-width="7"/>
          <rect x="42" y="242" width="185" height="16" rx="8" fill="#FFE8CC" stroke="#E0A978" stroke-width="3"/>
          <!-- Cute counter strip -->
          <rect x="360" y="340" width="600" height="22" rx="8" fill="#E8A872" stroke="#B87645" stroke-width="3"/>
          <!-- Wall clock -->
          <circle cx="520" cy="64" r="28" fill="#FFFFFF" stroke="#FF8A5B" stroke-width="6"/>
          <line x1="520" y1="64" x2="520" y2="48" stroke="#3B2B25" stroke-width="4" stroke-linecap="round"/>
          <line x1="520" y1="64" x2="533" y2="68" stroke="#3B2B25" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Potted herb -->
          <path d="M242 238 L278 238 L272 264 L248 264 Z" fill="#E07A5F"/>
          <circle cx="252" cy="226" r="13" fill="#4ADE80"/>
          <circle cx="268" cy="222" r="12" fill="#22C55E"/>
        </svg>`;

      case "bedroom":
        return `
        <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="b-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#EDE9FE"/><stop offset="100%" stop-color="#FCE7F3"/>
            </linearGradient>
            <pattern id="b-dots" width="52" height="52" patternUnits="userSpaceOnUse">
              <circle cx="14" cy="14" r="4" fill="#FFFFFF" opacity="0.72"/>
              <circle cx="40" cy="38" r="3" fill="#DDD6FE" opacity="0.8"/>
            </pattern>
            <linearGradient id="b-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#E7C29E"/><stop offset="100%" stop-color="#D4A373"/>
            </linearGradient>
          </defs>
          <rect width="1000" height="448" fill="url(#b-wall)"/>
          <rect width="1000" height="448" fill="url(#b-dots)"/>
          <rect y="448" width="1000" height="172" fill="url(#b-floor)"/>
          <rect y="438" width="1000" height="18" fill="#FFFFFF" opacity="0.85"/>
          <!-- Fairy lights -->
          <path d="M20 44 Q280 96 520 42 Q760 98 980 40" fill="none" stroke="#8B7EFF" stroke-width="3" opacity="0.6"/>
          <circle cx="100" cy="64" r="8" fill="#FEF08A"/>
          <circle cx="210" cy="76" r="8" fill="#FDA4AF"/>
          <circle cx="320" cy="68" r="8" fill="#7DD3FC"/>
          <circle cx="640" cy="68" r="8" fill="#FEF08A"/>
          <circle cx="755" cy="78" r="8" fill="#F9A8D4"/>
          <circle cx="880" cy="62" r="8" fill="#7DD3FC"/>
          <!-- Cozy rug -->
          <ellipse cx="520" cy="545" rx="310" ry="44" fill="#FBCFE8" stroke="#FFFFFF" stroke-width="6" stroke-dasharray="14 8"/>
          <!-- Cute framed cat picture -->
          <rect x="86" y="102" width="118" height="106" rx="18" fill="#FFFFFF" stroke="#C4B5FD" stroke-width="7"/>
          <circle cx="145" cy="158" r="24" fill="#3B384A"/>
          <polygon points="125,144 128,124 141,138" fill="#3B384A"/>
          <polygon points="165,144 162,124 149,138" fill="#3B384A"/>
          <circle cx="136" cy="156" r="5" fill="#38BDF8"/>
          <circle cx="154" cy="156" r="5" fill="#FB7185"/>
          <!-- Cloud wall shelf -->
          <path d="M685 162 Q685 138 712 138 Q724 120 748 128 Q776 116 798 134 Q824 134 824 162 Z" fill="#FFFFFF" opacity="0.9"/>
        </svg>`;

      case "garden":
        return `
        <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#9BE2FF"/><stop offset="100%" stop-color="#E3F9FF"/>
            </linearGradient>
            <linearGradient id="g-hill1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#8CE07A"/><stop offset="100%" stop-color="#58B957"/>
            </linearGradient>
            <linearGradient id="g-grass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#6DD45B"/><stop offset="100%" stop-color="#3DA34D"/>
            </linearGradient>
          </defs>
          <rect width="1000" height="360" fill="url(#g-sky)"/>
          <!-- Smiling sun -->
          <circle cx="146" cy="92" r="52" fill="#FDE047" opacity="0.35"/>
          <circle cx="146" cy="92" r="38" fill="#FACC15"/>
          <circle cx="136" cy="86" r="4" fill="#92400E"/>
          <circle cx="156" cy="86" r="4" fill="#92400E"/>
          <path d="M137 100 Q146 109 155 100" fill="none" stroke="#92400E" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Fluffy clouds -->
          <g fill="#FFFFFF" opacity="0.92">
            <ellipse cx="420" cy="84" rx="52" ry="22"/><circle cx="398" cy="70" r="24"/><circle cx="434" cy="64" r="28"/>
            <ellipse cx="780" cy="108" rx="48" ry="20"/><circle cx="760" cy="96" r="22"/><circle cx="792" cy="90" r="24"/>
          </g>
          <!-- Distant hills -->
          <ellipse cx="220" cy="370" rx="340" ry="120" fill="#A5E887"/>
          <ellipse cx="810" cy="380" rx="360" ry="130" fill="url(#g-hill1)"/>
          <!-- White picket fence -->
          <rect y="330" width="1000" height="12" fill="#FFF8EE" stroke="#E5D5C0" stroke-width="2"/>
          <rect y="366" width="1000" height="12" fill="#FFF8EE" stroke="#E5D5C0" stroke-width="2"/>
          <g fill="#FFFFFF" stroke="#E5D5C0" stroke-width="2">
            <path d="M24 300 L38 286 L52 300 L52 396 L24 396 Z"/>
            <path d="M84 300 L98 286 L112 300 L112 396 L84 396 Z"/>
            <path d="M144 300 L158 286 L172 300 L172 396 L144 396 Z"/>
            <path d="M204 300 L218 286 L232 300 L232 396 L204 396 Z"/>
            <path d="M264 300 L278 286 L292 300 L292 396 L264 396 Z"/>
            <path d="M624 300 L638 286 L652 300 L652 396 L624 396 Z"/>
            <path d="M684 300 L698 286 L712 300 L712 396 L684 396 Z"/>
            <path d="M744 300 L758 286 L772 300 L772 396 L744 396 Z"/>
            <path d="M804 300 L818 286 L832 300 L832 396 L804 396 Z"/>
            <path d="M864 300 L878 286 L892 300 L892 396 L864 396 Z"/>
            <path d="M924 300 L938 286 L952 300 L952 396 L924 396 Z"/>
          </g>
          <!-- Meadow foreground -->
          <rect y="388" width="1000" height="232" fill="url(#g-grass)"/>
          <!-- Stepping stone path -->
          <ellipse cx="480" cy="570" rx="58" ry="18" fill="#FDE6C4" opacity="0.88"/>
          <ellipse cx="595" cy="545" rx="44" ry="14" fill="#FDE6C4" opacity="0.82"/>
          <ellipse cx="360" cy="540" rx="38" ry="12" fill="#FDE6C4" opacity="0.82"/>
          <!-- Tiny daisies -->
          <g>
            <circle cx="106" cy="554" r="6" fill="#FFFFFF"/><circle cx="106" cy="554" r="3" fill="#FACC15"/>
            <circle cx="290" cy="492" r="7" fill="#FFFFFF"/><circle cx="290" cy="492" r="3.5" fill="#FACC15"/>
            <circle cx="678" cy="500" r="6" fill="#FECDD3"/><circle cx="678" cy="500" r="3" fill="#FACC15"/>
            <circle cx="888" cy="552" r="7" fill="#FFFFFF"/><circle cx="888" cy="552" r="3.5" fill="#FACC15"/>
          </g>
        </svg>`;

      case "toyhouse":
      default:
        return `
        <svg viewBox="0 0 1000 540" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="t-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFF5E9"/><stop offset="100%" stop-color="#FFE6EF"/>
            </linearGradient>
            <linearGradient id="t-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#F2CBA0"/><stop offset="100%" stop-color="#E0AC7C"/>
            </linearGradient>
          </defs>
          <rect width="1000" height="350" fill="url(#t-wall)"/>
          <!-- Soft vertical wainscoting -->
          <rect y="235" width="1000" height="118" fill="#FFF9F2" stroke="#F4D6C0" stroke-width="3"/>
          <g stroke="#F4DFCF" stroke-width="3">
            <line x1="100" y1="238" x2="100" y2="352"/><line x1="200" y1="238" x2="200" y2="352"/>
            <line x1="300" y1="238" x2="300" y2="352"/><line x1="700" y1="238" x2="700" y2="352"/>
            <line x1="800" y1="238" x2="800" y2="352"/><line x1="900" y1="238" x2="900" y2="352"/>
          </g>
          <rect y="352" width="1000" height="188" fill="url(#t-floor)"/>
          <!-- Large sunny arched window center-back -->
          <path d="M360 250 L360 120 Q500 18 640 120 L640 250 Z" fill="#C9EEFF" stroke="#FFFFFF" stroke-width="14"/>
          <line x1="500" y1="70" x2="500" y2="250" stroke="#FFFFFF" stroke-width="9"/>
          <line x1="360" y1="168" x2="640" y2="168" stroke="#FFFFFF" stroke-width="9"/>
          <circle cx="425" cy="126" r="24" fill="#FDE047"/>
          <ellipse cx="578" cy="140" rx="34" ry="16" fill="#FFFFFF" opacity="0.9"/>
          <!-- Scalloped pastel bunting -->
          <path d="M30 42 Q210 92 380 42 M620 42 Q800 92 970 42" fill="none" stroke="#E0A99B" stroke-width="3"/>
          <polygon points="90,54 126,64 102,94" fill="#38BDF8"/>
          <polygon points="180,68 216,72 198,104" fill="#FB7185"/>
          <polygon points="270,64 306,58 292,92" fill="#FBBF24"/>
          <polygon points="695,58 731,66 711,96" fill="#34D399"/>
          <polygon points="785,72 821,70 805,102" fill="#A78BFA"/>
          <polygon points="875,58 911,50 897,84" fill="#FB7185"/>
          <!-- Left wooden toy shelf -->
          <rect x="92" y="152" width="166" height="14" rx="7" fill="#D99B66" stroke="#A66D3F" stroke-width="2.5"/>
          <rect x="114" y="124" width="28" height="28" rx="6" fill="#38BDF8"/>
          <rect x="150" y="116" width="24" height="36" rx="5" fill="#FB7185"/>
          <circle cx="214" cy="136" r="16" fill="#FBBF24"/>
          <!-- Right potted monstera -->
          <path d="M840 318 L906 318 L896 374 L850 374 Z" fill="#F4A261" stroke="#BC6C25" stroke-width="3"/>
          <ellipse cx="854" cy="284" rx="22" ry="34" transform="rotate(-22 854 284)" fill="#34D399"/>
          <ellipse cx="892" cy="280" rx="22" ry="34" transform="rotate(20 892 280)" fill="#10B981"/>
          <ellipse cx="873" cy="264" rx="18" ry="30" fill="#4ADE80"/>
        </svg>`;
    }
  }

  // ==================== 15 DOUBLE-LAYER INTERACTIVE HIDING PROPS ====================
  function getPropParts(propId) {
    switch (propId) {
      // ----- KITCHEN (5) -----
      case "fridge":
        return {
          interior: `<svg viewBox="0 0 160 220"><rect x="10" y="10" width="140" height="200" rx="22" fill="#E0F2FE" stroke="#0284C7" stroke-width="6"/><rect x="20" y="20" width="120" height="180" rx="14" fill="#F0F9FF"/><line x1="20" y1="88" x2="140" y2="88" stroke="#BAE6FD" stroke-width="6"/><line x1="20" y1="146" x2="140" y2="146" stroke="#BAE6FD" stroke-width="6"/><ellipse cx="80" cy="186" rx="46" ry="8" fill="#7DD3FC" opacity="0.35"/></svg>`,
          cover: `<svg viewBox="0 0 160 220"><rect x="10" y="10" width="140" height="200" rx="22" fill="#7DD3FC" stroke="#0369A1" stroke-width="6"/><rect x="22" y="22" width="116" height="176" rx="15" fill="#99E1FF" opacity="0.55"/><line x1="12" y1="82" x2="148" y2="82" stroke="#0369A1" stroke-width="5"/><rect x="116" y="34" width="14" height="36" rx="7" fill="#FFFFFF" stroke="#0369A1" stroke-width="3"/><rect x="116" y="98" width="14" height="54" rx="7" fill="#FFFFFF" stroke="#0369A1" stroke-width="3"/><circle cx="50" cy="46" r="10" fill="#FDE047"/><circle cx="52" cy="134" r="11" fill="#FB7185"/></svg>`
        };
      case "cabinet":
        return {
          interior: `<svg viewBox="0 0 180 140"><rect x="10" y="10" width="160" height="120" rx="16" fill="#9C6644" stroke="#5E3A24" stroke-width="6"/><rect x="22" y="22" width="136" height="96" rx="10" fill="#7F4F24"/><rect x="22" y="72" width="136" height="10" fill="#B08968"/></svg>`,
          cover: `<svg viewBox="0 0 180 140"><rect x="10" y="10" width="160" height="120" rx="16" fill="#FFD6A5" stroke="#B07243" stroke-width="6"/><rect x="24" y="24" width="132" height="92" rx="10" fill="#FFE5C2" stroke="#D99B66" stroke-width="4"/><circle cx="42" cy="70" r="11" fill="#FF8A5B" stroke="#9C4221" stroke-width="3"/></svg>`
        };
      case "pot":
        return {
          interior: `<svg viewBox="0 0 160 150"><ellipse cx="20" cy="78" rx="14" ry="11" fill="none" stroke="#991B1B" stroke-width="6"/><ellipse cx="140" cy="78" rx="14" ry="11" fill="none" stroke="#991B1B" stroke-width="6"/><path d="M24 62 L136 62 L128 124 Q126 140 80 140 Q34 140 32 124 Z" fill="#F97316" stroke="#9A3412" stroke-width="6"/><ellipse cx="80" cy="62" rx="56" ry="18" fill="#431407" stroke="#9A3412" stroke-width="5"/><ellipse cx="80" cy="64" rx="46" ry="12" fill="#7C2D12"/></svg>`,
          cover: `<svg viewBox="0 0 160 150"><path d="M20 64 Q24 22 80 22 Q136 22 140 64 Z" fill="#FB923C" stroke="#9A3412" stroke-width="6"/><ellipse cx="80" cy="64" rx="60" ry="13" fill="#FDBA74" stroke="#9A3412" stroke-width="5"/><circle cx="80" cy="18" r="12" fill="#EF4444" stroke="#991B1B" stroke-width="4"/><path d="M44 46 Q62 32 82 32" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.65"/></svg>`
        };
      case "oven":
        return {
          interior: `<svg viewBox="0 0 180 180"><rect x="10" y="10" width="160" height="160" rx="18" fill="#FFF3E0" stroke="#C2410C" stroke-width="6"/><circle cx="44" cy="28" r="8" fill="#FB7185"/><circle cx="72" cy="28" r="8" fill="#FACC15"/><circle cx="100" cy="28" r="8" fill="#38BDF8"/><rect x="26" y="48" width="128" height="106" rx="12" fill="#451A03" stroke="#9A3412" stroke-width="5"/><line x1="26" y1="118" x2="154" y2="118" stroke="#D6D3D1" stroke-width="5"/></svg>`,
          cover: `<svg viewBox="0 0 180 180"><rect x="22" y="46" width="136" height="110" rx="14" fill="#FFAB73" stroke="#C2410C" stroke-width="6"/><rect x="38" y="76" width="104" height="62" rx="10" fill="#7C2D12" stroke="#FFF3E0" stroke-width="5"/><rect x="44" y="82" width="92" height="50" rx="6" fill="#FDBA74" opacity="0.28"/><rect x="48" y="56" width="84" height="11" rx="5.5" fill="#FFFFFF" stroke="#C2410C" stroke-width="3"/></svg>`
        };
      case "basket":
        return {
          interior: `<svg viewBox="0 0 170 135"><path d="M20 56 L150 56 L136 122 L34 122 Z" fill="#D97706" stroke="#78350F" stroke-width="6"/><path d="M28 64 L142 64" stroke="#FEF08A" stroke-width="6" stroke-dasharray="12 10"/><path d="M32 86 L138 86" stroke="#92400E" stroke-width="4"/><path d="M36 106 L134 106" stroke="#92400E" stroke-width="4"/><ellipse cx="85" cy="56" rx="64" ry="16" fill="#78350F"/><ellipse cx="85" cy="58" rx="56" ry="11" fill="#FCA5A5"/></svg>`,
          cover: `<svg viewBox="0 0 170 135"><path d="M40 52 Q85 -4 130 52" fill="none" stroke="#92400E" stroke-width="9" stroke-linecap="round"/><ellipse cx="85" cy="54" rx="68" ry="18" fill="#F59E0B" stroke="#78350F" stroke-width="6"/><path d="M24 54 Q85 72 146 54" fill="none" stroke="#EF4444" stroke-width="6" stroke-dasharray="10 8"/></svg>`
        };

      // ----- BEDROOM (5) -----
      case "wardrobe":
        return {
          interior: `<svg viewBox="0 0 170 230"><rect x="10" y="10" width="150" height="210" rx="20" fill="#6D28D9" stroke="#4C1D95" stroke-width="6"/><rect x="22" y="22" width="126" height="186" rx="12" fill="#4C1D95"/><line x1="22" y1="62" x2="148" y2="62" stroke="#FDE68A" stroke-width="7"/><rect x="22" y="156" width="126" height="10" fill="#7C3AED"/></svg>`,
          cover: `<svg viewBox="0 0 170 230"><rect x="10" y="10" width="150" height="210" rx="20" fill="#C4B5FD" stroke="#5B21B6" stroke-width="6"/><rect x="26" y="26" width="118" height="178" rx="12" fill="#DDD6FE" stroke="#8B5CF6" stroke-width="4"/><circle cx="122" cy="116" r="12" fill="#FBBF24" stroke="#92400E" stroke-width="3"/><polygon points="85,62 90,74 103,74 92,82 96,94 85,86 74,94 78,82 67,74 80,74" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/></svg>`
        };
      case "curtain":
        return {
          interior: `<svg viewBox="0 0 190 160"><rect x="14" y="12" width="162" height="136" rx="18" fill="#BAE6FD" stroke="#FFFFFF" stroke-width="8"/><circle cx="124" cy="54" r="18" fill="#FDE047"/><ellipse cx="66" cy="68" rx="26" ry="13" fill="#FFFFFF"/><line x1="95" y1="12" x2="95" y2="148" stroke="#FFFFFF" stroke-width="6"/><line x1="14" y1="84" x2="176" y2="84" stroke="#FFFFFF" stroke-width="6"/><rect x="4" y="6" width="182" height="12" rx="6" fill="#D97706"/></svg>`,
          coverLeft: `<svg viewBox="0 0 190 160"><path d="M10 12 L96 12 L96 148 Q52 156 12 146 Z" fill="#FB7185" stroke="#BE123C" stroke-width="5"/><path d="M36 14 L34 148 M64 14 L62 148" stroke="#FDA4AF" stroke-width="4" opacity="0.7"/></svg>`,
          coverRight: `<svg viewBox="0 0 190 160"><path d="M94 12 L180 12 L178 146 Q138 156 94 148 Z" fill="#FB7185" stroke="#BE123C" stroke-width="5"/><path d="M126 14 L128 148 M154 14 L156 148" stroke="#FDA4AF" stroke-width="4" opacity="0.7"/></svg>`
        };
      case "blanket":
        return {
          interior: `<svg viewBox="0 0 200 150"><rect x="10" y="16" width="180" height="124" rx="24" fill="#FFF7ED" stroke="#A78BFA" stroke-width="6"/><rect x="24" y="28" width="152" height="100" rx="16" fill="#EDE9FE"/><circle cx="62" cy="60" r="6" fill="#FFFFFF"/><circle cx="140" cy="86" r="7" fill="#FFFFFF"/><circle cx="100" cy="106" r="5" fill="#FFFFFF"/></svg>`,
          cover: `<svg viewBox="0 0 200 150"><path d="M10 26 Q100 10 190 26 L190 122 Q165 140 140 124 Q120 140 100 124 Q80 140 60 124 Q35 140 10 122 Z" fill="#A78BFA" stroke="#5B21B6" stroke-width="6" stroke-linejoin="round"/><path d="M24 58 Q100 44 176 58" stroke="#FBCFE8" stroke-width="6" stroke-dasharray="14 10" fill="none" stroke-linecap="round"/><path d="M24 90 Q100 76 176 90" stroke="#FEF08A" stroke-width="6" stroke-dasharray="14 10" fill="none" stroke-linecap="round"/></svg>`
        };
      case "pillow":
        return {
          interior: `<svg viewBox="0 0 170 125"><rect x="12" y="14" width="146" height="96" rx="20" fill="#DDD6FE" stroke="#7C3AED" stroke-width="5"/><rect x="22" y="24" width="126" height="76" rx="14" fill="#F5F3FF"/></svg>`,
          cover: `<svg viewBox="0 0 170 125"><path d="M22 22 Q85 8 148 22 Q162 62 148 104 Q85 118 22 104 Q8 62 22 22 Z" fill="#FBCFE8" stroke="#DB2777" stroke-width="6"/><polygon points="85,38 91,52 106,52 94,61 98,75 85,67 72,75 76,61 64,52 79,52" fill="#FFFFFF"/></svg>`
        };
      case "toybox":
        return {
          interior: `<svg viewBox="0 0 180 160"><rect x="14" y="48" width="152" height="98" rx="14" fill="#F59E0B" stroke="#92400E" stroke-width="6"/><rect x="24" y="54" width="132" height="82" rx="8" fill="#78350F"/><path d="M20 86 L160 86" stroke="#FBBF24" stroke-width="8"/></svg>`,
          cover: `<svg viewBox="0 0 180 160"><path d="M10 52 Q20 12 90 12 Q160 12 170 52 Z" fill="#FBBF24" stroke="#92400E" stroke-width="6"/><rect x="10" y="46" width="160" height="16" rx="8" fill="#FB7185" stroke="#9F1239" stroke-width="4"/><circle cx="90" cy="30" r="10" fill="#38BDF8" stroke="#FFFFFF" stroke-width="3"/></svg>`
        };

      // ----- GARDEN (5) -----
      case "treehole":
        return {
          interior: `<svg viewBox="0 0 170 230"><path d="M40 220 Q48 140 34 72 L136 72 Q122 140 132 220 Z" fill="#A16207" stroke="#5C3409" stroke-width="6"/><ellipse cx="85" cy="54" rx="76" ry="48" fill="#4ADE80" stroke="#15803D" stroke-width="6"/><ellipse cx="62" cy="40" rx="34" ry="26" fill="#86EFAC"/><path d="M56 176 L56 132 Q85 96 114 132 L114 176 Z" fill="#3B1D0A" stroke="#5C3409" stroke-width="5"/></svg>`,
          cover: `<svg viewBox="0 0 170 230"><path d="M54 178 L54 132 Q85 94 116 132 L116 178 Z" fill="#FBBF24" stroke="#78350F" stroke-width="5"/><line x1="74" y1="114" x2="74" y2="176" stroke="#B45309" stroke-width="3"/><line x1="96" y1="114" x2="96" y2="176" stroke="#B45309" stroke-width="3"/><circle cx="102" cy="148" r="8" fill="#EF4444" stroke="#7F1D1D" stroke-width="2.5"/></svg>`
        };
      case "tent":
        return {
          interior: `<svg viewBox="0 0 200 155"><polygon points="100,12 188,142 12,142" fill="#FEF3C7" stroke="#B45309" stroke-width="6" stroke-linejoin="round"/><polygon points="100,36 146,140 54,140" fill="#451A03"/><circle cx="100" cy="70" r="14" fill="#FDE047" opacity="0.55"/></svg>`,
          coverLeft: `<svg viewBox="0 0 200 155"><polygon points="100,12 100,142 12,142" fill="#38BDF8" stroke="#0369A1" stroke-width="5" stroke-linejoin="round"/><path d="M62 68 L100 68 L100 92 L46 92 Z" fill="#FDE047"/></svg>`,
          coverRight: `<svg viewBox="0 0 200 155"><polygon points="100,12 188,142 100,142" fill="#FB7185" stroke="#BE123C" stroke-width="5" stroke-linejoin="round"/><path d="M100 68 L138 68 L154 92 L100 92 Z" fill="#FDE047"/></svg>`
        };
      case "bush":
        return {
          interior: `<svg viewBox="0 0 200 150"><ellipse cx="100" cy="86" rx="82" ry="52" fill="#14532D" stroke="#052E16" stroke-width="5"/><ellipse cx="100" cy="92" rx="64" ry="38" fill="#166534"/></svg>`,
          coverLeft: `<svg viewBox="0 0 200 150"><circle cx="56" cy="88" r="46" fill="#22C55E" stroke="#15803D" stroke-width="5"/><circle cx="82" cy="58" r="38" fill="#4ADE80" stroke="#15803D" stroke-width="5"/><circle cx="48" cy="74" r="9" fill="#FB7185"/><circle cx="48" cy="74" r="4" fill="#FDE047"/><circle cx="76" cy="106" r="8" fill="#FEF08A"/></svg>`,
          coverRight: `<svg viewBox="0 0 200 150"><circle cx="144" cy="88" r="46" fill="#22C55E" stroke="#15803D" stroke-width="5"/><circle cx="118" cy="58" r="38" fill="#4ADE80" stroke="#15803D" stroke-width="5"/><circle cx="152" cy="76" r="9" fill="#F472B6"/><circle cx="152" cy="76" r="4" fill="#FDE047"/><circle cx="122" cy="106" r="8" fill="#FFFFFF"/></svg>`
        };
      case "barrel":
        return {
          interior: `<svg viewBox="0 0 160 175"><path d="M30 48 Q12 106 32 162 L128 162 Q148 106 130 48 Z" fill="#B45309" stroke="#78350F" stroke-width="6"/><path d="M22 92 L138 92 M24 134 L136 134" stroke="#475569" stroke-width="8"/><ellipse cx="80" cy="48" rx="50" ry="15" fill="#451A03" stroke="#78350F" stroke-width="5"/></svg>`,
          cover: `<svg viewBox="0 0 160 175"><ellipse cx="80" cy="46" rx="54" ry="18" fill="#D97706" stroke="#78350F" stroke-width="6"/><circle cx="80" cy="44" r="9" fill="#FDE047" stroke="#78350F" stroke-width="3"/></svg>`
        };
      case "flowerpot":
        return {
          interior: `<svg viewBox="0 0 155 150"><path d="M26 56 L129 56 L114 140 L41 140 Z" fill="#E07A5F" stroke="#9A3412" stroke-width="6"/><rect x="16" y="42" width="123" height="20" rx="9" fill="#F4A261" stroke="#9A3412" stroke-width="5"/><ellipse cx="77" cy="48" rx="50" ry="10" fill="#5C3A21"/></svg>`,
          cover: `<svg viewBox="0 0 155 150"><ellipse cx="77" cy="44" rx="46" ry="20" fill="#4ADE80" stroke="#15803D" stroke-width="5"/><circle cx="77" cy="22" r="14" fill="#FB7185" stroke="#BE123C" stroke-width="3"/><circle cx="77" cy="22" r="6" fill="#FDE047"/></svg>`
        };
      default:
        return { interior: "", cover: "" };
    }
  }

  // ==================== 24 ITEMS (FOOD / OUTFIT / TOYS) ====================
  function getItemSVG(itemId) {
    switch (itemId) {
      // ----- 8 FOODS -----
      case "apple":
        return `<svg viewBox="0 0 120 120"><path d="M60 32 Q62 12 74 10" stroke="#78350F" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="78" cy="22" rx="14" ry="8" transform="rotate(-24 78 22)" fill="#4ADE80" stroke="#15803D" stroke-width="3"/><path d="M60 34 C38 22 18 42 22 72 C26 98 46 108 60 100 C74 108 94 98 98 72 C102 42 82 22 60 34 Z" fill="#FF4D6D" stroke="#9F1239" stroke-width="5"/><ellipse cx="42" cy="54" rx="8" ry="14" transform="rotate(20 42 54)" fill="#FFFFFF" opacity="0.45"/></svg>`;
      case "banana":
        return `<svg viewBox="0 0 120 120"><path d="M30 22 Q24 84 96 92 Q78 108 48 100 Q14 86 18 28 Z" fill="#FDE047" stroke="#A16207" stroke-width="5" stroke-linejoin="round"/><path d="M30 22 L22 16" stroke="#78350F" stroke-width="7" stroke-linecap="round"/><path d="M96 92 L102 96" stroke="#78350F" stroke-width="6" stroke-linecap="round"/><path d="M32 42 Q34 78 72 90" stroke="#FEF9C3" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
      case "milk":
        return `<svg viewBox="0 0 120 120"><path d="M36 32 L60 14 L84 32 L88 104 L32 104 Z" fill="#FFFFFF" stroke="#2563EB" stroke-width="5" stroke-linejoin="round"/><rect x="33" y="54" width="54" height="32" fill="#60A5FA"/><circle cx="60" cy="70" r="10" fill="#FFFFFF"/><path d="M36 32 L84 32" stroke="#2563EB" stroke-width="4"/><rect x="52" y="10" width="16" height="8" rx="3" fill="#3B82F6"/></svg>`;
      case "fish":
        return `<svg viewBox="0 0 120 120"><polygon points="88,60 112,38 110,82" fill="#38BDF8" stroke="#0369A1" stroke-width="5" stroke-linejoin="round"/><ellipse cx="56" cy="60" rx="40" ry="26" fill="#7DD3FC" stroke="#0369A1" stroke-width="5"/><path d="M52 36 Q60 18 72 38" fill="#38BDF8" stroke="#0369A1" stroke-width="4"/><circle cx="34" cy="54" r="7" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/><circle cx="33" cy="54" r="3.5" fill="#0F172A"/><path d="M56 50 Q62 60 56 70 M68 48 Q74 60 68 72" stroke="#0284C7" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;
      case "cake":
        return `<svg viewBox="0 0 120 120"><rect x="20" y="64" width="80" height="40" rx="10" fill="#FDE68A" stroke="#B45309" stroke-width="5"/><rect x="20" y="80" width="80" height="10" fill="#F9A8D4"/><path d="M20 66 Q30 48 60 48 Q90 48 100 66 Q90 76 78 66 Q66 78 54 66 Q42 78 30 66 Z" fill="#FFFFFF" stroke="#DB2777" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="38" r="11" fill="#FF4D6D" stroke="#9F1239" stroke-width="4"/><path d="M60 27 Q64 16 74 16" stroke="#15803D" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
      case "lemon":
        return `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="60" rx="44" ry="33" transform="rotate(-18 60 60)" fill="#FACC15" stroke="#A16207" stroke-width="5"/><circle cx="20" cy="72" r="8" fill="#FACC15" stroke="#A16207" stroke-width="4"/><circle cx="100" cy="48" r="8" fill="#FACC15" stroke="#A16207" stroke-width="4"/><path d="M40 44 Q62 34 80 42" stroke="#FEF9C3" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
      case "cookie":
        return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="#F59E0B" stroke="#78350F" stroke-width="5"/><circle cx="42" cy="44" r="6" fill="#451A03"/><circle cx="76" cy="46" r="5" fill="#451A03"/><circle cx="60" cy="62" r="7" fill="#451A03"/><circle cx="44" cy="78" r="5.5" fill="#451A03"/><circle cx="76" cy="80" r="6.5" fill="#451A03"/></svg>`;
      case "icecream":
        return `<svg viewBox="0 0 120 120"><polygon points="40,62 80,62 60,112" fill="#F59E0B" stroke="#92400E" stroke-width="5" stroke-linejoin="round"/><line x1="48" y1="74" x2="72" y2="74" stroke="#B45309" stroke-width="3"/><line x1="52" y1="88" x2="68" y2="88" stroke="#B45309" stroke-width="3"/><circle cx="48" cy="54" r="19" fill="#F472B6" stroke="#BE185D" stroke-width="4"/><circle cx="72" cy="54" r="19" fill="#7DD3FC" stroke="#0284C7" stroke-width="4"/><circle cx="60" cy="34" r="20" fill="#FEF08A" stroke="#CA8A04" stroke-width="4"/><circle cx="60" cy="14" r="7" fill="#EF4444"/></svg>`;

      // ----- 9 OUTFITS & GEAR -----
      case "umbrella":
        return `<svg viewBox="0 0 120 120"><path d="M60 54 L60 94 Q60 106 48 106 Q38 106 38 96" fill="none" stroke="#92400E" stroke-width="7" stroke-linecap="round"/><path d="M12 58 Q16 16 60 16 Q104 16 108 58 Q92 50 76 58 Q60 50 44 58 Q28 50 12 58 Z" fill="#FB7185" stroke="#9F1239" stroke-width="5" stroke-linejoin="round"/><path d="M36 56 Q44 20 60 16 Q76 20 84 56 Z" fill="#FDE047" opacity="0.88"/><circle cx="60" cy="13" r="5" fill="#9F1239"/></svg>`;
      case "hat":
        return `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="82" rx="50" ry="15" fill="#FBBF24" stroke="#B45309" stroke-width="5"/><path d="M26 78 Q30 28 60 28 Q90 28 94 78 Z" fill="#FCD34D" stroke="#B45309" stroke-width="5"/><path d="M28 66 Q60 76 92 66 L93 76 Q60 86 27 76 Z" fill="#FB7185" stroke="#BE123C" stroke-width="3"/></svg>`;
      case "crown":
        return `<svg viewBox="0 0 120 120"><path d="M18 88 L12 36 L40 58 L60 20 L80 58 L108 36 L102 88 Z" fill="#FBBF24" stroke="#B45309" stroke-width="5" stroke-linejoin="round"/><rect x="18" y="80" width="84" height="16" rx="7" fill="#F59E0B" stroke="#B45309" stroke-width="4"/><circle cx="38" cy="88" r="5" fill="#38BDF8"/><circle cx="60" cy="88" r="6" fill="#FB7185"/><circle cx="82" cy="88" r="5" fill="#38BDF8"/></svg>`;
      case "flower":
        return `<svg viewBox="0 0 120 120"><circle cx="60" cy="30" r="20" fill="#FB7185" stroke="#BE123C" stroke-width="4"/><circle cx="90" cy="52" r="20" fill="#FB7185" stroke="#BE123C" stroke-width="4"/><circle cx="78" cy="86" r="20" fill="#FB7185" stroke="#BE123C" stroke-width="4"/><circle cx="42" cy="86" r="20" fill="#FB7185" stroke="#BE123C" stroke-width="4"/><circle cx="30" cy="52" r="20" fill="#FB7185" stroke="#BE123C" stroke-width="4"/><circle cx="60" cy="60" r="18" fill="#FDE047" stroke="#CA8A04" stroke-width="4"/></svg>`;
      case "glasses":
        return `<svg viewBox="0 0 120 120"><circle cx="34" cy="64" r="23" fill="#BAE6FD" fill-opacity="0.55" stroke="#2563EB" stroke-width="7"/><circle cx="86" cy="64" r="23" fill="#FECDD3" fill-opacity="0.55" stroke="#2563EB" stroke-width="7"/><path d="M57 60 Q60 50 63 60" stroke="#2563EB" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M12 56 L22 40 M108 56 L98 40" stroke="#2563EB" stroke-width="6" stroke-linecap="round"/></svg>`;
      case "scarf":
        return `<svg viewBox="0 0 120 120"><path d="M62 62 L84 62 L92 106 L68 106 Z" fill="#EF4444" stroke="#991B1B" stroke-width="5" stroke-linejoin="round"/><path d="M66 78 L87 78 M68 92 L89 92" stroke="#FEF08A" stroke-width="5"/><path d="M18 42 Q60 66 102 42 L106 60 Q60 84 14 60 Z" fill="#EF4444" stroke="#991B1B" stroke-width="5" stroke-linejoin="round"/><path d="M26 52 Q60 68 94 52" stroke="#FEF08A" stroke-width="5" stroke-dasharray="10 8" fill="none"/></svg>`;
      case "bowtie":
        return `<svg viewBox="0 0 120 120"><path d="M60 60 L16 32 Q6 60 16 88 Z" fill="#EC4899" stroke="#9D174D" stroke-width="5" stroke-linejoin="round"/><path d="M60 60 L104 32 Q114 60 104 88 Z" fill="#EC4899" stroke="#9D174D" stroke-width="5" stroke-linejoin="round"/><circle cx="28" cy="52" r="5" fill="#FBCFE8"/><circle cx="28" cy="70" r="4" fill="#FBCFE8"/><circle cx="92" cy="52" r="5" fill="#FBCFE8"/><circle cx="92" cy="70" r="4" fill="#FBCFE8"/><rect x="46" y="46" width="28" height="28" rx="10" fill="#F472B6" stroke="#9D174D" stroke-width="5"/></svg>`;
      case "cape":
        return `<svg viewBox="0 0 120 120"><path d="M36 22 Q60 14 84 22 L106 104 Q60 114 14 104 Z" fill="#E11D48" stroke="#881337" stroke-width="5" stroke-linejoin="round"/><path d="M40 28 Q60 36 80 28" stroke="#FBBF24" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="60" cy="30" r="9" fill="#FDE047" stroke="#92400E" stroke-width="3"/></svg>`;
      case "boots":
        return `<svg viewBox="0 0 120 120"><path d="M22 30 L48 30 L48 76 Q58 80 58 92 L20 92 Z" fill="#FACC15" stroke="#B45309" stroke-width="5" stroke-linejoin="round"/><path d="M66 30 L92 30 L92 76 Q102 80 102 92 L64 92 Z" fill="#FACC15" stroke="#B45309" stroke-width="5" stroke-linejoin="round"/><rect x="19" y="26" width="32" height="10" rx="4" fill="#FEF08A" stroke="#B45309" stroke-width="3"/><rect x="63" y="26" width="32" height="10" rx="4" fill="#FEF08A" stroke="#B45309" stroke-width="3"/></svg>`;

      // ----- 8 TOYS & ANIMAL PALS -----
      case "duck":
        return `<svg viewBox="0 0 120 120"><ellipse cx="62" cy="76" rx="34" ry="26" fill="#FACC15" stroke="#A16207" stroke-width="5"/><circle cx="48" cy="40" r="22" fill="#FDE047" stroke="#A16207" stroke-width="5"/><path d="M28 42 L12 48 L28 54 Z" fill="#F97316" stroke="#9A3412" stroke-width="3.5" stroke-linejoin="round"/><circle cx="42" cy="36" r="5" fill="#1E293B"/><circle cx="40" cy="34" r="1.8" fill="#FFFFFF"/><path d="M52 72 Q72 62 84 78 Q68 88 52 72 Z" fill="#EAB308" stroke="#A16207" stroke-width="3"/></svg>`;
      case "frog":
        return `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="76" rx="36" ry="26" fill="#22C55E" stroke="#15803D" stroke-width="5"/><circle cx="40" cy="38" r="16" fill="#4ADE80" stroke="#15803D" stroke-width="5"/><circle cx="80" cy="38" r="16" fill="#4ADE80" stroke="#15803D" stroke-width="5"/><circle cx="40" cy="38" r="7" fill="#0F172A"/><circle cx="80" cy="38" r="7" fill="#0F172A"/><circle cx="38" cy="35" r="2.5" fill="#FFF"/><circle cx="78" cy="35" r="2.5" fill="#FFF"/><path d="M40 72 Q60 88 80 72" fill="none" stroke="#14532D" stroke-width="5" stroke-linecap="round"/><circle cx="34" cy="68" r="6" fill="#FB7185" opacity="0.6"/><circle cx="86" cy="68" r="6" fill="#FB7185" opacity="0.6"/></svg>`;
      case "dog":
        return `<svg viewBox="0 0 120 120"><ellipse cx="26" cy="54" rx="14" ry="24" transform="rotate(14 26 54)" fill="#C2410C" stroke="#7C2D12" stroke-width="4"/><ellipse cx="94" cy="54" rx="14" ry="24" transform="rotate(-14 94 54)" fill="#C2410C" stroke="#7C2D12" stroke-width="4"/><circle cx="60" cy="58" r="34" fill="#FDBA74" stroke="#9A3412" stroke-width="5"/><ellipse cx="60" cy="72" rx="18" ry="13" fill="#FFF7ED"/><circle cx="46" cy="52" r="6" fill="#1E293B"/><circle cx="74" cy="52" r="6" fill="#1E293B"/><ellipse cx="60" cy="66" rx="7" ry="5" fill="#451A03"/><path d="M54 78 Q60 86 66 78" fill="#FB7185" stroke="#9D174D" stroke-width="2"/></svg>`;
      case "bird":
        return `<svg viewBox="0 0 120 120"><ellipse cx="58" cy="66" rx="32" ry="26" fill="#38BDF8" stroke="#0369A1" stroke-width="5"/><path d="M84 56 L108 42 L94 74 Z" fill="#0284C7" stroke="#0369A1" stroke-width="4" stroke-linejoin="round"/><path d="M26 56 L10 62 L28 68 Z" fill="#FACC15" stroke="#A16207" stroke-width="3.5" stroke-linejoin="round"/><circle cx="42" cy="54" r="6" fill="#0F172A"/><circle cx="40" cy="52" r="2" fill="#FFF"/><path d="M54 64 Q72 56 76 74 Q58 80 54 64 Z" fill="#7DD3FC" stroke="#0369A1" stroke-width="3"/></svg>`;
      case "ball":
        return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="#FB7185" stroke="#9F1239" stroke-width="5"/><path d="M22 38 Q60 64 98 38" fill="none" stroke="#FDE047" stroke-width="14"/><path d="M22 82 Q60 56 98 82" fill="none" stroke="#38BDF8" stroke-width="14"/><circle cx="60" cy="60" r="44" fill="none" stroke="#9F1239" stroke-width="5"/><circle cx="60" cy="60" r="10" fill="#FFFFFF" stroke="#9F1239" stroke-width="4"/></svg>`;
      case "car":
        return `<svg viewBox="0 0 120 120"><path d="M26 68 L38 38 Q42 30 56 30 L78 30 Q90 30 96 68 Z" fill="#7DD3FC" stroke="#991B1B" stroke-width="5" stroke-linejoin="round"/><rect x="12" y="58" width="96" height="32" rx="14" fill="#EF4444" stroke="#991B1B" stroke-width="5"/><circle cx="34" cy="90" r="14" fill="#334155" stroke="#0F172A" stroke-width="4"/><circle cx="34" cy="90" r="5" fill="#FDE047"/><circle cx="86" cy="90" r="14" fill="#334155" stroke="#0F172A" stroke-width="4"/><circle cx="86" cy="90" r="5" fill="#FDE047"/><circle cx="20" cy="70" r="5" fill="#FEF08A"/></svg>`;
      case "guitar":
        return `<svg viewBox="0 0 120 120"><g transform="rotate(-38 60 60)"><rect x="54" y="10" width="12" height="58" rx="4" fill="#92400E" stroke="#451A03" stroke-width="4"/><rect x="48" y="4" width="24" height="16" rx="5" fill="#D97706" stroke="#451A03" stroke-width="4"/><ellipse cx="60" cy="78" rx="28" ry="24" fill="#F59E0B" stroke="#78350F" stroke-width="5"/><ellipse cx="60" cy="60" rx="20" ry="16" fill="#FBBF24" stroke="#78350F" stroke-width="5"/><circle cx="60" cy="74" r="9" fill="#451A03"/></g></svg>`;
      case "drum":
        return `<svg viewBox="0 0 120 120"><rect x="20" y="42" width="80" height="52" rx="12" fill="#6366F1" stroke="#312E81" stroke-width="5"/><path d="M22 58 L40 90 L60 58 L80 90 L98 58" fill="none" stroke="#FBBF24" stroke-width="5" stroke-linejoin="round"/><ellipse cx="60" cy="42" rx="40" ry="14" fill="#FEF3C7" stroke="#312E81" stroke-width="5"/><line x1="28" y1="16" x2="54" y2="38" stroke="#D97706" stroke-width="6" stroke-linecap="round"/><circle cx="26" cy="14" r="5" fill="#FB7185"/><line x1="92" y1="16" x2="66" y2="38" stroke="#D97706" stroke-width="6" stroke-linecap="round"/><circle cx="94" cy="14" r="5" fill="#38BDF8"/></svg>`;

      // ----- V4 ADVENTURE & ISLAND TREASURES -----
      case "crystal_red":
        return `<svg viewBox="0 0 120 120"><polygon points="60,12 94,44 82,106 38,106 26,44" fill="#FB7185" stroke="#9F1239" stroke-width="5" stroke-linejoin="round"/><polygon points="60,12 78,44 60,106 42,44" fill="#F43F5E" opacity="0.72"/><polygon points="60,12 42,44 26,44" fill="#FDA4AF"/><polygon points="60,12 78,44 94,44" fill="#FECDD3"/><line x1="42" y1="44" x2="78" y2="44" stroke="#9F1239" stroke-width="3.5" opacity="0.55"/><circle cx="48" cy="34" r="4.5" fill="#FFFFFF" opacity="0.9"/><circle cx="90" cy="24" r="4" fill="#FDE047"/><circle cx="26" cy="84" r="3.5" fill="#FEF08A"/></svg>`;
      case "crystal_blue":
        return `<svg viewBox="0 0 120 120"><polygon points="60,12 94,44 82,106 38,106 26,44" fill="#38BDF8" stroke="#0369A1" stroke-width="5" stroke-linejoin="round"/><polygon points="60,12 78,44 60,106 42,44" fill="#0EA5E9" opacity="0.72"/><polygon points="60,12 42,44 26,44" fill="#7DD3FC"/><polygon points="60,12 78,44 94,44" fill="#BAE6FD"/><line x1="42" y1="44" x2="78" y2="44" stroke="#0369A1" stroke-width="3.5" opacity="0.55"/><circle cx="48" cy="34" r="4.5" fill="#FFFFFF" opacity="0.92"/><circle cx="92" cy="24" r="4" fill="#E0F2FE"/><circle cx="26" cy="84" r="3.5" fill="#BAE6FD"/></svg>`;
      case "crystal_yellow":
        return `<svg viewBox="0 0 120 120"><polygon points="60,12 94,44 82,106 38,106 26,44" fill="#FACC15" stroke="#A16207" stroke-width="5" stroke-linejoin="round"/><polygon points="60,12 78,44 60,106 42,44" fill="#EAB308" opacity="0.72"/><polygon points="60,12 42,44 26,44" fill="#FDE047"/><polygon points="60,12 78,44 94,44" fill="#FEF08A"/><line x1="42" y1="44" x2="78" y2="44" stroke="#A16207" stroke-width="3.5" opacity="0.55"/><circle cx="48" cy="34" r="4.5" fill="#FFFFFF" opacity="0.95"/><circle cx="92" cy="24" r="4" fill="#FEF9C3"/><circle cx="26" cy="84" r="3.5" fill="#FFFFFF"/></svg>`;
      case "golden_ore":
        return `<svg viewBox="0 0 120 120"><path d="M18 76 Q16 52 38 42 L58 26 Q82 20 96 42 Q110 56 102 82 Q92 102 60 102 Q26 102 18 76 Z" fill="#94A3B8" stroke="#475569" stroke-width="5" stroke-linejoin="round"/><polygon points="36,54 58,34 72,56 54,72" fill="#FACC15" stroke="#A16207" stroke-width="4" stroke-linejoin="round"/><polygon points="68,62 90,52 94,76 74,84" fill="#FDE047" stroke="#A16207" stroke-width="4" stroke-linejoin="round"/><polygon points="28,74 44,68 50,88 32,88" fill="#FBBF24" stroke="#A16207" stroke-width="3.5" stroke-linejoin="round"/><path d="M92 22 L95 14 L98 22 L106 25 L98 28 L95 36 L92 28 L84 25 Z" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/><circle cx="26" cy="34" r="4" fill="#FEF08A"/></svg>`;
      case "strawberry":
        return `<svg viewBox="0 0 120 120"><path d="M60 32 C30 28 18 52 26 78 C34 98 50 108 60 108 C70 108 86 98 94 78 C102 52 90 28 60 32 Z" fill="#FF4D6D" stroke="#9F1239" stroke-width="5" stroke-linejoin="round"/><ellipse cx="42" cy="54" rx="7" ry="12" transform="rotate(18 42 54)" fill="#FFFFFF" opacity="0.38"/><path d="M60 30 Q46 14 34 26 Q46 34 52 38 Q36 38 30 48 Q46 46 60 38 Q74 46 90 48 Q84 38 68 38 Q74 34 86 26 Q74 14 60 30 Z" fill="#22C55E" stroke="#15803D" stroke-width="4" stroke-linejoin="round"/><path d="M60 24 Q60 14 66 10" fill="none" stroke="#15803D" stroke-width="5" stroke-linecap="round"/><g fill="#FEF08A"><ellipse cx="46" cy="64" rx="2.8" ry="4.2"/><ellipse cx="64" cy="58" rx="2.8" ry="4.2"/><ellipse cx="76" cy="68" rx="2.8" ry="4.2"/><ellipse cx="52" cy="82" rx="2.8" ry="4.2"/><ellipse cx="68" cy="86" rx="2.8" ry="4.2"/><ellipse cx="40" cy="78" rx="2.6" ry="3.8"/><ellipse cx="60" cy="74" rx="2.6" ry="3.8"/></g></svg>`;
      case "candy_cane":
        return `<svg viewBox="0 0 120 120"><g transform="rotate(16 60 60)"><path d="M44 102 L44 38 Q44 14 68 14 Q90 14 90 36 Q90 44 82 44 Q74 44 74 36 Q74 30 68 30 Q60 30 60 38 L60 102 Q60 108 52 108 Q44 108 44 102 Z" fill="#FFFFFF" stroke="#BE123C" stroke-width="5" stroke-linejoin="round"/><path d="M45 50 L59 42 M45 66 L59 58 M45 82 L59 74 M45 98 L59 90 M46 34 L58 24 M64 16 L70 28 M84 22 L76 34" stroke="#FB7185" stroke-width="6.5" stroke-linecap="round"/></g><circle cx="28" cy="36" r="4" fill="#FDE047"/><circle cx="94" cy="78" r="4" fill="#FDA4AF"/></svg>`;
      case "chocolate":
        return `<svg viewBox="0 0 120 120"><rect x="22" y="18" width="76" height="84" rx="12" fill="#78350F" stroke="#451A03" stroke-width="5"/><g fill="#92400E" stroke="#451A03" stroke-width="3"><rect x="30" y="26" width="26" height="20" rx="5"/><rect x="64" y="26" width="26" height="20" rx="5"/><rect x="30" y="52" width="26" height="20" rx="5"/><rect x="64" y="52" width="26" height="20" rx="5"/></g><g fill="#B45309" opacity="0.65"><rect x="34" y="30" width="10" height="5" rx="2"/><rect x="68" y="30" width="10" height="5" rx="2"/><rect x="34" y="56" width="10" height="5" rx="2"/><rect x="68" y="56" width="10" height="5" rx="2"/></g><path d="M20 72 Q60 64 100 72 L98 96 Q96 106 84 106 L36 106 Q24 106 22 96 Z" fill="#FB7185" stroke="#9F1239" stroke-width="4.5" stroke-linejoin="round"/><path d="M24 84 Q60 76 96 84" stroke="#FDE047" stroke-width="4" stroke-dasharray="10 7" fill="none"/></svg>`;
      case "cupcake":
        return `<svg viewBox="0 0 120 120"><path d="M30 66 L90 66 L80 106 Q78 110 72 110 L48 110 Q42 110 40 106 Z" fill="#FDBA74" stroke="#9A3412" stroke-width="5" stroke-linejoin="round"/><line x1="46" y1="68" x2="50" y2="108" stroke="#C2410C" stroke-width="3"/><line x1="60" y1="68" x2="60" y2="108" stroke="#C2410C" stroke-width="3"/><line x1="74" y1="68" x2="70" y2="108" stroke="#C2410C" stroke-width="3"/><path d="M22 66 Q20 46 38 44 Q40 28 60 28 Q80 28 82 44 Q100 46 98 66 Q88 76 74 68 Q60 76 46 68 Q32 76 22 66 Z" fill="#FFF7ED" stroke="#DB2777" stroke-width="5" stroke-linejoin="round"/><circle cx="44" cy="52" r="3.5" fill="#38BDF8"/><circle cx="76" cy="50" r="3.5" fill="#FACC15"/><circle cx="60" cy="58" r="3.5" fill="#4ADE80"/><circle cx="60" cy="22" r="10" fill="#FF4D6D" stroke="#9F1239" stroke-width="4"/><path d="M60 12 Q66 6 72 8" fill="none" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/></svg>`;
      case "ice_star":
        return `<svg viewBox="0 0 120 120"><polygon points="60,10 73,42 108,46 82,69 89,104 60,86 31,104 38,69 12,46 47,42" fill="#7DD3FC" stroke="#0284C7" stroke-width="5" stroke-linejoin="round"/><polygon points="60,22 68,46 92,49 74,64 79,88 60,76 41,88 46,64 28,49 52,46" fill="#E0F2FE"/><circle cx="60" cy="60" r="10" fill="#FFFFFF" stroke="#38BDF8" stroke-width="3"/><circle cx="46" cy="36" r="3.5" fill="#FFFFFF"/><circle cx="88" cy="26" r="3.5" fill="#BAE6FD"/><circle cx="24" cy="84" r="3.5" fill="#FFFFFF"/></svg>`;
      case "snowball":
        return `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="96" rx="34" ry="9" fill="#93C5FD" opacity="0.45"/><circle cx="60" cy="60" r="40" fill="#F0F9FF" stroke="#38BDF8" stroke-width="5"/><path d="M32 62 Q40 84 68 88" fill="none" stroke="#BAE6FD" stroke-width="8" stroke-linecap="round"/><ellipse cx="44" cy="44" rx="12" ry="8" transform="rotate(-24 44 44)" fill="#FFFFFF"/><circle cx="76" cy="48" r="4" fill="#E0F2FE"/><circle cx="52" cy="70" r="3.5" fill="#E0F2FE"/><circle cx="88" cy="30" r="4" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="2"/><circle cx="24" cy="34" r="3.5" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="2"/></svg>`;
      case "pirate_gem":
        return `<svg viewBox="0 0 120 120"><polygon points="34,26 86,26 106,52 60,104 14,52" fill="#8B5CF6" stroke="#4C1D95" stroke-width="5" stroke-linejoin="round"/><polygon points="34,26 60,26 52,52 14,52" fill="#A78BFA"/><polygon points="60,26 86,26 106,52 68,52" fill="#6366F1"/><polygon points="52,52 68,52 60,104" fill="#38BDF8" opacity="0.72"/><polygon points="14,52 52,52 60,104" fill="#7C3AED" opacity="0.72"/><line x1="14" y1="52" x2="106" y2="52" stroke="#4C1D95" stroke-width="3.5" opacity="0.6"/><path d="M40 36 L50 36 L44 46 Z" fill="#FFFFFF" opacity="0.88"/><circle cx="96" cy="24" r="4" fill="#FDE047"/></svg>`;
      case "compass":
        return `<svg viewBox="0 0 120 120"><circle cx="60" cy="18" r="8" fill="none" stroke="#B45309" stroke-width="5"/><circle cx="60" cy="64" r="42" fill="#FBBF24" stroke="#92400E" stroke-width="5"/><circle cx="60" cy="64" r="33" fill="#FFFBEB" stroke="#D97706" stroke-width="3.5"/><line x1="60" y1="34" x2="60" y2="41" stroke="#92400E" stroke-width="4" stroke-linecap="round"/><line x1="60" y1="87" x2="60" y2="94" stroke="#92400E" stroke-width="4" stroke-linecap="round"/><line x1="30" y1="64" x2="37" y2="64" stroke="#92400E" stroke-width="4" stroke-linecap="round"/><line x1="83" y1="64" x2="90" y2="64" stroke="#92400E" stroke-width="4" stroke-linecap="round"/><polygon points="60,38 69,64 60,60 51,64" fill="#EF4444" stroke="#991B1B" stroke-width="2.5" stroke-linejoin="round"/><polygon points="60,90 69,64 60,68 51,64" fill="#38BDF8" stroke="#0369A1" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="64" r="6" fill="#FBBF24" stroke="#78350F" stroke-width="3"/></svg>`;
      case "message_bottle":
        return `<svg viewBox="0 0 120 120"><g transform="rotate(24 60 60)"><rect x="48" y="10" width="24" height="14" rx="4" fill="#D97706" stroke="#78350F" stroke-width="4"/><rect x="44" y="20" width="32" height="18" rx="6" fill="#BAE6FD" stroke="#0284C7" stroke-width="4.5"/><path d="M44 36 Q30 44 30 60 L30 94 Q30 106 44 106 L76 106 Q90 106 90 94 L90 60 Q90 44 76 36 Z" fill="#E0F2FE" fill-opacity="0.88" stroke="#0284C7" stroke-width="5" stroke-linejoin="round"/><rect x="48" y="52" width="24" height="40" rx="6" fill="#FEF3C7" stroke="#B45309" stroke-width="3.5"/><line x1="48" y1="72" x2="72" y2="72" stroke="#EF4444" stroke-width="4"/><path d="M38 56 Q38 80 42 94" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.85"/></g></svg>`;
      case "starfish":
        return `<svg viewBox="0 0 120 120"><path d="M60 12 Q67 34 74 44 Q96 42 108 46 Q94 62 84 70 Q94 92 92 106 Q72 94 60 86 Q48 94 28 106 Q26 92 36 70 Q26 62 12 46 Q24 42 46 44 Q53 34 60 12 Z" fill="#FB923C" stroke="#C2410C" stroke-width="5" stroke-linejoin="round"/><circle cx="60" cy="58" r="6" fill="#FDE047"/><circle cx="60" cy="36" r="4" fill="#FED7AA"/><circle cx="82" cy="54" r="4" fill="#FED7AA"/><circle cx="38" cy="54" r="4" fill="#FED7AA"/><circle cx="74" cy="80" r="4" fill="#FED7AA"/><circle cx="46" cy="80" r="4" fill="#FED7AA"/><circle cx="54" cy="56" r="2.2" fill="#7C2D12"/><circle cx="66" cy="56" r="2.2" fill="#7C2D12"/><path d="M55 66 Q60 70 65 66" fill="none" stroke="#7C2D12" stroke-width="2.5" stroke-linecap="round"/></svg>`;
      case "curling_stone":
        return `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="96" rx="42" ry="10" fill="#94A3B8" opacity="0.38"/><path d="M22 66 Q22 46 44 46 L76 46 Q98 46 98 66 L98 78 Q98 98 76 98 L44 98 Q22 98 22 78 Z" fill="#64748B" stroke="#334155" stroke-width="5"/><rect x="20" y="64" width="80" height="16" rx="6" fill="#38BDF8" stroke="#0369A1" stroke-width="4"/><path d="M40 46 Q40 24 62 24 L82 24 Q88 24 88 30 Q88 36 82 36 L58 36 Q54 36 54 46 Z" fill="#EF4444" stroke="#991B1B" stroke-width="4.5" stroke-linejoin="round"/><ellipse cx="44" cy="56" rx="12" ry="4" fill="#CBD5E1" opacity="0.7"/></svg>`;
      case "cotton_candy":
        return `<svg viewBox="0 0 120 120"><polygon points="50,74 70,74 62,110 58,110" fill="#FEF3C7" stroke="#B45309" stroke-width="4.5" stroke-linejoin="round"/><line x1="54" y1="84" x2="66" y2="84" stroke="#FB7185" stroke-width="3"/><line x1="56" y1="96" x2="64" y2="96" stroke="#38BDF8" stroke-width="3"/><circle cx="42" cy="56" r="24" fill="#F9A8D4" stroke="#DB2777" stroke-width="4.5"/><circle cx="78" cy="56" r="24" fill="#F9A8D4" stroke="#DB2777" stroke-width="4.5"/><circle cx="60" cy="36" r="26" fill="#FBCFE8" stroke="#DB2777" stroke-width="4.5"/><circle cx="60" cy="58" r="24" fill="#FBCFE8"/><circle cx="46" cy="36" r="8" fill="#FFFFFF" opacity="0.65"/><circle cx="74" cy="44" r="5" fill="#7DD3FC" opacity="0.7"/><circle cx="92" cy="24" r="4" fill="#FDE047"/></svg>`;
      case "popcorn":
        return `<svg viewBox="0 0 120 120"><circle cx="42" cy="40" r="14" fill="#FEF9C3" stroke="#CA8A04" stroke-width="4"/><circle cx="62" cy="34" r="15" fill="#FFFBEB" stroke="#CA8A04" stroke-width="4"/><circle cx="80" cy="42" r="13" fill="#FEF08A" stroke="#CA8A04" stroke-width="4"/><circle cx="52" cy="46" r="12" fill="#FEF08A"/><circle cx="70" cy="46" r="12" fill="#FFFBEB"/><path d="M28 50 L92 50 L82 106 L38 106 Z" fill="#FFFFFF" stroke="#B91C1C" stroke-width="5" stroke-linejoin="round"/><path d="M40 50 L45 106 M60 50 L60 106 M80 50 L75 106" stroke="#EF4444" stroke-width="10"/><path d="M28 50 L92 50 L82 106 L38 106 Z" fill="none" stroke="#991B1B" stroke-width="5" stroke-linejoin="round"/></svg>`;
      case "stamp":
        return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="#FBBF24" stroke="#B45309" stroke-width="5"/><circle cx="60" cy="60" r="35" fill="#FEF08A" stroke="#D97706" stroke-width="3.5" stroke-dasharray="8 6"/><polygon points="60,30 68,50 90,52 73,65 78,86 60,74 42,86 47,65 30,52 52,50" fill="#FB923C" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/><circle cx="48" cy="40" r="4" fill="#FFFFFF" opacity="0.85"/><circle cx="98" cy="24" r="4" fill="#FDE047"/></svg>`;
      default:
        return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="40" fill="#FBBF24"/></svg>`;
    }
  }

  // ==================== 3 SILLY DISTRACTORS ====================
  function getDistractorSVG(id) {
    switch (id) {
      case "sock":
        return `<svg viewBox="0 0 120 120"><path d="M40 20 L74 20 L74 66 Q94 74 96 90 Q96 106 72 104 L40 90 Z" fill="#84CC16" stroke="#3F6212" stroke-width="5" stroke-linejoin="round"/><path d="M40 36 L74 36 M40 52 L74 52" stroke="#A855F7" stroke-width="7"/><path d="M90 36 Q102 28 94 16 M106 50 Q116 42 108 30" fill="none" stroke="#65A30D" stroke-width="4" stroke-linecap="round"/></svg>`;
      case "mouse":
        return `<svg viewBox="0 0 120 120"><circle cx="38" cy="40" r="16" fill="#94A3B8" stroke="#475569" stroke-width="4"/><circle cx="38" cy="40" r="9" fill="#FDA4AF"/><circle cx="78" cy="40" r="16" fill="#94A3B8" stroke="#475569" stroke-width="4"/><circle cx="78" cy="40" r="9" fill="#FDA4AF"/><ellipse cx="60" cy="68" rx="34" ry="26" fill="#CBD5E1" stroke="#475569" stroke-width="5"/><path d="M42 64 Q48 70 54 64 M66 64 Q72 70 78 64" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="78" r="6" fill="#FB7185"/><text x="84" y="30" font-size="22" font-weight="900" fill="#6366F1">Z</text></svg>`;
      case "bubbles":
      default:
        return `<svg viewBox="0 0 120 120"><circle cx="48" cy="66" r="28" fill="#BAE6FD" fill-opacity="0.72" stroke="#0284C7" stroke-width="4"/><circle cx="38" cy="54" r="7" fill="#FFFFFF"/><circle cx="80" cy="44" r="20" fill="#FBCFE8" fill-opacity="0.72" stroke="#DB2777" stroke-width="4"/><circle cx="74" cy="36" r="5" fill="#FFFFFF"/><circle cx="76" cy="84" r="14" fill="#FEF08A" fill-opacity="0.78" stroke="#CA8A04" stroke-width="4"/></svg>`;
    }
  }

  // ==================== LOBBY MINI SCENES ====================
  function getRoomCardSceneSVG(roomId) {
    if (roomId === "kitchen") {
      return `<svg viewBox="0 0 200 150"><rect width="200" height="150" fill="#FFF2E0"/><rect y="102" width="200" height="48" fill="#F4C9A1"/><rect x="20" y="22" width="54" height="96" rx="10" fill="#7DD3FC" stroke="#0369A1" stroke-width="4"/><rect x="60" y="34" width="6" height="26" rx="3" fill="#FFF"/><rect x="94" y="64" width="82" height="54" rx="10" fill="#FFAB73" stroke="#C2410C" stroke-width="4"/><rect x="108" y="76" width="54" height="28" rx="6" fill="#7C2D12"/><circle cx="146" cy="38" r="18" fill="#FF4D6D" stroke="#9F1239" stroke-width="3"/></svg>`;
    }
    if (roomId === "bedroom") {
      return `<svg viewBox="0 0 200 150"><rect width="200" height="150" fill="#EDE9FE"/><rect y="104" width="200" height="46" fill="#E3BC9A"/><rect x="20" y="22" width="58" height="98" rx="10" fill="#C4B5FD" stroke="#5B21B6" stroke-width="4"/><circle cx="62" cy="70" r="5" fill="#FBBF24"/><rect x="92" y="72" width="90" height="46" rx="12" fill="#A78BFA" stroke="#5B21B6" stroke-width="4"/><path d="M120 50 L116 26 L132 36 L142 18 L152 36 L168 26 L164 50 Z" fill="#FBBF24" stroke="#B45309" stroke-width="3"/></svg>`;
    }
    return `<svg viewBox="0 0 200 150"><rect width="200" height="94" fill="#A7E8FF"/><rect y="90" width="200" height="60" fill="#5BC85B"/><circle cx="42" cy="32" r="16" fill="#FACC15"/><polygon points="100,34 148,108 52,108" fill="#38BDF8" stroke="#0369A1" stroke-width="4"/><circle cx="156" cy="96" r="24" fill="#22C55E" stroke="#15803D" stroke-width="4"/><circle cx="52" cy="108" r="16" fill="#FACC15" stroke="#A16207" stroke-width="3"/></svg>`;
  }

  function getToyhouseBannerSVG() {
    return `<svg viewBox="0 0 110 110"><polygon points="14,52 55,14 96,52" fill="#FB7185" stroke="#9F1239" stroke-width="5" stroke-linejoin="round"/><rect x="24" y="50" width="62" height="46" rx="8" fill="#FFF7ED" stroke="#C2410C" stroke-width="4"/><rect x="44" y="64" width="22" height="32" rx="10" fill="#38BDF8" stroke="#0369A1" stroke-width="4"/><circle cx="34" cy="64" r="7" fill="#FDE047" stroke="#B45309" stroke-width="2.5"/><circle cx="76" cy="64" r="7" fill="#FDE047" stroke="#B45309" stroke-width="2.5"/><circle cx="55" cy="38" r="8" fill="#FDE047"/></svg>`;
  }

  // ==================== 4 BOATS (V4 OCEAN VOYAGE) ====================
  function getBoatSVG(boatId) {
    switch (boatId) {
      case "rowboat":
        return `<svg viewBox="0 0 120 120"><line x1="48" y1="58" x2="26" y2="96" stroke="#D97706" stroke-width="5" stroke-linecap="round"/><ellipse cx="24" cy="98" rx="7" ry="11" transform="rotate(28 24 98)" fill="#FDE047" stroke="#92400E" stroke-width="3"/><line x1="72" y1="58" x2="94" y2="96" stroke="#D97706" stroke-width="5" stroke-linecap="round"/><ellipse cx="96" cy="98" rx="7" ry="11" transform="rotate(-28 96 98)" fill="#FDE047" stroke="#92400E" stroke-width="3"/><path d="M16 58 Q60 44 104 58 L92 86 Q60 96 28 86 Z" fill="#FB7185" stroke="#9F1239" stroke-width="5" stroke-linejoin="round"/><rect x="34" y="54" width="52" height="10" rx="5" fill="#FDE68A" stroke="#B45309" stroke-width="3"/><path d="M24 72 Q60 80 96 72" fill="none" stroke="#FBCFE8" stroke-width="4" stroke-linecap="round"/><path d="M18 96 Q36 104 54 96 Q72 104 90 96 Q100 100 106 96" fill="none" stroke="#7DD3FC" stroke-width="4" stroke-linecap="round"/></svg>`;
      case "sailboat":
        return `<svg viewBox="0 0 120 120"><line x1="56" y1="16" x2="56" y2="72" stroke="#78350F" stroke-width="5.5" stroke-linecap="round"/><polygon points="56,18 96,64 56,64" fill="#FB7185" stroke="#0369A1" stroke-width="3.5" stroke-linejoin="round"/><path d="M56 32 L78 64 L56 64 Z" fill="#FDE047"/><path d="M56 46 L68 64 L56 64 Z" fill="#34D399"/><polygon points="54,28 24,64 54,64" fill="#FFFFFF" stroke="#0369A1" stroke-width="3.5" stroke-linejoin="round"/><path d="M16 68 Q60 62 104 68 L92 94 Q60 102 28 94 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="5" stroke-linejoin="round"/><path d="M24 80 Q60 88 96 80" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/><path d="M16 102 Q36 110 56 102 Q76 110 96 102" fill="none" stroke="#BAE6FD" stroke-width="4" stroke-linecap="round"/></svg>`;
      case "speedboat":
        return `<svg viewBox="0 0 120 120"><circle cx="16" cy="84" r="6" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2.5"/><circle cx="24" cy="94" r="5" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2"/><circle cx="12" cy="96" r="3.5" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="2"/><path d="M48 56 L66 36 L82 36 L90 56 Z" fill="#BAE6FD" stroke="#5B21B6" stroke-width="4" stroke-linejoin="round"/><path d="M24 62 Q58 50 108 62 Q100 84 82 90 L30 90 Q20 84 24 62 Z" fill="#A78BFA" stroke="#5B21B6" stroke-width="5" stroke-linejoin="round"/><path d="M28 74 L98 74" stroke="#34D399" stroke-width="8" stroke-linecap="round"/><circle cx="48" cy="74" r="4" fill="#FEF08A"/><circle cx="68" cy="74" r="4" fill="#FEF08A"/><path d="M22 98 Q46 106 70 98 Q92 106 110 98" fill="none" stroke="#7DD3FC" stroke-width="4" stroke-linecap="round"/></svg>`;
      case "raft":
      default:
        return `<svg viewBox="0 0 120 120"><line x1="60" y1="22" x2="60" y2="70" stroke="#78350F" stroke-width="5" stroke-linecap="round"/><polygon points="60,22 92,34 60,46" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/><g fill="#D97706" stroke="#78350F" stroke-width="4.5"><rect x="16" y="64" width="88" height="14" rx="7"/><rect x="18" y="76" width="84" height="14" rx="7"/></g><rect x="30" y="61" width="10" height="32" rx="4" fill="#FDE68A" stroke="#92400E" stroke-width="3"/><rect x="80" y="61" width="10" height="32" rx="4" fill="#FDE68A" stroke="#92400E" stroke-width="3"/><path d="M18 98 Q38 106 58 98 Q78 106 98 98" fill="none" stroke="#7DD3FC" stroke-width="4" stroke-linecap="round"/></svg>`;
    }
  }

  window.MOCHI_ART = {
    getRoomBackground,
    getPropParts,
    getItemSVG,
    getDistractorSVG,
    getRoomCardSceneSVG,
    getToyhouseBannerSVG,
    getBoatSVG
  };
})();
