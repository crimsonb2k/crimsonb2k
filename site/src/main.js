import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import profileConfig from '../../profile.config.json';
import { createSkillLabelTexture, createProjectCardTexture } from './textures.js';

const params = new URLSearchParams(window.location.search);
const isCaptureMode = params.get('capture') === '1';
if (isCaptureMode) {
  document.body.classList.add('capture-mode');
}

// ---------------------------------------------------------------------------
// DOM References & Initialization
// ---------------------------------------------------------------------------
const canvas = document.getElementById('holo-canvas');
const hudCodename = document.getElementById('hud-codename');
const hudName = document.getElementById('hud-name');
const hudTitle = document.getElementById('hud-title');
const hudTelemetry = document.getElementById('hud-telemetry');
const btnGithub = document.getElementById('btn-github-link');
const btnAutoOrbit = document.getElementById('btn-auto-orbit');
const btnResetView = document.getElementById('btn-reset-view');
const navDomains = document.getElementById('nav-domains');
const hoverTooltip = document.getElementById('hover-tooltip');
const drawer = document.getElementById('hud-drawer');
const drawerEyebrow = document.getElementById('drawer-eyebrow');
const drawerTitle = document.getElementById('drawer-title');
const drawerDesc = document.getElementById('drawer-desc');
const drawerBody = document.getElementById('drawer-body');
const drawerFooter = document.getElementById('drawer-footer');
const drawerClose = document.getElementById('drawer-close');

function hydrateHudFromConfig() {
  const { identity, telemetry, domains } = profileConfig;
  hudCodename.textContent = identity.codename;
  hudName.textContent = identity.name;
  hudTitle.textContent = identity.title;
  btnGithub.href = `https://github.com/${identity.handle}`;
  document.title = `${identity.name} // 3D Hologram Command Deck`;

  const chips = [
    { label: 'EXP', val: telemetry.yearsActive },
    { label: 'SHIPPED', val: telemetry.systemsShipped },
    { label: 'COMMITS/YR', val: telemetry.commitsThisYear }
  ];
  hudTelemetry.innerHTML = chips
    .map((c) => `<span class="telemetry-chip">${c.label}: <strong>${c.val}</strong></span>`)
    .join('');

  navDomains.innerHTML = domains
    .map(
      (d) =>
        `<button class="nav-pill" data-preset="domain:${d.id}" style="--pill-color:${d.color}">${d.shortLabel}</button>`
    )
    .join('');
}

hydrateHudFromConfig();

// ---------------------------------------------------------------------------
// Three.js Scene, Camera, Renderer, Bloom Post-Processing
// ---------------------------------------------------------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(profileConfig.theme.background);
scene.fog = new THREE.FogExp2(profileConfig.theme.background, 0.022);

