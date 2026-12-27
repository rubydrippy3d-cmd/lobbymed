// SunnyCare Hospital 3D — V26 Step 3a1 Shared World Core (Sprites, Avatars, Camera, 4-Floor Coords, Pathfinding, Pets)
import * as THREE from 'three'
import { DEPARTMENTS_5 } from '/i18n.js?v=264'

const _allNameplates = []
export function getAllNameplates() { return _allNameplates }

function disposeAndSetMap(sprite, canvas) {
  const oldMap = sprite.material.map
  const tex = new THREE.CanvasTexture(canvas)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.colorSpace = THREE.SRGBColorSpace
  sprite.material.map = tex
  sprite.material.needsUpdate = true
  if (oldMap) oldMap.dispose()
  return tex
}

export function makeTextSprite(initialText, bg = 'rgba(255,255,255,0.95)', fg = '#0f172a', heightWorld = 0.34) {
  const mat = new THREE.SpriteMaterial({ transparent: true, depthTest: true, depthWrite: false })
  const sprite = new THREE.Sprite(mat)
  sprite.renderOrder = 4
  const obj = { sprite, heightWorld, baseW: heightWorld * 2.4, baseH: heightWorld, lastKey: '' }
  updateSpriteText(obj, initialText, bg, fg)
  _allNameplates.push(obj)
  return obj
}

export function updateSpriteText(obj, text, bg = 'rgba(255,255,255,0.95)', fg = '#0f172a') {
  const str = String(text || '').trim()
  const key = `${str}|${bg}|${fg}`
  if (obj.lastKey === key) return
  obj.lastKey = key
  if (!str) { obj.sprite.visible = false; return }
  const canvas = document.createElement('canvas')
  const tmp = canvas.getContext('2d')
  tmp.font = '700 30px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  const w = Math.max(170, Math.min(840, Math.ceil(tmp.measureText(str).width) + 56))
  const h = 84
  canvas.width = w; canvas.height = h
  const c2 = canvas.getContext('2d')
  c2.fillStyle = bg
  c2.beginPath(); c2.roundRect(6, 6, w - 12, h - 12, h / 2 - 6); c2.fill()
  c2.strokeStyle = 'rgba(15,23,42,0.14)'; c2.lineWidth = 3; c2.stroke()
  c2.fillStyle = fg
  c2.font = '700 30px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  c2.textAlign = 'center'; c2.textBaseline = 'middle'
  c2.fillText(str, w / 2, h / 2 + 1)
  disposeAndSetMap(obj.sprite, canvas)
  const clampedH = Math.min(0.36, obj.heightWorld)
  const clampedW = Math.min(2.1, clampedH * (w / h))
  obj.baseW = clampedW; obj.baseH = clampedH
  obj.sprite.scale.set(clampedW, clampedH, 1)
  obj.sprite.visible = true
}

export function makeShoutSprite() {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: true, depthWrite: false }))
  sprite.visible = false; sprite.renderOrder = 10
  return { sprite, hideTimer: null }
}

export function showAvatarShout(avatar, text, imageDataUrl, durationMs = 3200) {
  const sb = avatar?.shoutTag
  if (!sb) return
  clearTimeout(sb.hideTimer)
  const drawNow = (imgEl) => {
    const str = String(text || '').trim()
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const fontStr = '600 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    ctx.font = fontStr
    const lines = []
    if (str) {
      let cur = ''
      for (const word of str.split(/\s+/)) {
        const test = cur ? `${cur} ${word}` : word
        if (ctx.measureText(test).width > 265 && cur) { lines.push(cur); cur = word } else cur = test
      }
      if (cur) lines.push(cur)
    }
    const widest = lines.reduce((mx, ln) => Math.max(mx, Math.ceil(ctx.measureText(ln).width)), 0)
    const imgW = imgEl ? 170 : 0
    const imgH = imgEl ? Math.min(130, Math.round((imgEl.height / Math.max(1, imgEl.width)) * 170)) : 0
    const w = Math.max(120, lines.length ? Math.min(295, widest + 28) : 0, imgW + 24)
    const h = Math.max(38, (lines.length ? lines.length * 20 + 14 : 0) + (imgEl ? imgH + 12 : 0) + 8)
    canvas.width = w; canvas.height = h
    const c2 = canvas.getContext('2d')
    c2.fillStyle = 'rgba(255,255,255,0.96)'
    c2.beginPath(); c2.roundRect(4, 4, w - 8, h - 8, 13); c2.fill()
    c2.strokeStyle = '#2a9d8f'; c2.lineWidth = 2.5; c2.stroke()
    let curY = 10
    if (imgEl) {
      const ix = (w - imgW) / 2
      c2.save(); c2.beginPath(); c2.roundRect(ix, curY, imgW, imgH, 8); c2.clip()
      c2.drawImage(imgEl, ix, curY, imgW, imgH); c2.restore(); curY += imgH + 8
    }
    if (lines.length) {
      c2.fillStyle = '#0f172a'; c2.font = fontStr; c2.textAlign = 'center'; c2.textBaseline = 'middle'
      lines.forEach((ln, i) => c2.fillText(ln, w / 2, curY + 10 + i * 20, w - 16))
    }
    disposeAndSetMap(sb.sprite, canvas)
    const baseH = imgEl ? 1.1 : (0.22 + lines.length * 0.13)
    let worldW = baseH * (w / h), worldH = baseH
    if (worldW > 1.85) { worldH *= 1.85 / worldW; worldW = 1.85 }
    sb.sprite.scale.set(worldW, worldH, 1)
    sb.sprite.position.y = imgEl ? 3.05 : (2.68 + worldH * 0.45)
    sb.sprite.visible = true
    sb.hideTimer = setTimeout(() => { sb.sprite.visible = false }, durationMs)
  }
  if (imageDataUrl) { const img = new Image(); img.onload = () => drawNow(img); img.onerror = () => drawNow(null); img.src = imageDataUrl }
  else drawNow(null)
}

export function showLiveShoutCard(feedEl, nickname, text, imageDataUrl, isDirector = false) {
  if (!feedEl) return
  const card = document.createElement('div')
  card.className = 'shout-pop-card' + (isDirector ? ' is-director' : '')
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  card.innerHTML = `<div style="font-size:11px;font-weight:800;color:${isDirector ? '#134e4a' : '#64748b'};margin-bottom:3px;">${esc(nickname || 'Visitor')}</div>${imageDataUrl ? `<img src="${imageDataUrl}" alt="shared" style="max-width:185px;max-height:130px;border-radius:9px;display:block;margin-bottom:${text ? '5px' : '0'};" />` : ''}${text ? `<div style="font-size:13px;line-height:1.35;color:#0f172a;">${esc(text)}</div>` : ''}`
  feedEl.appendChild(card)
  while (feedEl.children.length > 4) feedEl.removeChild(feedEl.firstChild)
  setTimeout(() => { card.style.opacity = '0'; setTimeout(() => card.remove(), 250) }, 3100)
}

