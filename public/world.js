// SunnyCare Hospital 3D — V26 Step 3D1 Restored Rich-Color Full-Scale 4-Floor World
// 1F (44x60m + 4-home Meadowview Ln): Warm cream/wood Lobby + Teal rug, Reception, Giant Quiz TV, Shop Mia,
//    Sleek Light-Glass 4F Elevator, Boss Sunny Booth, 2 Spacious Clinics + 1F Lab, Large X-Ray/CT,
//    Surgery OR <-> 10-Bed ER Ward, Warm Bistro Canteen, Separate 10-Machine Gym.
// 2F (36x30m, PRIORITY #1): Rose Maternity Delivery (4 full beds + monitors) <-> Wide Glass Archway to
//    Warm NICU (8 wooden cribs + 4 glowing incubators, short Nurse Hannah path) + Lush Mint/Cedar Grand Spa (sauna, 3 tubs, 6 massage beds, lockers).
// 3F (36x30m): Colorful Kids Zone (slide, trampoline, carousel, ball pit) + Deep Navy Group Karaoke (stage, sofas, disco) + Burgundy IMAX & Popcorn.
// 4F (36x30m): Warm Oak/Crimson Grand Chapel (stained glass, altar, cross, 6 pews, PROMINENT 2-tier 3D Candle Stand w/ 6 baseline + 18 live burning candles)
//    <-> Direct Glass Doorway to Lush Green Rooftop Pet Rescue (wooden houses, 9 sick-state pets + crouch heal/hearts).

import * as THREE from 'three'
import { GYM_MACHINES_10, ROOFTOP_PETS_8 } from '/i18n.js?v=264'
import {
  getAllNameplates, makeTextSprite, updateSpriteText, showAvatarShout,
  SHARED_MATS, createAvatar, animateAvatarLocomotion, createPetMesh,
  makeTileTex, makeSignTex, makeTvTex,
  ELEVATOR_POS, CANTEEN_TABLES_6, WARD_BED_POSITIONS,
  CINEMA_POPCORN_POS, CHAPEL_PEW_SEATS, MEADOWVIEW_HOUSES,
} from '/world_core.js?v=264'

export * from '/world_core.js?v=264'