const camera = new THREE.PerspectiveCamera(
  52,
  window.innerWidth / window.innerHeight,
  0.1,
  160
);
const OVERVIEW_POS = new THREE.Vector3(0, 6.2, 18.5);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.3, 0);
camera.position.copy(OVERVIEW_POS);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: isCaptureMode
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(isCaptureMode ? 1 : Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.75,
  0.5,
  0.22
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 5.5;
controls.maxDistance = 36;
controls.maxPolarAngle = Math.PI * 0.62;
controls.target.copy(OVERVIEW_TARGET);

// Lighting
scene.add(new THREE.AmbientLight(0x88ccff, 0.65));
const cyanLight = new THREE.PointLight(0x00f0ff, 28, 45);
cyanLight.position.set(8, 8, 8);
scene.add(cyanLight);
const violetLight = new THREE.PointLight(0x8b5cf6, 26, 45);
violetLight.position.set(-9, -4, -7);
scene.add(violetLight);

// ---------------------------------------------------------------------------
// 1. Central 3D Hologram Wireframe Globe
// ---------------------------------------------------------------------------
const globeGroup = new THREE.Group();
scene.add(globeGroup);

const fresnelUniforms = {
  uTime: { value: 0 },
  uColorA: { value: new THREE.Color('#00f0ff') },
  uColorB: { value: new THREE.Color('#8b5cf6') }
};

const coreMaterial = new THREE.ShaderMaterial({
  uniforms: fresnelUniforms,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vViewPos;
    varying vec3 vLocalPos;
    uniform float uTime;

    void main() {
      vLocalPos = position;
      float pulse = 1.0 + 0.03 * sin(uTime * 2.0 + position.y * 3.0);
      vec3 displaced = position * pulse;
      vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vViewPos = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    varying vec3 vNormal;
    varying vec3 vViewPos;
    varying vec3 vLocalPos;
    uniform float uTime;
    uniform vec3 uColorA;
    uniform vec3 uColorB;

    void main() {
      vec3 viewDir = normalize(vViewPos);
      float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.2);
      float scan = 0.5 + 0.5 * sin(vLocalPos.y * 10.0 - uTime * 3.0);
      vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * sin(uTime + vLocalPos.x * 1.5));
      float alpha = clamp(fresnel * 0.85 + scan * 0.14, 0.08, 0.95);
      gl_FragColor = vec4(col * (1.1 + fresnel * 0.8), alpha);
    }
  `
});

const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.72, 3), coreMaterial);
globeGroup.add(coreMesh);

const outerWireframe = new THREE.Mesh(
  new THREE.IcosahedronGeometry(2.35, 2),
  new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    wireframe: true,
    transparent: true,
    opacity: 0.36
  })
);
globeGroup.add(outerWireframe);

// Globe latitude & longitude holo rings
for (let i = 0; i < 3; i++) {
  const latRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.58, 0.014, 12, 96),
    new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x00f0ff : 0x8b5cf6,
      transparent: true,
      opacity: 0.55
    })
  );
  latRing.rotation.x = Math.PI / 2 + (i - 1) * 0.42;
  latRing.rotation.y = i * 0.5;
  globeGroup.add(latRing);
}

// Sweeping vertical holographic scan ring
const scanRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.65, 0.025, 16, 96),
  new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.85
  })
);
scanRing.rotation.x = Math.PI / 2;
globeGroup.add(scanRing);

// ---------------------------------------------------------------------------
// 2. Holographic Polar Floor Grid
// ---------------------------------------------------------------------------
const floorGroup = new THREE.Group();
floorGroup.position.y = -4.2;
scene.add(floorGroup);

for (const r of [3.5, 6.0, 9.0, 12.2, 15.5]) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(r - 0.02, r + 0.02, 128),
    new THREE.MeshBasicMaterial({
      color: r > 10 ? 0x8b5cf6 : 0x00f0ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: r > 10 ? 0.14 : 0.2
    })
  );
  ring.rotation.x = -Math.PI / 2;
  floorGroup.add(ring);
}

const spokePoints = [];
for (let i = 0; i < 12; i++) {
  const a = (i / 12) * Math.PI * 2;
  spokePoints.push(new THREE.Vector3(Math.cos(a) * 2.8, 0, Math.sin(a) * 2.8));
  spokePoints.push(new THREE.Vector3(Math.cos(a) * 16, 0, Math.sin(a) * 16));
}
const spokeGeo = new THREE.BufferGeometry().setFromPoints(spokePoints);
floorGroup.add(
  new THREE.LineSegments(
    spokeGeo,
    new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.12 })
  )
);

// ---------------------------------------------------------------------------
// 3. Holographic Skill Rings & Orbiting Nodes
// ---------------------------------------------------------------------------
const interactiveObjects = [];
const domainEntities = [];
const skillNodeEntities = [];

for (const domain of profileConfig.domains) {
  const ringGroup = new THREE.Group();
  ringGroup.rotation.set(domain.ringTilt[0], domain.ringTilt[1], domain.ringTilt[2]);
  scene.add(ringGroup);

  const colorHex = new THREE.Color(domain.color);
  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(domain.ringRadius, 0.024, 16, 128),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.55
    })
  );
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.userData = {
    type: 'domain',
    domain,
    label: `${domain.label} (${domain.skills.length} Skills)`
  };
  ringGroup.add(ringMesh);
  interactiveObjects.push(ringMesh);

  // Subtle secondary halo ring
  const haloMesh = new THREE.Mesh(
    new THREE.TorusGeometry(domain.ringRadius + 0.14, 0.008, 8, 128),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.22
    })
  );
  haloMesh.rotation.x = Math.PI / 2;
  ringGroup.add(haloMesh);

  const orbitCarrier = new THREE.Group();
  ringGroup.add(orbitCarrier);

  const count = domain.skills.length;
  domain.skills.forEach((skill, idx) => {
    const angle = (idx / count) * Math.PI * 2;
    const nodeGroup = new THREE.Group();
    nodeGroup.position.set(
      Math.cos(angle) * domain.ringRadius,
      0,
      Math.sin(angle) * domain.ringRadius
    );

    const coreNode = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    coreNode.userData = {
      type: 'skill',
      domain,
      skill,
      label: `${skill.name} • ${skill.level}%`
    };
    nodeGroup.add(coreNode);
    interactiveObjects.push(coreNode);

    const nodeHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.015, 8, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.5
      })
    );
    nodeGroup.add(nodeHalo);

    const spriteMat = new THREE.SpriteMaterial({
      map: createSkillLabelTexture(skill.name, domain.color),
      transparent: true,
      depthWrite: false
    });
    const labelSprite = new THREE.Sprite(spriteMat);
    labelSprite.scale.set(2.15, 0.54, 1);
    labelSprite.position.set(0, 0.56, 0);
    labelSprite.userData = coreNode.userData;
    nodeGroup.add(labelSprite);
    interactiveObjects.push(labelSprite);

    orbitCarrier.add(nodeGroup);
    skillNodeEntities.push({ coreNode, nodeHalo, nodeGroup });
  });

  domainEntities.push({ domain, ringGroup, orbitCarrier });
}

// ---------------------------------------------------------------------------
// 4. Floating 3D Project Hologram Cards
// ---------------------------------------------------------------------------
const projectsGroup = new THREE.Group();
scene.add(projectsGroup);
const projectEntities = [];

const PROJECT_ORBIT_RADIUS = 10.6;
profileConfig.projects.forEach((project, idx) => {
  const baseAngle = (idx / profileConfig.projects.length) * Math.PI * 2 + Math.PI / 4;
  const cardGroup = new THREE.Group();
  const yOffset = idx % 2 === 0 ? 1.55 : -1.1;

  cardGroup.position.set(
    Math.cos(baseAngle) * PROJECT_ORBIT_RADIUS,
    yOffset,
    Math.sin(baseAngle) * PROJECT_ORBIT_RADIUS
  );

  const cardTex = createProjectCardTexture(project);
  const cardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.1, 2.56),
    new THREE.MeshBasicMaterial({
      map: cardTex,
      transparent: true,
      side: THREE.DoubleSide
    })
  );
  cardMesh.userData = {
    type: 'project',
    project,
    label: `${project.name} (${project.category})`
  };
  cardGroup.add(cardMesh);
  interactiveObjects.push(cardMesh);

  // Glowing frame border behind card
  const frame = new THREE.Mesh(
    new THREE.PlaneGeometry(4.24, 2.7),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(project.color),
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide
    })
  );
  frame.position.z = -0.04;
  cardGroup.add(frame);

  projectsGroup.add(cardGroup);
  projectEntities.push({ project, cardGroup, cardMesh, baseAngle, yOffset });
});

// ---------------------------------------------------------------------------
// 5. Starfield & Deep Space Telemetry Particles
// ---------------------------------------------------------------------------
const starCount = 1500;
const starPos = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
const cCyan = new THREE.Color('#00f0ff');
const cViolet = new THREE.Color('#8b5cf6');
const cWhite = new THREE.Color('#e2e8f0');

for (let i = 0; i < starCount; i++) {
  const r = 18 + Math.random() * 55;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi);
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

  const pick = Math.random();
  const c = pick < 0.45 ? cCyan : pick < 0.8 ? cViolet : cWhite;
  starColors[i * 3] = c.r;
  starColors[i * 3 + 1] = c.g;
  starColors[i * 3 + 2] = c.b;
}

const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
const starField = new THREE.Points(
  starGeo,
  new THREE.PointsMaterial({
    size: 0.16,
    vertexColors: true,
    transparent: true,
    opacity: 0.78
  })
);
scene.add(starField);

// ---------------------------------------------------------------------------
// Camera Transitions, Raycasting & Telemetry Drawer
// ---------------------------------------------------------------------------
let autoOrbit = true;
let cameraAnim = null;

function flyCameraTo(position, target) {
  cameraAnim = {
    startPos: camera.position.clone(),
    endPos: position.clone(),
    startTarget: controls.target.clone(),
    endTarget: target.clone(),
    progress: 0
  };
}

function setActiveNavPreset(presetKey) {
  document.querySelectorAll('.nav-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === presetKey);
  });
}

function openDomainDrawer(domain, highlightedSkill = null) {
  drawerEyebrow.textContent = `RING TELEMETRY // ${domain.shortLabel}`;
  drawerTitle.textContent = domain.label;
  drawerDesc.textContent = domain.summary;

  drawerBody.innerHTML = domain.skills
    .map((skill) => {
      const isHighlight = highlightedSkill && highlightedSkill.name === skill.name;
      return `
        <div class="skill-item" style="${isHighlight ? `border-color:${domain.color};box-shadow:0 0 16px ${domain.color}33;` : ''}">
          <div class="skill-top">
            <span>${skill.name}</span>
            <span class="skill-pct">${skill.level}%</span>
          </div>
          <div class="skill-bar">
            <div class="skill-bar-fill" style="width:${skill.level}%"></div>
          </div>
          <p class="skill-note">${skill.note}</p>
        </div>
      `;
    })
    .join('');

  drawerFooter.innerHTML = `
    <button class="hud-btn" id="drawer-reset-btn">RETURN TO OVERVIEW</button>
  `;
  document.getElementById('drawer-reset-btn').addEventListener('click', resetToOverview);
  drawer.classList.remove('hidden');
}

function openProjectDrawer(project) {
  drawerEyebrow.textContent = `PROJECT NODE // ${project.badge}`;
  drawerTitle.textContent = project.name;
  drawerDesc.textContent = project.description;

  drawerBody.innerHTML = `
    <div class="project-metric-box">${project.metrics}</div>
    <div>
      <div class="drawer-eyebrow" style="margin-bottom:8px;">ARCHITECTURE STACK</div>
      <div class="stack-tags">
        ${project.stack.map((s) => `<span class="stack-tag">${s}</span>`).join('')}
      </div>
    </div>
  `;

  drawerFooter.innerHTML = `
    <a class="hud-btn hud-btn-primary" href="${project.repoUrl}" target="_blank" rel="noreferrer">SOURCE REPO ↗</a>
    <button class="hud-btn" id="drawer-reset-btn">OVERVIEW</button>
  `;
  document.getElementById('drawer-reset-btn').addEventListener('click', resetToOverview);
  drawer.classList.remove('hidden');
}

function focusDomain(domainId, highlightedSkill = null, worldTarget = null) {
  const entity = domainEntities.find((d) => d.domain.id === domainId);
  if (!entity) return;

  setActiveNavPreset(`domain:${domainId}`);
  openDomainDrawer(entity.domain, highlightedSkill);

  if (worldTarget) {
    const dir = worldTarget.clone().normalize();
    const camPos = worldTarget.clone().add(dir.multiplyScalar(4.8)).add(new THREE.Vector3(0, 1.5, 0));
    flyCameraTo(camPos, worldTarget);
  } else {
    const r = entity.domain.ringRadius + 5.2;
    flyCameraTo(new THREE.Vector3(r * 0.72, 3.6, r * 0.78), OVERVIEW_TARGET);
  }
}

function focusProject(projectId) {
  const entity = projectEntities.find((p) => p.project.id === projectId);
  if (!entity) return;

  autoOrbit = false;
  updateAutoOrbitBtn();
  setActiveNavPreset('projects');
  openProjectDrawer(entity.project);

  const cardWorld = new THREE.Vector3();
  entity.cardGroup.getWorldPosition(cardWorld);
  const outward = cardWorld.clone().setY(0).normalize();
  const camPos = cardWorld.clone().add(outward.multiplyScalar(5.8)).add(new THREE.Vector3(0, 0.3, 0));
  flyCameraTo(camPos, cardWorld);
}

function resetToOverview() {
  drawer.classList.add('hidden');
  setActiveNavPreset('overview');
  flyCameraTo(OVERVIEW_POS, OVERVIEW_TARGET);
}

function updateAutoOrbitBtn() {
  btnAutoOrbit.innerHTML = `
    <span class="btn-dot ${autoOrbit ? 'active' : ''}"></span>
    AUTO-ORBIT: ${autoOrbit ? 'ON' : 'OFF'}
  `;
}

// Button listeners
btnAutoOrbit.addEventListener('click', () => {
  autoOrbit = !autoOrbit;
  updateAutoOrbitBtn();
});

btnResetView.addEventListener('click', () => {
  autoOrbit = true;
  updateAutoOrbitBtn();
  resetToOverview();
});

drawerClose.addEventListener('click', () => {
  drawer.classList.add('hidden');
});

document.getElementById('hud-nav').addEventListener('click', (e) => {
  const btn = e.target.closest('.nav-pill');
  if (!btn) return;
  const preset = btn.dataset.preset;
  if (preset === 'overview') {
    resetToOverview();
  } else if (preset === 'projects') {
    focusProject(profileConfig.projects[0].id);
  } else if (preset.startsWith('domain:')) {
    focusDomain(preset.replace('domain:', ''));
  }
});

// Raycasting for hover & click
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };
let hoveredTarget = null;