let sharedBandageTex = null
export function makeBandageSprite() {
  if (!sharedBandageTex) {
    const c = document.createElement('canvas'); c.width = 96; c.height = 96
    const ctx = c.getContext('2d')
    ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.beginPath(); ctx.arc(48, 48, 40, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#e85d56'; ctx.lineWidth = 6; ctx.stroke()
    ctx.font = '52px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🩹', 48, 52)
    sharedBandageTex = new THREE.CanvasTexture(c); sharedBandageTex.colorSpace = THREE.SRGBColorSpace
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedBandageTex, transparent: true, depthTest: true, depthWrite: false }))
  sp.scale.set(0.4, 0.4, 1); sp.visible = false; sp.renderOrder = 6
  return sp
}
const BANDAGE_OFFSETS = { head: [0, 2.0, 0.38], throat: [0, 1.52, 0.38], chest: [0, 1.22, 0.42], stomach: [0, 0.94, 0.42], back: [0, 1.04, -0.42], bottom: [0, 0.68, -0.44], limb: [0.44, 1.04, 0.12] }
export function applyBandage(av, zone) {
  if (!av?.bandage) return
  const pos = BANDAGE_OFFSETS[zone]
  if (!pos) { av.bandage.visible = false; av.bandageZone = 'none'; return }
  av.bandage.position.set(pos[0], pos[1], pos[2]); av.bandage.visible = true; av.bandageZone = zone
}

// Shared low-poly geometries & materials for mobile FPS budget
export const SHARED_MATS = {
  shadow: new THREE.MeshBasicMaterial({ color: '#0f172a', transparent: true, opacity: 0.16, depthWrite: false }),
  shoe: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7 }),
  skin: new THREE.MeshStandardMaterial({ color: '#f7d6bf', roughness: 0.58 }),
  eye: new THREE.MeshBasicMaterial({ color: '#1e293b' }),
  hit: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
}
const _geoShadow = new THREE.CircleGeometry(0.44, 12)
const _geoLeg = new THREE.CapsuleGeometry(0.12, 0.26, 4, 8)
const _geoBody = new THREE.CapsuleGeometry(0.35, 0.54, 5, 10)
const _geoArm = new THREE.CapsuleGeometry(0.1, 0.3, 4, 8)
const _geoHead = new THREE.SphereGeometry(0.33, 12, 12)
const _geoEye = new THREE.SphereGeometry(0.038, 6, 6)
const _geoHit = new THREE.CylinderGeometry(0.66, 0.66, 2.3, 8)

export function createAvatar(color, label, variant = 'patient', playerMeta = null) {
  const group = new THREE.Group(); group.userData.isCharacterRoot = true
  const rig = new THREE.Group(); group.add(rig)
  const isDoctor = variant === 'doctor', isDirector = variant === 'director', isChef = variant === 'chef', isNurse = variant === 'nurse'
  const coatColor = (isDoctor || isChef || isNurse) ? '#ffffff' : isDirector ? '#134e4a' : color

  const shadow = new THREE.Mesh(_geoShadow, SHARED_MATS.shadow); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; group.add(shadow)
  const leftLeg = new THREE.Mesh(_geoLeg, SHARED_MATS.shoe); leftLeg.position.set(-0.15, 0.24, 0)
  const rightLeg = new THREE.Mesh(_geoLeg, SHARED_MATS.shoe); rightLeg.position.set(0.15, 0.24, 0)
  const bodyMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.5 })
  const body = new THREE.Mesh(_geoBody, bodyMat); body.position.y = 0.98
  const leftArm = new THREE.Mesh(_geoArm, bodyMat); leftArm.position.set(-0.42, 1.02, 0)
  const rightArm = new THREE.Mesh(_geoArm, bodyMat); rightArm.position.set(0.42, 1.02, 0)
  const head = new THREE.Mesh(_geoHead, SHARED_MATS.skin); head.position.y = 1.72
  const eyeL = new THREE.Mesh(_geoEye, SHARED_MATS.eye); eyeL.position.set(-0.11, 1.76, 0.29)
  const eyeR = new THREE.Mesh(_geoEye, SHARED_MATS.eye); eyeR.position.set(0.11, 1.76, 0.29)
  if (playerMeta) { body.userData = { ...playerMeta }; head.userData = { ...playerMeta } }
  rig.add(leftLeg, rightLeg, body, head, eyeL, eyeR)
  if (!isDoctor) rig.add(leftArm, rightArm)

  const carryGroup = new THREE.Group()
  const trayPlate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.42), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.5, roughness: 0.3 }))
  const trayCup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.2, 8), new THREE.MeshStandardMaterial({ color: '#2a9d8f' })); trayCup.position.set(-0.13, 0.12, 0)
  const trayBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.085, 0.11, 8), new THREE.MeshStandardMaterial({ color: '#f4a261' })); trayBowl.position.set(0.13, 0.08, 0)
  carryGroup.add(trayPlate, trayCup, trayBowl); carryGroup.position.set(0, 1.02, 0.6); carryGroup.visible = false; rig.add(carryGroup)

  const lv4Star = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35 }))
  lv4Star.position.set(0, 2.14, 0); lv4Star.visible = false; rig.add(lv4Star)

  let stethoscope = null, docHands = null
  if (isDoctor) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.07), new THREE.MeshStandardMaterial({ color: color || '#2a9d8f' })); tie.position.set(0, 1.18, 0.35)
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), SHARED_MATS.skin); handL.position.set(-0.23, 1.08, 0.52)
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), SHARED_MATS.skin); handR.position.set(0.23, 1.08, 0.52)
    rig.add(tie, handL, handR); docHands = { handL, handR }
    const stGroup = new THREE.Group(), earGroup = new THREE.Group(); earGroup.visible = false
    const chestTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 6), SHARED_MATS.shoe); chestTube.position.set(0.17, 1.2, 0.33)
    const chestPiece = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 8), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.7 })); chestPiece.rotation.x = Math.PI / 2; chestPiece.position.set(0.17, 1.05, 0.4)
    stGroup.add(earGroup, chestTube, chestPiece); rig.add(stGroup)
    stethoscope = { group: stGroup, earGroup, chestTube, chestPiece }
  } else if (isDirector) {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.14, 6), new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.4 })); crown.position.set(0, 2.08, 0); rig.add(crown)
  } else if (isChef) {
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.32, 8), new THREE.MeshStandardMaterial({ color: '#ffffff' })); hat.position.set(0, 2.12, 0); rig.add(hat)
  } else if (isNurse) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.2), new THREE.MeshStandardMaterial({ color: '#ffffff' })); cap.position.set(0, 2.06, 0.04)
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), new THREE.MeshBasicMaterial({ color: '#2a9d8f' })); cross.position.set(0, 2.06, 0.15)
    rig.add(cap, cross)
  }

  const tagBg = isDoctor ? 'rgba(13,148,136,0.92)' : isDirector ? 'rgba(19,78,74,0.94)' : isChef ? 'rgba(217,119,6,0.92)' : isNurse ? 'rgba(236,72,153,0.9)' : 'rgba(255,255,255,0.94)'
  const tagFg = (isDoctor || isDirector || isChef || isNurse) ? '#ffffff' : '#0f172a'
  const nameTag = makeTextSprite(label, tagBg, tagFg, 0.32); nameTag.sprite.position.set(0, isDirector || isChef ? 2.44 : 2.32, 0); rig.add(nameTag.sprite)
  const emoteTag = makeTextSprite('', 'rgba(15,23,42,0.9)', '#fde047', 0.34); emoteTag.sprite.position.set(0, 2.74, 0); emoteTag.sprite.visible = false; rig.add(emoteTag.sprite)
  const shoutTag = makeShoutSprite(); shoutTag.sprite.position.set(0, 2.86, 0); rig.add(shoutTag.sprite)
  const bandage = makeBandageSprite(); rig.add(bandage)
  const hitBox = new THREE.Mesh(_geoHit, SHARED_MATS.hit); hitBox.position.y = 1.15
  if (playerMeta && typeof playerMeta === 'object') { hitBox.userData = { ...playerMeta }; nameTag.sprite.userData = { ...playerMeta } }
  group.add(hitBox)
  const uniformGrp = new THREE.Group(); uniformGrp.visible = false; rig.add(uniformGrp)

  return { group, rig, shadow, body, head, hitBox, leftLeg, rightLeg, leftArm, rightArm, bodyMat, nameTag, emoteTag, shoutTag, bandage, stethoscope, docHands, carryGroup, trayBowl, lv4Star, uniformGrp, bandageZone: 'none' }
}