export function buildHospitalWorld(rootScene) {
  const floor1Group = new THREE.Group(), floor2Group = new THREE.Group(), floor3Group = new THREE.Group(), floor4Group = new THREE.Group()
  floor2Group.visible = false; floor3Group.visible = false; floor4Group.visible = false
  rootScene.add(floor1Group, floor2Group, floor3Group, floor4Group)
  const clickablesByFloor = { 1: [], 2: [], 3: [], 4: [] }, walkableByFloor = { 1: [], 2: [], 3: [], 4: [] }
  let activeFloorNum = 1, activeLangForWorld = 'en'

  // Warm, vibrant, cozy lighting (eliminates flat grey-white washed look!)
  rootScene.add(new THREE.HemisphereLight('#fff6e5', '#bda98e', 1.16))
  const sun = new THREE.DirectionalLight('#ffebd0', 1.06); sun.position.set(16, 28, 14); rootScene.add(sun)
  const addPt = (grp, col, int, dist, x, y, z) => { const l = new THREE.PointLight(col, int, dist); l.position.set(x, y, z); grp.add(l) }
  addPt(floor1Group, '#fff1d6', 0.85, 32, 0, 6.2, 2); addPt(floor1Group, '#ffbe6b', 0.95, 24, 0, 5.2, 25); addPt(floor1Group, '#99f6e4', 0.55, 26, 0, 5.8, -16)
  addPt(floor2Group, '#fbcfe8', 0.85, 28, -9, 5.6, -7); addPt(floor2Group, '#fde68a', 0.75, 26, 9, 5.6, -7); addPt(floor2Group, '#5eead4', 0.85, 30, 0, 5.2, 9)
  addPt(floor3Group, '#fef08a', 0.75, 26, -12, 5.6, -2); addPt(floor3Group, '#e879f9', 1.25, 24, 0, 5.0, -4); addPt(floor3Group, '#fca5a5', 0.65, 24, 12, 5.2, -2)
  addPt(floor4Group, '#ffd166', 1.35, 28, -9, 5.4, -7); addPt(floor4Group, '#fff3c4', 0.95, 30, 10, 7.5, -2)

  // Saturated, warm hospital-cozy materials
  const wallCream = new THREE.MeshStandardMaterial({ color: '#f7efe2', roughness: 0.82 })
  const wallRose = new THREE.MeshStandardMaterial({ color: '#fce7f3', roughness: 0.76 })
  const wallMint = new THREE.MeshStandardMaterial({ color: '#a7f3d0', roughness: 0.68 })
  const wallTeal = new THREE.MeshStandardMaterial({ color: '#14b8a6', roughness: 0.5 })
  const glassClear = new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false })
  const inoxBright = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.65, roughness: 0.22 })
  const oakWood = new THREE.MeshStandardMaterial({ color: '#c88d55', roughness: 0.68 })
  const cedarWood = new THREE.MeshStandardMaterial({ color: '#9a5223', roughness: 0.72 })
  const walnutWood = new THREE.MeshStandardMaterial({ color: '#6b3a1e', roughness: 0.75 })
  const coralMat = new THREE.MeshStandardMaterial({ color: '#e85d56', roughness: 0.5 })
  const amberMat = new THREE.MeshStandardMaterial({ color: '#f4a261', roughness: 0.55 })
  const darkNavy = new THREE.MeshStandardMaterial({ color: '#1e1b4b', roughness: 0.62 })
  const mintMat = new THREE.MeshStandardMaterial({ color: '#2a9d8f', roughness: 0.48 })
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 })

  const swapMap = (m, t) => { const o = m.material.map; m.material.map = t; m.material.needsUpdate = true; if (o) o.dispose() }
  const addBox = (p, w, h, d, mat, x, y, z, ud = null, fl = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z)
    if (ud) { m.userData = ud; if (fl) clickablesByFloor[fl].push(m) }
    p.add(m); return m
  }
  const addSign = (p, w, h, title, sub, bg, fg, x, y, z, ry = 0, ud = null, fl = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: makeSignTex(title, sub, bg, fg), side: THREE.DoubleSide }))
    m.position.set(x, y, z); m.rotation.y = ry
    if (ud) { m.userData = ud; if (fl) clickablesByFloor[fl].push(m) }
    p.add(m); return m
  }
  const addPlant = (p, x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0, z)
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.55, 8), new THREE.MeshStandardMaterial({ color: '#c26d48', roughness: 0.78 })); pot.position.y = 0.27
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.72 })); lf.position.y = 0.98
    g.add(pot, lf); p.add(g)
  }
  const addBench = (p, x, z, ry = 0, w = 3.4) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry
    addBox(g, w, 0.42, 0.85, mintMat, 0, 0.24, 0); addBox(g, w, 0.56, 0.14, oakWood, 0, 0.62, 0.36); p.add(g)
  }
  // Sleek, SMALL, BRIGHT REAL-GLASS ELEVATOR (zero bulky grey/black box blocking lobby/camera!)
  const addGlassElevator = (p, fn, ex, ez) => {
    const eg = new THREE.Group(); eg.position.set(ex, 0, ez)
    ;[[-0.58, -0.78], [0.58, -0.78], [-0.58, 0.78], [0.58, 0.78]].forEach(([px, pz]) => addBox(eg, 0.08, 2.95, 0.08, inoxBright, px, 1.48, pz))
    addBox(eg, 1.24, 0.1, 1.64, inoxBright, 0, 2.98, 0)
    addBox(eg, 1.24, 0.06, 1.64, wallMint, 0, 0.04, 0)
    const gl = addBox(eg, 1.1, 2.84, 1.5, glassClear, 0, 1.46, 0, { interact: 'elevator' }, fn)
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.95, 1.75), SHARED_MATS.hit); hit.position.y = 1.48; hit.userData = { interact: 'elevator' }; clickablesByFloor[fn].push(hit); eg.add(hit)
    addSign(eg, 1.55, 0.42, `🛗 ${fn}F`, '1F·2F·3F·4F', '#0f766e', '#ffffff', 0.66, 2.72, 0, Math.PI / 2, { interact: 'elevator' }, fn)
    const rg = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.86, 18), new THREE.MeshBasicMaterial({ color: '#2dd4bf', side: THREE.DoubleSide }))
    rg.rotation.x = -Math.PI / 2; rg.position.set(1.12, 0.04, 0); eg.add(rg)
    p.add(eg); return gl
  }

  // ==================== 1F (44x60m: x=-22..22, z=-30..30) + COMPACT MEADOWVIEW LN (4 HOMES) ====================
  const f1Floor = new THREE.Mesh(new THREE.BoxGeometry(44, 0.3, 60), new THREE.MeshStandardMaterial({ map: makeTileTex('#efe4d2', '#dfd0b8', '#e9dcc6', 18, 24), roughness: 0.8 }))
  f1Floor.position.set(0, -0.15, 0); f1Floor.name = 'walkable-1f'; floor1Group.add(f1Floor); walkableByFloor[1].push(f1Floor)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.03, 6.8), new THREE.MeshStandardMaterial({ color: '#5eead4', roughness: 0.92 })); rug.position.set(0, 0.02, 2.2); rug.name = 'walkable-1f'; floor1Group.add(rug); walkableByFloor[1].push(rug)
  addBox(floor1Group, 42, 0.03, 19, new THREE.MeshStandardMaterial({ color: '#d7f3ec', roughness: 0.82 }), 0, 0.015, -18.5)
  addBox(floor1Group, 22, 0.03, 12, new THREE.MeshStandardMaterial({ color: '#e2f5ef', roughness: 0.82 }), 0, 0.015, 15.0)
  addBox(floor1Group, 10.5, 0.03, 12, new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.78 }), -16.5, 0.015, 15.0)
  addBox(floor1Group, 22, 0.03, 9, new THREE.MeshStandardMaterial({ color: '#f7e5cf', roughness: 0.85 }), 0, 0.015, 25.5)
  addBox(floor1Group, 10, 0.03, 20, new THREE.MeshStandardMaterial({ color: '#2b3d38', roughness: 0.92 }), 16.8, 0.02, 19.5)

  addBox(floor1Group, 44.4, 4.2, 0.35, wallCream, 0, 2.1, -30); addBox(floor1Group, 44.4, 4.2, 0.35, wallCream, 0, 2.1, 30)
  addBox(floor1Group, 0.35, 4.2, 60.4, wallCream, -22, 2.1, 0)
  addBox(floor1Group, 0.35, 4.2, 28.5, wallCream, 22, 2.1, -15.75); addBox(floor1Group, 0.35, 4.2, 24.5, wallCream, 22, 2.1, 17.75)
  addBox(floor1Group, 0.45, 0.95, 7.6, mintMat, 22, 3.72, 2.0)

  // Low cozy partition walls (define each room clearly without obstructing camera!)
  addBox(floor1Group, 13, 1.9, 0.2, wallCream, -15.5, 0.95, -7.2); addBox(floor1Group, 13, 1.9, 0.2, wallCream, 15.5, 0.95, -7.2)
  addBox(floor1Group, 12, 1.7, 0.2, wallCream, -16, 0.85, 8.8); addBox(floor1Group, 12, 1.7, 0.2, wallCream, 16, 0.85, 8.8)
  addBox(floor1Group, 0.2, 2.1, 12, glassClear, 11.4, 1.05, 15.0); addBox(floor1Group, 0.2, 2.1, 8.5, glassClear, 11.4, 1.05, 25.5)

  // 1F Center Lobby: Reception (-7.2, -2.2), Giant Quiz TV (0, -6.5), Shop Mia (7.8, -2.2), Sleek Glass Elevator (-11.2, 6.2)
  const deskGrp = new THREE.Group(); deskGrp.position.set(-7.2, 0, -2.2)
  addBox(deskGrp, 4.6, 0.95, 1.5, oakWood, 0, 0.48, 0, { interact: 'checkin' }, 1)
  addBox(deskGrp, 4.8, 0.12, 1.7, whiteMat, 0, 1.0, 0, { interact: 'checkin' }, 1)
  addBox(deskGrp, 0.62, 0.42, 0.06, darkNavy, 0.6, 1.25, -0.1)
  const dSign = addSign(deskGrp, 3.4, 0.65, 'Reception · Check-In', 'Take a Number', '#0f766e', '#ffffff', 0, 0.5, 0.78, 0, { interact: 'checkin' }, 1)
  const dRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.25, 20), new THREE.MeshBasicMaterial({ color: '#f4a261', side: THREE.DoubleSide }))
  dRing.rotation.x = -Math.PI / 2; dRing.position.set(0, 0.04, 1.65); deskGrp.add(dRing); floor1Group.add(deskGrp)
  const recepNpc = createAvatar('#2a9d8f', '💁‍♀️ Reception', 'nurse', { interact: 'checkin' }); recepNpc.group.position.set(-7.2, 0.12, -3.3); floor1Group.add(recepNpc.group)
  clickablesByFloor[1].push(recepNpc.hitBox, recepNpc.body, recepNpc.head, recepNpc.nameTag.sprite)

  const tvGroup = new THREE.Group(); tvGroup.position.set(0, 2.9, -6.5)
  addBox(tvGroup, 6.8, 2.5, 0.18, darkNavy, 0, 0, 0, { interact: 'medsnack_tv' }, 1)
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.15), new THREE.MeshBasicMaterial({ map: makeTvTex() })); tvScreen.position.z = 0.11; tvScreen.userData = { interact: 'medsnack_tv' }; clickablesByFloor[1].push(tvScreen); tvGroup.add(tvScreen); floor1Group.add(tvGroup)
  let lastTvKey = ''
  const updateQueueTv = (opts) => { const k = JSON.stringify(opts); if (k === lastTvKey) return; lastTvKey = k; swapMap(tvScreen, makeTvTex(opts)) }

  const mkGrp = new THREE.Group(); mkGrp.position.set(7.8, 0, -2.2)
  addBox(mkGrp, 4.2, 0.95, 1.5, amberMat, 0, 0.48, 0, { interact: 'market_shop' }, 1)
  addBox(mkGrp, 4.4, 0.12, 1.7, whiteMat, 0, 1.0, 0, { interact: 'market_shop' }, 1)
  addBox(mkGrp, 4.5, 0.22, 1.9, coralMat, 0, 2.65, 0, { interact: 'market_shop' }, 1)
  addSign(mkGrp, 3.4, 0.65, '🏪 Shop Mia', 'Trays · Candy · Gifts', '#b45309', '#fef08a', 0, 2.1, 0.85, 0, { interact: 'market_shop' }, 1)
  const mkKeeper = createAvatar('#f59e0b', '🛍️ Mia', 'npc', { interact: 'market_shop' }); mkKeeper.group.position.set(0, 0, -1.1); clickablesByFloor[1].push(mkKeeper.hitBox, mkKeeper.body, mkKeeper.head)
  mkGrp.add(mkKeeper.group); floor1Group.add(mkGrp)

  addBox(floor1Group, 1.8, 2.7, 1.1, mintMat, 12.2, 1.35, 4.0, { interact: 'vending' }, 1)
  addSign(floor1Group, 2.8, 1.7, '☀️ SunnyCare Rules', 'Be Kind · Tap to Read', '#1d4e4a', '#fef08a', 14.5, 2.2, 1.0, -Math.PI / 2, { interact: 'rules' }, 1)
  addGlassElevator(floor1Group, 1, ELEVATOR_POS.x, ELEVATOR_POS.z)
  addBench(floor1Group, -3.6, 2.8); addBench(floor1Group, 3.6, 2.8); addPlant(floor1Group, -11.5, -5.0); addPlant(floor1Group, 11.5, -5.0); addPlant(floor1Group, -11.5, 7.6); addPlant(floor1Group, 11.5, 7.6)

  // 1F WC (-21..-13.5, z=-5..+8)
  addBox(floor1Group, 0.22, 2.5, 8.5, wallMint, -13.4, 1.25, -0.5)
  addSign(floor1Group, 2.8, 0.62, '🚻 1F WC', 'Urine Lab + Clean', '#0284c7', '#ffffff', -13.2, 2.9, 3.0, Math.PI / 2, { interact: 'restroom' }, 1)
  const toiletStinkClouds = {}
  ;[1, 2].forEach((st) => {
    const tz = st === 1 ? 0.5 : 5.2
    addBox(floor1Group, 1.1, 0.85, 1.1, whiteMat, -20.2, 0.43, tz, { interact: 'wc_toilet', stall: st }, 1)
    const sk = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ color: '#84cc16', transparent: true, opacity: 0.6 })); sk.position.set(-20.2, 1.25, tz); sk.visible = false
    toiletStinkClouds[st] = { group: sk, dirty: false }; floor1Group.add(sk)
  })
  addBox(floor1Group, 0.85, 0.9, 2.4, inoxBright, -17.2, 0.45, -3.8, { interact: 'wc_sink' }, 1)

  // 1F Medical North (z=-29..-7.2): 2 Spacious Clinics + Integrated Lab Desks + Large X-Ray/CT + Compact Boss Sunny Booth
  addBox(floor1Group, 0.2, 2.8, 12.2, glassClear, -3.6, 1.4, -14.2); addBox(floor1Group, 0.2, 2.8, 12.2, glassClear, 3.6, 1.4, -14.2)
  addBox(floor1Group, 18.0, 2.4, 0.2, wallCream, -12.8, 1.2, -20.5); addBox(floor1Group, 18.0, 2.4, 0.2, wallCream, 12.8, 1.2, -20.5)
  const deptDoors = {}, deptDoctors = {}
  ;[
    { key: 'left',  cx: -12.5, deskX: -16.8, doorX: -3.6, depts: ['er', 'internal', 'surgery'], title: '🩺 Clinic A + Lab', doc: '🩺 Dr. Sunny', col: '#2a9d8f' },
    { key: 'right', cx:  12.5, deskX:  16.8, doorX:  3.6, depts: ['ent_derm', 'uro_psych'],     title: '🩺 Clinic B + Lab', doc: '🩺 Dr. Linh',  col: '#0284c7' },
  ].forEach((rm) => {
    const isL = rm.key === 'left', pivot = new THREE.Group(); pivot.position.set(rm.doorX, 0, -15.4)
    const dm = addBox(pivot, 0.16, 2.9, 2.4, mintMat, 0, 1.45, 1.2, { interact: 'door', deptId: rm.depts[0] }, 1); floor1Group.add(pivot)
    const sg = addSign(floor1Group, 3.1, 0.65, rm.title, 'Consult & 1F Lab', '#0f766e', '#ffffff', isL ? rm.doorX + 0.2 : rm.doorX - 0.2, 3.25, -14.2, isL ? Math.PI / 2 : -Math.PI / 2)
    const dx = rm.deskX + (isL ? 1.3 : -1.3)
    addBox(floor1Group, 1.4, 1.0, 3.2, oakWood, dx, 0.5, -14.2)
    const screenMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#10b981', emissiveIntensity: 0.4 })
    addBox(floor1Group, 0.1, 0.56, 0.88, screenMat, dx, 1.3, -14.2)
    addBox(floor1Group, 1.05, 0.5, 1.05, amberMat, rm.cx, 0.25, -14.2)
    const lx = isL ? -9.5 : 9.5
    addBox(floor1Group, 3.4, 0.96, 1.2, wallMint, lx, 0.48, -10.4, { interact: 'floor2_task', taskId: 'lab' }, 1)
    addSign(floor1Group, 2.5, 0.52, '🧪 1F Lab Desk', 'Urine & Blood (+18 XP)', '#0284c7', '#ffffff', lx, 1.65, -10.4, 0, { interact: 'floor2_task', taskId: 'lab' }, 1)
    const docAv = createAvatar(rm.col, rm.doc, 'doctor'); docAv.group.position.set(rm.deskX, 0, -14.2); docAv.group.rotation.y = isL ? Math.PI / 2 : -Math.PI / 2; floor1Group.add(docAv.group)
    rm.depts.forEach((did) => {
      deptDoors[did] = { side: rm.key, pivot, doorMesh: dm, signMesh: sg }
      deptDoctors[did] = { side: rm.key, avatar: docAv, screenMat, deskPos: { x: rm.deskX, z: -14.2 }, chairPos: { x: rm.cx, z: -14.2 }, homeRotY: isL ? Math.PI / 2 : -Math.PI / 2 }
    })
  })

  // Large 1F X-Ray & CT Room (-21..-2, z=-29..-20.5)
  const ctG = new THREE.Group(); ctG.position.set(-11.5, 0, -25.2)
  const ctRing = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.52, 10, 22), whiteMat); ctRing.position.set(0, 2.05, -1.3); ctRing.userData = { interact: 'floor2_task', taskId: 'xray' }; clickablesByFloor[1].push(ctRing)
  const ctGlow = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.1, 8, 18), new THREE.MeshBasicMaterial({ color: '#38bdf8' })); ctGlow.position.set(0, 2.05, -0.85)
  addBox(ctG, 1.3, 0.85, 3.4, inoxBright, 0, 0.52, 0.9, { interact: 'floor2_task', taskId: 'xray' }, 1)
  addSign(ctG, 3.8, 0.72, '📸 1F X-Ray & CT', 'Chest Film +15 XP', '#0369a1', '#ffffff', 0, 3.6, 4.4, 0, { interact: 'floor2_task', taskId: 'xray' }, 1)
  ctG.add(ctRing, ctGlow); floor1Group.add(ctG)
  const drRay = createAvatar('#0284c7', '📸 Dr. Ray', 'doctor'); drRay.group.position.set(-7.5, 0, -24.5); drRay.hitBox.userData = { interact: 'floor2_task', taskId: 'xray' }; clickablesByFloor[1].push(drRay.hitBox); floor1Group.add(drRay.group)

  // Compact Boss Sunny Booth beside hallway (x=+6..+18, z=-29..-20.5)
  addBox(floor1Group, 3.8, 1.02, 1.4, walnutWood, 11.0, 0.51, -25.0)
  addBox(floor1Group, 1.1, 0.55, 1.1, mintMat, 11.0, 0.28, -26.4)
  addSign(floor1Group, 3.2, 0.68, '👑 Boss Sunny', 'Director Office', '#134e4a', '#fde047', 11.0, 2.6, -29.5)

  // Treatment Cluster: Surgery OR (-21..-11.5, z=9..21) <-> 10-Bed ER Ward (-11..+11, z=9..21)
  addBox(floor1Group, 1.45, 0.9, 2.8, inoxBright, -16.8, 0.45, 15.0, { interact: 'surgery_room' }, 1)
  const orLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.18, 12), new THREE.MeshBasicMaterial({ color: '#38bdf8' })); orLamp.position.set(-16.8, 2.85, 15.0); floor1Group.add(orLamp)
  addBox(floor1Group, 0.7, 1.5, 0.6, darkNavy, -15.0, 0.75, 14.0)
  addSign(floor1Group, 3.6, 0.72, '🔪 Surgery OR', 'Direct to ER Ward →', '#0f766e', '#ffffff', -11.4, 3.2, 15.0, Math.PI / 2, { interact: 'surgery_room' }, 1)
  const surgDoc1 = createAvatar('#0284c7', '🔪 Dr. Marcus', 'doctor'); surgDoc1.group.position.set(-18.5, 0, 15.0); surgDoc1.group.rotation.y = Math.PI / 2
  const surgNurse = createAvatar('#ec4899', '👩‍⚕️ Nurse Zoe', 'nurse'); surgNurse.group.position.set(-15.0, 0, 15.6); surgNurse.group.rotation.y = -Math.PI / 2
  floor1Group.add(surgDoc1.group, surgNurse.group)

  addBox(floor1Group, 1.6, 2.5, 1.1, amberMat, 10.4, 1.25, 15.0, { interact: 'ward_vending' }, 1)
  addSign(floor1Group, 2.4, 0.55, '🥤 Free Drinks', 'ER Mission', '#ea580c', '#ffffff', 10.4, 2.9, 15.0, -Math.PI / 2, { interact: 'ward_vending' }, 1)
  const wardBedMeshes = new Map(), bedGeo = new THREE.BoxGeometry(1.75, 0.55, 2.55), blkGeo = new THREE.BoxGeometry(1.78, 0.16, 1.55), hdGeo = new THREE.SphereGeometry(0.26, 10, 10)
  const ecgMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#22c55e', emissiveIntensity: 0.6 })
  WARD_BED_POSITIONS.forEach((bp) => {
    const bg = new THREE.Group(); bg.position.set(bp.x, 0, bp.z); if (bp.bed > 5) bg.rotation.y = Math.PI
    const fr = new THREE.Mesh(bedGeo, whiteMat); fr.position.y = 0.35
    const bl = new THREE.Mesh(blkGeo, mintMat); bl.position.set(0, 0.66, 0.38)
    const ecg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.16), ecgMat); ecg.position.set(1.05, 0.95, -0.8)
    const occHead = new THREE.Mesh(hdGeo, SHARED_MATS.skin); occHead.position.set(0, 0.94, -0.74)
    const occGroup = new THREE.Group(); occGroup.add(occHead)
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.8), SHARED_MATS.hit); hit.position.y = 0.8; hit.userData = { interact: 'ward_bed', bed: bp.bed }; clickablesByFloor[1].push(hit)
    const bedTag = makeTextSprite(`🛏️ #${bp.bed}`, 'rgba(255,255,255,0.95)', '#0f172a', 0.30); bedTag.sprite.position.set(0, 2.0, 0)
    const reqTag = makeTextSprite('', 'rgba(15,118,110,0.94)', '#fef08a', 0.28); reqTag.sprite.position.set(0, 2.42, 0); reqTag.sprite.visible = false
    bg.add(fr, bl, ecg, occGroup, hit, bedTag.sprite, reqTag.sprite); floor1Group.add(bg)
    wardBedMeshes.set(bp.bed, { group: bg, occGroup, occHead, bedTag, reqTag, bp, hp: 50, dischargedUntil: 0 })
  })
  const erNurse1 = createAvatar('#ec4899', '👩‍⚕️ Nurse Bella', 'nurse'); erNurse1.group.position.set(-4.0, 0, 15.0)
  const erDoc = createAvatar('#0d9488', '🩺 Dr. Ethan', 'doctor'); erDoc.group.position.set(4.0, 0, 15.0)
  floor1Group.add(erNurse1.group, erDoc.group)

  // Living Cluster: Warm Bistro Canteen (-11..+11, z=21..30) + Separate Gym (+12..+21, z=9..29)
  addBox(floor1Group, 9.6, 1.08, 1.6, cedarWood, 0, 0.54, 28.0, { interact: 'canteen' }, 1)
  addBox(floor1Group, 9.8, 0.12, 1.8, wallCream, 0, 1.12, 28.0, { interact: 'canteen' }, 1)
  addSign(floor1Group, 5.4, 0.88, '🍽️ SunnyCare Bistro Canteen', 'Daily Menu & Meal Trays', '#c2410c', '#fef08a', 0, 3.0, 29.6, Math.PI, { interact: 'canteen' }, 1)
  const chefNpc = createAvatar('#ffffff', '👨‍🍳 Chef Sunny', 'chef', { interact: 'canteen' }); chefNpc.group.position.set(0, 0, 29.1); chefNpc.group.rotation.y = Math.PI; clickablesByFloor[1].push(chefNpc.hitBox); floor1Group.add(chefNpc.group)
  const canteenTableMeshes = new Map(), tblGeo = new THREE.CylinderGeometry(0.96, 0.96, 0.09, 12)
  CANTEEN_TABLES_6.forEach((tb) => {
    const dg = new THREE.Group(); dg.position.set(tb.x, 0, tb.z)
    const top = new THREE.Mesh(tblGeo, oakWood); top.position.y = 0.78; top.userData = { interact: 'canteen_table', tableId: tb.id, tableX: tb.x, tableZ: tb.z, seatX: tb.x - 1.15, seatZ: tb.z }; clickablesByFloor[1].push(top)
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 0.76, 8), darkNavy); leg.position.y = 0.38
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.05, 8), whiteMat); plate.position.set(0, 0.85, 0.28); plate.visible = false
    dg.add(top, leg, plate); floor1Group.add(dg); canteenTableMeshes.set(tb.id, { group: dg, plate })
  })

  addSign(floor1Group, 4.2, 0.75, '🏋️ SunnyCare Gym', '10 Machines · +5 XP', '#0f766e', '#fde047', 11.6, 3.2, 15.0, -Math.PI / 2)
  const gymLabels = []
  GYM_MACHINES_10.forEach((gm, idx) => {
    const gx = idx < 5 ? 14.5 : 19.2, gz = 11.5 + (idx % 5) * 4.0
    const g = new THREE.Group(); g.position.set(gx, 0, gz)
    addBox(g, 1.35, 0.65, 1.6, inoxBright, 0, 0.33, 0); addBox(g, 0.9, 0.24, 1.1, idx % 2 === 0 ? coralMat : mintMat, 0, 0.76, 0)
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 1.9), SHARED_MATS.hit); hit.position.y = 0.9; hit.userData = { interact: 'gym', gymId: gm.id }; clickablesByFloor[1].push(hit)
    const lbl = makeTextSprite(`${gm.icon} ${gm.en}`, 'rgba(15,23,42,0.9)', '#fde047', 0.28); lbl.sprite.position.set(0, 1.9, 0)
    g.add(hit, lbl.sprite); floor1Group.add(g); gymLabels.push({ gm, x: gx, z: gz, lbl })
  })

  // Compact Meadowview Ln City View (x=22..44, 1 main road + 4 attractive brick/stone homes)
  const cityGrass = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 60), new THREE.MeshStandardMaterial({ color: '#6ec764', roughness: 0.94 })); cityGrass.position.set(34.0, -0.18, 0); cityGrass.name = 'walkable-1f'; walkableByFloor[1].push(cityGrass)
  const cityRoad = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.06, 56), new THREE.MeshStandardMaterial({ color: '#e6dfd1', roughness: 0.88 })); cityRoad.position.set(28.5, 0.01, 0); cityRoad.name = 'walkable-1f'; walkableByFloor[1].push(cityRoad)
  floor1Group.add(cityGrass, cityRoad)
  const roofMat = new THREE.MeshStandardMaterial({ color: '#5c534a', roughness: 0.88 })
  MEADOWVIEW_HOUSES.forEach((h) => {
    const hg = new THREE.Group(); hg.position.set(h.x, 0, h.z); hg.rotation.y = h.rotY
    addBox(hg, 7.6, 3.8, 8.2, new THREE.MeshStandardMaterial({ color: h.brick, roughness: 0.82 }), 0, 1.9, 0, { interact: 'house_lot', lotId: h.id, addr: h.addr, price: h.price, style: h.style }, 1)
    const rf = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.4, 4), roofMat); rf.position.y = 5.0; rf.rotation.y = Math.PI / 4; hg.add(rf)
    addBox(hg, 2.8, 2.5, 1.3, new THREE.MeshStandardMaterial({ color: h.stone, roughness: 0.8 }), 0, 1.25, 4.5); floor1Group.add(hg)
  })

  // ==================== 2F (36x30m · PRIORITY #1): MATERNITY <-> NICU + GRAND SPA ====================
  const f2Floor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.3, 30), new THREE.MeshStandardMaterial({ map: makeTileTex('#ffe4ec', '#fbcfe8', '#fff1f5', 14, 12), roughness: 0.78 }))
  f2Floor.position.set(0, -0.15, 0); f2Floor.name = 'walkable-2f'; floor2Group.add(f2Floor); walkableByFloor[2].push(f2Floor)
  addBox(floor2Group, 16.5, 0.03, 15.5, new THREE.MeshStandardMaterial({ color: '#fecdd3', roughness: 0.85 }), -9.2, 0.02, -7.0)
  addBox(floor2Group, 16.5, 0.03, 15.5, new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.85 }),  9.2, 0.02, -7.0)
  addBox(floor2Group, 35.0, 0.03, 13.0, new THREE.MeshStandardMaterial({ color: '#99f6e4', roughness: 0.72 }),  0.0, 0.02,  8.0)
  addBox(floor2Group, 36.4, 3.6, 0.3, wallRose, 0, 1.8, -15); addBox(floor2Group, 36.4, 3.6, 0.3, wallMint, 0, 1.8, 15)
  addBox(floor2Group, 0.3, 3.6, 30.4, wallRose, -18, 1.8, 0); addBox(floor2Group, 0.3, 3.6, 30.4, wallMint, 18, 1.8, 0)
  addBox(floor2Group, 0.22, 2.4, 4.8, glassClear, 0, 1.2, -12.6); addBox(floor2Group, 0.22, 2.4, 4.8, glassClear, 0, 1.2, -1.4)
  addBox(floor2Group, 14.5, 1.8, 0.22, wallTeal, -10.8, 0.9, 1.2); addBox(floor2Group, 14.5, 1.8, 0.22, wallTeal, 10.8, 0.9, 1.2)
  addGlassElevator(floor2Group, 2, -16.6, 0.0)
  addSign(floor2Group, 5.2, 0.82, '🤰 2F Maternity Delivery', 'Direct Glass Arch to NICU →', '#db2777', '#ffffff', -9.0, 3.2, -14.6)
  addSign(floor2Group, 5.2, 0.82, '👶 2F Newborn NICU', '8 Dynamic Cribs · 4 Incubators', '#ec4899', '#ffffff', 9.0, 3.2, -14.6)
  addSign(floor2Group, 5.6, 0.82, '🛁 2F Grand Spa Sanctuary', 'Cedar Sauna · 3 Tubs · 6 Massage Beds', '#0f766e', '#fef08a', 0, 3.1, 14.6, Math.PI)

  const fMonMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#f472b6', emissiveIntensity: 0.65 })
  ;[[-13.5, -11.5], [-6.0, -11.5], [-13.5, -4.0], [-6.0, -4.0]].forEach(([bx, bz], i) => {
    const bg = new THREE.Group(); bg.position.set(bx, 0, bz)
    addBox(bg, 2.7, 0.45, 1.7, whiteMat, 0, 0.32, 0, { interact: 'maternity_room', bedIdx: i + 1 }, 2)
    addBox(bg, 2.5, 0.22, 1.55, new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.68 }), 0, 0.64, 0, { interact: 'maternity_room', bedIdx: i + 1 }, 2)
    addBox(bg, 0.55, 0.18, 1.15, whiteMat, -0.9, 0.82, 0)
    addBox(bg, 0.55, 0.7, 0.45, fMonMat, -1.1, 1.15, -1.1)
    addBox(bg, 0.85, 0.72, 0.58, new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#bae6fd' : '#fbcfe8', transparent: true, opacity: 0.82 }), 0.2, 0.52, 1.25)
    floor2Group.add(bg)
  })
  const matDoc = createAvatar('#0284c7', '🩺 Dr. Sophia', 'doctor', { interact: 'maternity_room' }); matDoc.group.position.set(-9.6, 0, -7.6)
  const matNurse = createAvatar('#ec4899', '👶 Nurse Hannah', 'nurse', { interact: 'baby_parade_cheer' }); matNurse.group.position.set(-4.2, 0, -7.2)
  const babyGroup = new THREE.Group(), babyWrapMat = new THREE.MeshStandardMaterial({ color: '#f9a8d4' })
  const babyWrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.28, 4, 6), babyWrapMat); babyWrap.rotation.z = Math.PI / 2
  const babyHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), SHARED_MATS.skin); babyHead.position.set(0.2, 0.04, 0)
  babyGroup.add(babyWrap, babyHead); babyGroup.visible = false
  clickablesByFloor[2].push(matDoc.hitBox, matNurse.hitBox); floor2Group.add(matDoc.group, matNurse.group, babyGroup)

  const nurserySlots = [], domeMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.42 }), warmLamp = new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 0.75 })
  for (let i = 0; i < 8; i++) {
    const col = i % 4, row = Math.floor(i / 4), cx = 4.2 + col * 3.8, cz = row === 0 ? -12.2 : -2.6
    const cg = new THREE.Group(); cg.position.set(cx, 0, cz)
    addBox(cg, 1.55, 0.78, 1.85, oakWood, 0, 0.46, 0, { interact: 'nursery_room' }, 2)
    addBox(cg, 1.38, 0.16, 1.68, whiteMat, 0, 0.82, 0)
    const occ = i % 2 === 0, swMat = new THREE.MeshStandardMaterial({ color: i % 3 === 0 ? '#60a5fa' : '#f472b6' }), bGrp = new THREE.Group()
    const sw = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.3, 4, 6), swMat); sw.rotation.x = Math.PI / 2; sw.position.set(0, 0.98, 0.08)
    const bh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), SHARED_MATS.skin); bh.position.set(0, 1.0, -0.18)
    bGrp.add(sw, bh); bGrp.visible = occ; cg.add(bGrp); floor2Group.add(cg)
    nurserySlots.push({ x: cx, z: cz, standX: cx, standZ: cz + (row === 0 ? 1.8 : -1.8), occupied: occ, babyGrp: bGrp, swMat, dischargeAt: performance.now() + 28000 + i * 6500 })
  }
  for (let i = 0; i < 4; i++) {
    const ix = 4.2 + i * 3.8, iz = -7.4
    const ig = new THREE.Group(); ig.position.set(ix, 0, iz)
    addBox(ig, 1.65, 0.85, 1.3, inoxBright, 0, 0.43, 0, { interact: 'nursery_room' }, 2)
    addBox(ig, 1.5, 0.75, 1.15, domeMat, 0, 1.22, 0); addBox(ig, 0.95, 0.1, 0.42, warmLamp, 0, 1.65, 0)
    floor2Group.add(ig)
  }
  const nursNurse = createAvatar('#f472b6', '👶 Nurse Clara', 'nurse', { interact: 'nursery_room' }); nursNurse.group.position.set(9.5, 0, -5.2); clickablesByFloor[2].push(nursNurse.hitBox); floor2Group.add(nursNurse.group)

  addBox(floor2Group, 6.2, 3.0, 5.8, cedarWood, -14.0, 1.5, 10.6, { interact: 'bathhouse' }, 2)
  addSign(floor2Group, 3.2, 0.65, '🔥 Cedar Sauna', 'Warm Steam +10 XP', '#7c2d12', '#fef08a', -10.8, 2.5, 10.6, Math.PI / 2, { interact: 'bathhouse' }, 2)
  const spaSteams = []
  ;[[-7.2, 11.2], [-2.2, 11.2], [-4.7, 5.4]].forEach(([tx, tz], i) => {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.15, 0.95, 16), cedarWood); rim.position.set(tx, 0.48, tz)
    const wat = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.85, 16), new THREE.MeshStandardMaterial({ color: '#06b6d4', transparent: true, opacity: 0.86, emissive: '#0891b2', emissiveIntensity: 0.2 })); wat.position.set(tx, 0.5, tz)
    wat.userData = { interact: 'spa_tub', tub: i + 1, tubX: tx, tubZ: tz }; clickablesByFloor[2].push(wat)
    const pf = new THREE.Mesh(new THREE.SphereGeometry(0.38, 7, 7), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 })); pf.position.set(tx, 1.25, tz)
    spaSteams.push({ mesh: pf, phase: i * 2.1 }); floor2Group.add(rim, wat, pf)
  })
  const spaDocs = []
  for (let i = 0; i < 6; i++) {
    const mx = 3.2 + (i % 3) * 4.4, mz = i < 3 ? 5.6 : 11.2
    const mg = new THREE.Group(); mg.position.set(mx, 0, mz)
    addBox(mg, 2.35, 0.55, 1.25, cedarWood, 0, 0.28, 0, { interact: 'spa_massage_bed', bedId: i + 1, bedX: mx, bedZ: mz }, 2)
    addBox(mg, 2.25, 0.22, 1.18, wallCream, 0, 0.66, 0, { interact: 'spa_massage_bed', bedId: i + 1, bedX: mx, bedZ: mz }, 2)
    addBox(mg, 0.4, 0.16, 0.95, wallTeal, -0.82, 0.82, 0); floor2Group.add(mg)
  }
  const spaDoc1 = createAvatar('#0d9488', '💆 Dr. Zen', 'doctor', { interact: 'spa_massage_bed', bedX: 7.6, bedZ: 5.6 }); spaDoc1.group.position.set(7.6, 0, 8.4)
  addBox(floor2Group, 1.4, 2.3, 6.2, cedarWood, 16.8, 1.15, 8.4, { interact: 'spa_locker', lockerZ: 8.4 }, 2)
  addSign(floor2Group, 3.0, 0.58, '👕 Free Uniform', 'Towels & Lockers', '#0f766e', '#ffffff', 16.0, 2.6, 8.4, -Math.PI / 2, { interact: 'spa_locker', lockerZ: 8.4 }, 2)
  clickablesByFloor[2].push(spaDoc1.hitBox); floor2Group.add(spaDoc1.group); spaDocs.push({ av: spaDoc1, targetX: null, targetZ: null, massageUntil: 0 })
  addPlant(floor2Group, -16.5, 4.0); addPlant(floor2Group, 16.0, 3.0)

  // ==================== 3F (36x30m): KIDS ZONE + DEEP NAVY KARAOKE + IMAX CINEMA ====================
  const f3Floor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.3, 30), new THREE.MeshStandardMaterial({ map: makeTileTex('#fef9c3', '#fde047', '#fce7f3', 14, 12), roughness: 0.78 }))
  f3Floor.position.set(0, -0.15, 0); f3Floor.name = 'walkable-3f'; floor3Group.add(f3Floor); walkableByFloor[3].push(f3Floor)
  addBox(floor3Group, 12.2, 0.04, 28, darkNavy, 0, 0.02, 0)
  addBox(floor3Group, 12.0, 0.04, 28, new THREE.MeshStandardMaterial({ color: '#2b1018', roughness: 0.9 }), 12.0, 0.02, 0)
  addBox(floor3Group, 36.4, 3.6, 0.3, darkNavy, 0, 1.8, -15); addBox(floor3Group, 36.4, 3.6, 0.3, wallCream, 0, 1.8, 15)
  addBox(floor3Group, 0.3, 3.6, 30.4, wallRose, -18, 1.8, 0); addBox(floor3Group, 0.3, 3.6, 30.4, darkNavy, 18, 1.8, 0)
  addBox(floor3Group, 0.22, 2.0, 18, new THREE.MeshStandardMaterial({ color: '#f472b6' }), -6.2, 1.0, -4.5)
  addBox(floor3Group, 0.22, 2.6, 18, darkNavy, 6.2, 1.3, -4.5)
  addGlassElevator(floor3Group, 3, -16.6, 10.5)

  addBox(floor3Group, 2.8, 2.2, 3.6, coralMat, -14.2, 1.1, -10.5, { interact: 'kids_zone' }, 3)
  const slideChute = addBox(floor3Group, 1.6, 0.2, 3.4, new THREE.MeshStandardMaterial({ color: '#facc15' }), -14.2, 1.0, -7.8, { interact: 'kids_zone' }, 3); slideChute.rotation.x = 0.52
  const kidsTramp = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.52, 16), new THREE.MeshStandardMaterial({ color: '#22c55e' })); kidsTramp.position.set(-9.8, 0.26, -3.2); kidsTramp.userData = { interact: 'kids_zone' }; clickablesByFloor[3].push(kidsTramp)
  const kidsCar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2.8, 14), new THREE.MeshStandardMaterial({ color: '#f472b6' })); kidsCar.position.set(-13.8, 1.4, 3.2); kidsCar.userData = { interact: 'kids_zone' }; clickablesByFloor[3].push(kidsCar)
  const pit = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.32, 8, 18), new THREE.MeshStandardMaterial({ color: '#38bdf8' })); pit.rotation.x = Math.PI / 2; pit.position.set(-9.5, 0.32, 4.5); pit.userData = { interact: 'kids_zone' }; clickablesByFloor[3].push(pit)
  floor3Group.add(kidsTramp, kidsCar, pit)
  const kidsPlayNpcs = [{ name: '🧒 Mimi', color: '#f472b6', x: -9.8, z: -3.2 }, { name: '🧒 Tom', color: '#38bdf8', x: -11.8, z: 0.5 }, { name: '🧒 Bean', color: '#facc15', x: -9.5, z: 4.5 }].map((k) => {
    const av = createAvatar(k.color, k.name, 'npc', { interact: 'kid_npc', kidName: k.name }); av.group.scale.set(0.8, 0.8, 0.8); av.group.position.set(k.x, 0, k.z)
    clickablesByFloor[3].push(av.hitBox, av.body, av.head, av.nameTag.sprite); floor3Group.add(av.group); return { ...k, av, cryingUntil: 0, celebrateUntil: 0 }
  })

  addBox(floor3Group, 9.6, 0.5, 5.2, new THREE.MeshStandardMaterial({ color: '#7c3aed', emissive: '#6d28d9', emissiveIntensity: 0.45 }), 0, 0.25, -10.5, { interact: 'karaoke_stage' }, 3)
  addSign(floor3Group, 9.2, 3.2, '🎤 Group Karaoke Lounge', 'Tap Stage to Sing & Dance!', '#1e1b4b', '#fde047', 0, 2.9, -14.5, 0, { interact: 'karaoke_stage' }, 3)
  addBox(floor3Group, 5.2, 0.85, 1.6, new THREE.MeshStandardMaterial({ color: '#be185d' }), 0, 0.43, 6.2); addBox(floor3Group, 3.4, 0.55, 1.3, new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.3 }), 0, 0.28, 3.6)
  const discoBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.88, 1), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.92, roughness: 0.08, emissive: '#d946ef', emissiveIntensity: 0.5 })); discoBall.position.set(0, 4.4, -4.5); floor3Group.add(discoBall)
  const karNpc1 = createAvatar('#f472b6', '🎤 DJ Nova', 'npc', { interact: 'karaoke_stage' }); karNpc1.group.position.set(-2.2, 0.5, -10.0)
  const karNpc2 = createAvatar('#38bdf8', '🎤 Kaito', 'npc', { interact: 'karaoke_stage' }); karNpc2.group.position.set(2.2, 0.5, -10.0)
  floor3Group.add(karNpc1.group, karNpc2.group)

  addSign(floor3Group, 10.6, 3.8, '🎬 SunnyCare IMAX Theater', 'Now Showing · Free Caramel Popcorn!', '#0f172a', '#fde047', 12.0, 2.9, -14.5)
  const velvet = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.72 })
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const sx = 8.4 + c * 2.4, sz = -7.5 + r * 3.8; addBox(floor3Group, 1.25, 0.72, 1.1, velvet, sx, 0.36, sz, { interact: 'cinema_seat', seatX: sx, seatZ: sz }, 3) }
  addBox(floor3Group, 4.0, 1.15, 1.5, coralMat, CINEMA_POPCORN_POS.x, 0.58, CINEMA_POPCORN_POS.z, { interact: 'cinema_popcorn' }, 3)
  addSign(floor3Group, 3.6, 0.7, '🍿 Free IMAX Popcorn', 'Tap Counter', '#b45309', '#fef08a', CINEMA_POPCORN_POS.x, 2.25, CINEMA_POPCORN_POS.z, 0, { interact: 'cinema_popcorn' }, 3)

  // ==================== 4F (36x30m): WARM GRAND CHAPEL (24 VISIBLE 3D CANDLES!) <-> GLASS DOOR TO ROOFTOP PET RESCUE ====================
  const f4ChFl = new THREE.Mesh(new THREE.BoxGeometry(19, 0.3, 30), new THREE.MeshStandardMaterial({ map: makeTileTex('#d9c2a3', '#c2a680', '#d0b592', 10, 14), roughness: 0.84 }))
  f4ChFl.position.set(-8.5, -0.15, 0); f4ChFl.name = 'walkable-4f'
  const f4RfFl = new THREE.Mesh(new THREE.BoxGeometry(17, 0.3, 30), new THREE.MeshStandardMaterial({ map: makeTileTex('#6ec764', '#4ade80', '#86efac', 10, 14), roughness: 0.92 }))
  f4RfFl.position.set(9.5, -0.15, 0); f4RfFl.name = 'walkable-4f'
  addBox(floor4Group, 3.2, 0.04, 22, new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.95 }), -8.5, 0.02, -1.5)
  floor4Group.add(f4ChFl, f4RfFl); walkableByFloor[4].push(f4ChFl, f4RfFl)
  addBox(floor4Group, 19.2, 4.4, 0.3, wallCream, -8.5, 2.2, -15); addBox(floor4Group, 0.3, 4.4, 30.4, wallCream, -18, 2.2, 0)
  ;[-9, -2, 5].forEach((wz, i) => addBox(floor4Group, 0.14, 3.2, 2.2, new THREE.MeshBasicMaterial({ color: ['#f59e0b', '#38bdf8', '#a855f7'][i], transparent: true, opacity: 0.72 }), -17.75, 2.5, wz))
  addBox(floor4Group, 17.2, 1.15, 0.24, cedarWood, 9.5, 0.58, -14.9); addBox(floor4Group, 17.2, 1.15, 0.24, cedarWood, 9.5, 0.58, 14.9); addBox(floor4Group, 0.24, 1.15, 30.0, cedarWood, 17.9, 0.58, 0)
  addBox(floor4Group, 0.18, 4.0, 10.5, glassClear, 1.0, 2.0, -9.75); addBox(floor4Group, 0.18, 4.0, 10.5, glassClear, 1.0, 2.0, 9.75)
  addSign(floor4Group, 4.8, 0.78, '🐾 Rooftop Pet Rescue →', 'Direct Glass Door', '#15803d', '#ffffff', 0.82, 3.6, 0, -Math.PI / 2)
  addGlassElevator(floor4Group, 4, -16.6, 10.5)

  const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.55, roughness: 0.28, emissive: '#b45309', emissiveIntensity: 0.35 })
  addBox(floor4Group, 4.6, 1.1, 1.6, walnutWood, -8.5, 0.55, -12.8, { interact: 'chapel' }, 4)
  addBox(floor4Group, 4.8, 0.12, 1.7, whiteMat, -8.5, 1.14, -12.8, { interact: 'chapel' }, 4)
  addBox(floor4Group, 0.36, 3.8, 0.24, goldMat, -8.5, 3.6, -14.5); addBox(floor4Group, 2.3, 0.36, 0.24, goldMat, -8.5, 4.4, -14.5)
  addSign(floor4Group, 5.6, 0.8, '🙏 4F Grand Chapel · Anonymous Wishes', 'Light a 3D Candle & Boost Flames', '#78350f', '#fef08a', -8.5, 5.4, -14.3, 0, { interact: 'chapel' }, 4)
  CHAPEL_PEW_SEATS.forEach((ps) => addBox(floor4Group, 4.2, 0.5, 0.88, walnutWood, ps.x, 0.25, ps.z, { interact: 'chapel_pew', seatX: ps.x, seatZ: ps.z }, 4))

  // Prominent 2-Tier 3D Candle Stand (-8.5, -9.2): 6 ALWAYS-LIT baseline warm candles + 18 live prayer candles!
  addBox(floor4Group, 7.6, 0.88, 1.75, walnutWood, -8.5, 0.44, -9.2, { interact: 'chapel' }, 4)
  addBox(floor4Group, 7.4, 0.12, 1.65, goldMat, -8.5, 0.92, -9.2, { interact: 'chapel' }, 4)
  const waxMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.45 })
  const chapelCandleSlots = []
  const makeCandle3D = (cx, cz, baseScale = 1.0, slotIdx = -1) => {
    const cg = new THREE.Group(); cg.position.set(cx, 0.96, cz)
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.54, 8), waxMat); wax.position.y = 0.27
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 7), new THREE.MeshBasicMaterial({ color: '#fbbf24' })); flame.position.y = 0.72
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.44 })); halo.position.y = 0.7
    flame.scale.setScalar(baseScale); halo.scale.setScalar(baseScale)
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.0, 6), SHARED_MATS.hit); hit.position.y = 0.5
    hit.userData = slotIdx >= 0 ? { interact: 'chapel_candle', slotIdx, prayerId: '', cx, cz } : { interact: 'chapel' }
    clickablesByFloor[4].push(hit); cg.add(wax, flame, halo, hit); floor4Group.add(cg)
    return { grp: cg, flame, halo, hit, prayerId: '', candles: 1, x: cx, z: cz }
  }
  const ambientCandles = [-11.8, -10.5, -9.2, -7.8, -6.5, -5.2].map((cx) => makeCandle3D(cx, -8.55, 1.05, -1))
  for (let i = 0; i < 18; i++) {
    const sl = makeCandle3D(-11.7 + (i % 9) * 0.8, -9.75 + Math.floor(i / 9) * 0.65, 1.0, i)
    sl.grp.visible = false; chapelCandleSlots.push(sl)
  }
  function syncChapelCandles3D(prayers = []) {
    const list = Array.isArray(prayers) ? prayers.slice(0, 18) : []
    chapelCandleSlots.forEach((sl, idx) => {
      const pr = list[idx]
      if (!pr) { sl.grp.visible = false; sl.prayerId = ''; sl.hit.userData.prayerId = ''; return }
      sl.grp.visible = true; sl.prayerId = pr.id; sl.candles = Math.max(1, Number(pr.candles || 1))
      sl.hit.userData = { interact: 'chapel_candle', slotIdx: idx, prayerId: pr.id, prayerText: pr.text, candles: sl.candles, cx: sl.x, cz: sl.z }
      const b = Math.min(2.6, 1.0 + (sl.candles - 1) * 0.32)
      sl.flame.scale.set(b * 0.92, b * 1.2, b * 0.92); sl.halo.scale.setScalar(b * 1.15)
    })
  }

  addSign(floor4Group, 6.2, 0.85, '🐾 4F Rooftop Pet Rescue (9 Pets)', 'Heal & Feed 3x → Adopt Across 4 Floors!', '#15803d', '#ffffff', 9.5, 2.7, -14.2)
  ;[[4.2, -11.5], [14.8, -11.5], [14.8, 10.5]].forEach(([hx, hz]) => {
    addBox(floor4Group, 1.8, 1.2, 1.6, amberMat, hx, 0.6, hz)
    const rf = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.8, 4), coralMat); rf.position.set(hx, 1.55, hz); rf.rotation.y = Math.PI / 4; floor4Group.add(rf)
  })
  addPlant(floor4Group, 3.2, 12.2); addPlant(floor4Group, 15.8, -2.0); addBench(floor4Group, 9.5, 12.2, Math.PI, 4.0)
  const sickCycle = ['paw', 'fever', 'hungry', 'dirty']
  const rooftopPets = (Array.isArray(ROOFTOP_PETS_8) ? ROOFTOP_PETS_8 : []).map((raw, idx) => {
    const homeX = 4.6 + (idx % 3) * 4.9, homeZ = -8.5 + Math.floor(idx / 3) * 7.2
    const spec = { ...raw, homeX, homeZ, sickState: raw.sickState || sickCycle[idx % 4] }
    const pm = createPetMesh(spec, false); pm.group.position.set(homeX, 0, homeZ); floor4Group.add(pm.group)
    clickablesByFloor[4].push(pm.body, pm.head, pm.tag.sprite)
    return { ...pm, targetX: homeX, targetZ: homeZ, nextMoveAt: idx * 0.6 + 1.0, speed: spec.species === 'cat' ? 2.0 : 2.4, followPlayerUntil: 0 }
  })

  // Rising Hearts & Floating XP
  const floatingXps = []
  function spawnFloatingXp3D(x, y, z, text = '+5 XP ✨', color = '#fde047') {
    const sp = makeTextSprite(text, 'rgba(15,118,110,0.92)', color, 0.36); sp.sprite.position.set(x, y + 2.0, z); sp.sprite.renderOrder = 14
    rootScene.add(sp.sprite); floatingXps.push({ sprite: sp.sprite, age: 0, maxAge: 1.65 })
  }
  function spawnRisingHearts3D(x, z, count = 4) {
    for (let i = 0; i < count; i++) setTimeout(() => spawnFloatingXp3D(x + (Math.random() - 0.5) * 0.85, 0.35 + i * 0.14, z + (Math.random() - 0.5) * 0.85, '💖', '#fda4af'), i * 150)
  }
  function updateFloatingXps(dt) {
    for (let i = floatingXps.length - 1; i >= 0; i--) {
      const fx = floatingXps[i]; fx.age += dt; fx.sprite.position.y += dt * 1.1; fx.sprite.material.opacity = Math.max(0, 1 - fx.age / fx.maxAge)
      if (fx.age >= fx.maxAge) { rootScene.remove(fx.sprite); if (fx.sprite.material.map) fx.sprite.material.map.dispose(); fx.sprite.material.dispose(); floatingXps.splice(i, 1) }
    }
  }
  function markRooftopPetHealed(petId, followNow = true) {
    const p = rooftopPets.find((x) => x.petSpec.id === petId); if (!p) return
    p.healed = true; if (p.sickVisual) p.sickVisual.visible = false; if (p.band) p.band.visible = false
    updateSpriteText(p.tag, `${p.petSpec.species === 'cat' ? '🐱' : '🐶'} ${p.petSpec.name} ❤️`, 'rgba(16,185,129,0.92)', '#ffffff')
    spawnRisingHearts3D(p.group.position.x, p.group.position.z, 5)
    if (followNow) p.followPlayerUntil = performance.now() + 25000
  }

  // Smart Non-Spam NPC Greeter (>8s idle in public zone, <=6 words, 60s cooldown, never during consult/chat/screening!)
  const ambientNpcs = [
    { name: 'Maya', color: '#e98a6e', x: -3.2, z: 2.8, seated: true, wp: null },
    { name: 'Leo',  color: '#5b8fb9', x:  3.4, z: 2.8, seated: true, wp: null },
    { name: 'Ben',  color: '#f59e0b', x:  5.2, z: 5.0, seated: false, wp: [[5.2, 5.0], [-4.8, 5.0], [0.0, -3.2], [5.8, 1.0]] },
    { name: 'Hana', color: '#8b5cf6', x: -4.8, z: 24.5, seated: false, wp: [[-4.8, 24.5], [4.8, 24.5], [0.0, 22.5]] },
  ].map((def) => { const av = createAvatar(def.color, def.name, 'npc'); av.group.position.set(def.x, def.seated ? 0.2 : 0, def.z); floor1Group.add(av.group); return { ...def, avatar: av, wpIdx: 0 } })
  const smartGreeter = { lastAt: -60000, active: null, until: 0, spoke: false, en: ['Hi! Welcome to SunnyCare!', 'Lovely day, need warm tea?', 'Take it easy today, friend!', 'Glad to see you here!'], vi: ['Chào bạn! Hôm nay khỏe không?', 'Nghỉ ngơi chút cho thoải mái!', 'Rất vui gặp bạn ở đây!', 'Chúc bạn một ngày an lành!'] }

  function animateAmbientNpcs(dt, nowMs, t, playerCtx = null) {
    if (!floor1Group.visible) return
    if (playerCtx?.canSmartGreet && !smartGreeter.active && (nowMs - smartGreeter.lastAt) >= 60000) {
      const nearest = ambientNpcs.filter((n) => !n.seated).sort((a, b) => Math.hypot(a.avatar.group.position.x - playerCtx.x, a.avatar.group.position.z - playerCtx.z) - Math.hypot(b.avatar.group.position.x - playerCtx.x, b.avatar.group.position.z - playerCtx.z))[0]
      if (nearest && Math.hypot(nearest.avatar.group.position.x - playerCtx.x, nearest.avatar.group.position.z - playerCtx.z) < 20.0) {
        smartGreeter.active = nearest; smartGreeter.until = nowMs + 7000; smartGreeter.spoke = false; smartGreeter.lastAt = nowMs
      }
    }
    if (smartGreeter.active && (!playerCtx?.canSmartGreet || nowMs > smartGreeter.until)) { smartGreeter.active = null; smartGreeter.spoke = false }
    for (const npc of ambientNpcs) {
      if (smartGreeter.active === npc && playerCtx) {
        const dx = playerCtx.x - npc.avatar.group.position.x, dz = playerCtx.z - npc.avatar.group.position.z, d = Math.hypot(dx, dz)
        if (d > 2.2) { npc.avatar.group.position.x += (dx / d) * 2.5 * dt; npc.avatar.group.position.z += (dz / d) * 2.5 * dt; npc.avatar.group.rotation.y = Math.atan2(dx, dz); animateAvatarLocomotion(npc.avatar, true, 0, t) }
        else { npc.avatar.group.rotation.y = Math.atan2(dx, dz); animateAvatarLocomotion(npc.avatar, false, 0, t, 'highfive'); if (!smartGreeter.spoke) { smartGreeter.spoke = true; const p = activeLangForWorld === 'vi' ? smartGreeter.vi : smartGreeter.en; showAvatarShout(npc.avatar, p[Math.floor(Math.random() * p.length)], '', 4000) } }
        continue
      }
      if (!npc.seated && npc.wp) {
        const tg = npc.wp[npc.wpIdx], vx = tg[0] - npc.avatar.group.position.x, vz = tg[1] - npc.avatar.group.position.z, d = Math.hypot(vx, vz)
        if (d < 0.3) { npc.wpIdx = (npc.wpIdx + 1) % npc.wp.length; animateAvatarLocomotion(npc.avatar, false, 0, t) }
        else { npc.avatar.group.position.x += (vx / d) * 1.45 * dt; npc.avatar.group.position.z += (vz / d) * 1.45 * dt; npc.avatar.group.rotation.y = Math.atan2(vx, vz); animateAvatarLocomotion(npc.avatar, true, 0, t) }
      }
    }
  }

  const matCycle = { stage: 0, timer: 0, isGirl: true, targetSlot: null }
  function animateHospitalNurses(tSec, dt = 0.016, nowMs = performance.now()) {
    if (floor1Group.visible) {
      if (surgDoc1.docHands) { surgDoc1.docHands.handL.position.y = 1.06 + Math.sin(tSec * 5) * 0.06; surgDoc1.docHands.handR.position.y = 1.06 - Math.sin(tSec * 5) * 0.06 }
      erNurse1.group.position.x = -4.5 + Math.sin(tSec * 0.48) * 3.5; animateAvatarLocomotion(erNurse1, true, 0, tSec)
      erDoc.group.position.x = 4.5 - Math.sin(tSec * 0.4) * 3.2; animateAvatarLocomotion(erDoc, true, 0, tSec + 1.2)
      drRay.group.position.x = -11.5 + Math.cos(tSec * 0.5) * 2.2; drRay.group.position.z = -24.8 + Math.sin(tSec * 0.5) * 1.4; animateAvatarLocomotion(drRay, true, 0, tSec + 2.0)
      wardBedMeshes.forEach((m) => { if (m.dischargedUntil && nowMs > m.dischargedUntil) { m.dischargedUntil = 0; m.occGroup.visible = true } })
    }
    if (floor2Group.visible) {
      spaSteams.forEach((s) => { s.mesh.position.y = 1.05 + ((tSec * 0.45 + s.phase) % 1.4); s.mesh.scale.setScalar(0.85 + Math.sin(tSec * 2 + s.phase) * 0.2) })
      matCycle.timer += dt
      if (matCycle.stage === 0) {
        babyGroup.visible = false; matNurse.group.position.set(-4.2, 0, -7.2); matNurse.group.rotation.y = -Math.PI / 2; animateAvatarLocomotion(matNurse, false, 0, tSec)
        if (matCycle.timer > 4.0) {
          let sl = nurserySlots.find((s) => !s.occupied)
          if (!sl) { sl = nurserySlots[0]; sl.occupied = false; sl.babyGrp.visible = false }
          matCycle.targetSlot = sl; matCycle.stage = 1; matCycle.timer = 0; matCycle.isGirl = !matCycle.isGirl
          babyWrapMat.color.set(matCycle.isGirl ? '#f9a8d4' : '#93c5fd'); babyGroup.visible = true
        }
      } else if (matCycle.stage === 1 && matCycle.targetSlot) {
        const tg = matCycle.targetSlot, dx = tg.standX - matNurse.group.position.x, dz = tg.standZ - matNurse.group.position.z, d = Math.hypot(dx, dz)
        if (d > 0.35) {
          matNurse.group.position.x += (dx / d) * 3.0 * dt; matNurse.group.position.z += (dz / d) * 3.0 * dt; matNurse.group.rotation.y = Math.atan2(dx, dz); animateAvatarLocomotion(matNurse, true, 0, tSec)
          babyGroup.position.set(matNurse.group.position.x + Math.sin(matNurse.group.rotation.y) * 0.45, 1.12, matNurse.group.position.z + Math.cos(matNurse.group.rotation.y) * 0.45)
        } else { babyGroup.visible = false; tg.occupied = true; tg.swMat.color.set(matCycle.isGirl ? '#f472b6' : '#60a5fa'); tg.babyGrp.visible = true; matCycle.stage = 2; matCycle.timer = 0 }
      } else {
        const dx = -4.2 - matNurse.group.position.x, dz = -7.2 - matNurse.group.position.z, d = Math.hypot(dx, dz)
        if (d > 0.35) { matNurse.group.position.x += (dx / d) * 3.0 * dt; matNurse.group.position.z += (dz / d) * 3.0 * dt; matNurse.group.rotation.y = Math.atan2(dx, dz); animateAvatarLocomotion(matNurse, true, 0, tSec) }
        else { matCycle.stage = 0; matCycle.timer = 0 }
      }
      const occ = nurserySlots.filter((s) => s.occupied)
      if (occ.length > 5) for (const s of occ) { if (nowMs > s.dischargeAt) { s.occupied = false; s.babyGrp.visible = false; s.dischargeAt = nowMs + 34000; break } }
      spaDocs.forEach((doc) => { if (doc.targetX !== null && doc.massageUntil > nowMs) { const dx = doc.targetX - doc.av.group.position.x, dz = doc.targetZ - doc.av.group.position.z, d = Math.hypot(dx, dz); if (d > 0.35) { doc.av.group.position.x += (dx / d) * 3.2 * dt; doc.av.group.position.z += (dz / d) * 3.2 * dt; animateAvatarLocomotion(doc.av, true, 0, tSec) } } })
    }
    if (floor3Group.visible) {
      discoBall.rotation.y = tSec * 1.4; kidsCar.rotation.y = tSec * 0.7
      kidsPlayNpcs.forEach((kn, i) => {
        if (kn.celebrateUntil > nowMs) animateAvatarLocomotion(kn.av, false, 0, tSec + i, 'jump_joy')
        else if (kn.cryingUntil > nowMs) kn.av.rig.rotation.z = Math.sin(tSec * 12 + i) * 0.14
        else { kn.av.rig.rotation.z = 0; kn.av.group.position.y = Math.abs(Math.sin(tSec * 3.5 + i)) * 0.16 }
      })
      karNpc1.rig.position.y = Math.abs(Math.sin(tSec * 5)) * 0.16; karNpc2.rig.position.y = Math.abs(Math.cos(tSec * 5)) * 0.16
    }
  }

  function animateRooftopPets(tSec, dt, playerPos = null) {
    if (!floor4Group.visible) return
    const nowMs = performance.now()
    ;[...ambientCandles, ...chapelCandleSlots].forEach((sl, i) => {
      if (!sl.grp.visible) return
      sl.flame.position.y = 0.70 + Math.sin(tSec * 7.5 + i) * 0.02
      sl.halo.material.opacity = 0.34 + Math.sin(tSec * 6.5 + i) * 0.1
    })
    rooftopPets.forEach((p, idx) => {
      p.tail.rotation.z = Math.sin(tSec * 9 + idx) * 0.42
      if (p.healed && p.followPlayerUntil > nowMs && playerPos && playerPos.x > 1.5) {
        p.targetX = Math.max(2.6, Math.min(16.8, playerPos.x - 1.1 + (idx % 2) * 0.7)); p.targetZ = Math.max(-13.0, Math.min(13.0, playerPos.z + 0.9))
      } else if (tSec > p.nextMoveAt) {
        p.nextMoveAt = tSec + 2.6 + (idx % 4); const ang = (tSec * 1.1 + idx * 1.9) % (Math.PI * 2)
        p.targetX = Math.max(2.8, Math.min(16.6, p.petSpec.homeX + Math.cos(ang) * 2.0)); p.targetZ = Math.max(-13.0, Math.min(12.5, p.petSpec.homeZ + Math.sin(ang) * 2.0))
      }
      const dx = p.targetX - p.group.position.x, dz = p.targetZ - p.group.position.z, d = Math.hypot(dx, dz)
      if (d > 0.2) { const step = Math.min(d, p.speed * dt); p.group.position.x += (dx / d) * step; p.group.position.z += (dz / d) * step; p.group.rotation.y = Math.atan2(dx, dz); const sw = Math.sin(tSec * 12 + idx); p.rig.position.y = Math.abs(sw) * 0.07; p.legs[0].rotation.x = sw * 0.5; p.legs[3].rotation.x = sw * 0.5; p.legs[1].rotation.x = -sw * 0.5; p.legs[2].rotation.x = -sw * 0.5 }
      else p.rig.position.y *= 0.85
    })
  }

  // Distance-clamped, wall-occluded nameplate controller
  const _wp = new THREE.Vector3()
  function updateProximityLabels(px, pz, camPos = null) {
    const rx = camPos ? camPos.x : px, rz = camPos ? camPos.z : pz
    const inL = activeFloorNum === 1 && px < -3.6 && pz < -7.2 && pz > -20.5
    const inR = activeFloorNum === 1 && px > 3.6 && pz < -7.2 && pz > -20.5
    const inCh = activeFloorNum === 4 && px <= 1.0
    for (const np of getAllNameplates()) {
      const sp = np.sprite; if (!sp?.parent || !np.lastKey || np.lastKey.startsWith('|')) continue
      let vis = true, cur = sp.parent; while (cur) { if (cur.visible === false) { vis = false; break } cur = cur.parent }
      if (!vis) continue
      sp.getWorldPosition(_wp)
      const dP = Math.hypot(_wp.x - px, _wp.z - pz), dC = Math.hypot(_wp.x - rx, _wp.z - rz)
      let occ = false
      if (activeFloorNum === 1) {
        if ((_wp.x < -3.6 && _wp.z < -7.2 && _wp.z > -20.5) !== inL && dP > 2.8) occ = true
        if ((_wp.x > 3.6 && _wp.z < -7.2 && _wp.z > -20.5) !== inR && dP > 2.8) occ = true
      } else if (activeFloorNum === 4 && (_wp.x <= 1.0) !== inCh && dP > 5.0) occ = true
      if (occ || dP > 13.0 || dC < 2.2) { sp.visible = false; continue }
      sp.visible = true
      const f = Math.max(0.34, Math.min(0.80, dC / 9.5))
      sp.scale.set(np.baseW * f, np.baseH * f, 1)
    }
  }

  const getPerfStats = () => {
    const cnt = (g) => { let meshes = 0, npcs = 0; g.traverse((o) => { if (o.isMesh) meshes++; if (o.userData?.isCharacterRoot) npcs++ }); return { meshes, npcs } }
    return { floor1: cnt(floor1Group), floor2: cnt(floor2Group), floor3: cnt(floor3Group), floor4: cnt(floor4Group) }
  }
  const staffMap = new Map([['staff_reception', { av: recepNpc, floorNum: 1, name: 'Reception' }], ['staff_market_mia', { av: mkKeeper, floorNum: 1, name: 'Mia' }], ['staff_chef_sunny', { av: chefNpc, floorNum: 1, name: 'Chef Sunny' }]])
  const staffPicks = { 1: [recepNpc.hitBox, mkKeeper.hitBox, chefNpc.hitBox, erNurse1.hitBox, erDoc.hitBox, drRay.hitBox, surgDoc1.hitBox, surgNurse.hitBox], 2: [matDoc.hitBox, matNurse.hitBox, nursNurse.hitBox, spaDoc1.hitBox], 3: [], 4: [] }

  return {
    getPerfStats, syncChapelCandles3D, markRooftopPetHealed, spawnRisingHearts3D, spawnFloatingXp3D, updateFloatingXps, updateQueueTv, updateProximityLabels,
    animateAmbientNpcs, animateHospitalNurses, animateRooftopPets,
    getRooftopPetPosition: (id) => { const f = rooftopPets.find((p) => p.petSpec.id === id); return f ? { x: f.group.position.x, z: f.group.position.z } : { x: 9.5, z: -2 } },
    setActiveFloor(f) { activeFloorNum = Math.max(1, Math.min(4, Number(f || 1))); floor1Group.visible = activeFloorNum === 1; floor2Group.visible = activeFloorNum === 2; floor3Group.visible = activeFloorNum === 3; floor4Group.visible = activeFloorNum === 4 },
    getActiveClickables: () => clickablesByFloor[activeFloorNum] || clickablesByFloor[1],
    getActiveWalkables: () => walkableByFloor[activeFloorNum] || walkableByFloor[1],
    clickables: clickablesByFloor[1], walkableFloors: walkableByFloor[1], lobbyFloor: f1Floor, rug, examFloor: f1Floor, deptDoors, deptDoctors,
    doorPivot: deptDoors.internal.pivot, aiDoctorAvatar: deptDoctors.internal.avatar,
    animateAiDoctor(activity, t) { new Set(Object.values(deptDoctors)).forEach((d) => { if (d.avatar.docHands) { const mv = activity === 'typing'; d.avatar.docHands.handL.position.y = mv ? 1.12 + Math.abs(Math.sin(t * 15)) * 0.08 : 1.06; d.avatar.docHands.handR.position.y = mv ? 1.12 + Math.abs(Math.cos(t * 15)) * 0.08 : 1.06; d.screenMat.emissive.set(mv ? '#2ecc71' : '#10b981') } }) },
    animateDepartmentDoors(openSet, dt) { const seen = new Set(); Object.entries(deptDoors).forEach(([, o]) => { if (seen.has(o.pivot)) return; seen.add(o.pivot); const op = openSet && Object.entries(deptDoors).some(([id, x]) => x.pivot === o.pivot && openSet.has(id)); o.pivot.rotation.y += ((op ? (o.side === 'left' ? -Math.PI * 0.45 : Math.PI * 0.45) : 0) - o.pivot.rotation.y) * Math.min(1, dt * 6) }) },
    setPartitionWallFade() {}, applyHospitalExpansion() {}, updateWayfinder() {}, setCanteenUnlockedVisual() {}, updateCanteenMenuBoard() {}, setCinemaUnlockedVisual() {}, setPlayerLevelVisual() {},
    applyWorldLanguage(lang) { activeLangForWorld = lang === 'vi' ? 'vi' : 'en'; const vi = activeLangForWorld === 'vi'; updateSpriteText(recepNpc.nameTag, vi ? '💁‍♀️ Lễ Tân' : '💁‍♀️ Reception', 'rgba(236,72,153,0.9)', '#ffffff'); swapMap(dSign, makeSignTex(vi ? 'Lễ Tân · Lấy Số' : 'Reception · Check-In', vi ? 'Đăng ký khám' : 'Take a Number', '#0f766e', '#ffffff')); gymLabels.forEach(({ gm, lbl }) => updateSpriteText(lbl, `${gm.icon} ${vi ? gm.vi : gm.en}`, 'rgba(15,23,42,0.9)', '#fde047')) },
    syncWardBedsVisual(list) { if (!Array.isArray(list)) return; list.forEach((b) => { const m = wardBedMeshes.get(b.bed); if (m) updateSpriteText(m.bedTag, b.isRealUser ? `👤 #${b.ticketCode} ${b.nickname}` : `🛏️ #${b.bed} ${b.nickname}`, b.isRealUser ? 'rgba(232,93,86,0.92)' : 'rgba(255,255,255,0.95)', b.isRealUser ? '#ffffff' : '#0f172a') }) },
    setRestroomStallsVisual(st) { if (!st) return; [1, 2].forEach((s) => { if (toiletStinkClouds[s]) { toiletStinkClouds[s].dirty = Boolean(st[s]?.dirty); toiletStinkClouds[s].group.visible = toiletStinkClouds[s].dirty } }) },
    triggerWardBedAction(bed, mode) { const m = wardBedMeshes.get(Number(bed)); if (!m) return; if (mode === 'discharge') { m.dischargedUntil = performance.now() + 6000; m.occGroup.visible = false } else spawnFloatingXp3D(m.bp.x, 1, m.bp.z, mode === 'drink' ? '🥤 +30% HP' : '🍽️ +40% HP', '#5eead4') },
    setTablePlateVisible(id, vis) { const m = canteenTableMeshes.get(Number(id)); if (m) m.plate.visible = Boolean(vis) },
    requestSpaMassageAt(bx, bz) { if (spaDocs[0]) { spaDocs[0].targetX = bx; spaDocs[0].targetZ = bz + 1.1; spaDocs[0].massageUntil = performance.now() + 7000 } },
    triggerKidCry(n) { const k = kidsPlayNpcs.find((x) => x.name === n) || kidsPlayNpcs[0]; if (k) { k.cryingUntil = performance.now() + 90000; showAvatarShout(k.av, activeLangForWorld === 'vi' ? '😭 Oa oa! Cho bé kẹo đi!' : '😭 Waaah! I want candy!', '', 3200) } },
    comfortKidWithCandy(n) { const k = kidsPlayNpcs.find((x) => x.name === n) || kidsPlayNpcs[0]; if (k) { k.cryingUntil = 0; k.celebrateUntil = performance.now() + 4000; spawnRisingHearts3D(k.av.group.position.x, k.av.group.position.z, 3) } },
    triggerKidCelebrate(n) { const k = kidsPlayNpcs.find((x) => !n || x.name.includes(n)); if (k) k.celebrateUntil = performance.now() + 4000 },
    isKidCrying: (n) => { const k = kidsPlayNpcs.find((x) => x.name === n); return Boolean(k && k.cryingUntil > performance.now()) },
    triggerNpcCelebrate() {}, triggerReceptionCelebrate(nick) { showAvatarShout(recepNpc, activeLangForWorld === 'vi' ? `🎉 Chào mừng ${nick}!` : `🎉 Welcome ${nick}!`, '', 3200) },
    triggerMarketCelebrate(nick) { showAvatarShout(mkKeeper, activeLangForWorld === 'vi' ? `🛍️ Cảm ơn ${nick}!` : `🛍️ Thank you ${nick}!`, '', 3200) },
    triggerRippleCheer() {}, getActiveSurpriseState: () => ({ breakMode: 'none', babyParadeActive: matCycle.stage === 1, chefSoupActive: false, lostQuestion: null }), completeLostVisitorQuest() {},
    applyCustomHospitalLayout() {}, setArchitectEditModeVisual() {}, setCharactersHiddenForEdit() {}, getArchitectHandleMeshes: () => [], pickArchItemAtRay: () => null, getArchItemInfo: () => null, snapArchPosition: (_k, x, z) => ({ x, z, snapped: false }), moveArchItemLive: () => null, getEditableObjectsMeta: () => ({}), getEditableWingsMeta: () => ({}),
    getStaffPickMeshes: (fl = 1) => staffPicks[fl] || [], getStaffNpcWorldPos: (id) => { const e = staffMap.get(id); return e ? { x: e.av.group.position.x, z: e.av.group.position.z, floor: e.floorNum, name: e.name } : null },
    triggerStaffHighFive: (id, boss = '👑 Boss Sunny') => { const e = staffMap.get(id); if (!e) return false; showAvatarShout(e.av, `🙌 High-five ${boss}!`, '', 3000); return true },
  }
}