window.addEventListener('pointermove', (e) => {
  if (isCaptureMode) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, false);

  if (hits.length > 0 && hits[0].object.userData?.label) {
    hoveredTarget = hits[0].object;
    canvas.style.cursor = 'pointer';
    hoverTooltip.textContent = hoveredTarget.userData.label;
    hoverTooltip.style.left = `${e.clientX}px`;
    hoverTooltip.style.top = `${e.clientY}px`;
    hoverTooltip.classList.remove('hidden');
  } else {
    hoveredTarget = null;
    canvas.style.cursor = 'grab';
    hoverTooltip.classList.add('hidden');
  }
});

canvas.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

canvas.addEventListener('pointerup', (e) => {
  if (isCaptureMode) return;
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6) return; // Dragged, not clicked

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, false);
  if (hits.length === 0) return;

  const data = hits[0].object.userData;
  if (!data) return;

  if (data.type === 'skill') {
    const worldPos = new THREE.Vector3();
    hits[0].object.getWorldPosition(worldPos);
    focusDomain(data.domain.id, data.skill, worldPos);
  } else if (data.type === 'domain') {
    focusDomain(data.domain.id);
  } else if (data.type === 'project') {
    focusProject(data.project.id);
  }
});

// Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  bloomPass.setSize(window.innerWidth, window.innerHeight);
});