let _pyjamaTex = null
function getPyjamaTex() {
  if (_pyjamaTex) return _pyjamaTex
  const c = document.createElement('canvas'); c.width = 128; c.height = 128
  const ctx = c.getContext('2d'); ctx.fillStyle = '#d1fae5'; ctx.fillRect(0, 0, 128, 128)
  ctx.fillStyle = '#ffffff'; for (let x = 0; x < 128; x += 16) ctx.fillRect(x, 0, 5, 128)
  _pyjamaTex = new THREE.CanvasTexture(c); _pyjamaTex.colorSpace = THREE.SRGBColorSpace; _pyjamaTex.wrapS = _pyjamaTex.wrapT = THREE.RepeatWrapping
  return _pyjamaTex
}
export function setAvatarUniform(av, on, orig = '#2a9d8f') {
  if (!av) return
  av.isWearingUniform = Boolean(on)
  if (av.uniformGrp) av.uniformGrp.visible = av.isWearingUniform
  const mat = av.bodyMat || av.body?.material
  if (mat) { mat.map = av.isWearingUniform ? getPyjamaTex() : null; mat.color.set(av.isWearingUniform ? '#ffffff' : (orig || '#2a9d8f')); mat.needsUpdate = true }
}
export function setAvatarCosmetics(av, opts = {}) {
  if (!av) return
  if (!av.isWearingUniform && av.body?.material) {
    if (opts.labCoat) av.body.material.color.set('#ffffff')
    else if (opts.baseColor) av.body.material.color.set(opts.baseColor)
  }
  if (!av.crownMesh && opts.starCrown) {
    const cr = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.2, 5), new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.6 })); cr.position.set(0, 1.95, 0); av.rig.add(cr); av.crownMesh = cr
  }
  if (av.crownMesh) av.crownMesh.visible = Boolean(opts.starCrown)
}
export function setAvatarCarry(av, mode) {
  if (!av?.carryGroup) return
  av.carryGroup.visible = Boolean(mode)
  if (av.trayBowl) av.trayBowl.visible = mode === 'food'
}

export function animateAvatarLocomotion(av, isMoving, jumpY, t, anim = '') {
  if (!av?.rig) return
  if (anim === 'crouch_heal') {
    av.rig.position.y = -0.32; av.rig.rotation.x = 0.42
    if (av.leftArm) av.leftArm.rotation.x = -1.1 + Math.sin(t * 7) * 0.2
    if (av.rightArm) av.rightArm.rotation.x = -1.1 - Math.sin(t * 7) * 0.2
    return
  }
  if (anim === 'pray_bow') {
    av.rig.position.y = -0.14; av.rig.rotation.x = 0.34
    if (av.leftArm) { av.leftArm.rotation.x = -1.0; av.leftArm.rotation.z = -0.32 }
    if (av.rightArm) { av.rightArm.rotation.x = -1.0; av.rightArm.rotation.z = 0.32 }
    return
  }
  av.rig.rotation.x = 0
  if (anim) {
    if (anim === 'eat') { av.rightArm.rotation.x = -0.95 - Math.max(0, Math.sin(t * 6.5)) * 0.55; av.leftArm.rotation.x = -0.45; return }
    if (anim === 'jump_joy') { av.rig.position.y = Math.abs(Math.sin(t * 8)) * 0.45; av.leftArm.rotation.x = -2.3; av.rightArm.rotation.x = -2.3; return }
    if (anim === 'highfive') { av.rig.position.y = Math.abs(Math.sin(t * 6)) * 0.14; av.rightArm.rotation.x = -2.25; av.leftArm.rotation.x = -0.15; return }
    if (anim === 'run' || anim === 'cycle' || anim === 'row') { const s = Math.sin(t * 14); av.rig.position.y = Math.abs(s) * 0.11; av.leftLeg.rotation.x = s * 0.7; av.rightLeg.rotation.x = -s * 0.7; return }
    if (anim === 'box') { const p = Math.sin(t * 10); av.leftArm.rotation.x = p > 0 ? -1.4 : -0.45; av.rightArm.rotation.x = p < 0 ? -1.4 : -0.45; return }
    if (anim === 'pullup') { av.rig.position.y = 0.45 + Math.sin(t * 5) * 0.25; av.leftArm.rotation.x = -2.7; av.rightArm.rotation.x = -2.7; return }
    if (anim === 'yoga') { av.rig.position.y = -0.15; av.leftArm.rotation.z = 1.0; av.rightArm.rotation.z = -1.0; return }
    av.rig.position.y = Math.abs(Math.sin(t * 6)) * 0.2; return
  }
  av.leftArm.rotation.z = 0; av.rightArm.rotation.z = 0; av.rig.rotation.z = 0
  if (jumpY > 0.02) { av.rig.position.y = jumpY; av.leftLeg.rotation.x = 0.4; av.rightLeg.rotation.x = -0.3 }
  else if (isMoving) {
    const sw = Math.sin(t * 12); av.rig.position.y = Math.abs(sw) * 0.09
    av.leftLeg.rotation.x = sw * 0.58; av.rightLeg.rotation.x = -sw * 0.58
    av.leftArm.rotation.x = av.carryGroup?.visible ? -0.85 : -sw * 0.5
    av.rightArm.rotation.x = av.carryGroup?.visible ? -0.85 : sw * 0.5
  } else {
    av.rig.position.y += (0 - av.rig.position.y) * 0.22; av.leftLeg.rotation.x *= 0.8; av.rightLeg.rotation.x *= 0.8
    if (av.carryGroup?.visible) { av.leftArm.rotation.x = -0.85; av.rightArm.rotation.x = -0.85 }
    else { av.leftArm.rotation.x *= 0.8; av.rightArm.rotation.x *= 0.8 }
  }
}

