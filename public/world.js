// SunnyCare Hospital 3D — V26 Step 3a2 Compact 4-Floor World Builder (Mobile FPS Optimized)
import * as THREE from 'three'
import { GYM_MACHINES_10, ROOFTOP_PETS_8 } from '/i18n.js?v=263'
import {
  getAllNameplates, makeTextSprite, updateSpriteText, showAvatarShout,
  SHARED_MATS, createAvatar, animateAvatarLocomotion, createPetMesh,
  makeTileTex, makeSignTex, makeTvTex,
  ELEVATOR_POS, CANTEEN_TABLES_6, WARD_BED_POSITIONS,
  CINEMA_POPCORN_POS, CHAPEL_PEW_SEATS, MEADOWVIEW_HOUSES,
} from '/world_core.js?v=263'

export * from '/world_core.js?v=263'

export function buildHospitalWorld(rootScene) {
  const floor1Group = new THREE.Group()
  const floor2Group = new THREE.Group()
  const floor3Group = new THREE.Group()
  const floor4Group = new THREE.Group()
  floor2Group.visible = false
  floor3Group.visible = false
  floor4Group.visible = false
  rootScene.add(floor1Group, floor2Group, floor3Group, floor4Group)

  const clickablesByFloor = { 1: [], 2: [], 3: [], 4: [] }
  const walkableByFloor = { 1: [], 2: [], 3: [], 4: [] }
  let activeFloorNum = 1
  let activeLangForWorld = 'en'

  // Crisp bright hospital lighting (White + Glass + Stainless + Mint)
  rootScene.add(new THREE.HemisphereLight('#ffffff', '#cbd5e1', 1.28))
  const sun = new THREE.DirectionalLight('#fffaf0', 0.92)
  sun.position.set(18, 32, 16)
  rootScene.add(sun)

  const wallWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.72 })
  const wallMint = new THREE.MeshStandardMaterial({ color: '#ccfbf1', roughness: 0.65 })
  const glassMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.28, roughness: 0.12, depthWrite: false })
  const solidGlass = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 })
  const inoxMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.7, roughness: 0.24 })
  const mintAccent = new THREE.MeshStandardMaterial({ color: '#2a9d8f', roughness: 0.42 })
  const darkSlate = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.55 })
  const woodWarm = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.72 })

  const swapMap = (m, t) => { const o = m.material.map; m.material.map = t; m.material.needsUpdate = true; if (o) o.dispose() }
  const addPlant = (p, x, z) => {
    const g = new THREE.Group()
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.5, 8), inoxMat); pot.position.y = 0.25
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), new THREE.MeshStandardMaterial({ color: '#10b981' })); lf.position.y = 0.9
    g.add(pot, lf); g.position.set(x, 0, z); p.add(g)
  }
  const addBench = (p, x, z, ry = 0, w = 3.2) => {
    const g = new THREE.Group()
    const s = new THREE.Mesh(new THREE.BoxGeometry(w, 0.38, 0.8), mintAccent); s.position.y = 0.22
    const bk = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, 0.12), inoxMat); bk.position.set(0, 0.55, 0.34)
    g.add(s, bk); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g)
  }
  const addGlassElevator = (p, fn) => {
    const eg = new THREE.Group(); eg.position.set(ELEVATOR_POS.x, 0, ELEVATOR_POS.z)
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.8, 2.5), inoxMat); fr.position.y = 1.9
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.2, 1.9), glassMat); gl.position.y = 1.8
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.58), new THREE.MeshBasicMaterial({ map: makeSignTex(`🛗 Elevator · ${fn}F`, '1F · 2F · 3F · 4F', '#0f766e', '#ffffff') }))
    sg.position.set(0.96, 3.45, 0); sg.rotation.y = Math.PI / 2
    const rg = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.08, 18), new THREE.MeshBasicMaterial({ color: '#2dd4bf', side: THREE.DoubleSide }))
    rg.rotation.x = -Math.PI / 2; rg.position.set(1.45, 0.04, 0)
    ;[fr, gl, sg].forEach((m) => { m.userData = { interact: 'elevator' }; clickablesByFloor[fn].push(m) })
    eg.add(fr, gl, sg, rg); p.add(eg)
  }

  // ==================== 1F (~54x76m) + COMPACT MEADOWVIEW LN (4 HOMES) ====================
  const f1Floor = new THREE.Mesh(new THREE.BoxGeometry(54, 0.3, 76), new THREE.MeshStandardMaterial({ map: makeTileTex('#f8fafc', '#e2e8f0', '#f0fdfa', 20, 28), roughness: 0.72 }))
  f1Floor.position.set(0, -0.15, 0); f1Floor.name = 'walkable-1f'; floor1Group.add(f1Floor); walkableByFloor[1].push(f1Floor)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.03, 6.2), new THREE.MeshStandardMaterial({ color: '#ccfbf1', roughness: 0.9 }))
  rug.position.set(0, 0.02, 2.5); rug.name = 'walkable-1f'; floor1Group.add(rug); walkableByFloor[1].push(rug)

  const w1N = new THREE.Mesh(new THREE.BoxGeometry(54.4, 4.6, 0.35), wallWhite); w1N.position.set(0, 2.3, -38)
  const w1S = new THREE.Mesh(new THREE.BoxGeometry(54.4, 4.6, 0.35), wallWhite); w1S.position.set(0, 2.3, 38)
  const w1W = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.6, 76.4), wallWhite); w1W.position.set(-27, 2.3, 0)
  const w1EN = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.6, 36.5), wallWhite); w1EN.position.set(27, 2.3, -19.75)
  const w1ES = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.6, 32.5), wallWhite); w1ES.position.set(27, 2.3, 21.75)
  const w1Gate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.1, 7.6), inoxMat); w1Gate.position.set(27, 4.1, 2.0)
  floor1Group.add(w1N, w1S, w1W, w1EN, w1ES, w1Gate)

  // Center Lobby: Reception, Giant Quiz TV, Shop Mia, 4F Glass Elevator
  const deskGroup = new THREE.Group(); deskGroup.position.set(-7.5, 0, -2.5)
  const dBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 1.4), wallWhite); dBase.position.y = 0.45
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1, 1.6), inoxMat); dTop.position.y = 0.95
  const dSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.62), new THREE.MeshBasicMaterial({ map: makeSignTex('Reception · Check-In', '', '#0f766e', '#ffffff') }))
  dSign.position.set(0, 0.48, 0.72)
  const dRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.22, 20), new THREE.MeshBasicMaterial({ color: '#2a9d8f', side: THREE.DoubleSide }))
  dRing.rotation.x = -Math.PI / 2; dRing.position.set(0, 0.04, 1.7)
  ;[dBase, dTop, dSign].forEach((m) => { m.userData = { interact: 'checkin' }; clickablesByFloor[1].push(m) })
  deskGroup.add(dBase, dTop, dSign, dRing); floor1Group.add(deskGroup)
  const recepNpc = createAvatar('#2a9d8f', '💁‍♀️ Reception', 'nurse', { interact: 'checkin' })
  recepNpc.group.position.set(-7.5, 0.12, -3.55); floor1Group.add(recepNpc.group)
  clickablesByFloor[1].push(recepNpc.hitBox, recepNpc.body, recepNpc.head, recepNpc.nameTag.sprite)

  const tvGroup = new THREE.Group(); tvGroup.position.set(0, 3.0, -6.7)
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.4, 0.18), darkSlate)
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.1), new THREE.MeshBasicMaterial({ map: makeTvTex() })); tvScreen.position.z = 0.11
  ;[tvFrame, tvScreen].forEach((m) => { m.userData = { interact: 'medsnack_tv' }; clickablesByFloor[1].push(m) })
  tvGroup.add(tvFrame, tvScreen); floor1Group.add(tvGroup)
  let lastTvKey = ''
  const updateQueueTv = (opts) => { const k = JSON.stringify(opts); if (k === lastTvKey) return; lastTvKey = k; swapMap(tvScreen, makeTvTex(opts)) }

  const marketGrp = new THREE.Group(); marketGrp.position.set(8.5, 0, -2.5)
  const mkBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.94, 1.5), wallMint); mkBase.position.y = 0.47
  const mkTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.1, 1.7), inoxMat); mkTop.position.y = 0.98
  const mkSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.62), new THREE.MeshBasicMaterial({ map: makeSignTex('🏪 Shop Mia', 'Trays · Gifts · Gear', '#d97706', '#ffffff') })); mkSign.position.set(0, 2.35, 0)
  const mkKeeper = createAvatar('#f59e0b', '🛍️ Mia', 'npc', { interact: 'market_shop' }); mkKeeper.group.position.set(0, 0, -1.1)
  ;[mkBase, mkTop, mkSign, mkKeeper.hitBox, mkKeeper.body, mkKeeper.head].forEach((m) => { m.userData = { interact: 'market_shop' }; clickablesByFloor[1].push(m) })
  marketGrp.add(mkBase, mkTop, mkSign, mkKeeper.group); floor1Group.add(marketGrp)

  const vendMesh = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.7, 1.0), mintAccent); vendMesh.position.set(12.2, 1.35, 4.5); vendMesh.userData = { interact: 'vending' }
  const rulesFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.8, 2.6), inoxMat); rulesFrame.position.set(13.5, 2.3, 1.0); rulesFrame.userData = { interact: 'rules' }
  clickablesByFloor[1].push(vendMesh, rulesFrame); floor1Group.add(vendMesh, rulesFrame)
  addGlassElevator(floor1Group, 1); addBench(floor1Group, -4.0, 3.2); addBench(floor1Group, 4.0, 3.2)
  addPlant(floor1Group, -12.5, -5.5); addPlant(floor1Group, 12.5, -5.5)

  // 1F WC (Urine Sample -> 1F Clinic Lab Desk!)
  const wcWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.8, 10.0), solidGlass); wcWall.position.set(-14.0, 1.9, -1.0)
  const wcSign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.65), new THREE.MeshBasicMaterial({ map: makeSignTex('🚻 1F WC', 'Urine Lab + Clean', '#0284c7', '#ffffff') }))
  wcSign.position.set(-13.8, 3.25, 3.0); wcSign.rotation.y = Math.PI / 2; wcSign.userData = { interact: 'restroom' }
  const toiletStinkClouds = {}
  ;[1, 2].forEach((st) => {
    const tz = st === 1 ? 0.5 : 5.5
    const tm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.1), wallWhite); tm.position.set(-23.5, 0.43, tz); tm.userData = { interact: 'wc_toilet', stall: st }; clickablesByFloor[1].push(tm)
    const sk = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), new THREE.MeshBasicMaterial({ color: '#84cc16', transparent: true, opacity: 0.55 })); sk.position.set(-23.5, 1.25, tz); sk.visible = false
    toiletStinkClouds[st] = { group: sk, dirty: false }; floor1Group.add(tm, sk)
  })
  const wcSink = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.88, 2.2), inoxMat); wcSink.position.set(-18.5, 0.44, -4.5); wcSink.userData = { interact: 'wc_sink' }
  clickablesByFloor[1].push(wcSink, wcSign); floor1Group.add(wcWall, wcSign, wcSink)

  // Medical Cluster: 2 Wide Clinic Rooms w/ Integrated 1F Lab Desks + Large 1F X-Ray/CT + Boss Sunny Booth
  const cWallL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 14.0), solidGlass); cWallL.position.set(-4.0, 1.9, -15.0)
  const cWallR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 14.0), solidGlass); cWallR.position.set(4.0, 1.9, -15.0)
  const medDiv = new THREE.Mesh(new THREE.BoxGeometry(20.0, 3.8, 0.22), solidGlass); medDiv.position.set(-14.0, 1.9, -22.0)
  floor1Group.add(cWallL, cWallR, medDiv)

  const deptDoors = {}, deptDoctors = {}
  ;[
    { key: 'left',  cx: -14.5, deskX: -18.5, doorX: -4.0, depts: ['er', 'internal', 'surgery'], title: '🩺 Clinic A + Lab', doc: '🩺 Dr. Sunny' },
    { key: 'right', cx:  14.5, deskX:  18.5, doorX:  4.0, depts: ['ent_derm', 'uro_psych'],     title: '🩺 Clinic B + Lab', doc: '🩺 Dr. Linh' },
  ].forEach((rm) => {
    const isL = rm.key === 'left'
    const pivot = new THREE.Group(); pivot.position.set(rm.doorX, 0, -16.2)
    const dm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.1, 2.4), mintAccent); dm.position.set(0, 1.55, 1.2); dm.userData = { interact: 'door', deptId: rm.depts[0] }; clickablesByFloor[1].push(dm)
    pivot.add(dm); floor1Group.add(pivot)
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.65), new THREE.MeshBasicMaterial({ map: makeSignTex(rm.title, 'Consult & 1F Lab', '#0f766e', '#ffffff') }))
    sg.position.set(isL ? rm.doorX + 0.2 : rm.doorX - 0.2, 3.45, -15.0); sg.rotation.y = isL ? Math.PI / 2 : -Math.PI / 2; floor1Group.add(sg)
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.98, 2.8), inoxMat); desk.position.set(rm.deskX + (isL ? 1.2 : -1.2), 0.49, -15.0)
    const screenMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#0d9488', emissiveIntensity: 0.35 })
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.8), screenMat); mon.position.set(desk.position.x, 1.28, -15.0)
    const ch = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.48, 1.0), mintAccent); ch.position.set(rm.cx, 0.24, -15.0)
    const lab = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.92, 1.1), wallMint); lab.position.set(isL ? -10.5 : 10.5, 0.46, -11.5); lab.userData = { interact: 'floor2_task', taskId: 'lab' }; clickablesByFloor[1].push(lab)
    const lSg = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.5), new THREE.MeshBasicMaterial({ map: makeSignTex('🧪 1F Lab Desk', 'Submit Urine Sample', '#0284c7', '#ffffff') }))
    lSg.position.set(lab.position.x, 1.6, -11.5); lSg.userData = { interact: 'floor2_task', taskId: 'lab' }; clickablesByFloor[1].push(lSg)
    floor1Group.add(desk, mon, ch, lab, lSg)
    const docAv = createAvatar('#2a9d8f', rm.doc, 'doctor'); docAv.group.position.set(rm.deskX, 0, -15.0); docAv.group.rotation.y = isL ? Math.PI / 2 : -Math.PI / 2; floor1Group.add(docAv.group)
    rm.depts.forEach((did) => {
      deptDoors[did] = { side: rm.key, pivot, doorMesh: dm, signMesh: sg }
      deptDoctors[did] = { side: rm.key, avatar: docAv, screenMat, deskPos: { x: rm.deskX, z: -15.0 }, chairPos: { x: rm.cx, z: -15.0 }, homeRotY: isL ? Math.PI / 2 : -Math.PI / 2 }
    })
  })

  const ctGroup = new THREE.Group(); ctGroup.position.set(-12.0, 0, -29.0)
  const ctRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.45, 10, 20), wallWhite); ctRing.position.set(0, 1.95, -1.2)
  const ctGlow = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.08, 8, 18), new THREE.MeshBasicMaterial({ color: '#38bdf8' })); ctGlow.position.set(0, 1.95, -0.8)
  const ctBed = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.78, 3.0), inoxMat); ctBed.position.set(0, 0.52, 0.85)
  const ctSign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.68), new THREE.MeshBasicMaterial({ map: makeSignTex('📸 1F X-Ray & CT', '+15 XP', '#0369a1', '#ffffff') })); ctSign.position.set(0, 3.9, 6.2)
  ;[ctRing, ctBed, ctSign].forEach((m) => { m.userData = { interact: 'floor2_task', taskId: 'xray' }; clickablesByFloor[1].push(m) })
  ctGroup.add(ctRing, ctGlow, ctBed, ctSign); floor1Group.add(ctGroup)
  const drRay = createAvatar('#0284c7', '📸 Dr. Ray', 'doctor'); drRay.group.position.set(-8.5, 0, -28.0); drRay.hitBox.userData = { interact: 'floor2_task', taskId: 'xray' }; clickablesByFloor[1].push(drRay.hitBox); floor1Group.add(drRay.group)

  const bossDesk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.98, 1.2), darkSlate); bossDesk.position.set(10.5, 0.49, -28.0)
  const bossSign = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.62), new THREE.MeshBasicMaterial({ map: makeSignTex('👑 Boss Sunny', 'Director Booth', '#134e4a', '#fde047') })); bossSign.position.set(10.5, 2.55, -33.5)
  floor1Group.add(bossDesk, bossSign)

  // Treatment Cluster: Surgery OR opening directly into 10-Bed ER Ward
  const surgFl = new THREE.Mesh(new THREE.BoxGeometry(13, 0.04, 16), new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.7 })); surgFl.position.set(-19.5, 0.02, 18.0)
  const orTbl = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.86, 2.5), inoxMat); orTbl.position.set(-19.5, 0.43, 18.0)
  const orLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.15, 10), new THREE.MeshBasicMaterial({ color: '#7dd3fc' })); orLamp.position.set(-19.5, 2.6, 18.0)
  const orSign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.68), new THREE.MeshBasicMaterial({ map: makeSignTex('🔪 Surgery OR', 'Direct to ER Ward', '#0f766e', '#ffffff') })); orSign.position.set(-13.2, 3.5, 18.0); orSign.rotation.y = Math.PI / 2
  ;[orTbl, orSign].forEach((m) => { m.userData = { interact: 'surgery_room' }; clickablesByFloor[1].push(m) })
  const surgDoc1 = createAvatar('#0284c7', '🔪 Dr. Marcus', 'doctor'); surgDoc1.group.position.set(-21.0, 0, 18.0); surgDoc1.group.rotation.y = Math.PI / 2
  const surgNurse = createAvatar('#ec4899', '👩‍⚕️ Nurse Zoe', 'nurse'); surgNurse.group.position.set(-18.0, 0, 18.0); surgNurse.group.rotation.y = -Math.PI / 2
  floor1Group.add(surgFl, orTbl, orLamp, orSign, surgDoc1.group, surgNurse.group)

  const wardDrink = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 1.1), new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.45 })); wardDrink.position.set(11.6, 1.2, 18.0); wardDrink.userData = { interact: 'ward_vending' }; clickablesByFloor[1].push(wardDrink); floor1Group.add(wardDrink)
  const wardBedMeshes = new Map(), bedGeo = new THREE.BoxGeometry(1.62, 0.52, 2.4), blkGeo = new THREE.BoxGeometry(1.65, 0.15, 1.45), hdGeo = new THREE.SphereGeometry(0.25, 10, 10)
  WARD_BED_POSITIONS.forEach((bp) => {
    const bg = new THREE.Group(); bg.position.set(bp.x, 0, bp.z); if (bp.bed > 5) bg.rotation.y = Math.PI
    const fr = new THREE.Mesh(bedGeo, wallWhite); fr.position.y = 0.34
    const bl = new THREE.Mesh(blkGeo, mintAccent); bl.position.set(0, 0.64, 0.35)
    const occHead = new THREE.Mesh(hdGeo, SHARED_MATS.skin); occHead.position.set(0, 0.9, -0.72)
    const occGroup = new THREE.Group(); occGroup.add(occHead)
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 2.7), SHARED_MATS.hit); hit.position.y = 0.75; hit.userData = { interact: 'ward_bed', bed: bp.bed }; clickablesByFloor[1].push(hit)
    const bedTag = makeTextSprite(`🛏️ #${bp.bed}`, 'rgba(255,255,255,0.94)', '#0f172a', 0.30); bedTag.sprite.position.set(0, 1.95, 0)
    const reqTag = makeTextSprite('', 'rgba(15,118,110,0.92)', '#fef08a', 0.28); reqTag.sprite.position.set(0, 2.38, 0); reqTag.sprite.visible = false
    bg.add(fr, bl, occGroup, hit, bedTag.sprite, reqTag.sprite); floor1Group.add(bg)
    wardBedMeshes.set(bp.bed, { group: bg, occGroup, occHead, bedTag, reqTag, bp, hp: 50, dischargedUntil: 0 })
  })
  const erNurse1 = createAvatar('#ec4899', '👩‍⚕️ Nurse Bella', 'nurse'); erNurse1.group.position.set(-4.0, 0, 18.0)
  const erDoc = createAvatar('#0d9488', '🩺 Dr. Ethan', 'doctor'); erDoc.group.position.set(4.0, 0, 18.0)
  floor1Group.add(erNurse1.group, erDoc.group)

  // Living Cluster: Canteen adjacent to ER Ward + Separate Gym (East)
  const cCounter = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.0, 1.5), wallMint); cCounter.position.set(0, 0.5, 35.6); cCounter.userData = { interact: 'canteen' }
  const cSign = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.8), new THREE.MeshBasicMaterial({ map: makeSignTex('🍽️ SunnyCare Canteen', 'Daily Menu & Trays', '#ea580c', '#ffffff') })); cSign.position.set(0, 3.1, 37.5); cSign.rotation.y = Math.PI; cSign.userData = { interact: 'canteen' }
  const chefNpc = createAvatar('#ffffff', '👨‍🍳 Chef Sunny', 'chef', { interact: 'canteen' }); chefNpc.group.position.set(0, 0, 36.8); chefNpc.group.rotation.y = Math.PI
  clickablesByFloor[1].push(cCounter, cSign, chefNpc.hitBox); floor1Group.add(cCounter, cSign, chefNpc.group)
  const canteenTableMeshes = new Map(), tblGeo = new THREE.CylinderGeometry(0.92, 0.92, 0.08, 12)
  CANTEEN_TABLES_6.forEach((tb) => {
    const dg = new THREE.Group(); dg.position.set(tb.x, 0, tb.z)
    const top = new THREE.Mesh(tblGeo, inoxMat); top.position.y = 0.76
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 0.74, 8), darkSlate); leg.position.y = 0.37
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.05, 8), wallWhite); plate.position.set(0, 0.83, 0.28); plate.visible = false
    top.userData = { interact: 'canteen_table', tableId: tb.id, tableX: tb.x, tableZ: tb.z, seatX: tb.x - 1.15, seatZ: tb.z }; clickablesByFloor[1].push(top)
    dg.add(top, leg, plate); floor1Group.add(dg); canteenTableMeshes.set(tb.id, { group: dg, plate })
  })

  const gymMat = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.04, 25.0), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.9 })); gymMat.position.set(20.0, 0.02, 23.0)
  const gymSign = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.7), new THREE.MeshBasicMaterial({ map: makeSignTex('🏋️ SunnyCare Gym', '10 Machines · +5 XP', '#0f766e', '#fde047') })); gymSign.position.set(14.2, 3.5, 18.0); gymSign.rotation.y = -Math.PI / 2
  floor1Group.add(gymMat, gymSign)
  const gymLabels = []
  GYM_MACHINES_10.forEach((gm, idx) => {
    const gx = gm.x >= 14 ? gm.x : (idx < 5 ? 17.2 : 22.8)
    const gz = gm.x >= 14 ? gm.z : (13.0 + (idx % 5) * 4.8)
    const g = new THREE.Group(); g.position.set(gx, 0, gz)
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.62, 1.5), inoxMat); base.position.y = 0.31
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 1.05), mintAccent); pad.position.y = 0.72
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.8), SHARED_MATS.hit); hit.position.y = 0.85; hit.userData = { interact: 'gym', gymId: gm.id }; clickablesByFloor[1].push(hit)
    const lbl = makeTextSprite(`${gm.icon} ${gm.en}`, 'rgba(15,23,42,0.88)', '#fde047', 0.28); lbl.sprite.position.set(0, 1.85, 0)
    g.add(base, pad, hit, lbl.sprite); floor1Group.add(g); gymLabels.push({ gm, x: gx, z: gz, lbl })
  })

  // Compact Meadowview Ln City View (1 main road + 4 attractive houses)
  const cityGrass = new THREE.Mesh(new THREE.BoxGeometry(28, 0.24, 76), new THREE.MeshStandardMaterial({ color: '#86efac', roughness: 0.95 })); cityGrass.position.set(41.0, -0.18, 0); cityGrass.name = 'walkable-1f'; walkableByFloor[1].push(cityGrass)
  const cityRoad = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.06, 72), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.88 })); cityRoad.position.set(34.5, 0.01, 0); cityRoad.name = 'walkable-1f'; walkableByFloor[1].push(cityRoad)
  floor1Group.add(cityGrass, cityRoad)
  const roofMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.88 })
  MEADOWVIEW_HOUSES.forEach((h) => {
    const hg = new THREE.Group(); hg.position.set(h.x, 0, h.z); hg.rotation.y = h.rotY
    const bd = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.0, 8.8), new THREE.MeshStandardMaterial({ color: h.brick, roughness: 0.82 })); bd.position.y = 2.0
    const rf = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.5, 4), roofMat); rf.position.y = 5.2; rf.rotation.y = Math.PI / 4
    const pr = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.6, 1.3), new THREE.MeshStandardMaterial({ color: h.stone, roughness: 0.8 })); pr.position.set(0, 1.3, 4.9)
    bd.userData = { interact: 'house_lot', lotId: h.id, addr: h.addr, price: h.price, style: h.style }; clickablesByFloor[1].push(bd)
    hg.add(bd, rf, pr); floor1Group.add(hg)
  })

  // ==================== 2F: MATERNITY <-> DIRECT GLASS ARCHWAY TO NICU + GRAND SPA ====================
  const f2Floor = new THREE.Mesh(new THREE.BoxGeometry(52, 0.3, 44), new THREE.MeshStandardMaterial({ map: makeTileTex('#fdf2f8', '#f5d0fe', '#f0fdfa', 18, 16), roughness: 0.78 })); f2Floor.position.set(0, -0.15, -2); f2Floor.name = 'walkable-2f'
  floor2Group.add(f2Floor); walkableByFloor[2].push(f2Floor); addGlassElevator(floor2Group, 2)
  const f2DivN = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.8, 8.0), glassMat); f2DivN.position.set(0, 1.9, -16.0)
  const f2DivS = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.8, 6.0), glassMat); f2DivS.position.set(0, 1.9, 1.0)
  const f2MatSg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.72), new THREE.MeshBasicMaterial({ map: makeSignTex('🤰 2F Maternity', 'Direct to NICU →', '#db2777', '#ffffff') })); f2MatSg.position.set(-12.0, 3.7, -20.5)
  const f2NicuSg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.72), new THREE.MeshBasicMaterial({ map: makeSignTex('👶 2F Newborn NICU', 'Dynamic Cribs', '#ec4899', '#ffffff') })); f2NicuSg.position.set(12.0, 3.7, -20.5)
  floor2Group.add(f2DivN, f2DivS, f2MatSg, f2NicuSg)
  ;[[-18, -14], [-10, -14], [-18, -4], [-10, -4]].forEach(([bx, bz], i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.62, 1.4), new THREE.MeshStandardMaterial({ color: '#fbcfe8' })); b.position.set(bx, 0.32, bz); b.userData = { interact: 'maternity_room', bedIdx: i + 1 }; clickablesByFloor[2].push(b); floor2Group.add(b)
  })
  const matDoc = createAvatar('#0284c7', '🩺 Dr. Sophia', 'doctor', { interact: 'maternity_room' }); matDoc.group.position.set(-11.8, 0, -8.5)
  const matNurse = createAvatar('#ec4899', '👶 Nurse Hannah', 'nurse', { interact: 'baby_parade_cheer' }); matNurse.group.position.set(-9.5, 0, -8.0)
  const babyGroup = new THREE.Group(), babyWrapMat = new THREE.MeshStandardMaterial({ color: '#f9a8d4' })
  const babyWrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.26, 4, 6), babyWrapMat); babyWrap.rotation.z = Math.PI / 2
  const babyHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), SHARED_MATS.skin); babyHead.position.set(0.19, 0.04, 0)
  babyGroup.add(babyWrap, babyHead); babyGroup.visible = false
  clickablesByFloor[2].push(matDoc.hitBox, matNurse.hitBox); floor2Group.add(matDoc.group, matNurse.group, babyGroup)

  const nurserySlots = []
  for (let i = 0; i < 8; i++) {
    const col = i % 4, row = Math.floor(i / 4), cx = 7.0 + col * 3.8, cz = row === 0 ? -14.0 : -4.0
    const cg = new THREE.Group(); cg.position.set(cx, 0, cz)
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.62, 1.45), new THREE.MeshStandardMaterial({ color: '#fef3c7' })); box.position.y = 0.44
    const occ = i % 2 === 0, swMat = new THREE.MeshStandardMaterial({ color: i % 3 === 0 ? '#93c5fd' : '#f9a8d4' }), bGrp = new THREE.Group()
    const sw = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.24, 4, 6), swMat); sw.rotation.x = Math.PI / 2; sw.position.set(0, 0.8, 0); bGrp.add(sw); bGrp.visible = occ
    box.userData = { interact: 'nursery_room' }; clickablesByFloor[2].push(box); cg.add(box, bGrp); floor2Group.add(cg)
    nurserySlots.push({ x: cx, z: cz, standX: cx, standZ: cz + (row === 0 ? 1.5 : -1.5), occupied: occ, babyGrp: bGrp, swMat, dischargeAt: performance.now() + 34000 + i * 7500 })
  }
  const nursNurse = createAvatar('#f472b6', '👶 Nurse Clara', 'nurse', { interact: 'nursery_room' }); nursNurse.group.position.set(12.0, 0, -9.0); clickablesByFloor[2].push(nursNurse.hitBox); floor2Group.add(nursNurse.group)

  const spaFl = new THREE.Mesh(new THREE.BoxGeometry(48, 0.04, 13.5), new THREE.MeshStandardMaterial({ color: '#ccfbf1', roughness: 0.72 })); spaFl.position.set(0, 0.02, 12.5)
  const saunaRoom = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.9, 5.2), woodWarm); saunaRoom.position.set(-19.5, 1.45, 14.5); saunaRoom.userData = { interact: 'bathhouse' }; clickablesByFloor[2].push(saunaRoom)
  floor2Group.add(spaFl, saunaRoom)
  ;[[-11.5, 14.0], [-6.5, 14.0]].forEach(([tx, tz], i) => {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.8, 0.82, 14), woodWarm); rim.position.set(tx, 0.41, tz)
    const wat = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.74, 14), new THREE.MeshStandardMaterial({ color: '#22d3ee', transparent: true, opacity: 0.82 })); wat.position.set(tx, 0.43, tz)
    wat.userData = { interact: 'spa_tub', tub: i + 1, tubX: tx, tubZ: tz }; clickablesByFloor[2].push(wat); floor2Group.add(rim, wat)
  })
  const spaDocs = []
  for (let i = 0; i < 6; i++) {
    const mx = 0.0 + (i % 3) * 5.2, mz = i < 3 ? 10.5 : 15.5
    const bd = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.58, 0.96), wallWhite); bd.position.set(mx, 0.29, mz); bd.userData = { interact: 'spa_massage_bed', bedId: i + 1, bedX: mx, bedZ: mz }; clickablesByFloor[2].push(bd); floor2Group.add(bd)
  }
  const spaDoc1 = createAvatar('#0d9488', '💆 Dr. Zen', 'doctor', { interact: 'spa_massage_bed', bedX: 5.2, bedZ: 10.5 }); spaDoc1.group.position.set(5.2, 0, 13.0)
  const spaLkr = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.1, 4.8), woodWarm); spaLkr.position.set(22.5, 1.05, 13.0); spaLkr.userData = { interact: 'spa_locker', lockerZ: 13.0 }
  clickablesByFloor[2].push(spaLkr, spaDoc1.hitBox); floor2Group.add(spaDoc1.group, spaLkr); spaDocs.push({ av: spaDoc1, targetX: null, targetZ: null, massageUntil: 0 })

  // ==================== 3F: KIDS ZONE + GROUP KARAOKE + IMAX CINEMA & POPCORN ====================
  const f3Floor = new THREE.Mesh(new THREE.BoxGeometry(52, 0.3, 44), new THREE.MeshStandardMaterial({ map: makeTileTex('#f8fafc', '#e2e8f0', '#fef9c3', 18, 16), roughness: 0.78 })); f3Floor.position.set(0, -0.15, -2); f3Floor.name = 'walkable-3f'
  floor3Group.add(f3Floor); walkableByFloor[3].push(f3Floor); addGlassElevator(floor3Group, 3)
  const kidsSlide = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.75, 2.8), new THREE.MeshStandardMaterial({ color: '#f472b6' })); kidsSlide.position.set(-19.5, 0.88, -12.0)
  const kidsTramp = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.42, 14), new THREE.MeshStandardMaterial({ color: '#22c55e' })); kidsTramp.position.set(-14.0, 0.21, -6.0)
  const kidsCar = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 2.2, 12), new THREE.MeshStandardMaterial({ color: '#facc15' })); kidsCar.position.set(-19.5, 1.1, 1.5)
  ;[kidsSlide, kidsTramp, kidsCar].forEach((m) => { m.userData = { interact: 'kids_zone' }; clickablesByFloor[3].push(m) }); floor3Group.add(kidsSlide, kidsTramp, kidsCar)
  const kidsPlayNpcs = [{ name: '🧒 Mimi', color: '#f472b6', x: -14.0, z: -6.0 }, { name: '🧒 Tom', color: '#38bdf8', x: -16.5, z: -1.5 }, { name: '🧒 Bean', color: '#facc15', x: -12.5, z: 2.0 }].map((k) => {
    const av = createAvatar(k.color, k.name, 'npc', { interact: 'kid_npc', kidName: k.name }); av.group.scale.set(0.76, 0.76, 0.76); av.group.position.set(k.x, 0, k.z)
    clickablesByFloor[3].push(av.hitBox, av.body, av.head, av.nameTag.sprite); floor3Group.add(av.group); return { ...k, av, cryingUntil: 0, celebrateUntil: 0 }
  })

  const karFl = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.04, 28.0), new THREE.MeshStandardMaterial({ color: '#2e1065' })); karFl.position.set(0, 0.02, -3.0)
  const karStage = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.4, 4.4), new THREE.MeshStandardMaterial({ color: '#6d28d9', emissive: '#7c3aed', emissiveIntensity: 0.35 })); karStage.position.set(0, 0.2, -13.5); karStage.userData = { interact: 'karaoke_stage' }
  const karScr = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2.9), new THREE.MeshBasicMaterial({ map: makeSignTex('🎤 Group Karaoke', 'Tap Stage to Sing!', '#1e1b4b', '#fde047', '#5eead4') })); karScr.position.set(0, 2.75, -16.5); karScr.userData = { interact: 'karaoke_stage' }
  const discoBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.1, emissive: '#a855f7', emissiveIntensity: 0.4 })); discoBall.position.set(0, 4.3, -7.0)
  const karNpc1 = createAvatar('#f472b6', '🎤 DJ Nova', 'npc', { interact: 'karaoke_stage' }); karNpc1.group.position.set(-2.0, 0.4, -13.0)
  const karNpc2 = createAvatar('#38bdf8', '🎤 Kaito', 'npc', { interact: 'karaoke_stage' }); karNpc2.group.position.set(2.0, 0.4, -13.0)
  clickablesByFloor[3].push(karStage, karScr); floor3Group.add(karFl, karStage, karScr, discoBall, karNpc1.group, karNpc2.group)

  const cinFl = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.04, 28.0), new THREE.MeshStandardMaterial({ color: '#1e1b2e' })); cinFl.position.set(16.0, 0.02, -3.0)
  const imaxScr = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 3.8), new THREE.MeshBasicMaterial({ map: makeSignTex('🎬 SunnyCare IMAX', 'Now Showing · Free Popcorn!', '#0f172a', '#fde047', '#93c5fd') })); imaxScr.position.set(16.0, 2.75, -16.2)
  const velvet = new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.72 })
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const sx = 11.5 + c * 3.0, sz = -9.0 + r * 3.8; const st = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 0.95), velvet); st.position.set(sx, 0.31, sz); st.userData = { interact: 'cinema_seat', seatX: sx, seatZ: sz }; clickablesByFloor[3].push(st); floor3Group.add(st) }
  const popCnt = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 1.3), new THREE.MeshStandardMaterial({ color: '#dc2626' })); popCnt.position.set(CINEMA_POPCORN_POS.x, 0.52, CINEMA_POPCORN_POS.z); popCnt.userData = { interact: 'cinema_popcorn' }
  const popSg = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.62), new THREE.MeshBasicMaterial({ map: makeSignTex('🍿 Free Popcorn', 'Tap Counter', '#b45309', '#fef08a') })); popSg.position.set(CINEMA_POPCORN_POS.x, 2.1, CINEMA_POPCORN_POS.z); popSg.userData = { interact: 'cinema_popcorn' }
  clickablesByFloor[3].push(popCnt, popSg); floor3Group.add(cinFl, imaxScr, popCnt, popSg)

  // ==================== 4F: GRAND ANONYMOUS CHAPEL (18 REAL 3D CANDLES!) <-> GLASS DOOR TO ROOFTOP PET RESCUE ====================
  const f4ChFl = new THREE.Mesh(new THREE.BoxGeometry(27, 0.3, 40), new THREE.MeshStandardMaterial({ map: makeTileTex('#f5efe6', '#e2d5c3', '#efe5d6', 12, 16), roughness: 0.85 })); f4ChFl.position.set(-11.5, -0.15, -2); f4ChFl.name = 'walkable-4f'
  const f4RfFl = new THREE.Mesh(new THREE.BoxGeometry(25, 0.3, 40), new THREE.MeshStandardMaterial({ map: makeTileTex('#86efac', '#4ade80', '#bbf7d0', 12, 16), roughness: 0.92 })); f4RfFl.position.set(14.5, -0.15, -2); f4RfFl.name = 'walkable-4f'
  floor4Group.add(f4ChFl, f4RfFl); walkableByFloor[4].push(f4ChFl, f4RfFl); addGlassElevator(floor4Group, 4)

  const f4GlN = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.0, 15.0), glassMat); f4GlN.position.set(2.0, 2.0, -12.5)
  const f4GlS = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.0, 12.0), glassMat); f4GlS.position.set(2.0, 2.0, 11.0)
  const f4Arch = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.72), new THREE.MeshBasicMaterial({ map: makeSignTex('🐾 Rooftop Pet Rescue →', 'Glass Doorway', '#15803d', '#ffffff') })); f4Arch.position.set(1.85, 3.7, 0); f4Arch.rotation.y = -Math.PI / 2
  const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.5, roughness: 0.3, emissive: '#b45309', emissiveIntensity: 0.25 })
  const altar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.05, 1.4), woodWarm); altar.position.set(-11.0, 0.52, -16.8); altar.userData = { interact: 'chapel' }
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 0.2), goldMat); crossV.position.set(-11.0, 3.5, -19.5)
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.3, 0.2), goldMat); crossH.position.set(-11.0, 4.3, -19.5)
  const chSign = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.75), new THREE.MeshBasicMaterial({ map: makeSignTex('🙏 Grand Chapel · Anonymous Wishes', 'Light 3D Candle & Boost Flame', '#78350f', '#fef3c7') })); chSign.position.set(-11.0, 5.2, -19.2); chSign.userData = { interact: 'chapel' }
  const candleStand = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.8, 1.5), inoxMat); candleStand.position.set(-11.0, 0.4, -12.0); candleStand.userData = { interact: 'chapel' }
  clickablesByFloor[4].push(altar, chSign, candleStand); floor4Group.add(f4GlN, f4GlS, f4Arch, altar, crossV, crossH, chSign, candleStand)
  CHAPEL_PEW_SEATS.forEach((ps) => { const pw = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.48, 0.82), woodWarm); pw.position.set(ps.x, 0.24, ps.z); pw.userData = { interact: 'chapel_pew', seatX: ps.x, seatZ: ps.z }; clickablesByFloor[4].push(pw); floor4Group.add(pw) })

  const chapelCandleSlots = [], waxMat = new THREE.MeshStandardMaterial({ color: '#fef9c3' })
  for (let i = 0; i < 18; i++) {
    const cx = -14.2 + (i % 9) * 0.8, cz = -12.35 + Math.floor(i / 9) * 0.7
    const cg = new THREE.Group(); cg.position.set(cx, 0.8, cz)
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.42, 8), waxMat); wax.position.y = 0.21
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 6), new THREE.MeshBasicMaterial({ color: '#fbbf24' })); flame.position.y = 0.55
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.36 })); halo.position.y = 0.54
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.85, 6), SHARED_MATS.hit); hit.position.y = 0.42; hit.userData = { interact: 'chapel_candle', slotIdx: i, prayerId: '', cx, cz }
    clickablesByFloor[4].push(hit); cg.add(wax, flame, halo, hit); cg.visible = false; floor4Group.add(cg)
    chapelCandleSlots.push({ grp: cg, flame, halo, hit, prayerId: '', candles: 1, x: cx, z: cz })
  }
  const f4Light = new THREE.PointLight('#fbbf24', 1.3, 22); f4Light.position.set(-11.0, 2.8, -12.0); floor4Group.add(f4Light)
  function syncChapelCandles3D(prayers = []) {
    const list = Array.isArray(prayers) ? prayers.slice(0, 18) : []
    chapelCandleSlots.forEach((sl, idx) => {
      const pr = list[idx]
      if (!pr) { sl.grp.visible = false; sl.prayerId = ''; sl.hit.userData.prayerId = ''; return }
      sl.grp.visible = true; sl.prayerId = pr.id; sl.candles = Math.max(1, Number(pr.candles || 1))
      sl.hit.userData = { interact: 'chapel_candle', slotIdx: idx, prayerId: pr.id, prayerText: pr.text, candles: sl.candles, cx: sl.x, cz: sl.z }
      const b = Math.min(2.4, 0.95 + (sl.candles - 1) * 0.28)
      sl.flame.scale.set(b * 0.9, b * 1.15, b * 0.9); sl.halo.scale.setScalar(b * 1.1)
    })
  }

  const f4Sign = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 0.8), new THREE.MeshBasicMaterial({ map: makeSignTex('🐾 4F Rooftop Pet Rescue', 'Heal & Feed 3x → Adopt Across 4 Floors!', '#15803d', '#ffffff') })); f4Sign.position.set(14.0, 2.7, -19.0); floor4Group.add(f4Sign)
  addPlant(floor4Group, 4.5, -17.5); addPlant(floor4Group, 23.0, -17.5); addBench(floor4Group, 14.0, 11.0, Math.PI, 3.8)
  const sickCycle = ['paw', 'fever', 'hungry', 'dirty']
  const rooftopPets = (Array.isArray(ROOFTOP_PETS_8) ? ROOFTOP_PETS_8 : []).map((raw, idx) => {
    const homeX = raw.homeX > 3 ? raw.homeX : (6.0 + (idx % 3) * 6.5)
    const homeZ = raw.homeX > 3 ? raw.homeZ : (-13.0 + Math.floor(idx / 3) * 8.5)
    const spec = { ...raw, homeX, homeZ, sickState: raw.sickState || sickCycle[idx % 4] }
    const pm = createPetMesh(spec, false); pm.group.position.set(homeX, 0, homeZ); floor4Group.add(pm.group)
    clickablesByFloor[4].push(pm.body, pm.head, pm.tag.sprite)
    return { ...pm, targetX: homeX, targetZ: homeZ, nextMoveAt: idx * 0.6 + 1.0, speed: spec.species === 'cat' ? 2.0 : 2.4, followPlayerUntil: 0 }
  })

  // Rising Hearts & Floating XP
  const floatingXps = []
  function spawnFloatingXp3D(x, y, z, text = '+5 XP ✨', color = '#fde047') {
    const sp = makeTextSprite(text, 'rgba(15,118,110,0.92)', color, 0.38); sp.sprite.position.set(x, y + 2.0, z); sp.sprite.renderOrder = 14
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

  // Smart Non-Spam NPC Greeter (idle > 8s in public zone, blocked in consult/chat/screening, <= 6 words, 60s cooldown!)
  const ambientNpcs = [
    { name: 'Maya', color: '#e98a6e', x: -3.5, z: 3.2, seated: true, wp: null },
    { name: 'Leo',  color: '#5b8fb9', x:  3.8, z: 3.2, seated: true, wp: null },
    { name: 'Ben',  color: '#f59e0b', x:  6.0, z: 5.5, seated: false, wp: [[6.0, 5.5], [-5.5, 5.5], [0.0, -3.5], [6.5, 1.0]] },
    { name: 'Hana', color: '#8b5cf6', x: -5.5, z: 29.0, seated: false, wp: [[-5.5, 29.0], [5.5, 29.0], [0.0, 32.0]] },
  ].map((def) => { const av = createAvatar(def.color, def.name, 'npc'); av.group.position.set(def.x, def.seated ? 0.2 : 0, def.z); floor1Group.add(av.group); return { ...def, avatar: av, wpIdx: 0 } })
  const smartGreeter = { lastAt: 0, active: null, until: 0, spoke: false, en: ['Hi! Lovely day at SunnyCare!', 'Welcome! Need warm tea?', 'Take it easy today, friend!', 'Glad to see you here!'], vi: ['Chào bạn! Hôm nay khỏe không?', 'Nghỉ ngơi chút cho thoải mái!', 'Rất vui gặp bạn ở đây!', 'Chúc bạn một ngày an lành!'] }

  function animateAmbientNpcs(dt, nowMs, t, playerCtx = null) {
    if (!floor1Group.visible) return
    if (playerCtx?.canSmartGreet && !smartGreeter.active && nowMs - smartGreeter.lastAt >= 60000) {
      const nearest = ambientNpcs.filter((n) => !n.seated).sort((a, b) => Math.hypot(a.avatar.group.position.x - playerCtx.x, a.avatar.group.position.z - playerCtx.z) - Math.hypot(b.avatar.group.position.x - playerCtx.x, b.avatar.group.position.z - playerCtx.z))[0]
      if (nearest && Math.hypot(nearest.avatar.group.position.x - playerCtx.x, nearest.avatar.group.position.z - playerCtx.z) < 16.0) {
        smartGreeter.active = nearest; smartGreeter.until = nowMs + 6500; smartGreeter.spoke = false; smartGreeter.lastAt = nowMs
      }
    }
    if (smartGreeter.active && (!playerCtx?.canSmartGreet || nowMs > smartGreeter.until)) { smartGreeter.active = null; smartGreeter.spoke = false }
    for (const npc of ambientNpcs) {
      if (smartGreeter.active === npc && playerCtx) {
        const dx = playerCtx.x - npc.avatar.group.position.x, dz = playerCtx.z - npc.avatar.group.position.z, d = Math.hypot(dx, dz)
        if (d > 2.3) { npc.avatar.group.position.x += (dx / d) * 2.2 * dt; npc.avatar.group.position.z += (dz / d) * 2.2 * dt; npc.avatar.group.rotation.y = Math.atan2(dx, dz); animateAvatarLocomotion(npc.avatar, true, 0, t) }
        else { npc.avatar.group.rotation.y = Math.atan2(dx, dz); animateAvatarLocomotion(npc.avatar, false, 0, t, 'highfive'); if (!smartGreeter.spoke) { smartGreeter.spoke = true; const p = activeLangForWorld === 'vi' ? smartGreeter.vi : smartGreeter.en; showAvatarShout(npc.avatar, p[Math.floor(Math.random() * p.length)], '', 3600) } }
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
      erNurse1.group.position.x = -5.5 + Math.sin(tSec * 0.45) * 4.0; animateAvatarLocomotion(erNurse1, true, 0, tSec)
      erDoc.group.position.x = 5.5 - Math.sin(tSec * 0.38) * 3.6; animateAvatarLocomotion(erDoc, true, 0, tSec + 1.2)
      drRay.group.position.x = -12.0 + Math.cos(tSec * 0.5) * 2.5; drRay.group.position.z = -28.0 + Math.sin(tSec * 0.5) * 1.6; animateAvatarLocomotion(drRay, true, 0, tSec + 2.0)
      wardBedMeshes.forEach((m) => { if (m.dischargedUntil && nowMs > m.dischargedUntil) { m.dischargedUntil = 0; m.occGroup.visible = true } })
    }
    if (floor2Group.visible) {
      matCycle.timer += dt
      if (matCycle.stage === 0) {
        babyGroup.visible = false; matNurse.group.position.set(-9.5, 0, -8.0); matNurse.group.rotation.y = -Math.PI / 2; animateAvatarLocomotion(matNurse, false, 0, tSec)
        if (matCycle.timer > 4.5) {
          let sl = nurserySlots.find((s) => !s.occupied)
          if (!sl) { sl = nurserySlots[0]; sl.occupied = false; sl.babyGrp.visible = false }
          matCycle.targetSlot = sl; matCycle.stage = 1; matCycle.timer = 0; matCycle.isGirl = !matCycle.isGirl
          babyWrapMat.color.set(matCycle.isGirl ? '#f9a8d4' : '#93c5fd'); babyGroup.visible = true
        }
      } else if (matCycle.stage === 1 && matCycle.targetSlot) {
        const tg = matCycle.targetSlot, dx = tg.standX - matNurse.group.position.x, dz = tg.standZ - matNurse.group.position.z, d = Math.hypot(dx, dz)
        if (d > 0.35) {
          matNurse.group.position.x += (dx / d) * 3.0 * dt; matNurse.group.position.z += (dz / d) * 3.0 * dt; matNurse.group.rotation.y = Math.atan2(dx, dz); animateAvatarLocomotion(matNurse, true, 0, tSec)
          babyGroup.position.set(matNurse.group.position.x + Math.sin(matNurse.group.rotation.y) * 0.45, 1.1, matNurse.group.position.z + Math.cos(matNurse.group.rotation.y) * 0.45)
        } else { babyGroup.visible = false; tg.occupied = true; tg.swMat.color.set(matCycle.isGirl ? '#f9a8d4' : '#93c5fd'); tg.babyGrp.visible = true; matCycle.stage = 2; matCycle.timer = 0 }
      } else {
        const dx = -9.5 - matNurse.group.position.x, dz = -8.0 - matNurse.group.position.z, d = Math.hypot(dx, dz)
        if (d > 0.35) { matNurse.group.position.x += (dx / d) * 3.0 * dt; matNurse.group.position.z += (dz / d) * 3.0 * dt; matNurse.group.rotation.y = Math.atan2(dx, dz); animateAvatarLocomotion(matNurse, true, 0, tSec) }
        else { matCycle.stage = 0; matCycle.timer = 0 }
      }
      const occ = nurserySlots.filter((s) => s.occupied)
      if (occ.length > 5) for (const s of occ) { if (nowMs > s.dischargeAt) { s.occupied = false; s.babyGrp.visible = false; s.dischargeAt = nowMs + 38000; break } }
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
    chapelCandleSlots.forEach((sl, i) => { if (!sl.grp.visible) return; sl.flame.position.y = 0.54 + Math.sin(tSec * 7 + i) * 0.015; sl.halo.material.opacity = 0.30 + Math.sin(tSec * 6 + i) * 0.08 })
    rooftopPets.forEach((p, idx) => {
      p.tail.rotation.z = Math.sin(tSec * 9 + idx) * 0.42
      if (p.healed && p.followPlayerUntil > nowMs && playerPos && playerPos.x > 2.5) {
        p.targetX = Math.max(3.5, Math.min(23.5, playerPos.x - 1.2 + (idx % 2) * 0.8)); p.targetZ = Math.max(-18.0, Math.min(12.0, playerPos.z + 1.0))
      } else if (tSec > p.nextMoveAt) {
        p.nextMoveAt = tSec + 2.6 + (idx % 4); const ang = (tSec * 1.1 + idx * 1.9) % (Math.PI * 2)
        p.targetX = Math.max(3.8, Math.min(23.8, p.petSpec.homeX + Math.cos(ang) * 2.4)); p.targetZ = Math.max(-18.0, Math.min(12.0, p.petSpec.homeZ + Math.sin(ang) * 2.4))
      }
      const dx = p.targetX - p.group.position.x, dz = p.targetZ - p.group.position.z, d = Math.hypot(dx, dz)
      if (d > 0.2) { const step = Math.min(d, p.speed * dt); p.group.position.x += (dx / d) * step; p.group.position.z += (dz / d) * step; p.group.rotation.y = Math.atan2(dx, dz); const sw = Math.sin(tSec * 12 + idx); p.rig.position.y = Math.abs(sw) * 0.07; p.legs[0].rotation.x = sw * 0.5; p.legs[3].rotation.x = sw * 0.5; p.legs[1].rotation.x = -sw * 0.5; p.legs[2].rotation.x = -sw * 0.5 }
      else p.rig.position.y *= 0.85
    })
  }

  // Distance-clamped, room-occluded nameplate controller (NO giant nameplates, NO wall-piercing!)
  const _wp = new THREE.Vector3()
  function updateProximityLabels(px, pz, camPos = null) {
    const rx = camPos ? camPos.x : px, rz = camPos ? camPos.z : pz
    const inL = activeFloorNum === 1 && px < -4 && pz < -8 && pz > -22
    const inR = activeFloorNum === 1 && px > 4 && pz < -8 && pz > -22
    const inCh = activeFloorNum === 4 && px <= 2
    for (const np of getAllNameplates()) {
      const sp = np.sprite; if (!sp?.parent || !np.lastKey || np.lastKey.startsWith('|')) continue
      let vis = true, cur = sp.parent; while (cur) { if (cur.visible === false) { vis = false; break } cur = cur.parent }
      if (!vis) continue
      sp.getWorldPosition(_wp)
      const dP = Math.hypot(_wp.x - px, _wp.z - pz), dC = Math.hypot(_wp.x - rx, _wp.z - rz)
      let occ = false
      if (activeFloorNum === 1) {
        if ((_wp.x < -4 && _wp.z < -8 && _wp.z > -22) !== inL && dP > 3.0) occ = true
        if ((_wp.x > 4 && _wp.z < -8 && _wp.z > -22) !== inR && dP > 3.0) occ = true
      } else if (activeFloorNum === 4 && (_wp.x <= 2) !== inCh && dP > 5.5) occ = true
      if (occ || dP > 13.5 || dC < 2.2) { sp.visible = false; continue }
      sp.visible = true
      const f = Math.max(0.35, Math.min(0.84, dC / 9.2))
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
    getRooftopPetPosition: (id) => { const f = rooftopPets.find((p) => p.petSpec.id === id); return f ? { x: f.group.position.x, z: f.group.position.z } : { x: 14, z: -2 } },
    setActiveFloor(f) { activeFloorNum = Math.max(1, Math.min(4, Number(f || 1))); floor1Group.visible = activeFloorNum === 1; floor2Group.visible = activeFloorNum === 2; floor3Group.visible = activeFloorNum === 3; floor4Group.visible = activeFloorNum === 4 },
    getActiveClickables: () => clickablesByFloor[activeFloorNum] || clickablesByFloor[1],
    getActiveWalkables: () => walkableByFloor[activeFloorNum] || walkableByFloor[1],
    clickables: clickablesByFloor[1], walkableFloors: walkableByFloor[1], lobbyFloor: f1Floor, rug, examFloor: f1Floor, deptDoors, deptDoctors,
    doorPivot: deptDoors.internal.pivot, aiDoctorAvatar: deptDoctors.internal.avatar,
    animateAiDoctor(activity, t) { new Set(Object.values(deptDoctors)).forEach((d) => { if (d.avatar.docHands) { const mv = activity === 'typing'; d.avatar.docHands.handL.position.y = mv ? 1.12 + Math.abs(Math.sin(t * 15)) * 0.08 : 1.06; d.avatar.docHands.handR.position.y = mv ? 1.12 + Math.abs(Math.cos(t * 15)) * 0.08 : 1.06; d.screenMat.emissive.set(mv ? '#2ecc71' : '#0d9488') } }) },
    animateDepartmentDoors(openSet, dt) { const seen = new Set(); Object.entries(deptDoors).forEach(([, o]) => { if (seen.has(o.pivot)) return; seen.add(o.pivot); const op = openSet && Object.entries(deptDoors).some(([id, x]) => x.pivot === o.pivot && openSet.has(id)); o.pivot.rotation.y += ((op ? (o.side === 'left' ? -Math.PI * 0.45 : Math.PI * 0.45) : 0) - o.pivot.rotation.y) * Math.min(1, dt * 6) }) },
    setPartitionWallFade() {}, applyHospitalExpansion() {}, updateWayfinder() {}, setCanteenUnlockedVisual() {}, updateCanteenMenuBoard() {}, setCinemaUnlockedVisual() {}, setPlayerLevelVisual() {},
    applyWorldLanguage(lang) { activeLangForWorld = lang === 'vi' ? 'vi' : 'en'; const vi = activeLangForWorld === 'vi'; updateSpriteText(recepNpc.nameTag, vi ? '💁‍♀️ Lễ Tân' : '💁‍♀️ Reception', 'rgba(236,72,153,0.9)', '#ffffff'); swapMap(dSign, makeSignTex(vi ? 'Lễ Tân · Lấy Số' : 'Reception · Check-In', '', '#0f766e', '#ffffff')); gymLabels.forEach(({ gm, lbl }) => updateSpriteText(lbl, `${gm.icon} ${vi ? gm.vi : gm.en}`, 'rgba(15,23,42,0.88)', '#fde047')) },
    syncWardBedsVisual(list) { if (!Array.isArray(list)) return; list.forEach((b) => { const m = wardBedMeshes.get(b.bed); if (m) updateSpriteText(m.bedTag, b.isRealUser ? `👤 #${b.ticketCode} ${b.nickname}` : `🛏️ #${b.bed} ${b.nickname}`, b.isRealUser ? 'rgba(232,93,86,0.92)' : 'rgba(255,255,255,0.94)', b.isRealUser ? '#ffffff' : '#0f172a') }) },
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