// ---------------------------------------------------------------------------
// Scene State Update (Supports both Real-Time Animation & Deterministic Capture)
// ---------------------------------------------------------------------------
function updateSceneAtTime(t, loopProgress = null) {
  fresnelUniforms.uTime.value = t;
  globeGroup.rotation.y = loopProgress !== null ? loopProgress * Math.PI * 2 : t * 0.28;
  outerWireframe.rotation.x = Math.sin(t * 0.4) * 0.12;
  scanRing.position.y = Math.sin(loopProgress !== null ? loopProgress * Math.PI * 4 : t * 1.6) * 2.15;

  // Orbit skill rings
  domainEntities.forEach(({ domain, orbitCarrier }, idx) => {
    if (loopProgress !== null) {
      // Exact integer cycle multiples for seamless looping GIF
      const dir = domain.speed >= 0 ? 1 : -1;
      orbitCarrier.rotation.y = loopProgress * Math.PI * 2 * dir;
    } else if (autoOrbit) {
      orbitCarrier.rotation.y = t * domain.speed + idx * 0.4;
    }
  });

  // Spin skill node octahedrons
  skillNodeEntities.forEach(({ coreNode, nodeHalo }, idx) => {
    coreNode.rotation.y = (loopProgress !== null ? loopProgress * Math.PI * 4 : t * 1.4) + idx;
    coreNode.rotation.x = (loopProgress !== null ? loopProgress * Math.PI * 2 : t * 0.7) + idx;
    nodeHalo.lookAt(camera.position);
  });

  // Orbit & face project cards toward center/camera
  projectEntities.forEach(({ cardGroup, baseAngle, yOffset }, idx) => {
    const orbitAngle =
      loopProgress !== null
        ? baseAngle + loopProgress * Math.PI * 2
        : autoOrbit
          ? baseAngle + t * 0.08
          : baseAngle;
    cardGroup.position.x = Math.cos(orbitAngle) * PROJECT_ORBIT_RADIUS;
    cardGroup.position.z = Math.sin(orbitAngle) * PROJECT_ORBIT_RADIUS;
    cardGroup.position.y =
      yOffset + Math.sin((loopProgress !== null ? loopProgress * Math.PI * 2 : t * 1.3) + idx * 1.5) * 0.25;
    cardGroup.lookAt(camera.position);
  });

  starField.rotation.y = loopProgress !== null ? loopProgress * Math.PI * 2 : t * 0.025;
}