export function createOrbitCameraController(domElement, { initialYaw = 0, initialPitch = 0.38, initialDistance = 8.8, minDistance = 4.0, maxDistance = 95.0, onShortClick } = {}) {
  const state = { yaw: initialYaw, pitch: initialPitch, povMode: false, editMode: false, povPitch: -0.05, distance: initialDistance, minDistance, maxDistance, lookX: null, lookY: null, lookZ: null, dragging: false, movedPx: 0, lastX: 0, lastY: 0 }
  domElement.style.cursor = 'grab'; domElement.style.touchAction = 'none'
  domElement.addEventListener('pointerdown', (e) => { if (state.editMode || e.pointerType === 'touch' || (e.button !== 0 && e.button !== 2)) return; state.dragging = true; state.movedPx = 0; state.lastX = e.clientX; state.lastY = e.clientY; domElement.style.cursor = 'grabbing' })
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !state.dragging) return
    const dx = e.clientX - state.lastX, dy = e.clientY - state.lastY; state.lastX = e.clientX; state.lastY = e.clientY; state.movedPx += Math.hypot(dx, dy)
    if (state.movedPx > 4) { state.yaw -= dx * 0.0062; if (state.povMode) state.povPitch = Math.max(-0.55, Math.min(0.45, state.povPitch - dy * 0.0045)); else state.pitch = Math.max(0.2, Math.min(1.18, state.pitch + dy * 0.0052)) }
  })
  window.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch' || !state.dragging) return; const ok = state.movedPx < 7 && e.button === 0; state.dragging = false; domElement.style.cursor = 'grab'; if (ok && typeof onShortClick === 'function' && e.target === domElement) onShortClick(e) })
  let tMode = 'none', tX = 0, tY = 0, tM = 0, pDist = 0
  domElement.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) { tMode = 'rot'; tX = e.touches[0].clientX; tY = e.touches[0].clientY; tM = 0 }
    else if (e.touches.length >= 2) { tMode = 'pinch'; tM = 99; pDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) }
  }, { passive: true })
  domElement.addEventListener('touchmove', (e) => {
    if (tMode === 'pinch' && e.touches.length >= 2) { e.preventDefault(); if (!state.povMode) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); state.distance = Math.max(state.minDistance, Math.min(state.maxDistance, state.distance + (pDist - d) * 0.045)); pDist = d } }
    else if (tMode === 'rot' && e.touches.length === 1) { e.preventDefault(); const dx = e.touches[0].clientX - tX, dy = e.touches[0].clientY - tY; tX = e.touches[0].clientX; tY = e.touches[0].clientY; tM += Math.hypot(dx, dy); if (tM > 5) { state.yaw -= dx * 0.0075; if (state.povMode) state.povPitch = Math.max(-0.55, Math.min(0.45, state.povPitch - dy * 0.005)); else state.pitch = Math.max(0.2, Math.min(1.18, state.pitch + dy * 0.0058)) } }
  }, { passive: false })
  domElement.addEventListener('touchend', (e) => { if (tMode === 'rot' && tM < 10 && e.changedTouches.length > 0 && typeof onShortClick === 'function') onShortClick({ clientX: e.changedTouches[0].clientX, clientY: e.changedTouches[0].clientY, target: domElement }); if (e.touches.length === 0) tMode = 'none' }, { passive: true })
  domElement.addEventListener('contextmenu', (e) => e.preventDefault())
  domElement.addEventListener('wheel', (e) => { if (state.editMode) return; e.preventDefault(); if (!state.povMode) state.distance = Math.max(state.minDistance, Math.min(state.maxDistance, state.distance + e.deltaY * (0.012 + state.distance * 0.0012))) }, { passive: false })

  let lastCam = null
  return {
    state,
    setPovMode(enabled, rotY = null) { state.povMode = Boolean(enabled); if (state.povMode) { state.povPitch = -0.04; if (typeof rotY === 'number' && !Number.isNaN(rotY)) state.yaw = rotY + Math.PI } },
    getCameraRelativeDir(fwd, right) { const fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw), rx = Math.cos(state.yaw), rz = -Math.sin(state.yaw), wx = fx * fwd + rx * right, wz = fz * fwd + rz * right, l = Math.hypot(wx, wz); return l > 0.001 ? { x: wx / l, z: wz / l } : { x: 0, z: 0 } },
    applyFollowCamera(camera, tx, ty, tz, dt, opts = {}) {
      lastCam = camera
      const fl = Number(opts?.floor || 1), k = Math.min(1, dt * 10)
      if (state.povMode) {
        camera.position.set(tx, ty + 1.65, tz)
        const cp = Math.cos(state.povPitch); camera.lookAt(tx - Math.sin(state.yaw) * cp * 10, ty + 1.65 + Math.sin(state.povPitch) * 10, tz - Math.cos(state.yaw) * cp * 10)
        state.lookX = tx; state.lookY = ty + 1.15; state.lookZ = tz; return
      }
      if (state.lookX === null) { state.lookX = tx; state.lookY = ty + 1.15; state.lookZ = tz }
      else { state.lookX += (tx - state.lookX) * k; state.lookY += (ty + 1.15 - state.lookY) * k; state.lookZ += (tz - state.lookZ) * k }
      const isAerial = state.distance > 20 || state.editMode
      const ep = isAerial ? Math.max(0.35, Math.min(1.4, state.pitch)) : Math.max(0.24, Math.min(0.84, state.pitch))
      const ed = Math.max(4.0, Math.min(state.maxDistance, state.distance))
      let dx = state.lookX + Math.sin(state.yaw) * Math.cos(ep) * ed
      let dz = state.lookZ + Math.cos(state.yaw) * Math.cos(ep) * ed
      if (!isAerial) {
        dx = Math.max(fl === 1 ? -22.5 : -18.2, Math.min(fl === 1 ? 45.0 : 18.2, dx))
        dz = Math.max(fl === 1 ? -30.5 : -15.2, Math.min(fl === 1 ? 30.5 : 15.2, dz))
      }
      const dy = Math.max(2.2, Math.min(isAerial ? 92 : 13.5, ty + Math.sin(ep) * ed + 1.4))
      camera.position.x += (dx - camera.position.x) * k; camera.position.y += (dy - camera.position.y) * k; camera.position.z += (dz - camera.position.z) * k
      camera.lookAt(state.lookX, state.lookY, state.lookZ)
    },
    snapCamera(tx, ty, tz, yaw = null, pitch = null, dist = null, camObj = null) {
      const cam = camObj || lastCam
      if (yaw !== null) state.yaw = yaw; if (pitch !== null) state.pitch = Math.max(0.22, Math.min(0.82, pitch)); if (dist !== null) state.distance = Math.max(4.2, Math.min(state.maxDistance, dist))
      state.lookX = tx; state.lookY = ty + 1.15; state.lookZ = tz
      if (!cam) return
      const h = Math.cos(state.pitch) * state.distance, v = Math.sin(state.pitch) * state.distance + 1.4
      cam.position.set(tx + Math.sin(state.yaw) * h, Math.max(2.2, ty + v), tz + Math.cos(state.yaw) * h); cam.lookAt(state.lookX, state.lookY, state.lookZ)
    },
  }
}

