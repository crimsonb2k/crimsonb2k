import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const configPath = path.join(rootDir, 'profile.config.json');
const assetsDir = path.join(rootDir, 'assets');

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
fs.mkdirSync(assetsDir, { recursive: true });

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// ---------------------------------------------------------------------------
// 1. Holographic Header Banner (assets/holo-header.svg)
// ---------------------------------------------------------------------------
function buildHeaderSvg() {
  const { identity, theme, telemetry } = config;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 280" width="100%" role="img" aria-label="${esc(identity.name)} 3D Hologram Command Deck Header">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.background}"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#14112b"/>
    </linearGradient>
    <linearGradient id="cyanViolet" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.primary}"/>
      <stop offset="100%" stop-color="${theme.secondary}"/>
    </linearGradient>
    <linearGradient id="scanGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${theme.primary}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${theme.primary}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${theme.primary}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${theme.primary}" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="${theme.secondary}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${theme.background}" stop-opacity="0"/>
    </radialGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <clipPath id="cardClip">
      <rect x="8" y="8" width="1184" height="264" rx="18"/>
    </clipPath>
  </defs>

  <style>
    .mono { font-family: 'Cascadia Code', 'JetBrains Mono', Consolas, monospace; }
    .sans { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
    .spin-slow { transform-origin: 990px 140px; animation: spin 18s linear infinite; }
    .spin-rev { transform-origin: 990px 140px; animation: spinRev 12s linear infinite; }
    .pulse { animation: pulseAnim 2.6s ease-in-out infinite; }
    .scan { animation: scanMove 4.5s ease-in-out infinite; }
    .dash-flow { stroke-dasharray: 10 8; animation: dashMove 8s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes spinRev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    @keyframes pulseAnim { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
    @keyframes scanMove { 0%, 100% { transform: translateY(-20px); } 50% { transform: translateY(240px); } }
    @keyframes dashMove { to { stroke-dashoffset: -180; } }
  </style>

  <g clip-path="url(#cardClip)">
    <rect x="8" y="8" width="1184" height="264" rx="18" fill="url(#bgGrad)"/>

    <!-- Perspective deck floor grid -->
    <g stroke="${theme.primary}" stroke-opacity="0.12" stroke-width="1">
      <line x1="0" y1="220" x2="1200" y2="220"/>
      <line x1="0" y1="242" x2="1200" y2="242"/>
      <line x1="0" y1="264" x2="1200" y2="264"/>
      <line x1="200" y1="190" x2="80" y2="280"/>
      <line x1="400" y1="190" x2="320" y2="280"/>
      <line x1="600" y1="190" x2="600" y2="280"/>
      <line x1="800" y1="190" x2="880" y2="280"/>
      <line x1="1000" y1="190" x2="1120" y2="280"/>
    </g>

    <!-- Animated scanning beam -->
    <rect class="scan" x="8" y="0" width="1184" height="44" fill="url(#scanGrad)"/>

    <!-- Right-side 3D Holographic Wireframe Globe Projection -->
    <circle cx="990" cy="140" r="115" fill="url(#coreGlow)"/>
    <g transform="translate(990, 140)">
      <circle r="76" fill="none" stroke="${theme.primary}" stroke-width="1.5" stroke-opacity="0.65"/>
      <ellipse rx="76" ry="26" fill="none" stroke="${theme.primary}" stroke-width="1.2" stroke-opacity="0.55"/>
      <ellipse rx="76" ry="52" fill="none" stroke="${theme.secondary}" stroke-width="1" stroke-opacity="0.45"/>
      <ellipse rx="28" ry="76" fill="none" stroke="${theme.primary}" stroke-width="1.2" stroke-opacity="0.55">
        <animate attributeName="rx" values="28;68;10;28" dur="7s" repeatCount="indefinite"/>
      </ellipse>
      <ellipse rx="56" ry="76" fill="none" stroke="${theme.secondary}" stroke-width="1.1" stroke-opacity="0.45">
        <animate attributeName="rx" values="56;16;70;56" dur="7s" repeatCount="indefinite"/>
      </ellipse>
      <circle r="14" fill="${theme.primary}" fill-opacity="0.28" stroke="${theme.primary}" stroke-width="1.8" filter="url(#glow)"/>
    </g>

    <!-- Tilted Orbital Rings -->
    <g class="spin-slow">
      <ellipse cx="990" cy="140" rx="112" ry="38" transform="rotate(-22 990 140)" fill="none" stroke="${theme.primary}" stroke-width="1.6" stroke-opacity="0.8" class="dash-flow"/>
      <circle cx="1094" cy="98" r="5" fill="${theme.primary}" filter="url(#glow)"/>
    </g>
    <g class="spin-rev">
      <ellipse cx="990" cy="140" rx="102" ry="34" transform="rotate(28 990 140)" fill="none" stroke="${theme.secondary}" stroke-width="1.6" stroke-opacity="0.85" class="dash-flow"/>
      <circle cx="900" cy="92" r="5" fill="${theme.secondary}" filter="url(#glow)"/>
    </g>

    <!-- Left-side Identity & Telemetry -->
    <g transform="translate(48, 44)">
      <rect x="0" y="0" width="242" height="28" rx="6" fill="${theme.primary}" fill-opacity="0.1" stroke="${theme.primary}" stroke-opacity="0.45"/>
      <circle cx="16" cy="14" r="4.5" fill="${theme.primary}" class="pulse" filter="url(#glow)"/>
      <text x="30" y="18" class="mono" font-size="12" font-weight="700" letter-spacing="1.4" fill="${theme.primary}">${esc(identity.codename)}</text>

      <text x="0" y="76" class="sans" font-size="44" font-weight="800" fill="#ffffff" letter-spacing="-0.5">${esc(identity.name)}</text>
      <text x="0" y="106" class="sans" font-size="18" font-weight="600" fill="url(#cyanViolet)">${esc(identity.title)}</text>
      <text x="0" y="136" class="mono" font-size="12.5" fill="${theme.muted}">${esc(identity.location)}  //  ${esc(identity.status)}</text>

      <!-- Telemetry KPI Pills -->
      <g transform="translate(0, 158)">
        <rect x="0" y="0" width="138" height="38" rx="8" fill="#111827" stroke="${theme.primary}" stroke-opacity="0.35"/>
        <text x="14" y="24" class="mono" font-size="12" fill="${theme.muted}">EXP: <tspan fill="${theme.primary}" font-weight="700">${esc(telemetry.yearsActive)}</tspan></text>

        <rect x="152" y="0" width="166" height="38" rx="8" fill="#111827" stroke="${theme.secondary}" stroke-opacity="0.4"/>
        <text x="166" y="24" class="mono" font-size="12" fill="${theme.muted}">SHIPPED: <tspan fill="${theme.secondary}" font-weight="700">${esc(telemetry.systemsShipped)}</tspan></text>

        <rect x="332" y="0" width="214" height="38" rx="8" fill="#111827" stroke="${theme.accent}" stroke-opacity="0.35"/>
        <text x="346" y="24" class="mono" font-size="12" fill="${theme.muted}">COMMITS/YR: <tspan fill="${theme.accent}" font-weight="700">${esc(telemetry.commitsThisYear)}</tspan></text>
      </g>
    </g>
  </g>

  <!-- Glowing Outer Frame & Corner Brackets -->
  <rect x="8" y="8" width="1184" height="264" rx="18" fill="none" stroke="url(#cyanViolet)" stroke-width="1.6" stroke-opacity="0.65"/>
  <path d="M 8 36 L 8 18 Q 8 8 18 8 L 36 8" fill="none" stroke="${theme.primary}" stroke-width="3"/>
  <path d="M 1164 8 L 1182 8 Q 1192 8 1192 18 L 1192 36" fill="none" stroke="${theme.secondary}" stroke-width="3"/>
  <path d="M 8 244 L 8 262 Q 8 272 18 272 L 36 272" fill="none" stroke="${theme.secondary}" stroke-width="3"/>
  <path d="M 1164 272 L 1182 272 Q 1192 272 1192 262 L 1192 244" fill="none" stroke="${theme.primary}" stroke-width="3"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2. Holographic Skill Rings & Knowledge Matrix (assets/holo-skills-matrix.svg)
// ---------------------------------------------------------------------------
function buildSkillsMatrixSvg() {
  const { domains, theme } = config;
  const rowHeight = 96;
  const height = 104 + domains.length * rowHeight + 24;

  const domainRows = domains
    .map((d, idx) => {
      const y = 96 + idx * rowHeight;
      const topSkills = d.skills.slice(0, 6);
      const chips = topSkills
        .map((s, sIdx) => {
          const col = sIdx % 3;
          const row = Math.floor(sIdx / 3);
          const cx = 420 + col * 246;
          const cy = y + 34 + row * 28;
          return `
            <rect x="${cx}" y="${cy}" width="234" height="22" rx="5" fill="${d.color}" fill-opacity="0.09" stroke="${d.color}" stroke-opacity="0.32"/>
            <text x="${cx + 10}" y="${cy + 15}" class="mono" font-size="11" fill="#e2e8f0">${esc(s.name)}</text>
            <text x="${cx + 224}" y="${cy + 15}" text-anchor="end" class="mono" font-size="10.5" font-weight="700" fill="${d.color}">${s.level}%</text>
          `;
        })
        .join('');

      return `
        <g>
          <rect x="404" y="${y}" width="760" height="86" rx="12" fill="#0f172a" fill-opacity="0.72" stroke="${d.color}" stroke-opacity="0.35"/>
          <rect x="404" y="${y}" width="5" height="86" rx="2" fill="${d.color}"/>
          <text x="422" y="${y + 22}" class="sans" font-size="15" font-weight="700" fill="#ffffff">${esc(d.label)}</text>
          <text x="1148" y="${y + 22}" text-anchor="end" class="mono" font-size="11" font-weight="700" fill="${d.color}">RING_0${idx + 1} // ${esc(d.shortLabel)}</text>
          ${chips}
        </g>
      `;
    })
    .join('');

  // Concentric orbital radar rings on the left
  const radarRings = domains
    .map((d, idx) => {
      const r = 46 + idx * 24;
      const dur = 10 + idx * 4;
      const dir = idx % 2 === 0 ? '360' : '-360';
      return `
        <g>
          <circle cx="204" cy="320" r="${r}" fill="none" stroke="${d.color}" stroke-width="1.3" stroke-opacity="0.45" stroke-dasharray="6 5"/>
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0 204 320" to="${dir} 204 320" dur="${dur}s" repeatCount="indefinite"/>
            <circle cx="${204 + r}" cy="320" r="5" fill="${d.color}" filter="url(#glow)"/>
            <circle cx="${204 - r}" cy="320" r="3.5" fill="#ffffff" fill-opacity="0.8"/>
          </g>
        </g>
      `;
    })
    .join('');

  const legendItems = domains
    .map((d, idx) => {
      const ly = 496 + idx * 20;
      return `
        <circle cx="56" cy="${ly - 4}" r="4.5" fill="${d.color}"/>
        <text x="70" y="${ly}" class="mono" font-size="11.5" fill="#cbd5e1">${esc(d.shortLabel)} — ${d.skills.length} Core Nodes</text>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${height}" width="100%" role="img" aria-label="3D Holographic Skill Rings &amp; Knowledge Matrix">
  <defs>
    <linearGradient id="matBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.background}"/>
      <stop offset="100%" stop-color="#101628"/>
    </linearGradient>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="2.5" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <style>
    .mono { font-family: 'Cascadia Code', 'JetBrains Mono', Consolas, monospace; }
    .sans { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
  </style>

  <rect x="8" y="8" width="1184" height="${height - 16}" rx="18" fill="url(#matBg)" stroke="${theme.primary}" stroke-opacity="0.32" stroke-width="1.5"/>

  <!-- Header -->
  <text x="36" y="46" class="mono" font-size="13" font-weight="700" letter-spacing="1.6" fill="${theme.primary}">// HOLOGRAPHIC SKILL RINGS &amp; KNOWLEDGE MATRIX</text>
  <text x="1164" y="46" text-anchor="end" class="mono" font-size="12" fill="${theme.muted}">5 ORBITAL DOMAINS • 30+ TECHNOLOGIES</text>
  <line x1="36" y1="62" x2="1164" y2="62" stroke="${theme.primary}" stroke-opacity="0.2"/>

  <!-- Left Radar Panel -->
  <rect x="36" y="96" width="340" height="${height - 128}" rx="14" fill="#0d1424" stroke="${theme.secondary}" stroke-opacity="0.32"/>
  <text x="204" y="130" text-anchor="middle" class="mono" font-size="12" font-weight="700" fill="${theme.secondary}">ORBITAL TELEMETRY RADAR</text>

  <!-- Radar crosshairs -->
  <line x1="56" y1="320" x2="352" y2="320" stroke="${theme.primary}" stroke-opacity="0.14"/>
  <line x1="204" y1="172" x2="204" y2="468" stroke="${theme.primary}" stroke-opacity="0.14"/>
  ${radarRings}
  <circle cx="204" cy="320" r="18" fill="${theme.primary}" fill-opacity="0.2" stroke="${theme.primary}" stroke-width="2" filter="url(#glow)"/>
  <text x="204" y="324" text-anchor="middle" class="mono" font-size="9.5" font-weight="700" fill="#ffffff">CORE</text>
  ${legendItems}

  <!-- Right Skill Matrix Rows -->
  ${domainRows}
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. Individual Clickable Holographic Project Cards (assets/holo-project-*.svg)
// ---------------------------------------------------------------------------
function buildProjectCardSvg(project) {
  const { theme } = config;
  const accent = project.color || theme.primary;
  const descLines = wrapLines(project.description, 56).slice(0, 3);

  const stackChips = project.stack
    .slice(0, 5)
    .map((tech, idx) => {
      const w = 100;
      const x = 32 + idx * (w + 10);
      return `
        <rect x="${x}" y="198" width="${w}" height="26" rx="6" fill="${theme.secondary}" fill-opacity="0.16" stroke="${theme.secondary}" stroke-opacity="0.45"/>
        <text x="${x + w / 2}" y="215" text-anchor="middle" class="mono" font-size="11" font-weight="600" fill="#e2e8f0">${esc(tech)}</text>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" width="100%" role="img" aria-label="${esc(project.name)} Holographic Project Card">
  <defs>
    <linearGradient id="pBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.background}"/>
      <stop offset="100%" stop-color="#131632"/>
    </linearGradient>
    <linearGradient id="sweep" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${accent}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="pClip">
      <rect x="8" y="8" width="584" height="284" rx="16"/>
    </clipPath>
  </defs>
  <style>
    .mono { font-family: 'Cascadia Code', 'JetBrains Mono', Consolas, monospace; }
    .sans { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
    .beam { animation: beamSlide 5s ease-in-out infinite; }
    @keyframes beamSlide { 0%, 100% { transform: translateX(-180px); } 50% { transform: translateX(620px); } }
  </style>

  <g clip-path="url(#pClip)">
    <rect x="8" y="8" width="584" height="284" rx="16" fill="url(#pBg)"/>
    <rect class="beam" x="0" y="8" width="140" height="284" fill="url(#sweep)"/>

    <!-- Badge -->
    <rect x="32" y="28" width="176" height="26" rx="6" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.6"/>
    <text x="44" y="45" class="mono" font-size="11.5" font-weight="700" fill="${accent}">// ${esc(project.badge)}</text>

    <!-- Floating wireframe emblem -->
    <g transform="translate(534, 48)">
      <polygon points="0,-18 16,-9 16,9 0,18 -16,9 -16,-9" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.75">
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/>
      </polygon>
      <circle r="4" fill="${accent}"/>
    </g>

    <text x="32" y="92" class="sans" font-size="27" font-weight="800" fill="#ffffff">${esc(project.name)}</text>
    ${descLines
      .map(
        (line, i) =>
          `<text x="32" y="${122 + i * 22}" class="sans" font-size="14" fill="#cbd5e1">${esc(line)}</text>`
      )
      .join('')}

    ${stackChips}

    <!-- Metrics footer bar -->
    <rect x="32" y="242" width="536" height="32" rx="8" fill="${accent}" fill-opacity="0.1" stroke="${accent}" stroke-opacity="0.35"/>
    <text x="44" y="262" class="mono" font-size="11.5" font-weight="700" fill="${accent}">${esc(project.metrics)}</text>
    <text x="556" y="262" text-anchor="end" class="mono" font-size="11" font-weight="700" fill="#ffffff">LAUNCH 3D ↗</text>
  </g>

  <rect x="8" y="8" width="584" height="284" rx="16" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.6"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// 4. Interactive 3D Command Deck Launch CTA Banner (assets/holo-cta.svg)
// ---------------------------------------------------------------------------
function buildCtaSvg() {
  const { identity, theme } = config;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 110" width="100%" role="img" aria-label="Launch Interactive 3D Hologram Command Deck">
  <defs>
    <linearGradient id="ctaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0b1324"/>
      <stop offset="50%" stop-color="#17163b"/>
      <stop offset="100%" stop-color="#0b1324"/>
    </linearGradient>
    <linearGradient id="ctaStroke" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.primary}"/>
      <stop offset="50%" stop-color="${theme.secondary}"/>
      <stop offset="100%" stop-color="${theme.primary}"/>
    </linearGradient>
  </defs>
  <style>
    .mono { font-family: 'Cascadia Code', 'JetBrains Mono', Consolas, monospace; }
    .sans { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
  </style>
  <rect x="8" y="8" width="1184" height="94" rx="16" fill="url(#ctaGrad)" stroke="url(#ctaStroke)" stroke-width="2"/>
  <circle cx="52" cy="55" r="10" fill="${theme.primary}" fill-opacity="0.25" stroke="${theme.primary}" stroke-width="2">
    <animate attributeName="r" values="8;13;8" dur="2.2s" repeatCount="indefinite"/>
  </circle>
  <circle cx="52" cy="55" r="4" fill="${theme.primary}"/>
  <text x="80" y="48" class="sans" font-size="22" font-weight="700" fill="#ffffff">ENTER INTERACTIVE 3D HOLOGRAM COMMAND DECK</text>
  <text x="80" y="74" class="mono" font-size="13" fill="${theme.muted}">Orbit the Three.js wireframe globe • Click skill rings &amp; project cards • Inspect architecture telemetry</text>
  <rect x="936" y="31" width="224" height="48" rx="10" fill="${theme.primary}" fill-opacity="0.16" stroke="${theme.primary}" stroke-width="1.8"/>
  <text x="1048" y="60" text-anchor="middle" class="mono" font-size="14" font-weight="700" fill="${theme.primary}">LAUNCH 3D SITE ↗</text>
</svg>`;
}

// Write all generated SVGs
fs.writeFileSync(path.join(assetsDir, 'holo-header.svg'), buildHeaderSvg(), 'utf8');
fs.writeFileSync(path.join(assetsDir, 'holo-skills-matrix.svg'), buildSkillsMatrixSvg(), 'utf8');
fs.writeFileSync(path.join(assetsDir, 'holo-cta.svg'), buildCtaSvg(), 'utf8');

for (const project of config.projects) {
  const filename = `holo-project-${project.id}.svg`;
  fs.writeFileSync(path.join(assetsDir, filename), buildProjectCardSvg(project), 'utf8');
}

console.log(`Generated holographic SVGs in ${assetsDir} for ${config.identity.name}`);
