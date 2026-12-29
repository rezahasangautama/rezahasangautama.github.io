import * as THREE from 'three';

export interface AirsusRig {
  root: THREE.Group;
  sections: {
    topMount: THREE.Group;
    upperCap: THREE.Group;
    bellowsGroup: THREE.Group;
    bellowsMesh: THREE.Mesh;
    girdleRing: THREE.Mesh;
    lowerBagCap: THREE.Group;
    pistonRod: THREE.Mesh;
    damperBody: THREE.Group;
    collars: THREE.Group;
    lowerBracket: THREE.Group;
  };
  applyKinematics: (rideHeight: number, explode: number) => void;
  dispose: () => void;
}

function createThreadedTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#24272C';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  const step = 8;
  for (let y = 0; y < size; y += step) {
    cCtx.fillStyle = '#181A1E';
    cCtx.fillRect(0, y, size, 3);
    cCtx.fillStyle = '#363A42';
    cCtx.fillRect(0, y + 3, size, 2);

    bCtx.fillStyle = '#202020';
    bCtx.fillRect(0, y, size, 3);
    bCtx.fillStyle = '#E0E0E0';
    bCtx.fillRect(0, y + 4, size, 2);
  }

  // Subtle vertical brushed streaks
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * size;
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    cCtx.fillRect(x, 0, 1, size);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.colorSpace = THREE.NoColorSpace;

  return { map, bump };
}

function createBellowsRubberTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1E2024';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const alpha = Math.random() * 0.06;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillRect(x, y, 2, 1);
  }

  // Subtle molding ribs
  for (let y = 0; y < size; y += 32) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, y, size, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildAirsusModel(maxAnisotropy: number): AirsusRig {
  const root = new THREE.Group();
  root.name = 'AirsusProceduralAssembly';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const { map: threadMap, bump: threadBump } = createThreadedTexture();
  threadMap.anisotropy = maxAnisotropy;
  threadBump.anisotropy = maxAnisotropy;
  textures.push(threadMap, threadBump);

  const rubberMap = createBellowsRubberTexture();
  rubberMap.anisotropy = maxAnisotropy;
  textures.push(rubberMap);

  // Materials with deliberate roughness/metalness contrast between adjacent parts
  const matAnodizedCobalt = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e4fd6,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    })
  );

  const matBilletSilver = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xcbd0d8,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.2,
    })
  );

  const matChromeRod = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f6f9,
      metalness: 1.0,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    })
  );

  const matRubberBellows = trackMat(
    new THREE.MeshStandardMaterial({
      map: rubberMap,
      color: 0x26292f,
      metalness: 0.04,
      roughness: 0.86,
    })
  );

  const matDamperThreaded = trackMat(
    new THREE.MeshStandardMaterial({
      map: threadMap,
      bumpMap: threadBump,
      bumpScale: 0.028,
      color: 0x3b4049,
      metalness: 0.82,
      roughness: 0.38,
    })
  );

  const matDarkForged = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d1f24,
      metalness: 0.65,
      roughness: 0.56,
    })
  );

  const matBrass = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd0a24a,
      metalness: 0.94,
      roughness: 0.2,
    })
  );

  const matBraidedSteel = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9aa2ad,
      metalness: 0.85,
      roughness: 0.42,
    })
  );

  // 1. Upper Camber Plate / Pillowball Top Mount
  const topMount = new THREE.Group();
  const plateShape = new THREE.Shape();
  plateShape.absarc(0, 0, 0.96, 0, Math.PI * 2, false);
  const centerHole = new THREE.Path();
  centerHole.absarc(0, 0, 0.24, 0, Math.PI * 2, true);
  plateShape.holes.push(centerHole);

  const plateGeo = trackGeo(
    new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      curveSegments: 48,
    })
  );
  plateGeo.rotateX(Math.PI / 2);
  const plateMesh = new THREE.Mesh(plateGeo, matAnodizedCobalt);
  plateMesh.castShadow = true;
  plateMesh.receiveShadow = true;
  topMount.add(plateMesh);

  // 4× Instanced stud bolts on top mount
  const studGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 6));
  const studs = new THREE.InstancedMesh(studGeo, matChromeRod, 4);
  studs.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    dummy.position.set(Math.cos(angle) * 0.68, 0.09, Math.sin(angle) * 0.68);
    dummy.rotation.set(0, angle, 0);
    dummy.updateMatrix();
    studs.setMatrixAt(i, dummy.matrix);
  }
  studs.instanceMatrix.needsUpdate = true;
  studs.computeBoundingSphere();
  topMount.add(studs);

  // Center top lock nut & pillowball insert
  const nutGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 6));
  const topNut = new THREE.Mesh(nutGeo, matChromeRod);
  topNut.position.y = 0.1;
  topNut.castShadow = true;
  topMount.add(topNut);

  const bearingCollarGeo = trackGeo(new THREE.CylinderGeometry(0.35, 0.38, 0.1, 32));
  const bearingCollar = new THREE.Mesh(bearingCollarGeo, matBilletSilver);
  bearingCollar.position.y = 0.03;
  bearingCollar.castShadow = true;
  topMount.add(bearingCollar);

  // 2. Upper Air Bag Cap / Crimp Ring
  const upperCap = new THREE.Group();
  const upperCapProfile = [
    new THREE.Vector2(0.18, -0.14),
    new THREE.Vector2(0.76, -0.14),
    new THREE.Vector2(0.84, -0.05),
    new THREE.Vector2(0.82, 0.06),
    new THREE.Vector2(0.62, 0.14),
    new THREE.Vector2(0.18, 0.14),
  ];
  const upperCapGeo = trackGeo(new THREE.LatheGeometry(upperCapProfile, 48));
  const upperCapMesh = new THREE.Mesh(upperCapGeo, matBilletSilver);
  upperCapMesh.castShadow = true;
  upperCapMesh.receiveShadow = true;
  upperCap.add(upperCapMesh);

  // Crimp accent groove ring
  const crimpRingGeo = trackGeo(new THREE.TorusGeometry(0.83, 0.028, 12, 48));
  const upperCrimp = new THREE.Mesh(crimpRingGeo, matDarkForged);
  upperCrimp.rotation.x = Math.PI / 2;
  upperCrimp.position.y = -0.09;
  upperCap.add(upperCrimp);

  // 3. Double-Convoluted Air Bellows (Rubber Spring)
  const bellowsGroup = new THREE.Group();
  const bellowsPts: THREE.Vector2[] = [];
  const segs = 40;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 bottom -> 1 top
    const y = (t - 0.5) * 1.48;
    const lobe = Math.abs(Math.sin(t * Math.PI * 2));
    const r = 0.68 + lobe * 0.28;
    bellowsPts.push(new THREE.Vector2(r, y));
  }
  const bellowsGeo = trackGeo(new THREE.LatheGeometry(bellowsPts, 56));
  const bellowsMesh = new THREE.Mesh(bellowsGeo, matRubberBellows);
  bellowsMesh.castShadow = true;
  bellowsMesh.receiveShadow = true;
  bellowsGroup.add(bellowsMesh);

  // Center steel girdle ring
  const girdleGeo = trackGeo(new THREE.TorusGeometry(0.71, 0.042, 16, 48));
  const girdleRing = new THREE.Mesh(girdleGeo, matBilletSilver);
  girdleRing.rotation.x = Math.PI / 2;
  girdleRing.castShadow = true;
  bellowsGroup.add(girdleRing);

  // 4. Lower Air Bag Cap + Brass Air Valve + Braided Hose
  const lowerBagCap = new THREE.Group();
  const lowerCapProfile = [
    new THREE.Vector2(0.26, -0.14),
    new THREE.Vector2(0.7, -0.14),
    new THREE.Vector2(0.84, -0.02),
    new THREE.Vector2(0.82, 0.09),
    new THREE.Vector2(0.66, 0.14),
    new THREE.Vector2(0.26, 0.14),
  ];
  const lowerCapGeo = trackGeo(new THREE.LatheGeometry(lowerCapProfile, 48));
  const lowerCapMesh = new THREE.Mesh(lowerCapGeo, matAnodizedCobalt);
  lowerCapMesh.castShadow = true;
  lowerCapMesh.receiveShadow = true;
  lowerBagCap.add(lowerCapMesh);

  // Brass fitting elbow
  const fittingGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 6));
  const fitting = new THREE.Mesh(fittingGeo, matBrass);
  fitting.rotation.z = Math.PI / 2;
  fitting.position.set(0.86, -0.02, 0.0);
  fitting.castShadow = true;
  lowerBagCap.add(fitting);

  const fittingNutGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 6));
  const fittingNut = new THREE.Mesh(fittingNutGeo, matBrass);
  fittingNut.rotation.z = Math.PI / 2;
  fittingNut.position.set(0.95, -0.02, 0.0);
  lowerBagCap.add(fittingNut);

  // Curved braided air hose
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.98, -0.02, 0),
    new THREE.Vector3(1.22, -0.08, 0.08),
    new THREE.Vector3(1.3, -0.58, 0.2),
    new THREE.Vector3(1.16, -1.18, 0.14),
    new THREE.Vector3(0.92, -1.52, 0.04),
  ]);
  const hoseGeo = trackGeo(new THREE.TubeGeometry(hoseCurve, 32, 0.032, 12, false));
  const hoseMesh = new THREE.Mesh(hoseGeo, matBraidedSteel);
  hoseMesh.castShadow = true;
  lowerBagCap.add(hoseMesh);

  // 5. Chrome Hardened Piston Rod
  const pistonGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 1.9, 32));
  const pistonRod = new THREE.Mesh(pistonGeo, matChromeRod);
  pistonRod.castShadow = true;
  pistonRod.receiveShadow = true;

  // 6. Threaded Shock Damper Body
  const damperBody = new THREE.Group();
  const bodyGeo = trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 1.95, 48));
  const bodyMesh = new THREE.Mesh(bodyGeo, matDamperThreaded);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  damperBody.add(bodyMesh);

  const sealCapGeo = trackGeo(new THREE.CylinderGeometry(0.39, 0.39, 0.12, 32));
  const sealCap = new THREE.Mesh(sealCapGeo, matDarkForged);
  sealCap.position.y = 0.98;
  sealCap.castShadow = true;
  damperBody.add(sealCap);

  // External piggyback damper reservoir for signature motorsport silhouette
  const resGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.21, 0.95, 32));
  const reservoir = new THREE.Mesh(resGeo, matBilletSilver);
  reservoir.position.set(-0.58, 0.32, 0.12);
  reservoir.castShadow = true;
  reservoir.receiveShadow = true;
  damperBody.add(reservoir);

  const resTopGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 24));
  const resTop = new THREE.Mesh(resTopGeo, matAnodizedCobalt);
  resTop.position.set(-0.58, 0.81, 0.12);
  damperBody.add(resTop);

  const resBottom = new THREE.Mesh(resTopGeo, matDarkForged);
  resBottom.position.set(-0.58, -0.17, 0.12);
  damperBody.add(resBottom);

  const bridgeGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.24, 0.22));
  const bridge = new THREE.Mesh(bridgeGeo, matDarkForged);
  bridge.position.set(-0.34, 0.56, 0.06);
  bridge.castShadow = true;
  damperBody.add(bridge);

  // 7. Dual Anodized Locking Collars
  const collars = new THREE.Group();
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.11, 24));
  const collarUpper = new THREE.Mesh(collarGeo, matAnodizedCobalt);
  collarUpper.position.y = 0.08;
  collarUpper.castShadow = true;
  collars.add(collarUpper);

  const collarLower = new THREE.Mesh(collarGeo, matBilletSilver);
  collarLower.position.y = -0.06;
  collarLower.castShadow = true;
  collars.add(collarLower);

  // 8. Lower Strut Mounting Bracket & Clevis Ears
  const lowerBracket = new THREE.Group();
  const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.92, 32));
  const sleeve = new THREE.Mesh(sleeveGeo, matDarkForged);
  sleeve.castShadow = true;
  sleeve.receiveShadow = true;
  lowerBracket.add(sleeve);

  const earShape = new THREE.Shape();
  earShape.moveTo(-0.38, 0.05);
  earShape.lineTo(0.38, 0.05);
  earShape.lineTo(0.32, -0.68);
  earShape.absarc(0, -0.68, 0.32, 0, Math.PI, true);
  earShape.lineTo(-0.38, 0.05);

  const earHole = new THREE.Path();
  earHole.absarc(0, -0.68, 0.14, 0, Math.PI * 2, true);
  earShape.holes.push(earHole);

  const earGeo = trackGeo(
    new THREE.ExtrudeGeometry(earShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
    })
  );
  const earFront = new THREE.Mesh(earGeo, matDarkForged);
  earFront.position.set(0, -0.34, 0.22);
  earFront.castShadow = true;
  lowerBracket.add(earFront);

  const earBack = new THREE.Mesh(earGeo, matDarkForged);
  earBack.position.set(0, -0.34, -0.34);
  earBack.castShadow = true;
  lowerBracket.add(earBack);

  const bushingPinGeo = trackGeo(new THREE.CylinderGeometry(0.135, 0.135, 0.78, 24));
  const bushingPin = new THREE.Mesh(bushingPinGeo, matChromeRod);
  bushingPin.rotation.x = Math.PI / 2;
  bushingPin.position.set(0, -1.02, 0);
  bushingPin.castShadow = true;
  lowerBracket.add(bushingPin);

  root.add(
    lowerBracket,
    damperBody,
    collars,
    pistonRod,
    lowerBagCap,
    bellowsGroup,
    upperCap,
    topMount
  );

  // Subtle motorsport hero tilt
  root.rotation.set(0.06, -0.38, -0.05);

  const applyKinematics = (rideHeight: number, explode: number) => {
    // rideHeight: 0 (slammed/low) -> 1 (lifted/high)
    // explode: 0 (assembled) -> 1 (exploded view)
    const bagScaleY = 0.62 + rideHeight * 0.56;
    const bagBulgeXZ = 1.12 - rideHeight * 0.18;
    const exp = explode;

    lowerBracket.position.y = -2.15 - exp * 0.75;
    damperBody.position.y = -0.95 - exp * 0.25;
    collars.position.y = -0.25 - exp * 0.05;

    const bagBaseY = 0.1 + rideHeight * 0.12 + exp * 0.12;
    lowerBagCap.position.y = bagBaseY;

    pistonRod.position.y = 0.35 + rideHeight * 0.22 + exp * 0.28;

    bellowsGroup.position.y = bagBaseY + 0.14 + (0.74 * bagScaleY) + exp * 0.58;
    bellowsMesh.scale.set(bagBulgeXZ, bagScaleY, bagBulgeXZ);
    girdleRing.scale.set(bagBulgeXZ * 0.99, bagBulgeXZ * 0.99, 1);

    const upperY = bagBaseY + 0.26 + 1.48 * bagScaleY + exp * 1.12;
    upperCap.position.y = upperY;
    topMount.position.y = upperY + 0.22 + exp * 0.55;
  };

  applyKinematics(0.58, 0);

  return {
    root,
    sections: {
      topMount,
      upperCap,
      bellowsGroup,
      bellowsMesh,
      girdleRing,
      lowerBagCap,
      pistonRod,
      damperBody,
      collars,
      lowerBracket,
    },
    applyKinematics,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