// =========================================================================
// V26_STEP3D2_COLLISION_AND_COORDS (SYNCED 4-FLOOR COORDS + REAL AABB COLLISION)
// =========================================================================
export const DEPT_LIST = Object.values(DEPARTMENTS_5)
export const OUTDOOR_SPAWN_POS = { x: 0.0, z: 4.8 }
export const MAIN_GATE_POS = { x: 22.0, z: 2.0 }
export const RECEPTION_FRONT_POS = { x: -7.2, z: 0.1 }
export const TV_WAIT_POS = { x: 0.0, z: 1.5 }
export const MARKET_POS = { x: 7.8, z: 0.1 }
export const ELEVATOR_POS = { x: -11.2, z: 6.2 }
export const ELEVATOR_POS_BY_FLOOR = { 1: { x: -11.2, z: 6.2 }, 2: { x: -16.6, z: 0.0 }, 3: { x: -16.6, z: 10.5 }, 4: { x: -16.6, z: 10.5 } }
export const DIRECTOR_DESK_SEAT_POS = { x: 11.0, z: -26.4 }
export const NURSE_STATION_POS = { x: 0.0, z: -14.2 }
export const RESTROOM_POS = { x: -17.5, z: 3.0 }
export const WC_DOOR_WAIT_POS = { x: -14.2, z: 3.0 }
export const LAB_DESK_1F_POS = { x: -9.5, z: -10.4 }
export const XRAY_1F_POS = { x: -11.5, z: -25.2 }
export const SURGERY_POS = { x: -16.8, z: 15.0 }
export const WARD_VENDING_POS = { x: 9.4, z: 15.0 }
export const CANTEEN_COUNTER_POS = { x: 0.0, z: 26.6 }
export const CANTEEN_TABLES_6 = [
  { id: 1, x: -6.5, z: 22.8 }, { id: 2, x: 0.0, z: 22.8 }, { id: 3, x: 6.5, z: 22.8 },
  { id: 4, x: -6.5, z: 25.4 }, { id: 5, x: 0.0, z: 25.4 }, { id: 6, x: 6.5, z: 25.4 },
]
export const WARD_BED_POSITIONS = [
  { bed: 1, x: -8.4, z: 11.8 }, { bed: 2, x: -4.2, z: 11.8 }, { bed: 3, x: 0.0, z: 11.8 }, { bed: 4, x: 4.2, z: 11.8 }, { bed: 5, x: 8.4, z: 11.8 },
  { bed: 6, x: -8.4, z: 18.2 }, { bed: 7, x: -4.2, z: 18.2 }, { bed: 8, x: 0.0, z: 18.2 }, { bed: 9, x: 4.2, z: 18.2 }, { bed: 10, x: 8.4, z: 18.2 },
]
export const CONNECTOR_POS = { x: 0.0, z: 8.8 }
export const MATERNITY_POS = { x: -9.5, z: -7.5 }
export const NURSERY_POS = { x: 9.5, z: -7.5 }
export const BATHHOUSE_POS = { x: 0.0, z: 8.5 }
export const KIDS_ZONE_POS = { x: -11.5, z: -2.0 }
export const KARAOKE_POS = { x: 0.0, z: -4.0 }
export const CINEMA_ENTRANCE_POS = { x: 8.5, z: -2.0 }
export const CINEMA_POPCORN_POS = { x: 12.0, z: 8.5 }
export const CHAPEL_ALTAR_POS = { x: -8.5, z: -11.4 }
export const CHAPEL_CANDLE_ALTAR_POS = { x: -8.5, z: -7.4 }
export const CHAPEL_PEW_SEATS = [
  { id: 1, x: -12.6, z: -4.5 }, { id: 2, x: -4.4, z: -4.5 },
  { id: 3, x: -12.6, z: -0.5 }, { id: 4, x: -4.4, z: -0.5 },
  { id: 5, x: -12.6, z: 3.5 },  { id: 6, x: -4.4, z: 3.5 },
]
export const MEADOWVIEW_HOUSES = [
  { id: 'lot_4148', addr: '4148 Meadowview Ln', x: 38.2, z: -18.0, rotY: -Math.PI / 2, brick: '#9a4c38', stone: '#e5dac3', price: 2500, style: 'Brick & Stone Villa' },
  { id: 'lot_4150', addr: '4150 Meadowview Ln', x: 38.2, z: -6.0,  rotY: -Math.PI / 2, brick: '#a3523d', stone: '#ede3ce', price: 2800, style: 'Flagship Sunny Home' },
  { id: 'lot_4152', addr: '4152 Meadowview Ln', x: 38.2, z: 6.0,   rotY: -Math.PI / 2, brick: '#7e3f32', stone: '#e3d8c1', price: 2600, style: 'Oak Shade Residence' },
  { id: 'lot_4154', addr: '4154 Meadowview Ln', x: 38.2, z: 18.0,  rotY: -Math.PI / 2, brick: '#8f4736', stone: '#e8dec9', price: 2400, style: 'Garden Corner Home' },
]
export const MEDSNACK_TV_POSITIONS = [
  { id: 'tv-lobby', floor: 1, x: 0.0, z: -6.5, label: '📺 Giant Quiz TV (1F Lobby)' },
  { id: 'tv-er', floor: 1, x: 10.2, z: 15.0, label: '📺 Med Snack TV (1F ER)' },
  { id: 'tv-2f', floor: 2, x: 0.0, z: -14.2, label: '📺 Med Snack TV (2F Maternity/Spa)' },
  { id: 'tv-3f', floor: 3, x: -11.5, z: -14.0, label: '📺 Med Snack TV (3F Family)' },
]
export const HALLWAY_ROOMS_5 = {
  er:        { id: 'er',        side: 'left',  doorX: -3.6, doorZ: -14.2, minX: -21.5, maxX: -3.6, minZ: -20.5, maxZ: -7.2, deskX: -16.8, chairX: -12.5 },
  internal:  { id: 'internal',  side: 'left',  doorX: -3.6, doorZ: -14.2, minX: -21.5, maxX: -3.6, minZ: -20.5, maxZ: -7.2, deskX: -16.8, chairX: -12.5 },
  surgery:   { id: 'surgery',   side: 'left',  doorX: -3.6, doorZ: -14.2, minX: -21.5, maxX: -3.6, minZ: -20.5, maxZ: -7.2, deskX: -16.8, chairX: -12.5 },
  ent_derm:  { id: 'ent_derm',  side: 'right', doorX:  3.6, doorZ: -14.2, minX:   3.6, maxX: 21.5, minZ: -20.5, maxZ: -7.2, deskX:  16.8, chairX:  12.5 },
  uro_psych: { id: 'uro_psych', side: 'right', doorX:  3.6, doorZ: -14.2, minX:   3.6, maxX: 21.5, minZ: -20.5, maxZ: -7.2, deskX:  16.8, chairX:  12.5 },
}
export function getDeptRoomPositions(deptId) {
  const r = HALLWAY_ROOMS_5[deptId] || HALLWAY_ROOMS_5.internal, isL = r.side === 'left'
  return { side: r.side, doorX: r.doorX, doorZ: r.doorZ, hallwaySpot: { x: isL ? -2.0 : 2.0, z: r.doorZ }, doctorDesk: { x: r.deskX, z: r.doorZ }, patientChair: { x: r.chairX, z: r.doorZ }, patientFacing: isL ? -Math.PI / 2 : Math.PI / 2, doctorFacing: isL ? Math.PI / 2 : -Math.PI / 2, waitChair1: { x: isL ? -8.5 : 8.5, z: r.doorZ - 2.8 }, waitChair2: { x: isL ? -8.5 : 8.5, z: r.doorZ + 2.8 } }
}
export function isPositionInsideExamRoom(x, z, floor = 1) {
  return floor === 1 && z < -7.4 && z > -20.3 && ((x < -3.8 && x > -21.5) || (x > 3.8 && x < 21.5))
}
export const AI_DOCTOR_DESK_POS = getDeptRoomPositions('internal').doctorDesk
export const PATIENT_MAIN_CHAIR_POS = getDeptRoomPositions('internal').patientChair
export const SIDE_CHAIR_SLOTS = [{ slot: 1, x: -8.5, z: -17.0 }, { slot: 2, x: -8.5, z: -11.4 }, { slot: 3, x: 8.5, z: -17.0 }]