// Deterministic capture hook for Playwright GIF generation
let manualCaptureActive = false;
window.__HOLO_DECK__ = {
  ready: true,
  setLoopProgress(p) {
    manualCaptureActive = true;
    const angle = p * Math.PI * 2;
    const t = p * Math.PI * 4;
    camera.position.set(
      Math.sin(angle) * 17.8,
      5.8 + Math.sin(angle * 2) * 1.1,
      Math.cos(angle) * 17.8
    );
    camera.lookAt(0, 0.2, 0);
    updateSceneAtTime(t, p);
    composer.render();
  }
};

// Deep-link hash check (e.g., #aether-swarm)
const initialHash = window.location.hash.replace('#', '');
if (initialHash && !isCaptureMode) {
  setTimeout(() => focusProject(initialHash), 400);
}

// Animation Loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  if (manualCaptureActive) return;

  const elapsed = clock.getElapsedTime();

  if (cameraAnim) {
    cameraAnim.progress = Math.min(1, cameraAnim.progress + 0.035);
    const ease = 1 - Math.pow(1 - cameraAnim.progress, 3);
    camera.position.lerpVectors(cameraAnim.startPos, cameraAnim.endPos, ease);
    controls.target.lerpVectors(cameraAnim.startTarget, cameraAnim.endTarget, ease);
    if (cameraAnim.progress >= 1) {
      cameraAnim = null;
    }
  } else if (autoOrbit && isCaptureMode) {
    const angle = elapsed * 0.35;
    camera.position.set(Math.sin(angle) * 17.8, 5.8, Math.cos(angle) * 17.8);
    camera.lookAt(0, 0.2, 0);
  }

  updateSceneAtTime(elapsed, null);
  controls.update();
  composer.render();
}

animate();
