/* Anime portrait & expression system.
 * Loads real raster files (assets/characters/<id>/<expr>.png) when present.
 * For Yotsuba & Miku (AI neutral.png generated), overlays crisp anime expression reactions.
 * For Nino, Itsuki, Ichika & Player (quota-blocked during build), renders cohesive pastel anime SVGs
 * with 10 distinct facial expressions each — auto-upgrading when real PNGs are dropped in.
 */
(function (root) {
  const BUILTIN_BACKGROUNDS = {
    yotsuba: 'assets/backgrounds/yotsuba.png',
    nino: 'assets/backgrounds/nino.svg',
    miku: 'assets/backgrounds/miku.svg',
    itsuki: 'assets/backgrounds/itsuki.svg',
    ichika: 'assets/backgrounds/ichika.svg'
  };

  const HAS_AI_NEUTRAL = new Set(['yotsuba', 'nino', 'miku', 'itsuki', 'ichika']);

  function getBackgroundUrl(sisterId) {
    return BUILTIN_BACKGROUNDS[sisterId] || 'assets/backgrounds/yotsuba.png';
  }

  function exprOverlaySvg(expr) {
    switch (expr) {
      case 'happy':
        return `<g fill="none" stroke="#E0B153" stroke-width="3" stroke-linecap="round">
          <path d="M222 52 l4 -12 l4 12 l12 4 l-12 4 l-4 12 l-4 -12 l-12 -4 z" fill="#F2D27B" stroke="none"/>
          <circle cx="56" cy="82" r="5" fill="#F2D27B" stroke="none"/>
          <circle cx="242" cy="108" r="4" fill="#E89A9E" stroke="none"/>
        </g>`;
      case 'laugh':
        return `<g>
          <path d="M216 48 l5 -14 l5 14 l14 5 l-14 5 l-5 14 l-5 -14 l-14 -5 z" fill="#F4C96B"/>
          <path d="M52 72 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 z" fill="#F4C96B"/>
          <path d="M228 112 q10 -12 20 -2" fill="none" stroke="#D98A6C" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M40 120 q8 -12 18 -4" fill="none" stroke="#D98A6C" stroke-width="3.5" stroke-linecap="round"/>
        </g>`;
      case 'smug':
        return `<g>
          <polygon points="222,42 227,57 242,62 227,67 222,82 217,67 202,62 217,57" fill="#E6B84C" opacity="0.95"/>
          <text x="40" y="72" font-family="serif" font-size="30" fill="#B58330" font-weight="700">✦</text>
        </g>`;
      case 'tease':
        return `<g>
          <path d="M224 58 c0 -11 16 -14 16 -2 c0 10 -16 18 -16 18 c0 0 -16 -8 -16 -18 c0 -12 16 -9 16 2 z" fill="#D98495" opacity="0.9"/>
          <text x="42" y="78" font-family="sans-serif" font-size="28" fill="#8C624A" font-weight="700">♪</text>
        </g>`;
      case 'blush':
        return `<g>
          <ellipse cx="96" cy="148" rx="18" ry="8" fill="#E7939A" opacity="0.48"/>
          <ellipse cx="184" cy="148" rx="18" ry="8" fill="#E7939A" opacity="0.48"/>
          <g stroke="#D96D79" stroke-width="2" stroke-linecap="round" opacity="0.8">
            <line x1="87" y1="145" x2="91" y2="152"/><line x1="94" y1="144" x2="98" y2="152"/><line x1="101" y1="144" x2="105" y2="151"/>
            <line x1="175" y1="145" x2="179" y2="152"/><line x1="182" y1="144" x2="186" y2="152"/><line x1="189" y1="144" x2="193" y2="151"/>
          </g>
          <path d="M228 60 c0 -8 11 -10 11 -1 c0 7 -11 12 -11 12 c0 0 -11 -5 -11 -12 c0 -9 11 -7 11 1 z" fill="#E08A95"/>
        </g>`;
      case 'surprised':
        return `<g fill="none" stroke="#B85A52" stroke-width="4" stroke-linecap="round">
          <line x1="224" y1="36" x2="224" y2="66"/>
          <circle cx="224" cy="78" r="2.6" fill="#B85A52" stroke="none"/>
          <line x1="240" y1="46" x2="249" y2="39"/>
          <line x1="56" y1="48" x2="46" y2="41"/>
          <line x1="48" y1="68" x2="36" y2="68"/>
        </g>`;
      case 'thinking':
        return `<g>
          <circle cx="212" cy="80" r="5" fill="#7C6A5E" opacity="0.65"/>
          <circle cx="226" cy="66" r="7" fill="#7C6A5E" opacity="0.72"/>
          <rect x="206" y="24" width="56" height="32" rx="14" fill="#FAF5EE" stroke="#7C6A5E" stroke-width="2.5"/>
          <circle cx="222" cy="40" r="3" fill="#7C6A5E"/><circle cx="234" cy="40" r="3" fill="#7C6A5E"/><circle cx="246" cy="40" r="3" fill="#7C6A5E"/>
        </g>`;
      case 'pout':
        return `<g fill="none" stroke="#B85A52" stroke-width="3.5" stroke-linecap="round">
          <path d="M216 42 q10 2 10 12"/>
          <path d="M240 42 q-10 2 -10 12"/>
          <path d="M216 68 q10 -2 10 -12"/>
          <path d="M240 68 q-10 -2 -10 -12"/>
        </g>`;
      case 'sad':
        return `<g>
          <path d="M226 50 c-6 10 -11 16 -11 23 a11 11 0 0 0 22 0 c0 -7 -5 -13 -11 -23 z" fill="#8BB2CC" opacity="0.88"/>
          <line x1="56" y1="36" x2="56" y2="66" stroke="#6E8292" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
          <line x1="68" y1="32" x2="68" y2="74" stroke="#6E8292" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
          <line x1="80" y1="38" x2="80" y2="64" stroke="#6E8292" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
        </g>`;
      default:
        return '';
    }
  }

  function renderEyes(expr, eyeColor) {
    const stroke = '#4B362D';
    switch (expr) {
      case 'laugh':
        return `<path d="M104 134 q14 -14 28 0" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
                <path d="M148 134 q14 -14 28 0" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>`;
      case 'happy':
        return `<g>
          <path d="M102 132 q15 -11 30 1" fill="none" stroke="${stroke}" stroke-width="3.8" stroke-linecap="round"/>
          <ellipse cx="117" cy="137" rx="9" ry="8" fill="${eyeColor}"/>
          <circle cx="114" cy="133" r="3" fill="#FFFFFF"/>
          <path d="M148 133 q15 -12 30 -1" fill="none" stroke="${stroke}" stroke-width="3.8" stroke-linecap="round"/>
          <ellipse cx="163" cy="137" rx="9" ry="8" fill="${eyeColor}"/>
          <circle cx="160" cy="133" r="3" fill="#FFFFFF"/>
        </g>`;
      case 'tease':
        return `<g>
          <path d="M102 133 q15 -10 30 0" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="163" cy="135" rx="10" ry="11" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.5"/>
          <ellipse cx="161" cy="136" rx="7" ry="9" fill="${eyeColor}"/>
          <circle cx="158" cy="131" r="3" fill="#FFFFFF"/>
          <path d="M147 127 q16 -7 32 -2" fill="none" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
        </g>`;
      case 'smug':
        return `<g>
          <path d="M102 130 h30 v9 q-15 6 -30 0 z" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.5"/>
          <ellipse cx="118" cy="134" rx="7" ry="5.5" fill="${eyeColor}"/>
          <circle cx="116" cy="132" r="2" fill="#FFFFFF"/>
          <path d="M148 130 h30 v9 q-15 6 -30 0 z" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.5"/>
          <ellipse cx="162" cy="134" rx="7" ry="5.5" fill="${eyeColor}"/>
          <circle cx="160" cy="132" r="2" fill="#FFFFFF"/>
        </g>`;
      case 'surprised':
        return `<g>
          <ellipse cx="117" cy="134" rx="12" ry="14" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.6"/>
          <circle cx="117" cy="134" r="6" fill="${eyeColor}"/>
          <circle cx="114" cy="130" r="2.6" fill="#FFFFFF"/>
          <ellipse cx="163" cy="134" rx="12" ry="14" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.6"/>
          <circle cx="163" cy="134" r="6" fill="${eyeColor}"/>
          <circle cx="160" cy="130" r="2.6" fill="#FFFFFF"/>
        </g>`;
      case 'pout':
        return `<g>
          <ellipse cx="117" cy="136" rx="11" ry="9" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.5"/>
          <ellipse cx="117" cy="137" rx="7.5" ry="7" fill="${eyeColor}"/>
          <circle cx="114" cy="134" r="2.2" fill="#FFFFFF"/>
          <ellipse cx="163" cy="136" rx="11" ry="9" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.5"/>
          <ellipse cx="163" cy="137" rx="7.5" ry="7" fill="${eyeColor}"/>
          <circle cx="160" cy="134" r="2.2" fill="#FFFFFF"/>
          <path d="M103 128 l28 4" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M177 128 l-28 4" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
        </g>`;
      case 'sad':
        return `<g>
          <ellipse cx="117" cy="136" rx="11" ry="10" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="117" cy="138" rx="8" ry="8" fill="${eyeColor}"/>
          <circle cx="114" cy="135" r="2.8" fill="#FFFFFF"/>
          <ellipse cx="119" cy="144" rx="3" ry="2" fill="#A5CAE0"/>
          <ellipse cx="163" cy="136" rx="11" ry="10" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="163" cy="138" rx="8" ry="8" fill="${eyeColor}"/>
          <circle cx="160" cy="135" r="2.8" fill="#FFFFFF"/>
          <ellipse cx="161" cy="144" rx="3" ry="2" fill="#A5CAE0"/>
        </g>`;
      case 'thinking':
        return `<g>
          <ellipse cx="117" cy="134" rx="11" ry="10" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="120" cy="131" rx="7" ry="7.5" fill="${eyeColor}"/>
          <circle cx="118" cy="128" r="2.5" fill="#FFFFFF"/>
          <ellipse cx="163" cy="134" rx="11" ry="10" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="166" cy="131" rx="7" ry="7.5" fill="${eyeColor}"/>
          <circle cx="164" cy="128" r="2.5" fill="#FFFFFF"/>
        </g>`;
      case 'blush':
        return `<g>
          <ellipse cx="117" cy="135" rx="11" ry="10" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="119" cy="136" rx="7.5" ry="8" fill="${eyeColor}"/>
          <circle cx="115" cy="132" r="3" fill="#FFFFFF"/>
          <ellipse cx="163" cy="135" rx="11" ry="10" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="161" cy="136" rx="7.5" ry="8" fill="${eyeColor}"/>
          <circle cx="157" cy="132" r="3" fill="#FFFFFF"/>
        </g>`;
      default:
        return `<g>
          <ellipse cx="117" cy="135" rx="11.5" ry="12" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="117" cy="136" rx="8" ry="9" fill="${eyeColor}"/>
          <circle cx="114" cy="131" r="3" fill="#FFFFFF"/>
          <path d="M103 125 q14 -6 28 -1" fill="none" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
          <ellipse cx="163" cy="135" rx="11.5" ry="12" fill="#FFFFFF" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="163" cy="136" rx="8" ry="9" fill="${eyeColor}"/>
          <circle cx="160" cy="131" r="3" fill="#FFFFFF"/>
          <path d="M149 124 q14 -5 28 1" fill="none" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
        </g>`;
    }
  }

  function renderBrows(expr, hairDark) {
    switch (expr) {
      case 'surprised':
        return `<path d="M104 109 q13 -7 24 -2" fill="none" stroke="${hairDark}" stroke-width="3" stroke-linecap="round"/>
                <path d="M152 107 q11 -5 24 2" fill="none" stroke="${hairDark}" stroke-width="3" stroke-linecap="round"/>`;
      case 'pout':
        return `<path d="M103 114 l26 6" fill="none" stroke="${hairDark}" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M177 114 l-26 6" fill="none" stroke="${hairDark}" stroke-width="3.2" stroke-linecap="round"/>`;
      case 'sad':
      case 'blush':
        return `<path d="M104 119 q12 -8 24 -4" fill="none" stroke="${hairDark}" stroke-width="2.8" stroke-linecap="round"/>
                <path d="M176 119 q-12 -8 -24 -4" fill="none" stroke="${hairDark}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'smug':
      case 'tease':
        return `<path d="M104 116 q13 -5 24 0" fill="none" stroke="${hairDark}" stroke-width="3" stroke-linecap="round"/>
                <path d="M152 112 q13 -7 25 2" fill="none" stroke="${hairDark}" stroke-width="3" stroke-linecap="round"/>`;
      case 'thinking':
        return `<path d="M104 116 q12 -2 24 -1" fill="none" stroke="${hairDark}" stroke-width="3" stroke-linecap="round"/>
                <path d="M152 111 q12 -6 24 -1" fill="none" stroke="${hairDark}" stroke-width="3" stroke-linecap="round"/>`;
      default:
        return `<path d="M104 116 q13 -5 24 -2" fill="none" stroke="${hairDark}" stroke-width="2.8" stroke-linecap="round"/>
                <path d="M152 114 q11 -3 24 2" fill="none" stroke="${hairDark}" stroke-width="2.8" stroke-linecap="round"/>`;
    }
  }

  function renderMouth(expr) {
    const stroke = '#6E453B';
    switch (expr) {
      case 'laugh':
        return `<path d="M126 164 q14 22 28 0 z" fill="#D97E82" stroke="${stroke}" stroke-width="2.2"/>
                <path d="M130 165 q10 4 20 0" fill="#FFF7F2"/>`;
      case 'happy':
        return `<path d="M129 164 q11 11 22 0" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'smug':
        return `<path d="M131 167 q11 3 21 -5" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'tease':
        return `<path d="M129 166 q6 7 11 -1 q5 8 11 -1" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>`;
      case 'blush':
        return `<path d="M132 167 q8 5 16 0" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>`;
      case 'surprised':
        return `<ellipse cx="140" cy="169" rx="6.5" ry="8" fill="#D97E82" stroke="${stroke}" stroke-width="2.2"/>`;
      case 'thinking':
        return `<path d="M133 168 h14" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>`;
      case 'pout':
        return `<path d="M131 171 q9 -8 18 0" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'sad':
        return `<path d="M129 173 q11 -9 22 0" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>`;
      default:
        return `<path d="M131 166 q9 6 18 0" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
  }

  function renderSisterSvg(sisterId, expr) {
    const configs = {
      nino: {
        hair: '#E3A4B3',
        hairShade: '#C87F92',
        hairDark: '#7D4B59',
        eye: '#6879A8',
        cardigan: '#E8CDD4',
        ribbon: '#6D4B63',
        blouse: '#FFFCF8',
        extraBack: `<path d="M76 112 Q64 218 82 272 L198 272 Q216 218 204 112 Z" fill="#E3A4B3"/>`,
        extraFront: `
          <!-- Butterfly hair ribbons -->
          <g transform="translate(88,108) rotate(-22)" fill="#6D4B63" stroke="#4D3346" stroke-width="2">
            <path d="M0 0 L-16 -10 Q-20 0 -14 10 Z"/><path d="M0 0 L14 -10 Q18 0 12 10 Z"/><circle r="3.5" fill="#9E7390"/>
          </g>
          <g transform="translate(192,108) rotate(22)" fill="#6D4B63" stroke="#4D3346" stroke-width="2">
            <path d="M0 0 L-14 -10 Q-18 0 -12 10 Z"/><path d="M0 0 L16 -10 Q20 0 14 10 Z"/><circle r="3.5" fill="#9E7390"/>
          </g>`
      },
      itsuki: {
        hair: '#D67B73',
        hairShade: '#B65850',
        hairDark: '#6D332E',
        eye: '#5982A8',
        cardigan: '#F2E5D5',
        ribbon: '#B85A52',
        blouse: '#FFFCF8',
        extraBack: `<path d="M68 118 Q54 220 72 280 L208 280 Q226 220 212 118 Z" fill="#D67B73"/>`,
        extraFront: `
          <!-- Ahoge -->
          <path d="M138 56 Q146 28 164 42 Q149 41 142 58" fill="#D67B73" stroke="#9B4D46" stroke-width="1.8"/>
          <!-- Small golden star hairpins -->
          <polygon points="94,104 97,111 104,112 98,116 100,123 94,119 88,123 90,116 84,112 91,111" fill="#E3BA59" stroke="#9B7523" stroke-width="1.4"/>
          <polygon points="186,104 189,111 196,112 190,116 192,123 186,119 180,123 182,116 176,112 183,111" fill="#E3BA59" stroke="#9B7523" stroke-width="1.4"/>`
      },
      ichika: {
        hair: '#E3A795',
        hairShade: '#C88573',
        hairDark: '#7C4B3E',
        eye: '#5B84A6',
        cardigan: '#EFE4D2',
        ribbon: '#C59B43',
        blouse: '#FFFCF8',
        extraBack: `<path d="M84 114 Q74 176 92 204 L188 204 Q206 176 196 114 Z" fill="#E3A795"/>`,
        extraFront: `
          <!-- Delicate hoop earring -->
          <circle cx="88" cy="158" r="5" fill="none" stroke="#B7BFC7" stroke-width="2.2"/>
          <!-- Playful asymmetrical side bang -->
          <path d="M150 66 Q178 96 172 146 Q158 118 144 96 Z" fill="#E3A795"/>`
      }
    };
    const cfg = configs[sisterId] || configs.ichika;
    const blushOp = expr === 'blush' ? 0.65 : expr === 'happy' || expr === 'laugh' ? 0.35 : 0.2;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 280" class="portrait-svg">
      <rect width="280" height="280" fill="#FAF5EE"/>
      <!-- Back hair -->
      ${cfg.extraBack}
      <!-- Shoulders / Cardigan -->
      <path d="M46 280 Q54 218 106 206 L140 218 L174 206 Q226 218 234 280 Z" fill="${cfg.cardigan}" stroke="#9C8272" stroke-width="2.2"/>
      <!-- White shirt collar -->
      <path d="M114 204 L140 248 L166 204 L154 198 L140 220 L126 198 Z" fill="${cfg.blouse}" stroke="#A99284" stroke-width="1.8"/>
      <!-- Ribbon tie -->
      <g transform="translate(140,224)" fill="${cfg.ribbon}" stroke="#4E3B31" stroke-width="1.6">
        <path d="M0 0 L-22 -10 Q-26 2 -18 10 Z"/>
        <path d="M0 0 L22 -10 Q26 2 18 10 Z"/>
        <path d="M-4 4 L-12 28 L-2 24 Z"/>
        <path d="M4 4 L12 28 L2 24 Z"/>
        <circle r="5"/>
      </g>
      <!-- Neck -->
      <rect x="128" y="182" width="24" height="30" rx="10" fill="#FDE6D4" stroke="#B68A73" stroke-width="1.8"/>
      <ellipse cx="140" cy="188" rx="14" ry="7" fill="#E9C2A8" opacity="0.55"/>
      <!-- Ears -->
      <ellipse cx="90" cy="144" rx="9" ry="12" fill="#FDE6D4" stroke="#B68A73" stroke-width="1.8"/>
      <ellipse cx="190" cy="144" rx="9" ry="12" fill="#FDE6D4" stroke="#B68A73" stroke-width="1.8"/>
      <!-- Face -->
      <path d="M92 114 Q90 162 114 182 Q140 198 166 182 Q190 162 188 114 Q188 70 140 70 Q92 70 92 114 Z" fill="#FFF0E2" stroke="#9B725D" stroke-width="2.2"/>
      <!-- Blush -->
      <ellipse cx="108" cy="154" rx="14" ry="7" fill="#E88E96" opacity="${blushOp}"/>
      <ellipse cx="172" cy="154" rx="14" ry="7" fill="#E88E96" opacity="${blushOp}"/>
      <!-- Nose -->
      <path d="M140 148 q-2 4 0 5" fill="none" stroke="#C99983" stroke-width="1.8" stroke-linecap="round"/>
      <!-- Eyes, brows, mouth -->
      ${renderBrows(expr, cfg.hairDark)}
      ${renderEyes(expr, cfg.eye)}
      ${renderMouth(expr)}
      <!-- Top hair & bangs -->
      <path d="M78 126 Q78 52 140 52 Q202 52 202 126 Q190 88 176 86 Q168 114 156 118 Q152 94 140 86 Q128 106 122 118 Q112 94 104 86 Q90 92 78 126 Z" fill="${cfg.hair}" stroke="#8D5D56" stroke-width="2"/>
      <!-- Soft anime hair highlight -->
      <path d="M100 84 Q140 68 178 84" fill="none" stroke="#FFF9F3" stroke-width="4" stroke-linecap="round" opacity="0.45"/>
      ${cfg.extraFront}
      ${exprOverlaySvg(expr)}
    </svg>`;
  }

  function renderPlayerSvg() {
    // Warm pastel cel-shaded fallback matching the 5 sisters' knit-cardigan VN style on #FAF5EE.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 280" class="portrait-svg">
      <defs>
        <linearGradient id="plHair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#484244"/>
          <stop offset="100%" stop-color="#2D292B"/>
        </linearGradient>
        <linearGradient id="plSkin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFF2E6"/>
          <stop offset="100%" stop-color="#F6DEC8"/>
        </linearGradient>
        <linearGradient id="plCardi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#EADAC4"/>
          <stop offset="100%" stop-color="#D7C1A6"/>
        </linearGradient>
      </defs>
      <rect width="280" height="280" fill="#FAF5EE"/>
      <!-- Oatmeal knit cardigan shoulders -->
      <path d="M36 280 Q46 212 104 198 L140 218 L176 198 Q234 212 244 280 Z" fill="url(#plCardi)" stroke="#7F6653" stroke-width="2.2"/>
      <!-- Subtle knit cardigan trim & ribbing -->
      <path d="M100 202 L140 278 M180 202 L140 278" fill="none" stroke="#BBA289" stroke-width="11"/>
      <g stroke="#9D836B" stroke-width="1.4" opacity="0.6">
        <line x1="66" y1="238" x2="66" y2="280"/><line x1="80" y1="230" x2="80" y2="280"/>
        <line x1="200" y1="230" x2="200" y2="280"/><line x1="214" y1="238" x2="214" y2="280"/>
      </g>
      <!-- White shirt & loose dark tie -->
      <path d="M110 198 L140 264 L170 198 L153 190 L140 218 L127 190 Z" fill="#FFFCF8" stroke="#9B8575" stroke-width="1.8"/>
      <path d="M114 200 L127 224 L140 214 L153 224 L166 200" fill="none" stroke="#A69080" stroke-width="1.8"/>
      <polygon points="133,218 147,218 144,230 136,230" fill="#5A4640"/>
      <polygon points="136,230 144,230 149,274 140,280 131,274" fill="#4E3D38"/>
      <!-- Neck & soft shadow -->
      <rect x="125" y="176" width="30" height="34" rx="11" fill="#F5D7BE" stroke="#9C735B" stroke-width="1.8"/>
      <path d="M126 184 Q140 199 154 184 L154 192 Q140 205 126 192 Z" fill="#E6BC9F" opacity="0.65"/>
      <!-- Ears -->
      <ellipse cx="88" cy="142" rx="9" ry="13" fill="#F9E0CA" stroke="#9C735B" stroke-width="1.8"/>
      <ellipse cx="192" cy="142" rx="9" ry="13" fill="#F9E0CA" stroke="#9C735B" stroke-width="1.8"/>
      <!-- Soft anime face -->
      <path d="M90 112 Q88 160 116 182 Q140 199 164 182 Q192 160 190 112 Q190 66 140 66 Q90 66 90 112 Z" fill="url(#plSkin)" stroke="#8F6752" stroke-width="2.2"/>
      <!-- Soft warm cheek blush -->
      <ellipse cx="108" cy="154" rx="13" ry="6" fill="#E59895" opacity="0.24"/>
      <ellipse cx="172" cy="154" rx="13" ry="6" fill="#E59895" opacity="0.24"/>
      <!-- Calm anime amber-slate eyes -->
      <g>
        <ellipse cx="117" cy="134" rx="11" ry="9.5" fill="#FFFFFF" stroke="#362C28" stroke-width="2.2"/>
        <ellipse cx="118" cy="134" rx="7.2" ry="7.8" fill="#5D4A3F"/>
        <circle cx="118" cy="136" r="3.6" fill="#352923"/>
        <circle cx="114.5" cy="130.5" r="2.6" fill="#FFFFFF"/>
        <circle cx="121" cy="138" r="1.2" fill="#E7C8A6"/>
        <path d="M102 126 Q117 120 131 128" fill="none" stroke="#322826" stroke-width="3.6" stroke-linecap="round"/>

        <ellipse cx="163" cy="134" rx="11" ry="9.5" fill="#FFFFFF" stroke="#362C28" stroke-width="2.2"/>
        <ellipse cx="162" cy="134" rx="7.2" ry="7.8" fill="#5D4A3F"/>
        <circle cx="162" cy="136" r="3.6" fill="#352923"/>
        <circle cx="158.5" cy="130.5" r="2.6" fill="#FFFFFF"/>
        <circle cx="165" cy="138" r="1.2" fill="#E7C8A6"/>
        <path d="M149 128 Q163 120 178 126" fill="none" stroke="#322826" stroke-width="3.6" stroke-linecap="round"/>
      </g>
      <!-- Brows -->
      <path d="M103 116 Q116 112 129 116" fill="none" stroke="#352D2C" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M151 116 Q164 112 177 116" fill="none" stroke="#352D2C" stroke-width="2.8" stroke-linecap="round"/>
      <!-- Nose & gentle smile -->
      <path d="M141 146 q-2 4.5 0 6" fill="none" stroke="#BE927B" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M130 166 q10 5.5 21 -1" fill="none" stroke="#7A5243" stroke-width="2.3" stroke-linecap="round"/>
      <!-- Layered anime dark hair -->
      <path d="M74 134 Q68 50 140 44 Q212 50 206 134 Q196 102 184 96 Q178 126 168 134 Q162 104 152 90 Q144 120 132 128 Q126 100 116 90 Q106 118 96 130 Q84 108 74 134 Z" fill="url(#plHair)" stroke="#231E20" stroke-width="2"/>
      <!-- Iconic messy tutor hair tuft / cowlick -->
      <path d="M132 48 Q112 22 140 36 Q156 16 162 46 Q148 38 136 52 Z" fill="url(#plHair)" stroke="#231E20" stroke-width="1.8"/>
      <!-- Soft pastel hair shine arc -->
      <path d="M98 78 Q140 60 182 78" fill="none" stroke="#B7AEA8" stroke-width="4.5" stroke-linecap="round" opacity="0.48"/>
      <path d="M110 88 Q126 80 142 84" fill="none" stroke="#D2C8C0" stroke-width="2.5" stroke-linecap="round" opacity="0.4"/>
    </svg>`;
  }

  function renderPortrait(container, sisterId, expr) {
    const safeExpr = expr || 'neutral';
    container.dataset.expr = safeExpr;
    container.innerHTML = '';

    const exactPath = `assets/characters/${sisterId}/${safeExpr}.png`;
    const basePath = `assets/characters/${sisterId}/neutral.png`;

    const img = document.createElement('img');
    img.className = 'portrait-img';
    img.alt = `${sisterId} ${safeExpr}`;

    const overlayWrap = document.createElement('div');
    overlayWrap.className = 'portrait-overlay';
    overlayWrap.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 280">${exprOverlaySvg(safeExpr)}</svg>`;

    img.onload = () => {
      // Exact expression file loaded -> no synthetic overlay needed.
      if (img.dataset.mode === 'exact') {
        overlayWrap.remove();
      }
    };

    img.onerror = () => {
      if (img.dataset.mode === 'exact' && HAS_AI_NEUTRAL.has(sisterId)) {
        img.dataset.mode = 'base';
        img.src = basePath;
      } else {
        container.innerHTML = renderSisterSvg(sisterId, safeExpr);
      }
    };

    img.dataset.mode = 'exact';
    img.src = exactPath;
    container.appendChild(img);
    if (safeExpr !== 'neutral') {
      container.appendChild(overlayWrap);
    }
  }

  function renderPlayer(container) {
    container.innerHTML = '';
    const img = document.createElement('img');
    img.className = 'portrait-img';
    img.alt = 'Player avatar';
    img.onerror = () => {
      container.innerHTML = renderPlayerSvg();
    };
    img.src = 'assets/player/avatar.png';
    container.appendChild(img);
  }

  root.NAKANO_ART = { getBackgroundUrl, renderPortrait, renderPlayer };
})(window);