export const FLOOR_MAP_ZONES_V263 = {
  1: [
    { id: 'xray',    x1: -22, z1: -30, x2: -2,  z2: -20.5, tx: -11.5, tz: -23.0, fill: '#bae6fd', stroke: '#0284c7', full: '📸 1F X-Ray & CT', short: 'X-Ray' },
    { id: 'clinic1', x1: -22, z1: -20.5, x2: -3.6, z2: -7.2, tx: -10.5, tz: -14.2, fill: '#ccfbf1', stroke: '#0d9488', full: '🩺 Clinic A + 1F Lab', short: 'Clinic A' },
    { id: 'clinic2', x1: 3.6, z1: -20.5, x2: 22,  z2: -7.2, tx: 10.5,  tz: -14.2, fill: '#ccfbf1', stroke: '#0d9488', full: '🩺 Clinic B + 1F Lab', short: 'Clinic B' },
    { id: 'boss',    x1: 2,   z1: -30, x2: 22,  z2: -20.5, tx: 11.0,  tz: -23.0, fill: '#fef3c7', stroke: '#92400e', full: '👑 Boss Sunny Office', short: 'Boss' },
    { id: 'wc',      x1: -22, z1: -7.2, x2: -13.4, z2: 8.8, tx: -16.8, tz: 3.0,  fill: '#bae6fd', stroke: '#0369a1', full: '🚻 1F WC (Urine)', short: 'WC' },
    { id: 'lobby',   x1: -13.4, z1: -7.2, x2: 22, z2: 8.8, tx: 0.0,   tz: 4.8,   fill: '#fef3c7', stroke: '#d97706', full: '🏥 Lobby · Reception · TV · Mia', short: 'Lobby' },
    { id: 'surgery', x1: -22, z1: 8.8,  x2: -11.4, z2: 21, tx: -14.2, tz: 15.0,  fill: '#dbeafe', stroke: '#0891b2', full: '🔪 Surgery OR', short: 'OR' },
    { id: 'er',      x1: -11.4, z1: 8.8, x2: 11.4, z2: 21, tx: 0.0,   tz: 15.0,  fill: '#fee2e2', stroke: '#dc2626', full: '🛏️ 10-Bed ER Ward', short: 'ER (10)' },
    { id: 'canteen', x1: -11.4, z1: 21,  x2: 11.4, z2: 30, tx: 0.0,   tz: 24.0,  fill: '#fed7aa', stroke: '#ea580c', full: '🍽️ Bistro Canteen', short: 'Canteen' },
    { id: 'gym',     x1: 11.4, z1: 8.8,  x2: 22,   z2: 30, tx: 16.8,  tz: 15.0,  fill: '#bbf7d0', stroke: '#15803d', full: '🏋️ Separate Gym (10)', short: 'Gym' },
    { id: 'city',    x1: 22,  z1: -26,  x2: 44,   z2: 26, tx: 28.5,  tz: 2.0,   fill: '#bef264', stroke: '#4d7c0f', full: '🏡 Meadowview Ln (4 Homes)', short: 'City' },
  ],
  2: [
    { id: 'maternity', x1: -18, z1: -15, x2: 0,  z2: 1.2, tx: -9.5, tz: -7.5, fill: '#fbcfe8', stroke: '#db2777', full: '🤰 2F Maternity Delivery', short: 'Maternity' },
    { id: 'nicu',      x1: 0,   z1: -15, x2: 18, z2: 1.2, tx: 9.5,  tz: -5.2, fill: '#fef08a', stroke: '#ec4899', full: '👶 2F Newborn NICU', short: 'NICU' },
    { id: 'spa',       x1: -18, z1: 1.2, x2: 18, z2: 15,  tx: 0.0,  tz: 8.0,  fill: '#99f6e4', stroke: '#0f766e', full: '🛁 2F Grand Spa · Sauna · Tubs · Massage', short: 'Grand Spa' },
  ],
  3: [
    { id: 'kids',    x1: -18, z1: -15, x2: -6.2, z2: 15, tx: -11.5, tz: 0.0, fill: '#fbcfe8', stroke: '#db2777', full: '🎡 3F Kids Zone (Candy & Balloons)', short: 'Kids' },
    { id: 'karaoke', x1: -6.2, z1: -15, x2: 6.2, z2: 15, tx: 0.0,   tz: -1.5, fill: '#312e81', stroke: '#a855f7', full: '🎤 3F Group Karaoke Lounge', short: 'Karaoke', dark: true },
    { id: 'imax',    x1: 6.2,  z1: -15, x2: 18,  z2: 15, tx: 12.0,  tz: 4.0,  fill: '#450a0a', stroke: '#fbbf24', full: '🎬 3F IMAX Cinema & Popcorn', short: 'IMAX', dark: true },
  ],
  4: [
    { id: 'chapel',  x1: -18, z1: -15, x2: 1.0, z2: 15, tx: -8.5, tz: -6.8, fill: '#fde68a', stroke: '#92400e', full: '🕯️ 4F Grand Chapel (3D Candles)', short: 'Chapel' },
    { id: 'rooftop', x1: 1.0, z1: -15, x2: 18,  z2: 15, tx: 9.5,  tz: -2.0, fill: '#86efac', stroke: '#15803d', full: '🐾 4F Rooftop Pet Rescue (9)', short: 'Pets (9)' },
  ],
}

