// [V26_1E_UNLOCK_ALL_GATES_WORLD]
// [V26_1D_WORLD_SPRITE_OCCLUSION]
import * as THREE from 'three'
import { DEPARTMENTS_5, FLOOR2_TASKS_6, GYM_MACHINES_10, ROOFTOP_PETS_8 } from '/i18n.js?v=26stg2e'

// --- CRISP CANVAS-TEXTURE SPRITES ---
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

export function makeTextSprite(initialText, bg = 'rgba(255,255,255,0.95)', fg = '#1f1a17', heightWorld = 0.46) {
  const mat = new THREE.SpriteMaterial({ transparent: true, depthTest: true, depthWrite: false })
  const sprite = new THREE.Sprite(mat)
  sprite.renderOrder = 10
  const obj = { sprite, heightWorld, lastKey: '' }
  updateSpriteText(obj, initialText, bg, fg)
  return obj
}

export function updateSpriteText(obj, text, bg = 'rgba(255,255,255,0.95)', fg = '#1f1a17') {
  const str = String(text || '').trim()
  const key = `${str}|${bg}|${fg}`
  if (obj.lastKey === key) return
  obj.lastKey = key
  if (!str) { obj.sprite.visible = false; return }
  const canvas = document.createElement('canvas')
  const tmp = canvas.getContext('2d')
  const fontSize = 36
  tmp.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
  const w = Math.max(220, Math.min(1440, Math.ceil(tmp.measureText(str).width) + 74))
  const h = 104
  canvas.width = w; canvas.height = h
  const c2 = canvas.getContext('2d')
  c2.clearRect(0, 0, w, h)
  c2.fillStyle = bg
  c2.beginPath(); c2.roundRect(6, 6, w - 12, h - 12, h / 2 - 6); c2.fill()
  c2.strokeStyle = 'rgba(31,26,23,0.14)'; c2.lineWidth = 3; c2.stroke()
  c2.fillStyle = fg
  c2.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
  c2.textAlign = 'center'; c2.textBaseline = 'middle'
  c2.fillText(str, w / 2, h / 2 + 2)
  disposeAndSetMap(obj.sprite, canvas)
  obj.sprite.scale.set(obj.heightWorld * (w / h), obj.heightWorld, 1)
  obj.sprite.visible = true
}

export function makeShoutSprite() {
  const mat = new THREE.SpriteMaterial({ transparent: true, depthTest: true, depthWrite: false })
  const sprite = new THREE.Sprite(mat)
  sprite.visible = false
  sprite.renderOrder = 22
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
    const fontSize = str.length > 68 ? 15 : 16
    const fontStr = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
    ctx.font = fontStr

    const maxLineW = 310
    const lines = []
    if (str) {
      const words = str.split(/\s+/)
      let cur = ''
      for (const word of words) {
        const test = cur ? `${cur} ${word}` : word
        if (ctx.measureText(test).width > maxLineW && cur) {
          lines.push(cur)
          cur = word
        } else {
          cur = test
        }
      }
      if (cur) lines.push(cur)
    }

    const widest = lines.reduce((mx, ln) => Math.max(mx, Math.ceil(ctx.measureText(ln).width)), 0)
    const textW = lines.length ? Math.min(345, widest + 32) : 0
    const imgW = imgEl ? 190 : 0
    const imgH = imgEl ? Math.min(150, Math.round((imgEl.height / Math.max(1, imgEl.width)) * 190)) : 0
    const lineH = fontSize + 5
    const textBlockH = lines.length ? lines.length * lineH + 14 : 0
    const w = Math.max(132, textW, imgW + 26)
    const h = Math.max(40, textBlockH + (imgEl ? imgH + 14 : 0) + 8)
    canvas.width = w; canvas.height = h
    const c2 = canvas.getContext('2d')
    c2.clearRect(0, 0, w, h)
    c2.fillStyle = 'rgba(255, 253, 249, 0.96)'
    c2.beginPath(); c2.roundRect(4, 4, w - 8, h - 8, 14); c2.fill()
    c2.strokeStyle = '#2a9d8f'; c2.lineWidth = 2.6; c2.stroke()
    let curY = 10
    if (imgEl) {
      const ix = (w - imgW) / 2
      c2.save(); c2.beginPath(); c2.roundRect(ix, curY, imgW, imgH, 9); c2.clip()
      c2.drawImage(imgEl, ix, curY, imgW, imgH); c2.restore()
      curY += imgH + 8
    }
    if (lines.length) {
      c2.fillStyle = '#1f1a17'
      c2.font = fontStr
      c2.textAlign = 'center'; c2.textBaseline = 'middle'
      lines.forEach((ln, idx) => {
        c2.fillText(ln, w / 2, curY + (lineH / 2) + idx * lineH, w - 20)
      })
    }
    disposeAndSetMap(sb.sprite, canvas)
    const maxWorldW = 2.15
    const baseWorldH = imgEl ? 1.28 : (0.24 + lines.length * 0.145)
    let worldW = baseWorldH * (w / h)
    let worldH = baseWorldH
    if (worldW > maxWorldW) {
      worldH = worldH * (maxWorldW / worldW)
      worldW = maxWorldW
    }
    sb.sprite.scale.set(worldW, worldH, 1)
    sb.sprite.position.y = imgEl ? 3.45 : (2.96 + worldH * 0.52)
    sb.sprite.visible = true
    sb.hideTimer = setTimeout(() => { sb.sprite.visible = false }, durationMs)
  }
  if (imageDataUrl) {
    const img = new Image()
    img.onload = () => drawNow(img)
    img.onerror = () => drawNow(null)
    img.src = imageDataUrl
  } else {
    drawNow(null)
  }
}

export function showLiveShoutCard(feedEl, nickname, text, imageDataUrl, isDirector = false) {
  if (!feedEl) return
  const card = document.createElement('div')
  card.className = 'shout-pop-card' + (isDirector ? ' is-director' : '')
  const safeNick = String(nickname || 'Visitor').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const safeTxt = String(text || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  card.innerHTML = `
    <div style="font-size:11px;font-weight:800;color:${isDirector ? '#1d4e4a' : '#6e655d'};margin-bottom:3px;">${safeNick}</div>
    ${imageDataUrl ? `<img src="${imageDataUrl}" alt="shared" style="max-width:190px;max-height:135px;border-radius:10px;display:block;margin-bottom:${safeTxt ? '5px' : '0'};border:1px solid #e4ddd2;" />` : ''}
    ${safeTxt ? `<div style="font-size:13px;line-height:1.35;color:#1f1a17;">${safeTxt}</div>` : ''}
  `
  feedEl.appendChild(card)
  while (feedEl.children.length > 4) feedEl.removeChild(feedEl.firstChild)
  setTimeout(() => {
    card.style.opacity = '0'; card.style.transform = 'translateY(-6px)'
    setTimeout(() => card.remove(), 260)
  }, 3100)
}

// --- 3D BANDAGE ORGAN INDICATOR ---
let sharedBandageTex = null
function makeBandageSprite() {
  if (!sharedBandageTex) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128
    const ctx = c.getContext('2d')
    ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#e85d56'; ctx.lineWidth = 7; ctx.stroke()
    ctx.font = '72px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText('🩹', 64, 68)
    sharedBandageTex = new THREE.CanvasTexture(c)
    sharedBandageTex.colorSpace = THREE.SRGBColorSpace
  }
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedBandageTex, transparent: true , depthTest: true, depthWrite: false}))
  sprite.scale.set(0.48, 0.48, 1); sprite.visible = false; sprite.renderOrder = 14
  return sprite
}
const BANDAGE_OFFSETS = {
  head: [0, 2.04, 0.42], throat: [0, 1.54, 0.42], chest: [0, 1.24, 0.46],
  stomach: [0, 0.94, 0.46], back: [0, 1.04, -0.46], bottom: [0, 0.68, -0.48], limb: [0.48, 1.06, 0.12],
}
export function applyBandage(av, zone) {
  if (!av?.bandage) return
  const pos = BANDAGE_OFFSETS[zone]
  if (!pos) { av.bandage.visible = false; av.bandageZone = 'none'; return }
  av.bandage.position.set(pos[0], pos[1], pos[2]); av.bandage.visible = true; av.bandageZone = zone
}

// --- CUTE ANIMATED AVATAR FACTORY (+ STETHOSCOPE + 3D CARRY TRAY + LV4 INTERN BADGE!) ---
export function createAvatar(color, label, variant = 'patient', playerMeta = null) {
  const group = new THREE.Group()
  group.userData.isCharacterRoot = true
  const rig = new THREE.Group()
  group.add(rig)

  const isDoctor = variant === 'doctor'
  const isDirector = variant === 'director'
  const isChef = variant === 'chef'
  const isNurse = variant === 'nurse'
  const coatColor = (isDoctor || isChef || isNurse) ? '#ffffff' : isDirector ? '#1d4e4a' : color

  const shadowMat = new THREE.MeshBasicMaterial({ color: '#1f1a17', transparent: true, opacity: 0.18, depthWrite: false })
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.48, 18), shadowMat)
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03
  group.add(shadow)

  const shoeMat = new THREE.MeshStandardMaterial({ color: '#342d28', roughness: 0.7 })
  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.28, 6, 10), shoeMat)
  leftLeg.position.set(-0.17, 0.26, 0)
  const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.28, 6, 10), shoeMat)
  rightLeg.position.set(0.17, 0.26, 0)
  rig.add(leftLeg, rightLeg)

  const bodyMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.52 })
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.37, 0.58, 8, 14), bodyMat)
  body.position.y = 1.02
  if (playerMeta) body.userData = { ...playerMeta }
  rig.add(body)

  const skinMat = new THREE.MeshStandardMaterial({ color: '#f7d6bf', roughness: 0.58 })
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 10), bodyMat)
  leftArm.position.set(-0.46, 1.06, 0)
  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 10), bodyMat)
  rightArm.position.set(0.46, 1.06, 0)
  if (!isDoctor) rig.add(leftArm, rightArm)

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 18), skinMat)
  head.position.y = 1.78
  if (playerMeta) head.userData = { ...playerMeta }
  rig.add(head)

  const eyeMat = new THREE.MeshBasicMaterial({ color: '#241e1a' })
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), eyeMat); eyeL.position.set(-0.12, 1.82, 0.31)
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), eyeMat); eyeR.position.set(0.12, 1.82, 0.31)
  const cheekMat = new THREE.MeshBasicMaterial({ color: '#f29e97', transparent: true, opacity: 0.6 })
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), cheekMat); cheekL.position.set(-0.22, 1.74, 0.27)
  const cheekR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), cheekMat); cheekR.position.set(0.22, 1.74, 0.27)
  rig.add(eyeL, eyeR, cheekL, cheekR)

  // 3D Carry Tray (for Drink & Canteen Food Deliveries!)
  const carryGroup = new THREE.Group()
  const trayPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.46), new THREE.MeshStandardMaterial({ color: '#c89f74', roughness: 0.6 }))
  const trayCup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.24, 10), new THREE.MeshStandardMaterial({ color: '#2a9d8f', roughness: 0.35 }))
  trayCup.position.set(-0.14, 0.14, 0)
  const trayBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.13, 12), new THREE.MeshStandardMaterial({ color: '#f4a261', roughness: 0.45 }))
  trayBowl.position.set(0.14, 0.09, 0)
  carryGroup.add(trayPlate, trayCup, trayBowl)
  carryGroup.position.set(0, 1.06, 0.64)
  carryGroup.visible = false
  rig.add(carryGroup)

  // Lv.4 Senior Volunteer Gold Star Badge
  const lv4Star = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshStandardMaterial({ color: '#f4c430', emissive: '#e9a800', emissiveIntensity: 0.35 }))
  lv4Star.position.set(0, 2.22, 0)
  lv4Star.visible = false
  rig.add(lv4Star)

  let stethoscope = null
  let docHands = null
  if (isDoctor) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.08), new THREE.MeshStandardMaterial({ color: color || '#2a9d8f' }))
    tie.position.set(0, 1.22, 0.37)
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.05), new THREE.MeshStandardMaterial({ color: '#e85d56' }))
    badge.position.set(0.18, 1.32, 0.35)
    rig.add(tie, badge)

    const docHandMat = new THREE.MeshStandardMaterial({ color: '#f7d6bf', roughness: 0.6 })
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), docHandMat); handL.position.set(-0.24, 1.12, 0.56)
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), docHandMat); handR.position.set(0.24, 1.12, 0.56)
    rig.add(handL, handR)
    docHands = { handL, handR }

    const stGroup = new THREE.Group()
    const tubeMat = new THREE.MeshStandardMaterial({ color: '#1b263b', roughness: 0.45 })
    const metalMat = new THREE.MeshStandardMaterial({ color: '#cfd8dc', metalness: 0.75, roughness: 0.25 })
    const neckLoop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 20, Math.PI * 1.15), tubeMat)
    neckLoop.rotation.x = Math.PI * 0.45; neckLoop.rotation.z = -Math.PI * 0.08; neckLoop.position.set(0, 1.46, 0.06)
    const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), metalMat); earL.position.set(-0.32, 1.66, 0.06); earL.rotation.z = -0.18
    const earR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), metalMat); earR.position.set(0.32, 1.66, 0.06); earR.rotation.z = 0.18
    const tipL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), tubeMat); tipL.position.set(-0.34, 1.81, 0.05)
    const tipR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), tubeMat); tipR.position.set(0.34, 1.81, 0.05)
    const earGroup = new THREE.Group(); earGroup.add(earL, earR, tipL, tipR); earGroup.visible = false
    const chestTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.36, 8), tubeMat); chestTube.position.set(0.18, 1.24, 0.36); chestTube.rotation.x = 0.25
    const chestPiece = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.045, 14), metalMat); chestPiece.rotation.x = Math.PI / 2; chestPiece.position.set(0.18, 1.08, 0.43)
    stGroup.add(neckLoop, earGroup, chestTube, chestPiece)
    rig.add(stGroup)
    stethoscope = { group: stGroup, earGroup, chestTube, chestPiece }
  } else if (isDirector) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.4, 0.08), new THREE.MeshStandardMaterial({ color: '#f4a261', metalness: 0.25, roughness: 0.4 }))
    tie.position.set(0, 1.22, 0.37)
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 6), new THREE.MeshStandardMaterial({ color: '#f4c430', metalness: 0.4, roughness: 0.35 }))
    crown.position.set(0, 2.18, 0)
    rig.add(tie, crown)
  } else if (isChef) {
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.36, 12), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }))
    hat.position.set(0, 2.22, 0)
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.1), new THREE.MeshStandardMaterial({ color: '#e67e22', roughness: 0.7 }))
    apron.position.set(0, 0.96, 0.35)
    rig.add(hat, apron)
  } else if (isNurse) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.24), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }))
    cap.position.set(0, 2.16, 0.04)
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.04), new THREE.MeshBasicMaterial({ color: '#e85d56' }))
    crossV.position.set(0, 2.16, 0.17)
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.04), new THREE.MeshBasicMaterial({ color: '#e85d56' }))
    crossH.position.set(0, 2.16, 0.17)
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 14), new THREE.MeshStandardMaterial({ color: color || '#f472b6', roughness: 0.5 }))
    belt.position.set(0, 0.92, 0)
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: '#e85d56' }))
    badge.position.set(0.16, 1.32, 0.36)
    rig.add(cap, crossV, crossH, belt, badge)
  }

  const tagBg = isDoctor ? 'rgba(42,157,143,0.95)' : isDirector ? 'rgba(29,78,74,0.96)' : isChef ? 'rgba(230,126,34,0.96)' : isNurse ? 'rgba(236,72,153,0.94)' : 'rgba(255,255,255,0.94)'
  const tagFg = (isDoctor || isDirector || isChef || isNurse) ? '#ffffff' : '#1f1a17'
  const nameTag = makeTextSprite(label, tagBg, tagFg, 0.44)
  nameTag.sprite.position.set(0, isDirector || isChef ? 2.68 : 2.52, 0)
  rig.add(nameTag.sprite)

  const emoteTag = makeTextSprite('', 'rgba(31,26,23,0.92)', '#f4d35e', 0.46)
  emoteTag.sprite.position.set(0, 3.08, 0)
  emoteTag.sprite.visible = false
  rig.add(emoteTag.sprite)

  const shoutTag = makeShoutSprite()
  shoutTag.sprite.position.set(0, 3.22, 0)
  rig.add(shoutTag.sprite)

  const bandage = makeBandageSprite()
  rig.add(bandage)

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 2.6, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
  )
  hitBox.position.y = 1.3
  if (playerMeta && typeof playerMeta === 'object') {
    hitBox.userData = { ...playerMeta }
    nameTag.sprite.userData = { ...playerMeta }
  }
  group.add(hitBox)
  // V24 AUTHENTIC SUNNYCARE PATIENT PYJAMA UNIFORM (Sky-blue striped pyjama + V-neck collar + buttons + red-cross pocket + patient wristband + pale blue slippers!)
  const uniformGrp = new THREE.Group()
  const uWhiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 })
  const uSlipMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.6 })
  const uBtnMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4 })
  const uColL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.08), uWhiteMat); uColL.position.set(-0.11, 1.4, 0.35); uColL.rotation.z = 0.42
  const uColR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.08), uWhiteMat); uColR.position.set(0.11, 1.4, 0.35); uColR.rotation.z = -0.42
  const uPlacket = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.05), uWhiteMat); uPlacket.position.set(0, 1.06, 0.37)
  ;[1.22, 1.04, 0.86].forEach((by) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), uBtnMat); b.position.set(0, by, 0.4)
    uniformGrp.add(b)
  })
  const uPocket = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.19, 0.06), uWhiteMat); uPocket.position.set(0.18, 1.18, 0.36)
  const uCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.04), new THREE.MeshBasicMaterial({ color: '#ef4444' })); uCrossV.position.set(0.18, 1.18, 0.39)
  const uCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.036, 0.04), new THREE.MeshBasicMaterial({ color: '#ef4444' })); uCrossH.position.set(0.18, 1.18, 0.39)
  const uTie = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.08, 16), uWhiteMat); uTie.position.set(0, 0.88, 0)
  const uHem = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.42, 0.14, 16), new THREE.MeshStandardMaterial({ color: '#bae6fd', roughness: 0.65 })); uHem.position.set(0, 0.66, 0)
  const uBand = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.07, 10), uWhiteMat); uBand.position.set(0.46, 0.88, 0)
  const uSlipL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.34), uSlipMat); uSlipL.position.set(-0.17, 0.07, 0.05)
  const uSlipR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.34), uSlipMat); uSlipR.position.set(0.17, 0.07, 0.05)
  uniformGrp.add(uColL, uColR, uPlacket, uPocket, uCrossV, uCrossH, uTie, uHem, uBand, uSlipL, uSlipR)
  uniformGrp.visible = false
  rig.add(uniformGrp)

  return { group, rig, shadow, body, head, hitBox, leftLeg, rightLeg, leftArm, rightArm, bodyMat, nameTag, emoteTag, shoutTag, bandage, stethoscope, docHands, carryGroup, trayBowl, lv4Star, uniformGrp, bandageZone: 'none' }
}


let _patientPyjamaTex = null
function getPatientPyjamaTexture() {
  if (_patientPyjamaTex) return _patientPyjamaTex
  const c = document.createElement('canvas'); c.width = 256; c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#cbeeff'; ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = '#ffffff'
  for (let x = 0; x < 256; x += 24) ctx.fillRect(x, 0, 8, 256)
  ctx.fillStyle = '#7dd3fc'
  for (let x = 12; x < 256; x += 24) ctx.fillRect(x, 0, 4, 256)
  _patientPyjamaTex = new THREE.CanvasTexture(c)
  _patientPyjamaTex.colorSpace = THREE.SRGBColorSpace
  _patientPyjamaTex.wrapS = _patientPyjamaTex.wrapT = THREE.RepeatWrapping
  _patientPyjamaTex.repeat.set(2, 1)
  return _patientPyjamaTex
}

export function setAvatarUniform(avatar, enabled, originalColor = '#e85d56') {
  if (!avatar) return
  const on = Boolean(enabled)
  avatar.isWearingUniform = on
  if (avatar.uniformGrp) avatar.uniformGrp.visible = on
  const mat = avatar.bodyMat || avatar.body?.material
  if (mat) {
    if (on) {
      mat.map = getPatientPyjamaTexture()
      mat.color.set('#ffffff')
      mat.needsUpdate = true
    } else {
      mat.map = null
      mat.color.set(originalColor || '#e85d56')
      mat.needsUpdate = true
    }
  }
}

export function setAvatarCosmetics(av, opts = {}) {
  if (!av) return
  if (!av.isWearingUniform) {
    if (opts.labCoat && av.body?.material) {
      av.body.material.color.set('#ffffff')
    } else if (opts.baseColor && av.body?.material) {
      av.body.material.color.set(opts.baseColor)
    }
  }
  if (!av.crownMesh && opts.starCrown) {
    const cr = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.24, 5),
      new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.7, roughness: 0.2, emissive: '#ca8a04', emissiveIntensity: 0.35 })
    )
    cr.position.set(0, 1.98, 0)
    av.rig.add(cr)
    av.crownMesh = cr
  }
  if (av.crownMesh) av.crownMesh.visible = Boolean(opts.starCrown)
}

export function setAvatarCarry(av, mode) {
  if (!av?.carryGroup) return
  if (!mode) { av.carryGroup.visible = false; return }
  av.carryGroup.visible = true
  if (av.trayBowl) av.trayBowl.visible = mode === 'food'
}

export function animateAvatarLocomotion(av, isMoving, jumpY, t, gymAnim = '') {
  if (!av?.rig) return
  if (gymAnim) {
    if (gymAnim === 'eat') {
      const bite = Math.sin(t * 6.5)
      av.rig.position.y = 0.02 + Math.max(0, bite) * 0.03
      av.rig.rotation.x = 0.07 + Math.max(0, bite) * 0.08
      av.rightArm.rotation.x = -0.95 - Math.max(0, bite) * 0.65
      av.leftArm.rotation.x = -0.45
      return
    }
    if (gymAnim === 'jump_joy') {
      const hop = Math.abs(Math.sin(t * 8.0))
      av.rig.position.y = hop * 0.56
      av.rig.rotation.z = Math.sin(t * 8.0) * 0.12
      av.leftArm.rotation.x = -2.45 + hop * 0.35
      av.rightArm.rotation.x = -2.45 + hop * 0.35
      av.leftLeg.rotation.x = -hop * 0.35
      av.rightLeg.rotation.x = hop * 0.35
      return
    }
    if (gymAnim === 'highfive') {
      const hop = Math.abs(Math.sin(t * 6.2))
      av.rig.position.y = hop * 0.18
      av.rightArm.rotation.x = -2.38
      av.leftArm.rotation.x = -0.15
      return
    }
    if (gymAnim === 'run') {
      const s = Math.sin(t * 16)
      av.rig.position.y = Math.abs(s) * 0.14
      av.leftLeg.rotation.x = s * 0.85; av.rightLeg.rotation.x = -s * 0.85
      av.leftArm.rotation.x = -s * 0.75; av.rightArm.rotation.x = s * 0.75
    } else if (gymAnim === 'box') {
      const p = Math.sin(t * 11)
      av.rig.position.y = Math.abs(p) * 0.06
      av.leftArm.rotation.x = p > 0 ? -1.45 : -0.5; av.rightArm.rotation.x = p < 0 ? -1.45 : -0.5
    } else if (gymAnim === 'pullup') {
      av.rig.position.y = 0.55 + Math.sin(t * 5) * 0.35
      av.leftArm.rotation.x = -2.8; av.rightArm.rotation.x = -2.8
    } else if (gymAnim === 'yoga') {
      av.rig.position.y = -0.18 + Math.sin(t * 2) * 0.04
      av.leftArm.rotation.z = 1.1; av.rightArm.rotation.z = -1.1
    } else if (gymAnim === 'bounce') {
      av.rig.position.y = 0.25 + Math.abs(Math.sin(t * 6)) * 0.28
      av.leftArm.rotation.x = -0.5; av.rightArm.rotation.x = -0.5
    } else {
      const l = Math.sin(t * 6)
      av.rig.position.y = 0.05
      av.leftArm.rotation.x = -1.1 + l * 0.6; av.rightArm.rotation.x = -1.1 + l * 0.6
    }
    return
  }
  av.leftArm.rotation.z = 0; av.rightArm.rotation.z = 0; av.rig.rotation.z = 0
  const airborne = jumpY > 0.02
  if (airborne) {
    av.rig.position.y = jumpY
    av.leftLeg.rotation.x = 0.45; av.rightLeg.rotation.x = -0.35
    av.leftArm.rotation.x = -0.85; av.rightArm.rotation.x = -0.85
    const sc = Math.max(0.45, 1 - jumpY * 0.25)
    av.shadow.scale.set(sc, sc, 1)
  } else if (isMoving) {
    const phase = t * 12
    const swing = Math.sin(phase)
    av.rig.position.y = Math.abs(swing) * 0.11
    av.leftLeg.rotation.x = swing * 0.65; av.rightLeg.rotation.x = -swing * 0.65
    if (av.carryGroup?.visible) {
      av.leftArm.rotation.x = -0.85; av.rightArm.rotation.x = -0.85
    } else {
      av.leftArm.rotation.x = -swing * 0.55; av.rightArm.rotation.x = swing * 0.55
    }
    av.shadow.scale.set(1, 1, 1)
  } else {
    av.rig.position.y += (0 - av.rig.position.y) * 0.22
    av.leftLeg.rotation.x *= 0.8; av.rightLeg.rotation.x *= 0.8
    if (av.carryGroup?.visible) {
      av.leftArm.rotation.x = -0.85; av.rightArm.rotation.x = -0.85
    } else {
      av.leftArm.rotation.x *= 0.8; av.rightArm.rotation.x *= 0.8
    }
    av.shadow.scale.set(1, 1, 1)
  }
}

// --- SMOOTH 3RD-PERSON ORBIT CAMERA (MOUSE + 1-FINGER TOUCH DRAG + 2-FINGER PINCH ZOOM!) ---
export function createOrbitCameraController(domElement, { initialYaw = 0, initialPitch = 0.38, initialDistance = 8.8, minDistance = 4.0, maxDistance = 128.0, onShortClick } = {}) {
  const state = { yaw: initialYaw, pitch: initialPitch, povMode: false, editMode: false, povPitch: -0.05, distance: initialDistance, minDistance, maxDistance, lookX: null, lookY: null, lookZ: null, dragging: false, movedPx: 0, lastX: 0, lastY: 0 }
  domElement.style.cursor = 'grab'
  domElement.style.touchAction = 'none'

  domElement.addEventListener('pointerdown', (e) => {
    if (state.editMode) return
    if (e.pointerType === 'touch' || (e.button !== 0 && e.button !== 2)) return
    state.dragging = true; state.movedPx = 0; state.lastX = e.clientX; state.lastY = e.clientY
    domElement.style.cursor = 'grabbing'
  })
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !state.dragging) return
    const dx = e.clientX - state.lastX; const dy = e.clientY - state.lastY
    state.lastX = e.clientX; state.lastY = e.clientY; state.movedPx += Math.hypot(dx, dy)
    if (state.movedPx > 4) {
      state.yaw -= dx * (state.povMode ? 0.0055 : 0.0065)
      if (state.povMode) {
        state.povPitch = Math.max(-0.55, Math.min(0.45, state.povPitch - dy * 0.0045))
      } else {
        state.pitch = Math.max(0.16, Math.min(1.12, state.pitch + dy * 0.0052))
      }
    }
  })
  window.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch' || !state.dragging) return
    const wasShort = state.movedPx < 7 && e.button === 0
    state.dragging = false; domElement.style.cursor = 'grab'
    if (wasShort && typeof onShortClick === 'function' && e.target === domElement) onShortClick(e)
  })

  let touchMode = 'none', tLastX = 0, tLastY = 0, tMoved = 0, pinchPrevDist = 0
  domElement.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) { touchMode = 'rotate'; tLastX = e.touches[0].clientX; tLastY = e.touches[0].clientY; tMoved = 0 }
    else if (e.touches.length >= 2) {
      touchMode = 'pinch'; tMoved = 99
      pinchPrevDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
    }
  }, { passive: true })
  domElement.addEventListener('touchmove', (e) => {
    if (touchMode === 'pinch' && e.touches.length >= 2) {
      e.preventDefault()
      if (!state.povMode) {
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
        const delta = pinchPrevDist - dist; pinchPrevDist = dist
        state.distance = Math.max(state.minDistance, Math.min(state.maxDistance, state.distance + delta * (0.04 + state.distance * 0.0022)))
      }
    } else if (touchMode === 'rotate' && e.touches.length === 1) {
      e.preventDefault()
      const dx = e.touches[0].clientX - tLastX; const dy = e.touches[0].clientY - tLastY
      tLastX = e.touches[0].clientX; tLastY = e.touches[0].clientY; tMoved += Math.hypot(dx, dy)
      if (tMoved > 5) {
        state.yaw -= dx * (state.povMode ? 0.0068 : 0.0082)
        if (state.povMode) {
          state.povPitch = Math.max(-0.55, Math.min(0.45, state.povPitch - dy * 0.0052))
        } else {
          state.pitch = Math.max(0.16, Math.min(1.12, state.pitch + dy * 0.0062))
        }
      }
    }
  }, { passive: false })
  domElement.addEventListener('touchend', (e) => {
    if (touchMode === 'rotate' && tMoved < 10 && e.changedTouches.length > 0 && typeof onShortClick === 'function') {
      const ch = e.changedTouches[0]
      onShortClick({ clientX: ch.clientX, clientY: ch.clientY, target: domElement })
    }
    if (e.touches.length === 1) { touchMode = 'rotate'; tLastX = e.touches[0].clientX; tLastY = e.touches[0].clientY; tMoved = 99 }
    else if (e.touches.length === 0) touchMode = 'none'
  }, { passive: true })
  domElement.addEventListener('contextmenu', (e) => e.preventDefault())
  domElement.addEventListener('wheel', (e) => {
    if (state.editMode) return
    e.preventDefault()
    if (!state.povMode) {
      state.distance = Math.max(state.minDistance, Math.min(state.maxDistance, state.distance + e.deltaY * (0.012 + state.distance * 0.0014)))
    }
  }, { passive: false })

  function setPovMode(enabled, avatarRotY = null) {
    state.povMode = Boolean(enabled)
    if (state.povMode) {
      state.povPitch = -0.04
      if (typeof avatarRotY === 'number' && !Number.isNaN(avatarRotY)) {
        // Align POV forward (-sin(yaw), -cos(yaw)) with avatar facing (sin(rotY), cos(rotY))
        state.yaw = avatarRotY + Math.PI
      }
    }
  }

  function getCameraRelativeDir(inputForward, inputRight) {
    const fwdX = -Math.sin(state.yaw), fwdZ = -Math.cos(state.yaw)
    const rightX = Math.cos(state.yaw), rightZ = -Math.sin(state.yaw)
    const wx = fwdX * inputForward + rightX * inputRight
    const wz = fwdZ * inputForward + rightZ * inputRight
    const len = Math.hypot(wx, wz)
    return len > 0.001 ? { x: wx / len, z: wz / len } : { x: 0, z: 0 }
  }
  function clipCameraSegment(px, pz, cx, cz, floor = 1) {
    let tMin = 1.0
    const minX = -14.0, maxX = 14.0
    const minZ = floor >= 3 ? -15.6 : -43.0
    const maxZ = floor === 1 ? 43.0 : 9.4

    const dx = cx - px, dz = cz - pz
    const checkPlaneX = (wx, zLow = -999, zHigh = 999) => {
      if (Math.abs(dx) < 0.0001) return
      const sideP = px - wx, sideC = cx - wx
      if ((sideP > 0 && sideC < 0) || (sideP < 0 && sideC > 0)) {
        const t = (wx - px) / dx
        if (t > 0.02 && t < tMin) {
          const hitZ = pz + dz * t
          if (hitZ >= zLow && hitZ <= zHigh) tMin = Math.max(0.18, t - 0.08)
        }
      }
    }
    const checkPlaneZ = (wz, xLow = -999, xHigh = 999) => {
      if (Math.abs(dz) < 0.0001) return
      const sideP = pz - wz, sideC = cz - wz
      if ((sideP > 0 && sideC < 0) || (sideP < 0 && sideC > 0)) {
        const t = (wz - pz) / dz
        if (t > 0.02 && t < tMin) {
          const hitX = px + dx * t
          if (hitX >= xLow && hitX <= xHigh) tMin = Math.max(0.18, t - 0.08)
        }
      }
    }

    // Perimeter walls (all 4 floors)
    checkPlaneX(minX); checkPlaneX(maxX); checkPlaneZ(minZ); checkPlaneZ(maxZ)

    // Solid interior walls on 1F & 2F (Lobby<->Hallway, Hallway<->North Wing, Private Rooms)
    if (floor === 1 || floor === 2) {
      checkPlaneZ(-7.0, -15.0, -3.3); checkPlaneZ(-7.0, 3.3, 15.0)
      checkPlaneZ(-28.0, -15.0, -3.3); checkPlaneZ(-28.0, 3.3, 15.0)
      checkPlaneX(-3.6, -28.0, -7.0); checkPlaneX(3.6, -28.0, -7.0)
      checkPlaneZ(-14.0, -15.0, -3.6); checkPlaneZ(-14.0, 3.6, 15.0)
      checkPlaneZ(-21.0, -15.0, -3.6); checkPlaneZ(-21.0, 3.6, 15.0)
    }
    if (floor === 1) {
      checkPlaneZ(10.0, -15.0, -3.3); checkPlaneZ(10.0, 3.3, 15.0)
      checkPlaneZ(27.0, -15.0, -3.3); checkPlaneZ(27.0, 3.3, 15.0)
    }

    const clipped = tMin < 0.96
    const rx = Math.max(minX + 0.35, Math.min(maxX - 0.35, px + dx * tMin))
    const rz = Math.max(minZ + 0.35, Math.min(maxZ - 0.35, pz + dz * tMin))
    return { x: rx, z: rz, clipped, tMin }
  }

  let autoLiftPitch = 0
  let lastCam = null
  function applyFollowCamera(camera, targetX, targetY, targetZ, dt, opts = {}) {
    lastCam = camera
    const floor = Number(opts?.floor || 1)
    if (state.povMode) {
      const eyeX = targetX
      const eyeY = targetY + 1.66
      const eyeZ = targetZ
      const kPov = Math.min(1, dt * 18)
      camera.position.x += (eyeX - camera.position.x) * kPov
      camera.position.y += (eyeY - camera.position.y) * kPov
      camera.position.z += (eyeZ - camera.position.z) * kPov
      const cosP = Math.cos(state.povPitch)
      const dirX = -Math.sin(state.yaw) * cosP
      const dirY = Math.sin(state.povPitch)
      const dirZ = -Math.cos(state.yaw) * cosP
      camera.lookAt(camera.position.x + dirX * 10, camera.position.y + dirY * 10, camera.position.z + dirZ * 10)
      state.lookX = targetX; state.lookY = targetY + 1.15; state.lookZ = targetZ
      return
    }
    const k = Math.min(1, dt * 10.0)
    if (state.lookX === null) { state.lookX = targetX; state.lookY = targetY + 1.15; state.lookZ = targetZ }
    else {
      state.lookX += (targetX - state.lookX) * k
      state.lookY += (targetY + 1.15 - state.lookY) * k
      state.lookZ += (targetZ - state.lookZ) * k
    }

    // V24.4 ARCHITECT EDIT CAMERA: completely free Pan/Zoom/Rotate (8m..155m, up to top-down 86deg, zero wall clipping!)
    if (state.editMode) {
      const kE = Math.min(1, dt * 16.0)
      if (state.lookX === null) { state.lookX = targetX; state.lookY = 0; state.lookZ = targetZ }
      else {
        state.lookX += (targetX - state.lookX) * kE
        state.lookY += (0 - state.lookY) * kE
        state.lookZ += (targetZ - state.lookZ) * kE
      }
      const ep = Math.max(0.26, Math.min(1.50, state.pitch))
      const ed = Math.max(8.0, Math.min(155.0, state.distance))
      const horizE = Math.cos(ep) * ed
      const vertE = Math.sin(ep) * ed
      const dxE = state.lookX + Math.sin(state.yaw) * horizE
      const dzE = state.lookZ + Math.cos(state.yaw) * horizE
      const dyE = Math.max(2.5, vertE)
      camera.position.x += (dxE - camera.position.x) * kE
      camera.position.y += (dyE - camera.position.y) * kE
      camera.position.z += (dzE - camera.position.z) * kE
      camera.lookAt(state.lookX, state.lookY, state.lookZ)
      return
    }
    // V22 AERIAL CITY ZOOM-OUT VIEW! When distance > 20m, rise smoothly above the hospital & city with zero wall clipping!
    const isAerial = state.distance > 20.5
    const aerialBlend = Math.max(0, Math.min(1, (state.distance - 20.5) / 28.0))
    const testHoriz = Math.cos(state.pitch) * state.distance
    const rawX = state.lookX + Math.sin(state.yaw) * testHoriz
    const rawZ = state.lookZ + Math.cos(state.yaw) * testHoriz
    const col = isAerial ? { clipped: false, tMin: 1, x: rawX, z: rawZ } : clipCameraSegment(state.lookX, state.lookZ, rawX, rawZ, floor)

    const isOutdoors = isAerial || (floor === 1 && (targetX > 14.8 || targetX < -14.8 || targetZ > 44.0))
    const targetLift = isAerial
      ? Math.max(0, (0.94 - state.pitch) * aerialBlend)
      : ((!isOutdoors && col.clipped) ? Math.min(0.24, (1 - col.tMin) * 0.32) : 0)
    autoLiftPitch += (targetLift - autoLiftPitch) * Math.min(1, dt * 6.5)

    // [V26_1F16_PITCH_FLOOR_BOOST] Allow gentle 0.10 pitch when framing elevated 1F Queue Board (lookYBoost > 0)
    const maxPitch = isAerial ? 1.24 : 0.78
    const minPitch1F16 = Number(state.lookYBoost || 0) > 0.01 ? 0.10 : 0.22
    const effPitch = Math.min(maxPitch, Math.max(minPitch1F16, state.pitch + autoLiftPitch))
    const effDist = (!isOutdoors && col.clipped) ? Math.max(4.4, state.distance * Math.max(0.55, col.tMin)) : state.distance
    const horiz = Math.cos(effPitch) * effDist
    const vert = Math.sin(effPitch) * effDist + 1.35

    let desiredX = state.lookX + Math.sin(state.yaw) * horiz
    let desiredZ = state.lookZ + Math.cos(state.yaw) * horiz
    // [V26_1F12_UPPER_FLOOR_CAM_NO_HEAD_SLAM] Enforce minimum isometric clearance so wall clipping NEVER glues camera to avatar head on 2F/3F/4F!
    let _wallLiftedY1F12 = 0
    if (!isOutdoors && !isAerial) {
      const finalCol = clipCameraSegment(state.lookX, state.lookZ, desiredX, desiredZ, floor)
      const clipDistXZ = Math.hypot(finalCol.x - state.lookX, finalCol.z - state.lookZ)
      const minClearXZ = floor >= 2 ? 6.4 : 4.2
      if (clipDistXZ < minClearXZ) {
        const ang = Math.atan2(desiredX - state.lookX, desiredZ - state.lookZ)
        desiredX = state.lookX + Math.sin(ang) * minClearXZ
        desiredZ = state.lookZ + Math.cos(ang) * minClearXZ
        _wallLiftedY1F12 = floor >= 2 ? 1.8 : 0.8
      } else {
        desiredX = finalCol.x
        desiredZ = finalCol.z
      }
    }
    const maxCamY = isAerial ? 118.0 : 13.5
    const desiredY = Math.max(floor >= 2 ? 4.6 : 2.0, Math.min(maxCamY, targetY + vert + _wallLiftedY1F12))

    const kPos = (!isOutdoors && col.clipped) ? Math.min(1, dt * 14) : k
    camera.position.x += (desiredX - camera.position.x) * kPos
    camera.position.y += (desiredY - camera.position.y) * kPos
    camera.position.z += (desiredZ - camera.position.z) * kPos
    // [V26_1F16_FOLLOW_LOOKY_BOOST] Apply optional gaze lift for uncut 1F Queue Board title
    const _lyBoost1F16 = Math.max(0, Math.min(2.2, Number(state.lookYBoost || 0)))
    camera.lookAt(state.lookX, state.lookY + _lyBoost1F16, state.lookZ)
  }

  function snapCamera(targetX, targetY, targetZ, yaw = null, pitch = null, dist = null, camObj = null) {
    const cam = camObj || lastCam
    if (yaw !== null) state.yaw = yaw
    // [V26_1F16_SNAP_LOOKY_BOOST] Respect lookYBoost in snapCamera (auto-clears on movement/drag/floor switch)
    const _snapBoost1F16 = Math.max(0, Math.min(2.2, Number(state.lookYBoost || 0)))
    const _snapMinPitch1F16 = _snapBoost1F16 > 0.01 ? 0.10 : 0.22
    if (pitch !== null) state.pitch = Math.max(_snapMinPitch1F16, Math.min(0.72, pitch))
    if (dist !== null) state.distance = Math.max(4.5, Math.min(state.maxDistance, dist))
    autoLiftPitch = 0
    state.lookX = targetX
    state.lookY = targetY + 1.15
    state.lookZ = targetZ
    if (!cam) return
    const horiz = Math.cos(state.pitch) * state.distance
    const vert = Math.sin(state.pitch) * state.distance + 1.35
    const desiredX = targetX + Math.sin(state.yaw) * horiz
    const desiredZ = targetZ + Math.cos(state.yaw) * horiz
    cam.position.set(desiredX, Math.max(2.0, targetY + vert), desiredZ)
    cam.lookAt(state.lookX, state.lookY + _snapBoost1F16, state.lookZ)
  }
  return { state, setPovMode, getCameraRelativeDir, applyFollowCamera, snapCamera }
}

// --- SUNNYCARE 4-WING MASTER COORDINATES ---
export const DEPT_LIST = Object.values(DEPARTMENTS_5)
export const RECEPTION_FRONT_POS = { x: -10.5, z: -0.9 }
export const TV_WAIT_POS = { x: 0.0, z: 1.6 }
export const DIRECTOR_DESK_SEAT_POS = { x: -10.5, z: -41.5 }
export const NURSE_STATION_POS = { x: 8.5, z: -24.5 }
export const WARD_VENDING_POS = { x: 12.2, z: 18.5 }
export const CANTEEN_COUNTER_POS = { x: 0.0, z: 38.6 }
export const RESTROOM_POS = { x: -25.5, z: 31.0 }
export const WC_DOOR_WAIT_POS = { x: -37.5, z: 30.0 }
export const KIDS_ZONE_POS = { x: -28.0, z: -5.0 }
export const SURGERY_POS = { x: -28.0, z: -32.0 }
export const NURSERY_POS = { x: -25.5, z: 18.5 }
export const CONNECTOR_POS = { x: -28.0, z: 39.5 }
export const CINEMA_ENTRANCE_POS = { x: -41.0, z: 0.0 }
export const CINEMA_POPCORN_POS = { x: -46.0, z: 8.2 }
export const MARKET_POS = { x: -5.6, z: -1.4 }
export const MATERNITY_POS = { x: -85.0, z: 23.0 }
export const KARAOKE_POS = { x: -53.0, z: 31.0 }
export const BATHHOUSE_POS = { x: -85.0, z: -23.0 }
// [V26_STG1_NO_HOUSE_NUMBERS] Privacy: ZERO real house numbers rendered anywhere in-game!
export const MEADOWVIEW_HOUSES = [
  { id: 'lot_1', addr: 'Meadowview Oak Home', x: -34.0, z: -70.0, rotY: 0, brick: '#9a4c38', stone: '#e5dac3', price: 2200, style: '2-Story Brick & Stone' },
  { id: 'lot_2', addr: 'Meadowview Arch Home', x: -6.0, z: -70.0, rotY: 0, brick: '#8c4433', stone: '#dfd3bc', price: 2500, style: 'Classic Texas Arch' },
  { id: 'lot_3', addr: 'Meadowview Corner Home', x: 12.0, z: -70.0, rotY: 0, brick: '#a3523d', stone: '#ede3ce', price: 2800, style: 'Flagship Corner Home' },
  { id: 'lot_4', addr: 'Clearmeadow Shade Home', x: 56.0, z: -40.0, rotY: -Math.PI / 2, brick: '#7e3f32', stone: '#e3d8c1', price: 2600, style: 'Oak Shade Residence' },
  { id: 'lot_5', addr: 'Clearmeadow Garden Home', x: 56.0, z: -22.0, rotY: -Math.PI / 2, brick: '#9b4f3a', stone: '#e6dcc7', price: 2400, style: 'Corner Lawn Bungalow' },
  { id: 'lot_6', addr: 'Clearmeadow Sunny Villa', x: 56.0, z: -4.0, rotY: -Math.PI / 2, brick: '#874231', stone: '#e6dbc5', price: 2300, style: 'Sunny Siding Villa' },
  { id: 'lot_7', addr: 'Clearmeadow South Porch', x: 56.0, z: 32.0, rotY: -Math.PI / 2, brick: '#9d513b', stone: '#ece2cd', price: 2650, style: 'Garden Porch Estate' },
  { id: 'lot_8', addr: 'Harvest Bend Manor', x: -6.0, z: -90.0, rotY: Math.PI, brick: '#7c3d2f', stone: '#dfd4be', price: 2900, style: 'Two-Story Oak Manor' },
  { id: 'lot_9', addr: 'Graystone Brick Retreat', x: 88.0, z: -62.0, rotY: -Math.PI / 2, brick: '#964935', stone: '#e5dac4', price: 2550, style: 'Warm Brick Retreat' },
  { id: 'lot_10', addr: 'Graystone Parkview Home', x: 88.0, z: -44.0, rotY: -Math.PI / 2, brick: '#8f4736', stone: '#e8dec9', price: 2700, style: 'Ranch Corner Residence' },
]
export const MEDSNACK_TV_POSITIONS = [
  { id: 'tv-lobby', floor: 1, x: 9.2, z: -5.2, label: '📺 Med Snack TV (Lobby)' },
  { id: 'tv-er', floor: 1, x: 13.6, z: 18.5, label: '📺 Med Snack TV (ER Ward)' },
  { id: 'tv-canteen', floor: 1, x: 13.6, z: 34.5, label: '📺 Med Snack TV (Canteen)' },
  { id: 'tv-kids', floor: 1, x: -16.2, z: -8.5, label: '📺 Med Snack TV (Kids Zone)' },
  { id: 'tv-connector', floor: 1, x: -28.0, z: 34.2, label: '📺 Med Snack TV (Grand Connector)' },
  { id: 'tv-2f', floor: 2, x: 0.0, z: 7.8, label: '📺 Med Snack TV (2F Lab)' },
]
export const OUTDOOR_SPAWN_POS = { x: 0.0, z: 4.5 }
export const MAIN_GATE_POS = { x: 15.0, z: 3.0 }
export const CANTEEN_TABLES_6 = [
  { id: 1, x: -8.5, z: 31.2 }, { id: 2, x: 0.0, z: 31.2 }, { id: 3, x: 8.5, z: 31.2 },
  { id: 4, x: -8.5, z: 35.8 }, { id: 5, x: 0.0, z: 35.8 }, { id: 6, x: 8.5, z: 35.8 },
]
export const ELEVATOR_POS = { x: -13.2, z: 8.2 }
export const CHAPEL_ALTAR_POS = { x: 0.0, z: -10.5 }
export const CHAPEL_PEW_SEATS = [
  { id: 1, x: -4.2, z: -3.2 }, { id: 2, x: 4.2, z: -3.2 },
  { id: 3, x: -4.2, z: 0.8 },  { id: 4, x: 4.2, z: 0.8 },
  { id: 5, x: -4.2, z: 4.8 },  { id: 6, x: 4.2, z: 4.8 },
]

// Cute 3D Bandaged Dog / Cat Mesh Builder (used on Floor 4 Rooftop AND as Adopted Lv.4 Follower Pet!)
export function createPetMesh(petSpec, adopted = false) {
  const group = new THREE.Group()
  group.userData.isCharacterRoot = true
  const rig = new THREE.Group()
  group.add(rig)

  const furMat = new THREE.MeshStandardMaterial({ color: petSpec.color || '#f4a261', roughness: 0.65 })
  const earMat = new THREE.MeshStandardMaterial({ color: petSpec.earColor || '#d97706', roughness: 0.7 })
  const darkMat = new THREE.MeshBasicMaterial({ color: '#1f1a17' })
  const noseMat = new THREE.MeshBasicMaterial({ color: petSpec.species === 'cat' ? '#f472b6' : '#1f1a17' })

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 14),
    new THREE.MeshBasicMaterial({ color: '#1f1a17', transparent: true, opacity: 0.18, depthWrite: false })
  )
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02
  group.add(shadow)

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.42, 6, 12), furMat)
  body.rotation.x = Math.PI / 2; body.position.set(0, 0.36, 0)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), furMat)
  head.position.set(0, 0.56, 0.34)
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.14), furMat)
  snout.position.set(0, 0.51, 0.54)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), noseMat)
  nose.position.set(0, 0.53, 0.62)
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), darkMat); eyeL.position.set(-0.09, 0.60, 0.53)
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), darkMat); eyeR.position.set(0.09, 0.60, 0.53)

  if (petSpec.species === 'cat') {
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), earMat); earL.position.set(-0.13, 0.78, 0.32)
    const earR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), earMat); earR.position.set(0.13, 0.78, 0.32)
    rig.add(earL, earR)
  } else {
    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.12), earMat); earL.position.set(-0.22, 0.60, 0.30); earL.rotation.z = 0.28
    const earR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.12), earMat); earR.position.set(0.22, 0.60, 0.30); earR.rotation.z = -0.28
    rig.add(earL, earR)
  }

  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.26, 4, 8), earMat)
  tail.position.set(0, 0.50, -0.36); tail.rotation.x = -0.65
  const legs = []
  ;[[-0.13, 0.18], [0.13, 0.18], [-0.13, -0.18], [0.13, -0.18]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 4, 8), furMat)
    leg.position.set(lx, 0.16, lz)
    rig.add(leg)
    legs.push(leg)
  })

  // Cute visible bandage (for sick rooftop rescue pets) OR pink heart collar (when adopted at Lv.4!)
  const band = makeBandageSprite()
  band.scale.set(0.36, 0.36, 1)
  band.position.set(0, 0.88, 0.34)
  band.visible = !adopted

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.035, 8, 16),
    new THREE.MeshBasicMaterial({ color: adopted ? '#e85d56' : '#38bdf8' })
  )
  collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.44, 0.24)

  const icon = petSpec.species === 'cat' ? '🐱' : '🐶'
  const tag = makeTextSprite(
    adopted ? `${icon} ${petSpec.name} ❤️` : `${icon} ${petSpec.name} 🩹`,
    adopted ? 'rgba(232,93,86,0.92)' : 'rgba(255,255,255,0.94)',
    adopted ? '#ffffff' : '#1f1a17',
    0.34
  )
  tag.sprite.position.set(0, 1.24, 0)

  body.userData = { interact: 'rooftop_pet', petId: petSpec.id }
  head.userData = { interact: 'rooftop_pet', petId: petSpec.id }
  tag.sprite.userData = { interact: 'rooftop_pet', petId: petSpec.id }
  rig.add(body, head, snout, nose, eyeL, eyeR, tail, band, collar, tag.sprite)

  return { group, rig, body, head, tail, legs, band, tag, petSpec }
}

// V13 PRIVATE HALLWAY ROOMS (LEFT WING A + RIGHT WING B OFF CENTRAL HALLWAY x = -3.6..+3.6, z = -28..-7!)
export const HALLWAY_ROOMS_5 = {
  er:        { id: 'er',        side: 'left',  doorX: -3.6, doorZ: -10.5, minX: -14.8, maxX: -3.6, minZ: -13.9, maxZ: -7.1,  deskX: -11.4, chairX: -8.2 },
  internal:  { id: 'internal',  side: 'left',  doorX: -3.6, doorZ: -17.5, minX: -14.8, maxX: -3.6, minZ: -20.9, maxZ: -14.1, deskX: -11.4, chairX: -8.2 },
  surgery:   { id: 'surgery',   side: 'left',  doorX: -3.6, doorZ: -24.5, minX: -14.8, maxX: -3.6, minZ: -27.9, maxZ: -21.1, deskX: -11.4, chairX: -8.2 },
  ent_derm:  { id: 'ent_derm',  side: 'right', doorX:  3.6, doorZ: -10.5, minX:   3.6, maxX: 14.8, minZ: -13.9, maxZ: -7.1,  deskX:  11.4, chairX:  8.2 },
  uro_psych: { id: 'uro_psych', side: 'right', doorX:  3.6, doorZ: -17.5, minX:   3.6, maxX: 14.8, minZ: -20.9, maxZ: -14.1, deskX:  11.4, chairX:  8.2 },
}

export function getDeptRoomPositions(deptId) {
  const r = HALLWAY_ROOMS_5[deptId] || HALLWAY_ROOMS_5.internal
  const isLeft = r.side === 'left'
  const hallwaySpotX = isLeft ? -2.2 : 2.2
  return {
    side: r.side,
    doorX: r.doorX,
    doorZ: r.doorZ,
    hallwaySpot: { x: hallwaySpotX, z: r.doorZ },
    doctorDesk: { x: r.deskX, z: r.doorZ },
    patientChair: { x: r.chairX, z: r.doorZ },
    patientFacing: isLeft ? -Math.PI / 2 : Math.PI / 2,
    doctorFacing: isLeft ? Math.PI / 2 : -Math.PI / 2,
    waitChair1: { x: isLeft ? -6.0 : 6.0, z: r.doorZ - 2.0 },
    waitChair2: { x: isLeft ? -6.0 : 6.0, z: r.doorZ + 2.0 },
  }
}

export function isPositionInsideExamRoom(x, z, floor = 1) {
  if (floor !== 1) return false
  if (z >= -7.0 || z <= -28.0) return false
  if (x < -3.7 && x > -14.8) return true
  if (x > 3.7 && x < 14.8 && z > -21.0) return true // Right Wing rooms (z=-21..-7); z=-28..-21 is open Nurse Station!
  return false
}

export const AI_DOCTOR_DESK_POS = getDeptRoomPositions('internal').doctorDesk
export const PATIENT_MAIN_CHAIR_POS = getDeptRoomPositions('internal').patientChair
export const SIDE_CHAIR_SLOTS = [
  { slot: 1, x: -6.0, z: -15.5 },
  { slot: 2, x: -6.0, z: -19.5 },
  { slot: 3, x: 6.0, z: -12.5 },
]

// 10 Hospital Bed Positions inside ER / Follow-Up Ward (2 neat rows of 5!)
export const WARD_BED_POSITIONS = [
  { bed: 1, x: -11.0, z: 14.4 }, { bed: 2, x: -5.5, z: 14.4 }, { bed: 3, x: 0.0, z: 14.4 }, { bed: 4, x: 5.5, z: 14.4 }, { bed: 5, x: 11.0, z: 14.4 },
  { bed: 6, x: -11.0, z: 22.6 }, { bed: 7, x: -5.5, z: 22.6 }, { bed: 8, x: 0.0, z: 22.6 }, { bed: 9, x: 5.5, z: 22.6 }, { bed: 10, x: 11.0, z: 22.6 },
]

const SOLID_BOXES = [
  { minX: -12.9, maxX: -8.1, minZ: -4.4, maxZ: -2.2 },   // Reception Desk
  { minX: 11.8, maxX: 14.3, minZ: -2.6, maxZ: 0.2 },      // Lobby Donate Vending Machine
  { minX: 12.6, maxX: 14.5, minZ: 17.2, maxZ: 19.8 },     // Ward Free Drink Vending Machine
  { minX: -12.5, maxX: -8.5, minZ: -41.4, maxZ: -39.6 },  // Director Executive Desk
  { minX: -6.0, maxX: 6.0, minZ: 40.0, maxZ: 42.2 },      // Canteen Serving Counter
]

// 4 Internal Partition Walls dividing the 5 Diagnostic Rooms (x = -9, -3, +3, +9 from z=-17.3 to -7.0)
const ROOM_DIVIDERS_X = [-9.0, -3.0, 3.0, 9.0]

let _activeCustomBounds = []
let _activeCustomDoors = []
export function setCustomWalkBounds(bounds = [], doors = []) {
  _activeCustomBounds = Array.isArray(bounds) ? bounds : []
  _activeCustomDoors = Array.isArray(doors) ? doors : []
}

export const WEST_WALL_SEGMENTS_1F = [
  // Surgery <-> Kids (z = -20, Door at x = -31.5..-24.5)
  { axis: 'z', pos: -20.0, min: -41.0, max: -31.5 },
  { axis: 'z', pos: -20.0, min: -24.5, max: -15.0 },
  // Surgery West Glass Wall (x = -41, z = -44..-20)
  { axis: 'x', pos: -41.0, min: -44.0, max: -20.0 },
  // Kids <-> Nursery Solid Glass Divider (z = 10, x = -36..-15 -> 0 Kids bleed into Nursery!)
  { axis: 'z', pos: 10.0, min: -36.0, max: -15.0 },
  // West Service Corridor <-> Nursery Glass Wall (x = -36, Door at z = 13.5..19.5)
  { axis: 'x', pos: -36.0, min: 10.0, max: 13.5 },
  { axis: 'x', pos: -36.0, min: 19.5, max: 27.0 },
  // Nursery <-> WC Wall (z = 27, x = -36..-15)
  { axis: 'z', pos: 27.0, min: -36.0, max: -15.0 },
  // WC <-> Grand Connector Wall (z = 35, x = -36..-15)
  { axis: 'z', pos: 35.0, min: -36.0, max: -15.0 },
  // Twin Cinema East Wall (x = -41, Door at z = -3.5..+3.5)
  { axis: 'x', pos: -41.0, min: -20.0, max: -3.5 },
  { axis: 'x', pos: -41.0, min: 3.5, max: 12.0 },
  // Twin Cinema South Wall (z = 12, NEW Door at x = -56.5..-49.5 into Cross-Corridor!)
  { axis: 'z', pos: 12.0, min: -65.0, max: -56.5 },
  { axis: 'z', pos: 12.0, min: -49.5, max: -41.0 },
  // Twin Cinema West Wall (x = -65, Door at z = -22..-14 into West Spine)
  { axis: 'x', pos: -65.0, min: -44.0, max: -22.0 },
  { axis: 'x', pos: -65.0, min: -14.0, max: 12.0 },
  // Karaoke North Wall (z = 18, Door at x = -56.5..-49.5 into Cross-Corridor)
  { axis: 'z', pos: 18.0, min: -65.0, max: -56.5 },
  { axis: 'z', pos: 18.0, min: -49.5, max: -41.0 },
  // Karaoke East Wall (x = -41, Door at z = 35.5..42.5 into Grand Connector!)
  { axis: 'x', pos: -41.0, min: 18.0, max: 35.5 },
  { axis: 'x', pos: -41.0, min: 42.5, max: 44.0 },
  // Karaoke West Wall (x = -65, Door at z = 27.5..34.5 into West Spine — UNBLOCKED!)
  { axis: 'x', pos: -65.0, min: 18.0, max: 27.5 },
  { axis: 'x', pos: -65.0, min: 34.5, max: 44.0 },
  // Grand Spa East Glass Wall (x = -71, Door at z = -27..-19 into West Spine)
  { axis: 'x', pos: -71.0, min: -44.0, max: -27.0 },
  { axis: 'x', pos: -71.0, min: -19.0, max: -2.0 },
  // Grand Spa South Wall & Courtyard North Border (z = -2, x = -99..-71)
  { axis: 'z', pos: -2.0, min: -99.0, max: -71.0 },
  // Grand Maternity North Wall & Courtyard South Border (z = +2, x = -99..-71)
  { axis: 'z', pos: 2.0, min: -99.0, max: -71.0 },
  // Grand Maternity East Glass Wall (x = -71, Door at z = 18..26 into West Spine!)
  { axis: 'x', pos: -71.0, min: 2.0, max: 18.0 },
  { axis: 'x', pos: -71.0, min: 26.0, max: 44.0 },
]

export function computeHospitalPath(x1, z1, x2, z2, floor = 1) {
  if (floor !== 1 || Math.hypot(x2 - x1, z2 - z1) < 3.2) return [{ x: x2, z: z2 }]
  const nodes = [
    { id: 'lobby', x: 0.0, z: 3.0 },
    { id: 'lobby_w', x: -12.0, z: 3.8 },
    { id: 'lobby_e', x: 12.0, z: 3.0 },
    { id: 'west_gate', x: -15.0, z: 3.8 },
    { id: 'main_gate', x: 15.0, z: 3.0 },
    { id: 'outside', x: 24.0, z: 3.0 },
    { id: 'hall_door', x: 0.0, z: -7.0 },
    { id: 'hall_mid', x: 0.0, z: -17.5 },
    { id: 'hall_n', x: 0.0, z: -28.0 },
    { id: 'gym', x: 0.0, z: -34.0 },
    { id: 'ward_door', x: 0.0, z: 10.0 },
    { id: 'ward_mid', x: 0.0, z: 18.5 },
    { id: 'ward_w', x: -15.0, z: 18.0 },
    { id: 'canteen_door', x: 0.0, z: 27.0 },
    { id: 'canteen', x: 0.0, z: 35.5 },
    { id: 'canteen_w', x: -15.0, z: 38.5 },
    { id: 'kids_mid', x: -28.0, z: -4.0 },
    { id: 'surg_door', x: -28.0, z: -20.0 },
    { id: 'surgery', x: -28.0, z: -32.0 },
    { id: 'svc_n', x: -38.5, z: 10.0 },
    { id: 'svc_mid', x: -38.5, z: 16.5 },
    { id: 'svc_wc', x: -38.5, z: 30.0 },
    { id: 'wc_in', x: -25.5, z: 30.0 },
    { id: 'nursery', x: -25.5, z: 18.5 },
    { id: 'connector', x: -28.0, z: 39.5 },
    { id: 'kar_e', x: -41.0, z: 39.0 },
    { id: 'karaoke', x: -53.0, z: 31.0 },
    { id: 'cross_e', x: -53.0, z: 15.0 },
    { id: 'cross_w', x: -68.0, z: 15.0 },
    { id: 'cin_door', x: -41.0, z: 0.0 },
    { id: 'cinema', x: -53.0, z: -8.0 },
    { id: 'spine_n', x: -68.0, z: -23.0 },
    { id: 'spine_s', x: -68.0, z: 22.0 },
    { id: 'spa', x: -84.0, z: -22.0 },
    { id: 'maternity', x: -84.0, z: 22.0 },
  ]
  const edges = [
    ['lobby', 'lobby_w'], ['lobby', 'lobby_e'], ['lobby', 'hall_door'], ['lobby', 'ward_door'],
    ['lobby_w', 'west_gate'], ['west_gate', 'kids_mid'],
    ['lobby_e', 'main_gate'], ['main_gate', 'outside'],
    ['hall_door', 'hall_mid'], ['hall_mid', 'hall_n'], ['hall_n', 'gym'],
    ['ward_door', 'ward_mid'], ['ward_mid', 'canteen_door'], ['ward_mid', 'ward_w'], ['ward_w', 'nursery'],
    ['canteen_door', 'canteen'], ['canteen', 'canteen_w'], ['canteen_w', 'connector'],
    ['kids_mid', 'surg_door'], ['surg_door', 'surgery'],
    ['kids_mid', 'svc_n'], ['svc_n', 'svc_mid'], ['svc_mid', 'svc_wc'], ['svc_wc', 'wc_in'], ['svc_wc', 'connector'],
    ['svc_mid', 'nursery'], ['svc_mid', 'cross_e'], ['cross_e', 'cross_w'],
    ['connector', 'kar_e'], ['kar_e', 'karaoke'], ['karaoke', 'cross_e'], ['karaoke', 'spine_s'], ['cinema', 'cross_e'],
    ['kids_mid', 'cin_door'], ['cin_door', 'cinema'], ['cinema', 'spine_n'],
    ['cross_w', 'spine_n'], ['cross_w', 'spine_s'],
    ['spine_n', 'spa'], ['spine_s', 'maternity'],
  ]
  _activeCustomDoors.forEach((dr, i) => {
    const id = 'cd_' + i
    nodes.push({ id, x: dr.x, z: dr.z })
    const near = [...nodes].filter((n) => n.id !== id).sort((a, b) => Math.hypot(a.x - dr.x, a.z - dr.z) - Math.hypot(b.x - dr.x, b.z - dr.z)).slice(0, 3)
    near.forEach((n) => edges.push([id, n.id]))
  })
  const adj = new Map(nodes.map((n) => [n.id, []]))
  const byId = new Map(nodes.map((n) => [n.id, n]))
  for (const [a, b] of edges) {
    if (adj.has(a) && adj.has(b)) { adj.get(a).push(b); adj.get(b).push(a) }
  }
  const zoneOf = (x, z) => {
    if (x > 15.0) return 'outside'
    if (x >= -15.0) {
      if (z < -28.0) return 'gym'
      if (z < -7.0) return 'hall_mid'
      if (z <= 10.0) return 'lobby'
      if (z <= 27.0) return 'ward_mid'
      return 'canteen'
    }
    if (x >= -41.0) {
      if (z < -20.0) return 'surgery'
      if (z <= 10.0) return 'kids_mid'
      if (z >= 35.0) return 'connector'
      if (x <= -36.0) return z < 23.0 ? 'svc_mid' : 'svc_wc'
      return z < 27.0 ? 'nursery' : 'wc_in'
    }
    if (x >= -65.0) {
      if (z <= 12.0) return 'cinema'
      if (z <= 18.0) return 'cross_e'
      return 'karaoke'
    }
    if (x >= -71.0) return z < 0 ? 'spine_n' : 'spine_s'
    return z < 0 ? 'spa' : 'maternity'
  }
  const sZone = zoneOf(x1, z1), eZone = zoneOf(x2, z2)
  if (sZone === eZone) return [{ x: x2, z: z2 }]
  const q = [[sZone]], vis = new Set([sZone])
  let found = null
  while (q.length > 0) {
    const curPath = q.shift()
    const last = curPath[curPath.length - 1]
    if (last === eZone) { found = curPath; break }
    for (const nxt of adj.get(last) || []) {
      if (!vis.has(nxt)) { vis.add(nxt); q.push([...curPath, nxt]) }
    }
  }
  if (!found || found.length <= 1) return [{ x: x2, z: z2 }]
  const pts = []
  for (let i = 1; i < found.length; i++) {
    const nd = byId.get(found[i])
    if (nd && Math.hypot(nd.x - x2, nd.z - z2) > 1.8 && Math.hypot(nd.x - x1, nd.z - z1) > 1.2) {
      pts.push({ x: nd.x, z: nd.z })
    }
  }
  pts.push({ x: x2, z: z2 })
  return pts
}

export function resolveHospitalMovement(prevX, prevZ, rawX, rawZ, {
  floor = 1,
  halfWidth = 14.2,
  canEnterExamRoom = true,
  unlockedDeptId = null,
  allDoorsOpen = false,
  canteenUnlocked = false,
  lockedInExamRoom = false,
  onBlockedDoor = null,
  onWrongDoor = null,
  onLockedCanteen = null,
  cinemaUnlocked = false,
  onLockedCinema = null,
  onLockedInExamRoom = null,
  playerLevel = 4,
  bypassLevelGates = true,
  onLockedZone = null,
} = {}) {
  if (floor === 1 && _activeCustomDoors.length > 0) {
    for (const dr of _activeCustomDoors) {
      if (Math.hypot(rawX - dr.x, rawZ - dr.z) <= 2.95) {
        return { x: Math.max(-110, Math.min(130, rawX)), z: Math.max(-95, Math.min(95, rawZ)) }
      }
    }
  }
  if (floor === 1 && _activeCustomBounds.length > 0) {
    for (const b of _activeCustomBounds) {
      if (rawX >= b.x1 && rawX <= b.x2 && rawZ >= b.z1 && rawZ <= b.z2) {
        return { x: Math.max(-110, Math.min(130, rawX)), z: Math.max(-95, Math.min(95, rawZ)) }
      }
    }
  }
  // FLOOR 4: Sunny Rooftop Pet Sanctuary
  if (floor === 4) {
    return { x: Math.max(-13.8, Math.min(13.8, rawX)), z: Math.max(-13.8, Math.min(9.5, rawZ)) }
  }
  // FLOOR 3: Prayer Chapel
  if (floor === 3) {
    return { x: Math.max(-13.8, Math.min(13.8, rawX)), z: Math.max(-13.5, Math.min(9.2, rawZ)) }
  }

  // FLOOR 1 & FLOOR 2 SHARE THE CLEAN CENTRAL HALLWAY + PRIVATE LEFT/RIGHT ROOMS LAYOUT!
  // Hard-clamp strictly INSIDE the 3D perimeter walls (x = -15..+15, z = -44..+44 on 1F, -44..+10 on 2F)!
  const strictHalfW = 14.15
  const minWestX = floor === 1 ? -98.2 : -strictHalfW
  const maxOutdoorX = floor === 1 ? 124.0 : strictHalfW
  const minWorldZ = floor === 1 ? -72.0 : -43.0
  const maxWorldZ = floor === 2 ? 9.1 : (floor === 1 ? 82.0 : 43.0)
  let x = Math.max(minWestX, Math.min(maxOutdoorX, rawX))
  let z = Math.max(minWorldZ, Math.min(maxWorldZ, rawZ))
  prevX = Math.max(minWestX, Math.min(maxOutdoorX, prevX))
  prevZ = Math.max(minWorldZ, Math.min(maxWorldZ, prevZ))

  if (floor === 1) {
    // A. OUTDOOR TEXAS CITY (Meadowview Ln x > 15.0 & Ranch Rd South Boulevard z > 44.5)
    const inMainGate = z >= 0.4 && z <= 5.6
    if (prevX <= 15.0 && prevZ <= 44.5 && x > 14.25 && !inMainGate) x = 14.25
    else if (prevX > 15.0 && x < 15.65 && !inMainGate && z <= 44.5 && z >= -44.5) x = 15.65

    // [V26_STG1_SACHSE_WALK_BOUNDS] Free Lv.1 strolling across full North-Up Sachse / Meadowview town (Meadowview, Clearmeadow, Church, Pool, Park, Montessori)
    // [V26_STG1B_OUTDOOR_GATE_FIX] Handle both already-outside AND stepping out through Main Gate (x > 15.0)
    const prevOut = prevX > 15.0 || prevZ > 44.5 || prevZ < -44.5 || x > 15.0 || z > 44.5 || z < -44.5
    if (prevOut) {
      // [V26_STG2_FULL_WALK_BOUNDS] Full stroll bounds covering Meadowview, Clearmeadow, Canyon Crest, Pool, Montessori & J.K. Sachse Park
      // [V26_STG2B_ORIENTED_WALK_BOUNDS] Full stroll bounds covering Meadowview (+X), Clearmeadow (+Z), Harvest Bend (-Z), Pool, Montessori & Park
      // [V26_STG2E_WALK_BOUNDS]
      const nx = Math.max(-180.0, Math.min(142.0, x))
      const nz = Math.max(-96.0, Math.min(126.0, z))
      // Allow re-entering hospital smoothly via Main Gate (x=15, z in [0.4, 5.6])
      if (nx <= 15.0 && nz >= -44.5 && nz <= 44.5 && !inMainGate) {
        if (prevZ < -44.5) return { x: nx, z: -45.2 }
        if (prevZ > 44.5) return { x: nx, z: 45.2 }
        return { x: 15.65, z: nz }
      }
      return { x: nx, z: nz }
    }

    // B. V25.4 4-COLUMN WEST COMPLEX ARCHWAYS AT x = -15.0 (SMOOTH 2-WAY WALK IN & OUT!)
    const inLobbyKidsArch = z >= 0.5 && z <= 7.2
    const inWardNurseryArch = z >= 14.8 && z <= 21.2
    const inCanteenConnArch = z >= 34.5 && z <= 41.5
    // [V26_STG1_STORY_LEVEL_GATES] Story-driven level locks (Canteen & Lobby/2 Clinics/Town ALWAYS open at Lv.1!)
    const effLvl = (typeof window !== 'undefined' && Number(window.__v26StagingEffLvl)) ? Number(window.__v26StagingEffLvl) : 1
    const canCanteen = true
    const canWard = true
    const canNursery = effLvl >= 2
    const canSurgery = effLvl >= 3
    const canKaraoke = effLvl >= 3
    const canSpa = effLvl >= 3
    const canMaternity = effLvl >= 3
    const canCinema = Boolean(cinemaUnlocked) || effLvl >= 2
    if (effLvl < 2 && prevZ >= -27.2 && z < -27.2 && x >= -15.0 && x <= 15.0) {
      z = -27.2
      if (typeof window !== 'undefined' && typeof window.__notifyStoryGateStaging === 'function') window.__notifyStoryGateStaging('gym', 2)
    }
    const fireLock = (reqLvl) => {
      if (typeof onLockedZone === 'function') onLockedZone(reqLvl)
      else if (reqLvl === 4 && typeof onLockedCinema === 'function') onLockedCinema()
      else if (reqLvl === 3 && typeof onLockedCanteen === 'function') onLockedCanteen()
    }

    const inAnyWestArch = inLobbyKidsArch || inWardNurseryArch || inCanteenConnArch
    if (prevX >= -15.0 && x < -14.25) {
      if (!inAnyWestArch) x = -14.25
      else if (inWardNurseryArch && !canNursery) { x = -14.25; fireLock(2) }
    } else if (prevX < -15.0 && x > -15.55) {
      if (!inAnyWestArch) x = -15.55
      else if (inWardNurseryArch && !canWard) { x = -15.55; fireLock(2) }
      else if (inCanteenConnArch && !canCanteen) { x = -15.55; fireLock(3) }
    }

    if (x < -15.0) {
      // LEVEL-GATED ZONES IN WEST COMPLEX (Lv.1 walks freely through Kids, West Service Corridor, WC, Cross-Corridor, Spine & Grand Connector!)
      if (x >= -41.0 && z < -20.0 && !canSurgery) {
        if (prevZ >= -20.0) { z = -19.55; fireLock(3) }
        else if (prevX < -41.0) { x = -41.45; fireLock(3) }
      }
      if (x > -36.0 && z > 10.0 && z < 27.0 && !canNursery) {
        if (prevX <= -36.0) { x = -36.45; fireLock(2) }
        else if (prevZ <= 10.0) { z = 9.55; fireLock(2) }
        else if (prevZ >= 27.0) { z = 27.45; fireLock(2) }
      }
      if (x < -41.0 && x > -65.0 && z < 12.0 && !canCinema) {
        if (prevX >= -41.0) { x = -40.55; fireLock(4) }
        else if (prevX <= -65.0) { x = -65.45; fireLock(4) }
        else if (prevZ >= 12.0) { z = 12.45; fireLock(4) }
      }
      if (x < -41.0 && x > -65.0 && z > 18.0 && !canKaraoke) {
        if (prevX >= -41.0) { x = -40.55; fireLock(3) }
        else if (prevX <= -65.0) { x = -65.45; fireLock(3) }
        else if (prevZ <= 18.0) { z = 17.55; fireLock(3) }
      }
      if (x < -71.0 && z < -2.0 && !canSpa) {
        if (prevX >= -71.0) { x = -70.55; fireLock(3) }
        else if (prevZ >= -2.0) { z = -1.55; fireLock(3) }
      }
      if (x < -71.0 && z > 2.0 && !canMaternity) {
        if (prevX >= -71.0) { x = -70.55; fireLock(2) }
        else if (prevZ <= 2.0) { z = 1.55; fireLock(2) }
      }
      const wallMargin = 0.42
      for (const seg of WEST_WALL_SEGMENTS_1F) {
        if (seg.axis === 'x') {
          if (z >= seg.min - 0.12 && z <= seg.max + 0.12) {
            if (prevX >= seg.pos && x < seg.pos + wallMargin) x = seg.pos + wallMargin
            else if (prevX < seg.pos && x > seg.pos - wallMargin) x = seg.pos - wallMargin
          }
        } else {
          if (x >= seg.min - 0.12 && x <= seg.max + 0.12) {
            if (prevZ >= seg.pos && z < seg.pos + wallMargin) z = seg.pos + wallMargin
            else if (prevZ < seg.pos && z > seg.pos - wallMargin) z = seg.pos - wallMargin
          }
        }
      }
      // V25.4 FIX: NEVER trap players at -15.4 when walking East out through an open West Archway!
      const canExitEastArch = inLobbyKidsArch || (inWardNurseryArch && canWard) || (inCanteenConnArch && canCanteen)
      const maxWestX = canExitEastArch ? -14.5 : -15.4
      return { x: Math.max(-98.2, Math.min(maxWestX, x)), z: Math.max(-43.2, Math.min(43.2, z)) }
    }
  }

  const inHallArch = Math.abs(x) <= 3.2

  // 1. Lobby <-> Central Hallway Wall at z = -7.0 (Wide open center archway x in [-3.2, 3.2]!)
  if (prevZ >= -7.0 && z < -6.55 && !inHallArch) z = -6.55
  else if (prevZ < -7.0 && z > -7.45 && !inHallArch) z = -7.45

  // 2. Central Hallway <-> North Wing (Director/Gym on 1F, X-Ray/CT on 2F) at z = -28.0
  if (prevZ >= -28.0 && z < -27.55 && !inHallArch) z = -27.55
  else if (prevZ < -28.0 && z > -28.45 && !inHallArch) z = -28.45

  // 3. Inside Hallway Wing (z between -28 and -7): Left Wall (x = -3.6) & Right Wall (x = +3.6) with Private Room Doors!
  if (z < -7.0 && z > -28.0) {
    const leftRooms = [HALLWAY_ROOMS_5.er, HALLWAY_ROOMS_5.internal, HALLWAY_ROOMS_5.surgery]
    const rightRooms = [HALLWAY_ROOMS_5.ent_derm, HALLWAY_ROOMS_5.uro_psych]

    // Crossing LEFT hallway wall (x = -3.6)
    if (prevX >= -3.6 && x < -3.2) {
      const hitL = leftRooms.find((r) => Math.abs(z - r.doorZ) <= 1.35)
      if (!hitL) {
        x = -3.2
      } else if (floor === 1) {
        const allowed = allDoorsOpen || (canEnterExamRoom && (!unlockedDeptId || hitL.id === unlockedDeptId))
        if (!allowed) {
          x = -3.2
          if (canEnterExamRoom && unlockedDeptId && hitL.id !== unlockedDeptId) {
            if (typeof onWrongDoor === 'function') onWrongDoor(hitL.id)
          } else if (typeof onBlockedDoor === 'function') onBlockedDoor(hitL.id)
        }
      }
    } else if (prevX < -3.6 && x > -4.0) {
      const hitL = leftRooms.find((r) => Math.abs(z - r.doorZ) <= 1.35)
      if (!hitL) {
        x = -4.0
      }
    }

    // Crossing RIGHT hallway wall (x = +3.6)
    if (prevX <= 3.6 && x > 3.2) {
      const hitR = rightRooms.find((r) => Math.abs(z - r.doorZ) <= 1.35)
      const hitOpenNurse = Math.abs(z - -24.5) <= 1.55
      if (!hitR && !hitOpenNurse) {
        x = 3.2
      } else if (hitR && floor === 1) {
        const allowed = allDoorsOpen || (canEnterExamRoom && (!unlockedDeptId || hitR.id === unlockedDeptId))
        if (!allowed) {
          x = 3.2
          if (canEnterExamRoom && unlockedDeptId && hitR.id !== unlockedDeptId) {
            if (typeof onWrongDoor === 'function') onWrongDoor(hitR.id)
          } else if (typeof onBlockedDoor === 'function') onBlockedDoor(hitR.id)
        }
      }
    } else if (prevX > 3.6 && x < 4.0) {
      const hitR = rightRooms.find((r) => Math.abs(z - r.doorZ) <= 1.35)
      const hitOpenNurse = Math.abs(z - -24.5) <= 1.55
      if (!hitR && !hitOpenNurse) {
        x = 4.0
      }
    }

    // Solid horizontal privacy walls separating adjacent rooms at z = -14.0 & z = -21.0 (only inside Left/Right wings!)
    if (Math.abs(x) > 3.7) {
      for (const wz of [-14.0, -21.0]) {
        if (prevZ >= wz && z < wz + 0.42) z = wz + 0.42
        else if (prevZ < wz && z > wz - 0.42) z = wz - 0.42
      }
    }
  }

  if (floor === 2) return { x, z }

  // 4. Wall between Main Lobby (z < 10) and ER Inpatient Ward (z > 10 · Lv.2)
  const _lvl1 = 99
  const inWardArch = Math.abs(x) <= 4.5
  if (prevZ <= 10.0 && z > 9.55) {
    if (!inWardArch || _lvl1 < 2) {
      z = 9.55
      if (inWardArch && _lvl1 < 2 && typeof onLockedZone === 'function') onLockedZone(2)
    }
  } else if (prevZ > 10.0 && z < 10.45 && !inWardArch) z = 10.45

  // 5. Glass Wall between ER Ward (z < 27) and Social Hospital Canteen (z > 27 · Lv.3)
  const inCanteenDoor = Math.abs(x) <= 3.2
  if (prevZ <= 27.0 && z > 26.55) {
    if (!inCanteenDoor || _lvl1 < 3) {
      z = 26.55
      if (inCanteenDoor && _lvl1 < 3) {
        if (typeof onLockedZone === 'function') onLockedZone(3)
        else if (typeof onLockedCanteen === 'function') onLockedCanteen()
      }
    }
  } else if (prevZ > 27.0 && z < 27.45 && !inCanteenDoor) z = 27.45

  // 6. Solid furniture boxes
  const pad = 0.42
  for (const b of SOLID_BOXES) {
    const minX = b.minX - pad, maxX = b.maxX + pad
    const minZ = b.minZ - pad, maxZ = b.maxZ + pad
    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      const dL = Math.abs(x - minX), dR = Math.abs(maxX - x), dT = Math.abs(z - minZ), dB = Math.abs(maxZ - z)
      const m = Math.min(dL, dR, dT, dB)
      if (m === dL) x = minX; else if (m === dR) x = maxX; else if (m === dT) z = minZ; else z = maxZ
    }
  }

  const crossingWest = floor === 1 && ((z >= 0.5 && z <= 7.2) || (z >= 14.8 && z <= 21.2) || (z >= 34.5 && z <= 41.5))
  if (x <= 15.0 && !crossingWest && x >= -15.0) x = Math.max(-strictHalfW, Math.min(14.85, x))
  z = Math.max(-43.0, Math.min(43.0, z))
  return { x, z }
}

// --- PROCEDURAL TEXTURES ---
function makeTileTexture(baseColor, lineColor, accentColor, repX = 16, repY = 10) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = baseColor; ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = accentColor; ctx.fillRect(0, 0, 128, 128); ctx.fillRect(128, 128, 128, 128)
  ctx.strokeStyle = lineColor; ctx.lineWidth = 3
  ctx.strokeRect(0, 0, 128, 128); ctx.strokeRect(128, 0, 128, 128)
  ctx.strokeRect(0, 128, 128, 128); ctx.strokeRect(128, 128, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repX, repY); tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

const SIGN_I18N_VI = {
  'Clinics': 'Phòng Khám', 'Nurse': 'Trạm Y Tá', 'Reception': 'Lễ Tân', 'ER Ward': 'Cấp Cứu',
  'Canteen': 'Căn Tin', 'Kids': 'Khu Trẻ Em', 'Cinema': 'Rạp Phim', 'Popcorn': 'Bắp Rang',
  'Maternity': 'Hộ Sinh', 'Spa': 'Đại Spa', 'Gym': 'Phòng Gym', 'Director': 'Viện Trưởng',
  'Market': 'Cửa Hàng', 'West Wing': 'Cánh Tây', '2F Labs': 'Xét Nghiệm 2F', 'X-Ray': 'X-Quang',
  'Pets': 'Thú Cưng 4F', '🔪 Surgery Center (3 OR)': '🔪 Phòng Phẫu Thuật (3 OR)',
  '👶 Newborn Nursery & NICU': '👶 Phòng Sơ Sinh & NICU', '👶 Nursery & NICU': '👶 Sơ Sinh & NICU',
  '🎤 Karaoke Gallery': '🎤 Sảnh Karaoke', '🎬 Twin Cinema & IMAX': '🎬 Rạp Phim Đôi & IMAX',
  '🎬 Cinema Entrance': '🎬 Lối Vào Rạp Phim', '🛁 Grand Spa & Aesthetics': '🛁 Đại Tổ Hợp Spa',
  '🤰 Grand Maternity Center': '🤰 Trung Tâm Hộ Sinh', '👶 4D Ultrasound': '👶 Siêu Âm 4D',
  'Tap Stage to Sing & Dance': 'Bấm Sân Khấu Để Hát & Nhảy',
  '🎬 IMAX 3D · HUMAN BODY JOURNEY': '🎬 IMAX 3D · HÀNH TRÌNH CƠ THỂ NGƯỜI',
  'VIP Lounge · Double Sofas': 'Phòng VIP · Ghế Đôi',
  'FOR SALE': 'ĐANG BÁN',
  'Karaoke': 'Phòng Karaoke',
  'WC': 'Nhà Vệ Sinh',
  'SunnyCare': 'SunnyCare',
  'Elevator · 1F': 'Thang Máy · 1F',
  'Elevator · 2F': 'Thang Máy · 2F',
  'Elevator · 3F': 'Thang Máy · 3F',
  'Elevator · 4F': 'Thang Máy · 4F',
}
const DYNAMIC_SIGN_REGISTRY = []
function drawSignCanvas(ctx, title, subtitle, bg, fg, subFg) {
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 140)
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, 496, 124)
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const cleanSub = String(subtitle || '').trim()
  if (!cleanSub) {
    ctx.fillStyle = fg; ctx.font = '800 50px -apple-system, sans-serif'
    ctx.fillText(title, 256, 72, 468)
  } else {
    ctx.fillStyle = fg; ctx.font = 'bold 36px -apple-system, sans-serif'
    ctx.fillText(title, 256, 52, 470)
    ctx.fillStyle = subFg; ctx.font = '600 22px -apple-system, sans-serif'
    ctx.fillText(cleanSub, 256, 102, 470)
  }
}
function refreshAllSignTextures(isVi) {
  for (const s of DYNAMIC_SIGN_REGISTRY) {
    const t = isVi ? (SIGN_I18N_VI[s.enTitle] || s.enTitle) : s.enTitle
    const sub = isVi ? (SIGN_I18N_VI[s.enSub] || s.enSub) : s.enSub
    drawSignCanvas(s.ctx, t, sub, s.bg, s.fg, s.subFg)
    s.tex.needsUpdate = true
  }
}
function makeSignTexture(title, subtitle = '', bg = '#1d4e4a', fg = '#ffffff', subFg = '#d9f3ef') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 140
  const ctx = c.getContext('2d')
  drawSignCanvas(ctx, title, subtitle, bg, fg, subFg)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  if (SIGN_I18N_VI[title] || SIGN_I18N_VI[subtitle]) {
    DYNAMIC_SIGN_REGISTRY.push({ ctx, tex, enTitle: title, enSub: subtitle, bg, fg, subFg })
  }
  return tex
}

function makeTvTexture({ header = '☀️ SUNNYCARE HOSPITAL', callingCode = 'Q101', sub = '→ RECEPTION DESK', nextList = ['Q102', 'Q103'], highlight = false } = {}) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#12191c'; ctx.fillRect(0, 0, 768, 256)
  ctx.fillStyle = highlight ? '#1b4d3e' : '#1d3557'; ctx.fillRect(0, 0, 768, 56)
  ctx.strokeStyle = highlight ? '#2ecc71' : '#f4a261'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 760, 248)
  ctx.fillStyle = '#f8f9fa'; ctx.font = 'bold 28px -apple-system, sans-serif'; ctx.textAlign = 'center'
  ctx.fillText(header, 384, 38)
  ctx.fillStyle = '#1b262c'; ctx.beginPath(); ctx.roundRect(24, 72, 430, 160, 16); ctx.fill()
  ctx.fillStyle = highlight ? '#52ffb8' : '#ff6b6b'; ctx.font = '900 84px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center'
  ctx.fillText(`#${callingCode}`, 239, 164)
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 24px -apple-system, sans-serif'
  ctx.fillText(sub, 239, 212)
  ctx.fillStyle = '#1b262c'; ctx.beginPath(); ctx.roundRect(474, 72, 270, 160, 16); ctx.fill()
  ctx.fillStyle = '#90e0ef'; ctx.font = 'bold 20px -apple-system, sans-serif'; ctx.textAlign = 'left'
  // [V26_1F13_QUEUE_TV_SYNC] Read live window.__sunnyLang1F13 first (works in clean profiles too!)
  const _langQ1F13 = (typeof window !== 'undefined' && window.__sunnyLang1F13) || (typeof localStorage !== 'undefined' && (localStorage.getItem('sunnycare_v26_lang') || localStorage.getItem('sunnycare_lang_v1'))) || 'en'
  ctx.fillText(_langQ1F13 === 'vi' ? 'SẮP TỚI LƯỢT:' : 'NEXT IN QUEUE:', 494, 104, 240)
  ctx.fillStyle = '#ffffff'; ctx.font = '700 28px ui-monospace, monospace'
  ;(nextList || []).slice(0, 3).forEach((code, idx) => ctx.fillText(`• #${code}`, 498, 144 + idx * 36))
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// [V26_1B_CHALKBOARD_I18N]
function makeChalkboardMenuTexture(menu, lang = 'en') {
  const isVi = lang === 'vi', c = document.createElement('canvas'); c.width = 768; c.height = 360
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#1e2c24'; ctx.fillRect(0, 0, 768, 360)
  ctx.strokeStyle = '#c89f74'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, 754, 346)
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 30px -apple-system, sans-serif'; ctx.textAlign = 'center'
  ctx.fillText(`🍽️ ${isVi ? (menu?.dayVi || 'THỰC ĐƠN CĂN TIN HÔM NAY') : (menu?.dayEn || 'TODAY CANTEEN MENU')}`, 384, 52, 710)
  ctx.fillStyle = '#e9f5ef'; ctx.font = '600 22px -apple-system, sans-serif'; ctx.textAlign = 'left'
  ;(menu?.items || []).slice(0, 6).forEach((it, idx) => {
    const col = idx < 3 ? 38 : 400, row = idx % 3
    ctx.fillText(`${it.icon} ${isVi ? (it.nameVi || it.nameEn) : (it.nameEn || it.nameVi)}`, col, 118 + row * 68, 335)
  })
  ctx.fillStyle = '#90e0ef'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'
  ctx.fillText(isVi ? '👆 Đến quầy nhận khay giao giường ER (+25~60 XP)' : '👆 Walk to counter to pick a tray (+25~60 XP)', 384, 326)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// --- BUILD FULL 4-WING SUNNYCARE HOSPITAL 3D WORLD ---
export function buildHospitalWorld(rootScene) {
  const floor1Group = new THREE.Group()
  const floor2Group = new THREE.Group()
  const floor3Group = new THREE.Group()
  const floor4Group = new THREE.Group()
  floor2Group.visible = false
  floor3Group.visible = false
  floor4Group.visible = false
  rootScene.add(floor1Group, floor2Group, floor3Group, floor4Group)
  const scene = floor1Group

  const clickablesByFloor = { 1: [], 2: [], 3: [], 4: [] }
  const walkableByFloor = { 1: [], 2: [], 3: [], 4: [] }
  const clickables = clickablesByFloor[1]
  const walkableFloors = walkableByFloor[1]
  const dynamicWings = { level2: new THREE.Group(), level3: new THREE.Group() }
  scene.add(dynamicWings.level2, dynamicWings.level3)

  // COZY WARM LIGHTING + SOFT SHADOWS (PCFSoftShadowMap!)
  rootScene.add(new THREE.HemisphereLight('#fff8eb', '#c6b8a6', 1.15))
  const sun = new THREE.DirectionalLight('#ffecd2', 1.05)
  sun.position.set(16, 30, 14)
  sun.castShadow = true
  sun.shadow.mapSize.width = 2048
  sun.shadow.mapSize.height = 2048
  sun.shadow.camera.near = 4
  sun.shadow.camera.far = 95
  sun.shadow.camera.left = -28
  sun.shadow.camera.right = 28
  sun.shadow.camera.top = 46
  sun.shadow.camera.bottom = -42
  sun.shadow.bias = -0.0006
  rootScene.add(sun)

  ;[-29, -13, 1.5, 18.5].forEach((lz) => {
    const pt = new THREE.PointLight('#fff4e2', 0.48, 34)
    pt.position.set(0, 7.0, lz); floor1Group.add(pt)
  })
  // Dedicated Warm Golden Bistro Pendant Lights inside Canteen!
  ;[-7.5, 0, 7.5].forEach((lx) => {
    const cLight = new THREE.PointLight('#ffbe6b', 0.95, 20)
    cLight.position.set(lx, 4.4, 34.5); floor1Group.add(cLight)
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: '#ffe5a3' }))
    bulb.position.set(lx, 4.7, 34.5)
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.35, 14), new THREE.MeshStandardMaterial({ color: '#8f5d38', roughness: 0.6 }))
    shade.position.set(lx, 4.92, 34.5)
    floor1Group.add(bulb, shade)
  })
  // Diagonal Warm Sunbeams slanting through Hospital Windows!
  const sunbeamMat = new THREE.MeshBasicMaterial({ color: '#fff3d1', transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false })
  ;[[-9.5, 2.2], [-2.0, 2.8], [6.5, 3.2], [-6.5, 33.5], [6.5, 33.5]].forEach(([bx, bz]) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 11.5), sunbeamMat)
    beam.position.set(bx, 2.8, bz)
    beam.rotation.set(-0.25, 0.35, -0.42)
    floor1Group.add(beam)
  })

  const wallMat = new THREE.MeshStandardMaterial({ color: '#f9f5ee', roughness: 0.92 })
  const divWallMat = new THREE.MeshStandardMaterial({ color: '#d4f1f4', roughness: 0.15, transparent: true, opacity: 0.28, depthWrite: false })
  const glassMat = new THREE.MeshStandardMaterial({ color: '#d4f1f4', transparent: true, opacity: 0.36, roughness: 0.15 })
  const trimMat = new THREE.MeshStandardMaterial({ color: '#c49b72', roughness: 0.72 })

  function swapMeshMap(mesh, newTex) {
    const oldMap = mesh.material.map; mesh.material.map = newTex; mesh.material.needsUpdate = true
    if (oldMap) oldMap.dispose()
  }

  function addPlant(parent, x, z) {
    const p = new THREE.Group()
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.62, 12), new THREE.MeshStandardMaterial({ color: '#b56547', roughness: 0.8 })); pot.position.y = 0.31
    const leaf1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58), new THREE.MeshStandardMaterial({ color: '#3a7d5c', roughness: 0.75 })); leaf1.position.y = 1.08
    const leaf2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38), new THREE.MeshStandardMaterial({ color: '#4fa379', roughness: 0.75 })); leaf2.position.set(0.22, 1.42, 0.12)
    p.add(pot, leaf1, leaf2); p.position.set(x, 0, z); parent.add(p)
  }

  function addBench(parent, x, z, rotY = 0, w = 3.8) {
    const b = new THREE.Group()
    const seat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.44, 0.92), new THREE.MeshStandardMaterial({ color: '#4f7c73', roughness: 0.78 })); seat.position.y = 0.26
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, 0.64, 0.16), new THREE.MeshStandardMaterial({ color: '#3b645c', roughness: 0.78 })); back.position.set(0, 0.66, 0.38)
    b.add(seat, back); b.position.set(x, 0, z); b.rotation.y = rotY; parent.add(b)
  }

  // Outer Perimeter Walls along entire 88m hospital (-44 to +44)
  const leftWallNorth = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.6, 45.6), wallMat); leftWallNorth.position.set(-15, 2.8, -21.4)
  const leftWallSouth = new THREE.Group()
  const _lws1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.6, 8.2), wallMat); _lws1.position.set(-15, 2.8, 10.9)
  const _lws2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.6, 13.5), wallMat); _lws2.position.set(-15, 2.8, 27.75)
  const _lws3 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.6, 2.5), wallMat); _lws3.position.set(-15, 2.8, 42.75)
  const _lwsT1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.4, 6.2), wallMat); _lwsT1.position.set(-15, 4.9, 18.0)
  const _lwsT2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.4, 7.2), wallMat); _lwsT2.position.set(-15, 4.9, 38.0)
  const _nursArchSign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.8), new THREE.MeshBasicMaterial({ map: makeSignTexture('👶 Nursery & NICU', '', '#ec4899', '#ffffff'), side: THREE.DoubleSide }))
  _nursArchSign.position.set(-14.68, 4.5, 18.0); _nursArchSign.rotation.y = Math.PI / 2
  const _connArchSign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.8), new THREE.MeshBasicMaterial({ map: makeSignTexture('🎤 Karaoke Gallery', '', '#7c3aed', '#fde047'), side: THREE.DoubleSide }))
  _connArchSign.position.set(-14.68, 4.5, 38.0); _connArchSign.rotation.y = Math.PI / 2
  leftWallSouth.add(_lws1, _lws2, _lws3, _lwsT1, _lwsT2, _nursArchSign, _connArchSign)
  const westArchTransom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.8, 5.2), wallMat); westArchTransom.position.set(-15, 4.7, 3.8)
  const westArchSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 0.86),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('West Wing', '', '#0369a1', '#ffffff') })
  )
  westArchSign.position.set(-14.68, 4.4, 3.8); westArchSign.rotation.y = Math.PI / 2
  scene.add(leftWallNorth, leftWallSouth, westArchTransom, westArchSign)
  // Split East Wall cleanly at z = 0.0..6.0 for the Grand SunnyCare Main Entrance Sliding Glass Gate!
  const rightWallNorth = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.6, 44.2), wallMat); rightWallNorth.position.set(15, 2.8, -22.0)
  const rightWallSouth = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.6, 38.2), wallMat); rightWallSouth.position.set(15, 2.8, 25.0)
  const mainGateTransom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.8, 6.2), wallMat); mainGateTransom.position.set(15, 4.7, 3.0)
  const mainGateFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.8, 0.28), trimMat); mainGateFrameL.position.set(15, 1.9, 0.0)
  const mainGateFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.8, 0.28), trimMat); mainGateFrameR.position.set(15, 1.9, 6.0)
  const mainGateGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.4, 1.15), glassMat); mainGateGlassL.position.set(15, 1.7, 0.72)
  const mainGateGlassR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.4, 1.15), glassMat); mainGateGlassR.position.set(15, 1.7, 5.28)
  const mainGateMat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 4.4), new THREE.MeshStandardMaterial({ color: '#2a9d8f', roughness: 0.92 }))
  mainGateMat.position.set(15.0, 0.025, 3.0); mainGateMat.name = 'walkable-gate'
  scene.add(rightWallNorth, rightWallSouth, mainGateTransom, mainGateFrameL, mainGateFrameR, mainGateGlassL, mainGateGlassR, mainGateMat)
  walkableFloors.push(mainGateMat)
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(30.4, 5.6, 0.45), wallMat); northWall.position.set(0, 2.8, -44.0); scene.add(northWall)
  const southWall = new THREE.Mesh(new THREE.BoxGeometry(30.4, 5.6, 0.45), wallMat); southWall.position.set(0, 2.8, 44.0); scene.add(southWall)

  // =========================================================================
  // WING 1 (NORTH · z = -44..-28): DIRECTOR'S OFFICE + 10-MACHINE GYM!
  // =========================================================================
  const gymFloor = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 16.0),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#eae2d4', '#dcd2c0', '#e5dccd', 14, 8), roughness: 0.85 })
  )
  gymFloor.position.set(0, -0.15, -36.0); gymFloor.name = 'walkable-gym'
  scene.add(gymFloor); walkableFloors.push(gymFloor)

  const gymMat = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.04, 12.6), new THREE.MeshStandardMaterial({ color: '#2b3d38', roughness: 0.95 }))
  gymMat.position.set(3.2, 0.02, -36.0); gymMat.name = 'walkable-gym'
  scene.add(gymMat); walkableFloors.push(gymMat)

  const gymWallL = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.6, 0.4), wallMat); gymWallL.position.set(-9.2, 2.3, -28.0); scene.add(gymWallL)
  const gymWallR = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.6, 0.4), wallMat); gymWallR.position.set(9.2, 2.3, -28.0); scene.add(gymWallR)
  const gymTransom = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.4, 0.42), wallMat); gymTransom.position.set(0, 4.0, -28.0); scene.add(gymTransom)
  const gymArchSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 0.9),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Gym', '', '#1d4e4a', '#f4d35e') })
  )
  gymArchSign.position.set(0, 4.0, -27.75); scene.add(gymArchSign)

  const dirDesk = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.12, 1.4), new THREE.MeshStandardMaterial({ color: '#6b4f3a', roughness: 0.65 }))
  dirDesk.position.set(-10.5, 0.56, -40.5)
  const dirSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 0.72),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Director', '', '#1d4e4a', '#f4d35e') })
  )
  dirSign.position.set(-10.5, 0.58, -39.78)
  const dirLaptop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.52, 0.07), new THREE.MeshStandardMaterial({ color: '#1f2428', emissive: '#2a9d8f', emissiveIntensity: 0.35 }))
  dirLaptop.position.set(-10.5, 1.38, -40.55)
  const dirChair = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.55, 1.05), new THREE.MeshStandardMaterial({ color: '#1d4e4a', roughness: 0.65 }))
  dirChair.position.set(-10.5, 0.275, -41.5)
  scene.add(dirDesk, dirSign, dirLaptop, dirChair)
  addPlant(scene, -13.6, -42.5); addPlant(scene, 13.6, -42.5); addPlant(scene, 13.6, -29.5)

  // 10 Interactive 3D Gym Equipment Models!
  const steelMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.6, roughness: 0.35 })
  const padMat = new THREE.MeshStandardMaterial({ color: '#e85d56', roughness: 0.7 })
  const tealMat = new THREE.MeshStandardMaterial({ color: '#2a9d8f', roughness: 0.5 })
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 })

  const gymLabels = []
  GYM_MACHINES_10.forEach((gm) => {
    const g = new THREE.Group()
    g.position.set(gm.x, 0, gm.z)
    let hitMesh = null

    if (gm.id === 'gym-1') { // Treadmill
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 2.2), darkMat); base.position.y = 0.11
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.4, 0.1), steelMat); postL.position.set(-0.55, 0.8, -0.9)
      const postR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.4, 0.1), steelMat); postR.position.set(0.55, 0.8, -0.9)
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 0.25), tealMat); dash.position.set(0, 1.5, -0.9)
      g.add(base, postL, postR, dash); hitMesh = base
    } else if (gm.id === 'gym-2') { // Spin Bike
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 1.5), steelMat); frame.position.y = 0.5
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16), padMat); wheel.rotation.z = Math.PI / 2; wheel.position.set(0, 0.45, -0.45)
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 0.4), darkMat); seat.position.set(0, 1.05, 0.35)
      g.add(frame, wheel, seat); hitMesh = frame
    } else if (gm.id === 'gym-3') { // Bench Press
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 1.9), padMat); bench.position.y = 0.35
      const rackL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 0.1), steelMat); rackL.position.set(-0.65, 0.68, -0.65)
      const rackR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 0.1), steelMat); rackR.position.set(0.65, 0.68, -0.65)
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 8), steelMat); bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.28, -0.65)
      const wL = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 14), darkMat); wL.rotation.z = Math.PI / 2; wL.position.set(-0.85, 1.28, -0.65)
      const wR = wL.clone(); wR.position.x = 0.85
      g.add(bench, rackL, rackR, bar, wL, wR); hitMesh = bench
    } else if (gm.id === 'gym-4') { // Rowing Machine
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 2.2), steelMat); rail.position.y = 0.22
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 16), tealMat); fan.rotation.z = Math.PI / 2; fan.position.set(0, 0.55, -0.85)
      g.add(rail, fan); hitMesh = rail
    } else if (gm.id === 'gym-5') { // Punching Bag
      const stand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 1.1), darkMat); stand.position.y = 0.09
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.5, 0.12), steelMat); pole.position.set(0, 1.25, -0.4)
      const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.95, 8, 12), padMat); bag.position.set(0, 1.45, 0.1)
      g.add(stand, pole, bag); hitMesh = bag
    } else if (gm.id === 'gym-6') { // Pull-up Bar
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.55, 0.12), steelMat); pL.position.set(-0.8, 1.28, 0)
      const pR = pL.clone(); pR.position.x = 0.8
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 10), darkMat); topBar.rotation.z = Math.PI / 2; topBar.position.set(0, 2.5, 0)
      g.add(pL, pR, topBar); hitMesh = pL
    } else if (gm.id === 'gym-7') { // Yoga Mat
      const mat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 2.1), new THREE.MeshStandardMaterial({ color: '#8e6bbf', roughness: 0.9 })); mat.position.y = 0.05
      g.add(mat); hitMesh = mat
    } else if (gm.id === 'gym-8') { // Pilates Ball
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 18), new THREE.MeshStandardMaterial({ color: '#4cc9f0', roughness: 0.35 })); ball.position.y = 0.55
      g.add(ball); hitMesh = ball
    } else if (gm.id === 'gym-9') { // Chest Fly Machine
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.6), darkMat); stack.position.set(0, 0.95, -0.5)
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.65), padMat); seat.position.set(0, 0.3, 0.3)
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), steelMat); armL.position.set(-0.55, 1.25, 0.1)
      const armR = armL.clone(); armR.position.x = 0.55
      g.add(stack, seat, armL, armR); hitMesh = stack
    } else { // Dumbbells & Smart Health Scale
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 0.55), steelMat); rack.position.set(0, 0.45, -0.2)
      const scale = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.65), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 })); scale.position.set(0, 0.05, 0.65)
      g.add(rack, scale); hitMesh = rack
    }

    // Invisible generous click box for easy mobile tapping
    const hitBox = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.2, 2.1), new THREE.MeshBasicMaterial({ visible: false }))
    hitBox.position.y = 1.1
    hitBox.userData = { interact: 'gym', gymId: gm.id }
    g.add(hitBox)
    clickables.push(hitBox)
    if (hitMesh) { hitMesh.userData = { interact: 'gym', gymId: gm.id }; clickables.push(hitMesh) }

    const lbl = makeTextSprite(`${gm.icon} ${gm.en}`, 'rgba(30,41,59,0.9)', '#ffd166', 0.36)
    lbl.sprite.position.set(0, 2.45, 0)
    g.add(lbl.sprite)
    gymLabels.push({ gm, lbl })
    scene.add(g)
  })

  // =========================================================================
  // WING 2 (z = -20..-7): 5 SEPARATE PARTITIONED DIAGNOSTIC ROOMS + 5 AI DOCTORS!
  // =========================================================================
  const examFloor = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 21.0),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#e6f1ed', '#d3e3dd', '#e1ede9', 15, 11), roughness: 0.84 })
  )
  examFloor.position.set(0, -0.15, -17.5); examFloor.name = 'walkable-exam'
  scene.add(examFloor); walkableFloors.push(examFloor)

  // Warm central hallway runner carpet leading straight from Lobby to Director & Gym!
  const hallRunner = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.03, 20.6),
    new THREE.MeshStandardMaterial({ color: '#f3ebe0', roughness: 0.92 })
  )
  hallRunner.position.set(0, 0.02, -17.5); hallRunner.name = 'walkable-exam'
  scene.add(hallRunner); walkableFloors.push(hallRunner)

  // Clean Solid Lobby-to-Hallway Wall at z = -7.0 with ONE Wide Inviting Archway (x = -3.4..+3.4) — NO locked doors facing the Lobby!
  const lobWallL = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.4, 0.16), divWallMat); lobWallL.position.set(-9.2, 2.2, -7.0)
  const lobWallR = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.4, 0.16), divWallMat); lobWallR.position.set(9.2, 2.2, -7.0)
  const lobTransom = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.8, 0.44), wallMat); lobTransom.position.set(0, 4.3, -7.0)
  const hallArchSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 0.72),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Clinics', '', '#1d4e4a', '#ffffff') })
  )
  hallArchSign.position.set(0, 3.62, -6.76)
  const lobGlassFrame = new THREE.Mesh(new THREE.BoxGeometry(30.0, 0.36, 0.28), trimMat); lobGlassFrame.position.set(0, 4.42, -7.0)
  scene.add(lobWallL, lobWallR, lobTransom, hallArchSign, lobGlassFrame)

  // Solid Opaque Horizontal Privacy Walls separating Left Wing A & Right Wing B rooms (z = -14.0 & -21.0)
  ;[-14.0, -21.0].forEach((wz) => {
    const wL = new THREE.Mesh(new THREE.BoxGeometry(11.4, 4.2, 0.16), divWallMat); wL.position.set(-9.3, 2.1, wz)
    const wR = new THREE.Mesh(new THREE.BoxGeometry(11.4, 4.2, 0.16), divWallMat); wR.position.set(9.3, 2.1, wz)
    scene.add(wL, wR)
  })

  // Hallway Side Walls along x = -3.6 (Left Wing A) and x = +3.6 (Right Wing B) with Doorways at z = -10.5, -17.5, -24.5!
  const hallSegZ = [[-7.0, -9.2], [-11.8, -16.2], [-18.8, -23.2], [-25.8, -28.0]]
  hallSegZ.forEach(([z1, z2]) => {
    const len = Math.abs(z1 - z2)
    const mid = (z1 + z2) / 2
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, len), divWallMat); pL.position.set(-3.6, 2.1, mid)
    const pR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, len), divWallMat); pR.position.set(3.6, 2.1, mid)
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, len), wallMat); railL.position.set(-3.6, 0.08, mid)
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, len), wallMat); railR.position.set(3.6, 0.08, mid)
    const topTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, len), trimMat); topTrimL.position.set(-3.6, 4.24, mid)
    const topTrimR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, len), trimMat); topTrimR.position.set(3.6, 4.24, mid)
    scene.add(railL, railR, topTrimL, topTrimR, pL, pR)
  })
  ;[-10.5, -17.5, -24.5].forEach((dz) => {
    const tL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 2.6), divWallMat); tL.position.set(-3.6, 3.75, dz)
    const tR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 2.6), divWallMat); tR.position.set(3.6, 3.75, dz)
    scene.add(tL, tR)
  })

  // Open Nurse Station Lounge on Right Back (z = -28..-21, x = +3.6..+15)
  const nsSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.68),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Nurse', '', '#ec4899', '#ffffff') })
  )
  nsSign.position.set(3.42, 3.72, -24.5); nsSign.rotation.y = -Math.PI / 2
  const nsDesk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 3.4), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }))
  nsDesk.position.set(9.2, 0.525, -24.5); nsDesk.userData = { interact: 'nurse_help' }
  const nsNurse = createAvatar('#ec4899', '👩‍⚕️ Nurse Joy', 'nurse', { interact: 'nurse_help' })
  nsNurse.group.position.set(10.5, 0, -24.5); nsNurse.group.rotation.y = -Math.PI / 2
  nsNurse.body.userData = { interact: 'nurse_help' }; nsNurse.head.userData = { interact: 'nurse_help' }
  scene.add(nsSign, nsDesk, nsNurse.group)
  clickables.push(nsDesk, nsNurse.hitBox, nsNurse.body, nsNurse.head, nsNurse.nameTag.sprite)

  // Hallway Welcome Nurse (guides players down the hallway!)
  const hallNurse = createAvatar('#f472b6', '👩‍⚕️ Nurse Chloe', 'nurse', { interact: 'nurse_help' })
  hallNurse.group.position.set(2.3, 0, -8.8); hallNurse.group.rotation.y = -0.35
  hallNurse.body.userData = { interact: 'nurse_help' }; hallNurse.head.userData = { interact: 'nurse_help' }
  scene.add(hallNurse.group); clickables.push(hallNurse.hitBox, hallNurse.body, hallNurse.head, hallNurse.nameTag.sprite)

  // Build each of the 5 PRIVATE Consultation Rooms (Left Wing A + Right Wing B)!
  const deptDoors = {}
  const deptDoctors = {}

  DEPT_LIST.forEach((dept) => {
    const pos = getDeptRoomPositions(dept.id)
    const isLeft = pos.side === 'left'

    // Side-wall swinging door opening into the private room
    const pivot = new THREE.Group()
    pivot.position.set(pos.doorX, 0, pos.doorZ - 1.2)
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.3, 2.4), new THREE.MeshStandardMaterial({ color: dept.color, roughness: 0.48 }))
    doorMesh.position.set(0, 1.65, 1.2); doorMesh.userData = { interact: 'door', deptId: dept.id }
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.08), new THREE.MeshStandardMaterial({ color: '#f8f9fa', metalness: 0.5 }))
    handle.position.set(0, 1.45, 2.1)
    pivot.add(doorMesh, handle); scene.add(pivot); clickables.push(doorMesh)

    // Clean English Keyword Sign facing into the Central Hallway!
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.68),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(`${dept.icon} ${dept.shortEn}`, '', dept.color, '#ffffff') })
    )
    signMesh.position.set(isLeft ? pos.doorX + 0.2 : pos.doorX - 0.2, 3.72, pos.doorZ)
    signMesh.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2
    signMesh.userData = { interact: 'door', deptId: dept.id }
    scene.add(signMesh); clickables.push(signMesh)

    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.03, 2.4),
      new THREE.MeshStandardMaterial({ color: dept.color, roughness: 0.9, transparent: true, opacity: 0.55 })
    )
    mat.position.set(isLeft ? pos.doorX + 0.9 : pos.doorX - 0.9, 0.025, pos.doorZ); mat.name = 'walkable-exam'
    scene.add(mat); walkableFloors.push(mat)

    // Private Room Interior: Doctor Desk + Monitor + Patient Chair + 2 Side Waiting Chairs!
    const deskX = isLeft ? pos.doctorDesk.x + 1.1 : pos.doctorDesk.x - 1.1
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 2.8), new THREE.MeshStandardMaterial({ color: '#c89f74', roughness: 0.7 }))
    desk.position.set(deskX, 0.525, pos.doorZ)
    const deskSign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 0.58),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(`Dr. ${dept.shortEn}`, '', dept.color, '#ffffff') })
    )
    deskSign.position.set(isLeft ? deskX + 0.59 : deskX - 0.59, 0.56, pos.doorZ)
    deskSign.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2
    const screenMat = new THREE.MeshStandardMaterial({ color: '#2b2d42', emissive: '#1d4e4a', emissiveIntensity: 0.28 })
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.85), screenMat); mon.position.set(deskX, 1.38, pos.doorZ)
    const pChair = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.52, 1.05), new THREE.MeshStandardMaterial({ color: '#457b9d', roughness: 0.7 }))
    pChair.position.set(pos.patientChair.x, 0.26, pos.patientChair.z)
    const wSeat1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.9), new THREE.MeshStandardMaterial({ color: '#d8a46f', roughness: 0.75 }))
    wSeat1.position.set(pos.waitChair1.x, 0.225, pos.waitChair1.z)
    const wSeat2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.9), new THREE.MeshStandardMaterial({ color: '#d8a46f', roughness: 0.75 }))
    wSeat2.position.set(pos.waitChair2.x, 0.225, pos.waitChair2.z)
    scene.add(desk, deskSign, mon, pChair, wSeat1, wSeat2)

    const docAv = createAvatar(dept.color, `${dept.icon} Dr. ${dept.shortEn}`, 'doctor')
    docAv.group.position.set(pos.doctorDesk.x, 0, pos.doctorDesk.z)
    docAv.group.rotation.y = pos.doctorFacing
    scene.add(docAv.group)

    deptDoors[dept.id] = { dept, side: pos.side, pivot, doorMesh, signMesh, deskSign, mat }
    deptDoctors[dept.id] = { dept, side: pos.side, avatar: docAv, screenMat, deskPos: pos.doctorDesk, chairPos: pos.patientChair, homeRotY: pos.doctorFacing }
  })

  // Giant 3D Queue TV centered above partition wall
  const tvGroup = new THREE.Group()
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.9, 0.22), new THREE.MeshStandardMaterial({ color: '#1b2024', roughness: 0.4, metalness: 0.3 }))
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(5.25, 1.65), new THREE.MeshBasicMaterial({ map: makeTvTexture() }))
  tvScreen.position.z = 0.12
  tvGroup.add(tvFrame, tvScreen)
  tvGroup.position.set(0, 4.7, -6.68); scene.add(tvGroup)
  let lastTvKey = ''
  function updateQueueTv(opts) {
    const key = JSON.stringify(opts); if (key === lastTvKey) return
    lastTvKey = key; swapMeshMap(tvScreen, makeTvTexture(opts))
  }

  // =========================================================================
  // WING 3 (CENTER · z = -7..+10): MAIN HOSPITAL LOBBY
  // =========================================================================
  const lobbyFloor = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 17.0),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#efe8dc', '#e1d7c7', '#ebe3d5', 16, 10), roughness: 0.85 })
  )
  lobbyFloor.position.set(0, -0.15, 1.5); lobbyFloor.name = 'walkable-lobby'
  scene.add(lobbyFloor); walkableFloors.push(lobbyFloor)

  const rug = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.04, 7.6), new THREE.MeshStandardMaterial({ color: '#d5e4df', roughness: 0.98 }))
  rug.position.set(0.2, 0.02, 2.2); rug.name = 'walkable-lobby'
  scene.add(rug); walkableFloors.push(rug)

  // Reception Desk (Clean low counter + slightly raised Receptionist so she is fully visible!)
  const deskGroup = new THREE.Group()
  const deskBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.86, 1.55), new THREE.MeshStandardMaterial({ color: '#c89f74', roughness: 0.7 }))
  deskBase.position.y = 0.43; deskBase.userData.interact = 'checkin'
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.11, 1.75), new THREE.MeshStandardMaterial({ color: '#f5efe6', roughness: 0.5 }))
  deskTop.position.y = 0.90; deskTop.userData.interact = 'checkin'
  const deskFrontSign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.68), new THREE.MeshBasicMaterial({ map: makeSignTexture('Reception', '') }))
  deskFrontSign.position.set(0, 0.44, 0.79); deskFrontSign.userData.interact = 'checkin'
  const deskRing = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.38, 32), new THREE.MeshBasicMaterial({ color: '#f4a261', side: THREE.DoubleSide }))
  deskRing.rotation.x = -Math.PI / 2; deskRing.position.set(0, 0.04, 1.8)
  const recLapBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.42), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.6, roughness: 0.3 }))
  recLapBase.position.set(0.35, 0.98, -0.18)
  const recLapScr = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.40, 0.04), new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.45 }))
  recLapScr.position.set(0.35, 1.18, 0.02); recLapScr.rotation.x = -0.22
  deskGroup.add(deskBase, deskTop, deskFrontSign, deskRing, recLapBase, recLapScr)
  deskGroup.position.set(-10.5, 0, -3.3); scene.add(deskGroup)
  clickables.push(deskBase, deskTop, deskFrontSign)

  const recepNpc = createAvatar('#2a9d8f', '💁‍♀️ Reception', 'nurse', { interact: 'checkin' })
  recepNpc.group.position.set(-10.5, 0.18, -4.45)
  recepNpc.nameTag.sprite.position.y = 2.68
  scene.add(recepNpc.group)
  clickables.push(recepNpc.hitBox, recepNpc.nameTag.sprite)

  // Framed Wall Rules Picture
  function makeRulesFrameTexture(tFn) {
    const fc = document.createElement('canvas'); fc.width = 512; fc.height = 320
    const fctx = fc.getContext('2d')
    fctx.fillStyle = '#faf6ee'; fctx.fillRect(0, 0, 512, 320)
    fctx.fillStyle = '#1d4e4a'; fctx.fillRect(0, 0, 512, 74)
    fctx.fillStyle = '#ffffff'; fctx.font = 'bold 30px sans-serif'; fctx.textAlign = 'center'
    fctx.fillText(tFn ? tFn('frameHeader') : '☀️ SUNNYCARE HOSPITAL', 256, 48)
    fctx.fillStyle = '#1f1a17'; fctx.font = 'bold 24px sans-serif'
    fctx.fillText(tFn ? tFn('frameTitle') : 'Hospital Guide · Rules · Bot', 256, 134)
    fctx.fillStyle = '#5c646a'; fctx.font = '20px sans-serif'
    fctx.fillText(tFn ? tFn('frameBullet1') : '• Be kind — Bot moderates rude chat', 256, 184)
    fctx.fillText(tFn ? tFn('frameBullet2') : '• Keep personal info private!', 256, 222)
    fctx.fillStyle = '#2a9d8f'; fctx.font = 'bold 22px sans-serif'
    fctx.fillText(tFn ? tFn('frameFooter') : '👆 Click frame to read full rules', 256, 278)
    const tex = new THREE.CanvasTexture(fc); tex.colorSpace = THREE.SRGBColorSpace; return tex
  }
  const frameGroup = new THREE.Group()
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.3, 0.15), new THREE.MeshStandardMaterial({ color: '#7f5539', roughness: 0.68 }))
  const frameArt = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.0), new THREE.MeshBasicMaterial({ map: makeRulesFrameTexture(null) }))
  frameArt.position.z = 0.085; frameArt.userData.interact = 'rules'; frameOuter.userData.interact = 'rules'
  frameGroup.add(frameOuter, frameArt); frameGroup.position.set(14.65, 2.8, 7.6); frameGroup.rotation.y = -Math.PI / 2
  scene.add(frameGroup); clickables.push(frameOuter, frameArt)

  const levelSignMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 1.0),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('SunnyCare', '', '#264653', '#f4d35e') })
  )
  levelSignMesh.position.set(14.68, 4.35, -1.2); levelSignMesh.rotation.y = -Math.PI / 2; scene.add(levelSignMesh)

  // Helper to construct a 3D Vending Machine (used in Lobby AND ER Ward!)
  function buildVendingMachine(x, z, rotY, colorHex, interactKey, labelText) {
    const vg = new THREE.Group()
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.25, 1.35), new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42 }))
    body.position.y = 1.625; body.userData.interact = interactKey
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.9, 0.08), new THREE.MeshStandardMaterial({ color: '#eaf7f5', emissive: '#a8e6dc', emissiveIntensity: 0.35 }))
    glass.position.set(-0.08, 2.0, 0.68); glass.userData.interact = interactKey
    const slot = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.1), new THREE.MeshStandardMaterial({ color: '#222629' }))
    slot.position.set(-0.08, 0.55, 0.68)
    vg.add(body, glass, slot)
    const cols = ['#e85d56', '#f4a261', '#e9c46a', '#457b9d', '#8e6bbf', '#43aa8b']
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 10), new THREE.MeshStandardMaterial({ color: cols[(r * 4 + c) % cols.length] }))
        can.position.set(-0.62 + c * 0.36, 2.52 - r * 0.54, 0.65); vg.add(can)
      }
    }
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.35, 32), new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide }))
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.04, 1.45); vg.add(ring)
    vg.position.set(x, 0, z); vg.rotation.y = rotY; scene.add(vg)
    clickables.push(body, glass)
    const lbl = makeTextSprite(labelText, 'rgba(255,248,235,0.96)', '#1d4e4a', 0.44)
    lbl.sprite.position.set(0, 3.85, 0.35)
    vg.add(lbl.sprite)
    lbl.group = vg
    return lbl
  }

  const vendLabel = buildVendingMachine(13.0, -1.2, -Math.PI / 2, '#2a9d8f', 'vending', '🧃 Snack Bar · Support SunnyCare')

  addBench(scene, -3.2, 0.8); addBench(scene, 3.6, 0.8)
  addBench(scene, -3.2, 4.6); addBench(scene, 3.6, 4.6)
  addPlant(scene, -13.5, 8.2); addPlant(scene, 13.5, 8.2); addPlant(scene, -13.5, -5.6)

  // Archway between Main Lobby (z = +10) & ER Inpatient Ward!
  const wardWallL = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.8, 0.42), wallMat); wardWallL.position.set(-9.75, 2.4, 10.0); scene.add(wardWallL)
  const wardWallR = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.8, 0.42), wallMat); wardWallR.position.set(9.75, 2.4, 10.0); scene.add(wardWallR)
  const wardTransomMat = new THREE.MeshStandardMaterial({ color: '#f9f5ee', roughness: 0.9, transparent: true, opacity: 0.42 })
  const wardTransom = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.85, 0.36), wardTransomMat); wardTransom.position.set(0, 4.55, 10.0); scene.add(wardTransom)
  const wardArchSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.0),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('ER Ward', '', '#c0392b', '#ffffff') })
  )
  wardArchSign.position.set(0, 4.55, 9.78); scene.add(wardArchSign)

  // =========================================================================
  // WING 4 (SOUTH · z = +10..+27): ER / INPATIENT FOLLOW-UP WARD (10 BEDS!)
  // =========================================================================
  const wardFloor = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 17.0),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#e8f4f0', '#cfe6df', '#e1f0eb', 16, 10), roughness: 0.84 })
  )
  wardFloor.position.set(0, -0.15, 18.5); wardFloor.name = 'walkable-ward'
  scene.add(wardFloor); walkableFloors.push(wardFloor)

  // Central corridor runner in ER Ward
  const wardRunner = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.03, 3.2), new THREE.MeshStandardMaterial({ color: '#cbe6dd', roughness: 0.95 }))
  wardRunner.position.set(0, 0.02, 18.5); wardRunner.name = 'walkable-ward'
  scene.add(wardRunner); walkableFloors.push(wardRunner)

  // Free Drink Vending Machine inside ER Ward (for Lv.2 Free Drink Delivery Mission!)
  const wardVendLabel = buildVendingMachine(13.5, 18.5, -Math.PI / 2, '#e67e22', 'ward_vending', '🥤 Free Drinks')

  // Nurse Station on West wall of ER Ward
  const nurseDesk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 4.4), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }))
  nurseDesk.position.set(-13.6, 0.525, 18.5); scene.add(nurseDesk)
  addPlant(scene, -13.6, 11.4); addPlant(scene, 13.6, 11.4); addPlant(scene, -13.6, 25.4); addPlant(scene, 13.6, 25.4)

  // Build 10 Detailed 3D Hospital Beds (2 rows of 5) with IV Pole, Glowing ECG Monitor, Bedside Table & Occupant Avatar!
  const wardBedMeshes = new Map()
  const bedFrameMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.5, roughness: 0.4 })
  const mattressMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 })
  const blanketMat = new THREE.MeshStandardMaterial({ color: '#2a9d8f', roughness: 0.85 })
  const ecgMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#22c55e', emissiveIntensity: 0.55 })

  WARD_BED_POSITIONS.forEach((bp) => {
    const bg = new THREE.Group()
    bg.position.set(bp.x, 0, bp.z)
    const isTopRow = bp.bed <= 5
    if (!isTopRow) bg.rotation.y = Math.PI

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.45, 2.7), bedFrameMat); frame.position.y = 0.35
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.22, 2.55), mattressMat); mattress.position.y = 0.68
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 1.65), blanketMat); blanket.position.set(0, 0.78, 0.4)
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 0.52), new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.9 })); pillow.position.set(0, 0.85, -0.9)
    const headBoard = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.15, 0.12), bedFrameMat); headBoard.position.set(0, 0.72, -1.32)

    // Bedside Nightstand + ECG Vital Monitor
    const table = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.62), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 })); table.position.set(1.25, 0.36, -0.85)
    const ecg = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.18), ecgMat); ecg.position.set(1.25, 0.92, -0.85)

    // IV Drip Pole + Clear Saline Bag
    const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.25, 8), bedFrameMat); ivPole.position.set(-1.12, 1.12, -0.85)
    const ivBag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.1), new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.85 })); ivBag.position.set(-1.12, 1.98, -0.78)

    const occBodyMat = new THREE.MeshStandardMaterial({ color: '#5b8fb9', roughness: 0.58 })
    const occSkinMat = new THREE.MeshStandardMaterial({ color: '#f7d6bf', roughness: 0.58 })
    const occEyeMat = new THREE.MeshBasicMaterial({ color: '#1f1a17' })
    const occHead = new THREE.Group()
    occHead.position.set(0, 1.18, -0.72)
    const occHeadSphere = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 16), occSkinMat)
    const occEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), occEyeMat); occEyeL.position.set(-0.09, 0.04, 0.25)
    const occEyeR = occEyeL.clone(); occEyeR.position.x = 0.09
    const occBlushL = new THREE.Mesh(new THREE.CircleGeometry(0.045, 10), new THREE.MeshBasicMaterial({ color: '#f9a8d4' })); occBlushL.position.set(-0.14, -0.02, 0.26)
    const occBlushR = occBlushL.clone(); occBlushR.position.x = 0.14
    occHead.add(occHeadSphere, occEyeL, occEyeR, occBlushL, occBlushR)
    const occTorso = new THREE.Group()
    const occBodyMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.42, 6, 10), occBodyMat)
    occBodyMesh.rotation.x = 0.45; occBodyMesh.position.set(0, 0.96, -0.32)
    const occArmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 6, 8), occBodyMat); occArmL.position.set(-0.34, 1.0, -0.35); occArmL.rotation.z = 0.35
    const occArmR = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 6, 8), occBodyMat); occArmR.position.set(0.34, 1.0, -0.35); occArmR.rotation.z = -0.35
    const occLegL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 6, 8), darkMat); occLegL.position.set(-0.14, 0.85, 0.25); occLegL.rotation.x = Math.PI / 2
    const occLegR = occLegL.clone(); occLegR.position.x = 0.14
    occTorso.add(occBodyMesh, occArmL, occArmR, occLegL, occLegR)

    // Generous click collider for the whole bed!
    const bedHit = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.9, 3.0), new THREE.MeshBasicMaterial({ visible: false }))
    bedHit.position.y = 0.95
    bedHit.userData = { interact: 'ward_bed', bed: bp.bed }
    clickables.push(bedHit)

    const bedTag = makeTextSprite(`🛏️ Bed #${bp.bed}`, 'rgba(255,255,255,0.95)', '#1f1a17', 0.4)
    bedTag.sprite.position.set(0, 2.38, 0)

    const reqTag = makeTextSprite('', 'rgba(29,78,74,0.94)', '#ffd166', 0.36)
    reqTag.sprite.position.set(0, 2.86, 0)
    reqTag.sprite.visible = false

    const hpBarMat = new THREE.SpriteMaterial({ transparent: true, depthTest: true, depthWrite: false })
    const hpSprite = new THREE.Sprite(hpBarMat)
    hpSprite.position.set(0, 1.98, 0)
    hpSprite.scale.set(1.55, 0.28, 1)
    hpSprite.renderOrder = 12
    const occGroup = new THREE.Group(); occGroup.userData.isCharacterRoot = true
    occGroup.add(occHead, occTorso)
    const lapBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.1, 12), new THREE.MeshStandardMaterial({ color: '#f4a261' }))
    lapBowl.position.set(0, 1.05, 0.12); lapBowl.visible = false
    occGroup.add(lapBowl)
    bg.add(frame, mattress, blanket, pillow, headBoard, table, ecg, ivPole, ivBag, occGroup, bedHit, bedTag.sprite, reqTag.sprite, hpSprite)
    scene.add(bg)
    wardBedMeshes.set(bp.bed, { group: bg, occGroup, occHead, occTorso, occArmL, occArmR, lapBowl, occBodyMat, bedTag, reqTag, hpSprite, ecg, bp, hp: 50, eatingUntil: 0, dischargedUntil: 0, roamingOut: false })
  })

  function drawBedHpBar(m, hpVal) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(hpVal || 50))))
    if (m.lastHpDrawn === pct) return
    m.lastHpDrawn = pct
    m.hp = pct
    const c = document.createElement('canvas'); c.width = 240; c.height = 44
    const ctx = c.getContext('2d')
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'
    ctx.beginPath(); ctx.roundRect(4, 4, 232, 36, 14); ctx.fill()
    ctx.fillStyle = '#334155'
    ctx.beginPath(); ctx.roundRect(12, 12, 150, 20, 8); ctx.fill()
    ctx.fillStyle = pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444'
    ctx.beginPath(); ctx.roundRect(12, 12, Math.max(10, Math.round(150 * (pct / 100))), 20, 8); ctx.fill()
    ctx.fillStyle = '#ffffff'; ctx.font = '700 18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(`❤️ ${pct}%`, 198, 22)
    disposeAndSetMap(m.hpSprite, c)
  }

  const dischargeCelebrants = []
  function triggerWardBedAction(bedNum, mode = 'eat', patientName = 'Patient', colorHex = '#5b8fb9') {
    const m = wardBedMeshes.get(Number(bedNum))
    const bp = WARD_BED_POSITIONS.find((x) => x.bed === Number(bedNum))
    if (!m || !bp) return
    const now = performance.now()
    if (mode === 'eat' || mode === 'drink') {
      m.eatingUntil = now + 4600
      m.lapBowl.visible = true
      // [V26_1B_WARD_BUBBLE_I18N]
      const bubble = makeTextSprite(activeLangForWorld === 'vi' ? (mode === 'drink' ? '🥤 Mát quá! +30% HP' : '😋 Ngon quá! +40% HP') : (mode === 'drink' ? '🥤 Refreshing! +30% HP' : '😋 Yummy meal! +40% HP'), 'rgba(255,253,249,0.96)', '#1d4e4a', 0.34)
      bubble.sprite.position.set(bp.x, 2.55, bp.z)
      floor1Group.add(bubble.sprite)
      setTimeout(() => { floor1Group.remove(bubble.sprite) }, 3400)
    } else if (mode === 'discharge') {
      drawBedHpBar(m, 100)
      m.dischargedUntil = now + 7000
      m.occGroup.visible = false
      const av = createAvatar(colorHex || '#2a9d8f', `🎉 ${patientName}`, 'npc')
      const outZ = bp.z < 18 ? bp.z + 1.85 : bp.z - 1.85
      av.group.position.set(bp.x, 0, outZ)
      floor1Group.add(av.group)
      showAvatarShout(av, activeLangForWorld === 'vi' ? '🎉 Khỏe 100% rồi! Được xuất viện!!' : '🎉 100% Cured! Discharged!!', '', 4800)
      dischargeCelebrants.push({ av, bedNum: Number(bedNum), phase: 'jump', phaseUntil: now + 3800, bornAt: now })
    }
  }

  function syncWardBedsVisual(bedsList, playerLevel = 1, lang = 'vi') {
    if (!Array.isArray(bedsList)) return
    bedsList.forEach((b) => {
      const m = wardBedMeshes.get(b.bed)
      if (!m) return
      drawBedHpBar(m, b.hp ?? 50)
      m.occBodyMat.color.set(b.color || '#5b8fb9')
      const prefix = b.isRealUser ? `👤 #${b.ticketCode} ` : `🛏️ #${b.bed} `
      updateSpriteText(m.bedTag, `${prefix}${b.nickname}`, b.isRealUser ? 'rgba(232,93,86,0.95)' : 'rgba(255,255,255,0.94)', b.isRealUser ? '#ffffff' : '#1f1a17')
      if (playerLevel >= 3 && b.foodOrder) {
        const firstDish = b.foodOrder.items?.[0]
        const extra = b.foodOrder.count > 1 ? ` +${b.foodOrder.count - 1}` : ''
        updateSpriteText(m.reqTag, `${firstDish?.icon || '🍽️'} ${lang === 'vi' ? firstDish?.nameVi : firstDish?.nameEn}${extra} · 📋 EBM`, 'rgba(29,78,74,0.94)', '#ffd166')
      } else if (playerLevel >= 2 && b.drinkReq) {
        updateSpriteText(m.reqTag, `${b.drinkReq.icon} ${lang === 'vi' ? 'Cần: ' + b.drinkReq.nameVi : 'Wants: ' + b.drinkReq.nameEn}`, 'rgba(230,126,34,0.94)', '#ffffff')
      } else {
        m.reqTag.sprite.visible = false
      }
    })
  }

  // =========================================================================
  // WING 5 (FAR-SOUTH · z = +27..+44): SUNNYCARE HOSPITAL CANTEEN (LV.3 UNLOCK!)
  // =========================================================================
  const canteenFloor = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 17.0),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#f5eadc', '#e6d6c3', '#efe2d1', 16, 10), roughness: 0.86 })
  )
  canteenFloor.position.set(0, -0.15, 35.5); canteenFloor.name = 'walkable-canteen'
  scene.add(canteenFloor); walkableFloors.push(canteenFloor)

  // Glass Partition Wall between ER Ward & Canteen at z = +27.0
  const canGlassL = new THREE.Mesh(new THREE.BoxGeometry(12.0, 4.4, 0.2), glassMat); canGlassL.position.set(-9.0, 2.2, 27.0); scene.add(canGlassL)
  const canGlassR = new THREE.Mesh(new THREE.BoxGeometry(12.0, 4.4, 0.2), glassMat); canGlassR.position.set(9.0, 2.2, 27.0); scene.add(canGlassR)
  const canTopFrame = new THREE.Mesh(new THREE.BoxGeometry(30.0, 0.85, 0.32), trimMat); canTopFrame.position.set(0, 4.55, 27.0); scene.add(canTopFrame)

  // Center Lv.3 Gate Barrier (visible when player < Lv.3!)
  const canteenGateMesh = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 3.2, 0.18),
    new THREE.MeshStandardMaterial({ color: '#e67e22', transparent: true, opacity: 0.55, roughness: 0.3 })
  )
  canteenGateMesh.position.set(0, 1.6, 27.0)
  scene.add(canteenGateMesh)

  const canteenArchSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 1.05),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Canteen', '', '#2a9d8f', '#ffffff') })
  )
  canteenArchSign.position.set(0, 4.1, 26.78); scene.add(canteenArchSign)

  let lastCanteenLockState = null
  function setCanteenUnlockedVisual(unlocked) {
    if (unlocked === lastCanteenLockState) return
    lastCanteenLockState = unlocked
    canteenGateMesh.visible = false
    swapMeshMap(
      canteenArchSign,
      unlocked
        ? makeSignTexture('Canteen', '', '#2a9d8f', '#ffffff')
        : makeSignTexture('Canteen', '', '#2a9d8f', '#ffffff')
    )
  }

  // Beautiful Cozy Hospital Bistro Serving Counter (z = 41.0)
  const counterGroup = new THREE.Group()
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.15, 1.9), new THREE.MeshStandardMaterial({ color: '#8f5d38', roughness: 0.65 }))
  cBase.position.y = 0.575; cBase.userData.interact = 'canteen'
  const cTop = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.14, 2.1), new THREE.MeshStandardMaterial({ color: '#fff8ee', roughness: 0.4 }))
  cTop.position.y = 1.2; cTop.userData.interact = 'canteen'
  const cGlass = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.72, 0.8), glassMat)
  cGlass.position.set(-0.6, 1.62, -0.2); cGlass.userData.interact = 'canteen'
  // Colorful food bowls inside display case
  ;['#e85d56', '#f4a261', '#2a9d8f', '#e9c46a', '#8e6bbf'].forEach((col, i) => {
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.18, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }))
    dish.position.set(-3.4 + i * 1.4, 1.36, -0.2); counterGroup.add(dish)
  })
  // Espresso Machine
  const esp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.75), new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.3 }))
  esp.position.set(4.5, 1.65, -0.1)
  const cRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.48, 32), new THREE.MeshBasicMaterial({ color: '#e67e22', side: THREE.DoubleSide }))
  cRing.rotation.x = -Math.PI / 2; cRing.position.set(0, 0.04, -2.0)
  counterGroup.add(cBase, cTop, cGlass, esp, cRing)
  counterGroup.position.set(0, 0, 41.0); scene.add(counterGroup)
  clickables.push(cBase, cTop, cGlass)

  // Chef NPC behind Canteen Counter
  const chefNpc = createAvatar('#ffffff', '👨‍🍳 Chef Sunny', 'chef')
  chefNpc.group.position.set(0, 0, 42.6); chefNpc.group.rotation.y = Math.PI
  // [V26_1F3_CHEF_CLICKABLE] Make Chef Sunny directly clickable in 3D!
  ;[chefNpc.hitBox, chefNpc.body, chefNpc.head].forEach((m) => { if (m) { m.userData = { ...(m.userData || {}), interact: 'chef_sunny' }; clickables.push(m) } })
  scene.add(chefNpc.group)

  // Daily Menu Chalkboard mounted on back south wall above counter!
  const menuBoardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 3.2),
    new THREE.MeshBasicMaterial({ map: makeChalkboardMenuTexture(null) })
  )
  menuBoardMesh.position.set(0, 3.35, 43.7); menuBoardMesh.rotation.y = Math.PI
  menuBoardMesh.userData.interact = 'canteen'; scene.add(menuBoardMesh); clickables.push(menuBoardMesh)

  // [V26_1B_MENU_CACHE_LANG]
  let lastMenuKey = '', lastMenuObjV261B = null
  function updateCanteenMenuBoard(menu) {
    if (!menu) return
    lastMenuObjV261B = menu
    const key = `${menu.dayVi || ''}|${activeLangForWorld}`
    if (key === lastMenuKey) return
    lastMenuKey = key
    swapMeshMap(menuBoardMesh, makeChalkboardMenuTexture(menu, activeLangForWorld))
    if (typeof previewBoardMesh !== 'undefined') swapMeshMap(previewBoardMesh, makeChalkboardMenuTexture(menu, activeLangForWorld))
  }

  // 6 Warm Clickable Bistro Dining Tables + Chairs + Table Food Tray Slots + 5 Lively Canteen NPCs!
  const canteenTableMeshes = new Map()
  CANTEEN_TABLES_6.forEach((tbl) => {
    const dg = new THREE.Group()
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.1, 18), new THREE.MeshStandardMaterial({ color: '#c89f74', roughness: 0.65 }))
    top.position.y = 0.82; top.userData = { interact: 'canteen_table', tableId: tbl.id, tableX: tbl.x, tableZ: tbl.z }
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 0.8, 10), darkMat); leg.position.y = 0.4
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.24, 8), tealMat); vase.position.set(0, 0.96, 0)
    // Placed food plate (becomes visible when a player brings a tray to this table!)
    const plate = new THREE.Group(); plate.position.set(0, 0.89, 0.42); plate.visible = false
    const plBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.05, 14), new THREE.MeshStandardMaterial({ color: '#ffffff' }))
    const plFood = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: '#f4a261' })); plFood.scale.set(1.2, 0.55, 1.2); plFood.position.y = 0.06
    const plCup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.18, 10), new THREE.MeshStandardMaterial({ color: '#2a9d8f' })); plCup.position.set(0.32, 0.09, -0.1)
    plate.add(plBase, plFood, plCup)
    dg.add(top, leg, vase, plate)
    ;[[-1.4, 0], [1.4, 0], [0, -1.4], [0, 1.4]].forEach(([cx, cz]) => {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.46, 0.58), new THREE.MeshStandardMaterial({ color: '#e67e22', roughness: 0.72 }))
      ch.position.set(cx, 0.23, cz)
      ch.userData = { interact: 'canteen_table', tableId: tbl.id, tableX: tbl.x, tableZ: tbl.z, seatX: tbl.x + cx, seatZ: tbl.z + cz }
      dg.add(ch); clickables.push(ch)
    })
    dg.position.set(tbl.x, 0, tbl.z); scene.add(dg)
    clickables.push(top)
    canteenTableMeshes.set(tbl.id, { group: dg, plate })
  })

  // 5 Lively Canteen Dining NPCs (NEVER empty!)
  const CANTEEN_NPC_DEFS = [
    { name: 'Sam', color: '#3b82f6', x: -8.5 - 1.4, z: 31.2, rotY: Math.PI / 2, linesEn: ['🍜 This Chicken Pho is worth every XP!', '😋 Fighting over the bill is peak friendship!'], linesVi: ['🍜 Phở gà Căn Tin đáng từng điểm XP luôn!', '😋 Giành thanh toán mới đúng chất bạn thân!'] },
    { name: 'Lily', color: '#ec4899', x: -8.5 + 1.4, z: 31.2, rotY: -Math.PI / 2, linesEn: ['🧋 Thanks for treating me, Sam! Chivalry lives!', '🍽️ Cozy vibes in the Canteen today!'], linesVi: ['🧋 Cảm ơn Sam đã bao ăn nha! Ga-lăng xỉu!', '🍽️ Căn Tin hôm nay ấm cúng ghê!'] },
    { name: 'Kenji', color: '#10b981', x: 8.5 - 1.4, z: 31.2, rotY: Math.PI / 2, linesEn: ['🍱 Salmon Bowl gives me energy for 2F Lab!', '👋 Pull up a chair and eat with us!'], linesVi: ['🍱 Cơm cá hồi tiếp năng lượng cày Tầng 2!', '👋 Lại ngồi ăn chung cho vui nè!'] },
    { name: 'Amina', color: '#f59e0b', x: 8.5, z: 35.8 + 1.4, rotY: Math.PI, linesEn: ['☕ Warm ginger tea after my checkup feels heavenly.', '✨ Save your XP — Chef Sunny cooks amazing food!'], linesVi: ['☕ Trà gừng mật ong sau khi khám ngon tuyệt.', '✨ Ráng cày XP mời bạn bè ăn nhé!'] },
    { name: 'Omar', color: '#8b5cf6', x: -8.5, z: 35.8 - 1.4, rotY: 0, linesEn: ['🥗 Just earned 15 XP cleaning WC to buy this soup lol', '😂 Worth it!'], linesVi: ['🥗 Mới đi dọn WC kiếm 15 XP mua tô súp nè haha', '😂 Cực mà ngon!'] },
  ]
  const canteenNpcs = CANTEEN_NPC_DEFS.map((def, idx) => {
    const av = createAvatar(def.color, def.name, 'npc')
    av.group.position.set(def.x, 0.22, def.z)
    av.group.rotation.y = def.rotY
    scene.add(av.group)
    return { ...def, avatar: av, nextChatterAt: performance.now() + 6000 + idx * 3800 }
  })
  // Show food plates on tables with dining NPCs
  ;[1, 3, 4, 6].forEach((tid) => { const m = canteenTableMeshes.get(tid); if (m) m.plate.visible = true })
  addPlant(scene, -13.5, 29.0); addPlant(scene, 13.5, 29.0); addPlant(scene, -13.5, 42.2); addPlant(scene, 13.5, 42.2)

  // --- 3D FLOOR WAYFINDER DOTS + BOUNCING TARGET BEACON ---
  const guideGroup = new THREE.Group()
  const GUIDE_COUNT = 16
  const guideDots = []
  const guideMat = new THREE.MeshBasicMaterial({ color: '#f4a261', transparent: true, opacity: 0.9 })
  for (let i = 0; i < GUIDE_COUNT; i++) {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12), guideMat.clone())
    dot.position.y = 0.05; dot.visible = false
    guideGroup.add(dot); guideDots.push(dot)
  }
  rootScene.add(guideGroup)

  const beaconGroup = new THREE.Group()
  const beaconCone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 4), new THREE.MeshBasicMaterial({ color: '#e85d56' }))
  beaconCone.rotation.x = Math.PI; beaconCone.position.y = 3.6
  const beaconRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 28), new THREE.MeshBasicMaterial({ color: '#e85d56', side: THREE.DoubleSide, transparent: true, opacity: 0.85 }))
  beaconRing.rotation.x = -Math.PI / 2; beaconRing.position.y = 0.06
  beaconGroup.add(beaconCone, beaconRing); beaconGroup.visible = false; rootScene.add(beaconGroup)

  function updateWayfinder(fromX, fromZ, targetX, targetZ, colorHex = '#f4a261', t = 0) {
    if (targetX === null || targetZ === null) {
      guideDots.forEach((d) => { d.visible = false }); beaconGroup.visible = false; return
    }
    const dx = targetX - fromX, dz = targetZ - fromZ, dist = Math.hypot(dx, dz)
    beaconGroup.visible = true; beaconGroup.position.set(targetX, 0, targetZ)
    beaconCone.material.color.set(colorHex); beaconRing.material.color.set(colorHex)
    beaconCone.position.y = 3.45 + Math.sin(t * 5) * 0.28; beaconCone.rotation.y = t * 2.2
    const pulse = 1 + Math.sin(t * 5) * 0.14; beaconRing.scale.set(pulse, pulse, 1)
    if (dist < 1.8) { guideDots.forEach((d) => { d.visible = false }); return }
    const flow = (t * 1.4) % 1
    for (let i = 0; i < GUIDE_COUNT; i++) {
      const frac = (i + flow) / GUIDE_COUNT
      const d = guideDots[i]
      if (frac > 0.08 && frac < 0.94) {
        d.visible = true; d.position.set(fromX + dx * frac, 0.05, fromZ + dz * frac)
        d.material.color.set(colorHex)
        const s = 0.75 + Math.sin(frac * Math.PI) * 0.45; d.scale.set(s, 1, s)
      } else d.visible = false
    }
  }

  // 6 Ambient Lobby NPCs
  const NPC_DEFS = [
    { name: 'Maya', color: '#e98a6e', x: -3.6, z: 0.8, seated: true, bandage: 'head', lines: ['☕ SunnyCare Lobby feels so warm & cozy!', '🩺 Watching the queue TV for my number'] },
    { name: 'Leo', color: '#5b8fb9', x: 2.8, z: 0.8, seated: true, bandage: 'limb', lines: ['🩹 Sprained my wrist — visiting Surgery!', '📋 Checking my queue ticket on TV'] },
    { name: 'Hana', color: '#9c7cc9', x: -2.0, z: 4.6, seated: true, bandage: 'none', lines: ['🍽️ The Canteen food is amazing!', '👋 Welcome to SunnyCare Lobby!'] },
    { name: 'Minh', color: '#58b38b', x: 4.5, z: 4.6, seated: true, bandage: 'stomach', lines: ['🏋️ The Director Gym has 10 workout machines!', '😊 Waiting for Internal Medicine'] },
    { name: 'Ben', color: '#e0a458', x: 8.8, z: -1.4, seated: false, bandage: 'none', waypoints: [[8.8, -1.4], [7.5, 5.2], [0.5, 6.6], [-6.2, 2.0]], lines: ['🧃 Grabbing a snack at the bar!', '☀️ SunnyCare has 4 whole floors to explore!'] },
    { name: 'Chloe', color: '#d46a84', x: -6.5, z: 5.5, seated: false, bandage: 'back', waypoints: [[-6.5, 5.5], [-2.5, -3.8], [6.8, -3.5], [0.4, 2.2]], lines: ['🛏️ The ER Ward has 10 cozy recovery beds!', '🩹 Taking a light walk around the lobby'] },
  ]
  const ambientNpcs = NPC_DEFS.map((def) => {
    const av = createAvatar(def.color, def.name, 'npc')
    av.group.position.set(def.x, def.seated ? 0.22 : 0, def.z)
    if (def.seated) av.group.rotation.y = Math.PI
    applyBandage(av, def.bandage)
    scene.add(av.group)
    return { ...def, avatar: av, wpIdx: 0, nextChatterAt: performance.now() + 4500 + Math.random() * 14000 }
  })

  function animateAmbientNpcs(dt, nowMs, t) {
    for (const npc of ambientNpcs) {
      if (!npc.seated && Array.isArray(npc.waypoints) && npc.waypoints.length) {
        const wp = npc.waypoints[npc.wpIdx]
        const vx = wp[0] - npc.avatar.group.position.x, vz = wp[1] - npc.avatar.group.position.z
        const dist = Math.hypot(vx, vz)
        if (dist < 0.25) { npc.wpIdx = (npc.wpIdx + 1) % npc.waypoints.length; animateAvatarLocomotion(npc.avatar, false, 0, t) }
        else {
          npc.avatar.group.position.x += (vx / dist) * 1.55 * dt
          npc.avatar.group.position.z += (vz / dist) * 1.55 * dt
          npc.avatar.group.rotation.y = Math.atan2(vx, vz)
          animateAvatarLocomotion(npc.avatar, true, 0, t)
        }
      } else {
        npc.avatar.group.position.y = 0.22 + Math.sin(nowMs * 0.002 + npc.x) * 0.02
      }
      if (nowMs > npc.nextChatterAt) {
        npc.nextChatterAt = nowMs + 16000 + Math.random() * 20000
        showAvatarShout(npc.avatar, npc.lines[Math.floor(Math.random() * npc.lines.length)], '', 3100)
      }
    }
  }

  // Animate ALL 5 Department AI Doctors (each stands up with Stethoscope when a patient is in their room!)
  function animateSingleDoctor(docObj, activity, t, dt, patientPresent) {
    const av = docObj.avatar
    const st = av.stethoscope
    const { handL, handR } = av.docHands
    const shouldExamine = Boolean(patientPresent) && activity !== 'typing'

    const isLeft = docObj.side !== 'right'
    const homeRot = docObj.homeRotY || (isLeft ? Math.PI / 2 : -Math.PI / 2)
    if (shouldExamine) {
      const homeX = docObj.deskPos.x, homeZ = docObj.deskPos.z
      av.group.position.x += (homeX - av.group.position.x) * Math.min(1, dt * 6)
      av.group.position.z += (homeZ - av.group.position.z) * Math.min(1, dt * 6)
      av.group.rotation.y += (homeRot - av.group.rotation.y) * Math.min(1, dt * 8)
      animateAvatarLocomotion(av, false, 0, t)
      const pulse = Math.sin(t * 2.6)
      av.rig.rotation.x = 0.04 + pulse * 0.02
      handR.position.set(0.24, 1.18 + pulse * 0.04, 0.58)
      handL.position.set(-0.24, 1.10, 0.45)
      if (st) { st.earGroup.visible = true; st.chestPiece.position.set(0.24, 1.14 + pulse * 0.04, 0.64); st.chestTube.position.set(0.22, 1.26, 0.48); st.chestTube.rotation.x = 0.6 }
      docObj.screenMat.emissive.set('#f4a261')
      return
    }

    const curX = av.group.position.x, curZ = av.group.position.z
    const homeX = docObj.deskPos.x, homeZ = docObj.deskPos.z
    if (st) { st.earGroup.visible = false; st.chestPiece.position.set(0.18, 1.08, 0.43); st.chestTube.position.set(0.18, 1.24, 0.36); st.chestTube.rotation.x = 0.25 }
    if (Math.hypot(homeX - curX, homeZ - curZ) > 0.18) {
      const dx = homeX - curX, dz = homeZ - curZ, sd = Math.max(0.01, Math.hypot(dx, dz))
      av.group.position.x += (dx / sd) * Math.min(sd, 3.4 * dt)
      av.group.position.z += (dz / sd) * Math.min(sd, 3.4 * dt)
      av.group.rotation.y = Math.atan2(dx, dz)
      animateAvatarLocomotion(av, true, 0, t)
      return
    }
    av.group.rotation.y += (homeRot - av.group.rotation.y) * Math.min(1, dt * 8)
    animateAvatarLocomotion(av, false, 0, t)
    if (activity === 'typing') {
      handL.position.set(-0.24, 1.14 + Math.abs(Math.sin(t * 16)) * 0.09, 0.68)
      handR.position.set(0.24, 1.14 + Math.abs(Math.cos(t * 16)) * 0.09, 0.68)
      av.rig.rotation.x = 0.1; docObj.screenMat.emissive.set('#2ecc71')
    } else if (activity === 'thinking') {
      handL.position.set(-0.26, 1.16, 0.45); handR.position.set(0.24, 1.38 + Math.sin(t * 3) * 0.03, 0.34)
      av.rig.rotation.x = -0.05; docObj.screenMat.emissive.set('#f4a261')
    } else {
      handL.position.set(-0.26, 1.08, 0.46); handR.position.set(0.26, 1.08, 0.46)
      av.rig.rotation.x = 0; docObj.screenMat.emissive.set('#1d4e4a')
      av.rig.position.y = Math.sin(t * 2.0 + docObj.deskPos.x) * 0.03
    }
  }

  function animateAiDoctor(activity, t, opts = {}) {
    const dt = opts.dt || 0.016
    const isBreak = Boolean(opts.isBreakTime)
    const breakLabel = opts.breakLabel || '☕ Break Time'
    const activeDeptSet = opts.activeDepts instanceof Set
      ? opts.activeDepts
      : (opts.patientPresent ? new Set([opts.deptId || 'internal']) : new Set())
    let docIdx = 0
    for (const [deptId, docObj] of Object.entries(deptDoctors)) {
      docIdx++
      const hasPat = activeDeptSet.has(deptId)
      if (hasPat) {
        animateSingleDoctor(docObj, activity, t, dt, true)
      } else {
        const av = docObj.avatar
        const phase = (t * 0.16 + docIdx * 1.37) % 3.0
        const isLeft = docObj.side !== 'right'
        const homeX = docObj.deskPos.x, homeZ = docObj.deskPos.z
        const chairX = docObj.chairPos.x + (isLeft ? -0.9 : 0.9), chairZ = docObj.chairPos.z + 0.6
        const doorX = isLeft ? -4.8 : 4.8, doorZ = docObj.deskPos.z
        const targetX = phase < 1.1 ? homeX : phase < 2.0 ? chairX : doorX
        const targetZ = phase < 1.1 ? homeZ : phase < 2.0 ? chairZ : doorZ
        const dx = targetX - av.group.position.x, dz = targetZ - av.group.position.z
        const dist = Math.hypot(dx, dz)
        if (av.stethoscope) av.stethoscope.earGroup.visible = false
        if (dist > 0.22) {
          av.group.position.x += (dx / dist) * Math.min(dist, 2.2 * dt)
          av.group.position.z += (dz / dist) * Math.min(dist, 2.2 * dt)
          av.group.rotation.y = Math.atan2(dx, dz)
          animateAvatarLocomotion(av, true, 0, t + docIdx)
        } else if (phase < 1.1) {
          animateSingleDoctor(docObj, 'typing', t + docIdx, dt, false)
        } else if (phase < 2.0) {
          av.group.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2
          animateAvatarLocomotion(av, false, 0, t + docIdx)
          if (av.docHands) {
            av.docHands.handR.position.set(0.24, 1.28 + Math.sin(t * 3.5 + docIdx) * 0.06, 0.56)
            av.docHands.handL.position.set(-0.24, 1.12, 0.44)
          }
        } else {
          av.group.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2
          animateAvatarLocomotion(av, false, 0, t + docIdx, 'highfive')
          if (!docObj._nextChatAt || performance.now() > docObj._nextChatAt) {
            docObj._nextChatAt = performance.now() + 14000 + Math.random() * 12000
            const lines = activeLangForWorld === 'vi'
              ? ['🩺 Phòng khám sẵn sàng đón bệnh nhân!', '👋 Chào đồng nghiệp, ca trực hôm nay ổn chứ?', '📋 Đang kiểm tra hồ sơ bệnh án!']
              : ['🩺 Clinic room ready for our next patient!', '👋 Hey colleague, smooth shift today?', '📋 Reviewing patient charts!']
            showAvatarShout(av, lines[Math.floor(Math.random() * lines.length)], '', 3200)
          }
        }
      }
      if (!hasPat && isBreak) {
        updateSpriteText(docObj.avatar.emoteTag, breakLabel, 'rgba(51,35,22,0.92)', '#ffd166')
        docObj.avatar.emoteTag.sprite.visible = true
      } else if (!hasPat && !isBreak && docObj.avatar !== deptDoctors.internal.avatar) {
        docObj.avatar.emoteTag.sprite.visible = false
      }
    }
  }

  function animateDepartmentDoors(openDeptSet, dt) {
    for (const [id, obj] of Object.entries(deptDoors)) {
      const openAng = obj.side === 'left' ? -Math.PI * 0.48 : Math.PI * 0.48
      const targetRot = openDeptSet && openDeptSet.has(id) ? openAng : 0
      obj.pivot.rotation.y += (targetRot - obj.pivot.rotation.y) * Math.min(1, dt * 5.5)
    }
  }

  function setPartitionWallFade(shouldFade, dt) {
    // V20 FIXED: ALWAYS crystal-clear see-through glass (0.28 outside, 0.14 inside) — never turns into an opaque green wall!
    const targetOp = shouldFade ? 0.14 : 0.28
    divWallMat.opacity += (targetOp - divWallMat.opacity) * Math.min(1, dt * 8)
    divWallMat.depthWrite = false
    tvGroup.visible = !shouldFade
  }

  let currentHospitalLevel = 1
  let lastHospitalData = { level: 1, xp: 0, nextLevelXp: 100 }
  let activeTranslator = null
  let activeLangForWorld = 'en'

  function refreshLevelSign(hospital) {
    const h = hospital || lastHospitalData
    const lvl = Number(h?.level || 1)
    const title = activeTranslator ? activeTranslator('signLevelTitle', { lvl }) : `⭐ SUNNYCARE LV.${lvl}`
    const sub = activeTranslator ? activeTranslator('signLevelSub', { xp: h?.xp || 0, next: h?.nextLevelXp || 100, benches: 4 }) : `XP: ${h?.xp || 0}/${h?.nextLevelXp || 100}`
    swapMeshMap(levelSignMesh, makeSignTexture(`SunnyCare · Lv.${lvl}`, '', '#264653', '#f4d35e'))
  }

  function applyHospitalExpansion(hospital) {
    if (hospital) lastHospitalData = hospital
    const lvl = Number(hospital?.level || 1)
    if (lvl !== currentHospitalLevel || hospital?.xp !== undefined) {
      currentHospitalLevel = lvl
      refreshLevelSign(hospital)
    }
  }

  function applyWorldLanguage(lang, tFn, localizedNpcLinesMap = null) {
    activeTranslator = tFn || null
    activeLangForWorld = lang === 'vi' ? 'vi' : 'en'
    const isVi = lang === 'vi'
    if (tFn) {
      updateSpriteText(recepNpc.nameTag, isVi ? '💁‍♀️ Lễ Tân' : '💁‍♀️ Reception', 'rgba(255,255,255,0.94)', '#1f1a17')
      // [V26_1B_WORLD_NO_AI_AND_STAFF_I18N]
      updateSpriteText(vendLabel, isVi ? '🧃 Quầy Nước · Ủng Hộ SunnyCare' : '🧃 Snack Bar · Support SunnyCare', 'rgba(255,248,235,0.96)', '#1d4e4a')
      if (typeof wardVendLabel !== 'undefined' && wardVendLabel) updateSpriteText(wardVendLabel, isVi ? '🥤 Máy Nước Miễn Phí' : '🥤 Free Drinks', 'rgba(255,248,235,0.96)', '#1d4e4a')
      swapMeshMap(deskFrontSign, makeSignTexture(isVi ? 'Lễ Tân' : 'Reception', ''))
      swapMeshMap(frameArt, makeRulesFrameTexture(tFn))
      refreshLevelSign(lastHospitalData)
    }
    DEPT_LIST.forEach((dept) => {
      const obj = deptDoors[dept.id]
      if (obj) swapMeshMap(obj.signMesh, makeSignTexture(`${dept.icon} ${isVi ? (dept.shortVi || dept.shortEn) : dept.shortEn}`, '', dept.color, '#ffffff'))
      // [V26_1B2_DESKSIGN_AND_STAFF_VI]
      if (obj?.deskSign) swapMeshMap(obj.deskSign, makeSignTexture(isVi ? `BS. ${dept.shortVi || dept.shortEn}` : `Dr. ${dept.shortEn}`, '', dept.color, '#ffffff'))
      const dDoc = deptDoctors[dept.id]
      if (dDoc) updateSpriteText(dDoc.avatar.nameTag, isVi ? `${dept.icon} BS. ${dept.shortVi || dept.shortEn}` : `${dept.icon} Dr. ${dept.shortEn}`, 'rgba(42,157,143,0.95)', '#ffffff')
    })
    if (typeof stinkTag !== 'undefined' && stinkTag) updateSpriteText(stinkTag, isVi ? '🤢💨 Dọn Sạch +15 XP' : '🤢💨 Clean +15 XP', 'rgba(77,124,15,0.94)', '#ecfccb')
    if (typeof babyTag !== 'undefined' && babyTag) updateSpriteText(babyTag, isVi ? '👶 Em Bé Sơ Sinh!' : '👶 Newborn!', 'rgba(255,241,242,0.95)', '#be185d')
    if (typeof lockerTag !== 'undefined' && lockerTag) updateSpriteText(lockerTag, isVi ? '👕 Đồng Phục & Khăn (Free)' : '👕 Uniform & Towels (Free)', 'rgba(15,118,110,0.92)', '#ffffff')
    if (typeof xrTag !== 'undefined' && xrTag) updateSpriteText(xrTag, isVi ? '📸 X-QUANG & CT (+15 XP)' : '📸 X-RAY & CT (+15 XP)', 'rgba(27,58,87,0.94)', '#bae6fd')
    if (typeof chapelSign !== 'undefined' && chapelSign) updateSpriteText(chapelSign, isVi ? '🙏 NHÀ NGUYỆN · ẨN DANH 24H' : '🙏 PRAYER CHAPEL · 24H ANONYMOUS', 'rgba(120,53,15,0.94)', '#fef3c7')
    // [V26_1C_F2_SIGNS_VI_MAP]
    const F2_VI_MAP = { lab: 'XÉT NGHIỆM MÁU', blood: 'XÉT NGHIỆM MÁU', pharmacy: 'NHÀ THUỐC', ultrasound: 'SIÊU ÂM 4D', ecg: 'ĐIỆN TIM ECG', physio: 'VẬT LÝ TRỊ LIỆU', library: 'THƯ VIỆN Y KHOA', xray: 'X-QUANG & CT', 'BLOOD LAB': 'XÉT NGHIỆM MÁU', 'PHARMACY': 'NHÀ THUỐC', 'ULTRASOUND': 'SIÊU ÂM 4D', 'PHYSIO': 'VẬT LÝ TRỊ LIỆU', 'LIBRARY': 'THƯ VIỆN Y KHOA', 'ECG': 'ĐIỆN TIM ECG' }
    if (typeof f2TaskVisualsV261B !== 'undefined') {
      f2TaskVisualsV261B.forEach(({ tk, sign, lbl, staffAv }) => {
        const rawKey = String(tk.tagEn || '').trim().toUpperCase()
        const tag = isVi ? (tk.tagVi || F2_VI_MAP[tk.id] || F2_VI_MAP[rawKey] || tk.tagEn) : tk.tagEn
        swapMeshMap(sign, makeSignTexture(tag, '', tk.color, '#ffffff'))
        updateSpriteText(lbl, `${tk.icon} ${tag} (+${tk.xp} XP)`, 'rgba(31,26,23,0.9)', '#ffd166')
        if (staffAv?.nameTag) {
          const sName = isVi ? String(tk.staffName || '').replace(/Nurse/g, 'Y tá').replace(/\bDr\./g, 'BS.') : String(tk.staffName || '')
          updateSpriteText(staffAv.nameTag, `${tk.icon} ${sName}`, 'rgba(255,255,255,0.94)', '#1f1a17')
        }
      })
    }
    if (lastMenuObjV261B) updateCanteenMenuBoard(lastMenuObjV261B)
    if (typeof staffNpcRegistry !== 'undefined' && staffNpcRegistry instanceof Map) {
      staffNpcRegistry.forEach((e) => {
        if (!e?.av?.nameTag || String(e.id || '').startsWith('staff_doc_')) return
        let lbl = e.name
        // [V26_1B2_NAMEPLATES_DOCS_DR]
        if (isVi) lbl = lbl.replace(/Reception/g, 'Lễ Tân').replace(/Vet Nurse/g, 'Y tá thú y').replace(/Nurse/g, 'Y tá').replace(/Chef /g, 'Đầu bếp ').replace(/\(Shop\)/g, '(Cửa hàng)').replace(/\(X-Ray\)/g, '(X-Quang)').replace(/\(OR Escort\)/g, '(Phẫu thuật)').replace(/\(OR\)/g, '(Phẫu thuật)').replace(/\(Docs\)/g, '(Hồ Sơ)').replace(/\(Break\)/g, '(Nghỉ ca)').replace(/\(Spa\/OB\)/g, '(Spa/Sản)').replace(/\(OB\/NICU\)/g, '(Sản/Sơ sinh)').replace(/\(2F Lab\)/g, '(XN 2F)').replace(/\(ER\)/g, '(Cấp cứu)').replace(/\(NICU\)/g, '(Sơ sinh)').replace(/Dr\.\s*/g, 'BS. ')
        const isDoc = e.role === 'doctor'
        updateSpriteText(e.av.nameTag, lbl, isDoc ? 'rgba(42,157,143,0.95)' : 'rgba(255,255,255,0.94)', isDoc ? '#ffffff' : '#1f1a17')
      })
    }
    if (typeof lostVisitorNpc !== 'undefined' && lostVisitorNpc?.nameTag) updateSpriteText(lostVisitorNpc.nameTag, isVi ? '❓ Sam (Khách hỏi đường)' : '❓ Sam (Lost Visitor)', 'rgba(255,255,255,0.94)', '#1f1a17')
    if (typeof wardWalkerNpc !== 'undefined' && wardWalkerNpc?.nameTag) updateSpriteText(wardWalkerNpc.nameTag, isVi ? 'Lucas (Cấp cứu)' : 'Lucas (Ward)', 'rgba(255,255,255,0.94)', '#1f1a17')
    if (typeof matMom !== 'undefined' && matMom?.nameTag) updateSpriteText(matMom.nameTag, isVi ? 'Mẹ Clara' : 'Mom Clara', 'rgba(255,255,255,0.94)', '#1f1a17')
    if (typeof erDoctorNpc !== 'undefined' && erDoctorNpc?.nameTag) updateSpriteText(erDoctorNpc.nameTag, isVi ? '👨‍⚕️ BS. Ethan (Cấp cứu)' : '👨‍⚕️ Dr. Ethan (ER)', 'rgba(42,157,143,0.95)', '#ffffff')
    // [V26_1B3_STORY_PATIENTS_VI]
    if (typeof storyPatients !== 'undefined' && Array.isArray(storyPatients)) {
      storyPatients.forEach((sp) => {
        if (!sp?.av?.nameTag) return
        const lbl = isVi ? String(sp.name || '').replace(/\(Patient\)/g, '(Bệnh Nhân)') : String(sp.name || '')
        updateSpriteText(sp.av.nameTag, lbl, 'rgba(255,255,255,0.94)', '#1f1a17')
      })
    }
    if (typeof roamPairs !== 'undefined' && Array.isArray(roamPairs)) {
      roamPairs.forEach((rp) => { if (rp?.nur?.nameTag) updateSpriteText(rp.nur.nameTag, isVi ? String(rp.nur.nameTag.lastKey?.split('|')[0] || '').replace(/Nurse/g, 'Y tá') : String(rp.nur.nameTag.lastKey?.split('|')[0] || '').replace(/Y tá/g, 'Nurse'), 'rgba(255,255,255,0.94)', '#1f1a17') })
    }
    gymLabels.forEach(({ gm, lbl }) => {
      updateSpriteText(lbl, `${gm.icon} ${isVi ? (gm.vi || gm.en) : gm.en}`, 'rgba(30,41,59,0.9)', '#ffd166')
    })
    refreshAllSignTextures(isVi)
    if (typeof drawLiveTvSlide === 'function') drawLiveTvSlide(tvSlideIdxV252 || 0)
    if (Array.isArray(medSnackTvGroups)) {
      medSnackTvGroups.forEach((tv) => {
        if (tv.qBadge) updateSpriteText(tv.qBadge, isVi ? '🧠 TV Trắc Nghiệm (+12 XP · +15 🪙)' : '🧠 Quiz TV (+12 XP · +15 🪙)', 'rgba(15,118,110,0.94)', '#fef08a')
      })
    }
    if (typeof megaTvFloorTag !== 'undefined' && megaTvFloorTag) {
      updateSpriteText(megaTvFloorTag, isVi ? '🧠 Bấm Siêu TV Chơi Trắc Nghiệm (+20 XP lần đầu!)' : '🧠 Tap Giant TV for Quiz (+20 XP First Time!)', 'rgba(180,83,9,0.95)', '#fef9c3')
    }
    if (typeof lostQBadge !== 'undefined' && lostQBadge) {
      updateSpriteText(lostQBadge, isVi ? '❓ Hỏi đường (+15 🪙)' : '❓ Ask Directions (+15 🪙)', 'rgba(202,138,4,0.95)', '#ffffff')
    }
    if (typeof chefSoupSign !== 'undefined' && chefSoupSign) {
      updateSpriteText(chefSoupSign, isVi ? '🍲🔥 SÚP VÀNG MIỄN PHÍ! (Bấm Chef)' : '🍲🔥 FREE GOLDEN SOUP! (Tap Chef)', 'rgba(180,83,9,0.95)', '#fef08a')
    }
    if (localizedNpcLinesMap) {
      for (const npc of ambientNpcs) {
        if (localizedNpcLinesMap[npc.name]) npc.lines = localizedNpcLinesMap[npc.name]
      }
    }
  }


  // =========================================================================
  // V12 FLOOR 1 ADDITIONS: RESTROOMS (LEFT NEAR RECEPTION), 4-FLOOR ELEVATOR & OUTSIDE CANTEEN MENU PREVIEW!
  // =========================================================================
  // === V18 GRAND WEST EXTENSION: HUGE 16-RIDE KIDS PLAYGROUND + SOUTH-WEST PRIVATE WC + LV.4 VIP CINEMA + 6 MED SNACK TVs! ===
  const westWingGroup = new THREE.Group()
  const kidsGroup = new THREE.Group()
  westWingGroup.add(kidsGroup)

  // 1. HUGE KIDS PLAYGROUND HALL FLOOR & WALLS (x = -34.0..-15.0, z = -12.0..+14.0 -> 19m x 26m!)
  const kidsHallFloor = new THREE.Mesh(
    new THREE.BoxGeometry(19.2, 0.3, 26.2),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#fef9ec', '#fde68a', '#ecfeff', 12, 16), roughness: 0.86 })
  )
  kidsHallFloor.position.set(-24.5, -0.15, 1.0); kidsHallFloor.name = 'walkable-kids-hall'
  // North wall at z = -12.0 with wide Glass Archway into Maternity Suite (x = -25..-19)!
  const kWallNL = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.4, 0.16), divWallMat); kWallNL.position.set(-29.5, 2.2, -12.0)
  const kWallNR = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.4, 0.16), divWallMat); kWallNR.position.set(-17.0, 2.2, -12.0)
  const kWallMatTransom = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.2, 0.32), new THREE.MeshStandardMaterial({ color: '#fbcfe8', roughness: 0.5 })); kWallMatTransom.position.set(-22.0, 4.3, -12.0)
  // South wall at z = 14.0 with TWO wide open doorways: Bathhouse (x = -31.8..-27.2) & WC (x = -21.8..-18.2)!
  const kWallSL1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 5.4, 0.36), wallMat); kWallSL1.position.set(-32.9, 2.7, 14.0)
  const kWallSM = new THREE.Mesh(new THREE.BoxGeometry(5.4, 5.4, 0.36), wallMat); kWallSM.position.set(-24.5, 2.7, 14.0)
  const kWallSR = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.4, 0.36), wallMat); kWallSR.position.set(-16.7, 2.7, 14.0)
  const kWallWcTransom = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 0.38), new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.6 })); kWallWcTransom.position.set(-20.0, 4.7, 14.0)
  const kWallBathTransom = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.4, 0.38), new THREE.MeshStandardMaterial({ color: '#5eead4', roughness: 0.5 })); kWallBathTransom.position.set(-29.5, 4.7, 14.0)
  kidsGroup.add(kidsHallFloor, kWallNL, kWallNR, kWallMatTransom, kWallSL1, kWallSM, kWallSR, kWallWcTransom, kWallBathTransom)
  walkableByFloor[1].push(kidsHallFloor)

  const kidsSignMain = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 1.1),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Kids', '', '#db2777', '#ffffff') })
  )
  kidsSignMain.position.set(-15.32, 3.85, 3.8); kidsSignMain.rotation.y = -Math.PI / 2; kidsSignMain.userData = { interact: 'kids_zone' }
  kidsGroup.add(kidsSignMain); clickablesByFloor[1].push(kidsSignMain)

  const toyRed = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.45 })
  const toyYel = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.45 })
  const toyBlu = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.45 })
  const toyGrn = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.45 })
  const toyPur = new THREE.MeshStandardMaterial({ color: '#a855f7', roughness: 0.45 })
  const toyOrg = new THREE.MeshStandardMaterial({ color: '#fb923c', roughness: 0.45 })
  const toyPnk = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.45 })

  // Ride #1: Central Splash Water Fountain (x=-24.5, z=1.0) with animated water droplets!
  const kFount = new THREE.Group(); kFount.position.set(-24.5, 0, 1.0)
  const kfBasin = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.5, 22), new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.4 })); kfBasin.position.y = 0.25
  const kfWater = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.54, 22), new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.15 })); kfWater.position.y = 0.27
  const kfTier = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 1.35, 14), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })); kfTier.position.y = 0.9
  const kfDrops = []
  for (let di = 0; di < 6; di++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: '#bae6fd' }))
    kFount.add(d); kfDrops.push(d)
  }
  kfBasin.userData = { interact: 'kids_zone' }; clickablesByFloor[1].push(kfBasin)
  kFount.add(kfBasin, kfWater, kfTier); kidsGroup.add(kFount)

  // Ride #2: Giant Double Rainbow Slide (-18.5, -8.5)
  const dblSlide = new THREE.Group(); dblSlide.position.set(-18.5, 0, -8.5)
  const dsTower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.1, 1.5), toyRed); dsTower.position.y = 1.05
  const dsChute1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 2.8), toyYel); dsChute1.position.set(-0.5, 1.05, 1.8); dsChute1.rotation.x = 0.58
  const dsChute2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 2.8), toyBlu); dsChute2.position.set(0.5, 1.05, 1.8); dsChute2.rotation.x = 0.58
  dsTower.userData = { interact: 'kids_zone' }; clickablesByFloor[1].push(dsTower)
  dblSlide.add(dsTower, dsChute1, dsChute2); kidsGroup.add(dblSlide)

  // Ride #3: Dual Swing Set (-24.5, -8.8) — Animated swinging!
  const swingSet = new THREE.Group(); swingSet.position.set(-24.5, 0, -8.8)
  const swTop = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.2, 10), toyPur); swTop.rotation.z = Math.PI / 2; swTop.position.y = 2.6
  ;[-2.0, 2.0].forEach((sx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.7, 8), toyPur); leg.position.set(sx, 1.35, 0); swingSet.add(leg)
  })
  const swingPivots = [-0.85, 0.85].map((sx, idx) => {
    const piv = new THREE.Group(); piv.position.set(sx, 2.6, 0)
    const ropeL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 6), darkMat); ropeL.position.set(-0.28, -0.95, 0)
    const ropeR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 6), darkMat); ropeR.position.set(0.28, -0.95, 0)
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.42), idx === 0 ? toyOrg : toyPnk); seat.position.set(0, -1.9, 0)
    piv.add(ropeL, ropeR, seat); swingSet.add(piv)
    return piv
  })
  swingSet.add(swTop); kidsGroup.add(swingSet)

  // Ride #4: Spinning Merry-Go-Round / Carousel (-30.5, -8.0) — Animated spinning!
  const carouselGroup = new THREE.Group(); carouselGroup.position.set(-30.5, 0, -8.0)
  const carBase = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.1, 0.25, 20), toyPnk); carBase.position.y = 0.12
  const carPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.8, 12), toyYel); carPole.position.y = 1.4
  const carRoof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.0, 16), toyRed); carRoof.position.y = 3.1
  ;[0, 1, 2, 3].forEach((hi) => {
    const ang = hi * Math.PI / 2
    const horse = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.85), hi % 2 === 0 ? toyBlu : toyYel)
    horse.position.set(Math.cos(ang) * 1.25, 0.95, Math.sin(ang) * 1.25)
    horse.rotation.y = -ang
    carouselGroup.add(horse)
  })
  carBase.userData = { interact: 'kids_zone' }; clickablesByFloor[1].push(carBase)
  carouselGroup.add(carBase, carPole, carRoof); kidsGroup.add(carouselGroup)

  // Ride #5: Rainbow Ball Pit (-18.5, -2.5)
  const bpGrp = new THREE.Group(); bpGrp.position.set(-18.5, 0, -2.5)
  const pitRing = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.28, 10, 22), toyBlu); pitRing.rotation.x = Math.PI / 2; pitRing.position.y = 0.28
  const ballCols = ['#ef4444', '#facc15', '#22c55e', '#a855f7', '#fb923c', '#38bdf8']
  for (let bi = 0; bi < 14; bi++) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), new THREE.MeshStandardMaterial({ color: ballCols[bi % ballCols.length], roughness: 0.35 }))
    const ang = bi * 0.65, rad = 0.2 + (bi % 4) * 0.24
    ball.position.set(Math.cos(ang) * rad, 0.24, Math.sin(ang) * rad); bpGrp.add(ball)
  }
  pitRing.userData = { interact: 'kids_zone' }; clickablesByFloor[1].push(pitRing)
  bpGrp.add(pitRing); kidsGroup.add(bpGrp)

  // Ride #6: Bouncy Trampoline (-30.2, -1.8)
  const tramp = new THREE.Group(); tramp.position.set(-30.2, 0, -1.8)
  const trFrame = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.45, 20), toyGrn); trFrame.position.y = 0.22
  const trMat = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.48, 20), darkMat); trMat.position.y = 0.24
  trMat.userData = { interact: 'kids_zone' }; clickablesByFloor[1].push(trMat)
  tramp.add(trFrame, trMat); kidsGroup.add(tramp)

  // Ride #7: Rocking Seesaw (-18.5, 7.2) — Animated rocking!
  const seesawGrp = new THREE.Group(); seesawGrp.position.set(-18.5, 0, 7.2)
  const ssFulc = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.65, 6), toyBlu); ssFulc.position.y = 0.32
  const ssPlank = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.45), toyOrg); ssPlank.position.y = 0.65
  seesawGrp.add(ssFulc, ssPlank); kidsGroup.add(seesawGrp)

  // Ride #8: Mini Climbing Wall (-30.5, 5.2)
  const climbWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.6, 2.8), toyYel); climbWall.position.set(-30.5, 1.3, 5.2); climbWall.rotation.z = -0.18
  kidsGroup.add(climbWall)

  // Ride #9: Rainbow Crawl Tunnel (-24.5, 7.5)
  const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 2.8, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#a855f7', side: THREE.DoubleSide, roughness: 0.6 }))
  tunnel.rotation.z = Math.PI / 2; tunnel.position.set(-24.5, 0.72, 7.5)
  kidsGroup.add(tunnel)

  // Ride #10: Animated Toy Train on Circular Track (-24.5, 1.0 around fountain!)
  const trackRing = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.08, 6, 36), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 }))
  trackRing.rotation.x = Math.PI / 2; trackRing.position.set(-24.5, 0.05, 1.0)
  const toyTrain = new THREE.Group()
  const loco = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.9), toyRed); loco.position.y = 0.32
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.35, 8), darkMat); chimney.position.set(0, 0.68, 0.25)
  const cart = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.75), toyYel); cart.position.set(0, 0.24, -0.95)
  toyTrain.add(loco, chimney, cart); kidsGroup.add(trackRing, toyTrain)

  // Ride #11: Giant Building Blocks Corner (-28.8, 10.6)
  ;[[0, 0, toyRed], [0.65, 0, toyBlu], [0.32, 0.55, toyYel], [1.2, 0.2, toyGrn]].forEach(([bx, by, bm]) => {
    const blk = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), bm); blk.position.set(-29.2 + bx, 0.28 + by, 6.2); kidsGroup.add(blk)
  })
  // Ride #12: Kids Basketball Mini-Hoop (-32.4, 10.5)
  const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.3, 8), darkMat); bPole.position.set(-32.4, 1.15, 6.5)
  const bBoard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 1.15), new THREE.MeshStandardMaterial({ color: '#ffffff' })); bBoard.position.set(-32.25, 2.15, 6.5)
  const bHoop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 14), toyOrg); bHoop.rotation.x = Math.PI / 2; bHoop.position.set(-31.95, 1.9, 6.5)
  kidsGroup.add(bPole, bBoard, bHoop)
  // Ride #13: Sandcastle Sandbox (-17.5, 11.2)
  const sandBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 2.4), new THREE.MeshStandardMaterial({ color: '#f4d35e', roughness: 0.95 })); sandBox.position.set(-34.8, 0.12, 4.2)
  const castle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.65, 10), new THREE.MeshStandardMaterial({ color: '#e9c46a', roughness: 0.9 })); castle.position.set(-34.8, 0.5, 4.2)
  kidsGroup.add(sandBox, castle)
  // Ride #14: Hopscotch Mat (-21.8, 10.8)
  const hopMat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 3.2), new THREE.MeshStandardMaterial({ map: makeTileTexture('#fce7f3', '#ec4899', '#e0f2fe', 2, 5), roughness: 0.9 })); hopMat.position.set(-21.8, 0.04, 6.2)
  kidsGroup.add(hopMat)
  // Ride #15: Mini Toy Cars (-25.5, 11.5)
  ;[[-26.2, toyRed], [-24.6, toyBlu]].forEach(([cx, cm]) => {
    const tc = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.38, 0.55), cm); tc.position.set(cx, 0.22, 7.6); kidsGroup.add(tc)
  })
  // Ride #16: Reading Teepee Tent (-32.0, -4.5) + Parent Benches
  const teepee = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.2, 6), new THREE.MeshStandardMaterial({ color: '#fff1f2', roughness: 0.85 })); teepee.position.set(-32.0, 1.1, -4.5)
  kidsGroup.add(teepee)
  addBench(kidsGroup, -16.8, -5.5, -Math.PI / 2, 2.8)
  addBench(kidsGroup, -21.5, -10.8, 0, 3.2)

  // 6 Animated Kids NPCs playing across the Playground (jumping on trampoline, swinging, riding carousel, playing by fountain!)
  const kidsPlayNpcs = [
    { name: '🧒 Mimi', color: '#f472b6', mode: 'trampoline', x: -30.2, z: -1.8 },
    { name: '🧒 Tom', color: '#38bdf8', mode: 'carousel', angle: 0 },
    { name: '🧒 Bean', color: '#facc15', mode: 'carousel', angle: Math.PI },
    { name: '🧒 Suzy', color: '#a855f7', mode: 'hop', x: -21.8, z: 6.2 },
    { name: '🧒 Kai', color: '#22c55e', mode: 'fountain', angle: 0.5 },
    { name: '🧒 Lili', color: '#fb923c', mode: 'fountain', angle: 3.4 },
  ].map((k) => {
    const av = createAvatar(k.color, k.name, 'npc')
    av.group.scale.set(0.76, 0.76, 0.76)
    av.group.position.set(k.x || -24.5, 0, k.z || 1.0)
    ;[av.hitBox, av.body, av.head, av.nameTag.sprite].forEach((m) => { m.userData = { interact: 'kid_npc', kidName: k.name }; clickablesByFloor[1].push(m) })
    kidsGroup.add(av.group)
    return { ...k, av }
  })

  // 2. SOUTH-WEST PRIVATE RESTROOM (x = -25.0..-15.2, z = 14.0..22.8) — 100% AWAY FROM RECEPTION!
  const wcGroup = new THREE.Group()
  const wcTileFloor = new THREE.Mesh(
    new THREE.BoxGeometry(9.8, 0.3, 8.8),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#e0f2fe', '#bae6fd', '#f0f9ff', 8, 8), roughness: 0.72 })
  )
  wcTileFloor.position.set(-20.1, -0.15, 18.4); wcTileFloor.name = 'walkable-wc'
  walkableByFloor[1].push(wcTileFloor)
  const wcWallW = new THREE.Group(); const _wcWN = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.4, 2.2), new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.7 })); _wcWN.position.set(-25.0, 2.2, 15.1); const _wcWS = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.4, 2.2), new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.7 })); _wcWS.position.set(-25.0, 2.2, 21.8); wcWallW.add(_wcWN, _wcWS)
  const wcWallE = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.4, 8.8), new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.7 })); wcWallE.position.set(-15.2, 2.2, 18.4)
  const wcWallS = new THREE.Mesh(new THREE.BoxGeometry(10.0, 4.4, 0.28), new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.7 })); wcWallS.position.set(-20.1, 2.2, 22.8)
  const wcSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.8),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('WC', '', '#0369a1', '#ffffff') })
  )
  wcSign.position.set(-20.0, 3.65, 13.78); wcSign.rotation.y = Math.PI; wcSign.userData = { interact: 'restroom' }
  const wcDivider = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 3.2), new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.6 })); wcDivider.position.set(-20.1, 1.18, 21.0)
  wcGroup.add(wcTileFloor, wcWallW, wcWallE, wcWallS, wcSign, wcDivider)

  const porcelainMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, metalness: 0.1 })
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.2, metalness: 0.8 })
  const toiletStinkClouds = {}
  const toiletDoorPivots = {}

  ;[
    { stall: 1, x: -22.5, z: 21.6, doorColor: '#38bdf8' },
    { stall: 2, x: -17.7, z: 21.6, doorColor: '#f472b6' },
  ].forEach((st) => {
    const tg = new THREE.Group(); tg.position.set(st.x, 0, st.z)
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.95, 0.42), porcelainMat); tank.position.set(0, 0.72, 0.35)
    const bowlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.44, 14), porcelainMat); bowlBase.position.set(0, 0.22, -0.12)
    const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 8, 16), porcelainMat); bowlRim.rotation.x = Math.PI / 2; bowlRim.position.set(0, 0.45, -0.14)
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), new THREE.MeshBasicMaterial({ color: '#7dd3fc' })); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.36, -0.14)
    const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), chromeMat); flushBtn.position.set(0, 1.22, 0.35)

    const doorPivot = new THREE.Group(); doorPivot.position.set(-1.1, 0, -1.55)
    const stallDoor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.05, 0.1), new THREE.MeshStandardMaterial({ color: st.doorColor, roughness: 0.48 }))
    stallDoor.position.set(1.05, 1.16, 0)
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.18), chromeMat); doorHandle.position.set(1.88, 1.15, -0.06)
    doorPivot.add(stallDoor, doorHandle); doorPivot.rotation.y = 0.62
    toiletDoorPivots[st.stall] = { pivot: doorPivot, targetAngle: 0.62 }

    ;[tank, bowlBase, bowlRim, stallDoor].forEach((m) => { m.userData = { interact: 'wc_toilet', stall: st.stall }; clickablesByFloor[1].push(m) })

    const stinkGrp = new THREE.Group(); stinkGrp.position.set(0, 0.95, -0.15); stinkGrp.visible = false
    const stinkMat = new THREE.MeshBasicMaterial({ color: '#84cc16', transparent: true, opacity: 0.52 })
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), stinkMat)
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), stinkMat); p2.position.set(0.16, 0.32, 0.1)
    const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), stinkMat); p3.position.set(-0.12, 0.6, -0.08)
    const stinkTag = makeTextSprite('🤢💨 Clean +15 XP', 'rgba(77,124,15,0.94)', '#ecfccb', 0.34)
    stinkTag.sprite.position.set(0, 1.25, 0); stinkTag.sprite.userData = { interact: 'wc_toilet', stall: st.stall }
    clickablesByFloor[1].push(stinkTag.sprite)
    stinkGrp.add(p1, p2, p3, stinkTag.sprite)
    toiletStinkClouds[st.stall] = { group: stinkGrp, puffs: [p1, p2, p3], dirty: false }

    tg.add(tank, bowlBase, bowlRim, water, flushBtn, doorPivot, stinkGrp)
    wcGroup.add(tg)
  })

  // Double Ceramic Sinks + Mirrors along WC West Wall (x = -24.4)
  ;[16.0, 17.8].forEach((sz) => {
    const sg = new THREE.Group(); sg.position.set(-15.7, 0, sz); sg.rotation.y = Math.PI
    const van = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 1.15), new THREE.MeshStandardMaterial({ color: '#bae6fd', roughness: 0.6 })); van.position.y = 0.425
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.14, 14), porcelainMat); basin.position.set(0.04, 0.88, 0)
    const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 8), chromeMat); faucet.position.set(-0.18, 0.98, 0)
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.88), new THREE.MeshStandardMaterial({ color: '#dbeafe', metalness: 0.7, roughness: 0.1 })); mirror.position.set(-0.3, 1.65, 0)
    ;[van, basin, mirror].forEach((m) => { m.userData = { interact: 'wc_sink' }; clickablesByFloor[1].push(m) })
    sg.add(van, basin, faucet, mirror); wcGroup.add(sg)
  })
  westWingGroup.add(wcGroup)
  clickablesByFloor[1].push(wcSign)

  // 3. 🎬 GRAND SUNNYCARE CINEMA HALL (LEFT OF KIDS PLAYGROUND · x = -49.0..-34.0, z = -12.0..+14.0 · LV.4 VIP ONLY!)
  const cinemaGroup = new THREE.Group()
  const cinFloor = new THREE.Mesh(
    new THREE.BoxGeometry(15.2, 0.3, 26.2),
    new THREE.MeshStandardMaterial({ color: '#2b1018', roughness: 0.92 })
  )
  cinFloor.position.set(-41.5, -0.15, 1.0); cinFloor.name = 'walkable-cinema'
  walkableByFloor[1].push(cinFloor)
  const cinWallMat = new THREE.MeshStandardMaterial({ color: '#1e1b2e', roughness: 0.88 })
  const cinWallN = new THREE.Mesh(new THREE.BoxGeometry(15.2, 5.6, 0.36), cinWallMat); cinWallN.position.set(-41.5, 2.8, -12.0)
  const cinWallS = new THREE.Mesh(new THREE.BoxGeometry(15.2, 5.6, 0.36), cinWallMat); cinWallS.position.set(-41.5, 2.8, 14.0)
  const cinWallW = new THREE.Group(); const _cwN = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.6, 9.8), cinWallMat); _cwN.position.set(-49.0, 2.8, -7.1); const _cwS = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.6, 9.8), cinWallMat); _cwS.position.set(-49.0, 2.8, 9.1); const _cwT = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 6.6), cinWallMat); _cwT.position.set(-49.0, 4.7, 1.0); cinWallW.add(_cwN, _cwS, _cwT)
  // Divider wall at x = -34.0 with wide Cinema entrance (z = -2.2..4.2)
  const cinDivN = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.4, 9.8), cinWallMat); cinDivN.position.set(-34.0, 2.7, -7.1)
  const cinDivS = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.4, 9.8), cinWallMat); cinDivS.position.set(-34.0, 2.7, 9.1)
  const cinTransom = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 6.6), cinWallMat); cinTransom.position.set(-34.0, 4.5, 1.0)
  const cinVipRope = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 6.0), new THREE.MeshStandardMaterial({ color: '#f59e0b', transparent: true, opacity: 0.55 }))
  cinVipRope.position.set(-34.0, 0.65, 1.0)
  const cinBackVipRope = cinVipRope.clone(); cinBackVipRope.position.set(-49.0, 0.65, 1.0)
  const cinEntranceSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 1.05),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Cinema', '', '#7c2d12', '#ffd166') })
  )
  cinEntranceSign.position.set(-33.76, 4.35, 1.0); cinEntranceSign.rotation.y = Math.PI / 2

  // Giant Glowing Cinema Movie Screen showing Today's Showtimes!
  const makeCinemaScreenTex = () => {
    const c = document.createElement('canvas'); c.width = 768; c.height = 420
    const ctx = c.getContext('2d')
    const grad = ctx.createLinearGradient(0, 0, 768, 420)
    grad.addColorStop(0, '#0f172a'); grad.addColorStop(0.5, '#1e1b4b'); grad.addColorStop(1, '#312e81')
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 768, 420)
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, 748, 400)
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center'
    ctx.fillText('🎬 SUNNYCARE VIP CINEMA · NOW SHOWING', 384, 68)
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px sans-serif'
    ctx.fillText('✨ 14:00 · Inside Out 2 (Cozy Healing Cut)', 384, 152)
    ctx.fillStyle = '#93c5fd'; ctx.font = 'bold 26px sans-serif'
    ctx.fillText('🤖 16:30 · Big Hero 6 — Baymax Care Special', 384, 218)
    ctx.fillStyle = '#86efac'; ctx.font = 'bold 26px sans-serif'
    ctx.fillText('🌿 19:00 · My Neighbor Totoro (Evening Rest)', 384, 284)
    ctx.fillStyle = '#fbcfe8'; ctx.font = '600 22px sans-serif'
    ctx.fillText('🍿 Grab FREE Caramel Popcorn at the Counter! · Lv.4 VIP Lounge', 384, 358)
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex
  }
  const cinScreen = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 4.2), new THREE.MeshBasicMaterial({ map: makeCinemaScreenTex() }))
  cinScreen.position.set(-41.5, 3.0, -11.72); cinScreen.rotation.y = 0

  // 18 Plush Red Theater Seats (3 rows x 6 seats — clickable to sit & watch!)
  const velvetMat = new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.72 })
  const velvetBackMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.75 })
  ;[-42.2, -39.6, -37.0].forEach((rx) => {
    ;[-6.2, -3.8, -1.4, 1.0, 3.4, 5.8].forEach((rz) => {
      const sg = new THREE.Group(); sg.position.set(rx, 0, rz)
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.95), velvetMat); seat.position.y = 0.28
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.88, 0.95), velvetBackMat); back.position.set(0.38, 0.72, 0)
      seat.userData = { interact: 'cinema_seat', seatX: rx, seatZ: rz }
      back.userData = { interact: 'cinema_seat', seatX: rx, seatZ: rz }
      sg.add(seat, back); cinemaGroup.add(sg); clickablesByFloor[1].push(seat, back)
    })
  })

  // Free Popcorn & Drink Counter inside Cinema Lobby (x = -36.8, z = 10.6)
  const popCounter = new THREE.Group(); popCounter.position.set(-36.8, 0, 10.6)
  const pcBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 1.3), new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.55 })); pcBase.position.y = 0.55
  const pcTop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 1.45), new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.35 })); pcTop.position.y = 1.12
  const pcMachine = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.85), new THREE.MeshStandardMaterial({ color: '#facc15', transparent: true, opacity: 0.75 })); pcMachine.position.set(-0.7, 1.72, 0)
  const pcSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7), new THREE.MeshBasicMaterial({ map: makeSignTexture('Popcorn', '', '#b45309', '#fef08a') }))
  pcSign.position.set(0, 2.75, 0); pcSign.rotation.y = Math.PI
  ;[pcBase, pcTop, pcMachine, pcSign].forEach((m) => { m.userData = { interact: 'cinema_popcorn' }; clickablesByFloor[1].push(m) })
  popCounter.add(pcBase, pcTop, pcMachine, pcSign)
  cinemaGroup.add(cinFloor, cinWallN, cinWallS, cinWallW, cinDivN, cinDivS, cinTransom, cinVipRope, cinBackVipRope, cinEntranceSign, cinScreen, popCounter)
  westWingGroup.add(cinemaGroup)

  // =========================================================================
  // V23 WING A: 👶 MATERNITY (100% SEE-THROUGH GLASS WALLS + 20 BEDS + ACTIVE STAFF!)
  // =========================================================================
  const maternityGroup = new THREE.Group()
  const matFloor = new THREE.Mesh(
    new THREE.BoxGeometry(19.2, 0.3, 32.2),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#fff1f5', '#fbcfe8', '#fdf2f8', 12, 18), roughness: 0.85 })
  )
  matFloor.position.set(-24.5, -0.15, -28.0); matFloor.name = 'walkable-maternity'
  walkableByFloor[1].push(matFloor)
  const clearGlassMat = new THREE.MeshPhysicalMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0.05 })
  const matWallW = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.2, 32.0), clearGlassMat); matWallW.position.set(-34.0, 2.1, -28.0)
  const matWallN = new THREE.Mesh(new THREE.BoxGeometry(19.0, 4.2, 0.1), clearGlassMat); matWallN.position.set(-24.5, 2.1, -44.0)
  const matWallE = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.2, 32.0), clearGlassMat); matWallE.position.set(-15.05, 2.1, -28.0)
  const matFrameW = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 32.2), trimMat); matFrameW.position.set(-34.0, 4.28, -28.0)
  const matFrameN = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.16, 0.18), trimMat); matFrameN.position.set(-24.5, 4.28, -44.0)
  const matSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.88),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Maternity', '', '#db2777', '#ffffff') })
  )
  matSign.position.set(-22.0, 4.25, -11.78)
  maternityGroup.add(matFloor, matWallW, matWallN, matWallE, matFrameW, matFrameN, matSign)

  const matFrameGeo = new THREE.BoxGeometry(2.15, 0.4, 1.32)
  const matFrameMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
  const matMattGeo = new THREE.BoxGeometry(2.02, 0.2, 1.2)
  const matBedMat = new THREE.MeshStandardMaterial({ color: '#fbcfe8', roughness: 0.7 })
  const matPilGeo = new THREE.BoxGeometry(0.45, 0.15, 0.88)
  const matPilMat = new THREE.MeshStandardMaterial({ color: '#ffffff' })
  const matCribGeo = new THREE.BoxGeometry(0.68, 0.62, 0.45)
  const matCribPink = new THREE.MeshStandardMaterial({ color: '#fbcfe8', transparent: true, opacity: 0.75 })
  const matCribBlue = new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.75 })
  const matMonGeo = new THREE.BoxGeometry(0.32, 0.38, 0.2)
  const matMonMat = new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#f472b6', emissiveIntensity: 0.35 })

  const matCols = [-32.0, -28.2, -21.0, -17.2]
  const matRows = [-16.2, -21.8, -27.4, -33.0, -38.6]
  let mIdx = 0
  matCols.forEach((bx) => {
    matRows.forEach((bz) => {
      mIdx++
      const bg = new THREE.Group(); bg.position.set(bx, 0, bz)
      const fr = new THREE.Mesh(matFrameGeo, matFrameMat); fr.position.y = 0.34
      const mt = new THREE.Mesh(matMattGeo, matBedMat); mt.position.y = 0.64
      const pil = new THREE.Mesh(matPilGeo, matPilMat); pil.position.set(bx < -24 ? -0.72 : 0.72, 0.78, 0)
      const crib = new THREE.Mesh(matCribGeo, mIdx % 2 === 0 ? matCribBlue : matCribPink); crib.position.set(0.1, 0.56, 1.02)
      const mon = new THREE.Mesh(matMonGeo, matMonMat); mon.position.set(bx < -24 ? -0.72 : 0.72, 1.15, -0.82)
      fr.userData = { interact: 'maternity_room', bedIdx: mIdx }; mt.userData = { interact: 'maternity_room', bedIdx: mIdx }
      clickablesByFloor[1].push(fr, mt)
      bg.add(fr, mt, pil, crib, mon)
      maternityGroup.add(bg)
    })
  })

  ;[
    { name: 'Mom Elena', col: '#fb7185', x: -32.0, z: -16.2 },
    { name: 'Mom Priya', col: '#f472b6', x: -32.0, z: -33.0 },
    { name: 'Mom Mei', col: '#c084fc', x: -28.2, z: -21.8 },
    { name: 'Mom Sarah', col: '#38bdf8', x: -21.0, z: -16.2 },
    { name: 'Mom Nina', col: '#fb923c', x: -17.2, z: -27.4 },
    { name: 'Mom Anna', col: '#4ade80', x: -17.2, z: -38.6 },
  ].forEach((mm) => {
    const av = createAvatar(mm.col, mm.name, 'patient')
    av.group.position.set(mm.x, 0.54, mm.z); av.rig.rotation.z = Math.PI / 2 - 0.3; av.group.rotation.y = mm.x < -24 ? Math.PI / 2 : -Math.PI / 2
    av.hitBox.userData = { interact: 'maternity_room' }; clickablesByFloor[1].push(av.hitBox)
    maternityGroup.add(av.group)
  })
  const matRoamStaff = [
    { name: 'Dr. Liam', role: 'doctor', col: '#0284c7', wp: [[-24.6, -16.2], [-24.6, -34.0], [-25.5, -26.0]], idx: 0 },
    { name: 'Dr. Chloe', role: 'doctor', col: '#0d9488', wp: [[-19.2, -20.0], [-19.2, -37.0], [-23.8, -28.0]], idx: 0 },
    { name: 'Nurse Tessa', role: 'nurse', col: '#ec4899', wp: [[-25.5, -36.0], [-24.5, -18.0], [-30.0, -24.0]], idx: 0 },
    { name: 'Nurse Rose', role: 'nurse', col: '#f43f5e', wp: [[-23.5, -22.0], [-23.5, -39.0], [-19.0, -32.0]], idx: 0 },
  ].map((s) => {
    const av = createAvatar(s.col, s.name, s.role)
    av.group.position.set(s.wp[0][0], 0, s.wp[0][1])
    av.hitBox.userData = { interact: 'maternity_room' }; clickablesByFloor[1].push(av.hitBox)
    maternityGroup.add(av.group)
    return { ...s, av, pauseUntil: 0 }
  })

  const matMom = createAvatar('#f472b6', 'Mom Clara', 'patient')
  matMom.group.position.set(-28.2, 0.54, -27.4); matMom.rig.rotation.z = Math.PI / 2 - 0.3; matMom.group.rotation.y = Math.PI / 2
  const matDoc = createAvatar('#0284c7', 'Dr. Sophia', 'doctor')
  matDoc.group.position.set(-26.3, 0, -27.1); matDoc.group.rotation.y = -Math.PI / 2
  const matNurse = createAvatar('#ec4899', 'Nurse Hannah', 'nurse')
  matNurse.group.position.set(-24.2, 0, -26.8); matNurse.group.rotation.y = -Math.PI / 2
  const babyGroup = new THREE.Group(); babyGroup.userData.isCharacterRoot = true
  const babyWrapMat = new THREE.MeshStandardMaterial({ color: '#f9a8d4', roughness: 0.7, transparent: true, opacity: 1.0 })
  const babyWrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.32, 6, 10), babyWrapMat); babyWrap.rotation.z = Math.PI / 2
  const babyHeadMat = new THREE.MeshStandardMaterial({ color: '#f7d6bf', roughness: 0.6, transparent: true, opacity: 1.0 })
  const babyHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), babyHeadMat); babyHead.position.set(0.22, 0.04, 0)
  const babyTag = makeTextSprite('👶 Newborn!', 'rgba(255,241,242,0.95)', '#be185d', 0.32); babyTag.sprite.position.set(0, 0.45, 0)
  babyGroup.add(babyWrap, babyHead, babyTag.sprite); babyGroup.visible = false
  maternityGroup.add(matMom.group, matDoc.group)
  matNurse.group.position.set(-85.3, 0, 20.2)
  matNurse.hitBox.userData = { interact: 'baby_parade_cheer' }; clickablesByFloor[1].push(matNurse.hitBox)
  floor1Group.add(matNurse.group, babyGroup)
  ;[matDoc.hitBox, matNurse.hitBox, matMom.hitBox].forEach((m) => { m.userData = { interact: 'maternity_room' }; clickablesByFloor[1].push(m) })
  westWingGroup.add(maternityGroup)
  const matCycle = { stage: 0, timer: 0, isGirl: true }

  // =========================================================================
  // V23 WING B: 🛁 SPA (10 SHOWERS + 20 LOCKERS/TOWELS/UNIFORMS + 20 MASSAGE BEDS + 6 MASSAGE DOCTORS!)
  // =========================================================================
  const bathGroup = new THREE.Group()
  const bathFloor = new THREE.Mesh(
    new THREE.BoxGeometry(24.2, 0.3, 30.2),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#ecfeff', '#a5f3fc', '#cffafe', 14, 18), roughness: 0.78 })
  )
  bathFloor.position.set(-37.0, -0.15, 29.0); bathFloor.name = 'walkable-bathhouse'
  walkableByFloor[1].push(bathFloor)
  const spaWallMat = new THREE.MeshStandardMaterial({ color: '#cffafe', roughness: 0.6 })
  const bWallS = new THREE.Mesh(new THREE.BoxGeometry(24.2, 4.4, 0.32), spaWallMat); bWallS.position.set(-37.0, 2.2, 44.0)
  const bWallE = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.4, 21.2), spaWallMat); bWallE.position.set(-25.0, 2.2, 33.4)
  const bWallW1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.4, 23.6), spaWallMat); bWallW1.position.set(-49.0, 2.2, 32.2)
  const bSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.85),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Spa', '', '#0d9488', '#ffffff') })
  )
  bSign.position.set(-29.5, 4.25, 13.75); bSign.rotation.y = Math.PI
  const karBypassSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.82),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Karaoke', '', '#7e22ce', '#fde047') })
  )
  karBypassSign.position.set(-48.72, 3.85, 17.3); karBypassSign.rotation.y = Math.PI / 2
  bathGroup.add(bathFloor, bWallS, bWallE, bWallW1, bSign, karBypassSign)

  const showerDrops = []
  const shTrayGeo = new THREE.BoxGeometry(2.0, 0.1, 2.2)
  const shTrayMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
  const shGlassGeo = new THREE.BoxGeometry(0.08, 2.4, 2.2)
  const shHeadGeo = new THREE.CylinderGeometry(0.18, 0.12, 0.1, 10)
  const shDropGeo = new THREE.SphereGeometry(0.045, 5, 5)
  const shDropMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.78 })
  for (let i = 0; i < 10; i++) {
    const sx = -47.2 + i * 2.25
    const sg = new THREE.Group(); sg.position.set(sx, 0, 42.3)
    const tray = new THREE.Mesh(shTrayGeo, shTrayMat); tray.position.y = 0.05
    const glassL = new THREE.Mesh(shGlassGeo, clearGlassMat); glassL.position.set(-1.05, 1.25, 0)
    const head = new THREE.Mesh(shHeadGeo, chromeMat); head.position.set(0, 2.38, 0.55)
    for (let d = 0; d < 3; d++) {
      const drop = new THREE.Mesh(shDropGeo, shDropMat)
      drop.position.set((Math.random() - 0.5) * 0.45, 0.4 + Math.random() * 1.8, 0.55 + (Math.random() - 0.5) * 0.3)
      sg.add(drop); showerDrops.push({ mesh: drop, phase: i + d })
    }
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 2.2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })); hit.position.y = 1.2
    ;[hit, tray, head].forEach((m) => { m.userData = { interact: 'spa_shower', stall: i + 1, stallX: sx, stallZ: 42.3 }; clickablesByFloor[1].push(m) })
    sg.add(tray, glassL, head, hit); bathGroup.add(sg)
  }

  const lkrGeo = new THREE.BoxGeometry(0.85, 2.15, 0.78)
  const lkrMat1 = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.65 })
  const lkrMat2 = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.65 })
  const towelGeo = new THREE.BoxGeometry(0.52, 0.14, 0.44)
  const towelMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 })
  const unifFoldMat = new THREE.MeshStandardMaterial({ color: '#14b8a6', roughness: 0.75 })
  for (let i = 0; i < 20; i++) {
    const lz = 22.6 + i * 0.86
    const lk = new THREE.Mesh(lkrGeo, i % 2 === 0 ? lkrMat1 : lkrMat2)
    lk.position.set(-25.75, 1.08, lz)
    lk.userData = { interact: 'spa_locker', locker: i + 1, lockerZ: lz }
    clickablesByFloor[1].push(lk)
    bathGroup.add(lk)
    if (i % 2 === 0) {
      const stack = new THREE.Group(); stack.position.set(-26.85, 0, lz)
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.48, 1.3), lkrMat1); bench.position.y = 0.24
      const tw1 = new THREE.Mesh(towelGeo, towelMat); tw1.position.set(0, 0.56, -0.25)
      const tw2 = new THREE.Mesh(towelGeo, towelMat); tw2.position.set(0, 0.71, -0.25)
      const un1 = new THREE.Mesh(towelGeo, unifFoldMat); un1.position.set(0, 0.56, 0.3)
      const un2 = new THREE.Mesh(towelGeo, unifFoldMat); un2.position.set(0, 0.71, 0.3)
      ;[bench, tw1, tw2, un1, un2].forEach((m) => { m.userData = { interact: 'spa_locker', lockerZ: lz }; clickablesByFloor[1].push(m) })
      stack.add(bench, tw1, tw2, un1, un2); bathGroup.add(stack)
    }
  }
  const lockerTag = makeTextSprite('👕 Uniform & Towels (Free)', 'rgba(15,118,110,0.92)', '#ffffff', 0.38)
  lockerTag.sprite.position.set(-26.6, 2.75, 31.0); lockerTag.sprite.userData = { interact: 'spa_locker', lockerZ: 31.0 }; clickablesByFloor[1].push(lockerTag.sprite); bathGroup.add(lockerTag.sprite)

  const msgBedGeo = new THREE.BoxGeometry(1.95, 0.24, 1.02)
  const msgBedMat = new THREE.MeshStandardMaterial({ color: '#f0fdfa', roughness: 0.65 })
  const msgBaseGeo = new THREE.BoxGeometry(1.85, 0.52, 0.92)
  const msgBaseMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.72 })
  const msgRollGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.78, 10)
  const msgRollMat = new THREE.MeshStandardMaterial({ color: '#2dd4bf', roughness: 0.6 })
  const msgCols = [-42.2, -38.4, -34.6, -30.8]
  const msgRows = [22.2, 25.8, 29.4, 33.0, 36.6]
  let mbIdx = 0
  msgCols.forEach((mx) => {
    msgRows.forEach((mz) => {
      mbIdx++
      const mg = new THREE.Group(); mg.position.set(mx, 0, mz)
      const bs = new THREE.Mesh(msgBaseGeo, msgBaseMat); bs.position.y = 0.26
      const top = new THREE.Mesh(msgBedGeo, msgBedMat); top.position.y = 0.64
      const roll = new THREE.Mesh(msgRollGeo, msgRollMat); roll.rotation.x = Math.PI / 2; roll.position.set(-0.75, 0.82, 0)
      ;[bs, top, roll].forEach((m) => {
        m.userData = { interact: 'spa_massage_bed', bedId: mbIdx, bedX: mx, bedZ: mz }
        clickablesByFloor[1].push(m)
      })
      mg.add(bs, top, roll); bathGroup.add(mg)
    })
  })

  const bathSteams = []
  ;[24.0, 32.0].forEach((tz, idx) => {
    const tub = new THREE.Group(); tub.position.set(-46.2, 0, tz)
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.05, 0.9, 20), new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.65 })); rim.position.y = 0.45
    const water = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.68, 0.78, 20), new THREE.MeshStandardMaterial({ color: '#22d3ee', transparent: true, opacity: 0.84, roughness: 0.15 })); water.position.y = 0.46
    const tubHit = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 1.35, 16), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })); tubHit.position.y = 0.68
    ;[water, rim, tubHit].forEach((m) => { m.userData = { interact: 'spa_tub', tub: idx + 1, tubX: -46.2, tubZ: tz }; clickablesByFloor[1].push(m) })
    tub.add(tubHit)
    for (let s = 0; s < 4; s++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.28, 7, 7), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32 }))
      puff.position.set((Math.random() - 0.5) * 1.9, 1.05 + Math.random() * 1.2, (Math.random() - 0.5) * 1.9)
      tub.add(puff); bathSteams.push({ mesh: puff, phase: Math.random() * 6 })
    }
    tub.add(rim, water); bathGroup.add(tub)
  })

  const spaMassageDocs = [
    { name: 'Dr. Zen', col: '#0d9488', x: -40.3, z: 24.0 },
    { name: 'Dr. Hana', col: '#14b8a6', x: -36.5, z: 27.6 },
    { name: 'Dr. Ken', col: '#0284c7', x: -32.7, z: 31.2 },
    { name: 'Dr. Lin', col: '#0f766e', x: -40.3, z: 34.8 },
    { name: 'Dr. Maya', col: '#06b6d4', x: -32.7, z: 24.0 },
    { name: 'Dr. Owen', col: '#0d9488', x: -36.5, z: 36.6 },
  ].map((d) => {
    const av = createAvatar(d.col, d.name, 'doctor')
    av.group.position.set(d.x, 0, d.z)
    av.hitBox.userData = { interact: 'spa_massage_bed', bedX: d.x + 1.4, bedZ: d.z }
    clickablesByFloor[1].push(av.hitBox)
    bathGroup.add(av.group)
    return { ...d, av, homeX: d.x, homeZ: d.z, targetX: null, targetZ: null, massageUntil: 0 }
  })

  ;[
    { name: 'Amy', col: '#f472b6', x: -46.2, z: 24.0, y: 0.12, lie: false },
    { name: 'Dan', col: '#38bdf8', x: -42.7, z: 42.3, y: 0.08, lie: false },
    { name: 'Eva', col: '#a855f7', x: -33.7, z: 42.3, y: 0.08, lie: false },
    { name: 'Noah', col: '#fb923c', x: -42.2, z: 25.8, y: 0.56, lie: true },
    { name: 'Sora', col: '#22c55e', x: -34.6, z: 33.0, y: 0.56, lie: true },
    { name: 'Linh', col: '#facc15', x: -30.8, z: 25.8, y: 0.56, lie: true },
  ].forEach((g) => {
    const av = createAvatar(g.col, g.name, 'npc')
    av.group.position.set(g.x, g.y, g.z)
    if (g.lie) { av.rig.rotation.z = Math.PI / 2; av.group.rotation.y = Math.PI / 2 }
    bathGroup.add(av.group)
  })
  westWingGroup.add(bathGroup)

  function requestSpaMassageAt(bedX, bedZ) {
    let best = spaMassageDocs[0], bestD = Infinity
    for (const doc of spaMassageDocs) {
      const d = Math.hypot(doc.av.group.position.x - bedX, doc.av.group.position.z - bedZ)
      if (d < bestD) { bestD = d; best = doc }
    }
    if (best) {
      best.targetX = bedX
      best.targetZ = bedZ + 1.15
      best.massageUntil = performance.now() + 7000
      showAvatarShout(best.av, activeLangForWorld === 'vi' ? '💆 Đợi bác sĩ chút, tới massage ngay đây!' : '💆 Right away! Coming to give you a relaxing massage!', '', 3400)
    }
  }

  // =========================================================================
  // V23 WING C: 🎤 KARAOKE (MINIMALIST SIGN + WIDE OPEN DOORS!)
  // =========================================================================
  const karaokeGroup = new THREE.Group()
  const karFloor = new THREE.Mesh(
    new THREE.BoxGeometry(25.2, 0.3, 32.2),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#1e1b4b', '#312e81', '#2e1065', 14, 18), roughness: 0.45, metalness: 0.15 })
  )
  karFloor.position.set(-61.5, -0.15, 4.0); karFloor.name = 'walkable-karaoke'
  walkableByFloor[1].push(karFloor)
  const karWallMat = new THREE.MeshStandardMaterial({ color: '#17153b', roughness: 0.72 })
  const karWallN = new THREE.Mesh(new THREE.BoxGeometry(25.2, 5.6, 0.36), karWallMat); karWallN.position.set(-61.5, 2.8, -12.0)
  const karWallS = new THREE.Mesh(new THREE.BoxGeometry(25.2, 5.6, 0.36), karWallMat); karWallS.position.set(-61.5, 2.8, 20.0)
  const karWallW = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.6, 32.2), karWallMat); karWallW.position.set(-74.0, 2.8, 4.0)
  const karSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.9),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Karaoke', '', '#a21caf', '#fde047') })
  )
  karSign.position.set(-61.5, 4.5, -11.7)
  const karStage = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.45, 14.5), new THREE.MeshStandardMaterial({ color: '#4c1d95', emissive: '#6d28d9', emissiveIntensity: 0.35, roughness: 0.35 }))
  karStage.position.set(-69.0, 0.225, 4.0); karStage.userData = { interact: 'karaoke_stage' }
  const karScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 3.6),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Karaoke', 'Tap Stage to Sing & Dance', '#0f172a', '#f472b6', '#38bdf8') })
  )
  karScreen.position.set(-73.65, 3.0, 4.0); karScreen.rotation.y = Math.PI / 2
  karScreen.userData = { interact: 'karaoke_stage' }
  const discoBall = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 1),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.1, emissive: '#a855f7', emissiveIntensity: 0.45 })
  )
  discoBall.position.set(-61.5, 4.85, 4.0)
  const discoLight = new THREE.PointLight('#e879f9', 2.4, 24)
  discoLight.position.set(-61.5, 4.3, 4.0)
  ;[-0.8, 2.4, 5.6, 8.8].forEach((mz) => {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 8), chromeMat); stand.position.set(-66.6, 1.15, mz)
    const mic = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshStandardMaterial({ color: '#f472b6', metalness: 0.7 })); mic.position.set(-66.55, 1.9, mz)
    mic.userData = { interact: 'karaoke_stage' }; clickablesByFloor[1].push(mic)
    karaokeGroup.add(stand, mic)
  })
  const sofaMat = new THREE.MeshStandardMaterial({ color: '#9d174d', roughness: 0.65 })
  ;[[-56.5, -4.5], [-56.5, 12.5]].forEach(([sx, sz]) => {
    const sf = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.78, 1.5), sofaMat); sf.position.set(sx, 0.39, sz)
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 1.2), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.25 })); tbl.position.set(sx, 0.28, sz + (sz < 4 ? 2.1 : -2.1))
    karaokeGroup.add(sf, tbl)
  })
  clickablesByFloor[1].push(karStage, karScreen)
  karaokeGroup.add(karFloor, karWallN, karWallS, karWallW, karSign, karStage, karScreen, discoBall, discoLight)

  const karaokeNpcs = [
    { name: 'DJ Nova', color: '#f472b6', x: -67.8, z: 1.5, onStage: true },
    { name: 'Kaito', color: '#38bdf8', x: -67.8, z: 6.5, onStage: true },
    { name: 'Zoe', color: '#facc15', x: -60.5, z: 2.0, onStage: false },
    { name: 'Max', color: '#4ade80', x: -60.5, z: 6.8, onStage: false },
  ].map((k) => {
    const av = createAvatar(k.color, k.name, 'npc')
    av.group.position.set(k.x, k.onStage ? 0.45 : 0, k.z)
    av.group.rotation.y = k.onStage ? Math.PI / 2 : -Math.PI / 2
    ;[av.hitBox, av.body, av.head].forEach((m) => { m.userData = { interact: 'karaoke_stage' }; clickablesByFloor[1].push(m) })
    karaokeGroup.add(av.group)
    return { ...k, av }
  })
  westWingGroup.add(karaokeGroup)

  floor1Group.add(westWingGroup)

  const westLawnPad = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 185),
    new THREE.MeshStandardMaterial({ color: '#74a862', roughness: 0.96 })
  )
  westLawnPad.rotation.x = -Math.PI / 2
  westLawnPad.position.set(-72, -0.34, 4)
  floor1Group.add(westLawnPad)

  // --- A. CREATIVE 2x KIDS WONDERLAND ---
  ;[kWallNL, kWallNR, kWallMatTransom, kWallSL1, kWallSM, kWallSR, kWallWcTransom, kWallBathTransom].forEach((m) => { if (m) m.visible = false })
  kidsHallFloor.geometry.dispose()
  kidsHallFloor.geometry = new THREE.BoxGeometry(26.2, 0.3, 30.2)
  kidsHallFloor.position.set(-28.0, -0.15, -5.0)
  const kNorthGrp = new THREE.Group()
  const raceOval = new THREE.Mesh(new THREE.RingGeometry(2.6, 4.4, 28), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85, side: THREE.DoubleSide }))
  raceOval.rotation.x = -Math.PI / 2; raceOval.position.set(-22.5, 0.03, -14.8); kNorthGrp.add(raceOval)
  const raceCars = ['#ef4444', '#3b82f6', '#facc15'].map((c, idx) => {
    const cg = new THREE.Group()
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 1.55), new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 })); b.position.y = 0.28
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.3, 0.7), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })); cab.position.set(0, 0.56, -0.1)
    cg.add(b, cab); kNorthGrp.add(cg)
    return { g: cg, ang: idx * (Math.PI * 2 / 3) }
  })
  const castleGrp = new THREE.Group(); castleGrp.position.set(-34.5, 0, -14.5)
  const castleBase = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.9, 6.2), new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.55 })); castleBase.position.y = 0.45
  const cMat = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.2, 5.0), new THREE.MeshStandardMaterial({ color: '#fde047', roughness: 0.6 })); cMat.position.y = 0.95
  castleGrp.add(castleBase, cMat)
  ;[[-2.9, -2.8], [2.9, -2.8], [-2.9, 2.8], [2.9, 2.8]].forEach(([tx, tz]) => {
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 3.2, 10), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.5 })); tw.position.set(tx, 1.6, tz)
    const rf = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.1, 10), new THREE.MeshStandardMaterial({ color: '#a855f7', roughness: 0.5 })); rf.position.set(tx, 3.65, tz)
    castleGrp.add(tw, rf)
  })
  castleBase.userData = { interact: 'kids_zone' }; clickablesByFloor[1].push(castleBase)
  kNorthGrp.add(castleGrp)
  const legoTbl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 2.0), new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.5 })); legoTbl.position.set(-28.8, 0.36, -15.5)
  const legoTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 1.8), new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.5 })); legoTop.position.set(-28.8, 0.78, -15.5)
  const clawCab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.5, 1.4), new THREE.MeshStandardMaterial({ color: '#ec4899', roughness: 0.35 })); clawCab.position.set(-17.4, 1.25, -16.8)
  const clawGlass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.1, 1.26), clearGlassMat); clawGlass.position.set(-17.4, 1.85, -16.8)
  const cottonCart = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.2), new THREE.MeshStandardMaterial({ color: '#f9a8d4', roughness: 0.45 })); cottonCart.position.set(-17.4, 0.55, -11.5)
  const cottonCloud = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), new THREE.MeshStandardMaterial({ color: '#fbcfe8', emissive: '#f472b6', emissiveIntensity: 0.2 })); cottonCloud.position.set(-17.4, 1.48, -11.5)
  ;[legoTbl, clawCab, cottonCart].forEach((m) => { m.userData = { interact: 'kids_zone' }; clickablesByFloor[1].push(m) })
  kNorthGrp.add(legoTbl, legoTop, clawCab, clawGlass, cottonCart, cottonCloud)
  kidsGroup.add(kNorthGrp)

  // --- B. NEW SURGERY CENTER (COL 2 NORTH: x = -41..-15, z = -44..-20 · 26x24m · Lv.3) ---
  const surgeryGroup = new THREE.Group()
  const surgFloor = new THREE.Mesh(
    new THREE.BoxGeometry(26.2, 0.3, 24.2),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#ecfeff', '#cffafe', '#f0fdfa', 14, 12), roughness: 0.65 })
  )
  surgFloor.position.set(-28.0, -0.15, -32.0); surgFloor.name = 'walkable-surgery'
  walkableByFloor[1].push(surgFloor)
  const surgWallN = new THREE.Mesh(new THREE.BoxGeometry(26.2, 5.2, 0.3), wallMat); surgWallN.position.set(-28.0, 2.6, -44.0)
  const surgWallSL = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.6, 0.2), clearGlassMat); surgWallSL.position.set(-36.25, 2.3, -20.0)
  const surgWallSR = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.6, 0.2), clearGlassMat); surgWallSR.position.set(-19.75, 2.3, -20.0)
  const surgSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 1.05),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('🔪 Surgery Center (3 OR)', '', '#0f766e', '#ffffff'), side: THREE.DoubleSide })
  )
  surgSign.position.set(-28.0, 4.45, -19.8); surgSign.userData = { interact: 'surgery_room' }; clickablesByFloor[1].push(surgSign)
  surgeryGroup.add(surgFloor, surgWallN, surgWallSL, surgWallSR, surgSign)

  const surgLampMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#7dd3fc', emissiveIntensity: 0.9, roughness: 0.2 })
  const surgSteelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.65, roughness: 0.25 })
  const surgPadMat = new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.55 })
  const surgEcgMat = new THREE.MeshStandardMaterial({ color: '#064e3b', emissive: '#10b981', emissiveIntensity: 0.7 })
  const SURG_OR_CENTERS = [{ x: -35.8, z: -36.5, id: 1 }, { x: -28.0, z: -36.5, id: 2 }, { x: -20.2, z: -36.5, id: 3 }]
  SURG_OR_CENTERS.forEach((or) => {
    const orGrp = new THREE.Group(); orGrp.position.set(or.x, 0, or.z)
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.78, 12), surgSteelMat); ped.position.y = 0.39
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 2.55), surgPadMat); tbl.position.y = 0.86
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), surgSteelMat); arm.position.set(0, 3.6, 0)
    const lampRing = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.16, 16), surgLampMat); lampRing.position.set(0, 2.52, 0)
    const ecgStand = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.35, 0.52), surgSteelMat); ecgStand.position.set(1.45, 0.68, -0.7)
    const ecgScr = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.08), surgEcgMat); ecgScr.position.set(1.45, 1.55, -0.68)
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.55), surgSteelMat); tray.position.set(-1.35, 0.92, 0.2)
    const trayLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 8), surgSteelMat); trayLeg.position.set(-1.35, 0.46, 0.2)
    const bayGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 8.2), clearGlassMat); bayGlass.position.set(3.8, 1.8, 0)
    ;[tbl, ecgScr].forEach((m) => { m.userData = { interact: 'surgery_room', orId: or.id }; clickablesByFloor[1].push(m) })
    orGrp.add(ped, tbl, arm, lampRing, ecgStand, ecgScr, tray, trayLeg, bayGlass)
    surgeryGroup.add(orGrp)
  })
  const surgDocs = [
    { name: '🔪 Dr. Marcus', col: '#0284c7', x: -29.2, z: -36.4, rot: Math.PI / 2 },
    { name: '🔪 Dr. Elena', col: '#0d9488', x: -26.8, z: -36.4, rot: -Math.PI / 2 },
    { name: '🩺 Dr. Lucas (OR)', col: '#0369a1', x: -34.5, z: -36.4, rot: -Math.PI / 2 },
  ].map((sd) => {
    const av = createAvatar(sd.col, sd.name, 'doctor')
    av.group.position.set(sd.x, 0, sd.z); av.group.rotation.y = sd.rot
    av.hitBox.userData = { interact: 'surgery_room' }; clickablesByFloor[1].push(av.hitBox)
    surgeryGroup.add(av.group)
    return { ...sd, av }
  })
  addBench(surgeryGroup, -22.0, -23.0, 0, 4.0)
  addBench(surgeryGroup, -34.0, -23.0, 0, 4.0)
  const surgNurseMeiOr = createAvatar('#38bdf8', '🔪 Nurse Mei-Or (OR)', 'nurse')
  surgNurseMeiOr.group.position.set(-20.8, 0, -34.5); surgNurseMeiOr.group.rotation.y = Math.PI
  surgNurseMeiOr.hitBox.userData = { interact: 'surgery_room' }; clickablesByFloor[1].push(surgNurseMeiOr.hitBox)
  surgeryGroup.add(surgNurseMeiOr.group)
  floor1Group.add(surgeryGroup)

  // --- C. NEW NURSERY & NICU (COL 2 MID-SOUTH: x = -36..-15, z = +10..+27 · 21x17m · Lv.2) ---
  const nurseryGroup = new THREE.Group()
  const nursFloor = new THREE.Mesh(
    new THREE.BoxGeometry(21.2, 0.3, 17.2),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#fffbeb', '#fef3c7', '#fdf2f8', 12, 10), roughness: 0.78 })
  )
  nursFloor.position.set(-25.5, -0.15, 18.5); nursFloor.name = 'walkable-nursery'
  walkableByFloor[1].push(nursFloor)
  const nursGlassW1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, 3.5), clearGlassMat); nursGlassW1.position.set(-36.0, 2.1, 11.75)
  const nursGlassW2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, 7.5), clearGlassMat); nursGlassW2.position.set(-36.0, 2.1, 23.25)
  const nursWallN = new THREE.Mesh(new THREE.BoxGeometry(21.2, 4.2, 0.16), clearGlassMat); nursWallN.position.set(-25.5, 2.1, 10.0)
  const nursWallS = new THREE.Mesh(new THREE.BoxGeometry(21.2, 4.2, 0.16), clearGlassMat); nursWallS.position.set(-25.5, 2.1, 27.0)
  const nursSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 0.95),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('👶 Newborn Nursery & NICU', '', '#ec4899', '#ffffff'), side: THREE.DoubleSide })
  )
  nursSign.position.set(-35.8, 4.25, 16.0); nursSign.rotation.y = -Math.PI / 2; nursSign.userData = { interact: 'nursery_room' }; clickablesByFloor[1].push(nursSign)
  nurseryGroup.add(nursFloor, nursGlassW1, nursGlassW2, nursWallN, nursWallS, nursSign)

  const cribWoodMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.55 })
  const cribPinkMat = new THREE.MeshStandardMaterial({ color: '#f9a8d4', roughness: 0.7 })
  const cribBlueMat = new THREE.MeshStandardMaterial({ color: '#93c5fd', roughness: 0.7 })
  const babySkinMat = new THREE.MeshStandardMaterial({ color: '#fde2cf', roughness: 0.6 })
  const nicuDomeMat = new THREE.MeshPhysicalMaterial({ color: '#bae6fd', transparent: true, opacity: 0.35, roughness: 0.1 })
  const nicuGlowMat = new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 0.65 })
  const cribGeo = new THREE.BoxGeometry(1.15, 0.65, 1.55)
  const swadGeo = new THREE.CapsuleGeometry(0.14, 0.28, 5, 8)
  const bHeadGeo = new THREE.SphereGeometry(0.13, 10, 10)
  // V25.4 DYNAMIC NURSERY SLOTS: 12 Cribs + 4 NICU Incubators (~9 occupied, ~7 empty -> Nurse Hannah fills empty slots & babies graduate!)
  const nurserySlots = []
  const initEmptyCribs = new Set([2, 5, 7, 9, 11])
  for (let i = 0; i < 12; i++) {
    const row = Math.floor(i / 6), col = i % 6
    const cx = -33.2 + col * 2.95, cz = row === 0 ? 12.8 : 23.8
    const cg = new THREE.Group(); cg.position.set(cx, 0, cz)
    const box = new THREE.Mesh(cribGeo, cribWoodMat); box.position.y = 0.52
    const occupied = !initEmptyCribs.has(i)
    const swMat = new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#f9a8d4' : '#93c5fd', roughness: 0.7 })
    const babyGrp = new THREE.Group()
    const sw = new THREE.Mesh(swadGeo, swMat); sw.rotation.x = Math.PI / 2; sw.position.set(0, 0.9, 0.06)
    const bh = new THREE.Mesh(bHeadGeo, babySkinMat); bh.position.set(0, 0.94, -0.22)
    babyGrp.add(sw, bh); babyGrp.visible = occupied
    box.userData = { interact: 'nursery_room' }; clickablesByFloor[1].push(box)
    cg.add(box, babyGrp)
    nurseryGroup.add(cg)
    nurserySlots.push({
      id: `crib-${i + 1}`, type: 'crib', x: cx, z: cz,
      standX: cx, standZ: row === 0 ? 14.35 : 22.15,
      occupied, babyGrp, swMat,
      dischargeAt: performance.now() + 55000 + i * 9500,
    })
  }
  const initEmptyNicu = new Set([1, 3])
  for (let i = 0; i < 4; i++) {
    const ix = -31.5 + i * 3.8, iz = 18.5
    const ig = new THREE.Group(); ig.position.set(ix, 0, iz)
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 1.1), surgSteelMat); base.position.y = 0.43
    const dome = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 0.98), nicuDomeMat); dome.position.y = 1.18
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.35), nicuGlowMat); lamp.position.y = 1.55
    const occupied = !initEmptyNicu.has(i)
    const swMat = new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#93c5fd' : '#f9a8d4', roughness: 0.7 })
    const babyGrp = new THREE.Group()
    const sw = new THREE.Mesh(swadGeo, swMat); sw.rotation.z = Math.PI / 2; sw.position.set(0, 0.96, 0)
    const bh = new THREE.Mesh(bHeadGeo, babySkinMat); bh.position.set(0.22, 0.99, 0)
    babyGrp.add(sw, bh); babyGrp.visible = occupied
    base.userData = { interact: 'nursery_room' }; clickablesByFloor[1].push(base)
    ig.add(base, dome, lamp, babyGrp)
    nurseryGroup.add(ig)
    nurserySlots.push({
      id: `nicu-${i + 1}`, type: 'incubator', x: ix, z: iz,
      standX: ix, standZ: 19.95,
      occupied, babyGrp, swMat,
      dischargeAt: performance.now() + 72000 + i * 14000,
    })
  }
  // 2 Nursery Nurses + 1 Pediatrician (Dr. Noah) dynamically caring for ALL occupied cribs & NICU incubators!
  const nursStaff = [
    { name: '👶 Nurse Clara (NICU)', role: 'nurse', col: '#ec4899', startX: -32.5, startZ: 15.6, slotCursor: 0, pauseUntil: 0 },
    { name: '👶 Nurse Ruby (Baby)', role: 'nurse', col: '#f472b6', startX: -19.5, startZ: 21.2, slotCursor: 4, pauseUntil: 0 },
    { name: '🩺 Dr. Noah (NICU)', role: 'doctor', col: '#0284c7', startX: -25.5, startZ: 16.0, slotCursor: 8, pauseUntil: 0 },
  ].map((ns) => {
    const av = createAvatar(ns.col, ns.name, ns.role)
    av.group.position.set(ns.startX, 0, ns.startZ)
    av.hitBox.userData = { interact: 'nursery_room' }; clickablesByFloor[1].push(av.hitBox)
    nurseryGroup.add(av.group)
    return { ...ns, av }
  })
  floor1Group.add(nurseryGroup)

  // --- D. CORRIDORS, COURTYARD & GRAND CONNECTOR HALL (EXACT 0-OVERLAP FLUSH FIT!) ---
  const corrMasterGroup = new THREE.Group()
  const corrTileMat = new THREE.MeshStandardMaterial({ map: makeTileTexture('#f8fafc', '#e2e8f0', '#f1f5f9', 14, 14), roughness: 0.8 })
  const corrRunnerMat = new THREE.MeshStandardMaterial({ color: '#bae6fd', roughness: 0.9 })
  const addWalkPad = (w, d, cx, cz, name) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), corrTileMat)
    m.position.set(cx, -0.15, cz); m.name = name
    corrMasterGroup.add(m); walkableByFloor[1].push(m)
    return m
  }
  // 1) Lv.1 West Service Corridor: x = -41..-36, z = 10..35 (5m x 25m)
  addWalkPad(5.0, 25.0, -38.5, 22.5, 'walkable-svc-corridor')
  // 2) Cross-Corridor: x = -65..-41, z = 12..18 (24m x 6m — flush between Col 2 & Spine!)
  addWalkPad(24.0, 6.0, -53.0, 15.0, 'walkable-cross-corridor')
  const crossRunner = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.04, 2.2), corrRunnerMat); crossRunner.position.set(-53.0, 0.02, 15.0); corrMasterGroup.add(crossRunner)
  // 3) West Vertical Spine Corridor: x = -71..-65, z = -44..+44 (6m x 88m)
  addWalkPad(6.0, 88.0, -68.0, 0.0, 'walkable-west-spine')
  const spineRunner = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 84.0), corrRunnerMat); spineRunner.position.set(-68.0, 0.02, 0.0); corrMasterGroup.add(spineRunner)
  // 4) GRAND CONNECTOR HALL Canteen <-> Karaoke: x = -41..-15, z = 35..44 (26m x 9m — flush!)
  addWalkPad(26.0, 9.0, -28.0, 39.5, 'walkable-grand-connector')
  const connRunner = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.04, 3.6), new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.92 })); connRunner.position.set(-28.0, 0.02, 39.5); corrMasterGroup.add(connRunner)
  const connGlassS = new THREE.Mesh(new THREE.BoxGeometry(26.0, 5.2, 0.2), clearGlassMat); connGlassS.position.set(-28.0, 2.6, 44.0)
  const connBeamS = new THREE.Mesh(new THREE.BoxGeometry(26.2, 0.4, 0.35), trimMat); connBeamS.position.set(-28.0, 5.2, 44.0)
  corrMasterGroup.add(connGlassS, connBeamS)
  addBench(corrMasterGroup, -22.5, 42.3, Math.PI, 4.2)
  addBench(corrMasterGroup, -33.5, 42.3, Math.PI, 4.2)
  addPlant(corrMasterGroup, -17.0, 42.5); addPlant(corrMasterGroup, -39.0, 42.5); addPlant(corrMasterGroup, -28.0, 42.5)
  // 5) Sunlit Courtyard Strip between Spa & Maternity: x = -99..-71, z = -2..+2 (28m x 4m)
  const courtPad = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.28, 4.0), new THREE.MeshStandardMaterial({ color: '#86efac', roughness: 0.9 }))
  courtPad.position.set(-85.0, -0.14, 0.0); courtPad.name = 'walkable-courtyard'
  corrMasterGroup.add(courtPad); walkableByFloor[1].push(courtPad)
  addPlant(corrMasterGroup, -75.0, 0.0); addPlant(corrMasterGroup, -85.0, 0.0); addPlant(corrMasterGroup, -95.0, 0.0)
  // Clean West glass wall on Surgery Center (x = -41, z = -44..-20)
  const surgWallW = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 24.0), clearGlassMat); surgWallW.position.set(-41.0, 2.3, -32.0)
  surgeryGroup.add(surgWallW)
  floor1Group.add(corrMasterGroup)

  // --- E. RE-FIT WC CLEANLY INTO x = -36..-15, z = +27..+35 (21m x 8m — ZERO OVERLAP!) ---
  wcWallW.visible = false; wcWallS.visible = false; wcWallE.visible = false
  wcTileFloor.geometry.dispose()
  wcTileFloor.geometry = new THREE.BoxGeometry(21.0, 0.3, 8.0)
  wcTileFloor.position.set(-20.1, -0.15, 18.4)
  // Clean WC north/south walls & West entrance sign in local coords (shifted to world x=-36..-15, z=27..35)
  const wcWallNNew = new THREE.Mesh(new THREE.BoxGeometry(21.0, 4.2, 0.18), new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.65 })); wcWallNNew.position.set(-20.1, 2.1, 14.4)
  const wcWallSNew = new THREE.Mesh(new THREE.BoxGeometry(21.0, 4.2, 0.18), new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.65 })); wcWallSNew.position.set(-20.1, 2.1, 22.4)
  wcSign.position.set(-30.3, 3.6, 18.4); wcSign.rotation.y = -Math.PI / 2
  wcGroup.add(wcWallNNew, wcWallSNew)

  // --- F. CREATIVE 2x UPGRADES WITH EXACT FLUSH PERIMETER WALLS (CINEMA, KARAOKE, SPA, MATERNITY) ---
  // 1) TWIN CINEMA (Local x=-53.5..-29.5, z=-42..+14 -> Shifts by (-11.5, -2.0) to World x=-65..-41, z=-44..+12!)
  ;[cinWallN, cinWallS, cinWallW, cinDivN, cinDivS, cinTransom, cinVipRope, cinBackVipRope, cinEntranceSign].forEach((m) => { if (m) m.visible = false })
  cinFloor.geometry.dispose(); cinFloor.geometry = new THREE.BoxGeometry(24.0, 0.3, 26.0)
  cinFloor.position.set(-41.5, -0.15, 1.0)
  const cin2Grp = new THREE.Group()
  const cin2Floor = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.3, 30.0), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.88 }))
  cin2Floor.position.set(-41.5, -0.15, -27.0); cin2Floor.name = 'walkable-cinema-imax'
  walkableByFloor[1].push(cin2Floor)
  const imaxScreen = new THREE.Mesh(
    new THREE.BoxGeometry(18.0, 6.2, 0.35),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('🎬 IMAX 3D · HUMAN BODY JOURNEY', 'VIP Lounge · Double Sofas', '#0284c7', '#e0f2fe', '#fde047') })
  )
  imaxScreen.position.set(-41.5, 3.6, -41.2); imaxScreen.userData = { interact: 'cinema_seat', seatX: -53.0, seatZ: -28.0 }; clickablesByFloor[1].push(imaxScreen)
  // Crisp outer walls for Twin Cinema (24m x 56m) with wide East door (Kids) & West door (Spine)
  const cPerN = new THREE.Mesh(new THREE.BoxGeometry(24.0, 5.4, 0.32), cinWallMat); cPerN.position.set(-41.5, 2.7, -42.0)
  const cPerSL = new THREE.Mesh(new THREE.BoxGeometry(8.5, 5.4, 0.32), cinWallMat); cPerSL.position.set(-49.25, 2.7, 14.0)
  const cPerSR = new THREE.Mesh(new THREE.BoxGeometry(8.5, 5.4, 0.32), cinWallMat); cPerSR.position.set(-33.75, 2.7, 14.0)
  const cPerWN = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 22.0), cinWallMat); cPerWN.position.set(-53.5, 2.7, -31.0)
  const cPerWS = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 26.0), cinWallMat); cPerWS.position.set(-53.5, 2.7, 1.0)
  const cPerEN = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 40.5), cinWallMat); cPerEN.position.set(-29.5, 2.7, -21.75)
  const cPerES = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 8.5), cinWallMat); cPerES.position.set(-29.5, 2.7, 9.75)
  const cSignNew = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.95), new THREE.MeshBasicMaterial({ map: makeSignTexture('🎬 Twin Cinema & IMAX', '', '#7c2d12', '#ffd166'), side: THREE.DoubleSide }))
  cSignNew.position.set(-29.2, 4.35, 2.0); cSignNew.rotation.y = Math.PI / 2
  const cSignSouth = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.85), new THREE.MeshBasicMaterial({ map: makeSignTexture('🎬 Cinema Entrance', '', '#7c2d12', '#ffd166'), side: THREE.DoubleSide }))
  cSignSouth.position.set(-41.5, 4.35, 14.25)
  cin2Grp.add(cin2Floor, imaxScreen, cPerN, cPerSL, cPerSR, cPerWN, cPerWS, cPerEN, cPerES, cSignNew, cSignSouth)
  for (let r = 0; r < 3; r++) {
    for (let c = -1; c <= 1; c++) {
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 1.4), new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.65 }))
      sofa.position.set(-41.5 + c * 5.6, 0.43, -31.5 + r * 4.4)
      sofa.userData = { interact: 'cinema_seat', seatX: -53.0 + c * 5.6, seatZ: -33.5 + r * 4.4 }
      clickablesByFloor[1].push(sofa)
      cin2Grp.add(sofa)
    }
  }
  cinemaGroup.add(cin2Grp)

  // 2) GRAND KARAOKE (Resize to exact 24m x 26m at local (-61.5, 4.0) -> Shifts to World x=-65..-41, z=+18..+44!)
  karFloor.geometry.dispose(); karFloor.geometry = new THREE.BoxGeometry(24.0, 0.3, 26.0)
  karFloor.position.set(-61.5, -0.15, 4.0)
  karWallN.visible = false; karWallS.visible = false; karWallW.visible = false
  const kPerNL = new THREE.Mesh(new THREE.BoxGeometry(8.5, 5.4, 0.32), karWallMat); kPerNL.position.set(-69.25, 2.7, -9.0)
  const kPerNR = new THREE.Mesh(new THREE.BoxGeometry(8.5, 5.4, 0.32), karWallMat); kPerNR.position.set(-53.75, 2.7, -9.0)
  const kPerS = new THREE.Mesh(new THREE.BoxGeometry(24.0, 5.4, 0.32), karWallMat); kPerS.position.set(-61.5, 2.7, 17.0)
  const kPerWN = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 9.5), karWallMat); kPerWN.position.set(-73.5, 2.7, -4.25)
  const kPerWS = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 9.5), karWallMat); kPerWS.position.set(-73.5, 2.7, 12.25)
  const kPerEN = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 17.5), karWallMat); kPerEN.position.set(-49.5, 2.7, -0.25)
  const kPerES = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.4, 1.5), karWallMat); kPerES.position.set(-49.5, 2.7, 16.25)
  karSign.position.set(-61.5, 4.5, -8.7)
  karStage.position.set(-61.5, 0.225, 13.0); karStage.rotation.y = Math.PI / 2
  karScreen.position.set(-61.5, 3.1, 16.65); karScreen.rotation.y = Math.PI
  karaokeGroup.add(kPerNL, kPerNR, kPerS, kPerWN, kPerWS, kPerEN, kPerES)

  // 3) GRAND SPA & MEDICAL AESTHETICS (Local x=-51..-23, z=2..44 -> exact 28m x 42m -> Shifts to World x=-99..-71, z=-44..-2!)
  ;[bWallS, bWallE, bWallW1, bSign, karBypassSign].forEach((m) => { if (m) m.visible = false })
  bathFloor.geometry.dispose(); bathFloor.geometry = new THREE.BoxGeometry(28.0, 0.3, 30.0)
  bathFloor.position.set(-37.0, -0.15, 29.0)
  const spa2Grp = new THREE.Group()
  const spa2Floor = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.3, 12.0), new THREE.MeshStandardMaterial({ map: makeTileTexture('#f0fdfa', '#ccfbf1', '#e0f2fe', 14, 6), roughness: 0.72 }))
  spa2Floor.position.set(-37.0, -0.15, 8.0); spa2Floor.name = 'walkable-spa-aesthetics'
  walkableByFloor[1].push(spa2Floor)
  // Crisp outer walls for Grand Spa (28m x 42m) with wide East glass entrance facing West Spine!
  const spPerN = new THREE.Mesh(new THREE.BoxGeometry(28.0, 4.4, 0.3), spaWallMat); spPerN.position.set(-37.0, 2.2, 2.0)
  const spPerS = new THREE.Mesh(new THREE.BoxGeometry(28.0, 4.4, 0.3), spaWallMat); spPerS.position.set(-37.0, 2.2, 44.0)
  const spPerW = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.4, 42.0), spaWallMat); spPerW.position.set(-51.0, 2.2, 23.0)
  const spPerEN = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 17.0), clearGlassMat); spPerEN.position.set(-23.0, 2.2, 10.5)
  const spPerES = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 17.0), clearGlassMat); spPerES.position.set(-23.0, 2.2, 35.5)
  const spSignNew = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 0.95), new THREE.MeshBasicMaterial({ map: makeSignTexture('🛁 Grand Spa & Aesthetics', '', '#0d9488', '#ffffff'), side: THREE.DoubleSide }))
  spSignNew.position.set(-22.75, 4.2, 23.0); spSignNew.rotation.y = Math.PI / 2
  const saunaWood = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.78 })
  const saunaRoom = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 6.2), saunaWood); saunaRoom.position.set(-46.5, 1.6, 8.0)
  const saunaDoor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 1.8), clearGlassMat); saunaDoor.position.set(-43.05, 1.2, 8.0)
  saunaRoom.userData = { interact: 'bathhouse' }; clickablesByFloor[1].push(saunaRoom)
  spa2Grp.add(spa2Floor, spPerN, spPerS, spPerW, spPerEN, spPerES, spSignNew, saunaRoom, saunaDoor)
  const ledArchMat = new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#ec4899', emissiveIntensity: 0.75 })
  for (let i = 0; i < 4; i++) {
    const ax = -39.5 + i * 4.2, az = 8.0
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 2.6), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 })); bed.position.set(ax, 0.33, az)
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.11, 8, 18, Math.PI), ledArchMat); arch.position.set(ax, 0.72, az - 0.3)
    const usCart = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.15, 0.55), surgSteelMat); usCart.position.set(ax + 1.1, 0.58, az - 0.5)
    bed.userData = { interact: 'spa_massage_bed', bedX: ax - 48.0, bedZ: az - 46.0 }; clickablesByFloor[1].push(bed)
    spa2Grp.add(bed, arch, usCart)
  }
  const spaNursesV253 = [
    { name: '🛁 Nurse Talia (Spa)', col: '#14b8a6', wp: [[-42.0, 26.0], [-30.0, 26.0], [-36.0, 35.0]], idx: 0, pauseUntil: 0 },
    { name: '✨ Nurse Jun (LED Spa)', col: '#ec4899', wp: [[-40.0, 9.5], [-28.0, 9.5], [-34.0, 12.0]], idx: 0, pauseUntil: 0 },
  ].map((sn) => {
    const av = createAvatar(sn.col, sn.name, 'nurse')
    av.group.position.set(sn.wp[0][0], 0, sn.wp[0][1])
    av.hitBox.userData = { interact: 'bathhouse' }; clickablesByFloor[1].push(av.hitBox)
    spa2Grp.add(av.group)
    return { ...sn, av }
  })
  bathGroup.add(spa2Grp)

  // 4) GRAND MATERNITY & PRENATAL (Local x=-38.5..-10.5, z=-44..-2 -> exact 28m x 42m -> Shifts to World x=-99..-71, z=+2..+44!)
  ;[matWallW, matWallN, matWallE, matFrameW, matFrameN, matSign].forEach((m) => { if (m) m.visible = false })
  matFloor.geometry.dispose(); matFloor.geometry = new THREE.BoxGeometry(28.0, 0.3, 32.0)
  matFloor.position.set(-24.5, -0.15, -28.0)
  const mat2Grp = new THREE.Group()
  const mat2Floor = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.3, 10.0), new THREE.MeshStandardMaterial({ map: makeTileTexture('#fdf2f8', '#fce7f3', '#fff1f2', 14, 5), roughness: 0.8 }))
  mat2Floor.position.set(-24.5, -0.15, -7.0); mat2Floor.name = 'walkable-maternity-prenatal'
  walkableByFloor[1].push(mat2Floor)
  const mPerN = new THREE.Mesh(new THREE.BoxGeometry(28.0, 4.2, 0.14), clearGlassMat); mPerN.position.set(-24.5, 2.1, -44.0)
  const mPerS = new THREE.Mesh(new THREE.BoxGeometry(28.0, 4.2, 0.14), clearGlassMat); mPerS.position.set(-24.5, 2.1, -2.0)
  const mPerW = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, 42.0), clearGlassMat); mPerW.position.set(-38.5, 2.1, -23.0)
  const mPerEN = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, 16.0), clearGlassMat); mPerEN.position.set(-10.5, 2.1, -36.0)
  const mPerES = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, 18.0), clearGlassMat); mPerES.position.set(-10.5, 2.1, -11.0)
  const mSignNew = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 0.95), new THREE.MeshBasicMaterial({ map: makeSignTexture('🤰 Grand Maternity Center', '', '#db2777', '#ffffff'), side: THREE.DoubleSide }))
  mSignNew.position.set(-10.25, 4.15, -24.0); mSignNew.rotation.y = Math.PI / 2
  ;['#f472b6', '#38bdf8', '#a855f7', '#fbbf24'].forEach((c, idx) => {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 14), new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 }))
    ball.position.set(-33.0 + idx * 2.4, 0.55, -7.2); mat2Grp.add(ball)
  })
  const us4dDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.2), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })); us4dDesk.position.set(-17.5, 0.45, -7.5)
  const us4dScr = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.12), new THREE.MeshBasicMaterial({ map: makeSignTexture('👶 4D Ultrasound', 'Heartbeat 145 bpm', '#0f172a', '#fde047', '#38bdf8') })); us4dScr.position.set(-17.5, 1.45, -7.5)
  us4dDesk.userData = { interact: 'maternity_room' }; clickablesByFloor[1].push(us4dDesk, us4dScr)
  addBench(mat2Grp, -26.5, -3.5, Math.PI, 4.4)
  mat2Grp.add(mat2Floor, mPerN, mPerS, mPerW, mPerEN, mPerES, mSignNew, us4dDesk, us4dScr)
  maternityGroup.add(mat2Grp)

  // --- G. DYNAMIC 3D KARAOKE SCREEN (SONG TITLES + LIVE LYRICS) ---
  const KARAOKE_SONGS_V252 = [
    { title: '🎵 SunnyCare Heartbeat (Pop)', lines: ['♪ Feel the rhythm of a healthy heart ♪', '♪ Lub-dub beating strong right from the start! ♪', '♪ Sing it loud, breathe in deep tonight! ♪'] },
    { title: '🎤 Vitamin C Sunshine (Vi-Pop)', lines: ['♪ Nắng sớm lên cùng SunnyCare vui tươi ♪', '♪ Cười thật to cho tim khỏe mỗi ngày! ♪', '♪ Uống nước cam, tập Gym hết mình luôn! ♪'] },
    { title: '🎸 Doctor Disco Fever', lines: ['♪ Put your stethoscope up in the air ♪', '♪ Dancing in the hospital without a care! ♪', '♪ High-five every nurse on the floor! ♪'] },
    { title: '🎹 Lullaby for the Nursery', lines: ['♪ Tiny little stars shining oh so bright ♪', '♪ Welcome little babies into the light ♪', '♪ Sweetest dreams at SunnyCare tonight ♪'] },
    { title: '🎷 Canteen Pho Groove', lines: ['♪ Hot soup steaming on a tray of gold ♪', '♪ Warmest hospital story ever told! ♪', '♪ Order up with Chef Sunny right now! ♪'] },
  ]
  const karCanvas = document.createElement('canvas'); karCanvas.width = 768; karCanvas.height = 384
  const karCtx = karCanvas.getContext('2d')
  const karDynTex = new THREE.CanvasTexture(karCanvas); karDynTex.colorSpace = THREE.SRGBColorSpace
  let lastKarDrawAt = 0, karSongIdx = 0, karLineIdx = 0
  function refreshKaraokeLyricsScreen(tSec) {
    karCtx.fillStyle = '#140b29'; karCtx.fillRect(0, 0, 768, 384)
    const grad = karCtx.createLinearGradient(0, 0, 768, 384)
    grad.addColorStop(0, '#4c1d95'); grad.addColorStop(0.5, '#86198f'); grad.addColorStop(1, '#1e1b4b')
    karCtx.fillStyle = grad; karCtx.fillRect(12, 12, 744, 360)
    karCtx.strokeStyle = '#fde047'; karCtx.lineWidth = 6; karCtx.strokeRect(12, 12, 744, 360)
    const song = KARAOKE_SONGS_V252[karSongIdx % KARAOKE_SONGS_V252.length]
    karCtx.fillStyle = '#fde047'; karCtx.font = 'bold 30px -apple-system, sans-serif'; karCtx.textAlign = 'center'
    karCtx.fillText('🎤 NOW SINGING: ' + song.title, 384, 72)
    karCtx.fillStyle = 'rgba(0,0,0,0.35)'; karCtx.fillRect(42, 118, 684, 150)
    const curL = song.lines[karLineIdx % song.lines.length]
    const nxtL = song.lines[(karLineIdx + 1) % song.lines.length]
    karCtx.fillStyle = '#5eead4'; karCtx.font = '800 32px -apple-system, sans-serif'
    karCtx.fillText(curL, 384, 182, 650)
    karCtx.fillStyle = 'rgba(255,255,255,0.68)'; karCtx.font = '600 24px -apple-system, sans-serif'
    karCtx.fillText(nxtL, 384, 236, 650)
    for (let i = 0; i < 18; i++) {
      const h = 14 + Math.abs(Math.sin(tSec * 4 + i * 0.7)) * 42
      karCtx.fillStyle = i % 2 === 0 ? '#f472b6' : '#38bdf8'
      karCtx.fillRect(96 + i * 32, 344 - h, 20, h)
    }
    karDynTex.needsUpdate = true
  }
  if (typeof karScreen !== 'undefined' && karScreen?.material) {
    karScreen.material.map = karDynTex
    karScreen.material.needsUpdate = true
    refreshKaraokeLyricsScreen(0)
  }

  // --- H. DIMMED LEVEL-LOCKED VEILS ---
  const levelLockVeils = []
  function addLockedZoneVeil(id, reqLevel, cx, cz, w, d, doorX, doorZ, doorRotY = 0) {
    // V26 Step 1: All zones open to everyone — no blocking lock veils!
    return
    const grp = new THREE.Group()
    const veil = new THREE.Mesh(
      new THREE.BoxGeometry(w, 4.6, d),
      new THREE.MeshBasicMaterial({ color: '#0f172a', transparent: true, opacity: 0.34, depthWrite: false })
    )
    veil.position.set(cx, 2.35, cz)
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.14, 0.28),
      new THREE.MeshBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.85 })
    )
    strip.position.set(doorX, 0.12, doorZ); strip.rotation.y = doorRotY
    const tag = makeTextSprite(`🔒 Lv.${reqLevel}`, 'rgba(15,23,42,0.9)', '#fde047', 0.62)
    tag.sprite.position.set(doorX, 2.8, doorZ)
    grp.add(veil, strip, tag.sprite)
    grp.visible = false
    floor1Group.add(grp)
    levelLockVeils.push({ id, reqLevel, grp })
  }
  addLockedZoneVeil('er_ward', 2, 0, 18.5, 29.6, 16.6, 0, 10.0, 0)
  addLockedZoneVeil('nursery', 2, -25.5, 18.5, 20.6, 16.6, -36.0, 16.5, Math.PI / 2)
  addLockedZoneVeil('maternity', 2, -85.0, 23.0, 27.6, 41.6, -71.0, 22.0, Math.PI / 2)
  addLockedZoneVeil('canteen', 3, 0, 35.5, 29.6, 16.6, 0, 27.0, 0)
  addLockedZoneVeil('surgery', 3, -28.0, -32.0, 25.6, 23.6, -28.0, -20.0, 0)
  addLockedZoneVeil('karaoke', 3, -53.0, 31.0, 23.6, 25.6, -41.0, 39.0, Math.PI / 2)
  addLockedZoneVeil('spa', 3, -85.0, -23.0, 27.6, 41.6, -71.0, -23.0, Math.PI / 2)
  addLockedZoneVeil('cinema', 4, -53.0, -16.0, 23.6, 55.6, -41.0, 0.0, Math.PI / 2)

  function setPlayerLevelVisual(level = 4, isDirector = false, hasCinemaPass = false) {
    levelLockVeils.forEach((v) => {
      if (isDirector) { v.grp.visible = false; return }
      if (v.id === 'cinema' && hasCinemaPass) { v.grp.visible = false; return }
      v.grp.visible = Number(level || 1) < v.reqLevel
    })
  }

  // --- I. LIVING HOSPITAL STORY ENGINE: LIFECYCLE PATIENTS + ESCORT NURSE + DOCUMENT COURIERS ---
  function attachClipboardProp(av) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.05), new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.6 }))
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.06), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }))
    const grp = new THREE.Group(); grp.add(board, paper)
    grp.position.set(0.34, 1.05, 0.38); grp.rotation.x = -0.35
    av.rig.add(grp)
  }

  function stepNpcAlongPath(agent, av, targetX, targetZ, speed, dt, tSec, floorNum = 1) {
    const cx = av.group.position.x, cz = av.group.position.z
    if (Math.hypot(targetX - cx, targetZ - cz) < 0.45) {
      agent._path = null
      return true
    }
    const key = `${Math.round(targetX)},${Math.round(targetZ)}`
    if (!agent._path || agent._pathKey !== key || agent._path.length === 0) {
      agent._pathKey = key
      agent._path = computeHospitalPath(cx, cz, targetX, targetZ, floorNum)
    }
    const wp = agent._path[0]
    const dx = wp.x - cx, dz = wp.z - cz
    const dist = Math.hypot(dx, dz)
    if (dist < 0.42) {
      agent._path.shift()
      return agent._path.length === 0
    }
    const step = Math.min(dist, speed * dt)
    av.group.position.x += (dx / dist) * step
    av.group.position.z += (dz / dist) * step
    av.group.rotation.y = Math.atan2(dx, dz)
    animateAvatarLocomotion(av, true, 0, tSec)
    return false
  }

  const ARC_SURGERY_RECOVERY = [
    { x: 4.5, z: 3.5, hold: 4.5, mode: 'idle', vi: '🪑 Đang chờ ở Sảnh Chính...', en: '🪑 Waiting in Main Lobby...' },
    { x: 0.0, z: -15.5, hold: 4.0, mode: 'idle', vi: '🩺 Vào Phòng Khám kiểm tra trước mổ...', en: '🩺 Pre-op checkup in Clinic...' },
    { x: -28.0, z: -36.5, hold: 7.5, mode: 'surgery', vi: '🔪 Đang được bác sĩ phẫu thuật ở OR-2...', en: '🔪 Undergoing surgery in OR-2...' },
    { x: -11.0, z: 14.4, hold: 8.5, mode: 'bed_rest', vi: '🩹 Y tá Zoe dán băng & dẫn ra Giường ER nghỉ ngơi!', en: '🩹 Bandage on! Escorted to ER Recovery Bed!' },
    { x: -3.0, z: 36.5, hold: 5.0, mode: 'eat', vi: '🍜 Khỏe rồi! Ra Căn Tin ăn súp hồi phục!', en: '🍜 Feeling better! Soup at Canteen!' },
    { x: -26.0, z: -4.0, hold: 4.5, mode: 'idle', vi: '🎡 Ghé Khu Trẻ Em xem các bé chơi!', en: '🎡 Visiting Kids Wonderland!' },
    { x: -53.0, z: 26.0, hold: 6.0, mode: 'dance', vi: '🎤 Mổ thành công! Quẩy Karaoke ăn mừng!!', en: '🎤 Surgery success! Karaoke celebration!!' },
    { x: -13.2, z: 8.2, hold: 3.5, mode: 'elevator', vi: '🛗 Lên thang máy đi thăm tầng 2F/3F/4F!', en: '🛗 Taking Elevator up to 2F/3F/4F!' },
  ]
  const ARC_WELLNESS_ENTERTAIN = [
    { x: 5.0, z: -34.0, hold: 5.5, mode: 'run', vi: '🏋️ Tập thể dục tại Gym cho khỏe!', en: '🏋️ Working out at the Gym!' },
    { x: -25.5, z: 31.0, hold: 3.5, mode: 'idle', vi: '🧼 Ghé WC rửa tay sạch sẽ!', en: '🧼 Washing hands at WC!' },
    { x: 0.0, z: -12.0, hold: 4.0, mode: 'idle', vi: '🩺 Kiểm tra sức khỏe định kỳ!', en: '🩺 Routine health checkup!' },
    { x: -84.0, z: -22.0, hold: 6.0, mode: 'idle', vi: '🛁 Thư giãn Massage ở Đại Tổ Hợp Spa!', en: '🛁 Relaxing at Grand Spa!' },
    { x: -53.0, z: 26.0, hold: 6.0, mode: 'dance', vi: '🎤 Rủ bạn nhảy nhót ở Karaoke!', en: '🎤 Singing & dancing at Karaoke!' },
    { x: 3.0, z: 35.0, hold: 5.0, mode: 'eat', vi: '🍽️ Sang Căn Tin thưởng thức món ngon!', en: '🍽️ Enjoying Chef Sunny specials!' },
    { x: -13.2, z: 8.2, hold: 3.5, mode: 'elevator', vi: '🛗 Lên tầng trên thăm Nhà Nguyện & Thú Cưng!', en: '🛗 Heading upstairs via Elevator!' },
  ]
  const storyPatients = [
    { name: 'Liam (Patient)', color: '#ef4444', arc: ARC_SURGERY_RECOVERY, stage: 2, timer: 0, celebrateUntil: 0, _path: null },
    { name: 'Hana (Patient)', color: '#f59e0b', arc: ARC_SURGERY_RECOVERY, stage: 5, timer: 0, celebrateUntil: 0, _path: null },
    { name: 'Mia (Patient)', color: '#3b82f6', arc: ARC_WELLNESS_ENTERTAIN, stage: 0, timer: 0, celebrateUntil: 0, _path: null },
    { name: 'Leo (Patient)', color: '#10b981', arc: ARC_WELLNESS_ENTERTAIN, stage: 3, timer: 0, celebrateUntil: 0, _path: null },
  ].map((sp) => {
    const av = createAvatar(sp.color, sp.name, 'patient')
    const st0 = sp.arc[sp.stage % sp.arc.length]
    av.group.position.set(st0.x, 0, st0.z)
    ;[av.hitBox, av.body, av.head, av.nameTag.sprite].forEach((m) => {
      m.userData = { interact: 'npc_person', npcName: sp.name }
      clickablesByFloor[1].push(m)
    })
    floor1Group.add(av.group)
    return { ...sp, av }
  })
  const escortNurse = createAvatar('#ec4899', '🔪 Nurse Zoe (OR Escort)', 'nurse')
  escortNurse.group.position.set(-28.0, 0, -24.0)
  floor1Group.add(escortNurse.group)
  const escortAgent = { _path: null, _pathKey: '' }

  const docCourierNurses = [
    { name: '📋 Nurse Maya (Docs)', col: '#0ea5e9', floor: 1, wps: [[-10.5, -0.8], [-12.0, 8.0], [0.0, -14.0], [-28.0, -33.5], [0.0, -18.0]], idx: 0, pauseUntil: 0, shoutVi: '📋 Giao hồ sơ bệnh án & kết quả X-quang cho Bác sĩ!', shoutEn: '📋 Delivering charts & X-ray films to Doctor!' },
    { name: '📋 Nurse Ivy (Spa/OB)', col: '#14b8a6', floor: 1, wps: [[-10.5, -0.8], [-28.0, -24.0], [-82.0, -22.0], [-82.0, 22.0]], idx: 0, pauseUntil: 0, shoutVi: '📋 Mang phiếu liệu trình sang Bác sĩ Spa & Hộ Sinh!', shoutEn: '📋 Bringing treatment charts to Spa & OB Doctors!' },
    { name: '📋 Nurse Cora (OB/NICU)', col: '#ec4899', floor: 1, wps: [[-12.0, 8.0], [-82.0, 22.0], [-25.5, 18.5], [-6.0, 18.5]], idx: 0, pauseUntil: 0, shoutVi: '📋 Giao biểu đồ tim thai sang Phòng Hộ Sinh & Sơ Sinh!', shoutEn: '📋 Delivering fetal chart to Maternity & Nursery!' },
    { name: '📋 Nurse Ken (2F Lab)', col: '#6366f1', floor: 2, wps: [[0.0, 6.0], [-8.0, -10.0], [8.0, -10.0], [-8.0, -24.0], [8.0, -24.0], [0.0, -34.0]], idx: 0, pauseUntil: 0, shoutVi: '📋 Đưa kết quả xét nghiệm giữa các phòng Tầng 2!', shoutEn: '📋 Delivering 2F lab reports between rooms!' },
  ].map((dn) => {
    const av = createAvatar(dn.col, dn.name, 'nurse')
    attachClipboardProp(av)
    av.group.position.set(dn.wps[0][0], 0, dn.wps[0][1])
    ;(dn.floor === 2 ? floor2Group : floor1Group).add(av.group)
    return { ...dn, av, _path: null }
  })

  const socialBreakCrew = [
    { name: '🩺 Dr. Minh (Break)', role: 'doctor', col: '#0d9488', homeX: 1.5, homeZ: -12.0, av: null, _path: null },
    { name: '👩‍⚕️ Nurse Linh (Break)', role: 'nurse', col: '#f472b6', homeX: -1.5, homeZ: -12.0, av: null, _path: null },
  ].map((sb) => {
    const av = createAvatar(sb.col, sb.name, sb.role)
    av.group.position.set(sb.homeX, 0, sb.homeZ)
    ;[av.hitBox, av.body, av.head].forEach((m) => { m.userData = { interact: 'break_party_join' }; clickablesByFloor[1].push(m) })
    floor1Group.add(av.group)
    return { ...sb, av }
  })
  const socialBreakState = { mode: 'none', nextAt: performance.now() + 28000, endsAt: 0, cycleIdx: 0 }

  const chefSoupState = { active: false, nextAt: performance.now() + 45000, endsAt: 0 }
  const chefSoupSign = makeTextSprite('🍲🔥 FREE GOLDEN SOUP! (Tap Chef)', 'rgba(180,83,9,0.95)', '#fef08a', 0.44)
  chefSoupSign.sprite.position.set(0, 3.25, 39.2)
  chefSoupSign.sprite.visible = false
  chefSoupSign.sprite.userData = { interact: 'chef_flash_soup' }
  clickablesByFloor[1].push(chefSoupSign.sprite)
  floor1Group.add(chefSoupSign.sprite)

  const LOST_QUESTIONS_V253 = [
    { id: 'surgery', qVi: '❓ Bạn ơi, Phòng Phẫu Thuật đi hướng nào vậy?', qEn: '❓ Excuse me, which way is the Surgery Center?', optsVi: ['Bắc Khu Trẻ Em (Cột 2)', 'Sân Thượng Tầng 4', 'Ngoài Phố Meadowview'], optsEn: ['North of Kids Zone (Col 2)', '4F Rooftop', 'Outside Meadowview Ln'], ans: 0, tx: -28.0, tz: -26.0 },
    { id: 'nursery', qVi: '❓ Bạn ơi, Phòng Em Bé Sơ Sinh nằm ở đâu thế?', qEn: '❓ Where can I visit the Newborn Nursery?', optsVi: ['Trong Phòng Gym', 'Kế bên Khu Giường Bệnh ER', 'Tầng 3 Nhà Nguyện'], optsEn: ['Inside the Gym', 'Right beside ER Ward Beds', '3F Prayer Chapel'], ans: 1, tx: -25.5, tz: 18.5 },
    { id: 'spa', qVi: '❓ Mình muốn đi Massage Spa thì rẽ lối nào?', qEn: '❓ Which direction leads to the Grand Spa?', optsVi: ['Tây Bắc qua Hành Lang Dọc', 'Đông Căn Tin', 'Tầng 2 X-Quang'], optsEn: ['Northwest across West Spine', 'East of Canteen', '2F X-Ray'], ans: 0, tx: -84.0, tz: -22.0 },
    { id: 'karaoke', qVi: '❓ Phòng Karaoke nhảy nhót nằm kế khu nào vậy?', qEn: '❓ Which room connects directly to Karaoke?', optsVi: ['Phòng X-Quang 2F', 'Đại Sảnh Nối từ Căn Tin', 'Bãi Đậu Xe Ngoài Trời'], optsEn: ['2F X-Ray', 'Grand Connector Hall from Canteen', 'Outdoor Parking'], ans: 1, tx: -53.0, tz: 31.0 },
  ]
  const lostVisitorNpc = createAvatar('#eab308', '❓ Sam (Lost Visitor)', 'npc')
  lostVisitorNpc.group.position.set(-2.5, 0, 3.8)
  const lostQBadge = makeTextSprite('❓ Ask Directions (+15 🪙)', 'rgba(202,138,4,0.95)', '#ffffff', 0.40)
  lostQBadge.sprite.position.set(0, 3.25, 0)
  lostVisitorNpc.rig.add(lostQBadge.sprite)
  ;[lostVisitorNpc.hitBox, lostVisitorNpc.body, lostVisitorNpc.head, lostQBadge.sprite].forEach((m) => {
    m.userData = { interact: 'lost_visitor_quest' }
    clickablesByFloor[1].push(m)
  })
  floor1Group.add(lostVisitorNpc.group)
  const lostVisitorState = { active: true, qIdx: 0, runTo: null, nextAt: 0, _path: null }

  let recepCelebrateUntil = 0
  let marketCelebrateUntil = 0
  let babyParadeActive = false
  const globalCelebrateTargets = new Map()

  function triggerRippleCheer(wx, wz, viLine = '👏 Tuyệt vời quá!!', enLine = '👏 Awesome!!') {
    const now = performance.now()
    const checkList = [
      ...ambientNpcs.map((a) => a.avatar),
      ...storyPatients.map((s) => s.av),
      ...canteenNpcs.map((c) => c.avatar),
    ]
    let cheered = 0
    for (const av of checkList) {
      if (!av?.group || cheered >= 3) break
      if (Math.hypot(av.group.position.x - wx, av.group.position.z - wz) <= 7.5) {
        globalCelebrateTargets.set(av, now + 3200)
        if (cheered < 2) showAvatarShout(av, activeLangForWorld === 'vi' ? viLine : enLine, '', 2600)
        cheered++
      }
    }
  }

  function triggerReceptionCelebrate(playerNick = 'Guest') {
    recepCelebrateUntil = performance.now() + 4500
    showAvatarShout(recepNpc, activeLangForWorld === 'vi' ? `🎉 Chào mừng ${playerNick} check-in! Chúc khám thật vui!!` : `🎉 Welcome ${playerNick}! Checked in & ready!!`, '', 4000)
    triggerRippleCheer(-10.5, -3.3, '👏 Chúc bạn mau khỏe nhé!', '👏 Welcome to SunnyCare!')
  }
  function triggerMarketCelebrate(playerNick = 'Guest', itemName = '') {
    marketCelebrateUntil = performance.now() + 4500
    showAvatarShout(mkKeeper, activeLangForWorld === 'vi' ? `🛍️🎉 Cảm ơn ${playerNick} đã mua ${itemName || 'món đồ xinh'}!!` : `🛍️🎉 Thank you ${playerNick} for shopping at SunnyCare!!`, '', 4000)
    triggerRippleCheer(-5.6, -3.6, '✨ Đồ xịn quá bạn ơi!', '✨ Great pick!')
  }
  function triggerKidCelebrate(kidName = '') {
    const k = String(kidName || '').toLowerCase()
    const now = performance.now()
    kidsPlayNpcs.forEach((kn) => {
      if (!k || kn.name.toLowerCase().includes(k)) {
        kn.celebrateUntil = now + 4800
        showAvatarShout(kn.av, activeLangForWorld === 'vi' ? '🎉 Yayyy! Cảm ơn cô chú nhiều lắm!! 🍬🎈' : '🎉 Yayyy! Thank you so much!! 🍬🎈', '', 3800)
      }
    })
    triggerRippleCheer(-26.0, -4.0, '🥰 Các bé vui quá trời!', '🥰 The kids are so happy!')
  }
  function triggerNpcCelebrate(npcName = '') {
    const k = String(npcName || '').toLowerCase()
    const now = performance.now()
    storyPatients.forEach((sp) => {
      if (!k || sp.name.toLowerCase().includes(k)) {
        sp.celebrateUntil = now + 4800
        showAvatarShout(sp.av, activeLangForWorld === 'vi' ? '💊🎉 Trời ơi cảm ơn bạn đã trả sạch viện phí cho mình!!' : '💊🎉 OMG thank you for paying my entire hospital bill!!', '', 4200)
        triggerRippleCheer(sp.av.group.position.x, sp.av.group.position.z, '👏 Quá đỉnh luôn bạn ơi!!', '👏 What a hero!!')
      }
    })
    ambientNpcs.forEach((an) => {
      if (!k || (an.name || '').toLowerCase().includes(k)) {
        globalCelebrateTargets.set(an.avatar, now + 4800)
        showAvatarShout(an.avatar, activeLangForWorld === 'vi' ? '💊🎉 Cảm ơn bạn trả hết viện phí cho mình nha!!' : '💊🎉 Thank you so much for paying my bill!!', '', 4200)
        triggerRippleCheer(an.avatar.group.position.x, an.avatar.group.position.z, '👏 Đỉnh quá bạn ơi!!', '👏 So generous!!')
      }
    })
  }
  function getActiveSurpriseState() {
    return {
      breakMode: socialBreakState.mode,
      babyParadeActive,
      chefSoupActive: chefSoupState.active,
      lostQuestion: lostVisitorState.active ? LOST_QUESTIONS_V253[lostVisitorState.qIdx % LOST_QUESTIONS_V253.length] : null,
    }
  }
  function completeLostVisitorQuest() {
    const q = LOST_QUESTIONS_V253[lostVisitorState.qIdx % LOST_QUESTIONS_V253.length]
    lostVisitorState.active = false
    lostVisitorState.runTo = { x: q.tx, z: q.tz }
    lostVisitorState.nextAt = performance.now() + 55000
    lostQBadge.sprite.visible = false
    showAvatarShout(lostVisitorNpc, activeLangForWorld === 'vi' ? '🎉 Cảm ơn bạn chỉ đường nha! Mình chạy qua liền!' : '🎉 Thank you so much! Heading right there!', '', 3600)
    triggerRippleCheer(lostVisitorNpc.group.position.x, lostVisitorNpc.group.position.z, '👏 Chỉ đường chuẩn quá!', '👏 Helpful guide!')
  }

  function addFloorStripe(x, z, w, d, colorHex) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.024, d),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.78 })
    )
    m.position.set(x, 0.015, z)
    floor1Group.add(m)
  }
  addFloorStripe(-8.2, 3.8, 12.8, 0.32, '#0284c7')
  addFloorStripe(-19.5, 3.8, 10.0, 0.32, '#0284c7')
  addFloorStripe(-20.0, 9.0, 0.32, 10.4, '#0284c7')
  addFloorStripe(0.0, 12.0, 0.36, 16.0, '#ef4444')
  addFloorStripe(0.6, 26.5, 0.36, 14.0, '#f97316')
  addFloorStripe(0.0, -7.5, 0.36, 12.0, '#0d9488')
  const marketGrp = new THREE.Group(); marketGrp.position.set(-5.6, 0, -3.6); marketGrp.rotation.y = -Math.PI / 2
  const mkBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 4.2), new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.5 })); mkBase.position.y = 0.525
  const mkTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 4.4), new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.35 })); mkTop.position.y = 1.1
  const mkAwning = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.25, 4.6), new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.5 })); mkAwning.position.set(-0.1, 2.75, 0); mkAwning.rotation.z = 0.15
  ;[[-1.1, -1.9], [-1.1, 1.9], [1.1, -1.9], [1.1, 1.9]].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 8), new THREE.MeshStandardMaterial({ color: '#92400e' }))
    pole.position.set(px, 1.35, pz); marketGrp.add(pole)
  })
  const goldTrayProp = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.9), new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.65, roughness: 0.25 })); goldTrayProp.position.set(-0.3, 1.2, -1.0)
  const candyJarProp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 12), new THREE.MeshStandardMaterial({ color: '#f472b6', transparent: true, opacity: 0.85 })); candyJarProp.position.set(-0.2, 1.38, 0.1)
  const petBoxProp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.55), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.5 })); petBoxProp.position.set(-0.2, 1.34, 1.1)
  const mkSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 0.86),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Market', '', '#b45309', '#ffffff') })
  )
  mkSign.position.set(-1.35, 3.15, 0); mkSign.rotation.y = -Math.PI / 2
  const mkKeeper = createAvatar('#f59e0b', '🛍️ Mia (Shop)', 'npc')
  mkKeeper.group.position.set(0.75, 0, 0); mkKeeper.group.rotation.y = -Math.PI / 2
  ;[mkBase, mkTop, mkAwning, mkSign, mkKeeper.hitBox, mkKeeper.body, mkKeeper.head].forEach((m) => {
    m.userData = { interact: 'market_shop' }
    clickablesByFloor[1].push(m)
  })
  const mkPosReg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.48), new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#22c55e', emissiveIntensity: 0.35 }))
  mkPosReg.position.set(-0.35, 1.32, -1.65)
  marketGrp.add(mkBase, mkTop, mkAwning, goldTrayProp, candyJarProp, petBoxProp, mkPosReg, mkSign, mkKeeper.group)
  floor1Group.add(marketGrp)

  // =========================================================================
  // V24.4 HOSPITAL ARCHITECT PRO ENGINE:
  // - TRUE 3D WING CLONING (Spa, Cinema, Karaoke, Maternity, WC, Market + live interactables!)
  // - DIRECT 3D MESH PICKING + MAGNETIC 90-DEG EDGE SNAPPING + ARCHITECT GRID
  // - HIDE ALL CHARACTERS IN EDIT MODE (Restaurant-Game Focus!)
  // =========================================================================
  const customLayoutGroup = new THREE.Group()
  const customDoorGroup = new THREE.Group()
  const customNpcGroup = new THREE.Group()
  floor1Group.add(customLayoutGroup, customDoorGroup, customNpcGroup)

  const EDITABLE_WING_META = {
    kids: { label: '🎡 Kids Zone 2×', group: kidsGroup, cx: -28.0, cz: -5.0, w: 26.0, d: 30.0, color: '#fef3c7', ox: -28.0, oz: -5.0 },
    surgery: { label: '🔪 Surgery Center', group: surgeryGroup, cx: -28.0, cz: -32.0, w: 26.0, d: 24.0, color: '#cffafe', ox: -28.0, oz: -32.0 },
    nursery: { label: '👶 Nursery & NICU', group: nurseryGroup, cx: -25.5, cz: 18.5, w: 21.0, d: 17.0, color: '#fef3c7', ox: -25.5, oz: 18.5 },
    wc: { label: '🚻 WC', group: wcGroup, cx: -25.5, cz: 31.0, w: 21.0, d: 8.0, color: '#bae6fd', ox: -20.1, oz: 18.4 },
    cinema: { label: '🎬 Twin Cinema 2×', group: cinemaGroup, cx: -53.0, cz: -16.0, w: 24.0, d: 56.0, color: '#312e81', ox: -41.5, oz: -14.0 },
    karaoke: { label: '🎤 Karaoke', group: karaokeGroup, cx: -53.0, cz: 31.0, w: 24.0, d: 26.0, color: '#581c87', ox: -61.5, oz: 4.0 },
    spa: { label: '🛁 Grand Spa 2×', group: bathGroup, cx: -85.0, cz: -23.0, w: 28.0, d: 42.0, color: '#ccfbf1', ox: -37.0, oz: 23.0 },
    maternity: { label: '🤰 Maternity 2×', group: maternityGroup, cx: -85.0, cz: 23.0, w: 28.0, d: 42.0, color: '#fce7f3', ox: -24.5, oz: -23.0 },
    market: { label: '🏪 Market', group: marketGrp, cx: -5.6, cz: -3.6, w: 4.4, d: 2.8, color: '#fed7aa', ox: -5.6, oz: -3.6 },
  }

  const STATIC_SNAP_BOXES = [
    { cx: 0.0, cz: 0.0, w: 30.0, d: 88.0 },
    { cx: 50.0, cz: -4.0, w: 18.0, d: 18.0 },
  ]

  const wingPivots = {}
  Object.entries(EDITABLE_WING_META).forEach(([id, meta]) => {
    const parent = meta.group.parent
    if (!parent) return
    const pivot = new THREE.Group()
    pivot.position.set(meta.cx, 0, meta.cz)
    pivot.userData.archKey = 'wing:' + id
    pivot.userData.archLabel = meta.label
    pivot.userData.archIsZone = true
    parent.remove(meta.group)
    const _ox = meta.ox ?? meta.cx; const _oz = meta.oz ?? meta.cz
    meta.group.position.set(meta.group.position.x - _ox, meta.group.position.y, meta.group.position.z - _oz)
    pivot.add(meta.group)
    parent.add(pivot)
    wingPivots[id] = { pivot, meta }
  })

  const customSpawnedNpcs = []

  const NPC_TASK_WAYPOINTS = {
    er_patrol: [[0, 14.5], [-8.5, 18.5], [8.5, 18.5], [0, 23.0]],
    lobby_greet: [[11.5, 3.0], [5.0, 2.5], [-4.0, 3.0], [8.0, 6.0]],
    maternity_help: [[-85.0, 15.0], [-85.0, 30.0], [-78.0, 22.0], [-90.0, 22.0]],
    spa_massage: [[-85.0, -32.0], [-90.0, -18.0], [-78.0, -24.0], [-85.0, -14.0]],
    wc_clean: [[-25.5, 31.0], [-30.0, 31.0], [-21.0, 31.0], [-35.0, 31.0]],
    canteen_serve: [[0, 30.0], [-8.5, 34.5], [8.5, 34.5], [0, 39.5]],
    karaoke_dance: [[-59.0, 29.0], [-53.0, 31.0], [-59.0, 34.0], [-48.0, 31.0]],
    city_stroll: [[57.5, -26.0], [57.5, 40.0], [72.5, 40.0], [72.5, -26.0]],
  }
  const NPC_TASK_LINES = {
    er_patrol: { en: ['🩺 Checking ER bed vitals!', '💊 How are you feeling today?'], vi: ['🩺 Kiểm tra chỉ số giường cấp cứu!', '💊 Hôm nay bác thấy đỡ hơn chưa?'] },
    lobby_greet: { en: ['👋 Welcome to SunnyCare Hospital!', '☀️ Tap Reception anytime to check in!'], vi: ['👋 Chào mừng đến Bệnh viện SunnyCare!', '☀️ Bấm Quầy Lễ Tân check-in bất cứ lúc nào nhé!'] },
    maternity_help: { en: ['👶 Caring for our sweet newborns!', '💖 Everything looks wonderful in Maternity!'], vi: ['👶 Chăm sóc các bé sơ sinh thật chu đáo!', '💖 Phòng Hộ Sinh hôm nay thật rộn ràng!'] },
    spa_massage: { en: ['💆 Ready for a relaxing therapy session!', '🛁 Warm towels & massage beds ready!'], vi: ['💆 Sẵn sàng massage trị liệu cho bạn!', '🛁 Khăn ấm và giường massage đã sẵn sàng!'] },
    wc_clean: { en: ['🧹 Keeping SunnyCare sparkling clean!', '✨ Fresh soap & spotless stalls!'], vi: ['🧹 Giữ nhà vệ sinh luôn sạch bóng!', '✨ Thơm tho sạch sẽ rồi nè!'] },
    canteen_serve: { en: ['🍽️ Hot Chef Specials ready in Canteen!', '🍜 Grab a cozy seat with friends!'], vi: ['🍽️ Món ngon nóng hổi ở Căn Tin đây!', '🍜 Mời mọi người ngồi ăn chung nha!'] },
    karaoke_dance: { en: ['🎤 Let\'s sing & dance together!', '🪩 Feel the SunnyCare beat!'], vi: ['🎤 Lên sân khấu hát nhảy chung nào!', '🪩 Quẩy hết mình tại Karaoke SunnyCare!'] },
    city_stroll: { en: ['🏡 Love strolling down 4150 Meadowview Ln!', '🌳 Such a sunny Texas afternoon!'], vi: ['🏡 Đi dạo phố 4150 Meadowview Ln mát quá!', '🌳 Trời xanh nắng đẹp thật thích!'] },
  }

  function stripCharactersFromClone(root) {
    const toRemove = []
    root.traverse((obj) => {
      if (obj !== root && obj.userData?.isCharacterRoot) toRemove.push(obj)
    })
    toRemove.forEach((obj) => { if (obj.parent) obj.parent.remove(obj) })
  }

  function buildCustomBlockMesh(blk) {
    const grp = new THREE.Group()
    grp.userData.archKey = 'blk:' + blk.id
    grp.userData.archLabel = blk.title || blk.id
    grp.userData.archIsZone = true

    if (blk.kind === 'clone' && blk.cloneFrom && wingPivots[blk.cloneFrom]) {
      const src = wingPivots[blk.cloneFrom]
      const clonedInner = src.meta.group.clone(true)
      stripCharactersFromClone(clonedInner)
      clonedInner.traverse((obj) => {
        if (obj.isMesh && obj.userData?.interact) {
          obj.userData = { ...obj.userData, isCustomClickable: true }
          clickablesByFloor[1].push(obj)
        }
      })
      grp.add(clonedInner)
      const w = Number(blk.w || src.meta.w || 16)
      const d = Number(blk.d || src.meta.d || 16)
      const hitFloor = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.08, d),
        new THREE.MeshBasicMaterial({ visible: false })
      )
      hitFloor.position.y = 0.02
      hitFloor.userData.isCustomWalkable = true
      grp.add(hitFloor)
      walkableByFloor[1].push(hitFloor)
      grp.position.set(Number(blk.x || 0), 0, Number(blk.z || 0))
      grp.rotation.y = Number(blk.rotY || 0)
      return grp
    }

    const w = Math.max(4, Math.min(48, Number(blk.w || 14)))
    const d = Math.max(4, Math.min(48, Number(blk.d || 14)))
    const col = blk.color || (blk.kind === 'corridor' ? '#e0f2fe' : '#f1f5f9')
    const fl = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.3, d),
      new THREE.MeshStandardMaterial({ map: makeTileTexture(col, '#cbd5e1', '#f8fafc', Math.max(4, Math.round(w / 2)), Math.max(4, Math.round(d / 2))), roughness: 0.82 })
    )
    fl.position.y = -0.15; fl.name = `walkable-custom-${blk.id}`
    fl.userData.isCustomWalkable = true
    grp.add(fl)
    walkableByFloor[1].push(fl)

    if (blk.kind === 'corridor') {
      const corrGlassMat = new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.48, roughness: 0.18 })
      const corrTrimMat = new THREE.MeshStandardMaterial({ color: '#0f766e', roughness: 0.5 })
      const runner = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.8, w * 0.52), 0.05, Math.max(2, d - 0.5)), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.65 }))
      runner.position.y = 0.03
      const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.78, d), corrTrimMat); baseL.position.set(-w / 2, 0.39, 0)
      const baseR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.78, d), corrTrimMat); baseR.position.set(w / 2, 0.39, 0)
      const railL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, d), corrGlassMat); railL.position.set(-w / 2, 2.15, 0)
      const railR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, d), corrGlassMat); railR.position.set(w / 2, 2.15, 0)
      const topL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, d), corrTrimMat); topL.position.set(-w / 2, 3.62, 0)
      const topR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, d), corrTrimMat); topR.position.set(w / 2, 3.62, 0)
      const archN = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.34, 0.34), corrTrimMat); archN.position.set(0, 3.62, -d / 2)
      const archS = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.34, 0.34), corrTrimMat); archS.position.set(0, 3.62, d / 2)
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.min(4.2, w * 0.8), 0.78),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(String(blk.title || 'Corridor').slice(0, 18), '', '#0369a1', '#ffffff') })
      )
      sign.position.set(0, 4.1, 0); sign.rotation.x = -Math.PI / 5
      grp.add(runner, baseL, baseR, railL, railR, topL, topR, archN, archS, sign)
    } else {
      const wallN = new THREE.Mesh(new THREE.BoxGeometry(w, 4.0, 0.16), clearGlassMat); wallN.position.set(0, 2.0, -d / 2)
      const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.0, d), clearGlassMat); wallW.position.set(-w / 2, 2.0, 0)
      const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.0, d), clearGlassMat); wallE.position.set(w / 2, 2.0, 0)
      const sideW = Math.max(1, (w - 4.4) / 2)
      const wallSL = new THREE.Mesh(new THREE.BoxGeometry(sideW, 4.0, 0.16), clearGlassMat); wallSL.position.set(-(w / 2 - sideW / 2), 2.0, d / 2)
      const wallSR = new THREE.Mesh(new THREE.BoxGeometry(sideW, 4.0, 0.16), clearGlassMat); wallSR.position.set(w / 2 - sideW / 2, 2.0, d / 2)
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.min(4.6, w * 0.65), 0.85),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(String(blk.title || 'New Room').slice(0, 20), '', blk.accent || '#0f766e', '#ffffff') })
      )
      sign.position.set(0, 3.9, d / 2 + 0.12)
      grp.add(wallN, wallW, wallE, wallSL, wallSR, sign)
    }
    grp.position.set(Number(blk.x || 0), 0, Number(blk.z || 0))
    grp.rotation.y = Number(blk.rotY || 0)
    return grp
  }

  const EDITABLE_OBJECTS_META = {}
  let _editObjsReady = false
  function ensureEditableObjectsReady() {
    if (_editObjsReady) return
    _editObjsReady = true
    const reg = (id, label, grp, w = 2.6, d = 2.6, yHandle = 3.4) => {
      if (!grp) return
      grp.userData.archKey = 'obj:' + id
      grp.userData.archLabel = label
      grp.userData.archIsZone = false
      EDITABLE_OBJECTS_META[id] = {
        id, label, group: grp,
        baseX: grp.position.x, baseY: grp.position.y, baseZ: grp.position.z,
        baseRotY: grp.rotation.y || 0,
        baseScale: grp.scale?.x || 1,
        w, d, yHandle,
      }
    }
    reg('obj_reception', '📋 Quầy Lễ Tân', deskGroup, 4.8, 2.0, 3.4)
    reg('obj_vending_lobby', '🧃 Máy Nước Sảnh', vendLabel?.group, 2.6, 1.8, 4.4)
    reg('obj_vending_ward', '🥤 Máy Nước ER', wardVendLabel?.group, 2.6, 1.8, 4.4)
    reg('obj_canteen_counter', '🍽️ Quầy Căn Tin', counterGroup, 11.6, 2.2, 3.6)
    if (typeof previewStandGroup !== 'undefined') reg('obj_menu_stand', '🪧 Bảng Menu', previewStandGroup, 2.8, 1.2, 3.2)
    reg('obj_popcorn', '🍿 Quầy Bắp Rang', popCounter, 3.6, 1.6, 3.6)
    reg('obj_kids_fountain', '⛲ Đài Phun Kids', kFount, 4.4, 4.4, 3.4)
    reg('obj_kids_slide', '🛝 Cầu Trượt Đôi', dblSlide, 2.8, 3.6, 3.6)
    reg('obj_kids_swing', '🪑 Xích Đu Kids', swingSet, 4.2, 2.0, 3.8)
    reg('obj_kids_carousel', '🎠 Ngựa Gỗ Kids', carouselGroup, 4.2, 4.2, 4.4)
    reg('obj_kids_ballpit', '🏀 Nhà Banh Kids', bpGrp, 3.2, 3.2, 2.8)
    reg('obj_kids_trampoline', '🤸 Bạt Nhún Kids', tramp, 3.0, 3.0, 2.8)
    reg('obj_kids_seesaw', '⚖️ Bập Bênh Kids', seesawGrp, 3.4, 1.4, 2.8)
    canteenTableMeshes.forEach((m, tid) => reg(`obj_table_${tid}`, `🍽️ Bàn #${tid}`, m.group, 3.2, 3.2, 2.8))
    wardBedMeshes.forEach((m, bnum) => reg(`obj_bed_${bnum}`, `🛏️ Giường #${bnum}`, m.group, 2.4, 3.0, 3.3))
    if (typeof medSnackTvGroups !== 'undefined') medSnackTvGroups.filter((t) => t.floorNum === 1).forEach((t) => reg(t.id, t.label, t.grp, 4.6, 1.4, 4.4))
  }

  const customBlockMeshMap = new Map()
  const customDoorMeshMap = new Map()

  function buildCustomDoorMesh(dr) {
    const grp = new THREE.Group()
    grp.userData.archKey = 'door:' + dr.id
    grp.userData.archLabel = dr.title || '🚪 Cửa Ra Vào'
    grp.userData.archIsZone = true
    const w = Math.max(3.4, Math.min(7.0, Number(dr.w || 4.8)))
    const frameMat = new THREE.MeshStandardMaterial({ color: dr.color || '#0f766e', roughness: 0.4 })
    const glassMat = new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.42, roughness: 0.12 })
    const matMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.75 })
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.5, 0.46), frameMat); postL.position.set(-w / 2, 2.25, 0)
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.5, 0.46), frameMat); postR.position.set(w / 2, 2.25, 0)
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.52, 0.5), frameMat); topBar.position.set(0, 4.55, 0)
    const leafL = new THREE.Mesh(new THREE.BoxGeometry(w * 0.24, 3.9, 0.1), glassMat); leafL.position.set(-w * 0.36, 1.95, 0)
    const leafR = new THREE.Mesh(new THREE.BoxGeometry(w * 0.24, 3.9, 0.1), glassMat); leafR.position.set(w * 0.36, 1.95, 0)
    const welcomeMat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, 0.06, 2.2), matMat); welcomeMat.position.set(0, 0.03, 0)
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(4.2, w * 0.82), 0.72),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(String(dr.title || 'ENTRANCE').slice(0, 18), '', '#0f766e', '#ffffff'), side: THREE.DoubleSide })
    )
    sign.position.set(0, 4.55, 0.28)
    grp.add(postL, postR, topBar, leafL, leafR, welcomeMat, sign)
    grp.position.set(Number(dr.x || 0), 0, Number(dr.z || 0))
    grp.rotation.y = Number(dr.rotY || 0)
    return grp
  }
  const archHandlesGroup = new THREE.Group()
  archHandlesGroup.visible = false
  floor1Group.add(archHandlesGroup)

  const archGridHelper = new THREE.GridHelper(240, 120, '#0284c7', '#94a3b8')
  archGridHelper.position.set(-10, 0.06, 0)
  if (Array.isArray(archGridHelper.material)) {
    archGridHelper.material.forEach((m) => { m.transparent = true; m.opacity = 0.28 })
  } else if (archGridHelper.material) {
    archGridHelper.material.transparent = true; archGridHelper.material.opacity = 0.28
  }
  archGridHelper.visible = false
  floor1Group.add(archGridHelper)

  const archFootprintGroup = new THREE.Group()
  const archFootprintFill = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthTest: false })
  )
  archFootprintFill.rotation.x = -Math.PI / 2
  const archFootprintEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 0.12, 1)),
    new THREE.LineBasicMaterial({ color: '#facc15', depthTest: false })
  )
  archFootprintGroup.add(archFootprintFill, archFootprintEdges)
  archFootprintGroup.position.y = 0.22
  archFootprintGroup.renderOrder = 32
  archFootprintGroup.visible = false
  archHandlesGroup.add(archFootprintGroup)

  let archHandleMeshes = []
  let archHandlesFilter = 'all'
  let archSelectedKey = ''
  let charactersHiddenForEdit = false

  function setCharactersHiddenForEdit(hidden) {
    charactersHiddenForEdit = Boolean(hidden)
    archGridHelper.visible = charactersHiddenForEdit
    rootScene.traverse((obj) => {
      if (obj.userData?.isCharacterRoot) {
        if (charactersHiddenForEdit) {
          if (obj.userData._preEditVis === undefined) obj.userData._preEditVis = obj.visible
          obj.visible = false
        } else {
          if (obj.userData._preEditVis !== undefined) {
            obj.visible = obj.userData._preEditVis
            delete obj.userData._preEditVis
          } else {
            obj.visible = true
          }
        }
      }
    })
  }

  function getArchItemInfo(key) {
    ensureEditableObjectsReady()
    if (!key) return null
    if (key.startsWith('wing:')) {
      const wp = wingPivots[key.slice(5)]
      if (!wp) return null
      return { key, isZone: true, label: wp.meta.label, cx: wp.pivot.position.x, cz: wp.pivot.position.z, w: wp.meta.w, d: wp.meta.d, rotY: wp.pivot.rotation.y }
    }
    if (key.startsWith('blk:')) {
      const bm = customBlockMeshMap.get(key.slice(4))
      if (!bm) return null
      return { key, isZone: true, label: bm.title, cx: bm.grp.position.x, cz: bm.grp.position.z, w: bm.w, d: bm.d, rotY: bm.grp.rotation.y }
    }
    if (key.startsWith('door:')) {
      const dm = customDoorMeshMap.get(key.slice(5))
      if (!dm) return null
      return { key, isZone: true, label: dm.title, cx: dm.grp.position.x, cz: dm.grp.position.z, w: dm.w, d: 1.6, rotY: dm.grp.rotation.y }
    }
    if (key.startsWith('obj:')) {
      const om = EDITABLE_OBJECTS_META[key.slice(4)]
      if (!om) return null
      const wp = new THREE.Vector3(); om.group.getWorldPosition(wp)
      return { key, isZone: false, label: om.label, cx: wp.x, cz: wp.z, w: om.w, d: om.d, rotY: om.group.rotation.y }
    }
    return null
  }

  function updateArchHighlightFor(key, snapped = false) {
    archSelectedKey = key || ''
    if (!archHandlesGroup.visible || !key) { archFootprintGroup.visible = false; return }
    const info = getArchItemInfo(key)
    if (!info) { archFootprintGroup.visible = false; return }
    const col = snapped ? '#22c55e' : '#facc15'
    archFootprintFill.material.color.set(col)
    archFootprintEdges.material.color.set(col)
    archFootprintGroup.position.set(info.cx, 0.24, info.cz)
    archFootprintGroup.rotation.y = info.rotY
    archFootprintGroup.scale.set(Math.max(1.6, info.w), 1, Math.max(1.6, info.d))
    archFootprintGroup.visible = true
  }

  function rebuildArchitectHandles() {
    ensureEditableObjectsReady()
    while (archHandlesGroup.children.length > 0) archHandlesGroup.remove(archHandlesGroup.children[0])
    archHandlesGroup.add(archFootprintGroup)
    archHandleMeshes = []
    if (!archHandlesGroup.visible) return

    const addHandle = (key, label, x, y, z, isZone, isSelected) => {
      const bg = isSelected ? 'rgba(250,204,21,0.98)' : (isZone ? 'rgba(2,132,199,0.92)' : 'rgba(13,148,136,0.92)')
      const fg = isSelected ? '#0f172a' : '#ffffff'
      const spObj = makeTextSprite(`✋ ${label}`, bg, fg, isZone ? 1.5 : 0.85)
      spObj.sprite.position.set(x, y, z)
      spObj.sprite.material.depthTest = false
      spObj.sprite.renderOrder = isSelected ? 48 : (isZone ? 40 : 34)
      spObj.sprite.userData = { archKey: key, archHandleKey: key, archLabel: label, archIsZone: isZone }
      archHandlesGroup.add(spObj.sprite)
      archHandleMeshes.push(spObj.sprite)
    }

    if (archHandlesFilter !== 'objects') {
      Object.entries(wingPivots).forEach(([id, { pivot, meta }]) => {
        const key = 'wing:' + id
        addHandle(key, meta.label, pivot.position.x, 7.6, pivot.position.z, true, archSelectedKey === key)
      })
      customBlockMeshMap.forEach((bm, id) => {
        const key = 'blk:' + id
        addHandle(key, bm.title, bm.grp.position.x, 6.8, bm.grp.position.z, true, archSelectedKey === key)
      })
      customDoorMeshMap.forEach((dm, id) => {
        const key = 'door:' + id
        addHandle(key, dm.title, dm.grp.position.x, 5.6, dm.grp.position.z, true, archSelectedKey === key)
      })
    }
    if (archHandlesFilter !== 'zones') {
      Object.values(EDITABLE_OBJECTS_META).forEach((om) => {
        const key = 'obj:' + om.id
        const wp = new THREE.Vector3(); om.group.getWorldPosition(wp)
        addHandle(key, om.label, wp.x, om.yHandle, wp.z, false, archSelectedKey === key)
      })
    }
    updateArchHighlightFor(archSelectedKey, false)
  }

  function setArchitectEditModeVisual(visible, filter = 'all', selectedKey = '') {
    archHandlesGroup.visible = Boolean(visible)
    archHandlesFilter = filter || 'all'
    if (selectedKey !== undefined) archSelectedKey = selectedKey
    rebuildArchitectHandles()
  }

  function pickArchItemAtRay(rc, filter = 'all') {
    ensureEditableObjectsReady()
    const findKeyUp = (obj, wantZone = null) => {
      let cur = obj
      while (cur) {
        const k = cur.userData?.archKey || cur.userData?.archHandleKey
        if (k) {
          const isZ = !k.startsWith('obj:')
          if (wantZone === null || wantZone === isZ) {
            return { key: k, isZone: isZ, label: cur.userData.archLabel || k }
          }
        }
        cur = cur.parent
      }
      return null
    }

    const handleHits = rc.intersectObjects(archHandleMeshes, false)
    for (const h of handleHits) {
      const k = h.object.userData?.archHandleKey
      if (!k) continue
      const isZ = !k.startsWith('obj:')
      if (filter === 'zones' && !isZ) continue
      if (filter === 'objects' && isZ) continue
      return { key: k, isZone: isZ, label: h.object.userData.archLabel || k }
    }

    if (filter !== 'zones') {
      const objRoots = Object.values(EDITABLE_OBJECTS_META).map((o) => o.group)
      const objHits = rc.intersectObjects(objRoots, true)
      for (const h of objHits) {
        if (!h.object.visible) continue
        const found = findKeyUp(h.object, false)
        if (found) return found
      }
    }

    if (filter !== 'objects') {
      const zoneRoots = [
        ...Array.from(customDoorMeshMap.values()).map((d) => d.grp),
        ...Array.from(customBlockMeshMap.values()).map((b) => b.grp),
        ...Object.values(wingPivots).map((w) => w.pivot),
      ]
      const zHits = rc.intersectObjects(zoneRoots, true)
      for (const h of zHits) {
        if (h.object.userData?.isCharacterRoot) continue
        const found = findKeyUp(h.object, true)
        if (found) return found
      }
    }
    return null
  }

  function snapArchPosition(key, rawX, rawZ, gridStep = 0.5) {
    const info = getArchItemInfo(key)
    let sx = Math.max(-105, Math.min(115, Math.round(rawX / gridStep) * gridStep))
    let sz = Math.max(-80, Math.min(80, Math.round(rawZ / gridStep) * gridStep))
    let snapped = false
    if (!info || !info.isZone) return { x: sx, z: sz, snapped: false }

    const swapped = Math.abs(Math.sin(info.rotY || 0)) > 0.5
    const hw = (swapped ? info.d : info.w) / 2
    const hd = (swapped ? info.w : info.d) / 2
    const others = [...STATIC_SNAP_BOXES]
    Object.entries(wingPivots).forEach(([id, { pivot, meta }]) => {
      if ('wing:' + id === key) return
      const sw = Math.abs(Math.sin(pivot.rotation.y || 0)) > 0.5
      others.push({ cx: pivot.position.x, cz: pivot.position.z, w: sw ? meta.d : meta.w, d: sw ? meta.w : meta.d })
    })
    customBlockMeshMap.forEach((bm, id) => {
      if ('blk:' + id === key) return
      const sw = Math.abs(Math.sin(bm.grp.rotation.y || 0)) > 0.5
      others.push({ cx: bm.grp.position.x, cz: bm.grp.position.z, w: sw ? bm.d : bm.w, d: sw ? bm.w : bm.d })
    })

    const MAGNET = 1.45
    let bestDx = MAGNET + 1, snapXVal = sx
    let bestDz = MAGNET + 1, snapZVal = sz

    for (const o of others) {
      const ohw = o.w / 2, ohd = o.d / 2
      const zOverlap = Math.abs(sz - o.cz) < (hd + ohd + 6.0)
      const xOverlap = Math.abs(sx - o.cx) < (hw + ohw + 6.0)
      if (zOverlap) {
        const candX = [o.cx + ohw + hw, o.cx - ohw - hw, o.cx - ohw + hw, o.cx + ohw - hw, o.cx]
        for (const cx of candX) {
          const d = Math.abs(rawX - cx)
          if (d < bestDx) { bestDx = d; snapXVal = Math.round(cx * 2) / 2 }
        }
      }
      if (xOverlap) {
        const candZ = [o.cz + ohd + hd, o.cz - ohd - hd, o.cz - ohd + hd, o.cz + ohd - hd, o.cz]
        for (const cz of candZ) {
          const d = Math.abs(rawZ - cz)
          if (d < bestDz) { bestDz = d; snapZVal = Math.round(cz * 2) / 2 }
        }
      }
    }
    if (bestDx <= MAGNET) { sx = snapXVal; snapped = true }
    if (bestDz <= MAGNET) { sz = snapZVal; snapped = true }
    return { x: sx, z: sz, snapped }
  }

  function moveArchItemLive(key, worldX, worldZ, rotY = null, snapped = false) {
    ensureEditableObjectsReady()
    if (!key) return null
    if (key.startsWith('wing:')) {
      const id = key.slice(5)
      const wp = wingPivots[id]
      if (!wp) return null
      wp.pivot.position.x = worldX
      wp.pivot.position.z = worldZ
      if (rotY !== null) wp.pivot.rotation.y = rotY
      const h = archHandleMeshes.find((s) => s.userData?.archHandleKey === key)
      if (h) h.position.set(worldX, 7.6, worldZ)
      updateArchHighlightFor(key, snapped)
      return { dx: worldX - wp.meta.cx, dz: worldZ - wp.meta.cz, rotY: wp.pivot.rotation.y }
    }
    if (key.startsWith('blk:')) {
      const id = key.slice(4)
      const bm = customBlockMeshMap.get(id)
      if (!bm) return null
      bm.grp.position.x = worldX
      bm.grp.position.z = worldZ
      if (rotY !== null) bm.grp.rotation.y = rotY
      const h = archHandleMeshes.find((s) => s.userData?.archHandleKey === key)
      if (h) h.position.set(worldX, 6.8, worldZ)
      updateArchHighlightFor(key, snapped)
      return { x: worldX, z: worldZ, rotY: bm.grp.rotation.y }
    }
    if (key.startsWith('door:')) {
      const id = key.slice(5)
      const dm = customDoorMeshMap.get(id)
      if (!dm) return null
      dm.grp.position.x = worldX
      dm.grp.position.z = worldZ
      if (rotY !== null) dm.grp.rotation.y = rotY
      const h = archHandleMeshes.find((s) => s.userData?.archHandleKey === key)
      if (h) h.position.set(worldX, 5.6, worldZ)
      updateArchHighlightFor(key, snapped)
      return { x: worldX, z: worldZ, rotY: dm.grp.rotation.y }
    }
    if (key.startsWith('obj:')) {
      const id = key.slice(4)
      const om = EDITABLE_OBJECTS_META[id]
      if (!om) return null
      const parent = om.group.parent
      const localPos = parent ? parent.worldToLocal(new THREE.Vector3(worldX, om.baseY, worldZ)) : new THREE.Vector3(worldX, om.baseY, worldZ)
      om.group.position.set(localPos.x, om.baseY, localPos.z)
      if (rotY !== null) om.group.rotation.y = rotY
      const h = archHandleMeshes.find((s) => s.userData?.archHandleKey === key)
      if (h) h.position.set(worldX, om.yHandle, worldZ)
      updateArchHighlightFor(key, snapped)
      return { x: localPos.x, z: localPos.z, rotY: om.group.rotation.y }
    }
    return null
  }

  function applyCustomHospitalLayout(layout) {
    if (!layout || typeof layout !== 'object') return
    ensureEditableObjectsReady()
    const transforms = layout.wingTransforms || {}
    const objTrs = layout.objectTransforms || {}
    const walkBounds = []

    Object.entries(wingPivots).forEach(([id, { pivot, meta }]) => {
      const tr = transforms[id]
      const dx = Number(tr?.dx || 0)
      const dz = Number(tr?.dz || 0)
      const rotY = Number(tr?.rotY || 0)
      pivot.position.set(meta.cx + dx, 0, meta.cz + dz)
      pivot.rotation.y = rotY
      if (dx !== 0 || dz !== 0 || rotY !== 0) {
        const swapped = Math.abs(Math.sin(rotY)) > 0.5
        const hw = (swapped ? meta.d : meta.w) / 2 + 1.0
        const hd = (swapped ? meta.w : meta.d) / 2 + 1.0
        walkBounds.push({ x1: meta.cx + dx - hw, x2: meta.cx + dx + hw, z1: meta.cz + dz - hd, z2: meta.cz + dz + hd })
      }
    })

    Object.values(EDITABLE_OBJECTS_META).forEach((om) => {
      const tr = objTrs[om.id]
      if (tr) {
        om.group.position.set(Number(tr.x ?? om.baseX), om.baseY, Number(tr.z ?? om.baseZ))
        om.group.rotation.y = Number(tr.rotY ?? om.baseRotY)
        const sc = Math.max(0.5, Math.min(3.5, Number(tr.scale ?? om.baseScale ?? 1)))
        om.group.scale.setScalar(sc)
      } else {
        om.group.position.set(om.baseX, om.baseY, om.baseZ)
        om.group.rotation.y = om.baseRotY
        om.group.scale.setScalar(om.baseScale || 1)
      }
    })

    walkableByFloor[1] = walkableByFloor[1].filter((m) => !m?.userData?.isCustomWalkable)
    clickablesByFloor[1] = clickablesByFloor[1].filter((m) => !m?.userData?.isCustomClickable)
    while (customLayoutGroup.children.length > 0) customLayoutGroup.remove(customLayoutGroup.children[0])
    customBlockMeshMap.clear()
    ;(layout.customBlocks || []).forEach((blk) => {
      const meshGrp = buildCustomBlockMesh(blk)
      customLayoutGroup.add(meshGrp)
      const srcMeta = blk.kind === 'clone' && blk.cloneFrom ? EDITABLE_WING_META[blk.cloneFrom] : null
      const bw = Number(blk.w || srcMeta?.w || 14)
      const bd = Number(blk.d || srcMeta?.d || 14)
      customBlockMeshMap.set(blk.id, { grp: meshGrp, w: bw, d: bd, title: blk.title || blk.id })
      const swapped = Math.abs(Math.sin(Number(blk.rotY || 0))) > 0.5
      const hw = (swapped ? bd : bw) / 2 + 0.8
      const hd = (swapped ? bw : bd) / 2 + 0.8
      walkBounds.push({ x1: Number(blk.x || 0) - hw, x2: Number(blk.x || 0) + hw, z1: Number(blk.z || 0) - hd, z2: Number(blk.z || 0) + hd })
    })
    while (customDoorGroup.children.length > 0) customDoorGroup.remove(customDoorGroup.children[0])
    customDoorMeshMap.clear()
    const doorPortals = []
    ;(layout.customDoors || []).forEach((dr) => {
      const dGrp = buildCustomDoorMesh(dr)
      customDoorGroup.add(dGrp)
      customDoorMeshMap.set(dr.id, { grp: dGrp, w: Number(dr.w || 4.8), title: dr.title || '🚪 Cửa Ra Vào' })
      doorPortals.push({ id: dr.id, x: Number(dr.x || 0), z: Number(dr.z || 0), rotY: Number(dr.rotY || 0) })
    })
    setCustomWalkBounds(walkBounds, doorPortals)

    floor1Group.updateMatrixWorld(true)
    const _v = new THREE.Vector3()
    const _rot = (dx, dz, r) => ({ x: dx * Math.cos(r) + dz * Math.sin(r), z: -dx * Math.sin(r) + dz * Math.cos(r) })
    const _box = (idx, cx, cz, hw, hd, r) => {
      const sw = Math.abs(Math.sin(r || 0)) > 0.5
      const hx = sw ? hd : hw, hz = sw ? hw : hd
      if (SOLID_BOXES[idx]) Object.assign(SOLID_BOXES[idx], { minX: cx - hx, maxX: cx + hx, minZ: cz - hz, maxZ: cz + hz })
    }
    if (wingPivots.kids) { const p = wingPivots.kids.pivot.position; KIDS_ZONE_POS.x = p.x; KIDS_ZONE_POS.z = p.z }
    if (wingPivots.market) { const p = wingPivots.market.pivot.position; MARKET_POS.x = p.x; MARKET_POS.z = p.z }
    if (wingPivots.wc) { const p = wingPivots.wc.pivot.position; RESTROOM_POS.x = p.x; RESTROOM_POS.z = p.z }
    if (wingPivots.maternity) { const p = wingPivots.maternity.pivot.position; MATERNITY_POS.x = p.x; MATERNITY_POS.z = p.z }
    if (wingPivots.spa) { const p = wingPivots.spa.pivot.position; BATHHOUSE_POS.x = p.x; BATHHOUSE_POS.z = p.z }
    if (wingPivots.karaoke) { const p = wingPivots.karaoke.pivot.position; KARAOKE_POS.x = p.x; KARAOKE_POS.z = p.z }
    if (wingPivots.cinema) { const p = wingPivots.cinema.pivot, o = _rot(7.5, 0, p.rotation.y); CINEMA_ENTRANCE_POS.x = p.position.x + o.x; CINEMA_ENTRANCE_POS.z = p.position.z + o.z }
    if (deskGroup) {
      deskGroup.getWorldPosition(_v); const r = deskGroup.rotation.y || 0, f = _rot(0, 2.4, r), b = _rot(0, -1.15, r)
      RECEPTION_FRONT_POS.x = _v.x + f.x; RECEPTION_FRONT_POS.z = _v.z + f.z
      if (recepNpc?.group) { recepNpc.group.position.set(_v.x + b.x, 0.18, _v.z + b.z); recepNpc.group.rotation.y = r }
      _box(0, _v.x, _v.z, 2.4, 1.1, r)
    }
    if (vendLabel?.group) { vendLabel.group.getWorldPosition(_v); _box(1, _v.x, _v.z, 1.25, 1.4, vendLabel.group.rotation.y) }
    if (wardVendLabel?.group) {
      wardVendLabel.group.getWorldPosition(_v); const r = wardVendLabel.group.rotation.y || 0, f = _rot(0, 1.3, r)
      WARD_VENDING_POS.x = _v.x + f.x; WARD_VENDING_POS.z = _v.z + f.z; _box(2, _v.x, _v.z, 1.0, 1.3, r)
    }
    if (counterGroup) {
      counterGroup.getWorldPosition(_v); const r = counterGroup.rotation.y || 0, f = _rot(0, -2.4, r), b = _rot(0, 1.6, r)
      CANTEEN_COUNTER_POS.x = _v.x + f.x; CANTEEN_COUNTER_POS.z = _v.z + f.z
      if (chefNpc?.group) { chefNpc.group.position.set(_v.x + b.x, 0, _v.z + b.z); chefNpc.group.rotation.y = r + Math.PI }
      _box(4, _v.x, _v.z, 6.0, 1.1, r)
    }
    if (popCounter) { popCounter.getWorldPosition(_v); CINEMA_POPCORN_POS.x = _v.x; CINEMA_POPCORN_POS.z = _v.z - 0.4 }
    WARD_BED_POSITIONS.forEach((bp) => { const m = wardBedMeshes.get(bp.bed); if (m) { m.group.getWorldPosition(_v); bp.x = _v.x; bp.z = _v.z } })
    CANTEEN_TABLES_6.forEach((tb) => { const m = canteenTableMeshes.get(tb.id); if (m) { m.group.getWorldPosition(_v); tb.x = _v.x; tb.z = _v.z } })
    if (archHandlesGroup.visible) rebuildArchitectHandles()

    while (customNpcGroup.children.length > 0) customNpcGroup.remove(customNpcGroup.children[0])
    customSpawnedNpcs.length = 0
    ;(layout.customNpcs || []).forEach((cfg) => {
      const roleType = cfg.role === 'doctor' ? 'doctor' : cfg.role === 'nurse' ? 'nurse' : cfg.role === 'server' ? 'chef' : 'npc'
      const av = createAvatar(cfg.color || '#14b8a6', cfg.name || 'Staff NPC', roleType)
      const wps = NPC_TASK_WAYPOINTS[cfg.task] || [[Number(cfg.x || 0), Number(cfg.z || 4)]]
      const sx = cfg.x !== undefined ? Number(cfg.x) : wps[0][0]
      const sz = cfg.z !== undefined ? Number(cfg.z) : wps[0][1]
      av.group.position.set(sx, 0, sz)
      if (charactersHiddenForEdit) { av.group.userData._preEditVis = true; av.group.visible = false }
      customNpcGroup.add(av.group)
      customSpawnedNpcs.push({
        id: cfg.id,
        task: cfg.task || 'lobby_greet',
        av,
        wps: [[sx, sz], ...wps],
        idx: 1 % (wps.length + 1),
        nextChatAt: performance.now() + 2500 + Math.random() * 4000,
      })
    })
  }

  function setCinemaUnlockedVisual(unlocked) {
    cinVipRope.visible = !unlocked
    cinBackVipRope.visible = !unlocked
  }

  // 4. 📺 V23 MAX-SIZE WALL-MOUNTED ULTRA-SLIM SMART TVs (ZERO FLOOR STANDEE!)
  function makeSmartTvScreenTex(title = 'Med Snack TV') {
    const c = document.createElement('canvas'); c.width = 768; c.height = 400
    const ctx = c.getContext('2d')
    const grad = ctx.createLinearGradient(0, 0, 768, 400)
    grad.addColorStop(0, '#091521'); grad.addColorStop(0.55, '#0f2937'); grad.addColorStop(1, '#114b5f')
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 768, 400)
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)'; ctx.lineWidth = 6; ctx.strokeRect(12, 12, 744, 376)
    ctx.fillStyle = '#2dd4bf'; ctx.font = 'bold 24px -apple-system, sans-serif'; ctx.textAlign = 'left'
    ctx.fillText('● LIVE', 36, 52)
    ctx.fillStyle = '#f8fafc'; ctx.font = '800 54px -apple-system, sans-serif'; ctx.textAlign = 'center'
    ctx.fillText(title, 384, 185)
    ctx.fillStyle = '#99f6e4'; ctx.font = '600 28px -apple-system, sans-serif'
    ctx.fillText('Quiz  ·  Flashcards  ·  3D Organs', 384, 255)
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(244, 298, 280, 48, 24); ctx.fill()
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 24px -apple-system, sans-serif'
    ctx.fillText('Tap Screen to Watch', 384, 330)
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }
  const tvScreenTex = makeSmartTvScreenTex('Med Snack TV')
  const tvChassisMat = new THREE.MeshStandardMaterial({ color: '#0b0f17', roughness: 0.22, metalness: 0.65 })
  const tvTrimMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.3, metalness: 0.8 })
  const tvGlowMat = new THREE.MeshBasicMaterial({ color: '#2dd4bf', transparent: true, opacity: 0.7 })

  const TV_ORGAN_SLIDES_V252 = [
    { organ: 'heart', color: '#ef4444', enTitle: '❤️ 3D HUMAN HEART', viTitle: '❤️ TIM NGƯỜI 3D', enFact: 'Pumps ~7,200L of blood every single day!', viFact: 'Bơm khoảng 7.200 lít máu mỗi ngày!' },
    { organ: 'lungs', color: '#38bdf8', enTitle: '🫁 3D HUMAN LUNGS', viTitle: '🫁 PHỔI HÔ HẤP 3D', enFact: '300–500 million tiny alveoli for oxygen!', viFact: 'Chứa 300–500 triệu phế nang trao đổi khí!' },
    { organ: 'brain', color: '#f472b6', enTitle: '🧠 3D HUMAN BRAIN', viTitle: '🧠 NÃO BỘ 3D', enFact: 'Uses ~20% of your body oxygen & glucose!', viFact: 'Tiêu thụ ~20% oxy & năng lượng cơ thể!' },
    { organ: 'stomach', color: '#f59e0b', enTitle: '🫃 3D STOMACH', viTitle: '🫃 DẠ DÀY 3D', enFact: 'Protected from acid by a thick mucus barrier!', viFact: 'Lớp chất nhầy dày bảo vệ niêm mạc khỏi axit!' },
    { organ: 'kidneys', color: '#a855f7', enTitle: '🫘 3D KIDNEYS', viTitle: '🫘 THẬN LỌC 3D', enFact: 'Filters ~180L of fluid every single day!', viFact: 'Lọc khoảng 180 lít dịch mỗi ngày!' },
  ]
  const tvDynCanvas = document.createElement('canvas'); tvDynCanvas.width = 768; tvDynCanvas.height = 400
  const tvDynCtx = tvDynCanvas.getContext('2d')
  const tvDynTex = new THREE.CanvasTexture(tvDynCanvas); tvDynTex.colorSpace = THREE.SRGBColorSpace
  let tvSlideIdxV252 = 0, lastTvSlideAt = 0
  function drawLiveTvSlide(idx) {
    const sl = TV_ORGAN_SLIDES_V252[idx % TV_ORGAN_SLIDES_V252.length]
    const isVi = activeLangForWorld === 'vi'
    const g = tvDynCtx.createLinearGradient(0, 0, 768, 400)
    g.addColorStop(0, '#091521'); g.addColorStop(0.55, '#0f2937'); g.addColorStop(1, '#114b5f')
    tvDynCtx.fillStyle = g; tvDynCtx.fillRect(0, 0, 768, 400)
    tvDynCtx.strokeStyle = sl.color; tvDynCtx.lineWidth = 7; tvDynCtx.strokeRect(12, 12, 744, 376)
    tvDynCtx.fillStyle = '#2dd4bf'; tvDynCtx.font = 'bold 22px -apple-system, sans-serif'; tvDynCtx.textAlign = 'left'
    tvDynCtx.fillText(isVi ? '● TRÌNH CHIẾU GIẢI PHẪU 3D TRỰC TIẾP' : '● LIVE 3D ANATOMY SHOWCASE', 36, 52)
    tvDynCtx.fillStyle = '#ffffff'; tvDynCtx.font = '800 40px -apple-system, sans-serif'; tvDynCtx.textAlign = 'center'
    tvDynCtx.fillText(isVi ? sl.viTitle : sl.enTitle, 460, 145, 520)
    tvDynCtx.fillStyle = '#99f6e4'; tvDynCtx.font = '600 24px -apple-system, sans-serif'
    tvDynCtx.fillText(isVi ? sl.viFact : sl.enFact, 460, 215, 520)
    tvDynCtx.fillStyle = 'rgba(250,204,21,0.22)'; tvDynCtx.beginPath(); tvDynCtx.roundRect(230, 286, 460, 56, 26); tvDynCtx.fill()
    tvDynCtx.fillStyle = '#fde047'; tvDynCtx.font = '800 24px -apple-system, sans-serif'
    tvDynCtx.fillText(isVi ? '✨ Click xem 3D & chơi Quiz +12 XP!' : '✨ Tap for 3D Organ & Quiz (+12 XP!)', 460, 322, 440)
    tvDynTex.needsUpdate = true
  }
  drawLiveTvSlide(0)

  const medSnackTvGroups = []
  function buildMiniOrganHolo() {
    const root = new THREE.Group()
    const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 1), new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.55, roughness: 0.25 }))
    const lungs = new THREE.Group()
    const lL = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.34, 6, 10), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.5 })); lL.position.x = -0.2
    const lR = lL.clone(); lR.position.x = 0.2; lungs.add(lL, lR); lungs.visible = false
    const brain = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#db2777', emissiveIntensity: 0.5 })); brain.visible = false
    const stomach = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.14, 8, 14, Math.PI * 1.35), new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#d97706', emissiveIntensity: 0.5 })); stomach.visible = false
    const kidneys = new THREE.Group()
    const kL = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.22, 5, 8), new THREE.MeshStandardMaterial({ color: '#a855f7', emissive: '#7e22ce', emissiveIntensity: 0.55 })); kL.position.x = -0.22; kL.rotation.z = 0.2
    const kR = kL.clone(); kR.position.x = 0.22; kR.rotation.z = -0.2; kidneys.add(kL, kR); kidneys.visible = false
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.54, 24), new THREE.MeshBasicMaterial({ color: '#2dd4bf', transparent: true, opacity: 0.65, side: THREE.DoubleSide }))
    ring.rotation.x = -Math.PI / 2; ring.position.y = -0.45
    root.add(heart, lungs, brain, stomach, kidneys, ring)
    root.userData.organs = [heart, lungs, brain, stomach, kidneys]
    return root
  }

  function addMedSnackTv(id, label, parent, floorNum, x, y, z, rotY, baseScale = 1.0, showBadge = true) {
    const tg = new THREE.Group(); tg.position.set(x, y, z); tg.rotation.y = rotY; tg.scale.setScalar(baseScale)
    const mount = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 0.12), tvTrimMat); mount.position.z = -0.09
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.38, 0.08), tvChassisMat)
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.36, 2.16), new THREE.MeshBasicMaterial({ map: tvDynTex }))
    screen.position.z = 0.048
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.05, 0.06), tvGlowMat); ledBar.position.set(0, -1.24, -0.02)
    const holo = buildMiniOrganHolo(); holo.position.set(-1.35, 0.08, 0.62)
    ;[bezel, screen, holo].forEach((m) => { m.userData = { interact: 'medsnack_tv' }; clickablesByFloor[floorNum].push(m) })
    tg.add(mount, bezel, screen, ledBar, holo)
    let qBadge = null
    if (showBadge) {
      qBadge = makeTextSprite('🧠 Quiz TV (+12 XP · +15 🪙)', 'rgba(15,118,110,0.94)', '#fef08a', 0.34)
      qBadge.sprite.position.set(0, 1.48, 0.18)
      qBadge.sprite.userData = { interact: 'medsnack_tv' }
      clickablesByFloor[floorNum].push(qBadge.sprite)
      tg.add(qBadge.sprite)
    }
    parent.add(tg)
    medSnackTvGroups.push({ id, label, grp: tg, holo, floorNum, baseScale, qBadge })
    return tg
  }
  // 1. GIANT SUPER QUIZ TV RIGHT BEHIND CHECK-IN RECEPTION (1.72x scale, unmissable!) + Glowing Gold Floor Ring!
  addMedSnackTv('obj_tv_checkin_mega', '📺🔥 Siêu TV Sau Check-In', floor1Group, 1, -10.5, 3.25, -6.68, 0, 1.72, true)
  const megaTvRing = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.48, 32),
    new THREE.MeshBasicMaterial({ color: '#f59e0b', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  )
  megaTvRing.rotation.x = -Math.PI / 2; megaTvRing.position.set(-8.2, 0.05, -1.5)
  megaTvRing.userData = { interact: 'medsnack_tv' }; clickablesByFloor[1].push(megaTvRing)
  const megaTvFloorTag = makeTextSprite('🧠 Tap Giant TV for Quiz (+20 XP First Time!)', 'rgba(180,83,9,0.95)', '#fef9c3', 0.38)
  megaTvFloorTag.sprite.position.set(-8.2, 1.35, -1.5)
  megaTvFloorTag.sprite.userData = { interact: 'medsnack_tv' }; clickablesByFloor[1].push(megaTvFloorTag.sprite)
  floor1Group.add(megaTvRing, megaTvFloorTag.sprite)

  // 2. ENTRANCE QUIZ TVs BESIDE EVERY MAJOR HOSPITAL ZONE!
  addMedSnackTv('obj_tv_lobby', '📺 TV Cửa Phòng Khám (Sảnh)', floor1Group, 1, 9.2, 2.85, -6.72, 0, 1.15)
  addMedSnackTv('obj_tv_kids_lobby', '📺 TV Cửa Khu Trẻ Em (Mặt Sảnh)', floor1Group, 1, -14.68, 2.85, -1.0, Math.PI / 2, 1.0)
  addMedSnackTv('obj_tv_kids', '📺 TV Bên Trong Khu Trẻ Em', floor1Group, 1, -15.22, 2.85, -7.2, -Math.PI / 2, 1.0)
  addMedSnackTv('obj_tv_er', '📺 TV Cửa Giường ER', floor1Group, 1, 14.72, 2.85, 18.5, -Math.PI / 2, 1.05)
  addMedSnackTv('obj_tv_canteen', '📺 TV Cửa Căn Tin', floor1Group, 1, 14.72, 2.85, 34.5, -Math.PI / 2, 1.05)
  addMedSnackTv('obj_tv_surgery', '📺 TV Cửa Phòng Phẫu Thuật', floor1Group, 1, -21.2, 2.85, -19.65, 0, 1.0)
  addMedSnackTv('obj_tv_nursery', '📺 TV Cửa Phòng Sơ Sinh', floor1Group, 1, -36.25, 2.85, 22.8, -Math.PI / 2, 1.0)
  addMedSnackTv('obj_tv_cinema_kar', '📺 TV Cửa Cinema & Karaoke', floor1Group, 1, -45.5, 2.85, 12.28, 0, 1.05)
  addMedSnackTv('obj_tv_west_spine', '📺 TV Cửa Spa & Hộ Sinh', floor1Group, 1, -70.72, 2.85, -12.5, Math.PI / 2, 1.05)
  addMedSnackTv('obj_tv_connector', '📺 TV Đại Sảnh Nối', floor1Group, 1, -28.0, 2.85, 35.22, 0, 1.05)
  addMedSnackTv('obj_tv_2f', '📺 TV Cửa Tầng 2 (Lab)', floor2Group, 2, 0.0, 2.95, 9.65, Math.PI, 1.15)

  const wcNpcs = [
    { name: 'Toby', color: '#f97316', wp: [[-26.0, 31.0], [-32.0, 31.0], [-38.5, 31.0], [-38.5, 18.0], [-28.0, 2.0]], idx: 0, pauseUntil: 0, avatar: null },
    { name: 'Nadia', color: '#06b6d4', wp: [[-22.0, 31.0], [-38.5, 31.0], [-38.5, 39.5], [-22.0, 39.5], [-38.5, 25.0]], idx: 0, pauseUntil: 0, avatar: null },
  ].map((n) => {
    const av = createAvatar(n.color, n.name, 'npc')
    av.group.position.set(n.wp[0][0], 0, n.wp[0][1])
    floor1Group.add(av.group)
    n.avatar = av
    return n
  })

  function setRestroomStallsVisual(stallsObj) {
    if (!stallsObj) return
    ;[1, 2].forEach((s) => {
      const obj = toiletStinkClouds[s]
      if (!obj) return
      const isDirty = Boolean(stallsObj[s]?.dirty)
      obj.dirty = isDirty
      obj.group.visible = isDirty
      if (toiletDoorPivots[s]) toiletDoorPivots[s].targetAngle = isDirty ? 0.15 : 0.62
    })
  }

  // === V16 TEXAS-STYLE OUTDOOR TOWN + PARKING LOT + YOUR CAR + SUNNY PARK + MAIN GATE CANOPY (x = 15..44) ===
  const outdoorGroup = new THREE.Group()
  // Warm Texas Sunny Grass Lawn & Park Base
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(34, 0.28, 48),
    new THREE.MeshStandardMaterial({ color: '#97c97e', roughness: 0.96 })
  )
  lawn.position.set(31.5, -0.16, 4.5); lawn.name = 'walkable-park'
  // Concrete Sidewalk Apron right outside Main Entrance (x = 15..22.5)
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 0.08, 26),
    new THREE.MeshStandardMaterial({ color: '#e7e0d3', roughness: 0.9 })
  )
  sidewalk.position.set(18.8, 0.01, 4.0); sidewalk.name = 'walkable-sidewalk'
  // Wide Texas Asphalt Parking Lot (x = 22.8..39.5, z = -6.5..15.5)
  const lot = new THREE.Mesh(
    new THREE.BoxGeometry(17.5, 0.07, 22.5),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.92 })
  )
  lot.position.set(31.2, 0.005, 4.5); lot.name = 'walkable-lot'
  // Painted White Parking Stripes
  const stripeMat = new THREE.MeshBasicMaterial({ color: '#f8fafc' })
  ;[-3.5, 0.0, 3.5, 7.0, 10.5, 14.0].forEach((sz) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.16), stripeMat)
    s.rotation.x = -Math.PI / 2; s.position.set(33.2, 0.05, sz)
    outdoorGroup.add(s)
  })
  // Main Entrance Canopy Roof + Columns + Grand Sign!
  const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.34, 7.2), new THREE.MeshStandardMaterial({ color: '#1d4e4a', roughness: 0.5 }))
  canopyRoof.position.set(17.2, 4.2, 3.0)
  ;[0.0, 6.0].forEach((cz) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.2, 12), new THREE.MeshStandardMaterial({ color: '#f5efe6', roughness: 0.6 }))
    col.position.set(19.2, 2.1, cz); outdoorGroup.add(col)
  })
  const mainSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 1.15),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('SunnyCare', '', '#1d4e4a', '#ffd166') })
  )
  mainSign.position.set(19.55, 4.35, 3.0); mainSign.rotation.y = Math.PI / 2
  outdoorGroup.add(lawn, sidewalk, lot, canopyRoof, mainSign)
  walkableByFloor[1].push(lawn, sidewalk, lot)

  // Build 5 Cute Parked Cars/Pickup Trucks (Texas Style!) — Player spawns right beside their red compact at (31.5, 3.0)!
  function addParkedCar(x, z, colorHex, isTruck = false, label = '') {
    const cg = new THREE.Group(); cg.position.set(x, 0, z)
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4, metalness: 0.2 })
    const body = new THREE.Mesh(new THREE.BoxGeometry(isTruck ? 3.9 : 3.4, 0.82, 1.75), bodyMat); body.position.y = 0.62
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(isTruck ? 1.55 : 1.9, 0.68, 1.52), new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.2 }))
    cabin.position.set(isTruck ? -0.4 : 0.1, 1.28, 0)
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.9 })
    ;[[-1.05, 0.86], [1.05, 0.86], [-1.05, -0.86], [1.05, -0.86]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 12), wheelMat)
      w.rotation.x = Math.PI / 2; w.position.set(wx, 0.32, wz); cg.add(w)
    })
    cg.add(body, cabin)
    if (label) {
      const sp = makeTextSprite(label, 'rgba(31,26,23,0.88)', '#ffd166', 0.38)
      sp.sprite.position.set(0, 2.25, 0)
      cg.add(sp.sprite)
    }
    outdoorGroup.add(cg)
  }
  addParkedCar(33.2, 1.8, '#e85d56', false, '🚗 Your Car')
  addParkedCar(33.2, -1.8, '#f59e0b', true, '')
  addParkedCar(33.2, 5.2, '#3b82f6', false, '')
  addParkedCar(33.2, 8.8, '#f8fafc', true, '')
  addParkedCar(33.2, 12.2, '#2a9d8f', false, '')

  // Texas-Style Community Park (North & South of Parking Lot: Oak Trees, Fountain, Park Benches, Warm Low-Rise Town Skyline!)
  function addOakTree(x, z, scale = 1.0) {
    const tg = new THREE.Group(); tg.position.set(x, 0, z)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.34 * scale, 2.2 * scale, 8), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 }))
    trunk.position.y = 1.1 * scale
    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45 * scale), new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.82 }))
    crown1.position.set(0, 2.9 * scale, 0)
    const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 * scale), new THREE.MeshStandardMaterial({ color: '#65a30d', roughness: 0.82 }))
    crown2.position.set(0.75 * scale, 2.55 * scale, 0.45 * scale)
    tg.add(trunk, crown1, crown2); outdoorGroup.add(tg)
  }
  ;[
    [18.5, -11.5, 1.15], [24.5, -12.5, 1.25], [33.5, -12.0, 1.1], [39.5, -10.5, 1.2],
    [18.5, 18.5, 1.15], [25.5, 20.5, 1.25], [34.5, 20.0, 1.15], [40.0, 18.0, 1.2],
  ].forEach(([tx, tz, sc]) => addOakTree(tx, tz, sc))

  // Cute Park Fountain & Benches (North Park z = -10.5)
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.45, 20), new THREE.MeshStandardMaterial({ color: '#d6ccc2', roughness: 0.7 }))
  fBase.position.set(28.5, 0.22, -11.0)
  const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.48, 20), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.2 }))
  fWater.position.set(28.5, 0.26, -11.0)
  const fSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 1.2, 12), new THREE.MeshStandardMaterial({ color: '#e5e0d8', roughness: 0.6 }))
  fSpout.position.set(28.5, 0.85, -11.0)
  outdoorGroup.add(fBase, fWater, fSpout)
  addBench(outdoorGroup, 23.0, -9.2, 0.3, 3.2)
  addBench(outdoorGroup, 34.0, -9.2, -0.3, 3.2)
  addBench(outdoorGroup, 26.0, 18.2, Math.PI, 3.4)


  // =========================================================================
  // V22 SURROUNDING TEXAS SUBURB CITY: 4510 MEADOWVIEW LN & RANCH RD (SACHSE, TX)
  // =========================================================================
  const cityGroup = new THREE.Group()
  const concreteRoadMat = new THREE.MeshStandardMaterial({ color: '#e6dfd1', roughness: 0.88 })
  const jointLineMat = new THREE.MeshBasicMaterial({ color: '#bfb6a4' })
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: '#eee8dc', roughness: 0.85 })
  const grassTexasMat = new THREE.MeshStandardMaterial({ color: '#78b856', roughness: 0.96 })
  const fenceCedarMat = new THREE.MeshStandardMaterial({ color: '#9c5a32', roughness: 0.88 })
  const roofShingleMat = new THREE.MeshStandardMaterial({ color: '#5c534a', roughness: 0.9 })
  const sidingMat = new THREE.MeshStandardMaterial({ color: '#ece6da', roughness: 0.8 })
  const acUnitMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.55, metalness: 0.35 })

  // Expansive Green Suburb Ground Plane underneath Hospital & Entire City (240m x 195m!)
  const cityGround = new THREE.Mesh(new THREE.BoxGeometry(245, 0.26, 200), grassTexasMat)
  cityGround.position.set(24.0, -0.22, 6.0); cityGround.name = 'walkable-city-grass'
  cityGroup.add(cityGround); walkableByFloor[1].push(cityGround)

  // 1. MEADOWVIEW LN — Wide Cream Concrete Residential Street (x = 59..71, z = -74..+66)
  const meadowRoad = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.08, 142.0), concreteRoadMat)
  meadowRoad.position.set(65.0, 0.01, -4.0); meadowRoad.name = 'walkable-meadowview-ln'
  cityGroup.add(meadowRoad); walkableByFloor[1].push(meadowRoad)
  // Hospital Main Driveway Connector from Parking Lot (x = 39.5) straight onto Meadowview Ln (x = 59.5)!
  const hospDrive = new THREE.Mesh(new THREE.BoxGeometry(21.0, 0.08, 8.6), concreteRoadMat)
  hospDrive.position.set(49.5, 0.012, 4.5); hospDrive.name = 'walkable-driveway'
  cityGroup.add(hospDrive); walkableByFloor[1].push(hospDrive)
  // Concrete Expansion Joints along Meadowview Ln
  for (let jz = -68; jz <= 60; jz += 6.5) {
    const jl = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 0.09), jointLineMat)
    jl.rotation.x = -Math.PI / 2; jl.position.set(65.0, 0.055, jz); cityGroup.add(jl)
  }
  const centerJointM = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 138), jointLineMat)
  centerJointM.rotation.x = -Math.PI / 2; centerJointM.position.set(65.0, 0.056, -4.0); cityGroup.add(centerJointM)

  // Parallel Concrete Sidewalks + Grass Parkway Strips on BOTH sides of Meadowview Ln
  ;[57.4, 72.6].forEach((sx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 136.0), sidewalkMat)
    sw.position.set(sx, 0.02, -4.0); sw.name = 'walkable-sidewalk'
    cityGroup.add(sw); walkableByFloor[1].push(sw)
  })

  // 2. RANCH RD — Major East-West Concrete Avenue (z = 56..68, x = -78..+126)
  const ranchRoad = new THREE.Mesh(new THREE.BoxGeometry(206.0, 0.08, 12.2), concreteRoadMat)
  ranchRoad.position.set(24.0, 0.012, 62.0); ranchRoad.name = 'walkable-ranch-rd'
  cityGroup.add(ranchRoad); walkableByFloor[1].push(ranchRoad)
  for (let jx = -72; jx <= 120; jx += 7.5) {
    const jl = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 12.0), jointLineMat)
    jl.rotation.x = -Math.PI / 2; jl.position.set(jx, 0.058, 62.0); cityGroup.add(jl)
  }
  ;[54.0, 70.0].forEach((sz) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(204.0, 0.1, 1.8), sidewalkMat)
    sw.position.set(24.0, 0.02, sz); sw.name = 'walkable-sidewalk'
    cityGroup.add(sw); walkableByFloor[1].push(sw)
  })

  // 3. BLUE STREET NAME SIGNS ('Meadowview Ln' & 'Ranch Rd') + BLUE-WHITE FIRE HYDRANTS + STORM DRAIN CURBS!
  function addStreetSign(x, z, topText, botText) {
    const sg = new THREE.Group(); sg.position.set(x, 0, z)
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), chromeMat); pole.position.y = 1.8
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.06), new THREE.MeshBasicMaterial({ map: makeSignTexture(topText, '', '#1d4ed8', '#ffffff', '#dbeafe') }))
    s1.position.set(0, 3.48, 0)
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.06), new THREE.MeshBasicMaterial({ map: makeSignTexture(botText, '', '#1d4ed8', '#ffffff', '#dbeafe') }))
    s2.position.set(0, 3.04, 0); s2.rotation.y = Math.PI / 2
    sg.add(pole, s1, s2); cityGroup.add(sg)
  }
  addStreetSign(58.5, 55.2, 'MEADOWVIEW LN', 'RANCH RD')
  addStreetSign(71.5, 10.5, 'MEADOWVIEW LN', 'OAK VIEW')
  addStreetSign(16.0, 55.2, 'RANCH RD', 'SUNNYCARE WAY')

  function addBlueFireHydrant(x, z) {
    const hg = new THREE.Group(); hg.position.set(x, 0, z)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.65, 10), new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.4 }))
    base.position.y = 0.34
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 }))
    cap.position.y = 0.7
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.48, 8), new THREE.MeshStandardMaterial({ color: '#e2e8f0' }))
    noz.rotation.z = Math.PI / 2; noz.position.y = 0.52
    hg.add(base, cap, noz); cityGroup.add(hg)
  }
  addBlueFireHydrant(58.6, 51.5)
  addBlueFireHydrant(71.4, -14.0)
  addBlueFireHydrant(71.4, 28.0)

  // Corner Storm Drain Inlets
  ;[[58.9, 53.6], [71.1, 53.6]].forEach(([dx, dz]) => {
    const drain = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 2.2), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.9 }))
    drain.position.set(dx, 0.08, dz); cityGroup.add(drain)
  })

  // 4. 10 SUBURBAN TEXAS BRICK & LIMESTONE HOMES ALONG MEADOWVIEW LN (WITH FOR-SALE SIGNS, MAILBOXES, 2 AC UNITS & CEDAR FENCES!)
  MEADOWVIEW_HOUSES.forEach((h, idx) => {
    const hg = new THREE.Group(); hg.position.set(h.x, 0, h.z); hg.rotation.y = h.rotY
    const brickMat = new THREE.MeshStandardMaterial({ color: h.brick, roughness: 0.85 })
    const stoneMat = new THREE.MeshStandardMaterial({ color: h.stone, roughness: 0.82 })
    // Main 1F brick body + 2F cream horizontal siding upper level
    const base = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.1, 13.0), brickMat); base.position.set(0, 2.05, 0)
    const upper = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.6, 10.2), idx % 2 === 0 ? sidingMat : brickMat); upper.position.set(0, 5.2, -0.6)
    // Sloped Hip Shingle Roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(9.6, 3.2, 4), roofShingleMat); roof.position.set(0, 7.9, -0.3); roof.rotation.y = Math.PI / 4
    // Front Limestone Arched Porch Entry + Steps
    const porch = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.3, 2.4), stoneMat); porch.position.set(-1.2, 2.15, 7.1)
    const archDoor = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.7, 0.24), new THREE.MeshStandardMaterial({ color: '#3f2317', roughness: 0.6 })); archDoor.position.set(-1.2, 1.45, 8.26)
    const steps = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 1.4), sidewalkMat); steps.position.set(-1.2, 0.12, 8.9)
    // Double Garage Door on Front
    const gar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 0.18), new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.65 })); gar.position.set(3.2, 1.35, 6.52)
    // Concrete Driveway connecting garage to Meadowview Ln
    const drv = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.07, 4.6), sidewalkMat); drv.position.set(3.2, 0.02, 8.8)
    // Windows
    const winM = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.2, metalness: 0.5 })
    ;[[-3.8, 2.2, 6.55], [-2.2, 5.2, 4.55], [2.2, 5.2, 4.55]].forEach(([wx, wy, wz]) => {
      const wn = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.65, 0.12), winM); wn.position.set(wx, wy, wz); hg.add(wn)
    })
    // 2 Outdoor AC Condenser Units on Side Lawn (just like your street view photo!)
    ;[1.5, 3.1].forEach((az) => {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.95), acUnitMat); ac.position.set(-6.4, 0.58, az); hg.add(ac)
    })
    // Cedar Wood Privacy Fence flanking the backyard
    const fSide = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 10.5), fenceCedarMat); fSide.position.set(6.2, 1.1, -2.5)
    const fBack = new THREE.Mesh(new THREE.BoxGeometry(13.2, 2.2, 0.22), fenceCedarMat); fBack.position.set(0, 1.1, -7.8)
    // Brick & Stone Curbside Mailbox
    const mbBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.15, 0.72), stoneMat); mbBase.position.set(-4.2, 0.58, 9.8)
    const mbTop = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.35, 0.85), brickMat); mbTop.position.set(-4.2, 1.25, 9.8)
    // V23 SUPER-VISIBLE REAL ESTATE "FOR SALE" L-POST YARD SIGN + FLOATING BADGE (right on front lawn!)
    const fsGroup = new THREE.Group(); fsGroup.position.set(-1.4, 0, 8.5); fsGroup.rotation.y = 0.25
    const signPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.14), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 })); signPost.position.set(-0.95, 1.18, 0)
    const signArm = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.14), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 })); signArm.position.set(0.05, 2.28, 0)
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 1.05, 0.1),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('FOR SALE', `${h.addr.split(' ')[0]} · ${h.price} 🪙`, '#dc2626', '#ffffff', '#fef08a') })
    )
    signBoard.position.set(0.1, 1.65, 0)
    const fsBadge = makeTextSprite(`🏡 FOR SALE · ${h.addr.split(' ')[0]}`, 'rgba(220,38,38,0.94)', '#ffffff', 0.44)
    fsBadge.sprite.position.set(0.1, 2.95, 0)
    signBoard.userData = { interact: 'house_lot', lotId: h.id, addr: h.addr, price: h.price, style: h.style }
    fsBadge.sprite.userData = { interact: 'house_lot', lotId: h.id, addr: h.addr, price: h.price, style: h.style }
    base.userData = { interact: 'house_lot', lotId: h.id, addr: h.addr, price: h.price, style: h.style }
    clickablesByFloor[1].push(signBoard, fsBadge.sprite, base)
    fsGroup.add(signPost, signArm, signBoard, fsBadge.sprite)

    // Front-Yard Texas Oak Tree with White Stone Tree Ring!
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 8, 18), new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.85 }))
    ring.rotation.x = Math.PI / 2; ring.position.set(-4.5, 0.12, 7.6)
    const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.8, 8), new THREE.MeshStandardMaterial({ color: '#6b3e1b' })); trk.position.set(-4.5, 1.4, 7.6)
    const crw = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3), new THREE.MeshStandardMaterial({ color: '#3f8a2e', roughness: 0.85 })); crw.position.set(-4.5, 4.2, 7.6)

    hg.add(base, upper, roof, porch, archDoor, steps, gar, drv, fSide, fBack, mbBase, mbTop, fsGroup, ring, trk, crw)
    cityGroup.add(hg)
  })

  // 5. CURBSIDE PARKED SEDANS ALONG MEADOWVIEW LN (exact Texas street feel!)
  ;[
    { x: 61.5, z: -20.0, col: '#1e293b', rot: Math.PI / 2 },
    { x: 68.5, z: -34.0, col: '#e2e8f0', rot: -Math.PI / 2 },
    { x: 61.5, z: 24.0, col: '#64748b', rot: Math.PI / 2 },
    { x: 68.5, z: 12.0, col: '#991b1b', rot: -Math.PI / 2 },
  ].forEach((c) => {
    const cg = new THREE.Group(); cg.position.set(c.x, 0.04, c.z); cg.rotation.y = c.rot
    const b = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.82, 1.75), new THREE.MeshStandardMaterial({ color: c.col, roughness: 0.35, metalness: 0.25 })); b.position.y = 0.62
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 1.5), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.2 })); cab.position.set(0.1, 1.26, 0)
    cg.add(b, cab); cityGroup.add(cg)
  })

  // 6. CORNER LANDMARK ON RANCH RD: 🍗 CHURCH'S TEXAS CHICKEN (seen in the bottom-left map inset!)
  const churchGrp = new THREE.Group(); churchGrp.position.set(96.0, 0, 78.5)
  const chBody = new THREE.Mesh(new THREE.BoxGeometry(13.0, 4.4, 9.5), new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.7 })); chBody.position.y = 2.2
  const chRoof = new THREE.Mesh(new THREE.BoxGeometry(13.8, 1.1, 10.2), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.5 })); chRoof.position.y = 4.85
  const chSign = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 1.35),
    new THREE.MeshBasicMaterial({ map: makeSignTexture("Church's Texas", '', '#b91c1c', '#fde047') })
  )
  chSign.position.set(0, 4.85, -5.2); chSign.rotation.y = Math.PI
  churchGrp.add(chBody, chRoof, chSign); cityGroup.add(churchGrp)

  // Extra Lush Texas Oak Trees lining Ranch Rd & North Park Horizon
  ;[
    [34, 50, 1.5], [12, 50, 1.6], [-12, 50, 1.5], [-36, 50, 1.6], [-62, 50, 1.5],
    [100, -30, 1.7], [102, 4, 1.6], [100, 36, 1.7], [30, -48, 1.6], [4, -52, 1.7],
  ].forEach(([tx, tz, sc]) => {
    const tg = new THREE.Group(); tg.position.set(tx, 0, tz)
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * sc, 0.38 * sc, 2.4 * sc, 7), new THREE.MeshStandardMaterial({ color: '#6b3e1b' })); tr.position.y = 1.2 * sc
    const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75 * sc), new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.85 })); cr.position.y = 3.3 * sc
    tg.add(tr, cr); cityGroup.add(tg)
  })

  // Hide old 3 east horizon placeholder boxes that used to sit at x = 45.2 so Meadowview Ln flows cleanly!
  outdoorGroup.add(cityGroup)

  // [V26_STG2B_ORIENTED_MEADOWVIEW_WORLD] Scope-isolated Oriented Meadowview / Sachse Exterior
  // Stepping STRAIGHT OUT of Main Gate (15, 3) -> Parking & Fountain -> Meadowview Ln (+X)
  // Looking RIGHT (+Z) -> Meadowview x Clearmeadow T-junction (Blue sign + STOP on right corner!) & Red-Roof Church
  // Looking LEFT (-Z) -> 2F White-Column Porch House -> Harvest Bend Ln T-junction (Hydrant + STOP + 3-Gable Corner House)
  // ZERO legacy overlap, ZERO Z-fighting, ZERO real house numbers or block numbers!
  {
    // 1) Hide ALL legacy outdoor clutter inside outdoorGroup (old cars, fountain, parking strips, cityGroup)
    outdoorGroup.children.forEach((child) => { if (child) child.visible = false })
    if (typeof cityGroup !== 'undefined' && cityGroup) cityGroup.visible = false

    const mvGrp = new THREE.Group()
    mvGrp.name = 'meadowview-oriented-v26stg2b'

    // Warm Cozy Texas Suburban PBR Palette
    const mGrass     = new THREE.MeshStandardMaterial({ color: '#86bc6b', roughness: 0.94, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 })
    const mParkGrass = new THREE.MeshStandardMaterial({ color: '#6ea854', roughness: 0.92 })
    const mConcrete  = new THREE.MeshStandardMaterial({ color: '#ebe6d8', roughness: 0.86 })
    const mWalk      = new THREE.MeshStandardMaterial({ color: '#f3efe5', roughness: 0.82 })
    const mCurb      = new THREE.MeshStandardMaterial({ color: '#d7d1c3', roughness: 0.84 })
    const mAsphalt   = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.88 })
    const mRanchRd   = new THREE.MeshStandardMaterial({ color: '#525f72', roughness: 0.88 })
    // [V26_STG2D_ANTI_SHIMMER_MATS] polygonOffset eliminates high-altitude depth shimmer on road lines & joints
    const mStripe    = new THREE.MeshBasicMaterial({ color: '#f8fafc', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    const mYellow    = new THREE.MeshBasicMaterial({ color: '#fde047', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    const mJoint     = new THREE.MeshBasicMaterial({ color: '#cbc4b3', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
    const mTrail     = new THREE.MeshStandardMaterial({ color: '#d8c9ac', roughness: 0.90 })
    const mWoodFence = new THREE.MeshStandardMaterial({ color: '#8f5a38', roughness: 0.86 })
    const mFencePost = new THREE.MeshStandardMaterial({ color: '#6d4126', roughness: 0.90 })
    const mRoofGray  = new THREE.MeshStandardMaterial({ color: '#6d645b', roughness: 0.88 })
    const mRoofWarm  = new THREE.MeshStandardMaterial({ color: '#5c524a', roughness: 0.88 })
    const mRoofDark  = new THREE.MeshStandardMaterial({ color: '#474340', roughness: 0.88 })
    const mRoofRed   = new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.56 })
    const mRoofAmber = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.65 })
    const mBrickA    = new THREE.MeshStandardMaterial({ color: '#9c523c', roughness: 0.86 })
    const mBrickB    = new THREE.MeshStandardMaterial({ color: '#844231', roughness: 0.86 })
    const mBrickC    = new THREE.MeshStandardMaterial({ color: '#ab6047', roughness: 0.85 })
    const mBrickD    = new THREE.MeshStandardMaterial({ color: '#7d4a3a', roughness: 0.86 })
    const mLimestone = new THREE.MeshStandardMaterial({ color: '#e6dec9', roughness: 0.84 })
    const mRusticStn = new THREE.MeshStandardMaterial({ color: '#bfa684', roughness: 0.88 })
    const mCreamSid  = new THREE.MeshStandardMaterial({ color: '#f2ede1', roughness: 0.80 })
    const mDarkWood  = new THREE.MeshStandardMaterial({ color: '#472819', roughness: 0.68 })
    const mWindow    = new THREE.MeshStandardMaterial({ color: '#243447', roughness: 0.22, metalness: 0.35 })
    const mWhiteTrim = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65 })
    const mShutter   = new THREE.MeshStandardMaterial({ color: '#3b261d', roughness: 0.72 })
    const mAcMetal   = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.55, metalness: 0.35 })
    const mWater     = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.16, metalness: 0.18 })
    const mPoolWater = new THREE.MeshStandardMaterial({ color: '#06b6d4', roughness: 0.16, metalness: 0.16 })
    const mStoneRing = new THREE.MeshStandardMaterial({ color: '#eceae2', roughness: 0.85 })
    const mShrub     = new THREE.MeshStandardMaterial({ color: '#3f7d32', roughness: 0.90 })
    const mTrunk     = new THREE.MeshStandardMaterial({ color: '#6b4226', roughness: 0.90 })
    const mLeafA     = new THREE.MeshStandardMaterial({ color: '#58993c', roughness: 0.84 })
    const mLeafB     = new THREE.MeshStandardMaterial({ color: '#4b8634', roughness: 0.86 })
    const mPole      = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.45, metalness: 0.45 })

    // Strict Y-Top Slab Helper -> ZERO Z-fighting across all horizontal layers!
    function addSlab(w, h, d, x, yTop, z, mat, parent = mvGrp) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
      m.position.set(x, yTop - h * 0.5, z)
      m.frustumCulled = false
      parent.add(m)
      return m
    }

    function addAngledRoad(x1, z1, x2, z2, width, yTop, mat, hasYellow = false) {
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz)
      if (len < 0.5) return
      const g = new THREE.Group()
      g.position.set((x1 + x2) * 0.5, yTop - 0.07, (z1 + z2) * 0.5)
      g.rotation.y = Math.atan2(dx, dz)
      const r = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, len), mat)
      r.frustumCulled = false; g.add(r)
      if (hasYellow) {
        const y = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, len - 1), mYellow)
        y.position.y = 0.08; g.add(y)
      }
      mvGrp.add(g)
    }

    function addCozyTree(x, z, sc = 1.0, hasRing = false, altLeaf = false) {
      const g = new THREE.Group(); g.position.set(x, 0, z)
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * sc, 0.25 * sc, 1.85 * sc, 7), mTrunk)
      tr.position.y = 0.92 * sc
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45 * sc, 0), altLeaf ? mLeafB : mLeafA)
      c1.position.set(0, 2.55 * sc, 0)
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 * sc, 0), altLeaf ? mLeafA : mLeafB)
      c2.position.set(0.55 * sc, 2.15 * sc, 0.35 * sc)
      g.add(tr, c1, c2)
      if (hasRing) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72 * sc, 0.14 * sc, 6, 12), mStoneRing)
        ring.rotation.x = Math.PI / 2; ring.position.y = 0.08
        g.add(ring)
      }
      mvGrp.add(g)
    }

    function addShrub(x, z, r = 0.55) {
      const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mShrub)
      s.position.set(x, r * 0.65, z); mvGrp.add(s)
    }

    function addCedarFence(x1, z1, x2, z2, height = 1.85) {
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz)
      if (len < 0.4) return
      const g = new THREE.Group()
      g.position.set((x1 + x2) * 0.5, 0, (z1 + z2) * 0.5)
      g.rotation.y = Math.atan2(dx, dz)
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.16, height, len), mWoodFence)
      panel.position.y = height * 0.5; g.add(panel)
      const nPosts = Math.max(2, Math.floor(len / 3.8) + 1)
      for (let i = 0; i < nPosts; i++) {
        const pz = -len * 0.5 + (len * i) / (nPosts - 1)
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, height + 0.12, 0.24), mFencePost)
        post.position.set(0, (height + 0.12) * 0.5, pz); g.add(post)
      }
      mvGrp.add(g)
    }

    function addBlueStreetSign(x, z, topLine, botLine, withStop = true, rotY = 0) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.25, 8), mPole); pole.position.y = 1.62
      g.add(pole)
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.52, 0.1), new THREE.MeshBasicMaterial({ map: makeSignTexture(topLine, '', '#1d4ed8', '#ffffff') }))
      b1.position.set(0, 3.12, 0); g.add(b1)
      if (botLine) {
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.52, 0.1), new THREE.MeshBasicMaterial({ map: makeSignTexture(botLine, '', '#1e40af', '#ffffff') }))
        b2.position.set(0, 2.58, 0); b2.rotation.y = Math.PI * 0.5; g.add(b2)
      }
      if (withStop) {
        // [V26_STG2D_UPRIGHT_STOP] Crisp upright STOP sign plate (zero rotated/garbled text!)
        const stopMat = new THREE.MeshBasicMaterial({ map: makeSignTexture('STOP', '', '#dc2626', '#ffffff') })
        const plate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.92, 0.08), [mWhiteTrim, mWhiteTrim, mWhiteTrim, mWhiteTrim, stopMat, stopMat])
        plate.position.set(0, 1.92, 0.10); g.add(plate)
      }
      mvGrp.add(g)
    }

    function addFireHydrant(x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z)
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.72, 10), mWhiteTrim); body.position.y = 0.36
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.45 })); cap.position.y = 0.74
      const noz = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.14), new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.5 })); noz.position.y = 0.50
      g.add(body, cap, noz); mvGrp.add(g)
    }

    function addDoubleMailbox(x, z, rotY = 0) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.62), mLimestone); ped.position.y = 0.46
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.64, 10, 1, false, 0, Math.PI), mBrickA)
      arch.rotation.x = Math.PI * 0.5; arch.position.y = 0.92
      const boxL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.58), mShutter); boxL.position.set(-0.15, 1.04, 0.04)
      const boxR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.58), mShutter); boxR.position.set(0.15, 1.04, 0.04)
      g.add(ped, arch, boxL, boxR); mvGrp.add(g)
    }

    function addParkedCar(x, z, rotY, colorHex, isSuv = false) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY
      const cMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.45 })
      const bodyH = isSuv ? 0.92 : 0.72
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, bodyH, 4.45), cMat); body.position.y = 0.42 + bodyH * 0.5
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.78, isSuv ? 0.72 : 0.58, isSuv ? 2.85 : 2.15), cMat)
      cab.position.set(0, 0.42 + bodyH + (isSuv ? 0.32 : 0.24), isSuv ? -0.15 : -0.1)
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.44, isSuv ? 2.55 : 1.9), mWindow); glass.position.copy(cab.position)
      const whMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 })
      ;[[-0.96, 1.32], [0.96, 1.32], [-0.96, -1.32], [0.96, -1.32]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12), whMat)
        w.rotation.z = Math.PI * 0.5; w.position.set(wx, 0.36, wz); g.add(w)
      })
      g.add(body, cab, glass); mvGrp.add(g)
    }

    // -------------------------------------------------------------------------
    // LAYER 0 (y = -0.16): Extended Lush Sachse Grass Base (never z-fights interior!)
    // -------------------------------------------------------------------------
    // [V26_STG2E_WIDE_GRASS] Wide meadow grass at y = -0.28 covering all 4 hospital wings + Ranch Rd + Park/School West
    const baseGrass = new THREE.Mesh(new THREE.PlaneGeometry(560, 380), mGrass)
    baseGrass.rotation.x = -Math.PI / 2; baseGrass.position.set(-24, -0.28, 8); baseGrass.frustumCulled = false
    mvGrp.add(baseGrass)

    // -------------------------------------------------------------------------
    // LAYER 1 (yTop = 0.00): ORIENTED MEADOWVIEW / SACHSE STREET SKELETON
    // +X = Straight out of Hospital Main Gate (Real North)
    // +Z = To your RIGHT when stepping out (Real East -> Clearmeadow Ln!)
    // -Z = To your LEFT when stepping out (Real West -> Harvest Bend Ln!)
    // -------------------------------------------------------------------------
    // 1A) MEADOWVIEW LN (Directly straight ahead of Hospital & Parking: x in [61.5..71.5], z in [-86..+49])
    addSlab(10.0, 0.14, 135.0, 66.5, 0.00, -18.5, mConcrete)
    for (let jz = -80; jz <= 44; jz += 7.5) addSlab(9.6, 0.01, 0.09, 66.5, 0.008, jz, mJoint)
    const westCul = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 0.14, 18), mConcrete)
    westCul.position.set(66.5, -0.07, -86.0); mvGrp.add(westCul)

    // [V26_STG2E_CLEARMEADOW_EXT] Butt-joint Clearmeadow Ln cleanly to Ranch Rd east curb at x = -121 (x in [-121..+118], ZERO overlap!)
    addSlab(239.0, 0.14, 10.0, -1.5, 0.00, 54.0, mConcrete)
    for (let jx = -116; jx <= 110; jx += 8.0) addSlab(0.09, 0.01, 9.6, jx, 0.008, 54.0, mJoint)

    // 1C) HARVEST BEND LN (Branching forward +X on your LEFT -Z! z in [-29..-20], x in [71.5..108], curving right toward Clearmeadow!)
    addSlab(36.5, 0.14, 9.0, 89.75, 0.00, -24.5, mConcrete)
    addSlab(7.6, 0.14, 70.0, 104.2, 0.00, 14.0, mConcrete)

    // 1D) CONCRETE SIDE ALLEY (Branching forward +X immediately RIGHT of Opposite House: z in [+11..+16.6], x in [71.5..100])
    addSlab(28.5, 0.14, 5.6, 85.75, 0.00, 13.8, mConcrete)

    // 1E) OUTER SACHSE STREETS (100% consistent rotation!)
    addSlab(8.2, 0.14, 190.0, 122.0, 0.00, 4.0, mConcrete)       // Canyon Crest Dr (Real North = +X)
    addSlab(2.2, 0.08, 58.0, 114.5, 0.012, 10.0, mTrail)         // Canyon Crest Trail
    addSlab(42.0, 0.14, 7.2, 92.5, 0.00, -56.0, mConcrete)       // Forest Ridge Trl (Real NW)
    addSlab(104.0, 0.14, 7.2, 66.0, 0.00, 88.0, mConcrete)       // Graystone Dr (Real NE, behind Clearmeadow East row)
    addAngledRoad(14.0, 88.0, 88.0, 120.0, 7.4, 0.00, mConcrete, false) // Cody Ln (Real NE diagonal)
    // [V26_STG2E_RANCH_RD_CLEAR] Relocate Ranch Rd behind ALL 4 hospital columns (x = -126 -> 16m green buffer behind Col 4, ZERO glitch!)
    addSlab(10.0, 0.14, 152.0, -126.0, 0.00, -17.0, mRanchRd)
    addSlab(0.24, 0.015, 148.0, -126.0, 0.010, -17.0, mYellow)
    addAngledRoad(-126.0, 59.0, -162.0, 128.0, 10.0, 0.00, mRanchRd, true)

    // -------------------------------------------------------------------------
    // LAYER 2 (yTop = 0.025): DARK ASPHALT HOSPITAL PARKING LOT & STRAIGHT DRIVE TO MEADOWVIEW!
    // Step straight out of Main Gate (15, 3) -> Fountain & Parking Lot -> Straight out to Meadowview Ln!
    // -------------------------------------------------------------------------
    // [V26_STG2D_ZERO_OVERLAP_ASPHALT] Strictly butt-jointed asphalt slabs (ZERO coplanar overlap -> ZERO shimmer!)
    addSlab(18.0, 0.12, 34.0, 29.0, 0.025, 22.0, mAsphalt)       // Parking Lot: x=20..38, z=5..39
    for (let pz = 8; pz <= 36; pz += 3.5) {
      addSlab(4.2, 0.016, 0.16, 22.8, 0.048, pz, mStripe)
      addSlab(4.2, 0.016, 0.16, 35.2, 0.048, pz, mStripe)
    }
    addSlab(23.5, 0.12, 7.0, 49.75, 0.025, 31.5, mAsphalt)       // Straight Drive: x=38..61.5 (starts cleanly at x=38!)
    addSlab(6.8, 0.12, 10.0, 29.0, 0.025, 44.0, mAsphalt)        // South Spur: z=39..49 (starts cleanly at z=39!)

    // -------------------------------------------------------------------------
    // LAYER 3 (yTop = 0.045): SEGMENTED SIDEWALKS & CURBS (Never pierce road intersections!)
    // -------------------------------------------------------------------------
    // Meadowview West/Hospital Sidewalk (x = 59.0, split cleanly around Asphalt Drive at z = 28..35)
    addSlab(1.8, 0.10, 108.0, 59.0, 0.045, -26.0, mWalk)         // Front of 2F Porch House, Hero House & Rustic Stone House
    addSlab(1.8, 0.10, 12.8, 59.0, 0.045, 41.6, mWalk)           // Leading right to Clearmeadow corner!
    addSlab(0.32, 0.12, 108.0, 61.35, 0.048, -26.0, mCurb)
    addSlab(0.32, 0.12, 12.8, 61.35, 0.048, 41.6, mCurb)
    // Meadowview Opposite/East Sidewalk (x = 74.0, split cleanly around Harvest Bend z=-29..-20 & Side Alley z=11..16.6)
    addSlab(1.8, 0.10, 54.0, 74.0, 0.045, -56.5, mWalk)          // Left of Harvest Bend
    addSlab(1.8, 0.10, 30.0, 74.0, 0.045, -4.5, mWalk)           // Front of Opposite AC-Side House
    addSlab(1.8, 0.10, 30.5, 74.0, 0.045, 32.5, mWalk)           // Along long cedar fence to Clearmeadow!
    addSlab(0.32, 0.12, 30.0, 71.65, 0.048, -4.5, mCurb)
    addSlab(0.32, 0.12, 30.5, 71.65, 0.048, 32.5, mCurb)
    // Clearmeadow Far/East Sidewalk (z = 60.8, facing Red-Roof Church & residential row!)
    addSlab(164.0, 0.10, 1.8, 31.0, 0.045, 60.8, mWalk)
    addSlab(164.0, 0.12, 0.32, 31.0, 0.048, 59.15, mCurb)

    // -------------------------------------------------------------------------
    // LAYER 4 (yTop = 0.058): HOSPITAL MAIN GATE PLAZA & FOUNTAIN ROUNDABOUT (25.0, 3.0)
    // -------------------------------------------------------------------------
    addSlab(11.5, 0.10, 12.5, 19.5, 0.055, 3.0, mWalk)
    const rbtOuter = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.12, 24), mAsphalt)
    rbtOuter.position.set(25.0, 0.00, 3.0); mvGrp.add(rbtOuter)
    const rbtRim = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.42, 20), mCurb)
    rbtRim.position.set(25.0, 0.24, 3.0); mvGrp.add(rbtRim)
    const rbtWater = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.36, 20), mWater)
    rbtWater.position.set(25.0, 0.30, 3.0); mvGrp.add(rbtWater)
    const rbtSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.46, 1.45, 12), mWhiteTrim)
    rbtSpire.position.set(25.0, 0.92, 3.0); mvGrp.add(rbtSpire)
    const rbtBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.45, 0.34, 14), mWhiteTrim)
    rbtBowl.position.set(25.0, 1.25, 3.0); mvGrp.add(rbtBowl)

    // Backroom Garden Walkway straight from Fountain Plaza (28, 3) -> Hero House backyard -> Parking & Meadowview!
    addSlab(12.0, 0.09, 2.4, 34.5, 0.050, 3.0, mWalk)
    addCozyTree(19.5, -7.5, 0.98, false, false)
    addCozyTree(33.5, -9.5, 1.02, false, true)
    addCozyTree(19.5, 42.0, 1.05, false, true)

    // -------------------------------------------------------------------------
    // HERO STREET VIEW FACADES ALONG MEADOWVIEW LN (ZERO HOUSE NUMBERS!)
    // Exact order from LEFT (-Z, Harvest Bend) -> CENTER -> RIGHT (+Z, Clearmeadow)!
    // -------------------------------------------------------------------------
    const townHomeClickables = []

    // A) CENTER HERO HOUSE (Backroom Sanctuary Gateway — x = 46.5, z = -2.0, facing +X onto Meadowview Ln!)
    const heroHouse = new THREE.Group(); heroHouse.position.set(46.5, 0, -2.0); heroHouse.rotation.y = Math.PI * 0.5
    // Local +Z faces +X (Meadowview Ln); local +X faces -Z (Left/West toward 2F Porch House)!
    const hhBody = new THREE.Mesh(new THREE.BoxGeometry(15.2, 3.6, 10.6), mBrickA); hhBody.position.set(0, 1.8, 0)
    const hhBase = new THREE.Mesh(new THREE.BoxGeometry(15.32, 0.95, 0.25), mLimestone); hhBase.position.set(0, 0.48, 5.26)
    const hhStoneBay = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.62, 0.34), mLimestone); hhStoneBay.position.set(-0.8, 1.81, 5.28)
    const hhTrim = new THREE.Mesh(new THREE.BoxGeometry(7.32, 0.28, 0.40), mBrickB); hhTrim.position.set(-0.8, 3.48, 5.32)
    const hhPorchBox = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 1.4), mLimestone); hhPorchBox.position.set(0.9, 1.8, 5.8)
    const hhPorchVoid = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.85, 1.1), mDarkWood); hhPorchVoid.position.set(0.9, 1.42, 6.02)
    const hhPorchRoof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.7, 4), mRoofGray); hhPorchRoof.position.set(0.9, 4.45, 5.8); hhPorchRoof.rotation.y = Math.PI / 4
    const hhRoofMain = new THREE.Mesh(new THREE.ConeGeometry(11.8, 3.3, 4), mRoofGray); hhRoofMain.position.set(0, 5.25, 0.1); hhRoofMain.rotation.y = Math.PI / 4
    const hhRoofRear = new THREE.Mesh(new THREE.ConeGeometry(7.0, 2.5, 4), mRoofWarm); hhRoofRear.position.set(2.5, 5.85, -2.0); hhRoofRear.rotation.y = Math.PI / 4
    ;[-2.45, 4.35, -5.65].forEach((wx) => {
      const wFrm = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.25, 0.16), mDarkWood); wFrm.position.set(wx, 1.95, 5.44)
      const wGls = new THREE.Mesh(new THREE.BoxGeometry(1.92, 2.02, 0.18), mWindow); wGls.position.set(wx, 1.95, 5.46)
      heroHouse.add(wFrm, wGls)
    })
    const hhLamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.22), mShutter); hhLamp.position.set(2.25, 2.15, 6.55)
    const hhBed = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.36, 1.4), mStoneRing); hhBed.position.set(0, 0.18, 6.15)
    heroHouse.add(hhBody, hhBase, hhStoneBay, hhTrim, hhPorchBox, hhPorchVoid, hhPorchRoof, hhRoofMain, hhRoofRear, hhLamp, hhBed)
    hhBody.userData = { townHomeStub: true }; townHomeClickables.push(hhBody)
    mvGrp.add(heroHouse)
    // 3-Step Front Walkway straight across sidewalk to Meadowview curb (x = 61.5)
    addSlab(1.8, 0.24, 1.7, 54.0, 0.24, -2.9, mWalk)
    addSlab(1.8, 0.18, 1.7, 55.2, 0.16, -2.9, mWalk)
    addSlab(1.8, 0.12, 1.7, 56.4, 0.09, -2.9, mWalk)
    addSlab(4.6, 0.10, 1.7, 59.2, 0.048, -2.9, mWalk)
    // Two signature front shade trees with white stone rings
    addCozyTree(55.4, 2.8, 1.06, true, false)
    addCozyTree(55.4, -7.2, 1.14, true, true)
    ;[-5.2, -0.4, 4.2].forEach((sz) => addShrub(53.0, sz, 0.52))
    // Cedar fence behind Hero House with open garden backroom entry to Fountain Plaza!
    addCedarFence(40.0, -10.5, 40.0, 0.8)
    addCedarFence(40.0, 5.2, 40.0, 8.0)

    // B) LEFT NEIGHBOR (-Z = Real West — 2-Story Twin-Gable Brick + White Column Porch! x = 46.5, z = -22.0)
    const westHouse = new THREE.Group(); westHouse.position.set(46.5, 0, -22.0); westHouse.rotation.y = Math.PI * 0.5
    const wh1 = new THREE.Mesh(new THREE.BoxGeometry(14.8, 3.5, 10.6), mBrickB); wh1.position.set(0, 1.75, 0)
    const wh2 = new THREE.Mesh(new THREE.BoxGeometry(13.8, 3.1, 9.6), mBrickB); wh2.position.set(0, 5.05, -0.3)
    const whRoof = new THREE.Mesh(new THREE.ConeGeometry(11.4, 3.1, 4), mRoofWarm); whRoof.position.set(0, 8.15, -0.3); whRoof.rotation.y = Math.PI / 4
    ;[-3.6, 3.6].forEach((gx) => {
      const gb = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.3, 4), mBrickB); gb.position.set(gx, 7.6, 4.2); gb.rotation.y = Math.PI / 4
      const vent = new THREE.Mesh(new THREE.CircleGeometry(0.42, 10, 0, Math.PI), mWhiteTrim); vent.position.set(gx, 7.35, 5.95)
      const w2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.65, 0.18), mWindow); w2.position.set(gx, 5.15, 4.58)
      const shL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.68, 0.16), mShutter); shL.position.set(gx - 1.38, 5.15, 4.58)
      const shR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.68, 0.16), mShutter); shR.position.set(gx + 1.38, 5.15, 4.58)
      westHouse.add(gb, vent, w2, shL, shR)
    })
    const whPorchRoof = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.42, 3.0), mWhiteTrim); whPorchRoof.position.set(0.6, 3.45, 6.4)
    const whPorchDeck = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.35, 2.9), mWalk); whPorchDeck.position.set(0.6, 0.18, 6.4)
    ;[-4.1, -1.0, 2.1, 5.2].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 0.32), mWhiteTrim); col.position.set(cx, 1.8, 7.65); westHouse.add(col)
    })
    const whRail = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.72, 0.16), mWhiteTrim); whRail.position.set(2.2, 0.72, 7.65)
    const whDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.55, 0.2), mDarkWood); whDoor.position.set(-1.2, 1.45, 5.36)
    westHouse.add(wh1, wh2, whRoof, whPorchRoof, whPorchDeck, whRail, whDoor)
    wh1.userData = { townHomeStub: true }; townHomeClickables.push(wh1)
    mvGrp.add(westHouse)
    addSlab(5.8, 0.10, 1.6, 56.4, 0.048, -20.8, mWalk)
    addCozyTree(55.2, -30.5, 1.12, false, false)
    // Parked Black SUV & Silver Sedan along Meadowview West Curb!
    addParkedCar(62.8, -24.5, 0, '#1e293b', true)
    addParkedCar(62.8, -9.5, 0, '#cbd5e1', false)

    // C) RIGHT NEIGHBOR (+Z = Real East toward Clearmeadow! 1-Story Brick & Rustic Stone + Double Mailbox! x = 46.5, z = +17.5)
    const eastHouse = new THREE.Group(); eastHouse.position.set(46.5, 0, 17.5); eastHouse.rotation.y = Math.PI * 0.5
    const ehBody = new THREE.Mesh(new THREE.BoxGeometry(14.0, 3.6, 10.6), mBrickC); ehBody.position.set(0, 1.8, 0)
    const ehStone = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.62, 0.32), mRusticStn); ehStone.position.set(-0.4, 1.81, 5.26)
    const ehRoof = new THREE.Mesh(new THREE.ConeGeometry(11.2, 3.1, 4), mRoofGray); ehRoof.position.set(0, 5.15, 0); ehRoof.rotation.y = Math.PI / 4
    const ehDoor = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.7, 0.3), mDarkWood); ehDoor.position.set(-1.6, 1.35, 5.36)
    const ehWin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 0.18), mWindow); ehWin.position.set(2.2, 1.9, 5.42)
    eastHouse.add(ehBody, ehStone, ehRoof, ehDoor, ehWin)
    ehBody.userData = { townHomeStub: true }; townHomeClickables.push(ehBody)
    mvGrp.add(eastHouse)
    addSlab(6.0, 0.10, 1.5, 56.2, 0.048, 19.0, mWalk)
    addCozyTree(55.2, 13.5, 1.04, true, true)
    // Shared Brick-Arch Limestone Double Mailbox right on curb between Hero House & Right Neighbor!
    addDoubleMailbox(60.4, 7.6, Math.PI * 0.5)
    addCedarFence(39.8, 9.5, 39.8, 25.8)
    addCedarFence(39.8, 25.8, 54.0, 25.8)

    // -------------------------------------------------------------------------
    // OPPOSITE SIDE OF MEADOWVIEW LN (x = 85..89, facing -X toward Hospital!)
    // -------------------------------------------------------------------------
    // D) DIRECT OPPOSITE HOUSE (Long Brick Side Wall + Upper Cream Siding + 2 Gray AC Units! x = 86.5, z = -2.0)
    const oppHouse = new THREE.Group(); oppHouse.position.set(86.5, 0, -2.0)
    const ohBody = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.8, 16.5), mBrickA); ohBody.position.set(0, 1.9, 0)
    const ohUp = new THREE.Mesh(new THREE.BoxGeometry(10.2, 2.4, 9.6), mCreamSid); ohUp.position.set(0.2, 5.0, -2.2)
    const ohRoof = new THREE.Mesh(new THREE.ConeGeometry(12.0, 3.2, 4), mRoofGray); ohRoof.position.set(0, 7.6, -1.0); ohRoof.rotation.y = Math.PI / 4
    ;[-2.4, 2.2].forEach((wz) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, 0.95), mWindow); sw.position.set(-5.84, 2.15, wz); oppHouse.add(sw)
    })
    const ac1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.12, 0.95), mAcMetal); ac1.position.set(-6.35, 0.56, -0.5)
    const ac2 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.76), mAcMetal); ac2.position.set(-6.30, 0.44, 0.65)
    oppHouse.add(ohBody, ohUp, ohRoof, ac1, ac2)
    ohBody.userData = { townHomeStub: true }; townHomeClickables.push(ohBody)
    mvGrp.add(oppHouse)
    // Concrete Side Alley (+Z = 13.8) bordered by LONG BROWN CEDAR FENCE running RIGHT (+Z) all the way to Clearmeadow Ln!
    addCedarFence(80.0, 10.2, 100.0, 10.2)
    addCedarFence(77.2, 17.5, 100.0, 17.5)
    addCedarFence(77.2, 17.5, 77.2, 46.0)
    addCozyTree(83.5, 26.0, 1.12, false, false)
    addCozyTree(85.0, 37.5, 1.05, false, true)
    addCozyTree(82.0, -12.5, 1.16, false, false)

    // E) HARVEST BEND LN T-INTERSECTION (TO YOUR LEFT -Z! Hydrant on near-left corner, Blue Signs + STOP + 3-Gable Corner House on far-left!)
    addFireHydrant(72.6, -18.8)
    addBlueStreetSign(73.2, -31.0, 'Harvest Bend Ln', 'Meadowview Ln', true, 0)
    const hbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 6.2, 8), mPole)
    hbPole.position.set(74.8, 3.1, -32.6); mvGrp.add(hbPole)

    const cornerHouse = new THREE.Group(); cornerHouse.position.set(89.0, 0, -40.5); cornerHouse.rotation.y = -Math.PI * 0.5
    const ch1 = new THREE.Mesh(new THREE.BoxGeometry(15.0, 3.6, 11.2), mBrickC); ch1.position.set(0, 1.8, 0)
    const chStone = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.64, 0.34), mRusticStn); chStone.position.set(-0.5, 1.82, 5.56)
    const ch2 = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.0, 8.6), mBrickC); ch2.position.set(0.5, 5.0, -0.4)
    const chRoofMain = new THREE.Mesh(new THREE.ConeGeometry(10.6, 3.2, 4), mRoofGray); chRoofMain.position.set(0, 8.0, -0.4); chRoofMain.rotation.y = Math.PI / 4
    ;[[-5.2, 4.4, 4.0, 2.9], [-0.2, 7.2, 4.0, 2.8], [5.4, 4.3, 3.8, 2.7]].forEach(([gx, gy, gz, rad]) => {
      const gbl = new THREE.Mesh(new THREE.ConeGeometry(rad, 2.2, 4), mBrickC); gbl.position.set(gx, gy, gz); gbl.rotation.y = Math.PI / 4
      cornerHouse.add(gbl)
    })
    const chEntry = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.75, 0.36), mDarkWood); chEntry.position.set(-0.5, 1.38, 5.66)
    const chUpWin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 0.2), mWindow); chUpWin.position.set(-0.5, 5.3, 3.98)
    cornerHouse.add(ch1, chStone, ch2, chRoofMain, chEntry, chUpWin)
    ch1.userData = { townHomeStub: true }; townHomeClickables.push(ch1)
    mvGrp.add(cornerHouse)
    addCedarFence(81.5, -31.8, 102.0, -31.8)
    addCozyTree(79.5, -34.5, 1.15, true, false)

    // F) CLEARMEADOW LN T-INTERSECTION (TO YOUR RIGHT +Z!) — EXACT MATCH TO STREET VIEW PHOTO!
    // Blue "Meadowview Ln / Clearmeadow Ln" + Red STOP sign sits right on the NEAR-RIGHT corner (60.2, 48.0)!
    // [V26_STG2D_SWAP_CLEARMEADOW_SIGN] Clearmeadow Ln is the road crossing in front of player; Meadowview Ln is the road player walks on!
    addBlueStreetSign(60.2, 47.8, 'Clearmeadow Ln', 'Meadowview Ln', true, Math.PI)
    addCozyTree(55.5, 44.5, 1.15, false, false)
    addCozyTree(48.0, 44.8, 1.05, false, true)
    // Passing silver SUV on Clearmeadow Ln (seen in Street View photo)
    addParkedCar(67.5, 54.5, Math.PI * 0.5, '#94a3b8', true)

    // RED-ROOF COMMUNITY CHURCH ON EAST SIDE OF CLEARMEADOW LN (z = +70.5, facing -Z = Real West onto Clearmeadow Ln, between N & S brick houses!)
    const chapelGrp = new THREE.Group(); chapelGrp.position.set(16.0, 0, 70.5); chapelGrp.rotation.y = Math.PI
    const cpHall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.6, 13.6), mCreamSid); cpHall.position.y = 2.3
    const cpRoof = new THREE.Mesh(new THREE.ConeGeometry(9.8, 3.6, 4), mRoofRed); cpRoof.position.y = 6.4; cpRoof.rotation.y = Math.PI / 4
    const cpSteep = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.4, 2.2), mCreamSid); cpSteep.position.set(0, 7.6, 4.2)
    const cpSpire = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.6, 4), mRoofRed); cpSpire.position.set(0, 10.6, 4.2); cpSpire.rotation.y = Math.PI / 4
    const cpDoor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 0.2), mDarkWood); cpDoor.position.set(0, 1.4, 6.86)
    const cpSign = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.05, 0.16), new THREE.MeshBasicMaterial({ map: makeSignTexture('Clearmeadow Chapel', 'Community Church', '#7f1d1d', '#fef3c7') }))
    cpSign.position.set(-3.4, 1.2, 8.6)
    chapelGrp.add(cpHall, cpRoof, cpSteep, cpSpire, cpDoor, cpSign)
    mvGrp.add(chapelGrp)
    addSlab(3.0, 0.09, 8.5, 16.0, 0.048, 65.5, mWalk)  // Front walk straight to Clearmeadow sidewalk
    addSlab(4.2, 0.08, 8.5, 20.2, 0.042, 65.5, mWalk)  // Driveway to Clearmeadow curb

    // -------------------------------------------------------------------------
    // VARIED WOODBRIDGE NEIGHBORHOOD HOMES (Outer Blocks — ZERO HOUSE NUMBERS!)
    // -------------------------------------------------------------------------
    const brickSet = [mBrickA, mBrickB, mBrickC, mBrickD]
    const roofSet = [mRoofGray, mRoofWarm, mRoofDark]
    function addWoodbridgeHome(x, z, rotY, seed) {
      const hg = new THREE.Group(); hg.position.set(x, 0, z); hg.rotation.y = rotY
      const w = 9.4 + (seed % 3) * 1.4, d = 9.2 + ((seed + 1) % 3) * 1.2
      const twoF = seed % 3 !== 0
      const bM = brickSet[seed % brickSet.length], rM = roofSet[seed % roofSet.length]
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(w, 3.5, d), bM); b1.position.y = 1.75; hg.add(b1)
      if (twoF) {
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 2.5, d * 0.76), seed % 2 === 0 ? mCreamSid : bM)
        b2.position.set(0, 4.75, -0.3)
        const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.74, 2.7, 4), rM); rf.position.set(0, 7.3, -0.3); rf.rotation.y = Math.PI / 4
        hg.add(b2, rf)
      } else {
        const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 2.4, 4), rM); rf.position.set(0, 4.7, 0); rf.rotation.y = Math.PI / 4
        hg.add(rf)
      }
      const dr = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.18), mDarkWood); dr.position.set(-w * 0.2, 1.15, d * 0.5 + 0.08)
      const gr = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 0.16), mWhiteTrim); gr.position.set(w * 0.22, 1.12, d * 0.5 + 0.08)
      hg.add(dr, gr)
      b1.userData = { townHomeStub: true }; townHomeClickables.push(b1)
      mvGrp.add(hg)
    }
    ;[
      // Meadowview Left (-Z) extension
      [46.5, -44, Math.PI * 0.5, 1], [46.5, -64, Math.PI * 0.5, 2], [86, -68, -Math.PI * 0.5, 3],
      // Forward (+X) blocks along Harvest Bend & Canyon Crest
      [134, -22, -Math.PI * 0.5, 4], [134, 4, -Math.PI * 0.5, 5], [134, 30, -Math.PI * 0.5, 6], [92, 32, -Math.PI * 0.5, 7],
      // East (+Z) side of Clearmeadow Ln — flanking the Red-Roof Church on BOTH sides + visible straight ahead at T-junction!
      [-28, 70.5, Math.PI, 8], [-6, 70.5, Math.PI, 9],
      [38, 70.5, Math.PI, 10], [64, 70.5, Math.PI, 11], [86, 70.5, Math.PI, 12],
      // Graystone Dr NE blocks
      [56, 102, Math.PI, 13], [80, 102, Math.PI, 14],
    ].forEach(([hx, hz, ry, sd]) => addWoodbridgeHome(hx, hz, ry, sd))

    // -------------------------------------------------------------------------
    // OUTER SACHSE LANDMARKS (100% Consistent Orientation!)
    // -------------------------------------------------------------------------
    // 1) WOODBRIDGE POOL / BULLETIN BOARD 1 (Real NE -> Forward-Right: x = 104, z = 96)
    const poolGrp = new THREE.Group(); poolGrp.position.set(104, 0, 96)
    addSlab(16, 0.14, 22, 0, 0.06, 0, mWalk, poolGrp)
    addSlab(9.2, 0.16, 15, 0, 0.08, -1.2, mPoolWater, poolGrp)
    const pPav = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 5.2), mCreamSid); pPav.position.set(-4.0, 1.6, 7.6)
    const pRf = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.8, 4), new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.6 })); pRf.position.set(-4.0, 4.1, 7.6); pRf.rotation.y = Math.PI / 4
    const pSign = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.1, 0.16), new THREE.MeshBasicMaterial({ map: makeSignTexture('Woodbridge Pool', 'Bulletin Board 1', '#0369a1', '#ffffff') }))
    pSign.position.set(-7.6, 2.2, -2); pSign.rotation.y = -Math.PI * 0.5
    poolGrp.add(pPav, pRf, pSign); mvGrp.add(poolGrp)

    // [V26_STG2E_LANDMARKS_CLEAR] Push Montessori (x = -148) & J.K. Sachse Park (x = -156) cleanly West of Ranch Rd (-131 curb)!
    const montGrp = new THREE.Group(); montGrp.position.set(-148, 0, 18)
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(12, 4.2, 21), new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.78 })); mBody.position.y = 2.1
    const mRf = new THREE.Mesh(new THREE.BoxGeometry(12.8, 1.0, 21.8), mRoofAmber); mRf.position.y = 4.7
    const mSign = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.25, 0.18), new THREE.MeshBasicMaterial({ map: makeSignTexture('Woodbridge Montessori', 'Academy of Sachse', '#b45309', '#ffffff') }))
    mSign.position.set(7.2, 2.4, 0); mSign.rotation.y = Math.PI * 0.5
    montGrp.add(mBody, mRf, mSign); mvGrp.add(montGrp)

    const parkGrp = new THREE.Group(); parkGrp.position.set(-156, 0, -36)
    addSlab(32, 0.10, 48, 0, 0.03, 0, mParkGrass, parkGrp)
    const pRing = new THREE.Mesh(new THREE.RingGeometry(9.5, 11.4, 24), mTrail); pRing.rotation.x = -Math.PI / 2; pRing.position.y = 0.07
    const pGaz = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.4, 8), mWalk); pGaz.position.y = 0.2
    const pGazRf = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.0, 8), new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.7 })); pGazRf.position.y = 3.4
    const pkSign = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.2, 0.18), new THREE.MeshBasicMaterial({ map: makeSignTexture('J.K. Sachse Park', 'Community Green & Trail', '#166534', '#fef08a') }))
    pkSign.position.set(14.5, 2.3, 0); pkSign.rotation.y = Math.PI * 0.5
    parkGrp.add(pRing, pGaz, pGazRf, pkSign); mvGrp.add(parkGrp)

    // Outer Street Signs (0 block numbers!)
    // [V26_STG2E_TREES_SIGN_CLEAR] Move Ranch Rd sign (-117) & West trees (-115 / -136 / -164) completely clear of all 4 hospital columns!
    addBlueStreetSign(-117, 22, 'Ranch Rd', '', false, Math.PI * 0.5)
    addBlueStreetSign(117, 2, 'Canyon Crest Dr', '', false, -Math.PI * 0.5)
    addBlueStreetSign(60, 82, 'Graystone Dr', '', false, 0)

    ;[
      [55, -52], [55, -38], [36, 44], [12, 44], [-18, 44],
      [42, 62], [4, 62], [-20, 62], [72, 62],
      [-115, -42], [-115, -12], [-115, 18], [-136, -54], [-164, -24], [88, 92],
    ].forEach(([tx, tz], k) => addCozyTree(tx, tz, 1.05 + (k % 3) * 0.14, false, k % 2 === 1))

    mvGrp.traverse((o) => { if (o && o.isMesh) o.frustumCulled = false })
    outdoorGroup.add(mvGrp)
    if (typeof window !== 'undefined') window.__sachseTownHomeMeshesStg1 = townHomeClickables

    // -------------------------------------------------------------------------
    // PRESERVED STORY WOODEN BARRIERS (Lv.1 locks, zero geometry removal!)
    // -------------------------------------------------------------------------
    const storyBarriersGroup = new THREE.Group()
    storyBarriersGroup.name = 'kevin-story-barriers-stg1'
    const woodRailMat = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.78 })
    const woodPostMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 })
    const storyBarrierSpecs = [
      { id: 'gym', reqLvl: 2, x: 0, z: -27.2, w: 6.4, rotY: 0, vi1: 'Khu Mở Rộng Cấp 2', vi2: 'Kevin chờ vốn đầu tư (120 XP)', en1: 'Lv.2 Expansion Wing', en2: 'Kevin awaits funding (120 XP)' },
      { id: 'west_kids', reqLvl: 2, x: -14.6, z: 3.8, w: 5.4, rotY: Math.PI * 0.5, vi1: 'Khu Tiện Ích Cấp 2', vi2: 'Mở cùng vốn đầu tư (120 XP)', en1: 'Lv.2 Community Wing', en2: 'Opens with Lv.2 funding' },
      { id: 'west_er', reqLvl: 2, x: -14.6, z: 18.0, w: 5.4, rotY: Math.PI * 0.5, vi1: 'Khu Hỗ Trợ Cấp 2', vi2: 'Giúp việc nhỏ từ Cấp 2', en1: 'Lv.2 Helper Wing', en2: 'Unlocks at Lv.2 (120 XP)' },
      { id: 'west_surg', reqLvl: 3, x: -14.6, z: 38.0, w: 5.4, rotY: Math.PI * 0.5, vi1: 'Khu Chuyên Khoa Cấp 3', vi2: 'Đồng nghiệp Kevin tới tiếp sức', en1: 'Lv.3 Specialty Wing', en2: 'Colleagues join at Lv.3' },
    ]
    const storyBarrierNodes = []
    storyBarrierSpecs.forEach((b) => {
      const bg = new THREE.Group(); bg.position.set(b.x, 0, b.z); bg.rotation.y = b.rotY
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.24), woodPostMat); pL.position.set(-b.w * 0.45, 0.68, 0)
      const pR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.24), woodPostMat); pR.position.set(b.w * 0.45, 0.68, 0)
      const bar1 = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.16, 0.14), woodRailMat); bar1.position.set(0, 0.95, 0)
      const bar2 = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.14, 0.12), woodRailMat); bar2.position.set(0, 0.48, 0)
      const signMesh = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 0.14), new THREE.MeshBasicMaterial({ map: makeSignTexture(b.vi1, b.vi2, '#78350f', '#fef3c7') }))
      signMesh.position.set(0, 1.55, 0)
      bg.add(pL, pR, bar1, bar2, signMesh)
      storyBarriersGroup.add(bg)
      storyBarrierNodes.push({ ...b, group: bg, signMesh })
    })
    floor1Group.add(storyBarriersGroup)

    // -------------------------------------------------------------------------
    // PRESERVED 3D DR. KEVIN AVATAR IN MAIN LOBBY (-4.2, -1.6)
    // -------------------------------------------------------------------------
    const kevinGroup = new THREE.Group()
    kevinGroup.position.set(-4.2, 0, -1.6); kevinGroup.rotation.y = 0.28
    const kvCoatMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.65 })
    const kvTealMat = new THREE.MeshStandardMaterial({ color: '#0f766e', roughness: 0.6 })
    const kvSkinMat = new THREE.MeshStandardMaterial({ color: '#f3d2b3', roughness: 0.7 })
    const kvHairMat = new THREE.MeshStandardMaterial({ color: '#3b2f2f', roughness: 0.85 })
    const kvPantsMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.75 })
    const kvDarkMat = new THREE.MeshBasicMaterial({ color: '#1e293b' })
    const kvShadow = new THREE.Mesh(new THREE.CircleGeometry(0.45, 16), new THREE.MeshBasicMaterial({ color: '#0f172a', transparent: true, opacity: 0.18, depthWrite: false }))
    kvShadow.rotation.x = -Math.PI / 2; kvShadow.position.y = 0.02
    const kvLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.68, 10), kvPantsMat); kvLegs.position.y = 0.34
    const kvCoat = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.82, 12), kvCoatMat); kvCoat.position.y = 1.04
    const kvShirt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.08), kvTealMat); kvShirt.position.set(0, 1.08, 0.24)
    const kvHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), kvSkinMat); kvHead.position.y = 1.66
    const kvHair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), kvHairMat); kvHair.position.y = 1.70
    const kvEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), kvDarkMat); kvEyeL.position.set(-0.08, 1.68, 0.23)
    const kvEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), kvDarkMat); kvEyeR.position.set(0.08, 1.68, 0.23)
    const kvArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.58, 8), kvCoatMat); kvArmL.position.set(-0.34, 1.08, 0); kvArmL.rotation.z = 0.14
    const kvArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.58, 8), kvCoatMat); kvArmR.position.set(0.36, 1.24, 0.08); kvArmR.rotation.z = -0.68
    const kvHit = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.2, 10), new THREE.MeshBasicMaterial({ visible: false }))
    kvHit.position.y = 1.1
    const kvTagMat = new THREE.SpriteMaterial({ map: makeSignTexture('🩺 BS. Kevin', '', '#f0fdfa', '#0f766e'), transparent: true, depthWrite: false, alphaTest: 0.06 })
    const kvTagSprite = new THREE.Sprite(kvTagMat); kvTagSprite.position.set(0, 2.28, 0); kvTagSprite.scale.set(2.2, 0.52, 1)
    kevinGroup.add(kvShadow, kvLegs, kvCoat, kvShirt, kvHead, kvHair, kvEyeL, kvEyeR, kvArmL, kvArmR, kvHit, kvTagSprite)
    kevinGroup.traverse((o) => { if (o) o.userData = { ...(o.userData || {}), isKevinNpcStg1: true } })
    floor1Group.add(kevinGroup)
    if (typeof window !== 'undefined') {
      window.__kevinNpcStg1 = {
        group: kevinGroup,
        nameTag: { sprite: kvTagSprite },
        setLang(lang) {
          kvTagMat.map = makeSignTexture(lang === 'vi' ? '🩺 BS. Kevin' : '🩺 Dr. Kevin', '', '#f0fdfa', '#0f766e')
          kvTagMat.needsUpdate = true
        },
      }
      window.__syncStoryBarriersStg1 = function (lvl, lang) {
        const L = Math.max(1, Number(lvl || 1))
        const isVi = lang === 'vi'
        storyBarrierNodes.forEach((n) => {
          n.group.visible = L < n.reqLvl
          if (n.signMesh?.material) {
            const key = isVi ? n.vi1 : n.en1
            if (n._lastLangKey !== key) {
              n._lastLangKey = key
              n.signMesh.material.map = makeSignTexture(isVi ? n.vi1 : n.en1, isVi ? n.vi2 : n.en2, '#78350f', '#fef3c7')
              n.signMesh.material.needsUpdate = true
            }
          }
        })
      }
    }
  }
  floor1Group.add(outdoorGroup)

  function addElevatorAt(parentGroup, floorNum) {
    const eg = new THREE.Group()
    eg.position.set(-14.2, 0, 8.2)
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 2.8), new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.55, roughness: 0.35 }))
    frame.position.y = 1.8; frame.userData = { interact: 'elevator' }
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.75, 1.05), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.65, roughness: 0.25 }))
    doorL.position.set(0.56, 1.38, -0.56); doorL.userData = { interact: 'elevator' }
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.75, 1.05), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.65, roughness: 0.25 }))
    doorR.position.set(0.56, 1.38, 0.56); doorR.userData = { interact: 'elevator' }
    const eSign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 0.72),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(`Elevator · ${floorNum}F`, '', '#1e293b', '#ffd166') })
    )
    eSign.position.set(0.62, 3.2, 0); eSign.rotation.y = Math.PI / 2; eSign.userData = { interact: 'elevator' }
    const eRing = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.15, 28), new THREE.MeshBasicMaterial({ color: '#ffd166', side: THREE.DoubleSide }))
    eRing.rotation.x = -Math.PI / 2; eRing.position.set(1.3, 0.04, 0)
    eg.add(frame, doorL, doorR, eSign, eRing)
    parentGroup.add(eg)
    clickablesByFloor[floorNum].push(frame, doorL, doorR, eSign)
  }
  addElevatorAt(floor1Group, 1)

  const previewStandGroup = new THREE.Group()
  previewStandGroup.position.set(4.5, 0, 25.4)
  const standPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.3, 0.18), trimMat); standPost.position.y = 0.65
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.9), darkMat); standBase.position.y = 0.06
  const standFrame = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.55, 0.12), trimMat); standFrame.position.set(0, 1.75, 0)
  const previewBoardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.55, 1.35),
    new THREE.MeshBasicMaterial({ map: makeChalkboardMenuTexture(null) })
  )
  previewBoardMesh.position.set(0, 1.75, -0.07); previewBoardMesh.rotation.y = Math.PI
  previewBoardMesh.userData = { interact: 'canteen_preview' }
  previewStandGroup.add(standPost, standBase, standFrame, previewBoardMesh)
  floor1Group.add(previewStandGroup)
  clickablesByFloor[1].push(previewBoardMesh)

  // =========================================================================
  // V13 FLOOR 2 (2F): SAME HALLWAY + LEFT/RIGHT PRIVATE ROOMS + NORTH X-RAY & CT + STAFF NPCs AT EVERY MACHINE!
  // =========================================================================
  ;[-36, -17.5, 1.5].forEach((lz) => {
    const pt = new THREE.PointLight('#f4f9ff', 0.55, 38); pt.position.set(0, 7.0, lz); floor2Group.add(pt)
  })
  const f2NorthWall = new THREE.Mesh(new THREE.BoxGeometry(30.4, 5.4, 0.45), wallMat); f2NorthWall.position.set(0, 2.7, -44.0)
  const f2SouthWall = new THREE.Mesh(new THREE.BoxGeometry(30.4, 5.4, 0.45), wallMat); f2SouthWall.position.set(0, 2.7, 10.0)
  const f2LeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.4, 54.4), wallMat); f2LeftWall.position.set(-15, 2.7, -17.0)
  const f2RightWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.4, 54.4), wallMat); f2RightWall.position.set(15, 2.7, -17.0)
  const f2Floor = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 54.0),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#edf2f7', '#d8e2ec', '#e7eef5', 16, 26), roughness: 0.82 })
  )
  f2Floor.position.set(0, -0.15, -17.0); f2Floor.name = 'walkable-f2'
  const f2HallRunner = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.03, 21.0), new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.9 }))
  f2HallRunner.position.set(0, 0.02, -17.5); f2HallRunner.name = 'walkable-f2'
  floor2Group.add(f2NorthWall, f2SouthWall, f2LeftWall, f2RightWall, f2Floor, f2HallRunner)
  walkableByFloor[2].push(f2Floor, f2HallRunner)
  addElevatorAt(floor2Group, 2)
  addBench(floor2Group, -4.0, 2.5); addBench(floor2Group, 4.0, 2.5)
  addPlant(floor2Group, -13.4, -5.0); addPlant(floor2Group, 13.4, -5.0); addPlant(floor2Group, 13.4, 8.2)

  // Lobby <-> Hallway Wall at z = -7.0 & Hallway <-> X-Ray Wall at z = -28.0
  const f2LobL = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.4, 0.16), divWallMat); f2LobL.position.set(-9.2, 2.2, -7.0)
  const f2LobR = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.4, 0.16), divWallMat); f2LobR.position.set(9.2, 2.2, -7.0)
  const f2LobT = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.6, 0.4), wallMat); f2LobT.position.set(0, 4.2, -7.0)
  const f2HallSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 0.8),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('2F Labs', '', '#1e3a5f', '#ffffff') })
  )
  f2HallSign.position.set(0, 4.0, -6.75)

  const f2WallL = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.2, 0.16), divWallMat); f2WallL.position.set(-9.2, 2.1, -28.0)
  const f2WallR = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.2, 0.16), divWallMat); f2WallR.position.set(9.2, 2.1, -28.0)
  const f2Transom = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.4, 0.42), wallMat); f2Transom.position.set(0, 4.0, -28.0)
  const f2RadSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 0.9),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('X-Ray', '', '#1b3a57', '#ffffff') })
  )
  f2RadSign.position.set(0, 4.0, -27.75)
  floor2Group.add(f2LobL, f2LobR, f2LobT, f2HallSign, f2WallL, f2WallR, f2Transom, f2RadSign)

  // Left & Right Private Room Walls on Floor 2 matching Floor 1!
  ;[-14.0, -21.0].forEach((wz) => {
    const wL = new THREE.Mesh(new THREE.BoxGeometry(11.4, 4.0, 0.14), divWallMat); wL.position.set(-9.3, 2.0, wz)
    const wR = new THREE.Mesh(new THREE.BoxGeometry(11.4, 4.0, 0.14), divWallMat); wR.position.set(9.3, 2.0, wz)
    floor2Group.add(wL, wR)
  })
  hallSegZ.forEach(([z1, z2]) => {
    const len = Math.abs(z1 - z2), mid = (z1 + z2) / 2
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.0, len), divWallMat); pL.position.set(-3.6, 2.0, mid)
    const pR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.0, len), divWallMat); pR.position.set(3.6, 2.0, mid)
    floor2Group.add(pL, pR)
  })

  // 2F Hallway Welcome Nurse NPC
  const f2Nurse = createAvatar('#ec4899', '👩‍⚕️ Nurse Ava (2F)', 'nurse', { interact: 'nurse_help' })
  f2Nurse.group.position.set(2.2, 0, -4.2); f2Nurse.group.rotation.y = -0.3
  f2Nurse.body.userData = { interact: 'nurse_help' }; f2Nurse.head.userData = { interact: 'nurse_help' }
  floor2Group.add(f2Nurse.group); clickablesByFloor[2].push(f2Nurse.hitBox, f2Nurse.body, f2Nurse.head, f2Nurse.nameTag.sprite)

  // North Radiology Room (z = -44..-28): 3D CT Scanner + X-Ray Lightbox + Dr. Ray Staff NPC!
  const ctGroup = new THREE.Group(); ctGroup.position.set(0, 0, -36.5)
  const ctRing = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.55, 16, 32), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 }))
  ctRing.position.set(0, 2.1, -1.2)
  const ctGlow = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.08, 10, 28), new THREE.MeshBasicMaterial({ color: '#38bdf8' }))
  ctGlow.position.set(0, 2.1, -0.75)
  const ctTable = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 3.4), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5 }))
  ctTable.position.set(0, 0.65, 1.0)
  const ctHit = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.8, 5.2), new THREE.MeshBasicMaterial({ visible: false }))
  ctHit.position.set(0, 1.9, 0); ctHit.userData = { interact: 'floor2_task', taskId: 'xray' }
  ctGroup.add(ctRing, ctGlow, ctTable, ctHit)

  const drRay = createAvatar('#2b5876', '📸 Dr. Ray (X-Ray)', 'doctor')
  drRay.group.position.set(3.2, 0, -35.8); drRay.group.rotation.y = -0.55
  drRay.body.userData = { interact: 'floor2_task', taskId: 'xray' }; drRay.head.userData = { interact: 'floor2_task', taskId: 'xray' }
  floor2Group.add(ctGroup, drRay.group)
  clickablesByFloor[2].push(ctHit, drRay.body, drRay.head)

  const xrCanvas = document.createElement('canvas'); xrCanvas.width = 256; xrCanvas.height = 256
  const xctx = xrCanvas.getContext('2d')
  xctx.fillStyle = '#0c1929'; xctx.fillRect(0, 0, 256, 256)
  xctx.strokeStyle = '#93c5fd'; xctx.lineWidth = 6
  xctx.beginPath(); xctx.moveTo(128, 36); xctx.lineTo(128, 210); xctx.stroke()
  for (let r = 0; r < 6; r++) {
    xctx.beginPath(); xctx.ellipse(128, 66 + r * 22, 58 - r * 3, 14, 0, 0, Math.PI * 2); xctx.stroke()
  }
  const xrTex = new THREE.CanvasTexture(xrCanvas); xrTex.colorSpace = THREE.SRGBColorSpace
  const xrBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), new THREE.MeshBasicMaterial({ map: xrTex }))
  xrBoard.position.set(-7.5, 2.6, -43.5); xrBoard.userData = { interact: 'floor2_task', taskId: 'xray' }
  const xrTag = makeTextSprite('📸 X-RAY & CT (+25 XP)', 'rgba(27,58,87,0.94)', '#bae6fd', 0.44)
  xrTag.sprite.position.set(0, 4.3, -36.5)
  floor2Group.add(xrBoard, xrTag.sprite)
  clickablesByFloor[2].push(xrBoard)

  // 5 Open Diagnostic Rooms Left & Right of 2F Hallway — EACH STAFFED BY A DEDICATED NURSE OR DOCTOR NPC!
  // [V26_1B_F2_LABELS_REF]
  const f2TaskVisualsV261B = []
  FLOOR2_TASKS_6.filter((tk) => tk.id !== 'xray').forEach((tk) => {
    const isLeft = tk.side === 'left'
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.68),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(`${tk.tagEn}`, '', tk.color, '#ffffff') })
    )
    sign.position.set(isLeft ? tk.doorX + 0.2 : tk.doorX - 0.2, 3.65, tk.doorZ)
    sign.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2

    const station = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 2.8), new THREE.MeshStandardMaterial({ color: tk.color, roughness: 0.55 }))
    station.position.set(tk.x, 0.525, tk.z); station.userData = { interact: 'floor2_task', taskId: tk.id }
    const prop = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 1.0), new THREE.MeshStandardMaterial({ color: '#f8fafc', emissive: tk.color, emissiveIntensity: 0.28 }))
    prop.position.set(tk.x, 1.38, tk.z); prop.userData = { interact: 'floor2_task', taskId: tk.id }
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.22, 24), new THREE.MeshBasicMaterial({ color: tk.color, side: THREE.DoubleSide }))
    ring.rotation.x = -Math.PI / 2; ring.position.set(isLeft ? tk.x + 1.8 : tk.x - 1.8, 0.04, tk.z)

    // Dedicated Nurse or Doctor NPC staffing THIS exact room!
    const staffAv = createAvatar(tk.color, `${tk.icon} ${tk.staffName}`, tk.staffRole || 'nurse')
    staffAv.group.position.set(isLeft ? tk.x - 1.25 : tk.x + 1.25, 0, tk.z)
    staffAv.group.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2
    staffAv.body.userData = { interact: 'floor2_task', taskId: tk.id }
    staffAv.head.userData = { interact: 'floor2_task', taskId: tk.id }

    const lbl = makeTextSprite(`${tk.icon} ${tk.tagEn} (+${tk.xp} XP)`, 'rgba(31,26,23,0.9)', '#ffd166', 0.36)
    lbl.sprite.position.set(tk.x, 2.45, tk.z)

    f2TaskVisualsV261B.push({ tk, sign, lbl, staffAv })
    floor2Group.add(sign, station, prop, ring, staffAv.group, lbl.sprite)
    clickablesByFloor[2].push(station, prop, staffAv.body, staffAv.head)
  })

  // Scattered Helpful Nurse NPCs on 1F ER Ward (2 Patrol Nurses), 3F Chapel & 4F Rooftop!
  const erNurse1 = createAvatar('#f472b6', '👩‍⚕️ Nurse Bella (ER)', 'nurse')
  erNurse1.group.position.set(-3.5, 0, 18.5); erNurse1.body.userData = { interact: 'nurse_help' }; erNurse1.head.userData = { interact: 'nurse_help' }
  const erNurse2 = createAvatar('#38bdf8', '👩‍⚕️ Nurse Nina (ER)', 'nurse')
  erNurse2.group.position.set(5.5, 0, 18.5); erNurse2.body.userData = { interact: 'nurse_help' }; erNurse2.head.userData = { interact: 'nurse_help' }
  floor1Group.add(erNurse1.group, erNurse2.group)
  erNurse1.hitBox.userData = { interact: 'nurse_help' }; erNurse1.nameTag.sprite.userData = { interact: 'nurse_help' }
  erNurse2.hitBox.userData = { interact: 'nurse_help' }; erNurse2.nameTag.sprite.userData = { interact: 'nurse_help' }
  clickablesByFloor[1].push(erNurse1.hitBox, erNurse1.body, erNurse1.head, erNurse1.nameTag.sprite, erNurse2.hitBox, erNurse2.body, erNurse2.head, erNurse2.nameTag.sprite)

  // =========================================================================
  // V12 FLOOR 3 (TẦNG 3): SUNNYCARE PRAYER CHAPEL (CROSS, JESUS STATUE, 6 PEWS, 24H ANONYMOUS PRAYERS!)
  // =========================================================================
  const chapelLight1 = new THREE.PointLight('#ffdca8', 1.1, 34); chapelLight1.position.set(0, 6.2, -10.0)
  const chapelLight2 = new THREE.PointLight('#ffecd1', 0.75, 32); chapelLight2.position.set(0, 6.2, 2.0)
  floor3Group.add(chapelLight1, chapelLight2)

  const chFloor = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 28.0),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#d9c2a3', '#c2a680', '#d2b896', 14, 14), roughness: 0.88 })
  )
  chFloor.position.set(0, -0.15, -3.0); chFloor.name = 'walkable-f3'
  const chCarpet = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.04, 21.0), new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.96 }))
  chCarpet.position.set(0, 0.02, -1.5); chCarpet.name = 'walkable-f3'
  const chWallN = new THREE.Mesh(new THREE.BoxGeometry(30.4, 6.5, 0.45), new THREE.MeshStandardMaterial({ color: '#f5efe6', roughness: 0.92 })); chWallN.position.set(0, 3.25, -16.5)
  const chWallS = new THREE.Mesh(new THREE.BoxGeometry(30.4, 6.5, 0.45), new THREE.MeshStandardMaterial({ color: '#f5efe6', roughness: 0.92 })); chWallS.position.set(0, 3.25, 10.5)
  const chWallL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.5, 27.4), new THREE.MeshStandardMaterial({ color: '#f5efe6', roughness: 0.92 })); chWallL.position.set(-15, 3.25, -3.0)
  const chWallR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.5, 27.4), new THREE.MeshStandardMaterial({ color: '#f5efe6', roughness: 0.92 })); chWallR.position.set(15, 3.25, -3.0)
  floor3Group.add(chFloor, chCarpet, chWallN, chWallS, chWallL, chWallR)
  walkableByFloor[3].push(chFloor, chCarpet)
  addElevatorAt(floor3Group, 3)

  ;[-10, -3, 4].forEach((wz, idx) => {
    const sgCol = ['#f59e0b', '#38bdf8', '#a855f7'][idx % 3]
    const winMat = new THREE.MeshBasicMaterial({ color: sgCol, transparent: true, opacity: 0.62 })
    const wL = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.8), winMat); wL.position.set(-14.72, 3.4, wz); wL.rotation.y = Math.PI / 2
    const wR = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.8), winMat); wR.position.set(14.72, 3.4, wz); wR.rotation.y = -Math.PI / 2
    floor3Group.add(wL, wR)
  })

  const dais = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.45, 5.2), new THREE.MeshStandardMaterial({ color: '#efe5d6', roughness: 0.85 }))
  dais.position.set(0, 0.225, -13.4)
  const altar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.65 }))
  altar.position.set(0, 0.95, -11.9); altar.userData = { interact: 'chapel' }
  const altarCloth = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.12, 1.48), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }))
  altarCloth.position.set(0, 1.52, -11.9); altarCloth.userData = { interact: 'chapel' }

  const goldMat = new THREE.MeshStandardMaterial({ color: '#f5c542', metalness: 0.55, roughness: 0.3, emissive: '#b45309', emissiveIntensity: 0.25 })
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.9, 0.22), goldMat); crossV.position.set(0, 4.1, -15.9)
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.32, 0.22), goldMat); crossH.position.set(0, 4.95, -15.9)

  const marbleMat = new THREE.MeshStandardMaterial({ color: '#faf7f0', roughness: 0.45 })
  const statueGroup = new THREE.Group(); statueGroup.position.set(0, 0.45, -14.2)
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.75, 16), new THREE.MeshStandardMaterial({ color: '#d6c5ae', roughness: 0.7 })); pedestal.position.y = 0.38
  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.85, 16), marbleMat); robe.position.y = 1.65
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.45, 8, 12), marbleMat); torso.position.y = 2.32
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), marbleMat); sHead.position.y = 2.86
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 24), goldMat); halo.position.set(0, 2.9, -0.14)
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.65, 6, 10), marbleMat); armL.position.set(-0.56, 2.42, 0.08); armL.rotation.z = 1.25
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.65, 6, 10), marbleMat); armR.position.set(0.56, 2.42, 0.08); armR.rotation.z = -1.25
  statueGroup.add(pedestal, robe, torso, sHead, halo, armL, armR)

  ;[-1.5, 1.5].forEach((cx) => {
    const cdl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.42, 10), marbleMat); cdl.position.set(cx, 1.78, -11.9)
    const flm = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffbe0b' })); flm.position.set(cx, 2.06, -11.9)
    floor3Group.add(cdl, flm)
  })

  const chapelSign = makeTextSprite('🙏 PRAYER CHAPEL · 24H ANONYMOUS', 'rgba(120,53,15,0.94)', '#fef3c7', 0.46)
  chapelSign.sprite.position.set(0, 3.25, -11.6)
  const chapelRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.4, 32), new THREE.MeshBasicMaterial({ color: '#f5c542', side: THREE.DoubleSide }))
  chapelRing.rotation.x = -Math.PI / 2; chapelRing.position.set(0, 0.05, -10.1)
  floor3Group.add(dais, altar, altarCloth, crossV, crossH, statueGroup, chapelSign.sprite, chapelRing)

  const CHAPEL_NPC_DEFS = [
    { name: 'Hannah', color: '#8b5cf6', x: -5.4, z: -3.2, seated: true, linesEn: ['🙏 Amen.', '🙏 Amen...', '🕊️ Peace be with you. Amen.'], linesVi: ['🙏 Amen.', '🙏 Amen...', '🕊️ Bình an nhé. Amen.'] },
    { name: 'Daniel', color: '#3b82f6', x: 5.4, z: -3.2, seated: true, linesEn: ['🙏 Amen!', '🕯️ Amen...'], linesVi: ['🙏 Amen!', '🕯️ Amen...'] },
    { name: 'Grace', color: '#ec4899', x: -5.2, z: 0.8, seated: true, linesEn: ['🕊️ Amen.', '🙏 Amen...'], linesVi: ['🕊️ Amen.', '🙏 Amen...'] },
    { name: 'Noah', color: '#10b981', x: 5.2, z: 4.8, seated: true, linesEn: ['🙏 Amen!', '🤍 Amen...'], linesVi: ['🙏 Amen!', '🤍 Amen...'] },
    { name: 'Mei-Lin', color: '#f59e0b', x: 5.2, z: 0.8, seated: true, linesEn: ['🙏 Amen.', '✨ Amen!'], linesVi: ['🙏 Amen.', '✨ Amen!'] },
  ]
  const chapelNpcs = CHAPEL_NPC_DEFS.map((def, idx) => {
    const av = createAvatar(def.color, `🙏 ${def.name}`, 'npc')
    av.group.position.set(def.x, def.seated ? 0.2 : 0, def.z)
    av.group.rotation.y = Math.PI
    if (def.seated) av.rig.rotation.x = 0.09
    ;[av.hitBox, av.body, av.head, av.nameTag.sprite].forEach((m) => {
      m.userData = { interact: 'chapel_comfort', npcName: def.name }
      clickablesByFloor[3].push(m)
    })
    floor3Group.add(av.group)
    return { ...def, avatar: av, nextChatterAt: performance.now() + 5000 + idx * 4200 }
  })
  clickablesByFloor[3].push(altar, altarCloth)

  const pewMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.75 })
  CHAPEL_PEW_SEATS.forEach((ps) => {
    const pg = new THREE.Group(); pg.position.set(ps.x, 0, ps.z)
    const seat = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.46, 0.85), pewMat); seat.position.y = 0.26
    seat.userData = { interact: 'chapel_pew', seatX: ps.x, seatZ: ps.z }
    const back = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.72, 0.14), pewMat); back.position.set(0, 0.68, 0.36)
    back.userData = { interact: 'chapel_pew', seatX: ps.x, seatZ: ps.z }
    pg.add(seat, back)
    floor3Group.add(pg)
    clickablesByFloor[3].push(seat, back)
  })
  addPlant(floor3Group, -12.8, -14.5); addPlant(floor3Group, 12.8, -14.5)

  // =========================================================================
  // V12 FLOOR 4 (TẦNG 4): SUNNY ROOFTOP PET SANCTUARY (8 BANDAGED DOGS & CATS · ADOPT AT LV.4!)
  // =========================================================================
  const roofSunLight = new THREE.PointLight('#fff3c4', 1.25, 45); roofSunLight.position.set(0, 10.0, -2.0)
  floor4Group.add(roofSunLight)

  const roofLawn = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 28.0),
    new THREE.MeshStandardMaterial({ map: makeTileTexture('#8fd19e', '#76bd87', '#86ca95', 14, 14), roughness: 0.92 })
  )
  roofLawn.position.set(0, -0.15, -3.0); roofLawn.name = 'walkable-f4'
  const roofPath = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.05, 19.0),
    new THREE.MeshStandardMaterial({ color: '#e9dcc9', roughness: 0.85 })
  )
  roofPath.position.set(0, 0.025, -2.5); roofPath.name = 'walkable-f4'
  floor4Group.add(roofLawn, roofPath)
  walkableByFloor[4].push(roofLawn, roofPath)
  addElevatorAt(floor4Group, 4)

  // Wooden safety railings & glass parapet around the open-air rooftop
  const fenceMat = new THREE.MeshStandardMaterial({ color: '#a47148', roughness: 0.78 })
  const fN = new THREE.Mesh(new THREE.BoxGeometry(30.2, 1.35, 0.25), fenceMat); fN.position.set(0, 0.675, -16.8)
  const fS = new THREE.Mesh(new THREE.BoxGeometry(30.2, 1.35, 0.25), fenceMat); fS.position.set(0, 0.675, 10.8)
  const fL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.35, 27.6), fenceMat); fL.position.set(-14.9, 0.675, -3.0)
  const fR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.35, 27.6), fenceMat); fR.position.set(14.9, 0.675, -3.0)
  floor4Group.add(fN, fS, fL, fR)

  // Rooftop Rescue Signboard + Cute Wooden Pet Houses + Garden Plants
  const roofSignPostL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.8, 0.2), fenceMat); roofSignPostL.position.set(-3.2, 1.4, -15.5)
  const roofSignPostR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.8, 0.2), fenceMat); roofSignPostR.position.set(3.2, 1.4, -15.5)
  const roofSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.15),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('Pets', '', '#2d6a4f', '#ffffff') })
  )
  roofSign.position.set(0, 2.45, -15.35)
  floor4Group.add(roofSignPostL, roofSignPostR, roofSign)

  ;[[-10.5, -13.5], [10.5, -13.5], [-10.5, -1.5], [10.5, 6.5]].forEach(([hx, hz]) => {
    const house = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.5), new THREE.MeshStandardMaterial({ color: '#e9c46a', roughness: 0.8 }))
    house.position.set(hx, 0.55, hz)
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.75, 4), new THREE.MeshStandardMaterial({ color: '#e76f51', roughness: 0.7 }))
    roof.position.set(hx, 1.45, hz); roof.rotation.y = Math.PI / 4
    floor4Group.add(house, roof)
  })
  addPlant(floor4Group, -13.0, -14.8); addPlant(floor4Group, 13.0, -14.8); addPlant(floor4Group, 13.0, 8.8); addPlant(floor4Group, -5.5, -14.5); addPlant(floor4Group, 5.5, -14.5)
  addBench(floor4Group, -5.5, 7.5); addBench(floor4Group, 5.5, 7.5)

  // Spawn 8 Animated Bandaged NPC Dogs & Cats running around Floor 4!
  const rooftopPets = ROOFTOP_PETS_8.map((spec, idx) => {
    const pm = createPetMesh(spec, false)
    pm.group.position.set(spec.homeX, 0, spec.homeZ)
    floor4Group.add(pm.group)
    clickablesByFloor[4].push(pm.body, pm.head, pm.tag.sprite)
    return {
      ...pm,
      targetX: spec.homeX,
      targetZ: spec.homeZ,
      nextMoveAt: idx * 0.7 + 1.2,
      speed: spec.species === 'cat' ? 2.1 : 2.55,
    }
  })

  function animateRooftopPets(tSec, dt) {
    if (!floor4Group.visible) return
    rooftopPets.forEach((p, idx) => {
      if (tSec > p.nextMoveAt) {
        p.nextMoveAt = tSec + 2.4 + ((idx * 17 + Math.floor(tSec)) % 4)
        const ang = (tSec * 1.3 + idx * 2.1) % (Math.PI * 2)
        const rad = 2.0 + (idx % 3) * 1.4
        p.targetX = Math.max(-12.2, Math.min(12.2, p.petSpec.homeX + Math.cos(ang) * rad))
        p.targetZ = Math.max(-12.5, Math.min(7.8, p.petSpec.homeZ + Math.sin(ang) * rad))
      }
      const dx = p.targetX - p.group.position.x
      const dz = p.targetZ - p.group.position.z
      const dist = Math.hypot(dx, dz)
      p.tail.rotation.z = Math.sin(tSec * 9 + idx) * 0.42
      if (dist > 0.18) {
        const step = Math.min(dist, p.speed * dt)
        p.group.position.x += (dx / dist) * step
        p.group.position.z += (dz / dist) * step
        p.group.rotation.y = Math.atan2(dx, dz)
        const sw = Math.sin(tSec * 13 + idx)
        p.rig.position.y = Math.abs(sw) * 0.08
        p.legs[0].rotation.x = sw * 0.55; p.legs[3].rotation.x = sw * 0.55
        p.legs[1].rotation.x = -sw * 0.55; p.legs[2].rotation.x = -sw * 0.55
      } else {
        p.rig.position.y *= 0.85
        p.legs.forEach((l) => { l.rotation.x *= 0.8 })
      }
    })
  }

  function getRooftopPetPosition(petId) {
    const found = rooftopPets.find((p) => p.petSpec.id === petId)
    return found ? { x: found.group.position.x, z: found.group.position.z } : { x: 0, z: 0 }
  }

  const chapelNurse = createAvatar('#a78bfa', '👩‍⚕️ Nurse Grace', 'nurse')
  chapelNurse.group.position.set(6.5, 0, 7.2); chapelNurse.group.rotation.y = -2.6
  chapelNurse.body.userData = { interact: 'nurse_help' }; chapelNurse.head.userData = { interact: 'nurse_help' }
  chapelNurse.hitBox.userData = { interact: 'nurse_help' }; chapelNurse.nameTag.sprite.userData = { interact: 'nurse_help' }
  floor3Group.add(chapelNurse.group); clickablesByFloor[3].push(chapelNurse.hitBox, chapelNurse.body, chapelNurse.head, chapelNurse.nameTag.sprite)

  const vetNurse = createAvatar('#34d399', '👩‍⚕️ Vet Nurse Hana', 'nurse')
  vetNurse.group.position.set(-4.5, 0, -11.5); vetNurse.group.rotation.y = 0.4
  vetNurse.body.userData = { interact: 'nurse_help' }; vetNurse.head.userData = { interact: 'nurse_help' }
  vetNurse.hitBox.userData = { interact: 'nurse_help' }; vetNurse.nameTag.sprite.userData = { interact: 'nurse_help' }
  floor4Group.add(vetNurse.group); clickablesByFloor[4].push(vetNurse.hitBox, vetNurse.body, vetNurse.head, vetNurse.nameTag.sprite)

  const erDoctorNpc = createAvatar('#ffffff', '👨‍⚕️ Dr. Ethan (ER)', 'doctor')
  erDoctorNpc.group.position.set(0.0, 0, 18.5)
  floor1Group.add(erDoctorNpc.group)

  const ER_ROUND_SPOTS = WARD_BED_POSITIONS.map((bp) => ({ bed: bp.bed, x: bp.x, z: bp.z < 18 ? bp.z + 1.95 : bp.z - 1.95 }))
  const erStaffActors = [
    { av: erNurse1, name: 'Nurse Bella', role: 'nurse', spotIdx: 0, pauseUntil: 0, highFiveUntil: 0 },
    { av: erNurse2, name: 'Nurse Nina', role: 'nurse', spotIdx: 5, pauseUntil: 0, highFiveUntil: 0 },
    { av: erDoctorNpc, name: 'Dr. Ethan', role: 'doctor', spotIdx: 3, pauseUntil: 0, highFiveUntil: 0 },
  ]
  let nextHighFiveAt = performance.now() + 4500

  const clinicNpcPatients = [
    { dept: 'er', name: 'Kevin', color: '#3b82f6' },
    { dept: 'internal', name: 'Linh', color: '#10b981' },
    { dept: 'surgery', name: 'Rina', color: '#ec4899' },
    { dept: 'ent_derm', name: 'Duy', color: '#f59e0b' },
    { dept: 'uro_psych', name: 'Emma', color: '#8b5cf6' },
  ].map((def, idx) => {
    const rPos = getDeptRoomPositions(def.dept)
    const av = createAvatar(def.color, def.name, 'npc')
    av.group.position.set(rPos.patientChair.x, 0.22, rPos.patientChair.z)
    av.group.rotation.y = rPos.patientFacing || 0
    floor1Group.add(av.group)
    return { ...def, av, nextChatterAt: performance.now() + 7000 + idx * 4500 }
  })

  const pairedTeams1F = [
    {
      pat: createAvatar('#14b8a6', 'Samir', 'npc'),
      nur: createAvatar('#f472b6', '👩‍⚕️ Nurse Joy', 'nurse'),
      route: [
        { x: -1.8, z: -10.5, wait: 3.5, sayEn: '🩺 Just finished my checkup!', sayVi: '🩺 Mình mới khám xong!' },
        { x: 0.0, z: 18.5, wait: 3.5, sayEn: '🛏️ Heading to ER Ward for rest...', sayVi: '🛏️ Sang Phòng Cấp Cứu nghỉ chút...' },
        { x: 0.0, z: 31.2 + 1.4, wait: 5.5, eat: true, sayEn: '🍜 Grabbing soup in the Canteen!', sayVi: '🍜 Ra Căn Tin ăn súp cho khỏe!' },
        { x: -12.0, z: 8.0, wait: 3.0, sayEn: '🛗 Taking Elevator up to 2F Lab!', sayVi: '🛗 Lên thang máy xét nghiệm 2F!' },
        { x: 1.5, z: 3.5, wait: 3.5, sayEn: '👋 Hello! Hope you have a lovely day!', sayVi: '👋 Chào bạn! Chúc một ngày vui!' },
      ],
      idx: 0, pauseUntil: 0,
    },
    {
      pat: createAvatar('#a855f7', 'Mei-Ling', 'npc'),
      nur: createAvatar('#38bdf8', '👩‍⚕️ Nurse Sora', 'nurse'),
      route: [
        { x: -20.0, z: 18.0, wait: 4.0, isWc: true, sayEn: '🚻 Quick restroom stop!', sayVi: '🚻 Ghé WC một lát!' },
        { x: -18.4, z: -1.2, wait: 3.5, sayEn: '🧸 The Kids Playroom is adorable!', sayVi: '🧸 Khu vui chơi trẻ em cưng quá!' },
        { x: 2.2, z: -17.5, wait: 3.5, sayEn: '🏥 Visiting Surgery Clinic next.', sayVi: '🏥 Tới Khoa Ngoại kiểm tra chút.' },
        { x: -8.5, z: 35.8 + 1.4, wait: 5.5, eat: true, sayEn: '🧋 Treating myself to Matcha Boba!', sayVi: '🧋 Qua Căn Tin uống trà sữa thôi!' },
        { x: -3.0, z: 5.0, wait: 3.5, sayEn: '😊 Feeling much better today!', sayVi: '😊 Hôm nay thấy khỏe hơn nhiều!' },
      ],
      idx: 0, pauseUntil: 0,
    },
  ]
  pairedTeams1F.length = 0

  const f2RoamPat = createAvatar('#f59e0b', 'Alex (2F)', 'npc')
  const f2RoamNur = createAvatar('#ec4899', '👩‍⚕️ Nurse Mei (2F)', 'nurse')
  const f2Waypoints = [[-1.5, -10.5], [1.5, -10.5], [0.0, -30.5], [-1.5, -17.5], [1.5, -24.5], [-10.0, 6.5]]
  let f2WpIdx = 0, f2PauseUntil = 0
  f2RoamPat.group.position.set(-1.5, 0, -10.5)
  f2RoamNur.group.position.set(0.2, 0, -10.5)
  floor2Group.add(f2RoamPat.group, f2RoamNur.group)

  const wardWalkerNpc = createAvatar('#22c55e', 'Lucas (Ward)', 'npc')
  const wardWalkRoute = [
    { x: -2.0, z: 18.5, wait: 3.5, sayEn: '🚶 Stretching my legs after resting in ER!', sayVi: '🚶 Xuống giường đi dạo cho đỡ mỏi!' },
    { x: 0.0, z: 35.8 - 1.4, wait: 5.5, eat: true, sayEn: '😋 Nom nom! Best hospital soup!', sayVi: '😋 Ngon quá! Súp bệnh viện đỉnh thật!' },
    { x: -20.0, z: 16.2, wait: 3.5, sayEn: '🚻 Washing my hands at the WC!', sayVi: '🚻 Ghé WC rửa tay sạch sẽ!' },
    { x: -23.0, z: 3.5, wait: 4.0, sayEn: '🎡 Watching the kids play by the fountain!', sayVi: '🎡 Qua Khu Trẻ Em xem đài phun nước vui quá!' },
    { x: -12.0, z: 8.0, wait: 3.0, sayEn: '🛗 Heading to 2F Library & Labs!', sayVi: '🛗 Lên thang máy qua Thư Viện Tầng 2 chơi!' },
    { x: 2.5, z: 4.0, wait: 3.5, sayEn: '👋 Hi friend! How are you feeling?', sayVi: '👋 Chào bạn! Hôm nay bạn thấy sao rồi?' },
  ]
  let wwIdx = 0, wwPauseUntil = 0
  wardWalkerNpc.group.visible = false

  let lastNpcGreetPlayerAt = 0

  function animateHospitalNurses(tSec, dt = 0.016, nowMs = performance.now(), playerPos = null) {
    const isViNow = activeLangForWorld === 'vi'
    if (floor1Group.visible) {
      // V18 Animate 16-Ride Kids Wonderland (Fountain, Swings, Carousel, Seesaw, Toy Train & 6 Kids NPCs!)
      carouselGroup.rotation.y = tSec * 0.85
      swingPivots.forEach((p, idx) => { p.rotation.x = Math.sin(tSec * 2.4 + idx * 1.4) * 0.42 })
      ssPlank.rotation.z = Math.sin(tSec * 2.1) * 0.22
      kfDrops.forEach((d, idx) => {
        const ph = (tSec * 1.6 + idx * 0.33) % 1
        const ang = idx * (Math.PI / 3) + tSec * 0.4
        d.position.set(Math.cos(ang) * ph * 1.2, 1.45 + Math.sin(ph * Math.PI) * 1.15 - ph * 0.9, Math.sin(ang) * ph * 1.2)
      })
      const trAng = tSec * 0.65
      toyTrain.position.set(-24.5 + Math.cos(trAng) * 3.35, 0, 1.0 + Math.sin(trAng) * 3.35)
      toyTrain.rotation.y = -trAng
      kidsPlayNpcs.forEach((kn, idx) => {
        const isCrying = kn.cryingUntil && nowMs < kn.cryingUntil
        if (kn.cryingUntil && nowMs >= kn.cryingUntil) {
          kn.cryingUntil = 0
          updateSpriteText(kn.av.nameTag, kn.name, 'rgba(255,255,255,0.94)', '#1f1a17')
        }
        if (isCrying) {
          kn.av.rig.rotation.z = Math.sin(tSec * 14 + idx) * 0.14
          kn.av.rig.position.y = Math.abs(Math.sin(tSec * 8)) * 0.06
          if (nowMs > (kn.nextCryShoutAt || 0)) {
            kn.nextCryShoutAt = nowMs + 6500
            showAvatarShout(kn.av, activeLangForWorld === 'vi' ? '😭 Hu hu! Oa oa oa!!' : '😭 Waaah! Sniffle!!', '', 2800)
          }
          return
        }
        kn.av.rig.rotation.z = 0
        if (kn.mode === 'trampoline') {
          kn.av.group.position.set(-30.2, 0.48 + Math.abs(Math.sin(tSec * 5.6)) * 0.95, -1.8)
          animateAvatarLocomotion(kn.av, false, 0, tSec, 'jump_joy')
        } else if (kn.mode === 'carousel') {
          const ca = tSec * 0.85 + kn.angle
          kn.av.group.position.set(-30.5 + Math.cos(ca) * 1.25, 0.85 + Math.sin(tSec * 3.2 + idx) * 0.12, -8.0 + Math.sin(ca) * 1.25)
          kn.av.group.rotation.y = -ca
        } else if (kn.mode === 'hop') {
          kn.av.group.position.set(-21.8, Math.abs(Math.sin(tSec * 5.0)) * 0.38, 6.2 + Math.sin(tSec * 1.2) * 0.85)
          animateAvatarLocomotion(kn.av, true, 0, tSec)
        } else {
          const fa = tSec * 0.9 + kn.angle
          kn.av.group.position.set(-24.5 + Math.cos(fa) * 2.55, 0, 1.0 + Math.sin(fa) * 2.55)
          kn.av.group.rotation.y = -fa
          animateAvatarLocomotion(kn.av, true, 0, tSec)
        }
      })

      ;[1, 2].forEach((s) => {
        const dp = toiletDoorPivots[s]
        if (dp) dp.pivot.rotation.y += (dp.targetAngle - dp.pivot.rotation.y) * Math.min(1, dt * 6)
        const sc = toiletStinkClouds[s]
        if (!sc || !sc.dirty) return
        sc.puffs.forEach((pf, idx) => {
          pf.position.y = ((tSec * 0.45 + idx * 0.35) % 1.05)
          const k = 0.75 + Math.sin(tSec * 2.5 + idx) * 0.25
          pf.scale.set(k, k, k)
        })
      })

      wardBedMeshes.forEach((m, bNum) => {
        if (m.dischargedUntil && nowMs > m.dischargedUntil) {
          m.dischargedUntil = 0
          m.occGroup.visible = !charactersHiddenForEdit
          drawBedHpBar(m, 40)
        }
        if (m.eatingUntil && nowMs < m.eatingUntil) {
          const munch = Math.sin(tSec * 7.5)
          m.occGroup.position.y = 0.08 + Math.max(0, munch) * 0.06
          m.occHead.rotation.x = Math.max(0, munch) * 0.25
          if (m.occArmR) m.occArmR.rotation.x = -0.9 - Math.max(0, munch) * 0.6
        } else {
          if (m.lapBowl.visible) m.lapBowl.visible = false
          m.occGroup.position.y = Math.sin(tSec * 1.6 + bNum) * 0.025
          m.occHead.rotation.y = Math.sin(tSec * 0.9 + bNum * 1.3) * 0.35
          m.occHead.rotation.x = 0
          const nearPlayer = playerPos && Math.hypot(m.bp.x - playerPos.x, m.bp.z - playerPos.z) < 5.5
          if (m.occArmR) m.occArmR.rotation.z = nearPlayer ? (-1.9 + Math.sin(tSec * 7.5) * 0.45) : -0.35
          if (m.occArmL) m.occArmL.rotation.z = 0.35 + Math.sin(tSec * 1.5 + bNum) * 0.08
        }
        if (playerPos) {
          const dBed = Math.hypot(m.bp.x - playerPos.x, m.bp.z - playerPos.z)
          const showDetail = dBed < 12.5
          m.hpSprite.visible = showDetail
          m.bedTag.sprite.visible = dBed < 16.5
          if (!showDetail) m.reqTag.sprite.visible = false
          else if (m.hasReqText) m.reqTag.sprite.visible = true
        }
      })

      for (let i = dischargeCelebrants.length - 1; i >= 0; i--) {
        const dc = dischargeCelebrants[i]
        if (dc.phase === 'jump') {
          animateAvatarLocomotion(dc.av, false, 0, tSec, 'jump_joy')
          if (nowMs > dc.phaseUntil) dc.phase = 'leave'
        } else {
          const dx = 14.2 - dc.av.group.position.x, dz = 3.0 - dc.av.group.position.z
          const dist = Math.hypot(dx, dz)
          if (dist < 1.0 || nowMs - dc.bornAt > 16000) {
            floor1Group.remove(dc.av.group)
            dischargeCelebrants.splice(i, 1)
          } else {
            dc.av.group.position.x += (dx / dist) * 3.1 * dt
            dc.av.group.position.z += (dz / dist) * 3.1 * dt
            dc.av.group.rotation.y = Math.atan2(dx, dz)
            animateAvatarLocomotion(dc.av, true, 0, tSec)
          }
        }
      }

      if (nowMs > nextHighFiveAt) {
        nextHighFiveAt = nowMs + 13000 + Math.random() * 6000
        erStaffActors[0].highFiveUntil = nowMs + 3600
        erStaffActors[2].highFiveUntil = nowMs + 3600
      }
      const hfPairDist = Math.hypot(
        erStaffActors[0].av.group.position.x - erStaffActors[2].av.group.position.x,
        erStaffActors[0].av.group.position.z - erStaffActors[2].av.group.position.z
      )
      erStaffActors.forEach((st, idx) => {
        if (nowMs < st.highFiveUntil) {
          const targetX = idx === 0 ? -0.45 : 0.45
          const targetZ = 18.5
          const dx = targetX - st.av.group.position.x, dz = targetZ - st.av.group.position.z
          const dist = Math.hypot(dx, dz)
          if (dist > 0.25) {
            st.av.group.position.x += (dx / dist) * 3.6 * dt
            st.av.group.position.z += (dz / dist) * 3.6 * dt
            st.av.group.rotation.y = Math.atan2(dx, dz)
            animateAvatarLocomotion(st.av, true, 0, tSec)
          } else if (hfPairDist < 1.35) {
            st.av.group.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2
            animateAvatarLocomotion(st.av, false, 0, tSec, 'highfive')
            if (!st.hfShouted) {
              st.hfShouted = true
              showAvatarShout(st.av, isViNow ? '🙌 High-5! Ca trực tuyệt vời!' : '🙌 High-Five! Great shift!', '', 2600)
            }
          } else {
            st.av.group.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2
            animateAvatarLocomotion(st.av, false, 0, tSec)
          }
          return
        }
        st.hfShouted = false
        if (nowMs < st.pauseUntil) {
          animateAvatarLocomotion(st.av, false, 0, tSec)
          st.av.rig.rotation.x = 0.06 + Math.sin(tSec * 2.8 + idx) * 0.04
          return
        }
        st.av.rig.rotation.x = 0
        const sp = ER_ROUND_SPOTS[st.spotIdx % ER_ROUND_SPOTS.length]
        const dx = sp.x - st.av.group.position.x, dz = sp.z - st.av.group.position.z
        const dist = Math.hypot(dx, dz)
        if (dist < 0.28) {
          st.spotIdx = (st.spotIdx + 1 + idx) % ER_ROUND_SPOTS.length
          st.pauseUntil = nowMs + 3200 + Math.random() * 2500
          const bedPos = WARD_BED_POSITIONS.find((b) => b.bed === sp.bed)
          if (bedPos) st.av.group.rotation.y = Math.atan2(bedPos.x - sp.x, bedPos.z - sp.z)
          if (Math.random() < 0.45) {
            const msg = st.role === 'doctor'
              ? (isViNow ? `🩺 Giường #${sp.bed} tiến triển tốt!` : `🩺 Bed #${sp.bed} vitals look great!`)
              : (isViNow ? `💊 Kiểm tra dịch truyền Giường #${sp.bed}` : `💊 Checking IV drip for Bed #${sp.bed}`)
            showAvatarShout(st.av, msg, '', 3000)
          }
        } else {
          st.av.group.position.x += (dx / dist) * 2.35 * dt
          st.av.group.position.z += (dz / dist) * 2.35 * dt
          st.av.group.rotation.y = Math.atan2(dx, dz)
          animateAvatarLocomotion(st.av, true, 0, tSec)
        }
      })

      clinicNpcPatients.forEach((cp, idx) => {
        cp.av.rig.position.y = Math.sin(tSec * 2.0 + idx) * 0.025
        if (nowMs > cp.nextChatterAt) {
          cp.nextChatterAt = nowMs + 14000 + Math.random() * 12000
          const lines = isViNow ? ['🩺 Cảm ơn bác sĩ đã khám kỹ!', '💊 Dạ em đỡ đau nhiều rồi ạ.'] : ['🩺 Thanks Doctor, that explains a lot!', '💊 Feeling relieved already!']
          showAvatarShout(cp.av, lines[Math.floor(Math.random() * lines.length)], '', 3200)
        }
      })

      pairedTeams1F.forEach((tm) => {
        const wp = tm.route[tm.idx]
        if (nowMs < tm.pauseUntil) {
          animateAvatarLocomotion(tm.pat, false, 0, tSec, wp.eat ? 'eat' : '')
          animateAvatarLocomotion(tm.nur, false, 0, tSec, wp.eat ? 'eat' : '')
          return
        }
        const dx = wp.x - tm.pat.group.position.x, dz = wp.z - tm.pat.group.position.z
        const dist = Math.hypot(dx, dz)
        if (dist < 0.35) {
          tm.pauseUntil = nowMs + (wp.wait || 3.5) * 1000
          showAvatarShout(tm.pat, isViNow ? wp.sayVi : wp.sayEn, '', 3200)
          tm.idx = (tm.idx + 1) % tm.route.length
        } else {
          const step = Math.min(dist, 2.4 * dt)
          tm.pat.group.position.x += (dx / dist) * step
          tm.pat.group.position.z += (dz / dist) * step
          tm.pat.group.rotation.y = Math.atan2(dx, dz)
          animateAvatarLocomotion(tm.pat, true, 0, tSec)
        }
        const patInWc = tm.pat.group.position.x < -15.0 && tm.pat.group.position.z > 13.8
        const nTx = patInWc ? WC_DOOR_WAIT_POS.x : (tm.pat.group.position.x + 1.35)
        const nTz = patInWc ? WC_DOOR_WAIT_POS.z : (tm.pat.group.position.z - 0.85)
        const ndx = nTx - tm.nur.group.position.x, ndz = nTz - tm.nur.group.position.z
        const ndist = Math.hypot(ndx, ndz)
        if (ndist > 0.35) {
          const nstep = Math.min(ndist, 2.6 * dt)
          tm.nur.group.position.x += (ndx / ndist) * nstep
          tm.nur.group.position.z += (ndz / ndist) * nstep
          tm.nur.group.rotation.y = Math.atan2(ndx, ndz)
          animateAvatarLocomotion(tm.nur, true, 0, tSec)
        } else {
          animateAvatarLocomotion(tm.nur, false, 0, tSec)
        }
      })

      const ww = wardWalkRoute[wwIdx]
      if (nowMs < wwPauseUntil) {
        animateAvatarLocomotion(wardWalkerNpc, false, 0, tSec, ww.eat ? 'eat' : '')
      } else {
        const dx = ww.x - wardWalkerNpc.group.position.x, dz = ww.z - wardWalkerNpc.group.position.z
        const dist = Math.hypot(dx, dz)
        if (dist < 0.35) {
          wwPauseUntil = nowMs + ww.wait * 1000
          showAvatarShout(wardWalkerNpc, isViNow ? ww.sayVi : ww.sayEn, '', 3400)
          wwIdx = (wwIdx + 1) % wardWalkRoute.length
        } else {
          wardWalkerNpc.group.position.x += (dx / dist) * 2.2 * dt
          wardWalkerNpc.group.position.z += (dz / dist) * 2.2 * dt
          wardWalkerNpc.group.rotation.y = Math.atan2(dx, dz)
          animateAvatarLocomotion(wardWalkerNpc, true, 0, tSec)
        }
      }

      for (let i = 0; i < canteenNpcs.length; i++) {
        const cn = canteenNpcs[i]
        const eatingPhase = Math.sin(tSec * 0.45 + i * 1.3) > -0.2
        animateAvatarLocomotion(cn.avatar, false, 0, tSec + i, eatingPhase ? 'eat' : '')
        if (nowMs > cn.nextChatterAt) {
          cn.nextChatterAt = nowMs + 12000 + Math.random() * 14000
          const pool = isViNow ? cn.linesVi : cn.linesEn
          showAvatarShout(cn.avatar, pool[Math.floor(Math.random() * pool.length)], '', 3600)
        }
      }

      for (const wn of wcNpcs) {
        if (nowMs < wn.pauseUntil) { animateAvatarLocomotion(wn.avatar, false, 0, tSec); continue }
        const [tx, tz] = wn.wp[wn.idx]
        const reachedWc = stepNpcAlongPath(wn, wn.avatar, tx, tz, 2.2, dt, tSec, 1)
        if (reachedWc) {
          wn.idx = (wn.idx + 1) % wn.wp.length
          wn._path = null
          wn.pauseUntil = nowMs + 3200 + Math.random() * 4000
          animateAvatarLocomotion(wn.avatar, false, 0, tSec)
        }
      }

      if (playerPos && nowMs - lastNpcGreetPlayerAt > 18000) {
        const nearNpc = ambientNpcs.find((n) => Math.hypot(n.avatar.group.position.x - playerPos.x, n.avatar.group.position.z - playerPos.z) < 4.8)
        if (nearNpc) {
          lastNpcGreetPlayerAt = nowMs
          const greets = isViNow
            ? ['👋 Chào bạn! Hôm nay bạn thấy khỏe không?', '😊 Rất vui gặp bạn ở SunnyCare!', '🍵 Nghỉ ngơi chút rồi qua Căn Tin ăn nhé!']
            : ['👋 Hi there! How are you feeling today?', '😊 So nice seeing you at SunnyCare!', '🍵 Take it easy — try the Canteen soup later!']
          showAvatarShout(nearNpc.avatar, greets[Math.floor(Math.random() * greets.length)], '', 3600)
        }
      }
    }


    // === V22 ANIMATIONS: MATERNITY BIRTH CYCLE, KARAOKE DISCO + DANCING, BATHHOUSE SHOWERS & STEAM ===
    if (floor1Group.visible) {
      // 1. Karaoke Disco Ball + Color Spotlights + 4 Singing/Dancing NPCs
      if (typeof discoBall !== 'undefined') {
        discoBall.rotation.y = tSec * 1.4
        discoBall.rotation.x = Math.sin(tSec * 0.7) * 0.25
        const hue = (tSec * 0.18) % 1
        discoLight.color.setHSL(hue, 0.85, 0.62)
      }
      if (Array.isArray(karaokeNpcs)) {
        karaokeNpcs.forEach((kn, i) => {
          const bounce = Math.abs(Math.sin(tSec * 5.2 + i * 1.4)) * 0.22
          kn.av.rig.position.y = bounce
          kn.av.rig.rotation.z = Math.sin(tSec * 4.4 + i) * 0.16
          if (kn.av.leftArm) kn.av.leftArm.rotation.x = -1.6 + Math.sin(tSec * 6 + i) * 0.5
          if (kn.av.rightArm) kn.av.rightArm.rotation.x = -1.6 - Math.sin(tSec * 6 + i) * 0.5
        })
      }
      // 2. Bathhouse Animated Shower Water Droplets & Warm Soaking Tub Steam
      if (Array.isArray(showerDrops)) {
        showerDrops.forEach((sd) => {
          sd.mesh.position.y -= dt * 3.1
          if (sd.mesh.position.y < 0.2) sd.mesh.position.y = 2.35
        })
      }
      if (Array.isArray(bathSteams)) {
        bathSteams.forEach((bs) => {
          bs.mesh.position.y += dt * 0.45
          if (bs.mesh.position.y > 2.8) bs.mesh.position.y = 1.05
          bs.mesh.scale.setScalar(0.85 + Math.sin(tSec * 2 + bs.phase) * 0.25)
        })
      }

      // 4. V25.1 LIVING SPA MASSAGE DOCTORS
      if (Array.isArray(spaMassageDocs)) {
        const spaSpots = [
          { x: -40.8, z: 25.8, kind: 'massage' }, { x: -33.2, z: 33.0, kind: 'massage' },
          { x: -29.4, z: 25.8, kind: 'massage' }, { x: -28.0, z: 31.0, kind: 'towel' },
          { x: -36.5, z: 30.0, kind: 'hub' },     { x: -40.8, z: 36.6, kind: 'massage' },
        ]
        spaMassageDocs.forEach((doc, idx) => {
          if (doc.spotIdx === undefined) { doc.spotIdx = idx % spaSpots.length; doc.pauseUntil = 0; doc.highFiveUntil = 0 }
          const playerReq = doc.massageUntil && nowMs < doc.massageUntil && doc.targetX !== null
          if (!playerReq && doc.highFiveUntil && nowMs < doc.highFiveUntil) {
            animateAvatarLocomotion(doc.av, false, 0, tSec + idx, 'highfive')
            return
          }
          if (!playerReq && (!doc.lastHf || nowMs - doc.lastHf > 18000)) {
            const mate = spaMassageDocs.find((o, j) => j > idx && (!o.lastHf || nowMs - o.lastHf > 18000) && Math.hypot(o.av.group.position.x - doc.av.group.position.x, o.av.group.position.z - doc.av.group.position.z) < 2.2)
            if (mate) {
              doc.highFiveUntil = mate.highFiveUntil = nowMs + 1600
              doc.lastHf = mate.lastHf = nowMs
              showAvatarShout(doc.av, isViNow ? '🙌 Đổi ca massage nào! Khách rất thư giãn!' : '🙌 Shift handover high-five! Guests are super relaxed!', '', 2600)
              return
            }
          }
          const spot = spaSpots[doc.spotIdx % spaSpots.length]
          const tx = playerReq ? doc.targetX : spot.x
          const tz = playerReq ? doc.targetZ : spot.z
          const dx = tx - doc.av.group.position.x, dz = tz - doc.av.group.position.z
          const dist = Math.hypot(dx, dz)
          if (dist > 0.28) {
            doc.av.group.position.x += (dx / dist) * (playerReq ? 3.8 : 2.1) * dt
            doc.av.group.position.z += (dz / dist) * (playerReq ? 3.8 : 2.1) * dt
            doc.av.group.rotation.y = Math.atan2(dx, dz)
            animateAvatarLocomotion(doc.av, true, 0, tSec + idx)
          } else if (playerReq || spot.kind === 'massage') {
            doc.av.group.rotation.y = -Math.PI / 2
            if (doc.av.docHands) {
              doc.av.docHands.handL.position.set(-0.24, 1.06 + Math.sin(tSec * 6.5 + idx) * 0.08, 0.56)
              doc.av.docHands.handR.position.set(0.24, 1.06 - Math.sin(tSec * 6.5 + idx) * 0.08, 0.56)
            }
            doc.av.rig.position.y = Math.sin(tSec * 4 + idx) * 0.03
            if (!playerReq) {
              if (!doc.pauseUntil || nowMs > doc.pauseUntil + 6000) doc.pauseUntil = nowMs + 4200 + (idx * 500)
              if (nowMs > doc.pauseUntil) { doc.spotIdx = (doc.spotIdx + 1 + (idx % 2)) % spaSpots.length; doc.pauseUntil = 0 }
            }
          } else {
            animateAvatarLocomotion(doc.av, false, 0, tSec + idx)
            if (!doc.pauseUntil) doc.pauseUntil = nowMs + 2200
            if (nowMs > doc.pauseUntil) { doc.spotIdx = (doc.spotIdx + 1) % spaSpots.length; doc.pauseUntil = 0 }
          }
        })
      }
      // 5. V25.1 LIVING MATERNITY OB-GYN DOCTORS & NURSES
      if (Array.isArray(matRoamStaff)) {
        matRoamStaff.forEach((st, idx) => {
          if (st.highFiveUntil && nowMs < st.highFiveUntil) {
            animateAvatarLocomotion(st.av, false, 0, tSec + idx, 'highfive')
            return
          }
          if (!st.lastHf || nowMs - st.lastHf > 16000) {
            const mate = matRoamStaff.find((o, j) => j > idx && (!o.lastHf || nowMs - o.lastHf > 16000) && Math.hypot(o.av.group.position.x - st.av.group.position.x, o.av.group.position.z - st.av.group.position.z) < 2.2)
            if (mate) {
              st.highFiveUntil = mate.highFiveUntil = nowMs + 1600
              st.lastHf = mate.lastHf = nowMs
              showAvatarShout(st.av, isViNow ? '🙌 Giao ca Hộ Sinh! Các mẹ bầu đều khỏe mạnh!' : '🙌 Maternity shift high-five! Moms & babies doing great!', '', 2800)
              return
            }
          }
          if (nowMs < st.pauseUntil) {
            animateAvatarLocomotion(st.av, false, 0, tSec + idx)
            if (st.av.docHands) st.av.docHands.handR.position.set(0.22, 1.24 + Math.sin(tSec * 4 + idx) * 0.06, 0.52)
            return
          }
          const [tx, tz] = st.wp[st.idx]
          const dx = tx - st.av.group.position.x, dz = tz - st.av.group.position.z
          const d = Math.hypot(dx, dz)
          if (d < 0.3) {
            st.idx = (st.idx + 1) % st.wp.length
            st.pauseUntil = nowMs + 3200
            if (Math.random() < 0.45) {
              const mLines = isViNow
                ? ['👶 Tim thai đều và khỏe mạnh quá!', '💖 Mẹ nghỉ ngơi uống nước ấm nhé!', '🩺 Kiểm tra huyết áp ổn định 100%!']
                : ['👶 Fetal heartbeat is strong & steady!', '💖 Rest well Mom, warm tea coming up!', '🩺 Vitals look 100% healthy!']
              showAvatarShout(st.av, mLines[Math.floor(Math.random() * mLines.length)], '', 2800)
            }
          } else {
            st.av.group.position.x += (dx / d) * 2.1 * dt
            st.av.group.position.z += (dz / d) * 2.1 * dt
            st.av.group.rotation.y = Math.atan2(dx, dz)
            animateAvatarLocomotion(st.av, true, 0, tSec + idx)
          }
        })
      }
      if (typeof recepNpc !== 'undefined' && recepNpc?.rig) {
        const nearRec = playerPos && Math.hypot(playerPos.x - recepNpc.group.position.x, playerPos.z - recepNpc.group.position.z) < 5.5
        animateAvatarLocomotion(recepNpc, false, 0, tSec, nearRec ? 'highfive' : '')
      }
      if (typeof chefNpc !== 'undefined' && chefNpc?.group) {
        const cxBase = counterGroup ? counterGroup.position.x : 0
        const czBase = counterGroup ? counterGroup.position.z : 41.0
        const playerNearCanteen = playerPos && Math.hypot(playerPos.x - cxBase, playerPos.z - (czBase - 2.4)) < 6.8
        const npcNearCanteen = storyPatients.some((sp) => Math.hypot(sp.av.group.position.x - cxBase, sp.av.group.position.z - (czBase - 2.4)) < 6.2)
        const servingNow = Boolean(playerNearCanteen || npcNearCanteen)
        const cookPatrolX = cxBase + Math.sin(tSec * 0.55) * 3.4
        const tx = servingNow ? cxBase : cookPatrolX
        const tz = servingNow ? (czBase + 1.45) : (czBase + 2.05)
        const dx = tx - chefNpc.group.position.x, dz = tz - chefNpc.group.position.z
        const dist = Math.hypot(dx, dz)
        if (dist > 0.18) {
          chefNpc.group.position.x += (dx / dist) * (servingNow ? 3.2 : 1.7) * dt
          chefNpc.group.position.z += (dz / dist) * (servingNow ? 3.2 : 1.7) * dt
          chefNpc.group.rotation.y = Math.atan2(dx, dz)
          animateAvatarLocomotion(chefNpc, true, 0, tSec)
        } else if (servingNow) {
          chefNpc.group.rotation.y = Math.PI
          animateAvatarLocomotion(chefNpc, false, 0, tSec, 'highfive')
        } else {
          chefNpc.group.rotation.y = 0
          animateAvatarLocomotion(chefNpc, false, 0, tSec)
          if (chefNpc.rightArm) chefNpc.rightArm.rotation.x = -0.85 + Math.sin(tSec * 6.5) * 0.32
          if (chefNpc.leftArm) chefNpc.leftArm.rotation.x = -0.65 - Math.sin(tSec * 5.2) * 0.22
        }
      }

      if (Array.isArray(raceCars)) {
        raceCars.forEach((rc) => {
          rc.ang += dt * 1.15
          rc.g.position.set(-22.5 + Math.cos(rc.ang) * 3.5, 0, -14.8 + Math.sin(rc.ang) * 3.5)
          rc.g.rotation.y = -rc.ang
        })
      }
      if (Array.isArray(kidsPlayNpcs)) {
        kidsPlayNpcs.forEach((kn, i) => {
          if (kn.celebrateUntil && nowMs < kn.celebrateUntil) {
            animateAvatarLocomotion(kn.av, false, 0, tSec + i, 'jump_joy')
          }
        })
      }
      // V26 Step 1: Alive Circle Actions for Surgery Doctors (walk around OR table, check monitor, scrub & operate!)
      if (Array.isArray(surgDocs)) {
        surgDocs.forEach((sd, i) => {
          if (!sd.basePos) sd.basePos = { x: sd.av.group.position.x, z: sd.av.group.position.z }
          const phase = (tSec * 0.35 + i * 2.1) % (Math.PI * 2)
          const isChecking = Math.sin(phase * 2) > 0.35
          if (isChecking) {
            const tx = sd.basePos.x + Math.cos(phase) * 1.15
            const tz = sd.basePos.z + Math.sin(phase) * 0.75
            const dx = tx - sd.av.group.position.x, dz = tz - sd.av.group.position.z, d = Math.hypot(dx, dz)
            if (d > 0.08) {
              sd.av.group.position.x += (dx / d) * Math.min(d, 1.35 * dt)
              sd.av.group.position.z += (dz / d) * Math.min(d, 1.35 * dt)
              sd.av.group.rotation.y = Math.atan2(dx, dz)
              animateAvatarLocomotion(sd.av, true, 0, tSec + i)
            } else {
              animateAvatarLocomotion(sd.av, false, 0, tSec + i)
            }
          } else {
            sd.av.group.rotation.y = Math.atan2(sd.basePos.x - sd.av.group.position.x, (sd.basePos.z - 1.2) - sd.av.group.position.z)
            animateAvatarLocomotion(sd.av, false, 0, tSec + i)
            if (sd.av.docHands) {
              sd.av.docHands.handL.position.set(-0.24, 1.08 + Math.sin(tSec * 5.2 + i) * 0.07, 0.56)
              sd.av.docHands.handR.position.set(0.24, 1.08 - Math.sin(tSec * 4.8 + i) * 0.07, 0.56)
            }
          }
        })
      }
      // V26 Step 1: Alive Circle Actions for Dr. Ray (X-Ray/CT) & Nurse Ava (2F Lab)
      if (typeof drRay !== 'undefined' && drRay?.group) {
        const rayPts = [[3.2, -35.8], [-2.4, -35.5], [0.4, -32.2], [3.6, -33.2]]
        if (drRay._wpIdx === undefined) { drRay._wpIdx = 0; drRay._pauseUntil = 0 }
        if (nowMs < drRay._pauseUntil) {
          animateAvatarLocomotion(drRay, false, 0, tSec + 0.7)
          if (drRay.docHands) {
            drRay.docHands.handL.position.set(-0.22, 1.12 + Math.sin(tSec * 4.2) * 0.06, 0.54)
            drRay.docHands.handR.position.set(0.22, 1.12 - Math.sin(tSec * 4.2) * 0.06, 0.54)
          }
        } else {
          const [rx, rz] = rayPts[drRay._wpIdx]
          const rdx = rx - drRay.group.position.x, rdz = rz - drRay.group.position.z, rd = Math.hypot(rdx, rdz)
          if (rd < 0.25) { drRay._wpIdx = (drRay._wpIdx + 1) % rayPts.length; drRay._pauseUntil = nowMs + 3400; drRay.group.rotation.y = Math.atan2(-drRay.group.position.x, -36.0 - drRay.group.position.z) }
          else { drRay.group.position.x += (rdx / rd) * 1.75 * dt; drRay.group.position.z += (rdz / rd) * 1.75 * dt; drRay.group.rotation.y = Math.atan2(rdx, rdz); animateAvatarLocomotion(drRay, true, 0, tSec + 0.7) }
        }
      }
      if (typeof f2Nurse !== 'undefined' && f2Nurse?.group) {
        const avaPts = [[2.2, -4.2], [-2.2, -10.5], [2.2, -17.5], [-2.2, -24.5], [0.0, -4.2]]
        if (f2Nurse._wpIdx === undefined) { f2Nurse._wpIdx = 0; f2Nurse._pauseUntil = 0 }
        if (nowMs < f2Nurse._pauseUntil) {
          animateAvatarLocomotion(f2Nurse, false, 0, tSec + 1.3)
        } else {
          const [ax, az] = avaPts[f2Nurse._wpIdx]
          const adx = ax - f2Nurse.group.position.x, adz = az - f2Nurse.group.position.z, ad = Math.hypot(adx, adz)
          if (ad < 0.28) { f2Nurse._wpIdx = (f2Nurse._wpIdx + 1) % avaPts.length; f2Nurse._pauseUntil = nowMs + 2800 }
          else { f2Nurse.group.position.x += (adx / ad) * 1.9 * dt; f2Nurse.group.position.z += (adz / ad) * 1.9 * dt; f2Nurse.group.rotation.y = Math.atan2(adx, adz); animateAvatarLocomotion(f2Nurse, true, 0, tSec + 1.3) }
        }
      }
      if (Array.isArray(nurserySlots) && nurserySlots.length > 0) {
        const occSlots = nurserySlots.filter((s) => s.occupied)
        // Continuous graduation: healthy babies return to Mom so empty cribs/incubators stay available!
        if (occSlots.length > 6) {
          for (const s of occSlots) {
            if (nowMs > s.dischargeAt) {
              s.occupied = false
              s.babyGrp.visible = false
              if (Array.isArray(nursStaff) && nursStaff[2] && Math.random() < 0.75) {
                showAvatarShout(nursStaff[2].av, isViNow ? '🎉 Bé khỏe mạnh về phòng với mẹ rồi! Sẵn sàng đón bé mới!' : '🎉 Healthy baby reunited with Mom! Crib ready for next newborn!', '', 3400)
              }
              break
            }
          }
        }
        if (Array.isArray(nursStaff) && occSlots.length > 0) {
          nursStaff.forEach((ns, i) => {
            if (nowMs < ns.pauseUntil) {
              animateAvatarLocomotion(ns.av, false, 0, tSec + i)
              if (ns.av.docHands) {
                ns.av.docHands.handL.position.set(-0.22, 1.05 + Math.sin(tSec * 4 + i) * 0.05, 0.52)
                ns.av.docHands.handR.position.set(0.22, 1.05 - Math.sin(tSec * 4 + i) * 0.05, 0.52)
              }
              return
            }
            const tgt = occSlots[ns.slotCursor % occSlots.length]
            const dx = tgt.standX - ns.av.group.position.x, dz = tgt.standZ - ns.av.group.position.z, d = Math.hypot(dx, dz)
            if (d < 0.35) {
              ns.av.group.rotation.y = Math.atan2(tgt.x - ns.av.group.position.x, tgt.z - ns.av.group.position.z)
              ns.slotCursor = (ns.slotCursor + 1) % Math.max(1, occSlots.length)
              ns.pauseUntil = nowMs + 3400 + i * 450
              if (Math.random() < 0.32) {
                const linesVi = ns.role === 'doctor'
                  ? ['🩺 Nhịp tim & thân nhiệt bé ổn định lắm!', '👶 Kiểm tra lồng ấp NICU — bé lớn khỏe rồi!']
                  : ['🍼 Cho bé bú ấm & đắp chăn cẩn thận nè!', '💖 Em bé ngủ ngoan quá chừng luôn!']
                const linesEn = ns.role === 'doctor'
                  ? ['🩺 Baby vitals & warmth look perfect!', '👶 NICU incubator check complete — healthy!']
                  : ['🍼 Tucked in warm and cozy!', '💖 Sleeping so peacefully!']
                const pool = isViNow ? linesVi : linesEn
                showAvatarShout(ns.av, pool[Math.floor(Math.random() * pool.length)], '', 2800)
              }
            } else {
              ns.av.group.position.x += (dx / d) * 2.0 * dt
              ns.av.group.position.z += (dz / d) * 2.0 * dt
              ns.av.group.rotation.y = Math.atan2(dx, dz)
              animateAvatarLocomotion(ns.av, true, 0, tSec + i)
            }
          })
        }
      }

      if (typeof recepNpc !== 'undefined' && recepNpc?.rig) {
        if (nowMs < recepCelebrateUntil) {
          animateAvatarLocomotion(recepNpc, false, 0, tSec, 'jump_joy')
        } else {
          animateAvatarLocomotion(recepNpc, false, 0, tSec)
          if (recepNpc.leftArm) recepNpc.leftArm.rotation.x = -0.78 + Math.sin(tSec * 14) * 0.14
          if (recepNpc.rightArm) recepNpc.rightArm.rotation.x = -0.78 + Math.cos(tSec * 15) * 0.14
        }
      }
      if (typeof mkKeeper !== 'undefined' && mkKeeper?.rig) {
        if (nowMs < marketCelebrateUntil) {
          animateAvatarLocomotion(mkKeeper, false, 0, tSec, 'jump_joy')
        } else {
          animateAvatarLocomotion(mkKeeper, false, 0, tSec)
          if (mkKeeper.rightArm) mkKeeper.rightArm.rotation.x = -0.45 + Math.sin(tSec * 3.0) * 0.16
        }
      }
      if (Array.isArray(spaNursesV253)) {
        spaNursesV253.forEach((sn, i) => {
          if (nowMs < sn.pauseUntil) { animateAvatarLocomotion(sn.av, false, 0, tSec + i); return }
          const [tx, tz] = sn.wp[sn.idx]
          const dx = tx - sn.av.group.position.x, dz = tz - sn.av.group.position.z, d = Math.hypot(dx, dz)
          if (d < 0.35) { sn.idx = (sn.idx + 1) % sn.wp.length; sn.pauseUntil = nowMs + 2600 }
          else { sn.av.group.position.x += (dx / d) * 1.85 * dt; sn.av.group.position.z += (dz / d) * 1.85 * dt; sn.av.group.rotation.y = Math.atan2(dx, dz); animateAvatarLocomotion(sn.av, true, 0, tSec + i) }
        })
      }

      if (Array.isArray(storyPatients)) {
        let escortTarget = null
        storyPatients.forEach((sp, i) => {
          if (sp.celebrateUntil && nowMs < sp.celebrateUntil) {
            sp.av.rig.rotation.z = 0; sp.av.group.position.y = 0
            animateAvatarLocomotion(sp.av, false, 0, tSec + i, 'jump_joy')
            return
          }
          const st = sp.arc[sp.stage % sp.arc.length]
          const reached = stepNpcAlongPath(sp, sp.av, st.x, st.z, 2.75, dt, tSec + i, 1)
          if (!reached) {
            sp.av.rig.rotation.z = 0; sp.av.group.position.y = 0
            if (st.mode === 'bed_rest') escortTarget = sp.av.group.position
          } else {
            sp.timer += dt
            if (st.mode === 'surgery' || st.mode === 'bed_rest') {
              sp.av.group.position.y = st.mode === 'surgery' ? 0.92 : 0.62
              sp.av.rig.rotation.z = Math.PI / 2 - 0.15
              if (st.mode === 'surgery' && sp.timer > 4.8) applyBandage(sp.av, 'chest')
            } else {
              sp.av.rig.rotation.z = 0; sp.av.group.position.y = 0
              animateAvatarLocomotion(sp.av, false, 0, tSec + i, st.mode === 'dance' ? 'jump_joy' : st.mode === 'run' ? 'run' : st.mode === 'eat' ? 'eat' : '')
            }
            if (sp.timer >= st.hold) {
              if (st.mode === 'elevator') applyBandage(sp.av, 'none')
              sp.timer = 0
              sp.stage = (sp.stage + 1) % sp.arc.length
              sp._path = null
              const nextSt = sp.arc[sp.stage]
              if (Math.random() < 0.7) showAvatarShout(sp.av, isViNow ? nextSt.vi : nextSt.en, '', 3200)
            }
          }
        })
        if (escortNurse) {
          const ex = escortTarget ? escortTarget.x + 1.05 : -28.0
          const ez = escortTarget ? escortTarget.z + 0.65 : -24.0
          const reachedE = stepNpcAlongPath(escortAgent, escortNurse, ex, ez, 2.95, dt, tSec, 1)
          if (reachedE) animateAvatarLocomotion(escortNurse, false, 0, tSec)
        }
      }

      if (Array.isArray(docCourierNurses)) {
        docCourierNurses.forEach((dn, idx) => {
          const isVis = dn.floor === 2 ? floor2Group.visible : floor1Group.visible
          if (!isVis) return
          if (nowMs < dn.pauseUntil) {
            animateAvatarLocomotion(dn.av, false, 0, tSec + idx, 'highfive')
            return
          }
          const [tx, tz] = dn.wps[dn.idx]
          const reached = stepNpcAlongPath(dn, dn.av, tx, tz, 2.55, dt, tSec + idx, dn.floor)
          if (reached) {
            dn.idx = (dn.idx + 1) % dn.wps.length
            dn._path = null
            dn.pauseUntil = nowMs + 2400
            if (Math.random() < 0.6) showAvatarShout(dn.av, isViNow ? dn.shoutVi : dn.shoutEn, '', 3000)
          }
        })
      }

      if (nowMs > socialBreakState.nextAt && socialBreakState.mode === 'none') {
        const modes = ['karaoke', 'canteen', 'kids']
        socialBreakState.mode = modes[socialBreakState.cycleIdx % modes.length]
        socialBreakState.cycleIdx++
        socialBreakState.endsAt = nowMs + 45000
        socialBreakCrew.forEach((sb) => {
          sb._path = null
          const m = socialBreakState.mode
          const txt = m === 'karaoke'
            ? (isViNow ? '🎤 Giờ giải lao! Sang Karaoke nhảy cùng bệnh nhân nào!' : '🎤 Sunny Break Time! Karaoke party with patients!')
            : m === 'canteen'
              ? (isViNow ? '🍜 Trực xong rồi! Qua Căn Tin ăn súp cùng Chef Sunny!' : '🍜 Break time! Grabbing lunch with Chef Sunny!')
              : (isViNow ? '🎡 Ghé Khu Trẻ Em cổ vũ các bé chơi nào!' : '🎡 Break time! Cheering the kids at Playground!')
          showAvatarShout(sb.av, txt, '', 3800)
        })
      } else if (socialBreakState.mode !== 'none' && nowMs > socialBreakState.endsAt) {
        socialBreakState.mode = 'none'
        socialBreakState.nextAt = nowMs + 135000
        socialBreakCrew.forEach((sb) => { sb._path = null })
      }
      socialBreakCrew.forEach((sb, i) => {
        const m = socialBreakState.mode
        const tx = m === 'karaoke' ? (-54.5 + i * 3.0) : m === 'canteen' ? (-1.5 + i * 3.0) : m === 'kids' ? (-26.5 + i * 2.6) : sb.homeX
        const tz = m === 'karaoke' ? 27.0 : m === 'canteen' ? 35.8 : m === 'kids' ? -2.5 : sb.homeZ
        const reached = stepNpcAlongPath(sb, sb.av, tx, tz, 2.7, dt, tSec + i, 1)
        if (reached) {
          animateAvatarLocomotion(sb.av, false, 0, tSec + i, m === 'karaoke' ? 'jump_joy' : m === 'canteen' ? 'eat' : m === 'kids' ? 'highfive' : '')
        }
      })

      if (!chefSoupState.active && nowMs > chefSoupState.nextAt) {
        chefSoupState.active = true
        chefSoupState.endsAt = nowMs + 45000
        chefSoupSign.sprite.visible = true
        if (typeof chefNpc !== 'undefined') showAvatarShout(chefNpc, isViNow ? '🍲🔥 Mẻ Súp Vàng vừa ra lò! Ai ghé quầy trong 45s nhận FREE!' : '🍲🔥 Golden Soup ready! Tap counter in 45s for a FREE bowl!', '', 4500)
      } else if (chefSoupState.active && nowMs > chefSoupState.endsAt) {
        chefSoupState.active = false
        chefSoupState.nextAt = nowMs + 185000
        chefSoupSign.sprite.visible = false
      }

      if (lostVisitorState.runTo) {
        const doneRun = stepNpcAlongPath(lostVisitorState, lostVisitorNpc, lostVisitorState.runTo.x, lostVisitorState.runTo.z, 3.1, dt, tSec, 1)
        if (doneRun) lostVisitorState.runTo = null
      } else if (!lostVisitorState.active && nowMs > lostVisitorState.nextAt) {
        lostVisitorState.active = true
        lostVisitorState.qIdx = (lostVisitorState.qIdx + 1) % LOST_QUESTIONS_V253.length
        lostVisitorNpc.group.position.set(-2.5, 0, 3.8)
        lostQBadge.sprite.visible = true
      } else {
        animateAvatarLocomotion(lostVisitorNpc, false, 0, tSec)
      }

      // V25.4 STAFF HIGH-5 OVERRIDE ANIMATION (Boss Sunny click -> instant High-5!)
      if (typeof staffNpcRegistry !== 'undefined') {
        staffNpcRegistry.forEach((stf) => {
          if (stf.highFiveUntil && nowMs < stf.highFiveUntil && stf.av?.group) {
            if (typeof stf.faceX === 'number' && typeof stf.faceZ === 'number') {
              const wp = new THREE.Vector3(); stf.av.group.getWorldPosition(wp)
              const parentRot = stf.av.group.parent ? stf.av.group.parent.rotation.y : 0
              stf.av.group.rotation.y = Math.atan2(stf.faceX - wp.x, stf.faceZ - wp.z) - parentRot
            }
            animateAvatarLocomotion(stf.av, false, 0, tSec, 'highfive')
          }
        })
      }
      if (typeof megaTvRing !== 'undefined') {
        const pulse = 1.0 + Math.sin(tSec * 3.6) * 0.08
        megaTvRing.scale.set(pulse, pulse, 1)
      }
      if (nowMs - lastTvSlideAt > 6000) {
        lastTvSlideAt = nowMs
        tvSlideIdxV252 = (tvSlideIdxV252 + 1) % TV_ORGAN_SLIDES_V252.length
        drawLiveTvSlide(tvSlideIdxV252)
      }
      if (Array.isArray(medSnackTvGroups)) {
        medSnackTvGroups.forEach((tv, idx) => {
          if ((tv.floorNum === 1 && !floor1Group.visible) || (tv.floorNum === 2 && !floor2Group.visible)) return
          if (playerPos && Math.hypot(playerPos.x - tv.grp.position.x, playerPos.z - tv.grp.position.z) > 36) return
          const organs = tv.holo?.userData?.organs
          if (organs) {
            organs.forEach((om, oi) => { om.visible = oi === tvSlideIdxV252 })
            tv.holo.rotation.y = tSec * 1.15 + idx
            tv.holo.scale.setScalar(1.0 + Math.sin(tSec * 4.5) * 0.08)
          }
        })
      }
      if (nowMs - lastKarDrawAt > 2400) {
        if (!playerPos || Math.hypot(playerPos.x - KARAOKE_POS.x, playerPos.z - KARAOKE_POS.z) < 34) {
          lastKarDrawAt = nowMs
          karLineIdx++
          if (karLineIdx % 3 === 0) karSongIdx = (karSongIdx + 1) % KARAOKE_SONGS_V252.length
          refreshKaraokeLyricsScreen(tSec)
        }
      }
      for (const [av, until] of globalCelebrateTargets.entries()) {
        if (nowMs < until) animateAvatarLocomotion(av, false, 0, tSec, 'jump_joy')
        else globalCelebrateTargets.delete(av)
      }


      // 6. V24 Director-Spawned Autonomous Task NPCs!
      if (Array.isArray(customSpawnedNpcs) && customSpawnedNpcs.length > 0) {
        customSpawnedNpcs.forEach((cn, idx) => {
          if (cn.task === 'karaoke_dance') {
            cn.av.rig.position.y = Math.abs(Math.sin(tSec * 5.2 + idx)) * 0.22
            cn.av.rig.rotation.z = Math.sin(tSec * 4.5 + idx) * 0.15
          } else if (nowMs < cn.pauseUntil) {
            animateAvatarLocomotion(cn.av, false, 0, tSec)
          } else {
            const [tx, tz] = cn.wps[cn.idx]
            const dx = tx - cn.av.group.position.x, dz = tz - cn.av.group.position.z
            const dist = Math.hypot(dx, dz)
            if (dist < 0.35) {
              cn.idx = (cn.idx + 1) % cn.wps.length
              cn.pauseUntil = nowMs + 2600 + Math.random() * 2000
            } else {
              cn.av.group.position.x += (dx / dist) * 2.2 * dt
              cn.av.group.position.z += (dz / dist) * 2.2 * dt
              cn.av.group.rotation.y = Math.atan2(dx, dz)
              animateAvatarLocomotion(cn.av, true, 0, tSec)
            }
          }
          if (nowMs > cn.nextShoutAt) {
            cn.nextShoutAt = nowMs + 9000 + Math.random() * 9000
            const bank = NPC_TASK_LINES[cn.task] || NPC_TASK_LINES.lobby_greet
            const pool = isViNow ? bank.vi : bank.en
            showAvatarShout(cn.av, pool[Math.floor(Math.random() * pool.length)], '', 3200)
          }
        })
      }

      // 3. V25.3 REAL HALLWAY BABY DELIVERY: Maternity (-88.7, 18.6) -> Spine -> Cross-Corridor -> Nursery Crib (-25.5, 16.5) -> Return!
      if (typeof matCycle !== 'undefined') {
        const BASE_HALL_WPS = [
          [-84.0, 22.0], [-71.0, 22.0], [-68.0, 22.0], [-68.0, 15.0], [-53.0, 15.0], [-38.5, 15.0], [-36.0, 16.5], [-33.5, 16.5],
        ]
        const tgtSlot = matCycle.targetSlot || (Array.isArray(nurserySlots) ? nurserySlots[0] : null)
        const BABY_TO_NURSERY_WPS = tgtSlot ? [...BASE_HALL_WPS, [tgtSlot.standX, tgtSlot.standZ]] : BASE_HALL_WPS
        const NURSERY_BACK_WPS = [...BASE_HALL_WPS].reverse()
        matCycle.timer += dt
        if (matCycle.stage === 0) {
          babyParadeActive = false
          matNurse.group.visible = !charactersHiddenForEdit
          matNurse.group.position.set(-85.3, 0, 20.2)
          matNurse.group.rotation.y = -Math.PI / 2
          babyGroup.visible = false
          animateAvatarLocomotion(matDoc, false, 0, tSec)
          if (matDoc.docHands) { matDoc.docHands.handR.position.set(0.24, 1.2 + Math.sin(tSec * 4) * 0.06, 0.56); matDoc.docHands.handL.position.set(-0.22, 1.12, 0.44) }
          animateAvatarLocomotion(matNurse, false, 0, tSec)
          if (matCycle.timer > 1.2 && matCycle.timer < 1.35) {
            showAvatarShout(matDoc, isViNow ? '🩺 Hít thở đều nhé! Sắp chào đón em bé rồi!' : '🩺 Deep breaths! Baby is almost here!', '', 3400)
          }
          if (matCycle.timer > 6.0) {
            matCycle.stage = 1; matCycle.timer = 0; matCycle.isGirl = !matCycle.isGirl; matCycle.wpIdx = 0
            babyWrapMat.color.set(matCycle.isGirl ? '#f9a8d4' : '#93c5fd')
            babyWrapMat.opacity = 1.0; babyHeadMat.opacity = 1.0
            babyGroup.visible = !charactersHiddenForEdit
            babyGroup.position.set(-88.0, 1.18, 18.8)
            showAvatarShout(matDoc, isViNow ? '🎉 Chúc mừng! Một bé thật khỏe mạnh đã chào đời! 👶' : '🎉 Congratulations! A healthy newborn arrived! 👶', '', 4200)
            showAvatarShout(matMom, isViNow ? '💖 Ôi con yêu của mẹ!!' : '💖 Welcome to the world, little one!!', '', 3800)
          }
        } else if (matCycle.stage === 1) {
          const dx = -87.2 - matNurse.group.position.x, dz = 19.0 - matNurse.group.position.z, d = Math.hypot(dx, dz)
          if (d > 0.28) {
            matNurse.group.position.x += (dx / d) * 2.4 * dt
            matNurse.group.position.z += (dz / d) * 2.4 * dt
            matNurse.group.rotation.y = Math.atan2(dx, dz)
            animateAvatarLocomotion(matNurse, true, 0, tSec)
          } else if (matCycle.timer > 2.2) {
            // Pick a genuinely EMPTY crib or NICU incubator (if all 16 full, graduate oldest slot cleanly!)
            let emptySlot = Array.isArray(nurserySlots) ? nurserySlots.find((s) => !s.occupied) : null
            if (!emptySlot && Array.isArray(nurserySlots) && nurserySlots.length > 0) {
              emptySlot = [...nurserySlots].sort((a, b) => a.dischargeAt - b.dischargeAt)[0]
              emptySlot.occupied = false; emptySlot.babyGrp.visible = false
            }
            matCycle.targetSlot = emptySlot
            matCycle.stage = 2; matCycle.timer = 0; matCycle.wpIdx = 0; babyParadeActive = true
            const slotLbl = emptySlot?.type === 'incubator' ? (isViNow ? 'lồng ấp NICU trống' : 'an empty NICU incubator') : (isViNow ? 'nôi trống Phòng Sơ Sinh' : 'an empty Nursery crib')
            showAvatarShout(matNurse, isViNow ? `👶 Bế em bé qua ${slotLbl} giữ ấm nào!` : `👶 Carrying newborn down the hall to ${slotLbl}!`, '', 4200)
          }
        } else if (matCycle.stage === 2) {
          babyParadeActive = true
          const wp = BABY_TO_NURSERY_WPS[matCycle.wpIdx]
          if (wp) {
            const dx = wp[0] - matNurse.group.position.x, dz = wp[1] - matNurse.group.position.z, d = Math.hypot(dx, dz)
            if (d < 0.45) {
              matCycle.wpIdx++
            } else {
              matNurse.group.position.x += (dx / d) * 3.1 * dt
              matNurse.group.position.z += (dz / d) * 3.1 * dt
              matNurse.group.rotation.y = Math.atan2(dx, dz)
              animateAvatarLocomotion(matNurse, true, 0, tSec)
              const fwdX = Math.sin(matNurse.group.rotation.y), fwdZ = Math.cos(matNurse.group.rotation.y)
              babyGroup.position.set(matNurse.group.position.x + fwdX * 0.48, 1.15, matNurse.group.position.z + fwdZ * 0.48)
              babyGroup.rotation.y = matNurse.group.rotation.y
            }
          } else {
            matCycle.stage = 3; matCycle.timer = 0; babyParadeActive = false
            // Tuck baby neatly INSIDE the actual empty crib/incubator — zero floating, zero vanishing!
            babyGroup.visible = false
            if (tgtSlot) {
              matNurse.group.rotation.y = Math.atan2(tgtSlot.x - matNurse.group.position.x, tgtSlot.z - matNurse.group.position.z)
              tgtSlot.occupied = true
              tgtSlot.swMat.color.set(matCycle.isGirl ? '#f9a8d4' : '#93c5fd')
              tgtSlot.babyGrp.visible = true
              tgtSlot.dischargeAt = nowMs + 85000 + Math.random() * 45000
            }
            showAvatarShout(matNurse, isViNow ? '👶💖 Đã đặt bé êm ái vào nôi Phòng Sơ Sinh!' : '👶💖 Newborn safely tucked into their Nursery Crib!', '', 3800)
            if (Array.isArray(nursStaff) && nursStaff[0]) {
              showAvatarShout(nursStaff[0].av, isViNow ? '👋 Cảm ơn Nurse Hannah! Đội ngũ NICU chăm bé kỹ nhé!' : '👋 Thanks Nurse Hannah! Our NICU team will care for baby!', '', 3400)
            }
          }
        } else if (matCycle.stage === 3) {
          animateAvatarLocomotion(matNurse, false, 0, tSec, 'highfive')
          if (matCycle.timer > 3.5) {
            matCycle.stage = 4; matCycle.timer = 0; matCycle.wpIdx = 0
          }
        } else if (matCycle.stage === 4) {
          const wp = NURSERY_BACK_WPS[matCycle.wpIdx]
          if (wp) {
            const dx = wp[0] - matNurse.group.position.x, dz = wp[1] - matNurse.group.position.z, d = Math.hypot(dx, dz)
            if (d < 0.45) {
              matCycle.wpIdx++
            } else {
              matNurse.group.position.x += (dx / d) * 3.2 * dt
              matNurse.group.position.z += (dz / d) * 3.2 * dt
              matNurse.group.rotation.y = Math.atan2(dx, dz)
              animateAvatarLocomotion(matNurse, true, 0, tSec)
            }
          } else {
            matCycle.stage = 0; matCycle.timer = 0
          }
        }
      }
    }

    if (floor2Group.visible) {
      if (nowMs < f2PauseUntil) {
        animateAvatarLocomotion(f2RoamPat, false, 0, tSec)
        animateAvatarLocomotion(f2RoamNur, false, 0, tSec)
      } else {
        const [tx, tz] = f2Waypoints[f2WpIdx]
        const dx = tx - f2RoamPat.group.position.x, dz = tz - f2RoamPat.group.position.z
        const dist = Math.hypot(dx, dz)
        if (dist < 0.3) {
          f2WpIdx = (f2WpIdx + 1) % f2Waypoints.length
          f2PauseUntil = nowMs + 3600
          showAvatarShout(f2RoamPat, isViNow ? '🧪 Tới phòng xét nghiệm tiếp theo!' : '🧪 Heading to the next lab room!', '', 2800)
        } else {
          f2RoamPat.group.position.x += (dx / dist) * 2.3 * dt
          f2RoamPat.group.position.z += (dz / dist) * 2.3 * dt
          f2RoamPat.group.rotation.y = Math.atan2(dx, dz)
          animateAvatarLocomotion(f2RoamPat, true, 0, tSec)
        }
        const ndx = (f2RoamPat.group.position.x + 1.2) - f2RoamNur.group.position.x
        const ndz = (f2RoamPat.group.position.z - 0.8) - f2RoamNur.group.position.z
        const ndist = Math.hypot(ndx, ndz)
        if (ndist > 0.35) {
          f2RoamNur.group.position.x += (ndx / ndist) * 2.5 * dt
          f2RoamNur.group.position.z += (ndz / ndist) * 2.5 * dt
          f2RoamNur.group.rotation.y = Math.atan2(ndx, ndz)
          animateAvatarLocomotion(f2RoamNur, true, 0, tSec)
        } else animateAvatarLocomotion(f2RoamNur, false, 0, tSec)
      }
    }

    if (floor3Group.visible && Array.isArray(chapelNpcs)) {
      for (let i = 0; i < chapelNpcs.length; i++) {
        const ch = chapelNpcs[i]
        ch.avatar.rig.position.y = Math.sin(tSec * 1.6 + i) * 0.025
        ch.avatar.rig.rotation.x = 0.09 + Math.sin(tSec * 1.1 + i) * 0.03
        if (nowMs > ch.nextChatterAt) {
          ch.nextChatterAt = nowMs + 9500 + Math.random() * 14000
          const pool = isViNow ? ch.linesVi : ch.linesEn
          showAvatarShout(ch.avatar, pool[Math.floor(Math.random() * pool.length)], '', 3200)
        }
      }
    }
  }

  // Enable Soft Shadows across all 4 floors!
  ;[floor1Group, floor2Group, floor3Group, floor4Group].forEach((grp) => {
    grp.traverse((obj) => {
      if (obj.isMesh) {
        if (obj.name && obj.name.startsWith('walkable-')) {
          obj.receiveShadow = true
        } else if (obj.material && !obj.material.transparent && obj.geometry?.type !== 'PlaneGeometry') {
          obj.castShadow = true
          obj.receiveShadow = true
        }
      }
    })
  })

  // --- 3D FLOATING +XP POPUP ENGINE ---
  const floatingXps = []
  function spawnFloatingXp3D(x, y, z, text = '+5 XP ✨', color = '#ffd166') {
    const sp = makeTextSprite(text, 'rgba(29,78,74,0.95)', color, 0.54)
    sp.sprite.position.set(x, y + 2.45, z)
    sp.sprite.material.depthTest = false
    sp.sprite.renderOrder = 30
    rootScene.add(sp.sprite)
    floatingXps.push({ sprite: sp.sprite, age: 0, maxAge: 1.75 })
  }
  function updateFloatingXps(dt) {
    for (let i = floatingXps.length - 1; i >= 0; i--) {
      const fx = floatingXps[i]
      fx.age += dt
      fx.sprite.position.y += dt * 1.15
      fx.sprite.material.opacity = Math.max(0, 1 - (fx.age / fx.maxAge))
      if (fx.age >= fx.maxAge) {
        rootScene.remove(fx.sprite)
        if (fx.sprite.material.map) fx.sprite.material.map.dispose()
        fx.sprite.material.dispose()
        floatingXps.splice(i, 1)
      }
    }
  }

  let activeFloorNum = 1
  function setActiveFloor(floorNum) {
    activeFloorNum = Math.max(1, Math.min(4, Number(floorNum || 1)))
    floor1Group.visible = activeFloorNum === 1
    floor2Group.visible = activeFloorNum === 2
    floor3Group.visible = activeFloorNum === 3
    floor4Group.visible = activeFloorNum === 4
  }
  function getActiveClickables() { return clickablesByFloor[activeFloorNum] || clickablesByFloor[1] }
  function getActiveWalkables() { return walkableByFloor[activeFloorNum] || walkableByFloor[1] }


  function triggerKidCry(kidName) {
    const kn = kidsPlayNpcs.find((k) => k.name === kidName) || kidsPlayNpcs[0]
    if (!kn) return false
    kn.cryingUntil = performance.now() + 120000
    kn.nextCryShoutAt = performance.now() + 5500
    updateSpriteText(kn.av.nameTag, `😭 ${kn.name}`, 'rgba(254,226,226,0.96)', '#b91c1c')
    showAvatarShout(kn.av, activeLangForWorld === 'vi' ? '😭 Oa oa oa! Cho bé kẹo đi!!' : '😭 Waaah! I want candy!!', '', 3600)
    return true
  }
  function comfortKidWithCandy(kidName) {
    const kn = kidsPlayNpcs.find((k) => k.name === kidName) || kidsPlayNpcs[0]
    if (!kn) return false
    kn.cryingUntil = 0
    updateSpriteText(kn.av.nameTag, kn.name, 'rgba(255,255,255,0.94)', '#1f1a17')
    showAvatarShout(kn.av, activeLangForWorld === 'vi' ? '🍬😊 Hết khóc rồi! Cảm ơn nhiều nha!' : '🍬😊 Yay! All better — thank you!', '', 3600)
    return true
  }
  function isKidCrying(kidName) {
    const kn = kidsPlayNpcs.find((k) => k.name === kidName)
    return Boolean(kn && kn.cryingUntil && performance.now() < kn.cryingUntil)
  }

  // =========================================================================
  // V25.4 STAFF NPC REGISTRY & BOSS SUNNY HIGH-5 SYSTEM (ALL STAFF NPCs!)
  // =========================================================================
  const staffNpcRegistry = new Map()
  const staffPickMeshesByFloor = { 1: [], 2: [], 3: [], 4: [] }
  function registerStaffNpcV254(id, name, av, floorNum = 1, role = 'nurse') {
    if (!av || !av.group) return
    const cleanId = String(id)
    const entry = { id: cleanId, name: String(name || cleanId), av, floorNum, role, highFiveUntil: 0, faceX: null, faceZ: null }
    staffNpcRegistry.set(cleanId, entry)
    ;[av.hitBox, av.body, av.head, av.nameTag?.sprite].forEach((m) => {
      if (!m) return
      m.userData = { ...(m.userData || {}), dirStaffId: cleanId, dirStaffName: entry.name, dirStaffRole: role }
      if (m !== av.nameTag?.sprite && staffPickMeshesByFloor[floorNum]) staffPickMeshesByFloor[floorNum].push(m)
    })
  }

  // Register EVERY staff NPC across Floors 1-4!
  if (typeof recepNpc !== 'undefined') registerStaffNpcV254('staff_reception', '💁‍♀️ Reception', recepNpc, 1, 'reception')
  if (typeof mkKeeper !== 'undefined') registerStaffNpcV254('staff_market_mia', '🛍️ Mia (Shop)', mkKeeper, 1, 'shop')
  if (typeof chefNpc !== 'undefined') registerStaffNpcV254('staff_chef_sunny', '👨‍🍳 Chef Sunny', chefNpc, 1, 'chef')
  if (typeof nsNurse !== 'undefined') registerStaffNpcV254('staff_nurse_joy', '👩‍⚕️ Nurse Joy', nsNurse, 1, 'nurse')
  if (typeof hallNurse !== 'undefined') registerStaffNpcV254('staff_nurse_chloe', '👩‍⚕️ Nurse Chloe', hallNurse, 1, 'nurse')
  if (typeof deptDoctors !== 'undefined' && deptDoctors instanceof Map) {
    deptDoctors.forEach((docAv, deptId) => registerStaffNpcV254(`staff_doc_${deptId}`, `🩺 Dr. ${deptId.toUpperCase()}`, docAv, 1, 'doctor'))
  }
  if (typeof erStaffActors !== 'undefined' && Array.isArray(erStaffActors)) {
    erStaffActors.forEach((ea, i) => registerStaffNpcV254(`staff_er_${i}`, ea.name, ea.av, 1, ea.role || 'nurse'))
  }
  if (typeof surgDocs !== 'undefined' && Array.isArray(surgDocs)) {
    surgDocs.forEach((sd, i) => registerStaffNpcV254(`staff_surg_doc_${i}`, sd.name, sd.av, 1, 'doctor'))
  }
  if (typeof surgNurseMeiOr !== 'undefined') registerStaffNpcV254('staff_surg_mei_or', '🔪 Nurse Mei-Or', surgNurseMeiOr, 1, 'nurse')
  if (typeof escortNurse !== 'undefined') registerStaffNpcV254('staff_escort_zoe', '🔪 Nurse Zoe', escortNurse, 1, 'nurse')
  if (typeof nursStaff !== 'undefined' && Array.isArray(nursStaff)) {
    nursStaff.forEach((ns, i) => registerStaffNpcV254(`staff_nicu_${i}`, ns.name, ns.av, 1, ns.role || 'nurse'))
  }
  if (typeof spaMassageDocs !== 'undefined' && Array.isArray(spaMassageDocs)) {
    spaMassageDocs.forEach((sd, i) => registerStaffNpcV254(`staff_spa_doc_${i}`, sd.name, sd.av, 1, 'doctor'))
  }
  if (typeof spaNursesV253 !== 'undefined' && Array.isArray(spaNursesV253)) {
    spaNursesV253.forEach((sn, i) => registerStaffNpcV254(`staff_spa_nurse_${i}`, sn.name, sn.av, 1, 'nurse'))
  }
  if (typeof matDoc !== 'undefined') registerStaffNpcV254('staff_mat_sophia', '🩺 Dr. Sophia', matDoc, 1, 'doctor')
  if (typeof matNurse !== 'undefined') registerStaffNpcV254('staff_mat_hannah', '👶 Nurse Hannah', matNurse, 1, 'nurse')
  if (typeof matRoamStaff !== 'undefined' && Array.isArray(matRoamStaff)) {
    matRoamStaff.forEach((ms, i) => registerStaffNpcV254(`staff_mat_${i}`, ms.name, ms.av, 1, ms.role || 'nurse'))
  }
  if (typeof docCourierNurses !== 'undefined' && Array.isArray(docCourierNurses)) {
    docCourierNurses.forEach((dn, i) => registerStaffNpcV254(`staff_courier_${i}`, dn.name, dn.av, dn.floor || 1, 'nurse'))
  }
  if (typeof socialBreakCrew !== 'undefined' && Array.isArray(socialBreakCrew)) {
    socialBreakCrew.forEach((sb, i) => registerStaffNpcV254(`staff_break_${i}`, sb.name, sb.av, 1, sb.role || 'nurse'))
  }
  if (typeof f2Nurse !== 'undefined') registerStaffNpcV254('staff_f2_ava', '👩‍⚕️ Nurse Ava (2F)', f2Nurse, 2, 'nurse')
  if (typeof drRay !== 'undefined') registerStaffNpcV254('staff_f2_ray', '📸 Dr. Ray (X-Ray)', drRay, 2, 'doctor')
  if (typeof f2RoamNur !== 'undefined') registerStaffNpcV254('staff_f2_mei', '👩‍⚕️ Nurse Mei (2F)', f2RoamNur, 2, 'nurse')
  if (typeof chapelNurse !== 'undefined') registerStaffNpcV254('staff_f3_grace', '👩‍⚕️ Nurse Grace', chapelNurse, 3, 'nurse')
  if (typeof vetNurse !== 'undefined') registerStaffNpcV254('staff_f4_hana', '👩‍⚕️ Vet Nurse Hana', vetNurse, 4, 'nurse')

  function getStaffPickMeshes(floorNum = 1) {
    return staffPickMeshesByFloor[floorNum] || []
  }
  function getStaffNpcWorldPos(staffId) {
    const e = staffNpcRegistry.get(staffId)
    if (!e?.av?.group) return null
    const v = new THREE.Vector3()
    e.av.group.getWorldPosition(v)
    return { x: v.x, z: v.z, floor: e.floorNum, name: e.name }
  }
  function triggerStaffHighFive(staffId, bossName = '👑 Boss Sunny', bossX = null, bossZ = null) {
    const e = staffNpcRegistry.get(staffId)
    if (!e?.av?.group) return false
    e.highFiveUntil = performance.now() + 3000
    e.faceX = bossX
    e.faceZ = bossZ
    const viLines = [
      `🙌 High-five ${bossName}!! Ca trực hôm nay hết nước chấm!`,
      `🙌 Đập tay nào ${bossName}!! SunnyCare số 1 luôn!`,
      `🙌 Yehh ${bossName} tới thăm! Em làm việc hăng say liền!`,
      `🙌 High-five sếp ${bossName}!! Chúc bệnh viện luôn đông vui!`,
    ]
    const enLines = [
      `🙌 High-five ${bossName}!! Best shift ever!`,
      `🙌 Up top, ${bossName}!! SunnyCare rocks!`,
      `🙌 Awesome seeing you, ${bossName}!! High-five!`,
    ]
    const pool = activeLangForWorld === 'vi' ? viLines : enLines
    showAvatarShout(e.av, pool[Math.floor(Math.random() * pool.length)], '', 3400)
    return true
  }

  return {
    applyCustomHospitalLayout,
    setArchitectEditModeVisual,
    setCharactersHiddenForEdit,
    getArchitectHandleMeshes: () => archHandleMeshes,
    pickArchItemAtRay,
    getArchItemInfo,
    snapArchPosition,
    moveArchItemLive,
    getEditableObjectsMeta: () => { ensureEditableObjectsReady(); return Object.fromEntries(Object.entries(EDITABLE_OBJECTS_META).map(([k, v]) => [k, { id: v.id, label: v.label, baseX: v.baseX, baseZ: v.baseZ, baseRotY: v.baseRotY, baseScale: v.baseScale || 1 }])) },
    getEditableWingsMeta: () => Object.fromEntries(Object.entries(EDITABLE_WING_META).map(([k, v]) => [k, { label: v.label, cx: v.cx, cz: v.cz, w: v.w, d: v.d, color: v.color }])),
    requestSpaMassageAt,
    triggerKidCry,
    triggerKidCelebrate,
    triggerNpcCelebrate,
    setPlayerLevelVisual,
    triggerReceptionCelebrate,
    triggerMarketCelebrate,
    triggerRippleCheer,
    getActiveSurpriseState,
    completeLostVisitorQuest,
    getStaffPickMeshes,
    getStaffNpcWorldPos,
    triggerStaffHighFive,
    comfortKidWithCandy,
    isKidCrying,
    clickables,
    getActiveClickables,
    getActiveWalkables,
    setActiveFloor,
    animateRooftopPets,
    animateHospitalNurses,
    getRooftopPetPosition,
    spawnFloatingXp3D,
    updateFloatingXps,
    walkableFloors,
    lobbyFloor,
    rug,
    examFloor,
    deptDoors,
    deptDoctors,
    doorPivot: deptDoors.internal.pivot,
    // [V26_1D3_WORLD_EXPORTS]
    // [V26_1F3_WORLD_NPC_REFS]
    chefNpc: typeof chefNpc !== 'undefined' ? chefNpc : null, recepNpc: typeof recepNpc !== 'undefined' ? recepNpc : null,
    floor1Group, floor2Group, clickablesByFloor, deptDoctors, surgDocs: typeof surgDocs !== 'undefined' ? surgDocs : [],
    aiDoctorAvatar: deptDoctors.internal.avatar,
    animateAiDoctor,
    animateDepartmentDoors,
    animateAmbientNpcs,
    setPartitionWallFade,
    applyHospitalExpansion,
    applyWorldLanguage,
    updateQueueTv,
    updateWayfinder,
    syncWardBedsVisual,
    setCanteenUnlockedVisual,
    updateCanteenMenuBoard,
    setRestroomStallsVisual,
    triggerWardBedAction,
    setCinemaUnlockedVisual,
    setTablePlateVisible(tableId, vis) { const m = canteenTableMeshes.get(Number(tableId)); if (m) m.plate.visible = Boolean(vis) },
    updateProximityLabels(px, pz) {
      WARD_BED_POSITIONS.forEach((bp) => {
        const m = wardBedMeshes.get(bp.bed)
        if (!m) return
        const d = Math.hypot(px - bp.x, pz - bp.z)
        const show = d < 16.5
        m.bedTag.sprite.visible = show
        if (!show) m.reqTag.sprite.visible = false
        else if (m.reqTag.lastKey && !m.reqTag.lastKey.startsWith('|')) m.reqTag.sprite.visible = true
      })
      gymLabels.forEach(({ gm, lbl }) => {
        lbl.sprite.visible = Math.hypot(px - gm.x, pz - gm.z) < 16.0
      })
    },
  }
}