export const WEST_WALL_SEGMENTS_1F = []
export function setCustomWalkBounds() {}

// Solid AABB obstacles [x1, z1, x2, z2] per floor (prevents walking through desks, benches, beds, tables, walls!)
const SOLID_AABBS_BY_FLOOR = {
  1: [
    [-9.55, -3.05, -4.85, -1.35],
    [5.65, -3.05, 9.95, -1.35],
    [-5.35, 2.32, -1.85, 3.28],
    [1.85, 2.32, 5.35, 3.28],
    [11.3, 3.4, 13.1, 4.6],
    [-13.6, -4.8, -13.2, 3.8],
    [-22.0, -7.4, -9.0, -7.0],
    [9.0, -7.4, 22.0, -7.0],
    [-3.8, -20.5, -3.4, -15.6],
    [-3.8, -12.6, -3.4, -7.2],
    [3.4, -20.5, 3.8, -15.6],
    [3.4, -12.6, 3.8, -7.2],
    [-22.0, -20.7, -3.6, -20.3],
    [3.6, -20.7, 22.0, -20.3],
    [-16.25, -15.8, -14.75, -12.6],
    [14.75, -15.8, 16.25, -12.6],
    [9.05, -25.75, 12.95, -24.25],
    [-17.6, 13.6, -16.0, 16.4],
    [-4.9, 27.1, 4.9, 28.9],
    ...WARD_BED_POSITIONS.map((b) => [b.x - 0.9, b.z - 1.3, b.x + 0.9, b.z + 1.3]),
    ...CANTEEN_TABLES_6.map((t) => [t.x - 0.92, t.z - 0.92, t.x + 0.92, t.z + 0.92]),
    ...MEADOWVIEW_HOUSES.map((h) => [h.x - 4.0, h.z - 4.2, h.x + 4.0, h.z + 4.2]),
  ],
  2: [
    [-0.22, -15.0, 0.22, -10.1],
    [-0.22, -3.8, 0.22, 1.2],
    [-18.0, 1.0, -3.5, 1.45],
    [3.5, 1.0, 18.0, 1.45],
    [-14.9, -12.4, -12.1, -10.6], [-7.4, -12.4, -4.6, -10.6],
    [-14.9, -4.9, -12.1, -3.1],   [-7.4, -4.9, -4.6, -3.1],
    [-17.2, 7.6, -10.8, 13.6],
    [-9.1, 9.3, -5.3, 13.1], [-4.1, 9.3, -0.3, 13.1], [-6.6, 3.5, -2.8, 7.3],
    [2.0, 4.9, 4.4, 6.3], [6.4, 4.9, 8.8, 6.3], [10.8, 4.9, 13.2, 6.3],
    [2.0, 10.5, 4.4, 11.9], [6.4, 10.5, 8.8, 11.9], [10.8, 10.5, 13.2, 11.9],
  ],
  3: [
    [-6.4, -15.0, -6.0, 4.5],
    [6.0, -15.0, 6.4, 4.5],
    [-15.7, -12.4, -12.7, -8.6],
    [-16.0, 1.0, -11.6, 5.4],
    [-4.8, -13.1, 4.8, -7.9],
    [-2.7, 5.3, 2.7, 7.1],
    [9.9, 7.6, 14.1, 9.4],
  ],
  4: [
    [0.8, -15.0, 1.2, -4.6],
    [0.8, 4.6, 1.2, 15.0],
    [-10.9, -13.7, -6.1, -11.9],
    [-12.4, -10.1, -4.6, -8.3],
    ...CHAPEL_PEW_SEATS.map((p) => [p.x - 2.1, p.z - 0.45, p.x + 2.1, p.z + 0.45]),
    [3.2, -12.4, 5.2, -10.6], [13.8, -12.4, 15.8, -10.6], [13.8, 9.6, 15.8, 11.4],
  ],
}

export function computeHospitalPath(x1, z1, x2, z2, floor = 1) {
  if (Math.hypot(x2 - x1, z2 - z1) < 2.8) return [{ x: x2, z: z2 }]
  if (floor === 4 && ((x1 <= 1 && x2 > 1) || (x1 > 1 && x2 <= 1))) return [{ x: 1.0, z: 0.0 }, { x: x2, z: z2 }]
  if (floor === 2 && ((z1 < 1.2 && z2 > 1.2) || (z1 > 1.2 && z2 < 1.2))) return [{ x: 0.0, z: 1.2 }, { x: x2, z: z2 }]
  if (floor === 3 && ((x1 < -6.2 && x2 > -6.2) || (x1 > -6.2 && x2 < -6.2))) return [{ x: -6.2, z: 7.5 }, { x: x2, z: z2 }]
  if (floor === 3 && ((x1 < 6.2 && x2 > 6.2) || (x1 > 6.2 && x2 < 6.2))) return [{ x: 6.2, z: 7.5 }, { x: x2, z: z2 }]
  if (floor !== 1) return [{ x: x2, z: z2 }]
  const pts = []
  if ((z1 < -7.2 && z2 > -7.2) || (z1 > -7.2 && z2 < -7.2)) pts.push({ x: 0.0, z: -7.2 })
  if ((z1 < 8.8 && z2 > 8.8) || (z1 > 8.8 && z2 < 8.8)) pts.push({ x: 0.0, z: 8.8 })
  if ((x1 < 22.0 && x2 > 22.0) || (x1 > 22.0 && x2 < 22.0)) pts.push({ x: 22.0, z: 2.0 })
  pts.push({ x: x2, z: z2 })
  return pts
}

export function resolveHospitalMovement(prevX, prevZ, rawX, rawZ, { floor = 1 } = {}) {
  const fl = Number(floor || 1)
  const r = 0.52
  let x = fl === 1 ? Math.max(-21.2, Math.min(43.2, rawX)) : Math.max(-17.2, Math.min(17.2, rawX))
  let z = fl === 1 ? Math.max(-29.2, Math.min(29.2, rawZ)) : Math.max(-14.2, Math.min(14.2, rawZ))
  if (fl === 1 && !(z >= -1.8 && z <= 5.8)) {
    if (prevX <= 22.0 && x > 21.45) x = 21.45
    else if (prevX > 22.0 && x < 22.55) x = 22.55
  }
  const boxes = SOLID_AABBS_BY_FLOOR[fl] || []
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i]
    const x1 = b[0] - r, z1 = b[1] - r, x2 = b[2] + r, z2 = b[3] + r
    if (x > x1 && x < x2 && z > z1 && z < z2) {
      if (prevX <= x1) x = x1
      else if (prevX >= x2) x = x2
      else if (prevZ <= z1) z = z1
      else if (prevZ >= z2) z = z2
      else {
        const dL = x - x1, dR = x2 - x, dT = z - z1, dB = z2 - z
        const m = Math.min(dL, dR, dT, dB)
        if (m === dL) x = x1
        else if (m === dR) x = x2
        else if (m === dT) z = z1
        else z = z2
      }
    }
  }
  return { x, z }
}

export function createPetMesh(petSpec, adopted = false) {
  const group = new THREE.Group(); group.userData.isCharacterRoot = true
  const rig = new THREE.Group(); group.add(rig)
  const furMat = new THREE.MeshStandardMaterial({ color: petSpec.color || '#f4a261', roughness: 0.65 })
  const earMat = new THREE.MeshStandardMaterial({ color: petSpec.earColor || '#d97706', roughness: 0.7 })
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.38, 10), SHARED_MATS.shadow); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02; group.add(shadow)
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.38, 5, 8), furMat); body.rotation.x = Math.PI / 2; body.position.set(0, 0.34, 0)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), furMat); head.position.set(0, 0.54, 0.32)
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), SHARED_MATS.eye); eyeL.position.set(-0.08, 0.58, 0.5)
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), SHARED_MATS.eye); eyeR.position.set(0.08, 0.58, 0.5)
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 4, 6), earMat); tail.position.set(0, 0.48, -0.34); tail.rotation.x = -0.65
  const legs = [[-0.12, 0.16], [0.12, 0.16], [-0.12, -0.16], [0.12, -0.16]].map(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.14, 4, 6), furMat); leg.position.set(lx, 0.14, lz); rig.add(leg); return leg
  })
  const earGeo = petSpec.species === 'cat' ? new THREE.ConeGeometry(0.07, 0.16, 4) : new THREE.BoxGeometry(0.07, 0.18, 0.1)
  const earL = new THREE.Mesh(earGeo, earMat); earL.position.set(petSpec.species === 'cat' ? -0.11 : -0.2, petSpec.species === 'cat' ? 0.74 : 0.57, 0.3)
  const earR = new THREE.Mesh(earGeo, earMat); earR.position.set(petSpec.species === 'cat' ? 0.11 : 0.2, petSpec.species === 'cat' ? 0.74 : 0.57, 0.3)

  const sickVisual = new THREE.Group()
  const st = petSpec.sickState || 'paw'
  if (st === 'paw') {
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 8), new THREE.MeshStandardMaterial({ color: '#ffffff' })); wrap.position.set(0.12, 0.13, 0.16); sickVisual.add(wrap)
  } else if (st === 'fever') {
    const ice = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.15), new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.45 })); ice.position.set(0, 0.76, 0.32); sickVisual.add(ice)
  } else if (st === 'hungry') {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.07, 8), new THREE.MeshStandardMaterial({ color: '#f59e0b' })); bowl.position.set(0, 0.04, 0.52); sickVisual.add(bowl)
  } else if (st === 'dirty') {
    const mud = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.95 })
    ;[[-0.12, 0.4, 0.04], [0.14, 0.36, -0.06]].forEach(([mx, my, mz]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), mud); s.position.set(mx, my, mz); sickVisual.add(s) })
  }
  sickVisual.visible = !adopted
  const band = makeBandageSprite(); band.scale.set(0.3, 0.3, 1); band.position.set(0, 0.86, 0.3); band.visible = !adopted && st === 'paw'
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 10), new THREE.MeshBasicMaterial({ color: adopted ? '#e85d56' : '#2a9d8f' })); collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.42, 0.22)
  const icon = petSpec.species === 'cat' ? '🐱' : '🐶', sickEm = { paw: '🩹', fever: '🤒', hungry: '🥣', dirty: '🫧' }[st] || '🩹'
  const tag = makeTextSprite(adopted ? `${icon} ${petSpec.name} ❤️` : `${icon} ${petSpec.name} ${sickEm}`, adopted ? 'rgba(232,93,86,0.92)' : 'rgba(255,255,255,0.94)', adopted ? '#ffffff' : '#0f172a', 0.28)
  tag.sprite.position.set(0, 1.14, 0)
  body.userData = { interact: 'rooftop_pet', petId: petSpec.id }; head.userData = { interact: 'rooftop_pet', petId: petSpec.id }; tag.sprite.userData = { interact: 'rooftop_pet', petId: petSpec.id }
  rig.add(body, head, eyeL, eyeR, earL, earR, tail, sickVisual, band, collar, tag.sprite)
  return { group, rig, body, head, tail, legs, band, sickVisual, collar, tag, petSpec, healed: adopted }
}

export function makeTileTex(base, line, acc, rx = 14, ry = 14) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128
  const ctx = c.getContext('2d'); ctx.fillStyle = base; ctx.fillRect(0, 0, 128, 128)
  ctx.fillStyle = acc; ctx.fillRect(0, 0, 64, 64); ctx.fillRect(64, 64, 64, 64)
  ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.strokeRect(0, 0, 64, 64); ctx.strokeRect(64, 0, 64, 64); ctx.strokeRect(0, 64, 64, 64); ctx.strokeRect(64, 64, 64, 64)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; return t
}
export function makeSignTex(title, sub = '', bg = '#0f766e', fg = '#ffffff', subFg = '#ccfbf1') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 120
  const ctx = c.getContext('2d'); ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 120)
  ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 5; ctx.strokeRect(6, 6, 500, 108)
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  if (!sub) { ctx.fillStyle = fg; ctx.font = '800 42px -apple-system, sans-serif'; ctx.fillText(title, 256, 62, 470) }
  else { ctx.fillStyle = fg; ctx.font = '800 32px -apple-system, sans-serif'; ctx.fillText(title, 256, 44, 470); ctx.fillStyle = subFg; ctx.font = '600 20px -apple-system, sans-serif'; ctx.fillText(sub, 256, 86, 470) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
export function makeTvTex({ header = '☀️ SUNNYCARE HOSPITAL', callingCode = 'A000', sub = '→ RECEPTION DESK', highlight = false } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192
  const ctx = c.getContext('2d'); ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 512, 192)
  ctx.fillStyle = highlight ? '#0f766e' : '#134e4a'; ctx.fillRect(0, 0, 512, 44)
  ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 5; ctx.strokeRect(4, 4, 504, 184)
  ctx.fillStyle = '#ffffff'; ctx.font = '800 21px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(header, 256, 28, 480)
  ctx.fillStyle = '#5eead4'; ctx.font = '900 50px ui-monospace, monospace'; ctx.fillText(callingCode === 'A000' ? 'OPEN' : `#${callingCode}`, 256, 110)
  ctx.fillStyle = '#fde047'; ctx.font = '700 19px -apple-system, sans-serif'; ctx.fillText(sub, 256, 160, 480)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
