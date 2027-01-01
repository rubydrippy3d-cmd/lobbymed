import { DOCTOR_NPC_ROSTER_V2, DOCTOR_ROOM_PLANS_V2 } from '/doctor_roster.js?v=26stg2e'
import { pickNurseContextLine, pickTsundereLine, pickTsundereExtraV17 } from '/nurse_lines.js?v=26stg2e'
import * as THREE from 'three'
import {
  DEPARTMENTS_5,
  FLOOR2_TASKS_6,
  GYM_MACHINES_10,
  ROOFTOP_PETS_8,
  NURSE_INTRO_SLIDES_3,
  STORY_CHAPTERS_4,
  MEDICAL_SYSTEMS_13,
  createTranslator,
  getLocalizedNpcLines,
  getSavedLang,
  saveLang,
} from '/i18n.js?v=26stg2e'
import {
  AI_DOCTOR_DESK_POS,
  DEPT_LIST,
  PATIENT_MAIN_CHAIR_POS,
  RECEPTION_FRONT_POS,
  SIDE_CHAIR_SLOTS,
  CANTEEN_COUNTER_POS,
  CHAPEL_ALTAR_POS,
  CHAPEL_PEW_SEATS,
  ELEVATOR_POS,
  HALLWAY_ROOMS_5,
  NURSE_STATION_POS,
  RESTROOM_POS,
  OUTDOOR_SPAWN_POS,
  MAIN_GATE_POS,
  CANTEEN_TABLES_6,
  WC_DOOR_WAIT_POS,
  KIDS_ZONE_POS,
  CINEMA_ENTRANCE_POS,
  CINEMA_POPCORN_POS,
  MARKET_POS,
  MATERNITY_POS,
  KARAOKE_POS,
  BATHHOUSE_POS,
  MEADOWVIEW_HOUSES,
  MEDSNACK_TV_POSITIONS,
  setAvatarCosmetics,
  setAvatarUniform,
  createPetMesh,
  isPositionInsideExamRoom,
  TV_WAIT_POS,
  WARD_BED_POSITIONS,
  WARD_VENDING_POS,
  getDeptRoomPositions,
  setAvatarCarry,
  animateAvatarLocomotion,
  applyBandage,
  buildHospitalWorld,
  createAvatar,
  createOrbitCameraController,
  resolveHospitalMovement,
  computeHospitalPath,
  showAvatarShout,
  showLiveShoutCard,
  updateSpriteText,
} from '/world.js?v=26stg2e'

// --- LANGUAGE & I18N ---
let uiLang = getSavedLang() // Global English-First! Only Vietnamese when player chooses Tiếng Việt!
// [V26_1B_SANITIZED_T]
const _rawT_V261B = createTranslator(() => uiLang)
const I18N_OVERRIDES_V261B = {
  en: {
    withAiDoctor: 'With your doctor', aiDoctorName: 'Doctor', prefixDoctor: '🩺 Doctor: ',
    snackBar: '🧃 Snack Bar · Support SunnyCare', vendTitle: '🧃 Snack Bar · Support SunnyCare',
    vendSub: 'Pick a cozy snack or drink to support SunnyCare Hospital!',
    vendNote: 'Every treat helps keep SunnyCare cozy, vibrant & free for everyone!',
    // [V26_1C_I18N_NO_12H_AND_1B3]
    vendPayBtn: '💳 Support SunnyCare', hintVending: '🧃 Snack Bar · Support SunnyCare (E)',
    endVisitBtn: '🚪 End Visit', tipEndVisit: 'End this consultation visit',
    endConsultTitle: 'End Visit?',
    endConsultBody: 'Ending this visit closes your current ticket. You can walk around SunnyCare and check in again anytime!',
    endConsultNo: 'Stay in Visit', endConsultYes: '🚪 End Visit',
    tipUniformQuick: 'Switch Patient Uniform / Original Outfit', sumUrgRoutine: '🟢 Routine Visit',
    cityViewBtn: '🗺️ Map View', followViewBtn: '🎥 Follow', povOff: '👁️ POV: Off', povOn: '👁️ POV: On',
    checkinLaterBtn: "🚶 I'll Check In Later (Explore First)",
    warpFloor4Btn: '🐾 4F · Rooftop Rescue Pets',
    // [V26_1D_TOAST_DOC_FREE_I18N]
    recepAskMore: '💬 Not yet, I have a question',
    toastDocFree: '🩺 The doctor is free — opening your consultation chat!',
  },
  vi: {
    withAiDoctor: 'Đang khám cùng Bác sĩ', aiDoctorName: 'Bác sĩ', prefixDoctor: '🩺 Bác sĩ: ',
    snackBar: '🧃 Quầy Nước · Ủng Hộ SunnyCare', vendTitle: '🧃 Quầy Nước · Ủng Hộ SunnyCare',
    vendSub: 'Chọn một món nước hoặc bánh nhỏ để ủng hộ Bệnh viện SunnyCare nhé!',
    vendNote: 'Mỗi món quà nhỏ giúp giữ SunnyCare luôn đông vui và miễn phí cho mọi người!',
    vendPayBtn: '💳 Ủng Hộ SunnyCare', hintVending: '🧃 Quầy Nước · Ủng Hộ SunnyCare (E)',
    endVisitBtn: '🚪 Kết Thúc Khám', tipEndVisit: 'Kết thúc phiên khám hiện tại',
    endConsultTitle: 'Kết Thúc Phiên Khám?',
    endConsultBody: 'Kết thúc phiên khám sẽ đóng vé hiện tại. Bạn có thể dạo chơi tại SunnyCare và đăng ký khám lại bất cứ lúc nào!',
    endConsultNo: 'Ở Lại Tiếp Tục Khám', endConsultYes: '🚪 Kết Thúc Khám',
    tipUniformQuick: 'Đổi Đồng Phục Bệnh Nhân / Đồ Gốc', sumUrgRoutine: '🟢 Khám thường quy',
    cityViewBtn: '🗺️ Xem Bản Đồ', followViewBtn: '🎥 Theo Nhân Vật', povOff: '👁️ Góc Nhìn: Tắt', povOn: '👁️ Góc Nhìn: Bật',
    checkinLaterBtn: '🚶 Tôi sẽ Đăng Ký Khám sau (Đi dạo trước)',
    warpFloor4Btn: '🐾 4F · Sân Thượng Cứu Hộ Thú Cưng',
    // [V26_1D_TOAST_DOC_FREE_VI]
    recepAskMore: '💬 Chưa, mình muốn hỏi thêm Bác sĩ',
    toastDocFree: '🩺 Bác sĩ đang rảnh — đang mở khung chat khám bệnh!',
  },
}
function t(key, vars) {
  const lk = uiLang === 'vi' ? 'vi' : 'en'
  let out = I18N_OVERRIDES_V261B[lk]?.[key]
  if (out === undefined) out = _rawT_V261B(key, vars)
  if (typeof out === 'string') {
    if (vars && typeof vars === 'object') for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v))
    if (key !== 'ciDisclaimer' && key !== 'sumDisclaimer') {
      out = out.replace(/With AI Doctor/g, 'With your doctor').replace(/AI Doctor/g, 'Doctor').replace(/Bác [Ss]ĩ AI/g, 'Bác sĩ')
        .replace(/Quầy Nước Ủng Hộ(?: Nâng Cấp)? AI/g, 'Quầy Nước SunnyCare').replace(/Ủng hộ nâng cấp AI|ủng hộ nâng cấp AI/g, 'Ủng hộ SunnyCare')
        .replace(/Support AI|Upgrade AI/gi, 'Support SunnyCare')
    }
  }
  return out
}
const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 860

// --- SESSION ---
const STORE_KEY = 'sunnycare_session_v3'
const PLAYER_AUTH_KEY = 'sunnycare_player_auth_token_v19'
const GUEST_TOKEN_KEY = 'sunnycare_guest_token_v25'
let playerAuthToken = ''
let guestSessionToken = ''
let playerAccount = null
const allOnlinePlayersMap = new Map()
try { playerAuthToken = localStorage.getItem(PLAYER_AUTH_KEY) || '' } catch {}
try { guestSessionToken = localStorage.getItem(GUEST_TOKEN_KEY) || '' } catch {}
function getActivePlayerToken() { return playerAuthToken || guestSessionToken || '' }
function getPlayerAuthHeaders(extra = {}) {
  const h = { ...extra }
  const tok = getActivePlayerToken()
  if (tok) h['x-player-token'] = tok
  return h
}
async function ensurePlayerSessionToken() {
  if (playerAuthToken || guestSessionToken) return getActivePlayerToken()
  try {
    const r = await fetch('/api/player/session', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname || 'Visitor' }),
    })
    const d = r.ok ? await r.json().catch(() => ({})) : {}
    if (d?.playerToken) {
      guestSessionToken = d.playerToken
      if (d.playerId) session.playerId = d.playerId
      try { localStorage.setItem(GUEST_TOKEN_KEY, guestSessionToken) } catch {}
      saveSession()
    }
  } catch {}
  return getActivePlayerToken()
}

const GUEST_STORE_KEY = 'sunnycare_guest_session_v24'
let session = {
  playerId: 'guest-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
  nickname: '',
  email: '',
  color: '#e85d56',
  ticketId: '',
  ticketCode: '',
  department: '',
  soundMuted: false,
  m1QueueNum: 0,
  m1DeadlineAt: 0,
  m1Failed: false,
}
if (playerAuthToken) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
    if (saved && saved.playerId && !String(saved.playerId).startsWith('guest-')) session = { ...session, ...saved }
  } catch {}
} else {
  try {
    const savedGuest = JSON.parse(localStorage.getItem(GUEST_STORE_KEY) || '{}')
    if (savedGuest && savedGuest.playerId) session = { ...session, ...savedGuest }
  } catch {}
}
function saveSession() {
  try {
    localStorage.setItem(playerAuthToken ? STORE_KEY : GUEST_STORE_KEY, JSON.stringify(session))
  } catch {}
}

const COLORS = ['#e85d56', '#2a9d8f', '#457b9d', '#f4a261', '#8e6bbf', '#d97757', '#43aa8b']
let selectedColor = session.color || COLORS[0]

// --- RECEPTION QUEUE TV CHALLENGE + 10-MINUTE MISSION 1 COUNTDOWN & FAIL/SKIP LOOP ---
const M1_CHECKIN_LIMIT_MS = 10 * 60 * 1000 // 10 minutes urgency countdown!
if (!session.m1QueueNum || session.m1QueueNum < 100) {
  session.m1QueueNum = 103 + Math.floor(Math.random() * 45)
  saveSession()
}
let myReceptionQueueNum = Number(session.m1QueueNum)
let myReceptionQueueCode = `Q${myReceptionQueueNum}`
let tvCurrentNum = session.m1Failed ? myReceptionQueueNum + 1 : (session.m1DeadlineAt ? myReceptionQueueNum : myReceptionQueueNum - 2)
let tvTurnReached = Boolean(session.ticketId || session.m1DeadlineAt)
let tvSkippedMine = Boolean(session.m1Failed)
let tvTimerHandle = null

function getTvNextList() {
  const arr = []
  for (let i = 1; i <= 3; i++) arr.push(`Q${tvCurrentNum + i}`)
  return arr
}

function getMission1RemainingSec() {
  if (!session.m1DeadlineAt || session.ticketId || session.m1Failed) return null
  return Math.max(0, Math.ceil((Number(session.m1DeadlineAt) - Date.now()) / 1000))
}

function failMission1Timeout() {
  session.m1Failed = false
  session.m1DeadlineAt = 0
  saveSession()
}

function retryMission1() {
  session.m1Failed = false
  session.m1DeadlineAt = 0
  myReceptionQueueNum = myReceptionQueueNum + 3
  session.m1QueueNum = myReceptionQueueNum
  myReceptionQueueCode = `Q${myReceptionQueueNum}`
  tvCurrentNum = myReceptionQueueNum - 2
  tvTurnReached = false
  tvSkippedMine = false
  saveSession()
  playDingDong([523, 659])
  showToast(t('m1RetryToast', { mine: myReceptionQueueCode }), 4000)
  startReceptionQueueTvTimer()
  updateMissionHud()
}

// --- RUNTIME STATE ---
let ticketData = null
let inExamRoom = false
let isSeated = false
let consultMinimized = false
let doctorActivity = 'idle'
let hospitalHalfW = 14.0
let lastNowServing = 'A000'
let lastPingSeen = ''
let lastAdviceSeen = ''
let lastSentLobbySeen = ''
let lastBlockedDoorToastAt = 0
let lastRejectAlertId = ''
let isBannedFlag = false
let pendingShoutImg = ''
let pendingShoutText = ''
let selectedSnackId = ''
let jumpY = 0
let jumpVy = 0
let onlinePlayerCount = 1
let playerProfile = { xp: 0, level: 1, nextXp: 120, friends: [], friendRequestsIn: [], friendRequestsOut: [], socialNotifs: [], gymCountToday: 0, hiCountToday: 0, storyLv3Seen: false, assignedDrinkBed: 1, assignedFoodBed: 2 }
let wardBeds = []
let todayCanteenMenu = null
let wardDrinksPool = []
let carryingTask = null // { type: 'drink'|'food', bed: number, label: string, xpReward: number }
let activeGymMachine = null // GYM_MACHINES_10 entry
let poppedPlayer = null // { id, nickname, level }
let currentEbmCase = null
let ebmShowOrigEn = false
let currentBedModalNum = 1
let lastLockedCanteenToastAt = 0
let lastLockedExamToastAt = 0
let currentFloor = 1
let museStatus = { pendingCount: 0, minRoomsToWake: 1, isBreakTime: false }
let urineQuest = { active: false, collected: false, deadlineAt: 0 }
let chapelSeatPos = null
let activeFloor2Task = null
let activeRooftopPet = null
let exitedGameFlag = false
let pendingInteract = null
let activeStoryChapter = 1
let myCompanionPet = null
let myCompanionPetId = '' 
const seenShoutIds = new Set()

// Check-in 2-step state
let pickedSystem = null
let pickedSymptoms = new Set()

// Quick-answer builder state
let lastQuickAnsMsgId = ''
const quickAnsSelections = new Map() // qIdx -> chosen option string

let _sharedAudioCtxV252 = null
function playDingDong(pattern = [660, 880]) {
  if (session.soundMuted) return
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    if (!_sharedAudioCtxV252) _sharedAudioCtxV252 = new AudioCtx()
    if (_sharedAudioCtxV252.state === 'suspended') void _sharedAudioCtxV252.resume()
    const ctx = _sharedAudioCtxV252
    pattern.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'; osc.frequency.value = freq
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.14)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35)
      osc.connect(gain); gain.connect(ctx.destination)
      osc.start(ctx.currentTime + i * 0.14); osc.stop(ctx.currentTime + i * 0.14 + 0.36)
    })
  } catch {}
}

let toastTimer = null
function showToast(msg, ms = 3400) {
  const el = document.getElementById('toast-banner')
  if (!el) return
  el.textContent = msg
  el.classList.remove('hidden')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.add('hidden'), ms)
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function getDeptLabel(deptId) {
  const d = DEPARTMENTS_5[deptId] || DEPARTMENTS_5.internal
  return `${d.icon} ${uiLang === 'vi' ? d.vi : d.en}`
}
function getDeptObj(deptId) {
  return DEPARTMENTS_5[deptId] || DEPARTMENTS_5.internal
}

// --- 3D SCENE & ORBIT CAMERA (MOUSE + TOUCH + PINCH-ZOOM!) ---
const scene = new THREE.Scene()
scene.background = new THREE.Color('#9cd3f5')

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 720)
camera.position.set(0, 5.4, 14.5)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.06
document.getElementById('canvas-wrap').appendChild(renderer.domElement)

const world = buildHospitalWorld(scene)

const me = createAvatar(selectedColor, session.ticketCode ? `#${session.ticketCode} ${session.nickname}` : (session.nickname || t('you')), 'patient')
me.group.position.set(OUTDOOR_SPAWN_POS.x, 0, OUTDOOR_SPAWN_POS.z)
me.group.rotation.y = -Math.PI / 2
me.group.rotation.y = Math.PI
scene.add(me.group)

const remotePlayers = new Map()
const shoutFeedEl = document.getElementById('shout-feed')

// --- CONTROLS: KEYBOARD + VIRTUAL JOYSTICK + TOUCH + CLICK-TO-WALK ---
const keys = {}
const joyVec = { fwd: 0, right: 0 }
let clickTarget = null
let walkWaypointsV25 = []
let stuckWatchV25 = { x: 0, z: 0, since: 0 }
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()

function handleCanvasShortClick(e) {
  if (isBannedFlag) return
  const rect = renderer.domElement.getBoundingClientRect()
  mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(mouse, camera)

  // 1. Check tapping a REAL REMOTE PLAYER first (Say Hi +5 XP & Friend!)
  const remoteHitMeshes = []
  for (const [pid, av] of remotePlayers.entries()) {
    if (!av.isDirector && !av.isStaffDoc && av.body && av.head) {
      av.body.userData = { interact: 'player', playerId: pid, nickname: av.playerNick || 'Visitor', level: av.playerLevel || 1 }
      av.head.userData = av.body.userData
      remoteHitMeshes.push(av.body, av.head)
    }
  }
  const hitsPlayer = raycaster.intersectObjects(remoteHitMeshes, false)
  if (hitsPlayer.length > 0) {
    const ud = hitsPlayer[0].object.userData || {}
    if (ud.interact === 'player') {
      void onTapRealPlayer(ud.playerId, ud.nickname, ud.level)
      return
    }
  }

  const hitsObj = raycaster.intersectObjects(world.getActiveClickables ? world.getActiveClickables() : world.clickables, false)
  if (hitsObj.length > 0) {
    const hitO = hitsObj[0], ud = { ...(hitO.object.userData || {}) }, wp = new THREE.Vector3()
    hitO.object.getWorldPosition(wp)
    if (ud.seatX !== undefined) { ud.seatX = wp.x; ud.seatZ = wp.z }
    if (ud.tableX !== undefined) { ud.tableX = wp.x; ud.tableZ = wp.z }
    if (ud.stallX !== undefined) { ud.stallX = wp.x; ud.stallZ = wp.z }
    if (ud.tubX !== undefined) { ud.tubX = wp.x; ud.tubZ = wp.z }
    if (ud.bedX !== undefined) { ud.bedX = wp.x; ud.bedZ = wp.z }
    walkToAndInteract(ud.interact, ud.deptId, ud, hitO.point)
    return
  }

  const hitsFloor = raycaster.intersectObjects(world.getActiveWalkables ? world.getActiveWalkables() : world.walkableFloors, false)
  if (hitsFloor.length > 0) {
    isSeated = false
    chapelSeatPos = null
    pendingInteract = null
    const destPt = hitsFloor[0].point
    const pathPts = typeof computeHospitalPath === 'function' ? computeHospitalPath(me.group.position.x, me.group.position.z, destPt.x, destPt.z, currentFloor) : [{ x: destPt.x, z: destPt.z }]
    walkWaypointsV25 = pathPts.slice(1)
    clickTarget = new THREE.Vector3(pathPts[0].x, 0, pathPts[0].z)
    stuckWatchV25 = { x: me.group.position.x, z: me.group.position.z, since: performance.now() }
  }
}

const camCtrl = createOrbitCameraController(renderer.domElement, {
  initialYaw: 0,
  initialPitch: 0.36,
  initialDistance: isTouchDevice() ? 9.8 : 8.8,
  minDistance: 4.0,
  maxDistance: 128.0,
  onShortClick: handleCanvasShortClick,
})

// Virtual Joystick Setup (Mobile)
;(function initVirtualJoystick() {
  const base = document.getElementById('joy-base')
  const knob = document.getElementById('joy-knob')
  if (!base || !knob) return
  let activeTouchId = null
  const maxR = 38

  function updateFromPoint(cx, cy) {
    const rect = base.getBoundingClientRect()
    const ox = rect.left + rect.width / 2
    const oy = rect.top + rect.height / 2
    let dx = cx - ox
    let dy = cy - oy
    const d = Math.hypot(dx, dy)
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR }
    knob.style.transform = `translate(${dx}px, ${dy}px)`
    const dead = 6
    if (d < dead) {
      joyVec.fwd = 0; joyVec.right = 0
    } else {
      isSeated = false
      activeGymMachine = null; chapelSeatPos = null
      clickTarget = null
      joyVec.right = dx / maxR
      joyVec.fwd = -dy / maxR
    }
  }
  function resetJoy() {
    activeTouchId = null
    joyVec.fwd = 0; joyVec.right = 0
    knob.style.transform = 'translate(0px, 0px)'
  }

  base.addEventListener('touchstart', (e) => {
    e.stopPropagation()
    const tch = e.changedTouches[0]
    activeTouchId = tch.identifier
    updateFromPoint(tch.clientX, tch.clientY)
  }, { passive: true })
  base.addEventListener('touchmove', (e) => {
    e.preventDefault(); e.stopPropagation()
    for (const tch of Array.from(e.touches)) {
      if (tch.identifier === activeTouchId) updateFromPoint(tch.clientX, tch.clientY)
    }
  }, { passive: false })
  base.addEventListener('touchend', (e) => {
    for (const tch of Array.from(e.changedTouches)) {
      if (tch.identifier === activeTouchId) resetJoy()
    }
  }, { passive: true })
  base.addEventListener('touchcancel', resetJoy, { passive: true })
})()

document.getElementById('mob-jump-btn').onclick = () => {
  isSeated = false
  activeGymMachine = null; chapelSeatPos = null
  if (jumpY <= 0.02) jumpVy = 6.4
}
document.getElementById('mob-chat-toggle').onclick = () => {
  const bar = document.getElementById('shout-bar')
  bar.classList.toggle('mobile-collapsed')
  if (!bar.classList.contains('mobile-collapsed')) {
    document.getElementById('btn-shout-close-mob').style.display = 'inline-block'
    document.getElementById('shout-input').focus()
  }
}
document.getElementById('btn-shout-close-mob').onclick = () => {
  document.getElementById('shout-bar').classList.add('mobile-collapsed')
}

window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
  const k = e.key.toLowerCase()
  keys[k] = true
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    isSeated = false
    activeGymMachine = null; chapelSeatPos = null
    clickTarget = null
  }
  if (e.code === 'Space') {
    e.preventDefault()
    isSeated = false
    activeGymMachine = null; chapelSeatPos = null
    if (jumpY <= 0.02) jumpVy = 6.4
  }
  if (k === 'e') triggerNearestInteraction()
  if (k === 'v') togglePovMode()
})
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false })

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  syncMobileChromeVisibility()
})

function syncMobileChromeVisibility() {
  const mob = isTouchDevice()
  document.getElementById('btn-mobile-menu').style.display = 'none'
  document.getElementById('btn-shout-close-mob').style.display = mob ? 'inline-block' : 'none'
  if (!mob) {
    document.getElementById('shout-bar').classList.remove('mobile-collapsed')
    document.getElementById('mobile-menu-pop').classList.add('hidden')
  }
}

// --- WELCOME ID MODAL (STEP 0) ---
function openWelcomeModal() {
  const picker = document.getElementById('wel-color-picker')
  picker.innerHTML = ''
  COLORS.forEach((c) => {
    const sw = document.createElement('button')
    sw.type = 'button'
    sw.className = 'color-swatch' + (c === selectedColor ? ' active' : '')
    sw.style.background = c
    sw.onclick = () => {
      selectedColor = c
      session.color = c
      if (!me.isWearingUniform) me.bodyMat.color.set(c)
      saveSession()
      picker.querySelectorAll('.color-swatch').forEach((x) => x.classList.remove('active'))
      sw.classList.add('active')
    }
    picker.appendChild(sw)
  })
  document.getElementById('wel-nick').value = session.nickname || ''
  document.getElementById('wel-lang').value = uiLang
  document.getElementById('wel-err').classList.add('hidden')
  document.getElementById('modal-welcome').classList.remove('hidden')
}

document.getElementById('wel-lang').addEventListener('change', (e) => applyUiLanguage(e.target.value))
document.getElementById('btn-welcome-go').onclick = () => {
  const nick = document.getElementById('wel-nick').value.trim()
  const errEl = document.getElementById('wel-err')
  if (nick.length < 2) {
    errEl.textContent = uiLang === 'vi' ? 'Nhập tên ID ít nhất 2 ký tự để bạn bè nhận ra nhé!' : 'Please enter a nickname (2+ chars) so friends recognize you!'
    errEl.classList.remove('hidden')
    return
  }
  errEl.classList.add('hidden')
  session.nickname = nick.slice(0, 20)
  session.color = selectedColor
  saveSession()
  updateSpriteText(me.nameTag, session.ticketCode ? `#${session.ticketCode} ${session.nickname}` : session.nickname, 'rgba(255,255,255,0.95)', '#1f1a17')
  if (typeof applyUniformVisualV23 === 'function') applyUniformVisualV23()
  document.getElementById('modal-welcome').classList.add('hidden')
  startReceptionQueueTvTimer()
  updateMissionHud()
  // [V26_STG1_TRIGGER_KEVIN_INTRO] Launch Dr. Kevin 7-beat 60s intro on first visit!
  setTimeout(() => { if (typeof window.startKevinIntroDialogueStg1 === 'function') window.startKevinIntroDialogueStg1(false) }, 320)
}
document.getElementById('wel-nick').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('btn-welcome-go').click()
})

// --- TV RECEPTION QUEUE TICKER (WITH SKIP ON FAIL + 10-MIN URGENCY TIMER) ---
function refreshQueueTv3D() {
  let calling = tvTurnReached ? myReceptionQueueCode : `Q${tvCurrentNum}`
  let sub = t('tvGoDesk')
  let highlight = tvTurnReached && !session.ticketId && !session.m1Failed
  if (session.ticketCode) {
    calling = lastNowServing !== 'A000' ? lastNowServing : session.ticketCode
    sub = getDeptLabel(ticketData?.department || session.department || 'internal')
    highlight = false
  } else if (session.m1Failed || tvSkippedMine) {
    calling = `Q${tvCurrentNum}`
    sub = t('tvSkippedSub', { mine: myReceptionQueueCode })
    highlight = false
  }
  world.updateQueueTv({
    header: t('tvTitle'),
    callingCode: calling,
    sub,
    nextList: getTvNextList(),
    highlight,
  })
}

function startReceptionQueueTvTimer() {
  clearInterval(tvTimerHandle)
  if (session.ticketId) { tvTurnReached = true; refreshQueueTv3D(); return }
  if (session.m1Failed) { tvSkippedMine = true; tvTurnReached = false; refreshQueueTv3D(); return }
  if (session.m1DeadlineAt) {
    tvTurnReached = true
    if (Date.now() >= Number(session.m1DeadlineAt)) { failMission1Timeout(); return }
    refreshQueueTv3D()
    return
  }
  refreshQueueTv3D()
  tvTimerHandle = setInterval(() => {
    if (session.ticketId || tvTurnReached || session.m1Failed) { clearInterval(tvTimerHandle); return }
    tvCurrentNum += 1
    if (tvCurrentNum >= myReceptionQueueNum) {
      tvCurrentNum = myReceptionQueueNum
      tvTurnReached = true
      session.m1DeadlineAt = Date.now() + M1_CHECKIN_LIMIT_MS
      saveSession()
      clearInterval(tvTimerHandle)
      playDingDong([587, 880])
      showToast(t('urgentReceptionNow', { mine: myReceptionQueueCode }), 4500)
    } else {
      playDingDong([523])
    }
    refreshQueueTv3D()
    updateMissionHud()
  }, 5500)
}

// Tick 10-minute Mission 1 urgency countdown every second!
setInterval(() => {
  if (!session.nickname || session.ticketId || session.m1Failed || !tvTurnReached || !session.m1DeadlineAt) return
  const left = getMission1RemainingSec()
  if (left !== null && left <= 0) {
    failMission1Timeout()
  } else {
    const chip = document.getElementById('m1-cd-chip')
    if (chip && left !== null) {
      chip.textContent = `⏱️ ${fmtMmSs(left)}`
      chip.className = 'm1-countdown-chip ' + (left <= 60 ? '' : left <= 180 ? 'warn' : 'ok')
    } else {
      updateMissionHud()
    }
  }
}, 1000)

// --- 2-STEP 13-SYSTEM MED SNACK CHECK-IN ---
function openCheckinModal() {
  if (!session.nickname) { openWelcomeModal(); return }
  pickedSystem = null
  pickedSymptoms.clear()
  document.getElementById('ci-symptoms').value = ''
  document.getElementById('ci-err').classList.add('hidden')
  const cdBox = document.getElementById('ci-cooldown-box')
  if (cdBox) cdBox.classList.add('hidden')
  document.getElementById('ci-step-1').classList.remove('hidden')
  document.getElementById('ci-step-2').classList.add('hidden')
  document.getElementById('ci-modal-title').textContent = t('ciStep1Title')
  renderSystem13Grid()
  document.getElementById('modal-checkin').classList.remove('hidden')
}

function renderSystem13Grid() {
  const grid = document.getElementById('sys-grid')
  grid.innerHTML = ''
  MEDICAL_SYSTEMS_13.forEach((sys) => {
    const dept = getDeptObj(sys.dept)
    const card = document.createElement('button')
    card.type = 'button'
    card.className = 'sys-card'
    card.innerHTML = `
      <span class="sys-card-icon">${sys.icon}</span>
      <span class="sys-card-name">${escapeHtml(uiLang === 'vi' ? sys.vi : sys.en)}</span>
      <span class="sys-card-dept" style="background:${dept.color};">${escapeHtml(uiLang === 'vi' ? dept.shortVi : dept.shortEn)}</span>
    `
    card.onclick = () => selectSystemStep2(sys)
    grid.appendChild(card)
  })
}

function selectSystemStep2(sys) {
  pickedSystem = sys
  pickedSymptoms.clear()
  document.getElementById('ci-step-1').classList.add('hidden')
  document.getElementById('ci-step-2').classList.remove('hidden')
  document.getElementById('ci-modal-title').textContent = `${sys.icon} ${uiLang === 'vi' ? sys.vi : sys.en}`
  const dept = getDeptObj(sys.dept)
  const badge = document.getElementById('ci-picked-dept-badge')
  badge.style.background = dept.color
  badge.textContent = getDeptLabel(dept.id)

  const chipWrap = document.getElementById('symp-chip-grid')
  chipWrap.innerHTML = ''
  const list = uiLang === 'vi' ? sys.symptomsVi : sys.symptomsEn
  list.forEach((label) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'symp-chip'
    btn.textContent = label
    btn.onclick = () => {
      if (pickedSymptoms.has(label)) {
        pickedSymptoms.delete(label)
        btn.classList.remove('selected')
      } else {
        pickedSymptoms.add(label)
        btn.classList.add('selected')
      }
    }
    chipWrap.appendChild(btn)
  })
}

document.getElementById('btn-ci-back').onclick = () => {
  document.getElementById('ci-step-2').classList.add('hidden')
  document.getElementById('ci-step-1').classList.remove('hidden')
  document.getElementById('ci-modal-title').textContent = t('ciStep1Title')
}
document.getElementById('btn-close-checkin').onclick = () => document.getElementById('modal-checkin').classList.add('hidden')
const btnCiExploreFirst = document.getElementById('btn-ci-explore-first')
if (btnCiExploreFirst) btnCiExploreFirst.onclick = () => {
  document.getElementById('modal-checkin').classList.add('hidden')
  checkinSnoozedV17 = true
  try { sessionStorage.setItem('sunnycare_v17_ci_snooze', '1') } catch {}
  document.getElementById('checkin-remind-bar')?.classList.add('hidden')
  showToast(t('checkinSnoozedToast'), 4200)
}

let _submittingCheckinV25 = false
document.getElementById('btn-submit-checkin').onclick = async () => {
  if (_submittingCheckinV25) return
  const submitBtnEl = document.getElementById('btn-submit-checkin')
  const errEl = document.getElementById('ci-err')
  errEl.classList.add('hidden')
  const note = document.getElementById('ci-symptoms').value.trim()
  const chosenArr = Array.from(pickedSymptoms)
  if (chosenArr.length === 0 && note.length < 3) {
    errEl.textContent = t('ciPickOneErr')
    errEl.classList.remove('hidden')
    return
  }

  _submittingCheckinV25 = true
  if (submitBtnEl) submitBtnEl.disabled = true
  await ensurePlayerSessionToken()
  try {
  const res = await fetch('/api/ticket', {
    method: 'POST',
    headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      playerId: session.playerId,
      nickname: session.nickname || 'Visitor',
      bodySystem: pickedSystem?.id || 'general',
      bodySystemLabel: pickedSystem ? (uiLang === 'vi' ? pickedSystem.vi : pickedSystem.en) : '',
      selectedSymptoms: chosenArr,
      symptoms: note,
      language: uiLang,
      color: selectedColor,
      isUnder18: Boolean(checkinIsUnder18V26),
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 403 && data.banned) { showBannedOverlay(data.error); return }
  if (!res.ok) {
    errEl.textContent = data.error || 'Could not submit check-in.'
    errEl.classList.remove('hidden')
    return
  }
  if (data.playerToken && !playerAuthToken) {
    guestSessionToken = data.playerToken
    try { localStorage.setItem(GUEST_TOKEN_KEY, guestSessionToken) } catch {}
  }
  // [V26_1A_CHECKIN_DUP_RESPONSE]
  ticketData = data.ticket
  if (data.queueStatus) window.__lastQueueStatusV261A = data.queueStatus
  session.ticketId = ticketData.id
  session.ticketCode = ticketData.ticketCode
  session.department = ticketData.department || 'internal'
  if (data.duplicateMerged) {
    saveSession()
    document.getElementById('modal-checkin').classList.add('hidden')
    openActiveTicketDedupModalV261A()
    return
  }
  tvTurnReached = true
  tvSkippedMine = false
  session.m1Failed = false
  session.m1DeadlineAt = 0
  saveSession()
  updateSpriteText(me.nameTag, `#${session.ticketCode} ${session.nickname}`, 'rgba(255,255,255,0.95)', '#1f1a17')
  // [V26_1D2_CLEAN_OLD_CHAT_ON_CHECKIN] Wipe any previous ticket chat/summary/birthyear before opening new ticket
  window.__consultOpenAnywhereV261A = false; consultMinimized = false; lastAdviceSeen = ''
  const _oldChatBox1D2 = document.getElementById('chat-box'); if (_oldChatBox1D2) _oldChatBox1D2.innerHTML = ''
  ;['modal-summary', 'modal-active-ticket-v261a', 'modal-receptionist', 'modal-lab'].forEach((id) => document.getElementById(id)?.classList.add('hidden'))
  const _byNew1D2 = document.getElementById('room-birthyear'); if (_byNew1D2) { _byNew1D2.value = ''; _byNew1D2.placeholder = 'YYYY' }
  // [V26_1C_CHECKIN_REWARD_AND_HIDE_BANNER]
  document.getElementById('modal-checkin').classList.add('hidden')
  document.getElementById('checkin-remind-bar')?.classList.add('hidden')
  if (data.profile) {
    applyPlayerProfile(data.profile, Boolean(data.leveledUp))
    if (typeof updateAccountChipV19 === 'function') updateAccountChipV19()
    if (typeof fetchAndRenderLeaderboardV16 === 'function') void fetchAndRenderLeaderboardV16()
  }
  if (Number(data.xpAdded || 0) > 0) {
    showToast(uiLang === 'vi' ? `🎉 Đăng ký khám thành công! +${data.xpAdded} XP · +${data.coinsAdded || 25} 🪙` : `🎉 Checked in! +${data.xpAdded} XP · +${data.coinsAdded || 25} 🪙`, 3800)
  }
  playDingDong([523, 659, 784])
  refreshQueueTv3D()
  updateMissionHud()
  if (typeof updateCheckinRemindBarV17 === 'function') updateCheckinRemindBarV17()
  // V26 Step 1: Open consult chat immediately so patient sees 0-second Doctor Greeting + Q1 buttons!
  if (typeof enterExamRoom === 'function') {
    await enterExamRoom(true)
  } else {
    document.getElementById('consult-panel')?.classList.remove('hidden')
    renderConsultHud()
  }
  if (typeof updateDoctorPagerV26 === 'function') updateDoctorPagerV26()
  } finally {
    _submittingCheckinV25 = false
    if (submitBtnEl) submitBtnEl.disabled = false
  }
}

// --- DOOR & INTERACTION LOGIC ---
function isDoctorDoorUnlocked() {
  return Boolean(ticketData && ['called', 'in_consult'].includes(ticketData.status))
}
// [V26_1A_RETURNING_CHECK]
function isReturningPatient() {
  return Boolean(ticketData && ['awaiting_labs', 'report_ready'].includes(ticketData.status))
}
function getMyDeptId() {
  return ticketData?.department || session.department || 'internal'
}

function handleInteract(kind, deptId = null, extra = {}) {
  if (isBannedFlag) return
  if (kind === 'rules') { document.getElementById('modal-rules').classList.remove('hidden'); return }
  if (kind === 'vending') { document.getElementById('modal-vending').classList.remove('hidden'); return }
  if (kind === 'gym') { void startGymWorkout(extra.gymId); return }
  if (kind === 'ward_vending') { openWardDrinkModal(); return }
  if (kind === 'ward_bed') { openWardBedModal(Number(extra.bed || 1)); return }
  if (kind === 'canteen') { openCanteenModal(); return }
  if (kind === 'canteen_preview') { openCanteenPreviewToast(); return }
  if (kind === 'restroom') { void onInteractRestroom(); return }
  if (kind === 'elevator') { openElevatorModal(); return }
  if (kind === 'floor2_task') { openFloor2TaskModal(extra.taskId); return }
  if (kind === 'chapel') { void openChapelModal(); return }
  if (kind === 'chapel_pew') { sitOnChapelPew(extra.seatX, extra.seatZ); return }
  if (kind === 'rooftop_pet') { openRooftopPetModal(extra.petId); return }
  if (kind === 'nurse_help') { openNurseGuideCard(); return }
  if (kind === 'checkin') {
    // [V26_1A_CHECKIN_DEDUP_GATE]
    if (isReturningPatient()) openReceptionistModal()
    else if (ticketData && ['waiting', 'called', 'in_consult'].includes(ticketData.status)) openActiveTicketDedupModalV261A()
    else if (false && !session.ticketId && session.m1Failed) {
      showToast(t('m1FailRecepToast', { mine: myReceptionQueueCode }), 4200)
    } else if (!tvTurnReached && !session.ticketId) {
      tvTurnReached = true
      if (!session.m1DeadlineAt) { session.m1DeadlineAt = Date.now() + M1_CHECKIN_LIMIT_MS; saveSession() }
      refreshQueueTv3D(); updateMissionHud(); openCheckinModal()
    } else openCheckinModal()
    return
  }
  if (kind === 'door') {
    if (inExamRoom) {
      if (isLockedInActiveConsult()) { showToast(t('lockedInExamToast'), 4500); return }
      exitExamRoom(); return
    }
    if (isDoctorDoorUnlocked()) {
      const myDept = getMyDeptId()
      if (deptId && deptId !== myDept) {
        showToast(t('wrongDoorToast', { other: getDeptLabel(deptId), mine: getDeptLabel(myDept) }), 3600)
      } else {
        void enterExamRoom(true)
      }
    } else if (isReturningPatient()) {
      openReceptionistModal()
    } else {
      showToast(t('toastNeedCheckin'))
    }
  }
}

function getNearestInteractable() {
  const px = me.group.position.x
  const pz = me.group.position.z
  if (currentFloor === 4) {
    const c4 = [
      { kind: 'elevator', deptId: null, extra: {}, label: uiLang === 'vi' ? '🛗 Thang Máy (1F·2F·3F) (E)' : '🛗 Elevator (1F·2F·3F) (E)', short: uiLang === 'vi' ? 'Thang Máy' : 'Elevator', d: Math.hypot(px - ELEVATOR_POS.x, pz - ELEVATOR_POS.z) },
    ]
    ROOFTOP_PETS_8.forEach((pet) => {
      const pos = world.getRooftopPetPosition ? world.getRooftopPetPosition(pet.id) : { x: pet.homeX, z: pet.homeZ }
      c4.push({ kind: 'rooftop_pet', deptId: null, extra: { petId: pet.id }, label: uiLang === 'vi' ? `${pet.species === 'cat' ? '🐱' : '🐶'} Chăm Sóc / Nhận Nuôi ${pet.name} (E)` : `${pet.species === 'cat' ? '🐱' : '🐶'} Care / Adopt ${pet.name} (E)`, short: pet.name, d: Math.hypot(px - pos.x, pz - pos.z) })
    })
    c4.sort((a, b) => a.d - b.d)
    return c4[0].d < 3.0 ? c4[0] : null
  }
  if (currentFloor === 3) {
    const c3 = [
      { kind: 'chapel', deptId: null, extra: {}, label: uiLang === 'vi' ? '🙏 Nhà Nguyện Ẩn Danh (E)' : '🙏 Anonymous Prayer Altar (E)', short: uiLang === 'vi' ? 'Cầu Nguyện' : 'Pray', d: Math.hypot(px - CHAPEL_ALTAR_POS.x, pz - CHAPEL_ALTAR_POS.z) },
      { kind: 'elevator', deptId: null, extra: {}, label: uiLang === 'vi' ? '🛗 Thang Máy (1F·2F·4F) (E)' : '🛗 Elevator (1F·2F·4F) (E)', short: uiLang === 'vi' ? 'Thang Máy' : 'Elevator', d: Math.hypot(px - ELEVATOR_POS.x, pz - ELEVATOR_POS.z) },
    ]
    CHAPEL_PEW_SEATS.forEach((ps) => c3.push({ kind: 'chapel_pew', deptId: null, extra: { seatX: ps.x, seatZ: ps.z }, label: uiLang === 'vi' ? '🪑 Ngồi Ghế Nhà Nguyện Cầu Nguyện (E)' : '🪑 Sit on Chapel Pew (E)', short: uiLang === 'vi' ? 'Ngồi Ghế' : 'Sit', d: Math.hypot(px - ps.x, pz - ps.z) }))
    c3.sort((a, b) => a.d - b.d)
    return c3[0].d < 3.2 ? c3[0] : null
  }
  if (currentFloor === 2) {
    const c2 = [
      { kind: 'elevator', deptId: null, extra: {}, label: uiLang === 'vi' ? '🛗 Thang Máy (1F·2F·3F·4F) (E)' : '🛗 Elevator (1F·2F·3F·4F) (E)', short: uiLang === 'vi' ? 'Thang Máy' : 'Elevator', d: Math.hypot(px - ELEVATOR_POS.x, pz - ELEVATOR_POS.z) },
    ]
    FLOOR2_TASKS_6.forEach((tk) => c2.push({ kind: 'floor2_task', deptId: null, extra: { taskId: tk.id }, label: `${tk.icon} ${uiLang === 'vi' ? tk.vi : tk.en} (+15 XP · E)`, short: tk.icon + ' Làm NV', d: Math.hypot(px - tk.x, pz - tk.z) }))
    MEDSNACK_TV_POSITIONS.filter((tv) => tv.floor === 2).forEach((tv) => c2.push({ kind: 'medsnack_tv', deptId: null, extra: { tvId: tv.id }, label: uiLang === 'vi' ? '📺 Mở TV Giáo Án Med Snack (E)' : '📺 Open Med Snack TV (E)', short: '📺 TV', d: Math.hypot(px - tv.x, pz - tv.z) }))
    c2.sort((a, b) => a.d - b.d)
    return c2[0].d < 3.6 ? c2[0] : null
  }
  const candidates = [
    { kind: 'restroom', deptId: null, extra: {}, label: uiLang === 'vi' ? (urineQuest.active ? '🧪 Lấy Mẫu Nước Tiểu Ngay! (E)' : '🚻 Phòng Vệ Sinh · Rửa Tay (+5 XP · E)') : (urineQuest.active ? '🧪 Collect Urine Sample! (E)' : '🚻 Restroom · Wash Hands (+5 XP · E)'), short: urineQuest.active ? (uiLang === 'vi' ? '🧪 Lấy Mẫu' : '🧪 Sample') : '🚻 WC', d: Math.hypot(px - RESTROOM_POS.x, pz - RESTROOM_POS.z) },
    { kind: 'elevator', deptId: null, extra: {}, label: uiLang === 'vi' ? '🛗 Mở Thang Máy (E)' : '🛗 Open Elevator (E)', short: uiLang === 'vi' ? 'Thang Máy' : 'Elevator', d: Math.hypot(px - ELEVATOR_POS.x, pz - ELEVATOR_POS.z) },
    { kind: 'checkin', deptId: null, label: t('hintCheckin'), short: uiLang === 'vi' ? 'Lễ Tân' : 'Check-in', d: Math.hypot(px - RECEPTION_FRONT_POS.x, pz - RECEPTION_FRONT_POS.z) },
    { kind: 'vending', deptId: null, label: t('hintVending'), short: uiLang === 'vi' ? 'Quầy Nước' : 'Snacks', d: (() => { const _v = world.getArchItemInfo?.('obj:obj_vending_lobby'); return Math.hypot(px - (_v ? _v.cx : 11.4), pz - (_v ? _v.cz : -1.2)) })() },
    { kind: 'rules', deptId: null, label: t('hintRules'), short: uiLang === 'vi' ? 'Nội Quy' : 'Rules', d: Math.hypot(px - 13.0, pz - 3.6) },
    { kind: 'market_shop', deptId: null, extra: {}, label: uiLang === 'vi' ? '🏪 Mở Chợ Nâng Cấp SunnyCare (20 Món · E)' : '🏪 Open SunnyCare Market (20 Items · E)', short: uiLang === 'vi' ? '🏪 Chợ' : '🏪 Shop', d: Math.hypot(px - MARKET_POS.x, pz - MARKET_POS.z) },
    { kind: 'kids_zone', deptId: null, extra: {}, label: uiLang === 'vi' ? '🎡 Chơi / Phát Kẹo Khu Trẻ Em (E)' : '🎡 Play / Give Candy in Kids Zone (E)', short: '🎡 Kids', d: Math.hypot(px - KIDS_ZONE_POS.x, pz - KIDS_ZONE_POS.z) },
    { kind: 'cinema_popcorn', deptId: null, extra: {}, label: uiLang === 'vi' ? '🍿 Lấy Bắp Rang VIP Lv.4 Miễn Phí (E)' : '🍿 Free Lv.4 VIP Popcorn (E)', short: '🍿 Popcorn', d: Math.hypot(px - CINEMA_POPCORN_POS.x, pz - CINEMA_POPCORN_POS.z) },
    { kind: 'karaoke_stage', deptId: null, extra: {}, label: uiLang === 'vi' ? '🎤 Hát & Nhảy Phòng Karaoke (E)' : '🎤 Sing & Dance at Karaoke (E)', short: '🎤 Karaoke', d: Math.hypot(px - KARAOKE_POS.x, pz - KARAOKE_POS.z) },
    { kind: 'bathhouse', deptId: null, extra: {}, label: uiLang === 'vi' ? '🛁 Tắm & Ngâm Bồn Thư Giãn (E)' : '🛁 Warm Shower & Cedar Soak (E)', short: '🛁 Bath', d: Math.hypot(px - BATHHOUSE_POS.x, pz - BATHHOUSE_POS.z) },
    { kind: 'maternity_room', deptId: null, extra: {}, label: uiLang === 'vi' ? '👶 Chúc Mừng Phòng Hộ Sinh (E)' : '👶 Cheer at Maternity Suite (E)', short: '👶 Maternity', d: Math.hypot(px - MATERNITY_POS.x, pz - MATERNITY_POS.z) },
    ...MEDSNACK_TV_POSITIONS.filter((tv) => tv.floor === 1).map((tv) => ({ kind: 'medsnack_tv', deptId: null, extra: { tvId: tv.id }, label: uiLang === 'vi' ? '📺 Mở TV Med Snack (Quiz + 3D · E)' : '📺 Open Med Snack TV (Quiz + 3D · E)', short: '📺 TV', d: Math.hypot(px - tv.x, pz - tv.z) })),
  ]
  DEPT_LIST.forEach((dept) => {
    const rPos = getDeptRoomPositions(dept.id)
    const dDist = Math.hypot(px - rPos.doorX, pz - rPos.doorZ)
    candidates.push({
      kind: 'door',
      deptId: dept.id,
      label: inExamRoom ? t('hintDoorOut') : `${dept.icon} ${dept.en}`,
      short: inExamRoom ? 'Exit' : dept.shortEn,
      d: dDist,
    })
  })
  candidates.push(
    // [V26_1B3_WARD_VEND_HINT]
    { kind: 'ward_vending', deptId: null, extra: {}, label: uiLang === 'vi' ? '🥤 Mở Máy Nước Miễn Phí (E)' : '🥤 Free Ward Drinks (E)', short: uiLang === 'vi' ? 'Nước Free' : 'Free Drink', d: Math.hypot(px - WARD_VENDING_POS.x, pz - WARD_VENDING_POS.z) },
    { kind: 'canteen', deptId: null, extra: {}, label: uiLang === 'vi' ? '🍽️ Đặt Món Tại Căn Tin (E)' : '🍽️ Order at Canteen (E)', short: uiLang === 'vi' ? 'Căn Tin' : 'Canteen', d: Math.hypot(px - CANTEEN_COUNTER_POS.x, pz - CANTEEN_COUNTER_POS.z) }
  )
  WARD_BED_POSITIONS.forEach((bp) => {
    candidates.push({
      kind: 'ward_bed', deptId: null, extra: { bed: bp.bed },
      label: uiLang === 'vi' ? `🛏️ Tương tác Giường #${bp.bed} (E)` : `🛏️ Visit Bed #${bp.bed} (E)`,
      short: uiLang === 'vi' ? `Giường #${bp.bed}` : `Bed #${bp.bed}`,
      d: Math.hypot(px - bp.x, pz - bp.z),
    })
  })
  GYM_MACHINES_10.forEach((gm) => {
    candidates.push({
      kind: 'gym', deptId: null, extra: { gymId: gm.id },
      label: `${gm.icon} ${uiLang === 'vi' ? 'Tập ' + gm.vi : 'Use ' + gm.en} (E)`,
      short: gm.icon + (uiLang === 'vi' ? ' Tập' : ' Train'),
      d: Math.hypot(px - gm.x, pz - gm.z),
    })
  })
  candidates.sort((a, b) => a.d - b.d)
  return candidates[0].d < 3.0 ? candidates[0] : null
}

function triggerNearestInteraction() {
  const near = getNearestInteractable()
  if (near) handleInteract(near.kind, near.deptId, near.extra || {})
}
const hintEl = document.getElementById('interact-hint')
hintEl.onclick = () => triggerNearestInteraction()
document.getElementById('mob-interact-btn').onclick = () => triggerNearestInteraction()

// --- SEAMLESS ROOM TRANSITIONS ---
// [V26_1A_SYNC_PANELS]
function syncRoomPanels() {
  const showConsult = (inExamRoom && !consultMinimized) || Boolean(window.__consultOpenAnywhereV261A)
  document.getElementById('consult-panel').classList.toggle('hidden', !showConsult)
  document.getElementById('reopen-controls').classList.toggle('hidden', true)
  document.getElementById('btn-back-lobby').classList.toggle('hidden', !inExamRoom)
  document.getElementById('urgent-banner').classList.toggle('hidden', showConsult)
  if (showConsult) document.getElementById('shout-bar').classList.add('hidden')
  else document.getElementById('shout-bar').classList.remove('hidden')
  if (typeof updateDoctorPagerV26 === 'function') updateDoctorPagerV26()
}

async function onCrossedIntoExamRoom(seatImmediately = false) {
  inExamRoom = true
  if (session.ticketId && ticketData?.status === 'called') {
    const r = await fetch(`/api/ticket/${encodeURIComponent(session.ticketId)}/enter-room`, { method: 'POST' })
    if (r.ok) ticketData = (await r.json()).ticket
  }
  if (seatImmediately) {
    isSeated = true
    clickTarget = null
    const slot = SIDE_CHAIR_SLOTS.find((s) => s.slot === Number(ticketData?.sideChair))
    const rPos = getDeptRoomPositions(getMyDeptId())
    me.group.position.set(slot ? rPos.waitChair1.x : rPos.patientChair.x, 0, slot ? rPos.waitChair1.z : rPos.patientChair.z)
    me.group.rotation.y = rPos.patientFacing || Math.PI
    consultMinimized = false
    if (typeof camCtrl.snapCamera === 'function') {
      const examYaw = rPos.side === 'left' ? (Math.PI * 0.35) : (-Math.PI * 0.35)
      camCtrl.snapCamera(me.group.position.x, 0, me.group.position.z, examYaw, 0.42, 5.2, camera)
    }
  }
  syncRoomPanels()
  renderConsultHud()
  updateReplyTimerUi()
  updateMissionHud()
}

function onCrossedIntoLobby() {
  inExamRoom = false
  isSeated = false
  consultMinimized = false
  syncRoomPanels()
  updateMissionHud()
}

async function enterExamRoom(seatImmediately = true) {
  await onCrossedIntoExamRoom(seatImmediately)
}

function exitExamRoom() {
  clickTarget = null
  const rPos = getDeptRoomPositions(getMyDeptId())
  me.group.position.set(rPos.hallwaySpot.x, 0, rPos.hallwaySpot.z)
  me.group.rotation.y = 0
  onCrossedIntoLobby()
}

document.getElementById('btn-back-lobby').onclick = () => void confirmEndConsultSession()
// [V26_1A_MIN_CONSULT]
document.getElementById('btn-min-consult').onclick = () => {
  window.__consultOpenAnywhereV261A = false
  consultMinimized = true
  isSeated = false
  syncRoomPanels()
  if (typeof updateDoctorPagerV26 === 'function') updateDoctorPagerV26()
}
document.getElementById('btn-expand-chat').onclick = () => {
  document.getElementById('consult-panel').classList.toggle('expanded')
}
document.getElementById('btn-reopen-consult').onclick = () => { consultMinimized = false; syncRoomPanels() }
document.getElementById('btn-sit-back').onclick = () => {
  isSeated = true; clickTarget = null; consultMinimized = false; syncRoomPanels()
  showToast(t('toastSitBack'))
}

// --- IN-ROOM BIRTH YEAR BAR (ASKED ONLY INSIDE EXAM ROOM!) ---
document.getElementById('btn-save-birthyear').onclick = async () => {
  if (!session.ticketId) return
  const inp = document.getElementById('room-birthyear')
  const val = Number(inp.value)
  const nowY = new Date().getFullYear()
  if (!Number.isInteger(val) || val < 1900 || val > nowY) {
    showToast(uiLang === 'vi' ? 'Vui lòng nhập năm sinh hợp lệ (vd: 1998).' : 'Please enter a valid birth year (e.g. 1998).')
    return
  }
  const res = await fetch(`/api/ticket/${encodeURIComponent(session.ticketId)}/intake`, {
    method: 'POST',
    headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ birthYear: val }),
  })
  if (res.ok) {
    ticketData = (await res.json()).ticket
    showToast(t('birthBarSaved', { year: val }))
    renderConsultHud()
  }
}

// --- INTERACTIVE MULTIPLE-CHOICE QUICK ANSWERS FOR DOCTOR'S 1. 2. 3. QUESTIONS ---
function extractQuickQuestionsFromMessage(msg) {
  if (!msg || msg.role === 'patient' || msg.role === 'system') return []
  if (Array.isArray(msg.choices) && msg.choices.length) {
    return msg.choices.map((c, idx) => {
      if (typeof c === 'string') return { idx, q: c, opts: uiLang === 'vi' ? ['Có', 'Không', 'Thỉnh thoảng'] : ['Yes', 'No', 'Sometimes'] }
      return { idx, q: String(c.question || c.q || `Câu ${idx + 1}`), opts: Array.isArray(c.options) && c.options.length ? c.options : (uiLang === 'vi' ? ['Có', 'Không', 'Không rõ'] : ['Yes', 'No', 'Not sure']) }
    })
  }
  const txt = String(msg.text || '')
  // Detect numbered questions like "1) ... 2) ... 3) ..." or "1. ... 2. ..."
  const parts = []
  const rx = /(?:^|\s)([1-5])[\)\.]\s+([^1-5\n][\s\S]*?)(?=(?:\s+[1-5][\)\.]\s)|$)/g
  let m
  while ((m = rx.exec(txt)) !== null) {
    const qText = m[2].trim().replace(/\s+/g, ' ')
    if (qText.length < 8) continue
    // Stop before final red-flag disclaimer sentence if appended to last item
    const cleaned = qText.replace(/(?:Nếu .*?cấp cứu ngay\.?|If you experience.*?immediately\.?)$/i, '').trim()
    if (cleaned.length < 6) continue

    const isVi = uiLang === 'vi'
    let opts = isVi ? ['Có', 'Không', 'Thỉnh thoảng', 'Không rõ'] : ['Yes', 'No', 'Sometimes', 'Not sure']
    const lower = cleaned.toLowerCase()
    if (/(?:một bên hay hai bên|1 bên hay 2 bên)/.test(lower)) {
      opts = ['1 bên', 'Cả 2 bên', 'Không rõ']
    } else if (/(?:mềm hay cứng|cứng hay mềm)/.test(lower)) {
      opts = ['Mềm, di chuyển được', 'Cứng, khó di chuyển', 'Hơi chắc', 'Không rõ']
    } else if (/(?:từ khi nào|bao lâu|how long|when did)/.test(lower)) {
      opts = isVi ? ['Mới hôm nay', 'Vài ngày nay', 'Vài tuần nay', 'Trên 1 tháng'] : ['Today', 'A few days', 'A few weeks', 'Over a month']
    } else if (/(?:mức độ|nhẹ hay nặng|severity|1.*10|đau không)/.test(lower)) {
      opts = isVi ? ['Không đau', 'Đau nhẹ', 'Đau vừa', 'Đau nhiều'] : ['No pain', 'Mild', 'Moderate', 'Severe']
    } else if (/(?:xẹp|phồng|lồi)/.test(lower)) {
      opts = isVi ? ['Có xẹp khi nằm', 'Không xẹp', 'To hơn khi ho/đứng', 'Chưa để ý'] : ['Flattens lying down', 'Stays the same', 'Bulges on cough', 'Not sure']
    }
    parts.push({ idx: parts.length, q: `${m[1]}. ${cleaned.slice(0, 115)}${cleaned.length > 115 ? '…' : ''}`, opts })
  }
  return parts.length >= 2 ? parts.slice(0, 4) : []
}

function renderQuickAnswerBuilder() {
  const box = document.getElementById('quick-ans-box')
  if (!box || !ticketData) return
  const msgs = ticketData.messages || []
  const lastMsg = msgs[msgs.length - 1]
  if (!lastMsg || lastMsg.role === 'patient' || lastMsg.role === 'system') {
    box.classList.add('hidden')
    return
  }
  const qs = extractQuickQuestionsFromMessage(lastMsg)
  if (!qs.length) {
    box.classList.add('hidden')
    return
  }
  if (lastQuickAnsMsgId !== lastMsg.id) {
    lastQuickAnsMsgId = lastMsg.id
    quickAnsSelections.clear()
  }
  box.classList.remove('hidden')
  box.innerHTML = `<div style="font-size:11.5px;font-weight:800;color:var(--teal-dark);">${escapeHtml(t('quickAnsTitle'))}</div>`
  qs.forEach((item) => {
    const row = document.createElement('div')
    row.className = 'qa-item'
    row.innerHTML = `<div class="qa-q">${escapeHtml(item.q)}</div><div class="qa-opts"></div>`
    const optWrap = row.querySelector('.qa-opts')
    item.opts.forEach((opt) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'qa-opt-btn' + (quickAnsSelections.get(item.idx) === opt ? ' picked' : '')
      b.textContent = opt
      b.onclick = () => {
        if (qs.length === 1 && lastMsg?.kind === 'screening_questions') {
          void sendConsultReply(opt)
          return
        }
        if (quickAnsSelections.get(item.idx) === opt) quickAnsSelections.delete(item.idx)
        else quickAnsSelections.set(item.idx, opt)
        renderQuickAnswerBuilder()
      }
      optWrap.appendChild(b)
    })
    box.appendChild(row)
  })
  if (quickAnsSelections.size > 0) {
    const sendBtn = document.createElement('button')
    sendBtn.type = 'button'
    sendBtn.className = 'btn btn-teal'
    sendBtn.style.cssText = 'align-self:flex-start;padding:6px 13px;font-size:12px;'
    sendBtn.textContent = `${t('quickAnsSend')} (${quickAnsSelections.size}/${qs.length})`
    sendBtn.onclick = () => {
      const lines = []
      qs.forEach((item) => {
        const picked = quickAnsSelections.get(item.idx)
        if (picked) lines.push(`${item.idx + 1}) ${picked}`)
      })
      const extra = document.getElementById('chat-input').value.trim()
      if (extra) lines.push(extra)
      document.getElementById('chat-input').value = ''
      quickAnsSelections.clear()
      void sendConsultReply(lines.join('\n'))
    }
    box.appendChild(sendBtn)
  }
}

// --- CONSULTATION CHAT HUD (AUTO-GROWING TEXTAREA + BIRTH YEAR + QUICK ANSWERS) ---
function renderConsultHud() {
  if (!ticketData) return
  const deptLabel = getDeptLabel(ticketData.department || session.department || 'internal')
  document.getElementById('room-dept-title').textContent = deptLabel
  document.getElementById('room-ticket-code').textContent = `#${ticketData.ticketCode}`

  // Show Birth Year bar inside exam room if not yet provided!
  const hasBirth = Boolean(ticketData.intake?.birth_year)
  document.getElementById('birth-bar').classList.toggle('hidden', hasBirth)

  const box = document.getElementById('chat-box')
  const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60
  box.innerHTML = (ticketData.messages || []).map((m) => {
    const cls = m.role === 'director' ? 'director' : m.role === 'doctor' ? 'doctor' : m.role === 'system' ? 'system' : 'patient'
    const prefix = m.role === 'director' ? (m.senderName ? `👑 ${m.senderName}: ` : t('prefixDirector')) : m.role === 'doctor' ? t('prefixDoctor') : m.role === 'system' ? '💁‍♀️ ' : ''
    return `<div class="bubble ${cls}">${prefix}${escapeHtml(m.text)}</div>`
  }).join('')
  if (atBottom) box.scrollTop = box.scrollHeight
  renderQuickAnswerBuilder()
  const waitAct = document.getElementById('consult-wait-actions')
  if (waitAct) {
    const doneScr = ticketData.screeningComplete === true || ticketData.screeningStage === 'done'
    waitAct.classList.toggle('hidden', !doneScr)
    const bQ = document.getElementById('btn-consult-quiz')
    const bR = document.getElementById('btn-consult-pager-roam')
    if (bQ) bQ.textContent = uiLang === 'vi' ? '🧠 Chơi 1 câu Quiz (+12 XP)' : '🧠 Quick Medical Quiz (+12 XP)'
    if (bR) bR.textContent = uiLang === 'vi' ? '📟 Đi Chơi Tự Do (Bật Pager)' : '📟 Explore Freely (Pager On)'
  }
  if (typeof updateDoctorPagerV26 === 'function') updateDoctorPagerV26()
}

const chatInputEl = document.getElementById('chat-input')
function autoResizeChatInput() {
  chatInputEl.style.height = 'auto'
  chatInputEl.style.height = Math.min(120, Math.max(44, chatInputEl.scrollHeight)) + 'px'
}
chatInputEl.addEventListener('input', autoResizeChatInput)

async function sendConsultReply(overrideText = null) {
  const text = (overrideText !== null ? String(overrideText) : chatInputEl.value).trim()
  if (!text) return
  if (!session.ticketId) { showToast(t('toastNeedCheckin')); return }
  try {
    const res = await fetch(`/api/ticket/${encodeURIComponent(session.ticketId)}/reply`, {
      method: 'POST',
      headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ text }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) { showToast(data.error || 'Failed to send reply.'); return }
    if (overrideText === null) {
      chatInputEl.value = ''
      autoResizeChatInput()
    }
    // [V26_1A_REPLY_QUEUE_SAVE]
    ticketData = data.ticket
    if (data.queueStatus) window.__lastQueueStatusV261A = data.queueStatus
    renderConsultHud()
    updateReplyTimerUi()
  } catch {
    showToast('Network error — could not send reply.')
  }
}

document.getElementById('btn-send-chat').onclick = () => void sendConsultReply()
chatInputEl.addEventListener('keydown', (e) => {
  // Desktop: Enter sends, Shift+Enter inserts newline. Mobile/touch: Return inserts newline cleanly!
  if (e.key === 'Enter' && !e.shiftKey && !isTouchDevice()) {
    e.preventDefault()
    void sendConsultReply()
  }
})

document.getElementById('btn-need-time').onclick = async () => {
  if (!session.ticketId) return
  const res = await fetch(`/api/ticket/${encodeURIComponent(session.ticketId)}/need-time`, { method: 'POST' })
  if (res.ok) { ticketData = (await res.json()).ticket; renderConsultHud(); updateReplyTimerUi() }
}

// --- LAB UPLOAD, RECEPTIONIST RE-ENTRY, SUMMARY, VENDING, RULES ---
// [V26_1A_RECEP_GUARD]
function openReceptionistModal() {
  if (!ticketData || ticketData.status === 'completed') { openCheckinModal(); return }
  if (!['awaiting_labs', 'report_ready'].includes(ticketData.status)) { openActiveTicketDedupModalV261A(); return }
  document.getElementById('recep-err').classList.add('hidden')
  document.getElementById('modal-receptionist').classList.remove('hidden')
}
document.getElementById('btn-close-recep').onclick = () => document.getElementById('modal-receptionist').classList.add('hidden')
document.getElementById('btn-recep-has-lab').onclick = () => {
  document.getElementById('modal-receptionist').classList.add('hidden')
  document.getElementById('lab-email').value = session.email || ticketData?.email || ''
  document.getElementById('modal-lab').classList.remove('hidden')
}
// [V26_1C_RECEP_ASK_MORE_REAL_CHAT]
document.getElementById('btn-recep-ask-more').onclick = async () => {
  if (!session.ticketId) { document.getElementById('modal-receptionist').classList.add('hidden'); openCheckinModal(); return }
  const errEl = document.getElementById('recep-err')
  errEl.classList.add('hidden')
  const res = await fetch(`/api/ticket/${encodeURIComponent(session.ticketId)}/request-reentry`, { method: 'POST', headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }), body: '{}' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) { errEl.textContent = data.error || (uiLang === 'vi' ? 'Chưa thể mở phòng khám lúc này.' : 'Could not enter right now.'); errEl.classList.remove('hidden'); return }
  // [V26_1D_RECEP_ASK_MORE_QS]
  ticketData = data.ticket
  if (data.queueStatus) window.__lastQueueStatusV261A = data.queueStatus
  document.getElementById('modal-receptionist').classList.add('hidden')
  if (data.placement === 'side_chair') showToast(t('toastSideChairRes', { slot: data.sideChair }), 4200)
  else showToast(t('toastDocFree'), 3200)
  if (typeof window.openConsultChatAnywhereV261A === 'function') window.openConsultChatAnywhereV261A()
  if (currentFloor === 1) await enterExamRoom(true)
  if (typeof renderConsultHud === 'function') renderConsultHud()
}

document.getElementById('btn-open-lab').onclick = () => {
  document.getElementById('lab-email').value = session.email || ticketData?.email || ''
  document.getElementById('modal-lab').classList.remove('hidden')
}
document.getElementById('btn-close-lab').onclick = () => document.getElementById('modal-lab').classList.add('hidden')
document.getElementById('btn-submit-lab').onclick = async () => {
  if (!session.ticketId) return
  const errEl = document.getElementById('lab-err')
  errEl.classList.add('hidden')
  const email = document.getElementById('lab-email').value.trim()
  const notes = document.getElementById('lab-notes').value.trim()
  const fileList = Array.from(document.getElementById('lab-files').files || []).slice(0, 5)
  const files = []
  for (const f of fileList) {
    const dataUrl = await new Promise((resolve) => {
      const fr = new FileReader()
      fr.onload = () => resolve(String(fr.result || ''))
      fr.onerror = () => resolve('')
      fr.readAsDataURL(f)
    })
    if (dataUrl) files.push({ name: f.name, dataUrl })
  }
  const res = await fetch(`/api/ticket/${encodeURIComponent(session.ticketId)}/lab`, {
    method: 'POST',
    headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ email, notes, files, researchConsent: Boolean(document.getElementById('lab-consent')?.checked) }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) { errEl.textContent = data.error || 'Upload failed.'; errEl.classList.remove('hidden'); return }
  ticketData = data.ticket
  session.email = email
  saveSession()
  document.getElementById('modal-lab').classList.add('hidden')
  showToast(t('toastLabSubmitted'), 4500)
  renderConsultHud()
  updateMissionHud()
}

function openSummaryModal() {
  const adv = ticketData?.clinicAdvice
  if (!adv) return
  const badge = document.getElementById('sum-urgency-badge')
  const urgMap = {
    routine: { label: t('sumUrgRoutine'), bg: '#eef9f7', fg: '#1d4e4a' },
    soon: { label: t('sumUrgSoon'), bg: '#fff8eb', fg: '#9c5700' },
    urgent: { label: t('sumUrgUrgent'), bg: '#fdecea', fg: '#922b21' },
  }
  const u = urgMap[adv.urgency] || urgMap.routine
  badge.textContent = u.label; badge.style.background = u.bg; badge.style.color = u.fg
  document.getElementById('sum-dx').textContent = adv.possibilities || 'Based on our conversation, an in-person clinical exam is recommended.'
  const ul = document.getElementById('sum-tests-list')
  const list = Array.isArray(adv.suggestedTestsList) && adv.suggestedTestsList.length
    ? adv.suggestedTestsList
    : String(adv.suggestedTests || 'In-person physical exam').split(',').map((s) => s.trim()).filter(Boolean)
  ul.innerHTML = list.map((item) => `<li>${escapeHtml(item)}</li>`).join('')
  const bNote = document.getElementById('sum-bandage-note')
  if (ticketData?.bandageZone && ticketData.bandageZone !== 'none') {
    bNote.textContent = t('sumBandageNote', { zone: ticketData.bandageZone })
    bNote.classList.remove('hidden')
  } else bNote.classList.add('hidden')
  document.getElementById('modal-summary').classList.remove('hidden')
}
document.getElementById('btn-sum-upload-lab').onclick = () => {
  document.getElementById('modal-summary').classList.add('hidden')
  if (inExamRoom) exitExamRoom()
  document.getElementById('lab-email').value = session.email || ticketData?.email || ''
  document.getElementById('modal-lab').classList.remove('hidden')
}
document.getElementById('btn-sum-explore').onclick = () => {
  document.getElementById('modal-summary').classList.add('hidden')
  if (inExamRoom) exitExamRoom()
}

// Vending Machine
const snackGrid = document.getElementById('snack-grid')
function getCurrentSnacks() {
  const list = t('snacks')
  return Array.isArray(list) ? list : []
}
function renderSnackGrid() {
  const snacks = getCurrentSnacks()
  snackGrid.innerHTML = ''
  let activeSnack = null
  snacks.forEach((sn) => {
    const card = document.createElement('div')
    const isSel = sn.id === selectedSnackId
    if (isSel) activeSnack = sn
    card.className = 'snack-card' + (isSel ? ' selected' : '')
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:24px;">${sn.icon}</span><span class="snack-price">$${sn.price}</span>
      </div>
      <div style="font-weight:800;font-size:13px;">${escapeHtml(sn.name)}</div>
      <div style="font-size:11.5px;color:var(--muted);">${escapeHtml(sn.desc)}</div>
    `
    card.onclick = () => { selectedSnackId = sn.id; renderSnackGrid() }
    snackGrid.appendChild(card)
  })
  if (activeSnack) {
    document.getElementById('vending-selected-label').textContent = `${activeSnack.icon} ${activeSnack.name}`
    document.getElementById('vending-total').textContent = `$${activeSnack.price}`
    document.getElementById('btn-vending-pay').disabled = false
  } else {
    document.getElementById('vending-selected-label').textContent = t('vendTapChoose')
    document.getElementById('vending-total').textContent = '$0'
    document.getElementById('btn-vending-pay').disabled = true
  }
}
document.getElementById('btn-open-vending').onclick = () => document.getElementById('modal-vending').classList.remove('hidden')
document.getElementById('btn-close-vending').onclick = () => document.getElementById('modal-vending').classList.add('hidden')
document.getElementById('btn-vending-pay').onclick = async () => {
  const sn = getCurrentSnacks().find((x) => x.id === selectedSnackId)
  if (!sn) return
  document.getElementById('modal-vending').classList.add('hidden')
  await fetch('/api/lobby/xp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ delta: 5 }) }).catch(() => {})
  showToast(t('toastSnackThanks', { icon: sn.icon, name: sn.name, price: sn.price }), 4200)
  void sendPublicShout(t('toastSnackShout', { icon: sn.icon, name: sn.name }), '', true)
}

// Rules, Invite Friends, Sound Toggle & Mobile Menu
document.getElementById('btn-open-rules').onclick = () => document.getElementById('modal-rules').classList.remove('hidden')
document.getElementById('btn-close-rules').onclick = () => document.getElementById('modal-rules').classList.add('hidden')
document.getElementById('btn-ack-rules').onclick = () => document.getElementById('modal-rules').classList.add('hidden')

function copyInviteLink() {
  const url = `${window.location.origin}/?join=${encodeURIComponent(session.playerId)}&inviter=${encodeURIComponent(session.nickname || 'Friend')}`
  if (navigator.clipboard?.writeText) void navigator.clipboard.writeText(url)
  playDingDong([587, 784, 1046])
  showToast(t('inviteSideCopied'), 4200)
}
document.getElementById('btn-invite-friends').onclick = copyInviteLink

function syncSoundBtns() {
  const muted = Boolean(session.soundMuted)
  document.getElementById('btn-sound-toggle').textContent = muted ? (uiLang === 'vi' ? '🔇 Âm thanh: Tắt' : '🔇 Sound: Off') : (uiLang === 'vi' ? '🔊 Âm thanh: Bật' : '🔊 Sound: On')
  document.getElementById('mob-btn-sound').textContent = muted
    ? (uiLang === 'vi' ? '🔇 Âm thanh: Đang Tắt' : '🔇 Sound: Off')
    : (uiLang === 'vi' ? '🔊 Âm thanh: Đang Bật' : '🔊 Sound: On')
}
function toggleSound() {
  session.soundMuted = !session.soundMuted
  saveSession()
  syncSoundBtns()
}
document.getElementById('btn-sound-toggle').onclick = toggleSound

const mobMenuPop = document.getElementById('mobile-menu-pop')
document.getElementById('btn-mobile-menu').onclick = () => mobMenuPop.classList.toggle('hidden')
document.getElementById('btn-close-mob-menu').onclick = () => mobMenuPop.classList.add('hidden')
document.getElementById('mob-btn-invite').onclick = () => { mobMenuPop.classList.add('hidden'); copyInviteLink() }
document.getElementById('mob-btn-vending').onclick = () => { mobMenuPop.classList.add('hidden'); document.getElementById('modal-vending').classList.remove('hidden') }
document.getElementById('mob-btn-rules').onclick = () => { mobMenuPop.classList.add('hidden'); document.getElementById('modal-rules').classList.remove('hidden') }
document.getElementById('mob-btn-sound').onclick = toggleSound
document.getElementById('mob-btn-edit-id').onclick = () => { mobMenuPop.classList.add('hidden'); openWelcomeModal() }

// 3-Strike Reject Warning Ack
document.getElementById('btn-ack-reject').onclick = async () => {
  document.getElementById('modal-reject-warn').classList.add('hidden')
  await fetch('/api/lobby/ack-alert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId }),
  }).catch(() => {})
  openCheckinModal()
}

// --- EPHEMERAL 3s PUBLIC SHOUT + PRIVACY BOT ---
const EMAIL_OR_PHONE_RX = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})|(\+?\d[\d\s().-]{7,}\d)/
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader()
    fr.onerror = () => reject(new Error('Could not read file.'))
    fr.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Unsupported image format.'))
      img.onload = () => {
        const c = document.createElement('canvas')
        const scale = Math.min(1, 320 / Math.max(img.width || 1, img.height || 1))
        c.width = Math.max(1, Math.round(img.width * scale))
        c.height = Math.max(1, Math.round(img.height * scale))
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        resolve(c.toDataURL('image/jpeg', 0.78))
      }
      img.src = String(fr.result || '')
    }
    fr.readAsDataURL(file)
  })
}

async function attachShoutImageFile(file) {
  if (!file) return
  try {
    pendingShoutImg = await compressImageFile(file)
    document.getElementById('shout-thumb').src = pendingShoutImg
    document.getElementById('shout-img-preview').classList.remove('hidden')
    showToast(t('toastImgAttached'), 2400)
  } catch (err) { showToast(err.message || 'Could not load image.', 3500) }
}
document.getElementById('btn-shout-img').onclick = () => { const f = document.getElementById('shout-file'); f.value = ''; f.click() }
document.getElementById('btn-clear-shout-img').onclick = () => {
  pendingShoutImg = ''; document.getElementById('shout-file').value = ''
  document.getElementById('shout-img-preview').classList.add('hidden')
}
document.getElementById('shout-file').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (f) void attachShoutImageFile(f) })
document.getElementById('shout-input').addEventListener('paste', (e) => {
  const items = Array.from(e.clipboardData?.items || [])
  const imgItem = items.find((it) => it.type && it.type.startsWith('image/'))
  if (imgItem) { e.preventDefault(); void attachShoutImageFile(imgItem.getAsFile()) }
})

async function sendPublicShout(text, imgDataUrl, bypassPiiCheck = false) {
  const cleanText = String(text || '').trim()
  if (!cleanText && !imgDataUrl) { showToast(t('toastNeedTextOrImg')); return }
  if (!bypassPiiCheck && cleanText && EMAIL_OR_PHONE_RX.test(cleanText)) {
    pendingShoutText = cleanText
    document.getElementById('modal-pii-warn').classList.remove('hidden')
    return
  }
  try {
    const res = await fetch('/api/lobby/shout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: session.playerId,
        nickname: session.nickname || t('visitor'),
        text: cleanText,
        imageDataUrl: imgDataUrl || '',
        x: me.group.position.x,
        z: me.group.position.z,
        inRoom: inExamRoom,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.status === 403 && data.banned) { showBannedOverlay(data.error); return }
    if (!res.ok) { showToast(data.error || 'Could not send message.', 4500); return }
    seenShoutIds.add(data.id)
    showAvatarShout(me, cleanText, imgDataUrl)
    // On mobile, skip redundant 2D card for your own emotes so viewport stays clean!
    if (!isTouchDevice() || imgDataUrl) {
      showLiveShoutCard(shoutFeedEl, session.nickname || t('you'), cleanText, imgDataUrl, false)
    }
    document.getElementById('shout-input').value = ''
    pendingShoutImg = ''
    document.getElementById('shout-file').value = ''
    document.getElementById('shout-img-preview').classList.add('hidden')
    if (isTouchDevice()) document.getElementById('shout-bar').classList.add('mobile-collapsed')
  } catch { showToast('Network error — could not send message.') }
}

document.getElementById('btn-shout-send').onclick = () => void sendPublicShout(document.getElementById('shout-input').value, pendingShoutImg, false)
document.getElementById('shout-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') void sendPublicShout(e.target.value, pendingShoutImg, false)
})
document.querySelectorAll('.emote-btn').forEach((btn) => {
  btn.onclick = () => {
    const key = btn.dataset.emoteKey
    void sendPublicShout(key ? t(key) : (btn.dataset.emote || ''), '', true)
  }
})
document.getElementById('btn-pii-cancel').onclick = () => {
  document.getElementById('modal-pii-warn').classList.add('hidden')
  document.getElementById('shout-input').focus()
}
document.getElementById('btn-pii-force').onclick = () => {
  document.getElementById('modal-pii-warn').classList.add('hidden')
  void sendPublicShout(pendingShoutText, pendingShoutImg, true)
}

function showBannedOverlay(reason) {
  isBannedFlag = true
  document.getElementById('banned-reason').textContent = reason || t('banDefault')
  document.getElementById('modal-banned').classList.remove('hidden')
}

// --- PROMINENT FOCUS COUNTDOWN PROGRESS BAR ---
function fmtMmSs(sec) {
  const s = Math.max(0, Math.floor(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

function updateReplyTimerUi() {
  const bar = document.getElementById('reply-timer-bar')
  const txt = document.getElementById('reply-timer-text')
  const clockEl = document.getElementById('reply-timer-clock')
  const fillEl = document.getElementById('reply-timer-fill')
  const sideBanner = document.getElementById('side-chair-banner')
  const sideTitle = document.getElementById('side-chair-title')
  const sideSub = document.getElementById('side-chair-sub')
  const pingBox = document.getElementById('ping-alert-box')
  const badge = document.getElementById('room-badge')
  if (!bar || !ticketData || !inExamRoom) return

  if (ticketData.sideChair) {
    bar.classList.add('hidden'); pingBox.classList.add('hidden'); sideBanner.classList.remove('hidden')
    sideTitle.textContent = t('sideChairTitle', { slot: ticketData.sideChair })
    sideSub.textContent = ticketData.sideChairReason === 'returning_question' ? t('sideChairSubReturning') : t('sideChairSubTimeout')
    badge.textContent = t('sideChairBadge', { slot: ticketData.sideChair })
    return
  }
  sideBanner.classList.add('hidden')
  badge.textContent = t('withAiDoctor')
  const dl = ticketData.turnDeadlineAt ? Date.parse(ticketData.turnDeadlineAt) : 0
  if (!dl) { bar.classList.add('hidden'); pingBox.classList.toggle('hidden', !ticketData.pingedAt); return }
  bar.classList.remove('hidden')
  const leftSec = Math.round((dl - Date.now()) / 1000)
  const pct = Math.max(0, Math.min(100, (leftSec / 180) * 100))
  fillEl.style.width = `${pct}%`
  clockEl.textContent = fmtMmSs(Math.max(0, leftSec))

  if (leftSec > 45) {
    bar.style.background = '#eef9f7'; bar.style.borderColor = '#bfe6df'; txt.style.color = '#1b6e64'; clockEl.style.color = '#1b6e64'
    fillEl.style.background = '#2a9d8f'
    txt.textContent = uiLang === 'vi' ? '⏱️ Bác sĩ đang chờ — tập trung trả lời nhé' : '⏱️ Doctor is waiting — stay focused'
    pingBox.classList.toggle('hidden', !ticketData.pingedAt)
  } else if (leftSec > 0) {
    bar.style.background = '#fff8eb'; bar.style.borderColor = '#f4a261'; txt.style.color = '#9c5700'; clockEl.style.color = '#c05600'
    fillEl.style.background = '#f4a261'
    txt.textContent = uiLang === 'vi' ? '⚠️ Sắp hết thời gian lượt trả lời!' : '⚠️ Almost out of time for this turn!'
    pingBox.classList.toggle('hidden', !ticketData.pingedAt)
  } else {
    bar.style.background = '#fdecea'; bar.style.borderColor = '#e85d56'; txt.style.color = '#922b21'; clockEl.style.color = '#c0392b'
    fillEl.style.background = '#e85d56'
    txt.textContent = t('timerUp')
    pingBox.classList.remove('hidden')
  }
}
setInterval(updateReplyTimerUi, 1000)

// --- DOCTOR ACTIVITY & INTERACTIVE STETHOSCOPE EMOTES ---
let thinkTick = 0
function updateDoctorActivityVisuals() {
  const pill = document.getElementById('doc-activity-pill')
  if (doctorActivity === 'typing') {
    const label = t('docTyping')
    updateSpriteText(world.aiDoctorAvatar.emoteTag, label, 'rgba(42,157,143,0.96)', '#ffffff')
    world.aiDoctorAvatar.emoteTag.sprite.visible = true
    if (pill) { pill.textContent = label; pill.classList.remove('hidden') }
  } else if (doctorActivity === 'thinking') {
    const pool = Array.isArray(t('docThinking')) ? t('docThinking') : ['🤔 Reviewing medical references...']
    const label = pool[thinkTick % pool.length]
    updateSpriteText(world.aiDoctorAvatar.emoteTag, label, 'rgba(31,26,23,0.94)', '#f4d35e')
    world.aiDoctorAvatar.emoteTag.sprite.visible = true
    if (pill) { pill.textContent = label; pill.classList.remove('hidden') }
  } else if (inExamRoom) {
    // Stethoscope bedside exam status bubbles!
    const examLines = [t('examSteth1'), t('examSteth2'), t('examSteth3')]
    const label = examLines[thinkTick % examLines.length]
    updateSpriteText(world.aiDoctorAvatar.emoteTag, label, 'rgba(29,78,74,0.94)', '#ffffff')
    world.aiDoctorAvatar.emoteTag.sprite.visible = true
    if (pill) { pill.textContent = label; pill.classList.remove('hidden') }
  } else {
    world.aiDoctorAvatar.emoteTag.sprite.visible = false
    if (pill) pill.classList.add('hidden')
  }
}
setInterval(() => { thinkTick += 1; updateDoctorActivityVisuals() }, 3000)

// --- URGENT MISSION HUD + WAYFINDER TARGET ---
function getCurrentWayfinderTarget() {
  if (inExamRoom) return null
  if (typeof activeBeckonTargetV24 !== 'undefined' && activeBeckonTargetV24 && activeBeckonTargetV24.floor === currentFloor) {
    return { x: activeBeckonTargetV24.x, z: activeBeckonTargetV24.z, color: '#0ea5e9' }
  }
  if (currentFloor === 1) {
    if (me.group.position.x > 15.2) {
      return { x: MAIN_GATE_POS.x - 0.8, z: MAIN_GATE_POS.z, color: '#2a9d8f' }
    }
    if (urineQuest.active) {
      if (!urineQuest.collected) return { x: RESTROOM_POS.x, z: RESTROOM_POS.z, color: '#f59e0b' }
      return { x: ELEVATOR_POS.x + 1.4, z: ELEVATOR_POS.z, color: '#2a9d8f' }
    }
    if (carryingTask && carryingTask.type === 'dine_meal') {
      return { x: 0.0, z: 31.2, color: '#f4a261' }
    }
    if (carryingTask && carryingTask.bed) {
      const bp = WARD_BED_POSITIONS.find((b) => b.bed === carryingTask.bed)
      if (bp) return { x: bp.x, z: bp.z, color: carryingTask.type === 'food' ? '#2a9d8f' : '#e67e22' }
    }
    if (isDoctorDoorUnlocked()) {
      const rPos = getDeptRoomPositions(getMyDeptId())
      return { x: rPos.hallwaySpot.x, z: rPos.hallwaySpot.z, color: '#2a9d8f' }
    }
    if (!session.ticketId && !checkinSnoozedV17 && Number(playerProfile?.level || 1) === 1 && !session.m1Failed) {
      return { x: RECEPTION_FRONT_POS.x, z: RECEPTION_FRONT_POS.z, color: '#e85d56' }
    }
    return null
  }
  if (currentFloor === 2 && urineQuest.active && urineQuest.collected) {
    const lab = FLOOR2_TASKS_6.find((x) => x.id === 'lab')
    if (lab) return { x: lab.x + 1.8, z: lab.z, color: '#e85d56' }
  }
  return null
}

function updateMissionHud() {
  const banner = document.getElementById('urgent-banner')
  const label = document.getElementById('mission-label')
  const text = document.getElementById('mission-text')
  const cta = document.getElementById('mission-cta')
  banner.classList.remove('is-urgent', 'is-go', 'is-failed')
  document.getElementById('hud-online').textContent = window.innerWidth <= 860 ? `🟢 ${onlinePlayerCount}` : t('onlineNow', { n: onlinePlayerCount })
  const ledEl = document.getElementById('hud-led')
  const myTktEl = document.getElementById('hud-my-ticket')
  const cdRemMs = Math.max(0, Number(playerProfile?.checkinCooldownUntil || 0) - Date.now())
  if (cdRemMs > 0 && (!ticketData || ticketData.status === 'completed')) {
    const rm = Math.ceil(cdRemMs / 60000)
    ledEl.textContent = t('hudCooldownShort', { hrs: Math.floor(rm / 60), mins: rm % 60 })
    myTktEl.textContent = ''
    myTktEl.classList.add('hidden')
  // [V26_1F12_HUD_LED_VI] Localize "NOW #" -> "ĐANG GỌI #" in VI
  } else if (ticketData && ['called', 'in_consult'].includes(ticketData.status)) {
    ledEl.textContent = `${uiLang === 'vi' ? 'ĐANG GỌI' : 'NOW'} #${ticketData.ticketCode}`
    myTktEl.textContent = `#${ticketData.ticketCode}`
    myTktEl.classList.toggle('hidden', ledEl.textContent.includes(session.ticketCode))
  } else if (ticketData && ticketData.status === 'waiting') {
    ledEl.textContent = `⏳ #${ticketData.ticketCode}`
    myTktEl.textContent = `#${ticketData.ticketCode}`
    myTktEl.classList.toggle('hidden', ledEl.textContent.includes(session.ticketCode))
  } else if (lastNowServing && lastNowServing !== 'A000') {
    ledEl.textContent = `${uiLang === 'vi' ? 'ĐANG GỌI' : 'NOW'} #${lastNowServing}`
    myTktEl.textContent = ''
    myTktEl.classList.add('hidden')
  } else {
    ledEl.textContent = `🏥 ${t('hudNoQueue')}`
    myTktEl.textContent = ''
    myTktEl.classList.add('hidden')
  }
  cta.innerHTML = ''

  if (!session.ticketId) {
    if (session.m1Failed) {
      banner.classList.add('is-failed')
      label.textContent = t('m1FailLabel')
      text.textContent = t('m1FailText', { mine: myReceptionQueueCode })
      cta.innerHTML = `<button id="act-retry-m1" class="btn btn-amber urgent-cta-btn">${escapeHtml(t('m1RetryBtn'))}</button>`
      document.getElementById('act-retry-m1').onclick = () => retryMission1()
      return
    }
    if (!tvTurnReached) {
      label.textContent = uiLang === 'vi' ? `📺 HÀNG CHỜ TV · SỐ CỦA BẠN #${myReceptionQueueCode}` : `📺 RECEPTION TV · YOUR #${myReceptionQueueCode}`
      text.textContent = t('urgentWaitTv', { cur: `Q${tvCurrentNum}`, mine: myReceptionQueueCode })
      return
    }
    banner.classList.add('is-urgent')
    const left = getMission1RemainingSec()
    const cdClass = left !== null ? (left <= 60 ? '' : left <= 180 ? 'warn' : 'ok') : 'ok'
    const cdText = left !== null ? `⏱️ ${fmtMmSs(left)}` : '⏱️ 10:00'
    label.innerHTML = `${escapeHtml(uiLang === 'vi' ? `🔔 ĐÃ TỚI LƯỢT #${myReceptionQueueCode}!` : `🔔 YOUR TURN #${myReceptionQueueCode}!`)} <span id="m1-cd-chip" class="m1-countdown-chip ${cdClass}">${cdText}</span>`
    text.textContent = t('urgentReceptionNow', { mine: myReceptionQueueCode })
    cta.innerHTML = `<button id="act-open-ci" class="btn btn-accent urgent-cta-btn">${escapeHtml(t('urgentGoReceptionBtn'))}</button>`
    document.getElementById('act-open-ci').onclick = () => {
      clickTarget = new THREE.Vector3(RECEPTION_FRONT_POS.x, 0, RECEPTION_FRONT_POS.z)
      openCheckinModal()
    }
    return
  }

  const st = ticketData?.status || 'waiting'
  const deptName = getDeptLabel(getMyDeptId())
  if (st === 'waiting') {
    label.textContent = `${deptName} · #${session.ticketCode}`
    text.textContent = t('urgentWaitDept', { code: session.ticketCode, dept: deptName })
    return
  }

  // [V26_1A_HUD_COMPLETED_GUARD]
  if (!inExamRoom && (st === 'awaiting_labs' || st === 'report_ready')) {
    label.textContent = st === 'report_ready' ? t('m5Label') : t('m4Label')
    text.textContent = st === 'report_ready' ? t('m5Text') : t('m4Text')
    cta.innerHTML = `
      ${ticketData?.clinicAdvice ? `<button id="act-view-sum" class="btn btn-amber" style="padding:6px 10px;font-size:12px;">${escapeHtml(t('btnSummary'))}</button>` : ''}
      <button id="act-upload-lab-hud" class="btn btn-teal" style="padding:6px 10px;font-size:12px;">${escapeHtml(t('btnUploadLabs'))}</button>
      <button id="act-ask-recep" class="btn" style="padding:6px 10px;font-size:12px;">${escapeHtml(t('btnVisitAgain'))}</button>
    `
    const vs = document.getElementById('act-view-sum')
    if (vs) vs.onclick = () => openSummaryModal()
    document.getElementById('act-upload-lab-hud').onclick = () => {
      document.getElementById('lab-email').value = session.email || ticketData?.email || ''
      document.getElementById('modal-lab').classList.remove('hidden')
    }
    document.getElementById('act-ask-recep').onclick = () => openReceptionistModal()
    return
  }

  if (!inExamRoom) {
    banner.classList.add('is-go')
    label.textContent = `🚨 ${deptName} · #${session.ticketCode}`
    text.textContent = t('urgentDoorOpen', { code: session.ticketCode, dept: deptName })
    cta.innerHTML = `<button id="act-enter-room" class="btn btn-teal urgent-cta-btn">${escapeHtml(t('urgentGoDoorBtn', { dept: deptName }))}</button>`
    document.getElementById('act-enter-room').onclick = () => void enterExamRoom(true)
    return
  }

  label.textContent = `${deptName} · #${session.ticketCode}`
  text.textContent = t('mInRoomText')
}

// --- LIVE LANGUAGE SWITCHER ---
function applyUiLanguage(newLang) {
  uiLang = saveLang(newLang)
  document.documentElement.lang = uiLang
  ;['hud-lang', 'mob-lang', 'wel-lang'].forEach((id) => {
    const sel = document.getElementById(id)
    if (sel && sel.value !== uiLang) sel.value = uiLang
  })
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = t(el.getAttribute('data-i18n'))
    if (typeof val === 'string') el.textContent = val
  })
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    const val = t(el.getAttribute('data-i18n-ph'))
    if (typeof val === 'string') el.setAttribute('placeholder', val)
  })
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const val = t(el.getAttribute('data-i18n-title'))
    if (typeof val === 'string') el.setAttribute('title', val)
  })
  if (!session.ticketCode && !session.nickname) {
    updateSpriteText(me.nameTag, t('you'), 'rgba(255,255,255,0.94)', '#1f1a17')
  }
  for (const av of remotePlayers.values()) {
    if (av.isDirector) updateSpriteText(av.nameTag, av.playerNick || t('directorName'), 'rgba(29,78,74,0.96)', '#ffffff')
  }
  world.applyWorldLanguage(uiLang, t, getLocalizedNpcLines(uiLang))
  const _ct = document.getElementById('controls-title-v254'); if (_ct) _ct.textContent = uiLang === 'vi' ? '🎮 Hướng dẫn điều khiển' : '🎮 Controls'
  const _lt = document.getElementById('lost-modal-title'); if (_lt) _lt.textContent = uiLang === 'vi' ? '🧭 Khách Hỏi Đường (+15 🪙 · +8 XP)' : '🧭 Lost Visitor (+15 🪙 · +8 XP)'
  const _bb = document.getElementById('btn-pop-beckon'); if (_bb) _bb.textContent = uiLang === 'vi' ? '🫶 Quắc Lại Đây' : '🫶 Beckon Over'
  const _bp = document.getElementById('btn-pop-paybill'); if (_bp) _bp.textContent = uiLang === 'vi' ? '💊 Trả Viện Phí' : '💊 Pay Bill'
  const _al = document.getElementById('ci-age-label'); if (_al) _al.textContent = uiLang === 'vi' ? '👤 Độ tuổi:' : '👤 Age group:'
  const _u18 = document.getElementById('btn-ci-age-u18'); if (_u18) _u18.textContent = uiLang === 'vi' ? 'Dưới 18' : 'Under 18'
  if (typeof renderFun3CardV26 === 'function') renderFun3CardV26()
  if (typeof updateDoctorPagerV26 === 'function') updateDoctorPagerV26()
  refreshQueueTv3D()
  renderSnackGrid()
  syncSoundBtns()
  updateMissionHud()
  if (inExamRoom) { renderConsultHud(); updateReplyTimerUi() }
  updateDoctorActivityVisuals()
}

document.getElementById('hud-lang').addEventListener('change', (e) => applyUiLanguage(e.target.value))
document.getElementById('mob-lang').addEventListener('change', (e) => { applyUiLanguage(e.target.value); mobMenuPop.classList.add('hidden') })

// --- NETWORK POLLING ---
async function pollServer() {
  if (isBannedFlag || exitedGameFlag) return
  try {
    const hb = await fetch('/api/lobby/heartbeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: session.playerId,
        role: 'patient',
        nickname: session.nickname || t('visitor'),
        ticketCode: session.ticketCode || '',
        color: selectedColor,
        inRoom: inExamRoom,
        x: me.group.position.x,
        z: me.group.position.z,
        carryItem: carryingTask ? carryingTask.type : '',
        gymMachine: activeGymMachine ? activeGymMachine.anim : '',
        level: playerProfile?.level || 1,
        floor: currentFloor,
        adoptedPetId: playerProfile?.adoptedPetId || '',
        wearingUniform: Boolean(typeof wearingUniformV23 !== 'undefined' && wearingUniformV23),
      }),
    })
    const hbData = await hb.json().catch(() => ({}))
    if (hb.status === 403 && hbData.banned) { showBannedOverlay(hbData.error); return }
    if (hbData.profile) applyPlayerProfile(hbData.profile)
    if (hbData.pendingAlert && hbData.pendingAlert.id !== lastRejectAlertId) {
      lastRejectAlertId = hbData.pendingAlert.id
      const al = hbData.pendingAlert
      if (al.type === 'banned_troll') {
        showBannedOverlay(al.reason)
        return
      } else if (al.type === 'reject_warning') {
        session.ticketId = ''; session.ticketCode = ''; session.department = ''; ticketData = null; saveSession()
        if (inExamRoom) exitExamRoom()
        updateSpriteText(me.nameTag, session.nickname || t('you'), 'rgba(255,255,255,0.95)', '#1f1a17')
        document.getElementById('reject-warn-title').textContent = t('rejectWarnTitle', { strikes: al.strikes })
        document.getElementById('reject-warn-reason').textContent = al.reason
        document.getElementById('reject-warn-sub').textContent = t('rejectWarnSub', { strikes: al.strikes })
        document.getElementById('modal-reject-warn').classList.remove('hidden')
        playDingDong([440, 330])
        updateMissionHud()
      }
    }

    const lr = await fetch('/api/lobby/state')
    if (lr.ok) {
      const st = await lr.json()
      lastNowServing = st.nowServing || 'A000'
      onlinePlayerCount = Math.max(1, (st.players || []).filter((p) => p.role !== 'director' && !p.isDoctor).length)
      if (st.hospital) {
        hospitalHalfW = 14.15
        world.applyHospitalExpansion(st.hospital)
        syncPersonalLevelHud()
      }
      refreshQueueTv3D()
      updateMissionHud()

      if (typeof handleRecentJoinsV24 === 'function' && Array.isArray(st.recentJoins)) handleRecentJoinsV24(st.recentJoins)
        if (typeof handleRecentEventsV253 === 'function' && Array.isArray(st.recentEvents)) handleRecentEventsV253(st.recentEvents)
      if (typeof syncCustomLayoutIfChangedV24 === 'function' && st.customLayoutVersion !== undefined) syncCustomLayoutIfChangedV24(st.customLayoutVersion)
      if (st.museStatus) {
        museStatus = st.museStatus
        renderBreakTimeBanner()
      }
      allOnlinePlayersMap.clear()
      ;(st.players || []).forEach((p) => { if (p?.id) allOnlinePlayersMap.set(p.id, p) })
      const seen = new Set()
      ;(st.players || []).forEach((p) => {
        if (p.id === session.playerId) { applyBandage(me, p.bandageZone || 'none'); return }
        if (Number(p.floor || 1) !== currentFloor) return
        seen.add(p.id)
        const isDir = p.role === 'director' || Boolean(p.isDoctor)
        const isStaffDoc = p.role === 'staff_doctor'
        let av = remotePlayers.get(p.id)
        if (av && Boolean(av.isDirector) !== Boolean(isDir)) {
          scene.remove(av.group)
          remotePlayers.delete(p.id)
          av = null
        }
        if (!av) {
          const label = isDir ? (p.nickname || t('directorName')) : isStaffDoc ? (p.nickname || t('aiDoctorName')) : (p.ticketCode ? `#${p.ticketCode} ${p.nickname}` : p.nickname)
          av = createAvatar(p.color || '#4f8a8b', label, isDir ? 'director' : isStaffDoc ? 'doctor' : 'patient')
          av.isDirector = isDir
          av.isStaffDoc = isStaffDoc
          av.playerNick = p.nickname
          av.playerLevel = p.level || 1
          av.group.position.set(p.x, 0, p.z)
          scene.add(av.group)
          remotePlayers.set(p.id, av)
        } else if (isDir) {
          updateSpriteText(av.nameTag, p.nickname || t('directorName'), 'rgba(29,78,74,0.96)', '#ffffff')
        }
        av.targetX = p.x
        av.targetZ = p.z
        av.playerNick = p.nickname
        av.playerLevel = p.level || 1
        av.remoteGymAnim = p.gymMachine || ''
        setAvatarCarry(av, p.carryItem || '')
        if (av.lv4Star) av.lv4Star.visible = (p.level || 1) >= 4
        av.group.visible = true
        if (!isDir && !isStaffDoc) {
          applyBandage(av, p.bandageZone || 'none')
          setAvatarUniform(av, Boolean(p.wearingUniform), p.color || '#4f8a8b')
        }
      })

      for (const [id, av] of remotePlayers.entries()) {
        if (!seen.has(id)) {
          scene.remove(av.group)
          av.group.traverse((o) => {
            if (o.geometry) o.geometry.dispose()
            if (o.material) {
              const mats = Array.isArray(o.material) ? o.material : [o.material]
              mats.forEach((m) => { if (m.map && m.map.isCanvasTexture) m.map.dispose(); m.dispose() })
            }
          })
          remotePlayers.delete(id)
        }
      }

      ;(st.shouts || []).forEach((sh) => {
        if (seenShoutIds.has(sh.id)) return
        seenShoutIds.add(sh.id)
        if (sh.playerId === session.playerId) {
          showAvatarShout(me, sh.text, sh.imageDataUrl)
        } else {
          const av = remotePlayers.get(sh.playerId)
          if (av) showAvatarShout(av, sh.text, sh.imageDataUrl)
          const senderDisplay = sh.nickname || (sh.isDirector ? t('directorName') : 'Visitor')
          showLiveShoutCard(shoutFeedEl, senderDisplay, sh.text, sh.imageDataUrl, Boolean(sh.isDirector))
        }
      })
    }

    if (session.ticketId) {
      const tr = await fetch(`/api/ticket/${encodeURIComponent(session.ticketId)}?playerId=${encodeURIComponent(session.playerId)}`, { headers: getPlayerAuthHeaders() })
      if (tr.status === 403) {
        const b = await tr.json().catch(() => ({}))
        if (b.banned) { showBannedOverlay(b.error); return }
      } else if (tr.status === 404) {
        session.ticketId = ''; session.ticketCode = ''; session.department = ''; ticketData = null; saveSession()
        applyBandage(me, 'none')
        if (inExamRoom) exitExamRoom()
        updateSpriteText(me.nameTag, session.nickname || t('you'), 'rgba(255,255,255,0.95)', '#1f1a17')
        updateMissionHud()
      } else if (tr.ok) {
        const trJson = await tr.json()
        const prevStatus = ticketData?.status
        // [V26_1A_POLL_LIVE_ANYWHERE]
        ticketData = trJson.ticket
        if (trJson.queueStatus !== undefined) window.__lastQueueStatusV261A = trJson.queueStatus
        if (ticketData.department) session.department = ticketData.department
        doctorActivity = trJson.doctorActivity || 'idle'
        applyBandage(me, ticketData.bandageZone || 'none')
        updateDoctorActivityVisuals()

        if (ticketData.status === 'called' && prevStatus === 'waiting') {
          playDingDong([660, 880, 1046])
          showToast(t('urgentDoorOpen', { code: ticketData.ticketCode, dept: getDeptLabel(ticketData.department) }), 5000)
        }
        if (ticketData.pingedAt && ticketData.pingedAt !== lastPingSeen) { lastPingSeen = ticketData.pingedAt; playDingDong() }
        if (ticketData.notification === 'SENT_TO_LOBBY' && ticketData.updatedAt !== lastSentLobbySeen) {
          lastSentLobbySeen = ticketData.updatedAt
          if (inExamRoom) exitExamRoom()
          showToast(t('toastSentLobby'), 5000)
        }
        // [V26_1D_NO_AUTO_SUMMARY_MODAL] NEVER auto-open Consultation Summary on boot/reload/poll; notify gently via toast + Pager badge!
        if (ticketData.clinicAdvice?.advisedAt && ticketData.clinicAdvice.advisedAt !== lastAdviceSeen) {
          const _advKey = 'sunnycare_v261d_advseen_' + String(ticketData.id || '')
          const _prevAdv = (() => { try { return localStorage.getItem(_advKey) || '' } catch { return '' } })()
          lastAdviceSeen = ticketData.clinicAdvice.advisedAt
          if (_prevAdv !== lastAdviceSeen) {
            try { localStorage.setItem(_advKey, lastAdviceSeen) } catch {}
            playDingDong([587, 784])
            showToast(uiLang === 'vi' ? '📋 Tóm tắt khám đã sẵn sàng! Bấm "Xem Tóm Tắt" trên Pager hoặc trong Chat để xem.' : '📋 Your Consultation Summary is ready! Tap "View Summary" on your Pager or in Chat.', 4800)
          }
          if (typeof window.syncSummaryTriggersV261D === 'function') window.syncSummaryTriggersV261D()
        }
        // [V26_1A_POLL_RENDER_ANYWHERE]
        const _chatOpenNow = !document.getElementById('consult-panel')?.classList.contains('hidden')
        if (inExamRoom || _chatOpenNow) { renderConsultHud(); updateReplyTimerUi() }
        if (typeof checkDoctorPagerBuzzV26 === 'function') checkDoctorPagerBuzzV26(ticketData)
        updateMissionHud()
      }
    }
  } catch {}
}

syncMobileChromeVisibility()
applyUiLanguage(uiLang)
if (!session.nickname) openWelcomeModal()
else startReceptionQueueTvTimer()
// pollServer booted at bottom

function notifyLeaveLobby() {
  try { navigator.sendBeacon('/api/lobby/leave', new Blob([JSON.stringify({ playerId: session.playerId })], { type: 'application/json' })) } catch {}
}
window.addEventListener('pagehide', notifyLeaveLobby)
window.addEventListener('beforeunload', notifyLeaveLobby)

// --- 3D ANIMATION LOOP ---
const clock = new THREE.Clock()
function animate() {
  requestAnimationFrame(animate)
  const dt = Math.min(0.05, clock.getDelta())
  const tSec = clock.elapsedTime
  const nowMs = performance.now()

  // Open only the player's assigned department door (or whichever door they're near from inside)
  const openSet = new Set()
  const myDeptId = getMyDeptId()
  if (isDoctorDoorUnlocked()) openSet.add(myDeptId)
  if (inExamRoom) {
    DEPT_LIST.forEach((d) => {
      const rp = getDeptRoomPositions(d.id); if (Math.hypot(me.group.position.x - rp.doorX, me.group.position.z - rp.doorZ) < 3.0) openSet.add(d.id)
    })
  }
  world.animateDepartmentDoors(openSet, dt)

  if (jumpY > 0 || jumpVy > 0) {
    jumpY += jumpVy * dt
    jumpVy -= 18.5 * dt
    if (jumpY <= 0) { jumpY = 0; jumpVy = 0 }
  }

  let isMoving = false
  if (!isBannedFlag && !isSeated) {
    const prevX = me.group.position.x
    const prevZ = me.group.position.z
    let rawX = prevX, rawZ = prevZ

    let fwd = joyVec.fwd
    let right = joyVec.right
    if (keys['w'] || keys['arrowup']) fwd += 1
    if (keys['s'] || keys['arrowdown']) fwd -= 1
    if (keys['d'] || keys['arrowright']) right += 1
    if (keys['a'] || keys['arrowleft']) right -= 1

    if (Math.hypot(fwd, right) > 0.05) {
      clickTarget = null
      const dir = camCtrl.getCameraRelativeDir(fwd, right)
      const speed = 6.2 * Number(playerProfile?.speedMultiplier || 1) * Math.min(1, Math.hypot(fwd, right))
      rawX += dir.x * speed * dt
      rawZ += dir.z * speed * dt
      const targetRot = Math.atan2(dir.x, dir.z)
      let diff = targetRot - me.group.rotation.y
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      me.group.rotation.y += diff * Math.min(1, dt * 14)
      isMoving = true
    } else if (clickTarget) {
      const vx = clickTarget.x - prevX
      const vz = clickTarget.z - prevZ
      const dist = Math.hypot(vx, vz)
      const cSpeed = 6.2 * Number(playerProfile?.speedMultiplier || 1)
      if (dist > 0.28) {
        rawX += (vx / dist) * cSpeed * dt
        rawZ += (vz / dist) * cSpeed * dt
        me.group.rotation.y = Math.atan2(vx, vz)
        isMoving = true
      } else if (walkWaypointsV25.length > 0) {
        const nxt = walkWaypointsV25.shift()
        clickTarget = new THREE.Vector3(nxt.x, 0, nxt.z)
      } else {
        clickTarget = null
      }
    }

    const moveOptsV19 = {
      floor: currentFloor,
      halfWidth: hospitalHalfW,
      canEnterExamRoom: isDoctorDoorUnlocked() || urineQuest.active,
      unlockedDeptId: myDeptId,
      lockedInExamRoom: isLockedInActiveConsult(),
      onLockedInExamRoom: () => {
        if (nowMs - lastLockedExamToastAt > 2800) {
          lastLockedExamToastAt = nowMs
          showToast(t('lockedInExamToast'), 4400)
        }
      },
      // [V26_1B2_UNLOCK_MOVE_ALL]
      canteenUnlocked: true, cinemaUnlocked: true, playerLevel: Number(playerProfile?.level || 1), bypassLevelGates: true,
      onLockedZone: (reqLvl) => {
        if (nowMs - lastLockedCanteenToastAt > 1600) {
          lastLockedCanteenToastAt = nowMs
          showToast(uiLang === 'vi' ? `🔒 Cần đạt Lv.${reqLvl} để vào khu vực này!` : `🔒 Sorry, you need to reach Lv.${reqLvl} to enter!`, 1050)
        }
      },
      onLockedCinema: () => {
        if (nowMs - lastLockedCanteenToastAt > 2600) {
          lastLockedCanteenToastAt = nowMs
          showToast(t('cinemaLockedToast'), 4200)
        }
      },
      onLockedCanteen: () => {
        if (nowMs - lastLockedCanteenToastAt > 2600) {
          lastLockedCanteenToastAt = nowMs
          showToast(t('wardLockedCanteen'), 3800)
        }
      },
      onWrongDoor: (wrongDept) => {
        if (nowMs - lastBlockedDoorToastAt > 2500) {
          lastBlockedDoorToastAt = nowMs
          showToast(t('wrongDoorToast', { other: getDeptLabel(wrongDept), mine: getDeptLabel(myDeptId) }), 3200)
        }
      },
      onBlockedDoor: () => {
        if (nowMs - lastBlockedDoorToastAt > 2500) {
          lastBlockedDoorToastAt = nowMs
          if (isReturningPatient()) openReceptionistModal()
          else showToast(t('toastNeedCheckin'))
        }
      },
    }
    const resX = resolveHospitalMovement(prevX, prevZ, rawX, prevZ, moveOptsV19)
    const resolved = resolveHospitalMovement(resX.x, prevZ, resX.x, rawZ, moveOptsV19)
    me.group.position.x = resolved.x
    me.group.position.z = resolved.z
    if (clickTarget && isMoving) {
      if (Math.hypot(resolved.x - stuckWatchV25.x, resolved.z - stuckWatchV25.z) > 0.12) {
        stuckWatchV25 = { x: resolved.x, z: resolved.z, since: nowMs }
      } else if (nowMs - stuckWatchV25.since > 1100) {
        clickTarget = null; walkWaypointsV25 = []; pendingInteract = null
      }
    }
    me.group.position.y = 0

    const nowInExam = isPositionInsideExamRoom(resolved.x, resolved.z, currentFloor)
    if (nowInExam && urineQuest.active && urineQuest.collected) void completeUrineSampleQuest()
    if (nowInExam && !inExamRoom) {
      void onCrossedIntoExamRoom(true)
    } else if (!nowInExam && inExamRoom) {
      onCrossedIntoLobby()
    }
  } else if (isSeated && inExamRoom) {
    const rPos = getDeptRoomPositions(getMyDeptId())
    const chairSlot = SIDE_CHAIR_SLOTS.find((s) => s.slot === Number(ticketData?.sideChair))
    const seatX = chairSlot ? rPos.waitChair1.x : rPos.patientChair.x
    const seatZ = chairSlot ? rPos.waitChair1.z : rPos.patientChair.z
    me.group.position.x += (seatX - me.group.position.x) * Math.min(1, dt * 5)
    me.group.position.y += (0.24 - me.group.position.y) * Math.min(1, dt * 5)
    me.group.position.z += (seatZ - me.group.position.z) * Math.min(1, dt * 5)
    me.group.rotation.y = chairSlot ? -Math.PI / 2 : Math.PI
  }

  animateAvatarLocomotion(me, isMoving, jumpY, tSec, activeGymMachine ? activeGymMachine.anim : (performance.now() < playerEatingUntilV17 ? 'eat' : ''))
  if (camCtrl.state.povMode) {
    me.rig.visible = false
    if (!isMoving) me.group.rotation.y = camCtrl.state.yaw + Math.PI
  } else {
    me.rig.visible = true
  }
  camCtrl.applyFollowCamera(camera, me.group.position.x, me.group.position.y + jumpY * 0.35, me.group.position.z, dt, { floor: currentFloor })
  if (typeof world.updateProximityLabels === 'function') world.updateProximityLabels(me.group.position.x, me.group.position.z)
  updatePovFrontActions()
  world.setPartitionWallFade(currentFloor === 1 && inExamRoom, dt)

  // Glowing 3D Floor Wayfinder + Bouncing Target Beacon!
  const wf = getCurrentWayfinderTarget()
  if (wf) world.updateWayfinder(me.group.position.x, me.group.position.z, wf.x, wf.z, wf.color, tSec)
  else world.updateWayfinder(0, 0, null, null, '#f4a261', tSec)

  // AI Doctor NPC stands up & performs interactive 3D stethoscope exam when patient is in room!
  world.animateAiDoctor(doctorActivity, tSec, { dt, deptId: myDeptId, patientPresent: inExamRoom && !ticketData?.sideChair, isBreakTime: false, breakLabel: '' })
  if (typeof world.updateFloatingXps === 'function') world.updateFloatingXps(dt)
  if (typeof world.animateRooftopPets === 'function') world.animateRooftopPets(tSec, dt)
  if (typeof world.animateHospitalNurses === 'function') world.animateHospitalNurses(tSec, dt, nowMs, { x: me.group.position.x, z: me.group.position.z })
  updateCompanionNurse(tSec, dt)
  updateMyCompanionPet(tSec, dt)
  checkPendingWalkInteract()
  world.animateAmbientNpcs(dt, nowMs, tSec)

  for (const av of remotePlayers.values()) {
    if (typeof av.targetX === 'number') {
      const dx = av.targetX - av.group.position.x
      const dz = av.targetZ - av.group.position.z
      const d = Math.hypot(dx, dz)
      if (d > 0.05) av.group.rotation.y = Math.atan2(dx, dz)
      av.group.position.x += dx * Math.min(1, dt * 6)
      av.group.position.z += dz * Math.min(1, dt * 6)
      animateAvatarLocomotion(av, d > 0.08, 0, tSec, av.remoteGymAnim || '')
    }
  }

  // Contextual Interaction Prompts (Desktop + Mobile)
  const near = getNearestInteractable()
  const mobIntBtn = document.getElementById('mob-interact-btn')
  if (near && (!inExamRoom || consultMinimized)) {
    hintEl.textContent = near.label
    hintEl.classList.remove('hidden')
    mobIntBtn.classList.remove('hidden')
    document.getElementById('mob-interact-label').textContent = near.short
  } else {
    hintEl.classList.add('hidden')
    mobIntBtn.classList.add('hidden')
  }

  renderer.render(scene, camera)
}
// animate booted at bottom


// =========================================================================
// V9 SUNNYCARE RPG MODULES (PERSONAL XP, SAY HI, FRIENDS, GYM, WARD, CANTEEN, EBM)
// =========================================================================
let profileHydrated = false
function syncPersonalLevelHud() {
  const lvl = Number(playerProfile?.level || 1)
  const xp = Number(playerProfile?.xp || 0)
  const next = Number(playerProfile?.nextXp || 120)
  const isMobile = window.innerWidth <= 860
  const isLocked = Boolean(playerProfile?.gateLocked)
  const fullTxt = isLocked
    ? `🔒 Lv.${lvl} · ${xp} XP`
    : `⭐ Lv.${lvl} · ${xp} XP`
  const compactTxt = isLocked ? `🔒 L${lvl}·${xp}` : `⭐ L${lvl}·${xp}`
  const el = document.getElementById('hud-level')
  if (el) el.textContent = isMobile ? compactTxt : fullTxt
  const onlEl = document.getElementById('hud-online')
  if (onlEl) onlEl.textContent = isMobile ? `🟢 ${onlinePlayerCount}` : t('onlineNow', { n: onlinePlayerCount })
  const txt = fullTxt
  const ml = document.getElementById('mob-level-line')
  if (ml) ml.textContent = `${txt} · ${uiLang === 'vi' ? (playerProfile.titleVi || '') : (playerProfile.titleEn || '')}`
  if (me.lv4Star) me.lv4Star.visible = lvl >= 4

  const canBtn = document.getElementById('warp-canteen')
  if (canBtn) {
    canBtn.classList.remove('locked')
    canBtn.textContent = uiLang === 'vi' ? '🍽️ Căn Tin (Ăn & Gặp Bạn)' : '🍽️ Canteen (Dine & Chat)'
  }
  const fBtn = document.getElementById('btn-open-friends')
  if (fBtn) fBtn.textContent = `${t('friendsBtn')} (${(playerProfile.friends || []).length})`
  world.setCanteenUnlockedVisual(lvl >= 3)
  renderLiveTaskGuidance()
  renderSocialNotifications()
  renderManualFriendsTab()
}

let lastKnownXpForFloat = null
function showStoryChapterModal(chapterNum) {
  const ch = STORY_CHAPTERS_4[chapterNum] || STORY_CHAPTERS_4[1]
  activeStoryChapter = chapterNum
  const isVi = uiLang === 'vi'
  document.getElementById('story-icon').textContent = ch.icon
  document.getElementById('story-speaker').textContent = isVi ? ch.speakerVi : ch.speakerEn
  document.getElementById('lv3-story-title').textContent = isVi ? ch.titleVi : ch.titleEn
  document.getElementById('lv3-story-body').textContent = isVi ? ch.bodyVi : ch.bodyEn
  document.getElementById('btn-lv3-story-ok').textContent = isVi ? ch.btnVi : ch.btnEn
  document.getElementById('modal-lv3-story').classList.remove('hidden')
}

function applyPlayerProfile(prof, announceLevelUp = false) {
  if (!prof) return
  const prevLvl = Number(playerProfile?.level || 1)
  const prevXp = lastKnownXpForFloat === null ? Number(prof.xp || 0) : lastKnownXpForFloat
  playerProfile = { ...playerProfile, ...prof }
  const newXp = Number(playerProfile.xp || 0)
  if (lastKnownXpForFloat !== null && newXp > prevXp && typeof world.spawnFloatingXp3D === 'function') {
    world.spawnFloatingXp3D(me.group.position.x, me.group.position.y, me.group.position.z, `+${newXp - prevXp} XP ✨`, '#ffd166')
  }
  lastKnownXpForFloat = newXp
  syncMyCompanionPet(playerProfile.adoptedPetId || '')
  syncPersonalLevelHud()
  if (profileHydrated && (announceLevelUp || playerProfile.level > prevLvl) && playerProfile.level > prevLvl) {
    playDingDong([523, 659, 784, 1046])
    showToast(uiLang === 'vi' ? `🎉 LÊN CẤP LV.${playerProfile.level}! (${playerProfile.xp} XP)` : `🎉 LEVEL UP! LV.${playerProfile.level} (${playerProfile.xp} XP)`, 4800)
  }
  profileHydrated = true
  const welcomeOpen = !document.getElementById('modal-welcome').classList.contains('hidden')
  const storyOpen = !document.getElementById('modal-lv3-story').classList.contains('hidden')
  const seenCh = Number(playerProfile.storyChapterSeen || 0)
  const targetCh = Math.min(4, Math.max(1, Number(playerProfile.level || 1)))
  if (session.nickname && !welcomeOpen && !storyOpen && targetCh > seenCh) {
    playerProfile.storyChapterSeen = targetCh
    showStoryChapterModal(targetCh)
  }
}

document.getElementById('btn-lv3-story-ok').onclick = async () => {
  document.getElementById('modal-lv3-story').classList.add('hidden')
  await fetch('/api/player/story-ack', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, chapter: activeStoryChapter }),
  }).catch(() => {})
  if (activeStoryChapter === 4) switchHospitalFloor(4)
  else if (activeStoryChapter === 3) showToast(uiLang === 'vi' ? '🎉 Căn Tin đã mở khóa & bạn có thể đọc bệnh án EBM tại Phòng Cấp Cứu!' : '🎉 Canteen unlocked & EBM Charts ready in ER Ward!', 4500)
  else if (activeStoryChapter === 2) showToast(uiLang === 'vi' ? '🥤 Hãy đi bộ xuống Phòng Cấp Cứu → tiến sát Máy Nước Miễn Phí để nhận nước giao bệnh nhân!' : '🥤 Walk to the ER Ward → tap the Free Drink Machine to deliver a drink!', 4200)
}
document.getElementById('btn-replay-story').onclick = () => {
  manualDrawerEl.classList.add('hidden')
  showStoryChapterModal(Math.min(4, Math.max(1, Number(playerProfile?.level || 1))))
}

function setCarryingTask(task) {
  carryingTask = task
  setAvatarCarry(me, task ? task.type : '')
  const pill = document.getElementById('carry-pill')
  if (!task) { pill.classList.add('hidden'); return }
  document.getElementById('carry-pill-text').textContent = task.label
  pill.classList.remove('hidden')
}
document.getElementById('btn-drop-carry').onclick = () => setCarryingTask(null)

// Zone Quick-Navigation Warps (Super smooth on Mobile & Desktop!)
function warpPlayerTo(x, z, rotY = 0) {
  if (inExamRoom) exitExamRoom()
  isSeated = false
  activeGymMachine = null; chapelSeatPos = null
  clickTarget = null
  me.group.position.set(x, 0, z)
  me.group.rotation.y = rotY
}
document.getElementById('warp-lobby').onclick = () => warpPlayerTo(0.4, 5.5, Math.PI)
document.getElementById('warp-ward').onclick = () => {
  warpPlayerTo(0.0, 18.5, 0)
  showToast(uiLang === 'vi' ? '🛏️ Phòng Cấp Cứu & Theo Dõi (10 Giường) · Click giường hoặc máy nước!' : '🛏️ ER Inpatient Ward (10 Beds) · Tap any bed or drink machine!', 3400)
}
// [V26_1B2_UNLOCK_WARP_CANTEEN]
document.getElementById('warp-canteen').onclick = () => {
  warpPlayerTo(0.0, 33.5, 0)
  showToast(uiLang === 'vi' ? '🍽️ Căn Tin SunnyCare! Click Quầy Bếp để xem thực đơn hôm nay & nhận đơn.' : '🍽️ SunnyCare Canteen! Click the counter for today\'s daily menu.', 3400)
}
document.getElementById('warp-gym').onclick = () => {
  warpPlayerTo(0.0, -30.5, Math.PI)
  showToast(uiLang === 'vi' ? '🏋️ Phòng Gym & Office Viện Trưởng! Click vào bất kỳ máy tập nào (+5 XP/máy).' : '🏋️ Director\'s Office & 10-Machine Gym! Tap any machine (+5 XP).', 3400)
}

// --- HELPER: FRIENDSHIP RELATION STATE (MUTUAL APPROVAL REQUIRED!) ---
function getFriendRelation(targetId) {
  if ((playerProfile.friends || []).some((f) => f.id === targetId)) return 'friends'
  if ((playerProfile.friendRequestsIn || []).some((r) => r.fromId === targetId)) return 'incoming'
  if ((playerProfile.friendRequestsOut || []).some((r) => r.toId === targetId)) return 'outgoing'
  return 'none'
}

function getFriendBtnLabel(rel) {
  if (rel === 'friends') return t('friendAlready')
  if (rel === 'incoming') return t('friendAcceptIn')
  if (rel === 'outgoing') return t('friendPendingOut')
  return t('friendSendReq')
}

async function sendOrAcceptFriendRequest(targetId, targetNick) {
  const rel = getFriendRelation(targetId)
  if (rel === 'friends') { showToast(uiLang === 'vi' ? `💚 Bạn và ${targetNick} đã là bạn bè rồi!` : `💚 You and ${targetNick} are already friends!`, 2600); return }
  if (rel === 'outgoing') { showToast(uiLang === 'vi' ? `⏳ Đang chờ ${targetNick} đồng ý lời mời kết bạn!` : `⏳ Waiting for ${targetNick} to accept your request!`, 2800); return }
  const res = await fetch('/api/player/friend', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, targetId, targetNickname: targetNick }),
  }).catch(() => null)
  if (!res || !res.ok) return
  const data = await res.json()
  if (data.profile) applyPlayerProfile(data.profile)
  if (data.status === 'accepted_mutual') {
    playDingDong([523, 659, 784])
    showToast(uiLang === 'vi' ? `🎉 Bạn và ${targetNick} đã chính thức trở thành bạn bè!` : `🎉 You and ${targetNick} are now friends!`, 3600)
  } else if (data.status === 'request_sent') {
    playDingDong([587, 784])
    showToast(uiLang === 'vi' ? `📨 Đã gửi lời mời kết bạn tới ${targetNick}!` : `📨 Friend request sent to ${targetNick}!`, 3400)
  } else if (data.status === 'already_sent') {
    showToast(uiLang === 'vi' ? `⏳ Đã gửi lời mời tới ${targetNick} trước đó — đang chờ phản hồi!` : `⏳ Friend request already sent to ${targetNick}!`, 3000)
  }
  refreshPopPlayerCard()
}

async function respondToFriendRequest(fromId, fromNick, action) {
  const res = await fetch('/api/player/friend/respond', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, fromId, action }),
  }).catch(() => null)
  if (!res || !res.ok) return
  const data = await res.json()
  if (data.profile) applyPlayerProfile(data.profile)
  if (action === 'accept') {
    playDingDong([523, 659, 784])
    showToast(uiLang === 'vi' ? `🎉 Đã đồng ý kết bạn với ${fromNick}!` : `🎉 Accepted friend request from ${fromNick}!`, 3500)
  } else {
    showToast(uiLang === 'vi' ? `Đã từ chối lời mời kết bạn từ ${fromNick}.` : `Declined friend request from ${fromNick}.`, 2600)
  }
  refreshPopPlayerCard()
}

function refreshPopPlayerCard() {
  if (!poppedPlayer) return
  const rel = getFriendRelation(poppedPlayer.id)
  document.getElementById('pop-plr-name').textContent = `👤 ${poppedPlayer.nickname}`
  // [V26_1B_RELBADGE_I18N]
  const relBadge = uiLang === 'vi' ? (rel === 'friends' ? ' · 💚 Bạn bè' : rel === 'outgoing' ? ' · ⏳ Chờ đồng ý' : rel === 'incoming' ? ' · 📩 Đã mời bạn' : '') : (rel === 'friends' ? ' · 💚 Friends' : rel === 'outgoing' ? ' · ⏳ Pending' : rel === 'incoming' ? ' · 📩 Invited you' : '')
  document.getElementById('pop-plr-sub').textContent = `${uiLang === 'vi' ? 'Người chơi thật' : 'Real Player'} · ⭐ Lv.${poppedPlayer.level}${relBadge}`
  const fBtn = document.getElementById('btn-pop-friend')
  fBtn.textContent = getFriendBtnLabel(rel)
  fBtn.disabled = rel === 'outgoing' || rel === 'friends'
}

// --- TAP REAL PLAYER -> SAY HI (+5 XP + NOTIF TO TARGET) & SEND FRIEND REQUEST ---
async function onTapRealPlayer(targetId, targetNick, targetLevel = 1) {
  poppedPlayer = { id: targetId, nickname: targetNick, level: targetLevel }
  refreshPopPlayerCard()
  document.getElementById('player-pop-card').classList.remove('hidden')
  await doSayHiToPlayer(targetId, targetNick)
}

async function doSayHiToPlayer(targetId, targetNick) {
  const res = await fetch('/api/player/say-hi', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fromPlayerId: session.playerId, fromNickname: session.nickname, toPlayerId: targetId, toNickname: targetNick }),
  }).catch(() => null)
  if (!res || !res.ok) return
  const data = await res.json()
  // [V26_1B3_SAYHI_TOAST_VI]
  showAvatarShout(me, uiLang === 'vi' ? `👋 Chào ${targetNick}!` : `👋 Hi ${targetNick}!`, '', 2600)
  if (data.profile) applyPlayerProfile(data.profile, data.leveledUp)
  if (data.xpAdded > 0) {
    playDingDong([660, 880])
    const hiDrop = data.lootDrop ? (uiLang === 'vi' ? ` · Nhận ${data.lootDrop.labelVi}` : ` · Earned ${data.lootDrop.labelEn}`) : ''
    showToast((uiLang === 'vi' ? `👋 Đã vẫy chào ${targetNick}! +${data.xpAdded} XP` : `👋 Waved Say Hi to ${targetNick}! +${data.xpAdded} XP`) + hiDrop, 3800)
  } else if (data.alreadyGreeted) {
    showToast(uiLang === 'vi' ? `👋 Đã vẫy tay chào ${targetNick}!` : `👋 Waved Say Hi to ${targetNick}!`, 2600)
  }
}

document.getElementById('btn-pop-sayhi').onclick = () => {
  if (poppedPlayer) void doSayHiToPlayer(poppedPlayer.id, poppedPlayer.nickname)
}
document.getElementById('btn-pop-friend').onclick = () => {
  if (poppedPlayer) void sendOrAcceptFriendRequest(poppedPlayer.id, poppedPlayer.nickname)
}
document.getElementById('btn-pop-close').onclick = () => document.getElementById('player-pop-card').classList.add('hidden')

document.getElementById('btn-open-friends').onclick = () => {
  const list = document.getElementById('friends-list')
  const friends = playerProfile.friends || []
  // [V26_1B_FRIENDS_I18N]
  const _fVi = uiLang === 'vi'
  if (!friends.length) {
    list.innerHTML = `<div style="font-size:13px;color:var(--muted);padding:10px;text-align:center;">${_fVi ? 'Chưa có bạn bè nào — hãy bấm vào người chơi khác khi đi dạo hoặc giao nước ở Phòng Cấp Cứu để kết bạn nhé!' : 'No friends yet — tap any player in the hospital to Say Hi and add friends!'}</div>`
  } else {
    list.innerHTML = friends.map((f) => {
      const av = remotePlayers.get(f.id)
      let loc = _fVi ? '⚪ Ngoại tuyến' : '⚪ Offline'
      if (av) {
        const z = av.group.position.z
        loc = _fVi ? (z < -20 ? '🟢 Đang ở Gym' : z < -7 ? '🟢 Đang ở Phòng Khám' : z < 10 ? '🟢 Đang ở Sảnh Chính' : z < 27 ? '🟢 Đang ở Phòng Cấp Cứu' : '🟢 Đang ở Căn Tin') : (z < -20 ? '🟢 At the Gym' : z < -7 ? '🟢 In Clinics' : z < 10 ? '🟢 In Main Lobby' : z < 27 ? '🟢 In ER Ward' : '🟢 In Canteen')
      }
      return `<div class="ward-order-row"><div><strong>👤 ${escapeHtml(f.nickname)}</strong><div style="font-size:11.5px;color:var(--muted);">${loc}</div></div></div>`
    }).join('')
  }
  document.getElementById('modal-friends').classList.remove('hidden')
}
document.getElementById('btn-close-friends').onclick = () => document.getElementById('modal-friends').classList.add('hidden')

// --- 10-MACHINE GYM WORKOUT INTERACTION ---
async function startGymWorkout(gymId) {
  const gm = GYM_MACHINES_10.find((x) => x.id === gymId)
  if (!gm) return
  isSeated = false
  clickTarget = null
  activeGymMachine = gm
  me.group.position.set(gm.x, 0, gm.z + 0.5)
  me.group.rotation.y = Math.PI
  showAvatarShout(me, `${gm.icon} ${uiLang === 'vi' ? 'Đang tập ' + gm.vi : 'Training ' + gm.en}!`, '', 3200)
  const res = await fetch('/api/player/gym', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, machineId: gm.id, machineName: gm.vi }),
  }).catch(() => null)
  if (res && res.ok) {
    const data = await res.json()
    if (data.profile) applyPlayerProfile(data.profile, data.leveledUp)
    // [V26_1B_GYM_TOAST_I18N]
    if (data.xpAdded > 0) {
      playDingDong([587, 880])
      showToast(uiLang === 'vi' ? `${gm.icon} Tập ${gm.vi} xong! +${data.xpAdded} XP (Di chuyển để xuống máy)` : `${gm.icon} Finished ${gm.en}! +${data.xpAdded} XP (Move to step off)`, 3400)
    } else {
      showToast(uiLang === 'vi' ? `${gm.icon} Đang tập ${gm.vi}! (Hôm nay đã nhận XP máy này — thử máy khác nhé)` : `${gm.icon} Training on ${gm.en}! (XP already earned today — try another machine!)`, 3000)
    }
  }
}

// --- ER WARD FREE DRINK MACHINE (LV.2) & BED CARE MODAL ---
async function fetchWardState() {
  try {
    const r = await fetch('/api/ward/state')
    if (!r.ok) return
    const d = await r.json()
    wardBeds = d.beds || []
    todayCanteenMenu = d.menu || null
    wardDrinksPool = d.drinks || []
    world.syncWardBedsVisual(wardBeds, playerProfile?.level || 1, uiLang)
    world.updateCanteenMenuBoard(todayCanteenMenu)
  } catch {}
}

function openWardDrinkModal() {
  const lvl = Number(playerProfile?.level || 1)
  const sub = document.getElementById('ward-drink-sub')
  const list = document.getElementById('ward-drink-list')
  // [V26_1B2_UNLOCK_WARD_DRINK]
  if (false && lvl < 2) {
    sub.textContent = uiLang === 'vi'
      ? `🔒 Cần đạt Lv.2 (120 XP) sau khi hoàn thành chẩn đoán bệnh để nhận nhiệm vụ giao nước miễn phí cho Phòng Cấp Cứu! Hiện tại bạn có ${playerProfile.xp || 0}/120 XP.`
      : `🔒 Reach Lv.2 (120 XP) after your consultation to unlock Free ER Ward Drink Deliveries! You have ${playerProfile.xp || 0}/120 XP.`
    list.innerHTML = ''
    document.getElementById('modal-ward-drink').classList.remove('hidden')
    return
  }
  const assignedBed = Number(playerProfile.assignedDrinkBed || 1)
  sub.textContent = uiLang === 'vi'
    ? `✅ Nhiệm vụ Lv.2: Lấy đồ uống MIỄN PHÍ đem tới giường bệnh nhân đang cần (+15 XP/lượt · Đủ 350 XP lên Lv.3 mở Căn Tin!). Gợi ý: Giường #${assignedBed}`
    : `✅ Lv.2 Mission: Grab a FREE drink and deliver it to an ER Ward bed (+15 XP each · Reach 350 XP for Lv.3 Canteen!). Suggested: Bed #${assignedBed}`
  list.innerHTML = wardBeds.slice(0, 6).map((b) => {
    const dr = b.drinkReq || { icon: '💧', nameVi: 'Nước khoáng', nameEn: 'Water' }
    const isPriority = b.bed === assignedBed || b.isRealUser
    return `
      <div class="ward-order-row" style="${isPriority ? 'border-color:#e67e22;background:#fff8eb;' : ''}">
        <div>
          <strong style="font-size:13px;">🛏️ ${uiLang === 'vi' ? 'Giường' : 'Bed'} #${b.bed} — ${escapeHtml(b.nickname)} ${b.isRealUser ? (uiLang === 'vi' ? '(👤 Người thật!)' : '(👤 Real player!)') : ''}</strong>
          <div style="font-size:12px;color:var(--muted);">${uiLang === 'vi' ? 'Cần:' : 'Wants:'} ${dr.icon} ${escapeHtml(uiLang === 'vi' ? dr.nameVi : dr.nameEn)}</div>
        </div>
        <button type="button" class="btn btn-amber" data-pick-drink-bed="${b.bed}" data-pick-drink-name="${escapeHtml(dr.icon + ' ' + (uiLang === 'vi' ? dr.nameVi : dr.nameEn))}" style="padding:6px 11px;font-size:12px;">${uiLang === 'vi' ? 'Lấy Free →' : 'Grab Free →'}</button>
      </div>
    `
  }).join('')
  // [V26_1B_WARD_DRINK_ALL]
  list.querySelectorAll('[data-pick-drink-bed]').forEach((btn) => {
    btn.onclick = () => {
      const bed = Number(btn.dataset.pickDrinkBed), dName = btn.dataset.pickDrinkName
      setCarryingTask({ type: 'drink', bed, label: uiLang === 'vi' ? `🥤 Giao ${dName} → Giường #${bed} (+15 XP)` : `🥤 Deliver ${dName} → Bed #${bed} (+15 XP)`, xpReward: 15 })
      document.getElementById('modal-ward-drink').classList.add('hidden')
      showToast(uiLang === 'vi' ? `🥤 Đã lấy ${dName} miễn phí! Đi theo vạch sáng tới Giường #${bed} nhé!` : `🥤 Grabbed free ${dName}! Follow the glowing path to Bed #${bed}!`, 3600)
    }
  })
  document.getElementById('modal-ward-drink').classList.remove('hidden')
}
document.getElementById('btn-close-ward-drink').onclick = () => document.getElementById('modal-ward-drink').classList.add('hidden')

function openWardBedModal(bedNum) {
  currentBedModalNum = bedNum
  // [V26_1B_WARD_BED_ALL]
  const _bVi = uiLang === 'vi'
  const b = wardBeds.find((x) => x.bed === bedNum) || { bed: bedNum, nickname: _bVi ? `Bệnh nhân #${bedNum}` : `Patient #${bedNum}`, condVi: 'Đang theo dõi tại Phòng Cấp Cứu', condEn: 'ER Ward observation', isRealUser: false }
  const lvl = Number(playerProfile?.level || 1)
  document.getElementById('bed-modal-title').textContent = `🛏️ ${_bVi ? 'Giường' : 'Bed'} #${b.bed} · ${b.nickname}`
  const dr = b.drinkReq || { icon: '💧', nameVi: 'Nước khoáng', nameEn: 'Water' }, fo = b.foodOrder
  const dishesTxt = fo ? (fo.items || []).map((i) => `${i.icon} ${_bVi ? i.nameVi : i.nameEn}`).join(' + ') : ''
  document.getElementById('bed-modal-info').innerHTML = `
    <div><strong>${_bVi ? 'Tình trạng:' : 'Condition:'}</strong> ${escapeHtml(_bVi ? b.condVi : (b.condEn || b.condVi))}</div>
    <div style="margin-top:4px;"><strong>${_bVi ? 'Bệnh nhân:' : 'Patient:'}</strong> ${b.isRealUser ? (_bVi ? '👤 Người chơi thật (Có thể Kết bạn & Trò chuyện!)' : '👤 Real Player (Say Hi & Add Friend!)') : (_bVi ? '🏥 Bệnh nhân nội trú SunnyCare' : '🏥 SunnyCare Inpatient')}</div>
    <div style="margin-top:4px;"><strong>${_bVi ? 'Đồ uống cần:' : 'Requested Drink:'}</strong> ${dr.icon} ${escapeHtml(_bVi ? dr.nameVi : dr.nameEn)} (+15 XP)</div>
    ${fo ? `<div style="margin-top:4px;"><strong>${_bVi ? 'Món Căn Tin:' : 'Canteen Meal:'}</strong> ${escapeHtml(dishesTxt)} · <strong style="color:var(--teal-dark);">${escapeHtml(_bVi ? fo.tierLabelVi : fo.tierLabelEn)}</strong></div>` : ''}
  `

  const actWrap = document.getElementById('bed-modal-actions')
  actWrap.innerHTML = ''

  // 1. Deliver Drink ONLY if carrying drink for THIS EXACT BED!
  // [V26_1B2_UNLOCK_WARD_DELIVER]
  if (carryingTask?.type === 'drink' && carryingTask.bed === b.bed) {
    const btn = document.createElement('button')
    btn.className = 'btn btn-amber'
    btn.style.cssText = 'width:100%;padding:11px;font-size:13.5px;'
    // [V26_1B_WARD_DELIVER_I18N]
    btn.textContent = _bVi ? `🥤 Giao Đồ Uống Miễn Phí Cho Giường #${b.bed} (+15 XP)` : `🥤 Deliver Free Drink to Bed #${b.bed} (+15 XP)`
    btn.onclick = async () => {
      const r = await fetch('/api/ward/deliver-drink', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, bed: b.bed }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { showToast(d.error || (_bVi ? 'Lỗi giao nước' : 'Could not deliver drink')); return }
      setCarryingTask(null)
      document.getElementById('modal-ward-bed').classList.add('hidden')
      playDingDong([523, 659, 784])
      if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
      if (typeof world.triggerWardBedAction === 'function') {
        if (d.heal?.discharged) {
          world.triggerWardBedAction(b.bed, 'discharge', b.nickname, b.color)
          showToast(t('dischargeToast', { bed: b.bed, name: b.nickname }), 5200)
        } else {
          world.triggerWardBedAction(b.bed, 'drink', b.nickname, b.color)
          showToast(`🥤 ${uiLang === 'vi' ? `Đã giao nước tới Giường #${b.bed} (${b.nickname})!` : `Delivered drink to Bed #${b.bed} (${b.nickname})!`} +${d.xpAdded} XP (❤️ ${d.heal?.newHp || 80}% HP)`, 4200)
        }
      } else {
        showToast(_bVi ? `🥤 Đã giao nước tới Giường #${b.bed} (${b.nickname})! +${d.xpAdded} XP` : `🥤 Delivered drink to Bed #${b.bed} (${b.nickname})! +${d.xpAdded} XP`, 3800)
      }
      void fetchWardState()
    }
    actWrap.appendChild(btn)
  }

  // 2. Deliver Canteen Food Tray ONLY if carrying food for THIS EXACT BED!
  // [V26_1B2_UNLOCK_FOOD_DELIVER]
  if (carryingTask?.type === 'food' && carryingTask.bed === b.bed) {
    const btn = document.createElement('button')
    btn.className = 'btn btn-teal'
    btn.style.cssText = 'width:100%;padding:11px;font-size:13.5px;'
    // [V26_1B_WARD_FOOD_I18N]
    btn.textContent = _bVi ? `🍽️ Giao Khay Đồ Ăn Căn Tin Cho Giường #${b.bed} (+${carryingTask.xpReward || 45} XP)` : `🍽️ Deliver Canteen Tray to Bed #${b.bed} (+${carryingTask.xpReward || 45} XP)`
    btn.onclick = async () => {
      const r = await fetch('/api/canteen/deliver-food', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, bed: b.bed }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { showToast(d.error || (_bVi ? 'Lỗi giao đồ ăn' : 'Could not deliver meal tray')); return }
      setCarryingTask(null)
      document.getElementById('modal-ward-bed').classList.add('hidden')
      playDingDong([587, 784, 987])
      if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
      if (typeof world.triggerWardBedAction === 'function') {
        if (d.heal?.discharged) {
          world.triggerWardBedAction(b.bed, 'discharge', b.nickname, b.color)
          showToast(t('dischargeToast', { bed: b.bed, name: b.nickname }), 5200)
        } else {
          world.triggerWardBedAction(b.bed, 'eat', b.nickname, b.color)
          showToast(`🍽️ ${uiLang === 'vi' ? `Đã giao khay đồ ăn cho ${b.nickname}!` : `Delivered meal tray to ${b.nickname}!`} +${d.xpAdded} XP (❤️ ${d.heal?.newHp || 90}% HP)`, 4400)
        }
      } else {
        showToast(_bVi ? `🍽️ Đã giao khay đồ ăn cho ${b.nickname}! +${d.xpAdded} XP` : `🍽️ Delivered meal tray to ${b.nickname}! +${d.xpAdded} XP`, 4000)
      }
      void fetchWardState()
    }
    actWrap.appendChild(btn)
  }

  if (carryingTask && carryingTask.bed && carryingTask.bed !== b.bed) {
    const wrongNote = document.createElement('button')
    wrongNote.className = 'btn btn-amber'
    wrongNote.style.cssText = 'width:100%;padding:9px;font-size:12.5px;'
    // [V26_1B_WARD_WRONG_NOTE]
    wrongNote.textContent = _bVi ? `🚶 Bạn đang cầm đồ cho Giường #${carryingTask.bed} — Bấm để đi bộ tới Giường #${carryingTask.bed}!` : `🚶 You are carrying an item for Bed #${carryingTask.bed} — Tap to walk there!`
    wrongNote.onclick = () => { document.getElementById('modal-ward-bed').classList.add('hidden'); walkToAndInteract('ward_bed', null, { bed: carryingTask.bed }) }
    actWrap.appendChild(wrongNote)
  }

  // 3. Lv.3 Volunteer EBM Evidence-Based Medicine Chart Review!
  const ebmBtn = document.createElement('button')
  ebmBtn.className = lvl >= 3 ? 'btn btn-primary' : 'btn'
  ebmBtn.style.cssText = 'width:100%;padding:11px;font-size:13.5px;'
  ebmBtn.textContent = lvl >= 3 ? (uiLang === 'vi' ? '📚 Đọc Bệnh Án EBM (+15 XP)' : '📚 Review Clinical EBM Chart (+15 XP)') : (uiLang === 'vi' ? '🔒 Bệnh Án EBM (Mở ở Lv.3 · 150 XP)' : '🔒 Clinical EBM Chart (Unlocks Lv.3 · 150 XP)')
  ebmBtn.onclick = () => {
    if (lvl < 3) { showToast(_bVi ? '🔒 Đạt Lv.3 (350 XP) để làm Tình Nguyện Viên đọc bệnh án EBM nhé!' : '🔒 Reach Lv.3 (350 XP) to review EBM charts!', 3400); return }
    document.getElementById('modal-ward-bed').classList.add('hidden')
    void openEbmModal(b.bed)
  }
  actWrap.appendChild(ebmBtn)

  // 4. Quick button to go pick free drink or canteen order
  if (!carryingTask && lvl >= 2) {
    const goDrinkBtn = document.createElement('button')
    goDrinkBtn.className = 'btn'
    goDrinkBtn.style.cssText = 'width:100%;padding:9px;'
    goDrinkBtn.textContent = _bVi ? '🚶 Đi bộ tới Máy Nước Miễn Phí để lấy nước' : '🚶 Walk to Free Drink Machine'
    goDrinkBtn.onclick = () => { document.getElementById('modal-ward-bed').classList.add('hidden'); walkToAndInteract('ward_vending', null, {}) }
    actWrap.appendChild(goDrinkBtn)
  }

  // 5. If REAL USER in bed -> Say Hi & Add Friend buttons!
  if (b.isRealUser && b.playerId !== session.playerId) {
    const socialRow = document.createElement('div')
    socialRow.style.cssText = 'display:flex;gap:8px;margin-top:4px;'
    socialRow.innerHTML = `
      // [V26_1B3_BED_SAYHI_VI]
      <button type="button" id="bed-sayhi-btn" class="btn btn-amber" style="flex:1;padding:9px;">${_bVi ? '👋 Vẫy Chào (+5 XP)' : '👋 Say Hi (+5 XP)'}</button>
      <button type="button" id="bed-friend-btn" class="btn btn-teal" style="flex:1;padding:9px;">${_bVi ? '🤝 Kết Bạn' : '🤝 Add Friend'}</button>
    `
    actWrap.appendChild(socialRow)
    socialRow.querySelector('#bed-sayhi-btn').onclick = () => void doSayHiToPlayer(b.playerId, b.nickname)
    const bfBtn = socialRow.querySelector('#bed-friend-btn')
    bfBtn.textContent = getFriendBtnLabel(getFriendRelation(b.playerId))
    bfBtn.onclick = async () => {
      await sendOrAcceptFriendRequest(b.playerId, b.nickname)
      bfBtn.textContent = getFriendBtnLabel(getFriendRelation(b.playerId))
    }
  }

  document.getElementById('modal-ward-bed').classList.remove('hidden')
}
document.getElementById('btn-close-ward-bed').onclick = () => document.getElementById('modal-ward-bed').classList.add('hidden')

// --- HOSPITAL CANTEEN DAILY MENU MODAL (LV.3!) ---
function openCanteenModal() {
  // [V26_1B2_UNLOCK_CANTEEN_MODAL]
  const menu = todayCanteenMenu || { dayVi: 'Thực Đơn Hôm Nay', items: [] }
  document.getElementById('canteen-day-label').textContent = `📅 ${uiLang === 'vi' ? menu.dayVi : menu.dayEn}`
  document.getElementById('canteen-menu-grid').innerHTML = (menu.items || []).map((it) => `
    <div class="canteen-dish-card">
      <div style="font-size:22px;">${it.icon}</div>
      <div style="font-size:12.5px;font-weight:800;">${escapeHtml(uiLang === 'vi' ? it.nameVi : it.nameEn)}</div>
      <div style="font-size:10.5px;color:var(--muted);">${uiLang === 'vi' ? `Món dinh dưỡng · Cấp ${it.tier || 1}` : `Nutritious meal · Tier ${it.tier || 1}`}</div>
    </div>
  `).join('')
  // [V26_1B_CANTEEN_ALL]
  const ordersEl = document.getElementById('canteen-orders-list')
  ordersEl.innerHTML = wardBeds.map((b) => {
    const fo = b.foodOrder
    if (!fo) return ''
    const dishesStr = (fo.items || []).map((i) => `${i.icon} ${uiLang === 'vi' ? i.nameVi : i.nameEn}`).join(' + ')
    return `
      <div class="ward-order-row">
        <div style="flex:1;">
          <strong style="font-size:13px;">🛏️ ${uiLang === 'vi' ? 'Giường' : 'Bed'} #${b.bed} · ${escapeHtml(b.nickname)}</strong>
          <span style="margin-left:6px;font-size:11px;font-weight:800;padding:2px 7px;border-radius:999px;background:#eef9f7;color:#1d4e4a;">+${fo.xpReward} XP</span>
          <div style="font-size:12px;color:var(--muted);margin-top:2px;">${escapeHtml(dishesStr)}</div>
        </div>
        <button type="button" class="btn btn-teal" data-order-bed="${b.bed}" data-order-xp="${fo.xpReward}" data-order-txt="${escapeHtml(dishesStr)}" style="padding:6px 11px;font-size:12px;white-space:nowrap;">${uiLang === 'vi' ? 'Nhận Khay →' : 'Take Tray →'}</button>
      </div>
    `
  }).join('')
  ordersEl.querySelectorAll('[data-order-bed]').forEach((btn) => {
    btn.onclick = () => {
      const bed = Number(btn.dataset.orderBed), xpReward = Number(btn.dataset.orderXp || 35), txt = btn.dataset.orderTxt || (uiLang === 'vi' ? 'Món ăn' : 'Meal')
      setCarryingTask({ type: 'food', bed, xpReward, label: uiLang === 'vi' ? `🍽️ Giao [${txt.slice(0, 28)}...] → Giường #${bed} (+${xpReward} XP)` : `🍽️ Deliver [${txt.slice(0, 28)}...] → Bed #${bed} (+${xpReward} XP)` })
      document.getElementById('modal-canteen').classList.add('hidden')
      showToast(uiLang === 'vi' ? `🍽️ Bếp Trưởng đã soạn khay! Chạy lên Giường #${bed} giao ngay (+${xpReward} XP)!` : `🍽️ Chef packed your tray! Deliver to Bed #${bed} now (+${xpReward} XP)!`, 4000)
    }
  })
  document.getElementById('modal-canteen').classList.remove('hidden')
}
document.getElementById('btn-close-canteen').onclick = () => document.getElementById('modal-canteen').classList.add('hidden')

// --- MED SNACK EVIDENCE-BASED MEDICINE (EBM · PubMedQA) WITH CLINICAL ILLUSTRATION ---
function buildEbmIllustrationSvg(ebmCase, isVi) {
  const txt = `${ebmCase?.titleEn || ''} ${ebmCase?.titleVi || ''} ${ebmCase?.bodyEn || ''} ${ebmCase?.meta || ''}`.toLowerCase()
  let title = isVi ? 'Minh Họa Lâm Sàng · Y Học Chứng Cứ' : 'Clinical Evidence Diagram · Med Snack'
  let sub = isVi ? 'Phân tích bằng chứng thử nghiệm lâm sàng' : 'Evidence-based clinical trial schematic'
  let drawing = ''

  if (/(?:\bear\b|ear\s*pain|stapes|stapedect|facial palsy|otolog|cochlea|hearing|đau tai|viêm tai|ù tai|thần kinh mặt)/.test(txt)) {
    title = isVi ? 'Giải Phẫu Tai Giữa & Thần Kinh Mặt (CN VII)' : 'Middle Ear (Stapes) & Facial Nerve (CN VII)'
    sub = isVi ? 'Ống tai → Xương bàn đạp → Dây thần kinh VII' : 'Ear Canal → Stapes Ossicle → Facial Nerve'
    drawing = `
      <ellipse cx="78" cy="84" rx="48" ry="56" fill="#fde2cc" stroke="#d97706" stroke-width="2.5"/>
      <path d="M58 64 C72 52, 92 60, 88 84 C85 102, 70 108, 64 98" fill="none" stroke="#b45309" stroke-width="3"/>
      <path d="M98 82 L152 82" stroke="#f59e0b" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="160" cy="82" rx="10" ry="18" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>
      <path d="M170 76 L192 66 L192 98 L170 88 Z" fill="#ffffff" stroke="#0369a1" stroke-width="2.5"/>
      <circle cx="212" cy="82" r="20" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
      <path d="M204 82 C204 74, 218 74, 218 82 C218 88, 209 88, 212 82" fill="none" stroke="#0369a1" stroke-width="2.5"/>
      <path d="M188 30 C192 54, 184 74, 188 134" fill="none" stroke="#e11d48" stroke-width="3.5" stroke-dasharray="5,3"/>
      <text x="196" y="42" font-size="10.5" font-weight="800" fill="#be123c">CN VII (Facial Nerve)</text>
      <text x="150" y="128" font-size="10" font-weight="700" fill="#0369a1">Stapes / Cochlea</text>
    `
  } else if (/(?:lung|airway|bvm|ventilat|respirat|breath|asthma|ems|oxygen|phổi|hô hấp|bóng bóp)/.test(txt)) {
    title = isVi ? 'Minh Họa Hệ Hô Hấp & Thông Khí Phổi' : 'Airway & Pulmonary Ventilation Mechanics'
    sub = isVi ? 'Khí quản → Hai lá phổi → Thể tích khí lưu thông' : 'Trachea → Dual Lungs → Lung-Protective Volume'
    drawing = `
      <rect x="128" y="22" width="14" height="42" rx="5" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
      <path d="M135 60 L105 82 M135 60 L165 82" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>
      <path d="M122 52 C84 52, 68 92, 74 128 C78 144, 114 142, 122 126 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
      <path d="M148 52 C186 52, 202 92, 196 128 C192 144, 156 142, 148 126 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
      <path d="M220 112 Q238 56 256 112 T292 112" fill="none" stroke="#10b981" stroke-width="3"/>
      <text x="224" y="132" font-size="10" font-weight="800" fill="#047857">Vt · O₂ Flow</text>
    `
  } else if (/(?:heart|cardio|aspirin|blood pressure|myocardial|stroke|ecg|tim|mạch|huyết áp)/.test(txt)) {
    title = isVi ? 'Minh Họa Tim Mạch & Nguy Cơ Xuất Huyết' : 'Cardiovascular Protection vs Bleeding Risk'
    sub = isVi ? 'Sóng điện tâm đồ ECG & lợi ích – nguy cơ' : 'ECG Waveform & Prevention Risk-Benefit'
    drawing = `
      <path d="M115 128 C72 98, 62 66, 82 52 C96 42, 110 52, 115 64 C120 52, 134 42, 148 52 C168 66, 158 98, 115 128 Z" fill="#fecaca" stroke="#dc2626" stroke-width="2.8"/>
      <polyline points="172,94 198,94 208,68 218,120 228,46 238,108 248,94 282,94" fill="none" stroke="#dc2626" stroke-width="3" stroke-linejoin="round"/>
      <text x="182" y="132" font-size="10.5" font-weight="800" fill="#991b1b">ECG · Vascular Flow</text>
    `
  } else if (/(?:bone|fracture|vitamin d|joint|muscle|orthop|spine|xương|gãy xương)/.test(txt)) {
    title = isVi ? 'Minh Họa Cấu Trúc Xương & Vitamin D' : 'Bone Mineral Density & Fracture Prevention'
    sub = isVi ? 'Mật độ bè xương & bổ sung Vitamin D' : 'Trabecular Bone Matrix & Vitamin D'
    drawing = `
      <path d="M84 54 C74 44, 62 56, 72 68 L72 104 C62 116, 74 128, 84 118 C94 128, 106 116, 96 104 L96 68 C106 56, 94 44, 84 54 Z" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
      <circle cx="178" cy="78" r="24" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/>
      <text x="178" y="84" text-anchor="middle" font-size="14" font-weight="900" fill="#854d0e">Vit D</text>
      <text x="148" y="128" font-size="10.5" font-weight="800" fill="#92400e">BMD &amp; Fracture Trial</text>
    `
  } else if (/(?:sleep|insomnia|brain|neuro|cbt|anxiety|depress|não|giấc ngủ|mất ngủ)/.test(txt)) {
    title = isVi ? 'Minh Họa Não Bộ & Giấc Ngủ (CBT-I)' : 'Neurology & Sleep Architecture (CBT-I)'
    sub = isVi ? 'Vỏ não & sóng giấc ngủ sâu bền vững' : 'Cerebral Cortex & Deep Sleep Remission'
    drawing = `
      <ellipse cx="116" cy="84" rx="48" ry="38" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.5"/>
      <path d="M88 78 C96 64, 114 68, 118 82 C122 68, 140 66, 146 82" fill="none" stroke="#6d28d9" stroke-width="2.5"/>
      <path d="M180 94 Q198 62 216 94 T252 94 T288 94" fill="none" stroke="#7c3aed" stroke-width="3"/>
      <text x="192" y="128" font-size="10.5" font-weight="800" fill="#5b21b6">REM / Deep Sleep Waves</text>
    `
  } else {
    title = isVi ? 'Minh Họa Tiêu Hóa & So Sánh Điều Trị' : 'Internal Medicine & Surgical Comparison'
    sub = isVi ? 'Điều trị bảo tồn so với phẫu thuật (RCT)' : 'Conservative Therapy vs Surgery (RCT)'
    drawing = `
      <path d="M98 44 C78 58, 76 96, 102 114 C126 128, 152 110, 148 82 C145 64, 128 54, 114 58" fill="#dcfce7" stroke="#0d9488" stroke-width="2.8"/>
      <path d="M148 98 C162 104, 168 118, 162 128" fill="none" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/>
      <rect x="194" y="54" width="26" height="58" rx="6" fill="#2a9d8f"/>
      <rect x="234" y="76" width="26" height="36" rx="6" fill="#f4a261"/>
      <text x="194" y="130" font-size="10.5" font-weight="800" fill="#0f766e">RCT Outcome Rate</text>
    `
  }

  return `
    <svg viewBox="0 0 560 154" width="100%" height="148" xmlns="http://www.w3.org/2000/svg" style="display:block;background:#f4faf8;">
      <rect width="560" height="154" fill="#f4faf8"/>
      ${drawing}
      <text x="308" y="54" font-family="-apple-system,sans-serif" font-size="13.5" font-weight="800" fill="#1d4e4a">${escapeHtml(title.slice(0, 36))}</text>
      <text x="308" y="74" font-family="-apple-system,sans-serif" font-size="11.5" font-weight="600" fill="#475569">${escapeHtml(sub.slice(0, 44))}</text>
      <rect x="308" y="92" width="232" height="34" rx="10" fill="#ffffff" stroke="#bfe6df" stroke-width="1.5"/>
      <text x="320" y="113" font-family="-apple-system,sans-serif" font-size="11.5" font-weight="800" fill="#0f766e">${isVi ? '📊 Đọc bằng chứng → Chọn đáp án (+15 XP)' : '📊 Review evidence → Pick verdict (+15 XP)'}</text>
    </svg>
  `
}

function renderEbmCaseContent() {
  if (!currentEbmCase) return
  const allowVi = uiLang === 'vi'
  const useEn = !allowVi || ebmShowOrigEn
  const langBtn = document.getElementById('btn-ebm-lang')
  langBtn.classList.toggle('hidden', !allowVi)
  document.getElementById('ebm-pmid-badge').textContent = currentEbmCase.pmid ? `PubMedQA · PMID ${currentEbmCase.pmid}` : (currentEbmCase.meta || 'Med Snack EBM')
  document.getElementById('ebm-title').textContent = useEn ? (currentEbmCase.titleEn || currentEbmCase.title) : (currentEbmCase.titleVi || currentEbmCase.title)
  document.getElementById('ebm-body').textContent = useEn ? (currentEbmCase.bodyEn || currentEbmCase.body) : (currentEbmCase.bodyVi || currentEbmCase.body)

  const illusWrap = document.getElementById('ebm-illus')
  const svgFallback = buildEbmIllustrationSvg(currentEbmCase, !useEn)
  if (currentEbmCase.imageUrl) {
    illusWrap.innerHTML = `<img id="ebm-real-img" src="${escapeHtml(currentEbmCase.imageUrl)}" alt="Medical illustration" style="width:100%;max-height:190px;object-fit:contain;display:block;background:#f4faf8;" />`
    const imgEl = document.getElementById('ebm-real-img')
    if (imgEl) imgEl.onerror = () => { illusWrap.innerHTML = svgFallback }
  } else {
    illusWrap.innerHTML = svgFallback
  }
  langBtn.textContent = useEn ? t('ebmToggleVi') : t('ebmToggleOrig')
}

async function openEbmModal(bedNum = 1) {
  ebmShowOrigEn = false
  document.getElementById('ebm-result-box').classList.add('hidden')
  document.getElementById('btn-ebm-next').classList.add('hidden')
  document.querySelectorAll('#ebm-verdict-row .ebm-choice-btn').forEach((b) => {
    b.disabled = false; b.classList.remove('correct', 'wrong')
  })
  const ebmLang = uiLang === 'vi' ? 'vi' : 'en'
  const r = await fetch(`/api/ebm/case?playerId=${encodeURIComponent(session.playerId)}&bed=${bedNum}&lang=${ebmLang}`)
  const d = await r.json().catch(() => ({}))
  if (!r.ok) { showToast(d.error || (uiLang === 'vi' ? 'Chưa thể mở ca EBM' : 'Could not open EBM case')); return }
  currentEbmCase = d.ebmCase
  renderEbmCaseContent()
  document.getElementById('modal-ebm').classList.remove('hidden')
}

document.getElementById('btn-ebm-lang').onclick = () => { ebmShowOrigEn = !ebmShowOrigEn; renderEbmCaseContent() }
document.getElementById('btn-close-ebm').onclick = () => document.getElementById('modal-ebm').classList.add('hidden')
document.getElementById('btn-ebm-next').onclick = () => void openEbmModal(currentBedModalNum)

document.querySelectorAll('#ebm-verdict-row .ebm-choice-btn').forEach((btn) => {
  btn.onclick = async () => {
    if (!currentEbmCase) return
    const choice = btn.dataset.verdict
    document.querySelectorAll('#ebm-verdict-row .ebm-choice-btn').forEach((b) => { b.disabled = true })
    const r = await fetch('/api/ebm/answer', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, caseId: currentEbmCase.id, answer: choice }),
    })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) return
    const resBox = document.getElementById('ebm-result-box')
    resBox.classList.remove('hidden')
    if (d.correct) {
      btn.classList.add('correct')
      playDingDong([523, 659, 784])
      resBox.style.cssText = 'margin-top:12px;padding:11px 13px;border-radius:12px;font-size:13px;line-height:1.5;background:#eef9f7;border:1.5px solid #2a9d8f;color:#1d4e4a;'
      resBox.innerHTML = `<strong>${uiLang === 'vi' ? '✅ CHÍNH XÁC!' : '✅ CORRECT!'} ${d.xpAdded > 0 ? `+${d.xpAdded} XP!` : ''}</strong><div style="margin-top:4px;">${escapeHtml(uiLang === 'vi' ? d.explanationVi : d.explanationEn)}</div>`
    } else {
      btn.classList.add('wrong')
      const rightBtn = document.querySelector(`#ebm-verdict-row .ebm-choice-btn[data-verdict="${d.expectedVerdict}"]`)
      if (rightBtn) rightBtn.classList.add('correct')
      resBox.style.cssText = 'margin-top:12px;padding:11px 13px;border-radius:12px;font-size:13px;line-height:1.5;background:#fdecea;border:1.5px solid #e85d56;color:#78281f;'
      resBox.innerHTML = `<strong>${uiLang === 'vi' ? '❌ Chưa chính xác' : '❌ Not quite'} — ${escapeHtml(String(d.expectedVerdict || '').toUpperCase())}</strong><div style="margin-top:4px;">${escapeHtml(uiLang === 'vi' ? d.explanationVi : d.explanationEn)}</div>`
    }
    if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
    document.getElementById('btn-ebm-next').classList.remove('hidden')
  }
})

// Poll ER Ward 10-Bed state & Daily Canteen Menu every 5 seconds
void fetchWardState()
setInterval(fetchWardState, 5000)


// =========================================================================
// V11 MODULES: POV MODE + ROBLOX TOUCH-DRAG FRONT MENU + UNIFIED TASK GUIDANCE MANUAL + REAL-TIME SOCIAL NOTIFS
// =========================================================================

// --- 1. UNIFIED COLLAPSIBLE MANUAL DRAWER (TOGGLE ON/OFF) ---
const manualDrawerEl = document.getElementById('manual-drawer')
let activeManualTab = 'guide'

function openManualDrawer(tab = null) {
  if (tab) setManualTab(tab)
  manualDrawerEl.classList.remove('hidden')
  renderLiveTaskGuidance()
  renderManualFriendsTab()
}

function toggleManualDrawer(tab = null) {
  if (!manualDrawerEl.classList.contains('hidden') && (!tab || tab === activeManualTab)) {
    manualDrawerEl.classList.add('hidden')
  } else {
    openManualDrawer(tab || activeManualTab)
  }
}

function setManualTab(tab) {
  activeManualTab = tab
  document.querySelectorAll('.manual-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.mtab === tab))
  document.getElementById('mtab-guide').classList.toggle('hidden', tab !== 'guide')
  document.getElementById('mtab-map').classList.toggle('hidden', tab !== 'map')
  document.getElementById('mtab-friends').classList.toggle('hidden', tab !== 'friends')
}

document.querySelectorAll('.manual-tab-btn').forEach((b) => {
  b.onclick = () => setManualTab(b.dataset.mtab)
})
document.getElementById('btn-toggle-manual').onclick = () => toggleManualDrawer()
document.getElementById('btn-close-manual').onclick = (e) => { e.stopPropagation(); manualDrawerEl.classList.add('hidden') }
document.getElementById('hud-level').onclick = () => toggleManualDrawer('guide')
document.getElementById('btn-open-notifs').onclick = () => toggleManualDrawer('friends')

// Auto-close manual drawer after teleporting or opening a modal from Tab 2
;['warp-lobby', 'warp-ward', 'warp-canteen', 'warp-gym', 'btn-open-vending', 'btn-open-rules', 'mob-btn-edit-id'].forEach((id) => {
  const el = document.getElementById(id)
  if (el) el.addEventListener('click', () => manualDrawerEl.classList.add('hidden'))
})

// --- 2. CONTINUOUS LIVE TASK GUIDANCE (ALWAYS TELLS PLAYER HOW TO EARN XP & UNLOCK CANTEEN LV.3!) ---
function renderLiveTaskGuidance() {
  const isVi = uiLang === 'vi'
  const lvl = Number(playerProfile?.level || 1)
  const xp = Number(playerProfile?.xp || 0)
  // [V26_1C_GUIDE_SINGLE_THRESHOLDS] Single source of truth: 120 / 350 / 1200
  const next = Number(playerProfile?.nextXp || (lvl === 1 ? 120 : lvl === 2 ? 350 : lvl === 3 ? 1200 : 2500))
  const prevMilestone = lvl === 1 ? 0 : lvl === 2 ? 120 : lvl === 3 ? 350 : 1200
  const pct = Math.max(0, Math.min(100, Math.round(((xp - prevMilestone) / Math.max(1, next - prevMilestone)) * 100)))
  const gymDone = Number(playerProfile?.gymCountToday || 0)
  const hiDone = Number(playerProfile?.hiCountToday || 0)
  const needToLv2 = Math.max(0, 120 - xp)
  const needToLv3 = Math.max(0, 350 - xp)
  const needToLv4 = Math.max(0, 1200 - xp)

  const titleEl = document.getElementById('guide-lvl-title')
  const numsEl = document.getElementById('guide-xp-nums')
  const fillEl = document.getElementById('guide-xp-fill')
  const goalEl = document.getElementById('guide-next-goal')
  const listEl = document.getElementById('guide-steps-list')
  if (!titleEl || !listEl) return

  titleEl.textContent = `⭐ Lv.${lvl} · ${isVi ? (playerProfile.titleVi || 'Bệnh Nhân Mới') : (playerProfile.titleEn || 'New Patient')}`
  numsEl.textContent = `${xp} / ${next} XP`
  fillEl.style.width = `${pct}%`

  // [V26_1C_GUIDE_GOAL_NO_LOCKS]
  if (lvl === 1) {
    goalEl.textContent = isVi
      ? `Còn ${needToLv2} XP lên Lv.2 (120 XP) · Mọi khu vực SunnyCare đều mở tự do từ Lv.1!`
      : `${needToLv2} XP to Lv.2 (120 XP) · All SunnyCare areas are open from Lv.1!`
  } else if (lvl === 2) {
    goalEl.textContent = isVi
      ? `Còn ${needToLv3} XP lên Lv.3 (350 XP) · Nhận nuôi thú cưng 4F ngay!`
      : `${needToLv3} XP to Lv.3 (350 XP) · Adopt a 4F rescue pet anytime!`
  } else if (lvl === 3) {
    goalEl.textContent = isVi
      ? `Còn ${needToLv4} XP lên Lv.4 (1200 XP) · Thực Tập Sinh Xuất Sắc!`
      : `${needToLv4} XP to Lv.4 (1200 XP) · Senior Intern!`
  } else {
    goalEl.textContent = isVi
      ? `🏆 Bạn đã đạt cấp tối đa Lv.4 (1200+ XP)! Cảm ơn bạn đã đồng hành cùng SunnyCare.`
      : `🏆 Max Level Lv.4 (1200+ XP) reached! Thank you for being part of SunnyCare.`
  }

  const tasks = [
    {
      done: lvl >= 2,
      next: lvl === 1 && !session.ticketId,
      icon: '🩺',
      // [V26_1B3_GUIDE_CLEAN_VI]
      title: isVi ? '1. Đăng Ký Khám Bệnh Tại Lễ Tân (+30 XP)' : '1. Reception Check-In & Consult (+30 XP)',
      desc: isVi ? 'Khai báo triệu chứng → Lấy số → Khám cùng Bác sĩ tại SunnyCare!' : 'Pick your symptoms → Take a number → Consult with your doctor at SunnyCare!',
      btnLabel: isVi ? 'Lễ Tân →' : 'Reception →',
      onClick: () => { manualDrawerEl.classList.add('hidden'); guidePlayerWithNurse(1, 'checkin') },
    },
    {
      done: false,
      next: lvl <= 2,
      icon: '🧪',
      title: isVi ? '2. Xét Nghiệm Máu, Nước Tiểu & X-Quang (2F · +20~25 XP)' : '2. Blood Lab, Urine Test & X-Ray (2F · +20~25 XP)',
      desc: isVi ? 'Lấy ống nước tiểu ở 1F WC → Nộp 2F Blood Lab (+25 XP) hoặc chụp X-Quang (+25 XP) — làm lặp lại được!' : 'Grab a Urine Cup at 1F WC → 2F Blood Lab (+25 XP) or take an X-Ray (+25 XP) — repeatable!',
      btnLabel: isVi ? 'Lên 2F →' : 'Go to 2F →',
      onClick: () => { manualDrawerEl.classList.add('hidden'); guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'lab' }) },
    },
    {
      done: gymDone >= 10,
      next: false,
      icon: '🏋️',
      title: isVi ? `3. Tập 10 Máy Gym Viện Trưởng (+5 XP/máy · ${gymDone}/10)` : `3. Director Gym · 10 Machines (+5 XP each · ${gymDone}/10)`,
      desc: isVi ? 'Đi thẳng cuối Hành Lang Trung Tâm để tập Gym kiếm thêm tối đa +50 XP/ngày!' : 'Walk straight down the Central Hallway to train up to +50 XP/day!',
      btnLabel: isVi ? 'Tới Gym →' : 'Gym →',
      onClick: () => { manualDrawerEl.classList.add('hidden'); if (currentFloor !== 1) switchHospitalFloor(1); warpPlayerTo(0.0, -30.5, Math.PI) },
    },
    {
      done: false,
      next: false,
      icon: '👋',
      title: isVi ? `4. Vẫy Chào Người Chơi Thật (+5 XP · Hôm nay: ${hiDone})` : `4. Say Hi to Real Players (+5 XP · Today: ${hiDone})`,
      desc: isVi ? 'Chạm vào người chơi thật khác để vẫy tay chào & gửi lời mời kết bạn!' : 'Tap any real visitor to wave Say Hi & send a friend request!',
      btnLabel: isVi ? 'Ra Sảnh →' : 'Lobby →',
      onClick: () => { manualDrawerEl.classList.add('hidden'); if (currentFloor !== 1) switchHospitalFloor(1); warpPlayerTo(0.4, 5.5, Math.PI) },
    },
    {
      done: lvl >= 3,
      next: lvl === 2,
      icon: '🥤',
      // [V26_1B3_GUIDE_UNLOCK_56]
      title: isVi ? '5. Giao Nước Miễn Phí Cấp Cứu (+15 XP/lượt)' : '5. Deliver Free Drinks in ER Ward (+15 XP)',
      desc: isVi ? 'Tới Máy Nước Cam lấy nước miễn phí → Mang tới 10 giường Cấp Cứu nhận XP & Xu!' : 'Grab a Free Drink at the Orange Machine → Deliver to ER Ward beds for XP & Coins!',
      btnLabel: isVi ? 'Cấp Cứu →' : 'ER Ward →',
      onClick: () => { manualDrawerEl.classList.add('hidden'); guidePlayerWithNurse(1, 'ward_vending') },
    },
    {
      done: false,
      next: lvl === 3,
      icon: '🍽️',
      title: isVi ? '6. Căn Tin & Bệnh Án EBM (+25~60 XP)' : '6. Canteen Trays & EBM Charts (+25~60 XP)',
      desc: isVi ? 'Giao đồ ăn từ Căn Tin (+25~60 XP) & giải Bệnh Án EBM (+25 XP) — mở tự do từ Lv.1!' : 'Serve Canteen trays (+25~60 XP) & review EBM Charts (+25 XP) — open from Lv.1!',
      btnLabel: isVi ? 'Căn Tin →' : 'Canteen →',
      onClick: () => { manualDrawerEl.classList.add('hidden'); guidePlayerWithNurse(1, 'canteen') },
    },
  ]

  listEl.innerHTML = tasks.map((tk, i) => `
    <div class="guide-step-card ${tk.done ? 'is-done' : tk.next ? 'is-next' : ''}">
      <div style="flex:1;min-width:0;">
        <div style="font-size:12.5px;font-weight:800;color:#1f1a17;">${tk.done ? '✅ ' : ''}${tk.icon} ${escapeHtml(tk.title)}</div>
        <div style="font-size:11.5px;color:var(--muted);line-height:1.38;margin-top:2px;">${escapeHtml(tk.desc)}</div>
      </div>
      <button type="button" class="btn ${tk.next ? 'btn-teal' : ''}" data-gstep="${i}" style="padding:6px 10px;font-size:11.5px;white-space:nowrap;">${escapeHtml(tk.btnLabel)}</button>
    </div>
  `).join('')

  listEl.querySelectorAll('[data-gstep]').forEach((b) => {
    b.onclick = () => tasks[Number(b.dataset.gstep)]?.onClick()
  })
}

// --- 3. REAL-TIME SOCIAL NOTIFICATIONS (SAY HI & MUTUAL FRIEND REQUESTS) ---
const announcedNotifIds = new Set()
const dismissedNotifIds = new Set()

let lastSocialNotifsKeyV19 = ''
function renderSocialNotifications() {
  const notifs = (playerProfile.socialNotifs || []).filter((n) => !dismissedNotifIds.has(n.id))
  const curKey = notifs.map((n) => `${n.id}:${n.type}`).join('|') + '|' + uiLang + '|' + Math.floor(Number(playerProfile?.coins || 0) / 10)
  if (curKey === lastSocialNotifsKeyV19) return
  lastSocialNotifsKeyV19 = curKey
  const reqIn = playerProfile.friendRequestsIn || []
  const totalCount = notifs.length

  ;[document.getElementById('notif-badge-dot'), document.getElementById('manual-badge-dot')].forEach((dot) => {
    if (!dot) return
    dot.textContent = String(totalCount)
    dot.classList.toggle('hidden', totalCount === 0)
  })
  const tfb = document.getElementById('tab-friend-badge')
  if (tfb) {
    tfb.textContent = String(reqIn.length)
    tfb.classList.toggle('hidden', reqIn.length === 0)
  }

  let hasBrandNew = false
  notifs.forEach((n) => {
    if (!announcedNotifIds.has(n.id)) {
      announcedNotifIds.add(n.id)
      hasBrandNew = true
    }
  })
  if (hasBrandNew) playDingDong([659, 880])

  const stack = document.getElementById('social-notif-stack')
  if (!stack) return
  const visible = notifs.slice(0, 3)
  stack.innerHTML = visible.map((n) => {
    if (n.type === 'friend_request') {
      return `
        <div class="social-notif-card">
          <div style="font-size:13px;font-weight:800;color:var(--ink);">${escapeHtml(n.text)}</div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-teal" data-sn-accept="${escapeHtml(n.fromId)}" data-sn-nick="${escapeHtml(n.fromNickname)}" style="flex:1;padding:6px 8px;font-size:12px;">${uiLang === 'vi' ? '✅ Đồng ý' : '✅ Accept'}</button>
            <button type="button" class="btn btn-danger" data-sn-decline="${escapeHtml(n.fromId)}" data-sn-nick="${escapeHtml(n.fromNickname)}" style="flex:1;padding:6px 8px;font-size:12px;">${uiLang === 'vi' ? '❌ Từ chối' : '❌ Decline'}</button>
          </div>
        </div>
      `
    }
    if (n.type === 'say_hi') {
      return `
        <div class="social-notif-card is-hi">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span style="font-size:13px;font-weight:800;color:var(--ink);">${escapeHtml(n.text)}</span>
            <button type="button" class="btn" data-sn-ack="${escapeHtml(n.id)}" style="padding:2px 7px;font-size:11px;">✕</button>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-amber" data-sn-hiback="${escapeHtml(n.fromId)}" data-sn-nick="${escapeHtml(n.fromNickname)}" data-sn-ack-id="${escapeHtml(n.id)}" style="flex:1;padding:6px 8px;font-size:12px;">${uiLang === 'vi' ? '👋 Chào lại (+5 XP)' : '👋 Say Hi Back (+5 XP)'}</button>
          </div>
        </div>
      `
    }
    return `
      <div class="social-notif-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span style="font-size:12.5px;font-weight:700;color:var(--teal-dark);">${escapeHtml(n.text)}</span>
          <button type="button" class="btn" data-sn-ack="${escapeHtml(n.id)}" style="padding:2px 7px;font-size:11px;">✕</button>
        </div>
      </div>
    `
  }).join('')

  stack.querySelectorAll('[data-sn-accept]').forEach((b) => {
    b.onclick = () => void respondToFriendRequest(b.dataset.snAccept, b.dataset.snNick, 'accept')
  })
  stack.querySelectorAll('[data-sn-decline]').forEach((b) => {
    b.onclick = () => void respondToFriendRequest(b.dataset.snDecline, b.dataset.snNick, 'decline')
  })
  stack.querySelectorAll('[data-sn-hiback]').forEach((b) => {
    b.onclick = async () => {
      await ackSocialNotif(b.dataset.snAckId)
      await doSayHiToPlayer(b.dataset.snHiback, b.dataset.snNick)
    }
  })
  stack.querySelectorAll('[data-sn-ack]').forEach((b) => {
    b.onclick = () => void ackSocialNotif(b.dataset.snAck)
  })
}

async function ackSocialNotif(notifId) {
  if (notifId) dismissedNotifIds.add(notifId)
  renderSocialNotifications()
  await fetch('/api/player/notifs/ack', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, notifId }),
  }).catch(() => {})
}

function renderManualFriendsTab() {
  const isVi = uiLang === 'vi'
  const inEl = document.getElementById('manual-req-in-list')
  const outEl = document.getElementById('manual-req-out-list')
  const frEl = document.getElementById('manual-friends-list')
  if (!inEl || !outEl || !frEl) return

  const reqIn = Array.isArray(playerProfile?.friendRequestsIn) ? playerProfile.friendRequestsIn : []
  const reqOut = Array.isArray(playerProfile?.friendRequestsOut) ? playerProfile.friendRequestsOut : []
  const friends = Array.isArray(playerProfile?.friends) ? playerProfile.friends : []

  inEl.innerHTML = reqIn.length
    ? reqIn.map((r) => `
      <div class="ward-order-row" style="border-color:#2a9d8f;background:#eef9f7;padding:8px 10px;">
        <div style="font-size:12.5px;font-weight:800;">👤 ${escapeHtml(r.fromNickname)}</div>
        <div style="display:flex;gap:5px;">
          <button type="button" class="btn btn-teal" data-mf-acc="${escapeHtml(r.fromId)}" data-mf-nick="${escapeHtml(r.fromNickname)}" style="padding:4px 9px;font-size:11px;">${isVi ? '✅ Đồng Ý' : '✅ Accept'}</button>
          <button type="button" class="btn btn-danger" data-mf-dec="${escapeHtml(r.fromId)}" data-mf-nick="${escapeHtml(r.fromNickname)}" style="padding:4px 9px;font-size:11px;">✕</button>
        </div>
      </div>`).join('')
    : `<div style="font-size:12px;color:var(--muted);">${isVi ? 'Chưa có lời mời kết bạn nào.' : 'No incoming friend requests yet.'}</div>`

  inEl.querySelectorAll('[data-mf-acc]').forEach((b) => { b.onclick = () => void respondToFriendRequest(b.dataset.mfAcc, b.dataset.mfNick, 'accept') })
  inEl.querySelectorAll('[data-mf-dec]').forEach((b) => { b.onclick = () => void respondToFriendRequest(b.dataset.mfDec, b.dataset.mfNick, 'decline') })

  outEl.innerHTML = reqOut.length
    ? reqOut.map((r) => `<div class="ward-order-row" style="padding:7px 10px;"><span style="font-size:12px;">👤 ${escapeHtml(r.toNickname)}</span><span style="font-size:11px;color:var(--muted);">${isVi ? '⏳ Chờ phản hồi' : '⏳ Pending'}</span></div>`).join('')
    : `<div style="font-size:12px;color:var(--muted);">${isVi ? 'Không có lời mời đang chờ.' : 'No pending sent requests.'}</div>`

  frEl.innerHTML = friends.length
    ? friends.map((f) => {
        const av = remotePlayers.get(f.id)
        let loc = '⚪ Offline'
        if (av) {
          const z = av.group.position.z
          loc = z < -28 ? (isVi ? '🟢 Gym Viện Trưởng' : '🟢 Director Gym')
            : z < -7 ? (isVi ? '🟢 Hành Lang Khám' : '🟢 Clinic Hallway')
            : z < 10 ? (isVi ? '🟢 Sảnh Chính' : '🟢 Main Lobby')
            : z < 27 ? (isVi ? '🟢 Phòng Cấp Cứu' : '🟢 ER Ward')
            : (isVi ? '🟢 Căn Tin' : '🟢 Canteen')
        }
        return `<div class="ward-order-row" style="padding:8px 10px;"><div><strong style="font-size:12.5px;">💚 ${escapeHtml(f.nickname)}</strong><div style="font-size:11px;color:var(--muted);">${loc}</div></div></div>`
      }).join('')
    : `<div style="font-size:12px;color:var(--muted);">${isVi ? 'Chưa kết bạn với ai — chạm vào người chơi thật khác để gửi lời mời nhé!' : 'No friends yet — tap any real visitor in the hospital to say Hi & add them!'}</div>`
}

// --- 4. FIRST-PERSON POV SWITCH + ROBLOX-STYLE IN-FRONT-OF-EYES ACTION MENU (WITH MOBILE TOUCH-DRAG!) ---
function togglePovMode(forceState = null) {
  const next = forceState === null ? !camCtrl.state.povMode : Boolean(forceState)
  camCtrl.setPovMode(next, me.group.rotation.y)
  const btn = document.getElementById('btn-toggle-pov')
  btn.classList.toggle('btn-pov-on', next)
  btn.textContent = next ? t('povOn') : t('povOff')
  document.getElementById('pov-reticle').classList.toggle('hidden', !next)
  if (!next) {
    me.rig.visible = true
    document.getElementById('pov-action-hud').classList.add('hidden')
    lastPovTargetKey = ''
  } else {
    document.getElementById('player-pop-card').classList.add('hidden')
    showToast(uiLang === 'vi' ? '👁️ Đã bật góc nhìn POV! Xoay màn hình để nhìn quanh — tiến gần ai/vật gì các nút sẽ hiện ngay trước mắt.' : '👁️ First-person POV ON! Look around — nearby actions appear right in front of you.', 3800)
  }
}
document.getElementById('btn-toggle-pov').onclick = () => togglePovMode()

let lastPovTargetKey = ''
let currentPovActions = []

function findPovFrontTarget() {
  const px = me.group.position.x, pz = me.group.position.z
  const fwdX = -Math.sin(camCtrl.state.yaw), fwdZ = -Math.cos(camCtrl.state.yaw)
  let best = null
  let bestScore = 999

  function consider(x, z, maxDist, buildFn) {
    const dx = x - px, dz = z - pz
    const dist = Math.hypot(dx, dz)
    if (dist > maxDist || dist < 0.05) return
    const dot = (dx * fwdX + dz * fwdZ) / dist
    if (dot < 0.35 && dist > 2.2) return
    const score = dist - dot * 1.8
    if (score < bestScore) { bestScore = score; best = buildFn(dist) }
  }

  for (const [pid, av] of remotePlayers.entries()) {
    if (av.isDirector || av.isStaffDoc) continue
    consider(av.group.position.x, av.group.position.z, 5.2, () => {
      const nick = av.playerNick || 'Visitor'
      const rel = getFriendRelation(pid)
      return {
        key: `plr:${pid}:${rel}`,
        head: `👤 ${nick}`,
        // [V26_1B_POV_PLAYER]
        sub: `${uiLang === 'vi' ? 'Người chơi thật' : 'Real Player'} · ⭐ Lv.${av.playerLevel || 1}`,
        actions: [
          { label: uiLang === 'vi' ? '👋 Vẫy Chào (+5 XP)' : '👋 Say Hi (+5 XP)', run: () => void doSayHiToPlayer(pid, nick) },
          {
            label: getFriendBtnLabel(rel),
            run: () => rel === 'incoming' ? void respondToFriendRequest(pid, nick, 'accept') : void sendOrAcceptFriendRequest(pid, nick),
          },
        ],
      }
    })
  }

  consider(-10.5, -3.3, 4.8, () => ({
    key: 'obj:checkin',
    head: uiLang === 'vi' ? '💁‍♀️ Bàn Lễ Tân SunnyCare' : '💁‍♀️ SunnyCare Reception',
    sub: uiLang === 'vi' ? 'Đăng ký khám bệnh & lấy số thứ tự' : 'Check in & take a queue number',
    actions: [{ label: uiLang === 'vi' ? '📋 Mở Quầy Lễ Tân' : '📋 Open Check-In', run: () => handleInteract('checkin') }],
  }))

  DEPT_LIST.forEach((d) => {
    consider(d.doorX, -7.0, 4.2, () => ({
      key: `door:${d.id}`,
      head: `${d.icon} ${uiLang === 'vi' ? d.vi : d.en}`,
      // [V26_1B_POV_ROOMS]
      sub: uiLang === 'vi' ? 'Phòng chẩn đoán chuyên khoa' : 'Specialty Consultation Room',
      actions: [{ label: uiLang === 'vi' ? '🚪 Mở Cửa Phòng Khám' : '🚪 Enter Clinic Room', run: () => handleInteract('door', d.id) }],
    }))
  })

  WARD_BED_POSITIONS.forEach((bp) => {
    consider(bp.x, bp.z, 3.6, () => {
      const b = wardBeds.find((x) => x.bed === bp.bed)
      const acts = [{ label: uiLang === 'vi' ? `🛏️ Thăm Giường #${bp.bed}` : `🛏️ Visit Bed #${bp.bed}`, run: () => openWardBedModal(bp.bed) }]
      if ((playerProfile?.level || 1) >= 3) acts.push({ label: uiLang === 'vi' ? '📚 Đọc EBM (+25 XP)' : '📚 Review EBM (+25 XP)', run: () => void openEbmModal(bp.bed) })
      return {
        key: `bed:${bp.bed}:${playerProfile?.level || 1}:${carryingTask?.type || ''}`,
        head: `🛏️ ${uiLang === 'vi' ? 'Giường' : 'Bed'} #${bp.bed} · ${b?.nickname || (uiLang === 'vi' ? 'Bệnh nhân' : 'Patient')}`,
        sub: uiLang === 'vi' ? (b?.condVi || 'Theo dõi nội trú') : (b?.condEn || 'Inpatient'),
        actions: acts,
      }
    })
  })

  consider(WARD_VENDING_POS.x, WARD_VENDING_POS.z, 4.2, () => ({
    key: 'obj:ward_vending',
    head: uiLang === 'vi' ? '🥤 Máy Nước Miễn Phí' : '🥤 Free Drink Machine',
    sub: uiLang === 'vi' ? 'Lấy nước miễn phí giao cho Phòng Cấp Cứu (+15 XP)' : 'Grab free drinks to deliver in ER Ward (+15 XP)',
    actions: [{ label: uiLang === 'vi' ? '🥤 Lấy Đồ Uống Free' : '🥤 Grab Free Drink', run: () => openWardDrinkModal() }],
  }))
  consider(CANTEEN_COUNTER_POS.x, CANTEEN_COUNTER_POS.z, 4.8, () => ({
    key: 'obj:canteen',
    head: uiLang === 'vi' ? '🍽️ Quầy Căn Tin SunnyCare' : '🍽️ SunnyCare Canteen',
    sub: uiLang === 'vi' ? 'Thực đơn đổi mỗi ngày · Giao món tới giường' : 'Daily rotating menu · Deliver trays to ER beds',
    actions: [{ label: uiLang === 'vi' ? '🍽️ Xem Thực Đơn & Nhận Đơn' : '🍽️ View Menu & Orders', run: () => openCanteenModal() }],
  }))
  consider(13.0, -1.2, 4.2, () => ({
    key: 'obj:vending',
    // [V26_1B3_POV_SNACKBAR_EXPLICIT]
    head: uiLang === 'vi' ? '🧃 Quầy Nước · Ủng Hộ SunnyCare' : '🧃 Snack Bar · Support SunnyCare',
    sub: uiLang === 'vi' ? 'Ủng Hộ SunnyCare (+5 XP)' : 'Support SunnyCare (+5 XP)',
    actions: [{ label: uiLang === 'vi' ? '🧃 Quầy Nước · Ủng Hộ SunnyCare' : '🧃 Snack Bar · Support SunnyCare', run: () => handleInteract('vending') }],
  }))
  consider(14.5, 3.6, 4.2, () => ({
    key: 'obj:rules',
    head: uiLang === 'vi' ? '🖼️ Bảng Nội Quy Bệnh Viện' : '🖼️ Hospital Rules & Info',
    sub: uiLang === 'vi' ? 'Hướng dẫn & quy tắc cộng đồng' : 'Guide & community guidelines',
    actions: [{ label: uiLang === 'vi' ? '📖 Đọc Nội Quy' : '📖 Read Rules', run: () => handleInteract('rules') }],
  }))

  GYM_MACHINES_10.forEach((gm) => {
    consider(gm.x, gm.z, 3.2, () => ({
      key: `gym:${gm.id}`,
      head: `${gm.icon} ${uiLang === 'vi' ? gm.vi : gm.en}`,
      // [V26_1B2_POV_GYM_I18N]
      sub: uiLang === 'vi' ? 'Tập thể dục trong Phòng Gym (+5 XP/máy/ngày)' : 'Train in the Gym (+5 XP/machine/day)',
      actions: [{ label: uiLang === 'vi' ? `💪 Tập ${gm.vi} (+5 XP)` : `💪 Train ${gm.en} (+5 XP)`, run: () => void startGymWorkout(gm.id) }],
    }))
  })

  return best
}

function updatePovFrontActions() {
  const hud = document.getElementById('pov-action-hud')
  if (!hud) return
  if (!camCtrl.state.povMode || inExamRoom) {
    if (!hud.classList.contains('hidden')) hud.classList.add('hidden')
    return
  }
  const target = findPovFrontTarget()
  if (!target) {
    if (!hud.classList.contains('hidden')) hud.classList.add('hidden')
    lastPovTargetKey = ''
    return
  }
  hud.classList.remove('hidden')
  if (target.key === lastPovTargetKey) return
  lastPovTargetKey = target.key
  currentPovActions = target.actions
  document.getElementById('pov-act-head').textContent = target.head
  document.getElementById('pov-act-sub').textContent = target.sub
  const grid = document.getElementById('pov-act-grid')
  grid.innerHTML = target.actions.map((a, idx) => `<button type="button" class="pov-act-pill" data-pov-idx="${idx}">${escapeHtml(a.label)}</button>`).join('')
  grid.querySelectorAll('.pov-act-pill').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation()
      const idx = Number(btn.dataset.povIdx)
      currentPovActions[idx]?.run()
    }
  })
}

(() => {
  const hud = document.getElementById('pov-action-hud')
  if (!hud) return
  let draggedBtn = null
  function clearHover() {
    hud.querySelectorAll('.pov-act-pill.drag-hover').forEach((el) => el.classList.remove('drag-hover'))
  }
  function highlightUnderPoint(cx, cy) {
    clearHover()
    const el = document.elementFromPoint(cx, cy)
    const pill = el?.closest?.('.pov-act-pill')
    if (pill && hud.contains(pill)) {
      pill.classList.add('drag-hover')
      draggedBtn = pill
    } else {
      draggedBtn = null
    }
  }
  hud.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return
    e.stopPropagation()
    highlightUnderPoint(e.touches[0].clientX, e.touches[0].clientY)
  }, { passive: true })
  hud.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 1) return
    e.preventDefault()
    e.stopPropagation()
    highlightUnderPoint(e.touches[0].clientX, e.touches[0].clientY)
  }, { passive: false })
  hud.addEventListener('touchend', (e) => {
    e.stopPropagation()
    if (draggedBtn) {
      const idx = Number(draggedBtn.dataset.povIdx)
      clearHover()
      draggedBtn = null
      currentPovActions[idx]?.run()
    }
  }, { passive: true })
})()

renderLiveTaskGuidance()


// =========================================================================
// V12 MODULES: WALK-TO-INTERACT, ROOFTOP PETS & LV.4 ADOPTION, 4-FLOOR ELEVATOR, FLOOR 2 TASKS, FLOOR 3 CHAPEL, URINE 30S, 12H END-SESSION, BREAK-TIME, COMPACT CHAT & EXIT GAME
// =========================================================================

function getInteractCoords(kind, deptId, extra, hitPoint = null) {
  const isVi = uiLang === 'vi'
  const _hk = new Set(['market_shop','checkin','vending','ward_vending','canteen','canteen_table','canteen_preview','restroom','wc_toilet','wc_sink','cinema_seat','cinema_popcorn','karaoke_stage','spa_shower','spa_tub','spa_locker','spa_massage_bed','maternity_room','ward_bed'])
  if (hitPoint && _hk.has(kind)) {
    const _dx = me.group.position.x - hitPoint.x, _dz = me.group.position.z - hitPoint.z, _d = Math.hypot(_dx, _dz)
    const _pad = ['spa_shower','spa_tub','spa_massage_bed','cinema_seat','canteen_table'].includes(kind) ? 0.15 : 1.05
    return { x: _d > 0.2 ? hitPoint.x + (_dx / _d) * _pad : hitPoint.x, z: _d > 0.2 ? hitPoint.z + (_dz / _d) * _pad : hitPoint.z, name: isVi ? 'vị trí tương tác' : 'target spot' }
  }
  if (kind === 'ward_vending') return { x: WARD_VENDING_POS.x - 1.1, z: WARD_VENDING_POS.z, name: isVi ? '🥤 Máy Nước Miễn Phí' : '🥤 Free Drink Machine' }
  if (kind === 'ward_bed') {
    const bp = WARD_BED_POSITIONS.find((b) => b.bed === Number(extra?.bed || 1))
    return bp ? { x: bp.x, z: bp.z + (bp.z < 18 ? 1.5 : -1.5), name: isVi ? `🛏️ Giường #${bp.bed}` : `🛏️ ER Bed #${bp.bed}` } : null
  }
  if (kind === 'canteen') return { x: CANTEEN_COUNTER_POS.x, z: CANTEEN_COUNTER_POS.z - 1.5, name: isVi ? '🍽️ Quầy Bếp Căn Tin' : '🍽️ Canteen Counter' }
  if (kind === 'canteen_table') {
    const sx = Number(extra?.seatX ?? (Number(extra?.tableX || 0) - 1.4))
    const sz = Number(extra?.seatZ ?? Number(extra?.tableZ || 31.2))
    return { x: sx, z: sz, name: isVi ? '🍽️ Bàn Căn Tin' : '🍽️ Canteen Table' }
  }
  if (kind === 'canteen_preview') return { x: 4.5, z: 24.4, name: isVi ? '📋 Bảng Thực Đơn Căn Tin' : '📋 Canteen Menu Board' }
  if (kind === 'gym') {
    const gm = GYM_MACHINES_10.find((g) => g.id === extra?.gymId)
    return gm ? { x: gm.x, z: gm.z + 1.2, name: `${gm.icon} ${isVi ? gm.vi : gm.en}` } : null
  }
  if (kind === 'checkin') return { x: RECEPTION_FRONT_POS.x, z: RECEPTION_FRONT_POS.z, name: isVi ? '💁‍♀️ Bàn Lễ Tân' : '💁‍♀️ Reception Desk' }
  if (kind === 'vending') return { x: 11.4, z: -1.2, name: isVi ? '🧃 Quầy Nước · Ủng Hộ SunnyCare' : '🧃 Snack Bar · Support SunnyCare' }
  if (kind === 'rules') return { x: 13.0, z: 7.6, name: isVi ? '🖼️ Bảng Nội Quy' : '🖼️ Hospital Rules' }
  if (kind === 'restroom') return { x: RESTROOM_POS.x, z: RESTROOM_POS.z, name: isVi ? '🚻 Phòng Vệ Sinh' : '🚻 Restroom' }
  if (kind === 'wc_toilet') {
    const tx = Number(extra?.stall) === 2 ? -17.7 : -22.5
    return { x: tx, z: 19.6, name: isVi ? `🚽 Bồn Cầu #${extra?.stall || 1}` : `🚽 Toilet Stall #${extra?.stall || 1}` }
  }
  if (kind === 'wc_sink') return { x: -23.3, z: 17.1, name: isVi ? '🧼 Bồn Rửa Tay' : '🧼 Restroom Sink' }
  if (kind === 'cinema_seat') return { x: Number(extra?.seatX || -39.6), z: Number(extra?.seatZ || 1.0), name: isVi ? '🎬 Ghế Rạp Phim' : '🎬 Cinema Seat' }
  if (kind === 'cinema_popcorn') return { x: CINEMA_POPCORN_POS.x, z: CINEMA_POPCORN_POS.z - 1.4, name: isVi ? '🍿 Quầy Bắp Rang VIP' : '🍿 Free Popcorn Bar' }
  if (kind === 'medsnack_tv') return hitPoint ? { x: hitPoint.x, z: hitPoint.z, name: '📺 Med Snack TV' } : { x: 8.5, z: -4.2, name: '📺 Med Snack TV' }
  if (kind === 'kids_zone') return { x: KIDS_ZONE_POS.x, z: KIDS_ZONE_POS.z, name: isVi ? '🎡 Khu Vui Chơi Trẻ Em' : '🎡 Kids Wonderland' }
  if (kind === 'market_shop') return { x: MARKET_POS.x, z: MARKET_POS.z, name: isVi ? '🏪 Chợ Nâng Cấp SunnyCare' : '🏪 SunnyCare Market' }
  if (kind === 'karaoke_stage') return { x: KARAOKE_POS.x - 3.0, z: KARAOKE_POS.z, name: isVi ? '🎤 Sân Khấu Karaoke' : '🎤 Karaoke Stage' }
  if (kind === 'spa_shower') return { x: Number(extra?.stallX ?? hitPoint?.x ?? -38.2), z: Number(extra?.stallZ ?? 42.3) - 1.3, name: isVi ? '🚿 Phòng Tắm Vòi Sen' : '🚿 Shower Stall' }
  if (kind === 'spa_tub') return { x: Number(extra?.tubX ?? -46.2) + 2.2, z: Number(extra?.tubZ ?? hitPoint?.z ?? 24.0), name: isVi ? '🛁 Thùng Gỗ Tắm Nước Ấm' : '🛁 Cedar Soaking Tub' }
  if (kind === 'bathhouse') return { x: hitPoint ? hitPoint.x : BATHHOUSE_POS.x, z: hitPoint ? hitPoint.z : BATHHOUSE_POS.z, name: isVi ? '🛁 Phòng Tắm Spa' : '🛁 Spa' }
  if (kind === 'spa_locker') return { x: -27.6, z: Number(extra?.lockerZ ?? hitPoint?.z ?? 31.0), name: isVi ? '👕 Tủ Quần Áo & Khăn Spa' : '👕 Spa Lockers & Uniform' }
  if (kind === 'spa_massage_bed') return { x: Number(extra?.bedX ?? -36.5), z: Number(extra?.bedZ ?? 29.4), name: isVi ? '💆 Giường Massage Spa' : '💆 Massage Bed' }
  if (kind === 'maternity_room') return { x: MATERNITY_POS.x, z: MATERNITY_POS.z, name: isVi ? '👶 Phòng Hộ Sinh' : '👶 Maternity Suite' }
  if (kind === 'house_lot') return hitPoint ? { x: hitPoint.x, z: hitPoint.z, name: extra?.addr || '🏡 House' } : null
  if (kind === 'kid_npc') return hitPoint ? { x: hitPoint.x, z: hitPoint.z, name: extra?.kidName || '🧒 Kid' } : { x: KIDS_ZONE_POS.x, z: KIDS_ZONE_POS.z, name: '🧒 Kid' }
  if (kind === 'elevator') return { x: ELEVATOR_POS.x + 1.4, z: ELEVATOR_POS.z, name: isVi ? '🛗 Thang Máy' : '🛗 Elevator' }
  if (kind === 'floor2_task') {
    const tk = FLOOR2_TASKS_6.find((x) => x.id === extra?.taskId)
    if (!tk) return null
    const sx = tk.side === 'left' ? tk.x + 1.8 : tk.side === 'right' ? tk.x - 1.8 : tk.x
    const sz = tk.side === 'north' ? tk.z + 2.2 : tk.z
    return { x: sx, z: sz, name: `${tk.icon} ${isVi ? tk.vi : tk.en}` }
  }
  if (kind === 'chapel') return { x: CHAPEL_ALTAR_POS.x, z: CHAPEL_ALTAR_POS.z + 0.8, name: isVi ? '🙏 Bàn Thờ Nhà Nguyện' : '🙏 Prayer Altar' }
  if (kind === 'chapel_pew') return { x: Number(extra?.seatX || 0), z: Number(extra?.seatZ || 0), name: isVi ? '🪑 Ghế Nhà Nguyện' : '🪑 Chapel Pew' }
  if (kind === 'nurse_help') return null
  if (kind === 'rooftop_pet') {
    const pos = world.getRooftopPetPosition ? world.getRooftopPetPosition(extra?.petId) : { x: 0, z: 0 }
    const spec = ROOFTOP_PETS_8.find((p) => p.id === extra?.petId)
    return { x: pos.x, z: pos.z, name: `🐾 ${spec?.name || (isVi ? 'Thú Cưng' : 'Rescue Pet')}` }
  }
  if (kind === 'door') {
    const rPos = getDeptRoomPositions(deptId)
    return rPos ? { x: rPos.hallwaySpot.x, z: rPos.hallwaySpot.z, name: isVi ? '🚪 Cửa Phòng Khám' : '🚪 Clinic Door' } : null
  }
  if (hitPoint) return { x: hitPoint.x, z: hitPoint.z, name: isVi ? 'điểm tương tác' : 'target spot' }
  return null
}

function walkToAndInteract(kind, deptId = null, extra = {}, hitPoint = null) {
  if (!kind || isBannedFlag) return
  const target = getInteractCoords(kind, deptId, extra, hitPoint)
  if (!target) { handleInteract(kind, deptId, extra); return }
  const dist = Math.hypot(me.group.position.x - target.x, me.group.position.z - target.z)
  const reachRadius = kind === 'canteen' ? 3.8 : 3.15
  if (dist <= reachRadius) {
    pendingInteract = null
    handleInteract(kind, deptId, extra)
    return
  }
  isSeated = false
  chapelSeatPos = null
  activeGymMachine = null
  const _pts = typeof computeHospitalPath === 'function' ? computeHospitalPath(me.group.position.x, me.group.position.z, target.x, target.z, currentFloor) : [{ x: target.x, z: target.z }]
  walkWaypointsV25 = _pts.slice(1)
  clickTarget = new THREE.Vector3(_pts[0].x, 0, _pts[0].z)
  stuckWatchV25 = { x: me.group.position.x, z: me.group.position.z, since: performance.now() }
  pendingInteract = { kind, deptId, extra, x: target.x, z: target.z, reachRadius }
  showToast(uiLang === 'vi' ? `🚶 Đang đi tới ${target.name}...` : `🚶 Walking to ${target.name}...`, 2000)
}

function checkPendingWalkInteract() {
  if (!pendingInteract) return
  if (pendingInteract.kind === 'rooftop_pet' && world.getRooftopPetPosition) {
    const p = world.getRooftopPetPosition(pendingInteract.extra?.petId)
    pendingInteract.x = p.x; pendingInteract.z = p.z
    if (clickTarget) clickTarget.set(p.x, 0, p.z)
  }
  const dist = Math.hypot(me.group.position.x - pendingInteract.x, me.group.position.z - pendingInteract.z)
  if (dist <= (pendingInteract.reachRadius || 3.15)) {
    const act = pendingInteract
    pendingInteract = null
    clickTarget = null
    handleInteract(act.kind, act.deptId, act.extra)
  }
}

window.addEventListener('keydown', (e) => {
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    pendingInteract = null
  }
})

// 1. Compact 1-Line Bottom Chat Bar Emote Popover
const emotesPopEl = document.getElementById('shout-emotes-pop')
document.getElementById('btn-toggle-emotes').onclick = (e) => {
  e.stopPropagation()
  emotesPopEl.classList.toggle('hidden')
}
document.addEventListener('click', (e) => {
  if (!emotesPopEl.classList.contains('hidden') && !e.target.closest('#shout-bar')) {
    emotesPopEl.classList.add('hidden')
  }
})
document.querySelectorAll('#shout-emotes-pop .emote-btn').forEach((b) => {
  b.addEventListener('click', () => emotesPopEl.classList.add('hidden'))
})

// 2. Doctors Break Time Banner (< 3 Check-Ins)
function renderBreakTimeBanner() {
  const pill = document.getElementById('breaktime-pill')
  if (!pill) return
  const show = false // V26 Step 1: AI Doctor Break Time removed
  pill.classList.toggle('hidden', !show)
  if (show) {
    document.getElementById('breaktime-text').textContent = t('breakChip', {
      cur: museStatus.pendingCount || 0,
      need: museStatus.minRoomsToWake || 3,
    })
  }
}
document.getElementById('btn-break-invite').onclick = () => copyInviteLink()

// 3. Exam Room Lock-In + End Session (12-Hour Cooldown)
// [V26_1A_NO_LOCK_IN]
function isLockedInActiveConsult() { return false }

async function executeEndConsultSession() {
  document.getElementById('modal-end-consult-confirm').classList.add('hidden')
  if (!ticketData) { exitExamRoom(); return }
  const res = await fetch(`/api/ticket/${encodeURIComponent(ticketData.id)}/end-session`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
  }).catch(() => null)
  if (res && res.ok) {
    const d = await res.json()
    ticketData = null
    session.ticketId = ''; session.ticketCode = ''; saveSession()
    if (d.profile) applyPlayerProfile(d.profile)
    urineQuest = { active: false, collected: false, deadlineAt: 0 }
    document.getElementById('urine-quest-pill').classList.add('hidden')
    exitExamRoom()
    // [V26_1D2_CLEAN_END_VISIT_NAMEPLATE_CHAT] Clear old #A00X nameplate, bandage, chat DOM, summary modal & pager state
    window.__consultOpenAnywhereV261A = false; window.__lastQueueStatusV261A = null; consultMinimized = false; lastAdviceSeen = ''
    try { applyBandage(me, 'none') } catch {}
    try { updateSpriteText(me.nameTag, session.nickname || t('you'), 'rgba(255,255,255,0.95)', '#1f1a17') } catch {}
    const _endChatBox = document.getElementById('chat-box'); if (_endChatBox) _endChatBox.innerHTML = ''
    const _endBy = document.getElementById('room-birthyear'); if (_endBy) { _endBy.value = ''; _endBy.placeholder = 'YYYY' }
    ;['consult-panel', 'modal-summary', 'modal-active-ticket-v261a', 'modal-receptionist', 'doctor-pager-pill', 'btn-pager-summary-v261d', 'btn-chat-summary-v261d'].forEach((id) => document.getElementById(id)?.classList.add('hidden'))
    if (typeof updateDoctorPagerV26 === 'function') updateDoctorPagerV26()
    if (typeof window.syncSummaryTriggersV261D === 'function') window.syncSummaryTriggersV261D()
    // [V26_1C_END_VISIT_TOAST_NO_12H]
    showToast(uiLang === 'vi' ? '🚪 Đã kết thúc phiên khám. Bạn có thể tiếp tục dạo chơi hoặc đăng ký khám lại bất cứ lúc nào!' : '🚪 Visit ended. You can keep exploring SunnyCare or check in again anytime!', 4200)
    updateMissionHud()
  }
}
function confirmEndConsultSession() {
  if (!ticketData || !['called', 'in_consult'].includes(ticketData.status)) {
    exitExamRoom(); return
  }
  document.getElementById('modal-end-consult-confirm').classList.remove('hidden')
}
document.getElementById('btn-end-consult-cancel').onclick = () => document.getElementById('modal-end-consult-confirm').classList.add('hidden')
document.getElementById('btn-end-consult-yes').onclick = () => void executeEndConsultSession()
document.getElementById('btn-end-consult-session').onclick = () => void confirmEndConsultSession()

// 4. Fun 30-Second Urine Sample Quest
document.getElementById('btn-start-urine-quest').onclick = () => {
  if (!inExamRoom || !ticketData) return
  urineQuest = { active: true, collected: false, deadlineAt: Date.now() + 30000 }
  consultMinimized = true
  syncRoomPanels()
  isSeated = false
  document.getElementById('urine-quest-pill').classList.remove('hidden')
  playDingDong([587, 880])
  // [V26_1B_URINE_QUEST]
  showToast(uiLang === 'vi' ? '🧪 BẮT ĐẦU! Bạn có 30 giây chạy ra 🚻 Phòng Vệ Sinh (bên trái Lễ Tân) lấy mẫu nước tiểu rồi quay lại phòng khám!' : '🧪 GO! You have 30 seconds to grab a urine sample at the 🚻 Restroom and return to your clinic!', 4200)
}

setInterval(() => {
  if (!urineQuest.active) return
  const leftSec = Math.max(0, Math.ceil((urineQuest.deadlineAt - Date.now()) / 1000))
  const el = document.getElementById('urine-quest-text')
  if (leftSec <= 0) {
    urineQuest = { active: false, collected: false, deadlineAt: 0 }
    setCarryingTask(null)
    document.getElementById('urine-quest-pill').classList.add('hidden')
    playDingDong([392, 293])
    showToast(uiLang === 'vi' ? '⏱️ Hết 30 giây lấy mẫu nước tiểu rồi! Hãy quay vào phòng khám thử lại nhé.' : '⏱️ Time is up (30s)! Head back to your clinic to try again.', 3800)
    return
  }
  if (el) {
    el.textContent = urineQuest.collected
      ? (uiLang === 'vi' ? `🧪 CÒN ${leftSec}s! Đã lấy mẫu — Chạy ngay về Phòng Khám của bạn!` : `🧪 ${leftSec}s LEFT! Sample ready — run back to your Clinic!`)
      : (uiLang === 'vi' ? `🧪 CÒN ${leftSec}s! Chạy ra 🚻 Phòng Vệ Sinh (bên trái Lễ Tân) lấy mẫu nước tiểu!` : `🧪 ${leftSec}s LEFT! Run to the 🚻 Restroom for the urine sample!`)
  }
}, 250)

async function onInteractRestroom() {
  if (urineQuest.active && !urineQuest.collected) {
    urineQuest.collected = true
    setCarryingTask({ type: 'drink', bed: 0, label: uiLang === 'vi' ? '🧪 Mẫu nước tiểu → Chạy về Phòng Khám!' : '🧪 Urine Sample → Run back to Clinic!' })
    playDingDong([659, 987])
    showToast(uiLang === 'vi' ? '🧪 Đã lấy mẫu! Chạy về Phòng Khám kịp 30s!' : '🧪 Sample collected! Run back to your Clinic!', 3200)
    return
  }
  if (!carryingTask) {
    setCarryingTask({ type: 'urine_lab', bed: 0, label: uiLang === 'vi' ? '🧪 Mẫu nước tiểu → Lên 2F Blood Lab (+15 XP)' : '🧪 Urine Cup → Deliver to 2F Blood Lab (+15 XP)' })
    playDingDong([587, 784])
    showToast(uiLang === 'vi' ? '🧪 Đã lấy mẫu nước tiểu! Đi Thang Máy lên 2F → Blood Lab giao Y tá Lin (+15 XP)!' : '🧪 Urine sample ready! Take Elevator to 2F → Blood Lab (+15 XP)!', 4200)
    return
  }
  const r = await fetch('/api/player/restroom', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname }),
  }).catch(() => null)
  if (r && r.ok) {
    const d = await r.json()
    if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
    showAvatarShout(me, '🧼 Clean hands!', '', 2200)
    showToast(d.xpAdded > 0 ? '🧼 +5 XP!' : '🧼 Fresh & clean!', 2400)
  }
}

async function completeUrineSampleQuest() {
  urineQuest = { active: false, collected: false, deadlineAt: 0 }
  setCarryingTask(null)
  document.getElementById('urine-quest-pill').classList.add('hidden')
  const r = await fetch('/api/player/urine-quest', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, ticketId: ticketData?.id || '' }),
  }).catch(() => null)
  if (r && r.ok) {
    const d = await r.json()
    if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
    playDingDong([523, 659, 784, 1046])
    // [V26_1B_URINE_DONE_PREVIEW]
    showToast(uiLang === 'vi' ? '🎉 KỊP GIỜ! Đã giao mẫu nước tiểu cho Bác sĩ! +20 XP 🧪' : '🎉 ON TIME! Urine sample delivered to your doctor! +20 XP 🧪', 4200)
    await pollServer()
  }
}

function openCanteenPreviewToast() {
  const menu = todayCanteenMenu, isVi = uiLang === 'vi'
  const itemsStr = (menu?.items || []).slice(0, 4).map((i) => `${i.icon} ${isVi ? i.nameVi : i.nameEn}`).join(' · ')
  showToast(isVi ? `📋 Thực đơn Căn Tin hôm nay (${menu?.dayVi || ''}): ${itemsStr}` : `📋 Today's Canteen Menu (${menu?.dayEn || ''}): ${itemsStr}`, 5200)
}

// 5. Multi-Floor Elevator (1F <-> 2F <-> 3F Chapel <-> 4F Rooftop Pet Sanctuary!)
function openElevatorModal() {
  if (isLockedInActiveConsult()) { showToast(t('lockedInExamToast'), 4000); return }
  document.getElementById('modal-elevator').classList.remove('hidden')
}
document.getElementById('btn-floor-chip').onclick = () => openElevatorModal()
document.getElementById('btn-close-elevator').onclick = () => document.getElementById('modal-elevator').classList.add('hidden')

function switchHospitalFloor(targetFloor) {
  if (isLockedInActiveConsult()) { showToast(t('lockedInExamToast'), 4000); return }
  const f = Math.max(1, Math.min(4, Number(targetFloor || 1)))
  document.getElementById('modal-elevator').classList.add('hidden')
  manualDrawerEl.classList.add('hidden')
  if (inExamRoom) exitExamRoom()
  currentFloor = f
  isSeated = false
  chapelSeatPos = null
  activeGymMachine = null
  clickTarget = null
  pendingInteract = null
  if (typeof world.setActiveFloor === 'function') world.setActiveFloor(f)
  document.getElementById('btn-floor-chip').textContent = f === 1 ? '🛗 1F' : f === 2 ? '🛗 2F' : f === 3 ? '🙏 3F' : '🐾 4F'
  me.group.position.set(ELEVATOR_POS.x + 2.4, 0, ELEVATOR_POS.z)
  me.group.rotation.y = Math.PI / 2
  if (typeof camCtrl.snapCamera === 'function') {
    camCtrl.snapCamera(me.group.position.x, 0, me.group.position.z, 0.35, 0.46, 8.6, camera)
  } else {
    camCtrl.state.yaw = 0.35; camCtrl.state.pitch = 0.46
    camCtrl.state.lookX = me.group.position.x; camCtrl.state.lookZ = me.group.position.z
  }
  if (myCompanionPet) myCompanionPet.group.position.set(ELEVATOR_POS.x + 1.2, 0, ELEVATOR_POS.z + 1.0)
  playDingDong(f === 3 ? [523, 659, 784] : f === 4 ? [659, 784, 987] : [587, 880])
  renderBreakTimeBanner()
  if (f === 2) showToast(uiLang === 'vi' ? '📸 Tầng 2 · Xét Nghiệm, Nhà Thuốc, ECG & Chụp X-Quang (+20~25 XP)!' : '📸 2F Diagnostics · Blood Lab, Pharmacy, ECG & X-Ray (+20~25 XP)!', 3800)
  else if (f === 3) showToast(uiLang === 'vi' ? '🙏 Nhà Nguyện Tầng 3 · Viết & đọc lời cầu nguyện ẩn danh (24h).' : '🙏 3F Prayer Chapel · Sit on a pew or tap the Altar for 24h anonymous prayers.', 4200)
  else if (f === 4) showToast(uiLang === 'vi' ? '🐾 Tầng 4 Sân Thượng · Chăm chó mèo hoang (+10 XP) · Chăm 3 lần để Nhận Nuôi!' : '🐾 4F Rooftop Pet Sanctuary · Care for rescue pets (+10 XP) · Care 3× to Adopt!', 4500)
  else showToast(uiLang === 'vi' ? '🏥 Tầng 1 · Sảnh Chính & Phòng Khám.' : '🏥 1F · Main Lobby, Clinic Hallway, ER Ward & Canteen.', 3000)
}
document.querySelectorAll('[data-go-floor]').forEach((b) => { b.onclick = () => switchHospitalFloor(Number(b.dataset.goFloor)) })
document.getElementById('warp-floor2').onclick = () => switchHospitalFloor(2)
document.getElementById('warp-floor3').onclick = () => switchHospitalFloor(3)
document.getElementById('warp-floor4').onclick = () => switchHospitalFloor(4)
;['warp-lobby', 'warp-ward', 'warp-canteen', 'warp-gym'].forEach((id) => {
  const el = document.getElementById(id)
  if (el) el.addEventListener('click', () => { if (currentFloor !== 1) switchHospitalFloor(1) }, true)
})

// 6. Floor 2 Interactive Tasks (+15 XP per room per day!)
function openFloor2TaskModal(taskId) {
  const tk = FLOOR2_TASKS_6.find((x) => x.id === taskId) || FLOOR2_TASKS_6[0]
  activeFloor2Task = tk
  document.getElementById('f2-task-title').textContent = `${tk.icon} ${uiLang === 'vi' ? tk.vi : tk.en}`
  document.getElementById('f2-task-icon').textContent = tk.icon
  const isUrineDrop = tk.id === 'lab' && carryingTask?.type === 'urine_lab'
  document.getElementById('f2-task-desc').textContent = isUrineDrop
    ? (uiLang === 'vi' ? '🧪 Y tá Lin nhận ống mẫu nước tiểu của bạn để phân tích (+15 XP)!' : '🧪 Nurse Lin is ready to receive your urine sample cup (+15 XP)!')
    : (uiLang === 'vi' ? tk.descVi : tk.descEn)
  document.getElementById('btn-do-f2-task').textContent = isUrineDrop
    ? (uiLang === 'vi' ? '🧪 Nộp Mẫu Nước Tiểu (+15 XP)' : '🧪 Drop Off Urine Sample (+15 XP)')
    : (uiLang === 'vi' ? `✅ Thực Hiện (+${tk.xp || 20} XP)` : `✅ Complete Task (+${tk.xp || 20} XP)`)
  document.getElementById('modal-floor2-task').classList.remove('hidden')
}
document.getElementById('btn-close-f2-task').onclick = () => document.getElementById('modal-floor2-task').classList.add('hidden')
document.getElementById('btn-do-f2-task').onclick = async () => {
  if (!activeFloor2Task) return
  const deliveringUrine = activeFloor2Task.id === 'lab' && carryingTask?.type === 'urine_lab'
  const sendTaskId = deliveringUrine ? 'urine_lab' : activeFloor2Task.id
  const r = await fetch('/api/player/floor2-task', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, taskId: sendTaskId }),
  }).catch(() => null)
  document.getElementById('modal-floor2-task').classList.add('hidden')
  if (r && r.ok) {
    const d = await r.json()
    if (deliveringUrine) setCarryingTask(null)
    if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
    showAvatarShout(me, `${activeFloor2Task.icon} Done!`, '', 2400)
    if (d.xpAdded > 0) {
      playDingDong([523, 659, 784])
      const label = deliveringUrine ? (uiLang === 'vi' ? 'Nộp mẫu nước tiểu' : 'Urine Lab Drop-off') : (uiLang === 'vi' ? activeFloor2Task.vi : activeFloor2Task.en)
      showToast(`${activeFloor2Task.icon} ${label} · +${d.xpAdded} XP!`, 3600)
    } else if (d.cooldownSec > 0) {
      showToast(uiLang === 'vi' ? `⏳ Chờ ${d.cooldownSec}s nữa mới làm lại máy này — thử phòng kế bên nhé!` : `⏳ Ready again in ${d.cooldownSec}s — try the next room!`, 3000)
    }
  }
}

// 7. Floor 3 Chapel (Sit on Wooden Pew + 24-Hour Anonymous Prayers)
function sitOnChapelPew(seatX, seatZ) {
  clickTarget = null
  chapelSeatPos = { x: seatX, z: seatZ }
  me.group.position.set(seatX, 0.2, seatZ)
  me.group.rotation.y = Math.PI
  playDingDong([440, 554])
  showToast(t('chapelSitToast'), 4400)
  if (nurseHelpEnabled && companionNurse) showAvatarShout(companionNurse, pickNurseContextLine(3, uiLang), '', 5200)
}

function renderChapelPrayers(prayers) {
  const list = document.getElementById('chapel-prayers-list')
  if (!list) return
  if (!Array.isArray(prayers) || !prayers.length) {
    list.innerHTML = `<div style="text-align:center;color:var(--muted);padding:18px;font-size:13px;">${escapeHtml(t('chapelEmpty'))}</div>`
    return
  }
  list.innerHTML = prayers.map((pr) => {
    const hrsLeft = Math.max(1, Math.ceil((Number(pr.expiresAt || 0) - Date.now()) / 3600000))
    const repliesHtml = (pr.replies || []).map((rp) => `<div class="prayer-reply-item">🤍 <em>${escapeHtml(t('chapelReplyLabel'))}</em> ${escapeHtml(rp.text)}</div>`).join('')
    return `
      <div class="prayer-card">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--muted);">
          <span>${uiLang === 'vi' ? '🕊️ Tâm sự ẩn danh' : '🕊️ Anonymous Prayer'}</span>
          <span>⏳ ~${hrsLeft}h</span>
        </div>
        <div style="font-size:13.5px;line-height:1.5;color:#1f1a17;white-space:pre-wrap;">${escapeHtml(pr.text)}</div>
        ${repliesHtml}
        <div style="display:flex;gap:6px;align-items:center;margin-top:3px;">
          <button type="button" class="btn" data-pry-candle="${escapeHtml(pr.id)}" style="padding:4px 9px;font-size:11.5px;">🕯️ Amen (${pr.candles || 0})</button>
          <input type="text" data-pry-inp="${escapeHtml(pr.id)}" maxlength="300" placeholder="${uiLang === 'vi' ? 'Viết lời an ủi ẩn danh...' : 'Write a comforting reply...'}" style="flex:1;min-width:0;padding:5px 9px;border-radius:999px;border:1px solid var(--line);font-size:12px;" />
          <button type="button" class="btn btn-teal" data-pry-send="${escapeHtml(pr.id)}" style="padding:4px 10px;font-size:11.5px;">${uiLang === 'vi' ? 'Gửi' : 'Send'}</button>
        </div>
      </div>
    `
  }).join('')
  list.querySelectorAll('[data-pry-candle]').forEach((b) => {
    b.onclick = async () => {
      const r = await fetch(`/api/chapel/prayers/${encodeURIComponent(b.dataset.pryCandle)}/candle`, { method: 'POST' }).catch(() => null)
      if (r && r.ok) { const d = await r.json(); renderChapelPrayers(d.prayers) }
    }
  })
  list.querySelectorAll('[data-pry-send]').forEach((b) => {
    b.onclick = async () => {
      const id = b.dataset.prySend
      const inp = list.querySelector(`[data-pry-inp="${id}"]`)
      const text = inp?.value?.trim()
      if (!text) return
      inp.value = ''
      const r = await fetch(`/api/chapel/prayers/${encodeURIComponent(id)}/reply`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, text }),
      }).catch(() => null)
      if (r && r.ok) {
        const d = await r.json()
        renderChapelPrayers(d.prayers)
        if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
        // [V26_1B_CHAPEL_COMFORT]
        showToast(uiLang === 'vi' ? (d.xpAdded > 0 ? '🤍 Cảm ơn bạn đã gửi lời an ủi ẩn danh! +10 XP' : '🤍 Đã gửi lời an ủi ẩn danh!') : (d.xpAdded > 0 ? '🤍 Thank you for sending anonymous comfort! +10 XP' : '🤍 Anonymous comfort sent!'), 3200)
      }
    }
  })
}

async function openChapelModal() {
  document.getElementById('modal-chapel').classList.remove('hidden')
  const r = await fetch('/api/chapel/prayers').catch(() => null)
  if (r && r.ok) { const d = await r.json(); renderChapelPrayers(d.prayers) }
}
document.getElementById('btn-close-chapel').onclick = () => document.getElementById('modal-chapel').classList.add('hidden')
document.getElementById('btn-post-prayer').onclick = async () => {
  const inp = document.getElementById('chapel-prayer-input')
  const text = inp.value.trim()
  // [V26_1B_CHAPEL_POST]
  if (text.length < 4) { showToast(uiLang === 'vi' ? 'Hãy viết lời cầu nguyện ít nhất 4 ký tự nhé.' : 'Please write at least 4 characters.', 2600); return }
  const r = await fetch('/api/chapel/prayers', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, text }),
  }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  if (!r || !r.ok) { showToast(d.error || (uiLang === 'vi' ? 'Không gửi được lời cầu nguyện' : 'Could not post prayer')); return }
  inp.value = ''
  renderChapelPrayers(d.prayers)
  if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
  playDingDong([440, 554, 659])
  showToast(uiLang === 'vi' ? (d.xpAdded > 0 ? '🕯️ Lời cầu nguyện ẩn danh của bạn đã được lưu (24h)! +10 XP' : '🕯️ Đã gửi lời cầu nguyện ẩn danh (lưu 24 giờ)!') : (d.xpAdded > 0 ? '🕯️ Your anonymous prayer is lit for 24h! +10 XP' : '🕯️ Anonymous prayer lit for 24h!'), 3800)
}

// 8. Floor 4 Rooftop Pet Care & Lv.4 Adoption + Live 3D Follower Companion Pet!
function openRooftopPetModal(petId) {
  const pet = ROOFTOP_PETS_8.find((p) => p.id === petId) || ROOFTOP_PETS_8[0]
  activeRooftopPet = pet
  const lvl = Number(playerProfile?.level || 1)
  const isMine = playerProfile?.adoptedPetId === pet.id
  const spIcon = pet.species === 'cat' ? '🐱' : '🐶'
  document.getElementById('pet-modal-title').textContent = `${spIcon} ${pet.name}`
  document.getElementById('pet-modal-icon').textContent = isMine ? `${spIcon}❤️` : `${spIcon}🩹`
  document.getElementById('pet-modal-cond').textContent = uiLang === 'vi' ? pet.condVi : pet.condEn
  const adoptBtn = document.getElementById('btn-pet-adopt')
  if (isMine) {
    adoptBtn.className = 'btn btn-danger'
    adoptBtn.textContent = uiLang === 'vi' ? `🐾 Đang đồng hành cùng ${pet.name} (Cho về vườn nghỉ)` : `🐾 ${pet.name} is following you (Tap to let rest)`
  } else {
    const cares = Number(playerProfile?.petCareCounts?.[pet.id] || 0)
    const coins = Number(playerProfile?.coins || 0)
    if (cares >= 3 || lvl >= 2) {
      adoptBtn.className = 'btn btn-teal'
      adoptBtn.textContent = uiLang === 'vi' ? `🏡 Nhận Nuôi ${pet.name} Ngay! (Đi Theo Cả 4 Tầng)` : `🏡 Adopt ${pet.name} Now! (Follows All 4 Floors)`
    } else if (coins >= 150) {
      adoptBtn.className = 'btn btn-amber'
      adoptBtn.textContent = uiLang === 'vi' ? `🎀 Mua Vòng Cổ Nhận Nuôi ${pet.name} (150 🪙 · Hoặc chăm ${cares}/3)` : `🎀 Adopt ${pet.name} with Collar (150 🪙 · or Care ${cares}/3)`
    } else {
      adoptBtn.className = 'btn'
      adoptBtn.textContent = uiLang === 'vi' ? `🐾 Chăm ${pet.name} ${cares}/3 lần để Nhận Nuôi!` : `🐾 Care for ${pet.name} (${cares}/3) to Adopt!`
    }
  }
  document.getElementById('modal-rooftop-pet').classList.remove('hidden')
}
document.getElementById('btn-close-pet').onclick = () => document.getElementById('modal-rooftop-pet').classList.add('hidden')

document.getElementById('btn-pet-care').onclick = async () => {
  if (!activeRooftopPet) return
  const r = await fetch('/api/rooftop/pet-care', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, petId: activeRooftopPet.id }),
  }).catch(() => null)
  document.getElementById('modal-rooftop-pet').classList.add('hidden')
  if (r && r.ok) {
    const d = await r.json()
    if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
    // [V26_1B_PET_TOASTS]
    showAvatarShout(me, uiLang === 'vi' ? `❤️ Vuốt ve ${activeRooftopPet.name}!` : `❤️ Petting ${activeRooftopPet.name}!`, '', 2500)
    playDingDong([659, 880])
    showToast(uiLang === 'vi' ? (d.xpAdded > 0 ? `🐾 Bé ${activeRooftopPet.name} rất thích được bạn vuốt ve & thay băng! +${d.xpAdded} XP` : `🐾 Bé ${activeRooftopPet.name} vẫy đuôi vui vẻ!`) : (d.xpAdded > 0 ? `🐾 ${activeRooftopPet.name} loved your care! +${d.xpAdded} XP` : `🐾 ${activeRooftopPet.name} wags happily!`), 3500)
  }
}

document.getElementById('btn-pet-adopt').onclick = async () => {
  if (!activeRooftopPet) return
  const lvl = Number(playerProfile?.level || 1)
  const isMine = playerProfile?.adoptedPetId === activeRooftopPet.id
  const cares = Number(playerProfile?.petCareCounts?.[activeRooftopPet.id] || 0)
  const canFree = cares >= 3 || lvl >= 2
  const buyCollar = !isMine && !canFree && Number(playerProfile?.coins || 0) >= 150
  if (!isMine && !canFree && !buyCollar) {
    showToast(uiLang === 'vi'
      ? `🐾 Hãy chăm Bé ${activeRooftopPet.name} thêm ${Math.max(1, 3 - cares)} lần nữa (hiện ${cares}/3) để nhận nuôi nhé!`
      : `🐾 Care for ${activeRooftopPet.name} ${Math.max(1, 3 - cares)} more time(s) (${cares}/3) to adopt!`, 4200)
    return
  }
  const targetPetId = isMine ? '' : activeRooftopPet.id
  const r = await fetch('/api/rooftop/adopt', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, petId: targetPetId, buyCollar }),
  }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  // [V26_1B_PET_ADOPT_TOAST]
  if (!r || !r.ok) { showToast(d.error || (uiLang === 'vi' ? 'Chưa thể nhận nuôi' : 'Could not adopt yet')); return }
  document.getElementById('modal-rooftop-pet').classList.add('hidden')
  if (d.profile) applyPlayerProfile(d.profile)
  playDingDong([523, 659, 784, 1046])
  showToast(uiLang === 'vi' ? (targetPetId ? `🏡 Chúc mừng! Bé ${activeRooftopPet.name} đã khỏe lại và sẽ đi theo bạn khắp 4 tầng SunnyCare! ❤️` : `🐾 Đã đưa Bé ${activeRooftopPet.name} về Sân Thượng nghỉ ngơi.`) : (targetPetId ? `🏡 Yay! ${activeRooftopPet.name} is healthy and will follow you across all 4 floors! ❤️` : `🐾 Returned ${activeRooftopPet.name} to rest on 4F Rooftop.`), 4800)
}

function syncMyCompanionPet(petId) {
  if (petId === myCompanionPetId) return
  myCompanionPetId = petId || ''
  if (myCompanionPet) { scene.remove(myCompanionPet.group); myCompanionPet = null }
  if (!myCompanionPetId) return
  const spec = ROOFTOP_PETS_8.find((p) => p.id === myCompanionPetId)
  if (!spec) return
  myCompanionPet = createPetMesh(spec, true)
  myCompanionPet.group.position.set(me.group.position.x - 1.1, 0, me.group.position.z + 1.0)
  scene.add(myCompanionPet.group)
}

function updateMyCompanionPet(tSec, dt) {
  if (!myCompanionPet) return
  const targetX = me.group.position.x - Math.cos(me.group.rotation.y) * 1.15 - Math.sin(me.group.rotation.y) * 0.9
  const targetZ = me.group.position.z + Math.sin(me.group.rotation.y) * 1.15 - Math.cos(me.group.rotation.y) * 0.9
  const dx = targetX - myCompanionPet.group.position.x
  const dz = targetZ - myCompanionPet.group.position.z
  const dist = Math.hypot(dx, dz)
  myCompanionPet.tail.rotation.z = Math.sin(tSec * 10) * 0.45
  if (dist > 0.35) {
    const step = Math.min(dist, 6.2 * dt)
    myCompanionPet.group.position.x += (dx / dist) * step
    myCompanionPet.group.position.z += (dz / dist) * step
    myCompanionPet.group.rotation.y = Math.atan2(dx, dz)
    const sw = Math.sin(tSec * 14)
    myCompanionPet.rig.position.y = Math.abs(sw) * 0.09
    myCompanionPet.legs[0].rotation.x = sw * 0.6; myCompanionPet.legs[3].rotation.x = sw * 0.6
    myCompanionPet.legs[1].rotation.x = -sw * 0.6; myCompanionPet.legs[2].rotation.x = -sw * 0.6
  } else {
    myCompanionPet.rig.position.y *= 0.85
    myCompanionPet.legs.forEach((l) => { l.rotation.x *= 0.8 })
  }
}

// 9. Exit Game Button
document.getElementById('btn-exit-game').onclick = () => {
  document.getElementById('modal-exit-confirm').classList.remove('hidden')
}
document.getElementById('btn-exit-cancel').onclick = () => {
  document.getElementById('modal-exit-confirm').classList.add('hidden')
}
document.getElementById('btn-exit-confirm-yes').onclick = async () => {
  document.getElementById('modal-exit-confirm').classList.add('hidden')
  exitedGameFlag = true
  if (camCtrl.state.povMode) togglePovMode(false)
  manualDrawerEl.classList.add('hidden')
  await fetch('/api/lobby/leave', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId }),
  }).catch(() => {})
  document.getElementById('exit-overlay').classList.remove('hidden')
}
document.getElementById('btn-reenter-game').onclick = () => {
  exitedGameFlag = false
  document.getElementById('exit-overlay').classList.add('hidden')
  void pollServer()
  showToast(uiLang === 'vi' ? '☀️ Chào mừng bạn quay trở lại SunnyCare Hospital!' : '☀️ Welcome back to SunnyCare Hospital!', 3000)
}
document.getElementById('btn-switch-id-exit').onclick = () => {
  exitedGameFlag = false
  document.getElementById('exit-overlay').classList.add('hidden')
  openWelcomeModal()
}


// =========================================================================
// V13 MODULE: INTERACTIVE COMPANION NURSE MEI (WALKING STEP-BY-STEP GUIDE + DISMISS/SUMMON!)
// =========================================================================
let nurseHelpEnabled = localStorage.getItem('sunnycare_nurse_help') === 'on'
let nurseGuideWaypoint = null
const companionNurse = createAvatar('#ec4899', '👩‍⚕️ Nurse Mei · Tap!', 'nurse', { interact: 'nurse_help' })
companionNurse.body.userData = { interact: 'nurse_help' }
companionNurse.head.userData = { interact: 'nurse_help' }
companionNurse.group.position.set(2.4, 0, 5.8)
companionNurse.group.visible = nurseHelpEnabled
scene.add(companionNurse.group)

const _origClickablesFn = world.getActiveClickables
world.getActiveClickables = () => {
  const base = _origClickablesFn ? _origClickablesFn() : world.clickables
  return nurseHelpEnabled && companionNurse.group.visible
    ? [companionNurse.hitBox, companionNurse.body, companionNurse.head, companionNurse.nameTag.sprite, ...base]
    : base
}

function setNurseHelpEnabled(on) {
  nurseHelpEnabled = Boolean(on)
  try { localStorage.setItem('sunnycare_nurse_help', nurseHelpEnabled ? 'on' : 'off') } catch {}
  companionNurse.group.visible = nurseHelpEnabled
  nurseGuideWaypoint = null
  if (nurseHelpEnabled) {
    companionNurse.group.position.set(me.group.position.x + 1.8, 0, me.group.position.z - 1.2)
    showAvatarShout(companionNurse, uiLang === 'vi' ? '👋 Bấm vào mình nhé!' : '👋 Tap me for help!', '', 2800)
    showToast(t('nurseSummonedToast'), 3200)
  } else {
    document.getElementById('nurse-guide-card').classList.add('hidden')
    showToast(t('nurseDismissedToast'), 3400)
  }
}

function updateCompanionNurse(tSec, dt) {
  if (!nurseHelpEnabled) return
  if (inExamRoom) { companionNurse.group.visible = false; return }
  companionNurse.group.visible = true

  let tx, tz
  if (nurseGuideWaypoint) {
    const toTargetDist = Math.hypot(nurseGuideWaypoint.x - me.group.position.x, nurseGuideWaypoint.z - me.group.position.z)
    if (toTargetDist < 2.6) {
      nurseGuideWaypoint = null
      showAvatarShout(companionNurse, uiLang === 'vi' ? '✨ Tới nơi rồi!' : '✨ Right here!', '', 2200)
    } else {
      const dxm = nurseGuideWaypoint.x - me.group.position.x
      const dzm = nurseGuideWaypoint.z - me.group.position.z
      const lead = Math.min(3.2, toTargetDist)
      tx = me.group.position.x + (dxm / toTargetDist) * lead
      tz = me.group.position.z + (dzm / toTargetDist) * lead
    }
  }
  if (tx === undefined) {
    tx = me.group.position.x + 1.9
    tz = me.group.position.z - 1.1
  }

  const dx = tx - companionNurse.group.position.x
  const dz = tz - companionNurse.group.position.z
  const dist = Math.hypot(dx, dz)
  if (dist > 0.35) {
    const step = Math.min(dist, 5.8 * dt)
    const nOldX = companionNurse.group.position.x
    const nOldZ = companionNurse.group.position.z
    const nRawX = nOldX + (dx / dist) * step
    const nRawZ = nOldZ + (dz / dist) * step
    const nOpts = { floor: currentFloor, halfWidth: hospitalHalfW, canEnterExamRoom: true, lockedInExamRoom: false, canteenUnlocked: true, cinemaUnlocked: true }
    const nResX = resolveHospitalMovement(nOldX, nOldZ, nRawX, nOldZ, nOpts)
    const nRes = resolveHospitalMovement(nResX.x, nOldZ, nResX.x, nRawZ, nOpts)
    companionNurse.group.position.x = nRes.x
    companionNurse.group.position.z = nRes.z
    companionNurse.group.rotation.y = Math.atan2(dx, dz)
    animateAvatarLocomotion(companionNurse, true, 0, tSec)
  } else {
    const fx = me.group.position.x - companionNurse.group.position.x
    const fz = me.group.position.z - companionNurse.group.position.z
    companionNurse.group.rotation.y = Math.atan2(fx, fz)
    animateAvatarLocomotion(companionNurse, false, 0, tSec)
  }
  const nMaxZ = currentFloor === 1 ? 80.0 : 8.8
  const nMinZ = currentFloor >= 3 ? -13.2 : -70.0
  companionNurse.group.position.x = Math.max(-73.0, Math.min(122.0, companionNurse.group.position.x))
  companionNurse.group.position.z = Math.max(nMinZ, Math.min(nMaxZ, companionNurse.group.position.z))
}

function guidePlayerWithNurse(targetFloor, kind, deptId = null, extra = {}) {
  document.getElementById('nurse-guide-card').classList.add('hidden')
  if (!nurseHelpEnabled) { nurseHelpEnabled = true; companionNurse.group.visible = true }
  if (targetFloor && targetFloor !== currentFloor) {
    switchHospitalFloor(targetFloor)
  }
  const coords = getInteractCoords(kind, deptId, extra)
  if (coords) nurseGuideWaypoint = { x: coords.x, z: coords.z }
  walkToAndInteract(kind, deptId, extra)
}

function openNurseGuideCard() {
  const isVi = uiLang === 'vi'
  const lvl = Number(playerProfile?.level || 1)
  const xp = Number(playerProfile?.xp || 0)
  // [V26_1C_NURSE_NEXTXP_120]
  const next = Number(playerProfile?.nextXp || 120)
  document.getElementById('nurse-card-title').textContent = isVi ? 'Y Tá Mei · Hướng Dẫn Viên' : 'Nurse Mei · Your Guide'
  document.getElementById('nurse-card-lvl').textContent = `⭐ Lv.${lvl} · ${xp}/${next} XP · ${currentFloor}F`

  let msg = ''
  const actions = []

  if (isDoctorDoorUnlocked()) {
    msg = isVi
      ? `🎉 Phòng riêng ${getDeptLabel(getMyDeptId())} đã mở dọc Hành Lang! Bấm bên dưới để mình dẫn bạn tới tận cửa nhé.`
      : `🎉 Your private ${getDeptObj(getMyDeptId()).en} room is open down the Hallway! Tap below to follow me there.`
    actions.push({ label: isVi ? '🚶 Theo Y Tá Vào Phòng Khám' : '🚶 Follow Nurse to Clinic Room', cls: 'btn-teal', run: () => guidePlayerWithNurse(1, 'door', getMyDeptId(), {}) })
  } else if (carryingTask?.type === 'urine_lab') {
    msg = isVi
      ? '🧪 Bạn đang cầm ống nước tiểu! Lên Thang Máy 2F → Blood Lab giao cho Y tá Lin nhận +25 XP.'
      : '🧪 You have the Urine Sample! Take the Elevator to 2F → Blood Lab for Nurse Lin (+25 XP).'
    actions.push({ label: '🩸 2F Blood Lab (+15 XP)', cls: 'btn-teal', run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'lab' }) })
  } else if (lvl <= 2) {
    const breakNote = museStatus?.isBreakTime ? (isVi ? ' (Bác sĩ đang bận — bạn có thể dạo chơi hoặc làm xét nghiệm nhận XP!)' : ' (Your doctor is currently busy — explore or do Lab/X-Ray tasks while you wait!)') : ''
    msg = isVi
      ? `Chào ${session.nickname || 'bạn'}! Ở Lv.${lvl}, đi làm Xét Nghiệm Máu, Nước Tiểu & Chụp X-Quang (+20~25 XP mỗi lượt) để lên cấp siêu nhanh!${breakNote}`
      : `Hi ${session.nickname || 'friend'}! At Lv.${lvl}, do Blood Lab, Urine Test & X-Ray runs (+20~25 XP each) to level up fast!${breakNote}`
    actions.push(
      { label: isVi ? '🩸 Xét Nghiệm Máu (2F · +20 XP)' : '🩸 Blood Test (2F · +20 XP)', cls: 'btn-teal', run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'lab' }) },
      { label: isVi ? '🧪 Lấy Nước Tiểu (1F→2F · +25 XP)' : '🧪 Urine Test (1F→2F · +25 XP)', cls: 'btn-amber', run: () => guidePlayerWithNurse(1, 'restroom', null, {}) },
      { label: isVi ? '📸 Chụp X-Quang (2F · +25 XP)' : '📸 X-Ray & CT (2F · +25 XP)', cls: 'btn-primary', run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'xray' }) },
      { label: lvl >= 2 ? (isVi ? '🥤 Giao Nước Cấp Cứu (+15 XP)' : '🥤 ER Free Drinks (+15 XP)') : (isVi ? '💁‍♀️ Check-In Lễ Tân (+30 XP)' : '💁‍♀️ Reception Check-In (+30 XP)'), cls: '', run: () => lvl >= 2 ? guidePlayerWithNurse(1, 'ward_vending', null, {}) : guidePlayerWithNurse(1, 'checkin', null, {}) },
    )
  } else if (lvl === 3) {
    msg = isVi
      ? `Lv.3 (${xp}/1200 XP)! Căn Tin & Bệnh Án EBM đã mở — đạt 1200 XP để nhận nuôi chó mèo trên 4F Rooftop nhé!`
      : `Lv.3 (${xp}/1200 XP)! Canteen & EBM Charts are open — reach 1200 XP to adopt a 4F Rooftop Pet!`
    actions.push(
      { label: isVi ? '🍽️ Căn Tin (+25~60 XP)' : '🍽️ Canteen (+25~60 XP)', cls: 'btn-teal', run: () => guidePlayerWithNurse(1, 'canteen', null, {}) },
      { label: isVi ? '📚 Bệnh Án EBM (+15 XP)' : '📚 EBM Chart (+15 XP)', cls: 'btn-primary', run: () => guidePlayerWithNurse(1, 'ward_bed', null, { bed: 1 }) },
      { label: isVi ? '📸 X-Quang 2F (+15 XP)' : '📸 2F X-Ray (+15 XP)', cls: '', run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'xray' }) },
      { label: isVi ? '🙏 Nhà Nguyện 3F (+10 XP)' : '🙏 3F Chapel (+10 XP)', cls: 'btn-amber', run: () => guidePlayerWithNurse(3, 'chapel', null, {}) },
    )
  } else {
    msg = isVi
      ? '🏆 Chúc mừng Lv.4! Lên 4F Rooftop nhận nuôi 1 bé chó/mèo đi theo bạn khắp bệnh viện nhé!'
      : '🏆 Congrats on Lv.4! Visit 4F Rooftop to adopt a rescue dog or cat to follow you everywhere!'
    actions.push(
      { label: isVi ? '🐾 Lên 4F Chọn Thú Cưng' : '🐾 Go to 4F Rooftop Pets', cls: 'btn-teal', run: () => { document.getElementById('nurse-guide-card').classList.add('hidden'); switchHospitalFloor(4) } },
      { label: isVi ? '🍽️ Căn Tin Bistro' : '🍽️ Canteen Bistro', cls: 'btn-amber', run: () => guidePlayerWithNurse(1, 'canteen', null, {}) },
    )
  }

  document.getElementById('nurse-card-msg').textContent = msg
  const grid = document.getElementById('nurse-card-actions')
  grid.innerHTML = actions.map((a, idx) => `<button type="button" class="btn ${a.cls}" data-na="${idx}" style="padding:8px 9px;font-size:12px;">${escapeHtml(a.label)}</button>`).join('')
  grid.querySelectorAll('[data-na]').forEach((b) => { b.onclick = () => actions[Number(b.dataset.na)]?.run() })
  document.getElementById('nurse-guide-card').classList.remove('hidden')
}

document.getElementById('btn-call-nurse').onclick = () => {
  if (!nurseHelpEnabled) setNurseHelpEnabled(true)
  openNurseGuideCard()
}
document.getElementById('btn-close-nurse-card').onclick = () => document.getElementById('nurse-guide-card').classList.add('hidden')
document.getElementById('btn-nurse-dismiss').onclick = () => setNurseHelpEnabled(false)

const _origSwitchFloor = switchHospitalFloor
switchHospitalFloor = function (targetFloor) {
  _origSwitchFloor(targetFloor)
  if (nurseHelpEnabled) {
    companionNurse.group.position.set(me.group.position.x + 1.8, 0, me.group.position.z - 1.0)
  }
}

if (nurseHelpEnabled) {
  setTimeout(() => {
    if (session.nickname && nurseHelpEnabled) {
      showAvatarShout(companionNurse, uiLang === 'vi' ? '👩‍⚕️ Bấm vào mình để được hướng dẫn!' : '👩‍⚕️ Tap me for step-by-step help!', '', 3400)
    }
  }, 1800)
}


// =========================================================================
// V14 ENGINE: FIRST-CLICK LANGUAGE FLAGS, 3-SLIDE NURSE STORY, ACTIVE 1-ON-1 SCRIPTED COACHING, SINGLE PRIMARY ACTION PILL & SAFE BOOTSTRAP!
// =========================================================================
function syncLangFlagBtns() {
  const bEn = document.getElementById('btn-pick-lang-en')
  const bVi = document.getElementById('btn-pick-lang-vi')
  if (bEn) bEn.classList.toggle('active', uiLang === 'en')
  if (bVi) bVi.classList.toggle('active', uiLang === 'vi')
}
const _bEn = document.getElementById('btn-pick-lang-en')
const _bVi = document.getElementById('btn-pick-lang-vi')
if (_bEn) _bEn.onclick = () => { applyUiLanguage('en'); syncLangFlagBtns(); renderNurseNextPill() }
if (_bVi) _bVi.onclick = () => { applyUiLanguage('vi'); syncLangFlagBtns(); renderNurseNextPill() }
syncLangFlagBtns()

document.getElementById('btn-cd-go-lab').onclick = () => {
  document.getElementById('modal-checkin').classList.add('hidden')
  guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'lab' })
}

let nurseIntroSlideIdx = 0
function renderNurseIntroSlide() {
  const slide = NURSE_INTRO_SLIDES_3[nurseIntroSlideIdx] || NURSE_INTRO_SLIDES_3[0]
  const isVi = uiLang === 'vi'
  document.getElementById('ni-icon').textContent = slide.icon
  document.getElementById('ni-step-badge').textContent = `${isVi ? 'Y Tá Mei' : 'Nurse Mei'} · ${nurseIntroSlideIdx + 1} / ${NURSE_INTRO_SLIDES_3.length}`
  document.getElementById('ni-title').textContent = isVi ? slide.titleVi : slide.titleEn
  document.getElementById('ni-body').textContent = isVi ? slide.bodyVi : slide.bodyEn
  document.getElementById('btn-ni-next').textContent = isVi ? slide.nextVi : slide.nextEn
  document.getElementById('btn-ni-skip').textContent = isVi ? 'Bỏ qua' : 'Skip'
}
function openNurseIntroStory() {
  nurseIntroSlideIdx = 0
  renderNurseIntroSlide()
  document.getElementById('modal-nurse-intro').classList.remove('hidden')
}
function finishNurseIntroStory() {
  try { localStorage.setItem('sunnycare_nurse_intro_seen_v14', '1') } catch {}
  document.getElementById('modal-nurse-intro').classList.add('hidden')
  if (nurseHelpEnabled) {
    const step = getActiveNurseStep()
    if (step) showAvatarShout(companionNurse, step.bubble, '', 4200)
  }
  renderNurseNextPill()
}
document.getElementById('btn-ni-skip').onclick = () => finishNurseIntroStory()
document.getElementById('btn-ni-next').onclick = () => {
  if (nurseIntroSlideIdx < NURSE_INTRO_SLIDES_3.length - 1) {
    nurseIntroSlideIdx += 1
    renderNurseIntroSlide()
  } else {
    finishNurseIntroStory()
  }
}

const _origWelGo = document.getElementById('btn-welcome-go').onclick
document.getElementById('btn-welcome-go').onclick = () => {
  if (typeof _origWelGo === 'function') _origWelGo()
  // V26 Step 1: No forced 3-slide Nurse Mei popup on boot!
}

function getActiveNurseStep() {
  const isVi = uiLang === 'vi'
  const lvl = Number(playerProfile?.level || 1)
  const xp = Number(playerProfile?.xp || 0)
  const cdActive = Number(playerProfile?.checkinCooldownUntil || 0) > Date.now()

  if (inExamRoom) return null

  if (isDoctorDoorUnlocked()) {
    const dName = isVi ? getDeptObj(getMyDeptId()).vi : getDeptObj(getMyDeptId()).en
    return {
      text: isVi ? `🚪 Phòng ${dName} đã mở trong Hành Lang!` : `🚪 Your ${dName} room is open down the Hallway!`,
      bubble: isVi ? `🎉 Phòng ${dName} mở rồi! Đi theo mình vào khám!` : `🎉 Your ${dName} door is open! Follow me!`,
      btn: isVi ? 'Vào Khám →' : 'Enter Room →',
      run: () => guidePlayerWithNurse(1, 'door', getMyDeptId(), {}),
    }
  }

  if (carryingTask?.type === 'urine_lab') {
    if (currentFloor !== 2) {
      return {
        text: isVi ? '🧪 Đã lấy mẫu nước tiểu! Lên Thang Máy 2F → Blood Lab (+15 XP)' : '🧪 Urine cup ready! Take Elevator to 2F → Blood Lab (+15 XP)',
        bubble: isVi ? '🧪 Tốt lắm! Lên 2F Blood Lab nộp mẫu nước tiểu nhé!' : '🧪 Great! Head up to 2F Blood Lab to drop off your sample!',
        btn: isVi ? 'Lên 2F Blood Lab →' : '2F Blood Lab →',
        run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'lab' }),
      }
    }
    return {
      text: isVi ? '🩸 Rẽ trái vào Blood Lab nộp mẫu cho Y tá Lin (+15 XP)!' : '🩸 Walk left into Blood Lab to hand sample to Nurse Lin (+15 XP)!',
      bubble: isVi ? '🩸 Rẽ trái gặp Y tá Lin nộp ống mẫu nhận +25 XP!' : '🩸 Turn left to Nurse Lin in Blood Lab (+15 XP)!',
      btn: isVi ? 'Đi tới Nurse Lin →' : 'Walk to Lab →',
      run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'lab' }),
    }
  }

  if (carryingTask && carryingTask.bed) {
    return {
      text: isVi ? `🚶 Đang cầm đồ → Đi tới Giường #${carryingTask.bed} giao ngay!` : `🚶 Carrying item → Walk to ER Bed #${carryingTask.bed}!`,
      bubble: isVi ? `✨ Đi tới Giường #${carryingTask.bed} giao cho bệnh nhân nhé!` : `✨ Walk over to Bed #${carryingTask.bed} to deliver it!`,
      btn: isVi ? `Tới Giường #${carryingTask.bed} →` : `Go to Bed #${carryingTask.bed} →`,
      run: () => guidePlayerWithNurse(1, 'ward_bed', null, { bed: carryingTask.bed }),
    }
  }

  if (playerProfile?.gateLocked) {
    const reason = isVi ? playerProfile.gateReasonVi : playerProfile.gateReasonEn
    if (lvl === 1) {
      return {
        text: `🔒 ${reason}`,
        bubble: isVi ? '🔒 Đủ 120 XP rồi! Check-in Lễ Tân hoặc làm 2 NV ở 2F để lên Lv.2!' : '🔒 120 XP reached! Check in or finish 2 Lab tasks on 2F to unlock Lv.2!',
        btn: cdActive ? (isVi ? 'Làm 2F Lab →' : 'Go to 2F Lab →') : (isVi ? 'Check-In Ngay →' : 'Check In →'),
        run: () => cdActive ? guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'lab' }) : guidePlayerWithNurse(1, 'checkin', null, {}),
      }
    }
    if (lvl === 2) {
      return {
        text: `🔒 ${reason}`,
        bubble: isVi ? '🔒 Giao 1 ly nước ở Cấp Cứu (1F) để mở khóa Lv.3 & Căn Tin!' : '🔒 Deliver 1 Free Drink in 1F ER Ward to unlock Lv.3 & Canteen!',
        btn: isVi ? 'Lấy Nước Free →' : 'Get Free Drink →',
        run: () => guidePlayerWithNurse(1, 'ward_vending', null, {}),
      }
    }
  }

  if (lvl === 1) {
    if (!session.ticketId && !cdActive) {
      return {
        text: isVi ? 'Bước 1: Check-In Lễ Tân (+30 XP) & bấm Siêu TV Trắc Nghiệm ngay phía sau (+20 XP)!' : 'Step 1: Check in at Reception (+30 XP) & tap the Giant Quiz TV right behind (+20 XP)!',
        bubble: isVi ? '💁‍♀️ Lại Bàn Lễ Tân lấy số khám, hoặc bấm mình để đi làm Xét Nghiệm!' : '💁‍♀️ Walk to Reception to check in, or tap me for Lab XP quests!',
        btn: isVi ? 'Đi Lễ Tân →' : 'Go to Reception →',
        run: () => guidePlayerWithNurse(1, 'checkin', null, {}),
      }
    }
    return {
      text: isVi ? '🧪 Lấy mẫu nước tiểu ở 1F WC → Nộp 2F Blood Lab (+15 XP)!' : '🧪 Grab Urine Cup at 1F Restroom → 2F Blood Lab (+15 XP)!',
      bubble: isVi ? '🧪 Trong lúc chờ, qua WC lấy ống nước tiểu nộp lên 2F kiếm +25 XP nhé!' : '🧪 While waiting, grab a Urine Cup at WC → 2F Blood Lab (+15 XP)!',
      btn: isVi ? 'Tới 1F WC →' : 'Go to Restroom →',
      run: () => guidePlayerWithNurse(1, 'restroom', null, {}),
    }
  }

  if (lvl === 2) {
    return {
      text: isVi ? `🥤 Lv.2 (${xp}/350 XP): Lấy nước miễn phí ở Cấp Cứu giao tới Giường (+15 XP)!` : `🥤 Lv.2 (${xp}/350 XP): Pick a Free Drink in ER Ward → deliver to a Bed (+15 XP)!`,
      bubble: isVi ? '🥤 Đi tới Máy Nước Cam ở Phòng Cấp Cứu lấy nước giao giường (+15 XP)!' : '🥤 Walk to the Orange Drink Machine in ER Ward (+25 XP per delivery)!',
      btn: isVi ? 'Tới Máy Nước →' : 'Free Drinks →',
      run: () => guidePlayerWithNurse(1, 'ward_vending', null, {}),
    }
  }

  if (lvl === 3) {
    return {
      text: isVi ? `🍽️ Lv.3 (${xp}/1200 XP): Giao món Căn Tin (+25~60 XP) hoặc đọc Bệnh Án EBM (+15 XP)!` : `🍽️ Lv.3 (${xp}/1200 XP): Serve Canteen trays (+25~60 XP) or EBM Charts (+15 XP)!`,
      bubble: isVi ? '🍽️ Qua Căn Tin nhận khay đồ ăn giao Cấp Cứu để cày lên Lv.4 nuôi thú cưng nhé!' : '🍽️ Pick up a Canteen meal tray or EBM chart to reach Lv.4 & adopt a Pet!',
      btn: isVi ? 'Tới Căn Tin →' : 'Go to Canteen →',
      run: () => guidePlayerWithNurse(1, 'canteen', null, {}),
    }
  }

  return {
    text: isVi ? '🐾 Lv.4 Đạt Mốc! Lên 4F Sân Thượng nhận nuôi 1 bé chó/mèo đi theo mình!' : '🐾 Lv.4 Unlocked! Visit 4F Rooftop to adopt a rescue dog or cat!',
    bubble: isVi ? '🐾 Lên Tầng 4 chọn 1 bé chó/mèo nhận nuôi ngay nào!' : '🐾 Head to 4F Rooftop to adopt your own rescue buddy!',
    btn: isVi ? 'Lên 4F Pets →' : '4F Rooftop →',
    run: () => switchHospitalFloor(4),
  }
}

let activeNurseStepObj = null
function renderNurseNextPill() {
  const pill = document.getElementById('nurse-next-pill')
  if (!pill) return
  if (!nurseHelpEnabled || inExamRoom || exitedGameFlag || !session.nickname) {
    pill.classList.add('hidden')
    return
  }
  const step = getActiveNurseStep()
  activeNurseStepObj = step
  if (!step) { pill.classList.add('hidden'); return }
  document.getElementById('nurse-next-text').textContent = step.text
  document.getElementById('btn-nurse-next-go').textContent = step.btn
  pill.classList.remove('hidden')
}
document.getElementById('btn-nurse-next-go').onclick = () => {
  if (activeNurseStepObj && typeof activeNurseStepObj.run === 'function') activeNurseStepObj.run()
}

const _origOpenNurseCard = openNurseGuideCard
openNurseGuideCard = function () {
  if (companionNurse?.rig) {
    companionNurse.rig.position.y = 0.28
    setTimeout(() => { if (companionNurse?.rig) companionNurse.rig.position.y = 0 }, 180)
  }
  const step = getActiveNurseStep()
  if (step && companionNurse) showAvatarShout(companionNurse, step.bubble, '', 3200)
  _origOpenNurseCard()
}

setInterval(() => {
  renderNurseNextPill()
  if (!nurseHelpEnabled || inExamRoom || exitedGameFlag || !session.nickname) return
  const anyModalOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some((m) => !m.classList.contains('hidden'))
  if (anyModalOpen) return
  const step = getActiveNurseStep()
  if (step) showAvatarShout(companionNurse, step.bubble, '', 4200)
}, 12000)

const _origSetNurse = setNurseHelpEnabled
setNurseHelpEnabled = function (on) {
  _origSetNurse(on)
  renderNurseNextPill()
}


// =========================================================================
// V15 PATCH: MOBILE MENU POV/EXIT + FULL LANGUAGE REFRESH + WALL SAFETY CLAMP!
// =========================================================================
const _mPovBtn = document.getElementById('btn-menu-pov')
if (_mPovBtn) _mPovBtn.onclick = () => { manualDrawerEl.classList.add('hidden'); togglePovMode(!camCtrl.state.povMode) }
const _mExitBtn = document.getElementById('btn-menu-exit')
if (_mExitBtn) _mExitBtn.onclick = () => { manualDrawerEl.classList.add('hidden'); document.getElementById('modal-exit-confirm').classList.remove('hidden') }

const _origApplyLangV15 = applyUiLanguage
applyUiLanguage = function (lang) {
  _origApplyLangV15(lang)
  syncLangFlagBtns()
  const sndBtn = document.getElementById('btn-sound-toggle')
  if (sndBtn) sndBtn.textContent = session.soundMuted ? (uiLang === 'vi' ? '🔇 Âm thanh: Tắt' : '🔇 Sound: Off') : (uiLang === 'vi' ? '🔊 Âm thanh: Bật' : '🔊 Sound: On')
  renderLiveTaskGuidance()
  renderManualFriendsTab()
  renderNurseNextPill()
}

// Re-apply language once all V15 DOM & functions are ready so 100% UI matches EN/VI immediately!
applyUiLanguage(uiLang)
// Safety check: if avatar was ever outside walls from a prior session, snap cleanly inside hospital!
if (me.group.position.x < -48.2) me.group.position.x = -38.0


// =========================================================================
// V16 MASTER ENGINE:
// 1) TEXAS OUTDOOR ENTRY -> MAIN GATE -> TSUNDERE NURSE 1-ON-1 CHOICE
// 2) FLOOR-AWARE NURSE MEI (600 LINES) + NURSE SITS WITH YOU (3F CHAPEL & CANTEEN!)
// 3) SOCIAL CANTEEN ORDERING (HIGH XP PRICES + CARRY TRAY + SIT AT TABLE + "FIGHT TO PAY / CHIVALRY!")
// 4) BIG WALK-IN RESTROOM (POOP STINK CLOUDS + CLEAN TOILET +15 XP + SINKS + URINE LAB)
// 5) ULTRA-MINIMALIST ACTION WHEEL FAB + SOLO-MODE REAL-PLAYER SPOTTER + STORYBOARD + LEADERBOARD
// =========================================================================

let hasEnteredHospitalV16 = localStorage.getItem('sunnycare_v16_entered') === '1'
let canteenSeatPos = null
let activeCanteenTableId = null
let restroomStallsCache = { 1: { dirty: false }, 2: { dirty: false } }
let nurseTsundereStompUntil = 0

if (!hasEnteredHospitalV16 && currentFloor === 1) {
  me.group.position.set(OUTDOOR_SPAWN_POS.x, 0, OUTDOOR_SPAWN_POS.z)
  me.group.rotation.y = -Math.PI / 2
  if (typeof camCtrl.snapCamera === 'function') {
    camCtrl.snapCamera(OUTDOOR_SPAWN_POS.x, 0, OUTDOOR_SPAWN_POS.z, Math.PI / 2, 0.36, 8.8, camera)
  }
  if (companionNurse?.group) {
    companionNurse.group.position.set(11.8, 0, 3.0)
    companionNurse.group.visible = false
  }
}

function shooNurseAwayTsundere() {
  document.getElementById('nurse-guide-card').classList.add('hidden')
  if (!nurseHelpEnabled) return
  const line = pickTsundereLine('shoo', uiLang)
  showAvatarShout(companionNurse, line, '', 4200)
  showToast(line, 3800)
  nurseTsundereStompUntil = performance.now() + 2400
  setTimeout(() => {
    setNurseHelpEnabled(false)
    renderNurseNextPill()
    checkSoloSpotterPillV16()
  }, 2450)
}

function waveNurseBackTsundere() {
  setNurseHelpEnabled(true)
  if (companionNurse?.group) {
    companionNurse.group.visible = true
    companionNurse.group.position.set(
      Math.max(-13.5, Math.min(41.0, me.group.position.x + 2.6)),
      0,
      Math.max(-41.5, Math.min(41.5, me.group.position.z - 1.6))
    )
  }
  const line = pickTsundereLine('back', uiLang)
  showAvatarShout(companionNurse, line, '', 5200)
  showToast(line, 4000)
  renderNurseNextPill()
  const sp = document.getElementById('solo-spot-pill')
  if (sp) sp.classList.add('hidden')
}

document.getElementById('btn-nurse-dismiss').onclick = () => shooNurseAwayTsundere()

document.getElementById('btn-nc-yes').onclick = () => {
  document.getElementById('modal-nurse-choice').classList.add('hidden')
  hasEnteredHospitalV16 = true
  localStorage.setItem('sunnycare_v16_entered', '1')
  setNurseHelpEnabled(true)
  if (companionNurse?.group) {
    companionNurse.group.visible = true
    companionNurse.group.position.set(11.5, 0, 3.2)
  }
  showAvatarShout(companionNurse, uiLang === 'vi' ? '💕 Hứ, được rồi! Tui sẽ dẫn bạn đi tham quan SunnyCare nha!' : '💕 Hmph, fine! Stick close and I will guide you around SunnyCare!', '', 5200)
  renderNurseNextPill()
}

document.getElementById('btn-nc-no').onclick = () => {
  document.getElementById('modal-nurse-choice').classList.add('hidden')
  hasEnteredHospitalV16 = true
  localStorage.setItem('sunnycare_v16_entered', '1')
  setNurseHelpEnabled(false)
  showToast(uiLang === 'vi' ? '😤 Y tá Mei: "Hứ! Được thôi, cần thì bấm ✨ gọi tui lại nha!"' : '😤 Nurse Mei: "Hmph! Fine, tap ✨ anytime if you suddenly need me!"', 4200)
  renderNurseNextPill()
  checkSoloSpotterPillV16()
}

const _v16PrevWelGo = document.getElementById('btn-welcome-go').onclick
document.getElementById('btn-welcome-go').onclick = () => {
  if (_v16PrevWelGo) _v16PrevWelGo()
  document.getElementById('modal-nurse-intro')?.classList.add('hidden')
  // V26 Step 1: Spawn directly inside Main Lobby facing Reception, Giant TV & Elevator!
  hasEnteredHospitalV16 = true
  try { localStorage.setItem('sunnycare_v16_entered', '1') } catch {}
  me.group.position.set(OUTDOOR_SPAWN_POS.x, 0, OUTDOOR_SPAWN_POS.z)
  me.group.rotation.y = Math.PI
  if (typeof camCtrl.snapCamera === 'function') {
    camCtrl.snapCamera(OUTDOOR_SPAWN_POS.x, 0, OUTDOOR_SPAWN_POS.z, 0, 0.34, 9.5, camera)
  }
  if (typeof renderFun3CardV26 === 'function') renderFun3CardV26()
}

const _origUpdateNurseV16 = updateCompanionNurse
updateCompanionNurse = function (tSec, dt) {
  if (currentFloor === 1 && !hasEnteredHospitalV16 && session.nickname && me.group.position.x < 14.4) {
    hasEnteredHospitalV16 = true
    localStorage.setItem('sunnycare_v16_entered', '1')
    // V23: New players auto-start with Nurse Mei OFF (no forced entry popup!)
  }
  if (canteenSeatPos && (Math.hypot(joyVec.fwd, joyVec.right) > 0.08 || keys['w'] || keys['s'] || keys['a'] || keys['d'])) {
    canteenSeatPos = null
    activeCanteenTableId = null
    me.group.position.y = 0
  }

  if (!companionNurse || !companionNurse.group) return
  if (performance.now() < nurseTsundereStompUntil) {
    companionNurse.group.visible = true
    companionNurse.group.position.x += 2.6 * dt
    companionNurse.group.rotation.y = Math.PI / 2
    animateAvatarLocomotion(companionNurse, true, 0, tSec)
    return
  }
  if (!nurseHelpEnabled || inExamRoom || exitedGameFlag || (!hasEnteredHospitalV16 && me.group.position.x > 14.5)) {
    companionNurse.group.visible = false
    return
  }
  companionNurse.group.visible = true

  if (currentFloor === 3 && chapelSeatPos) {
    const sideOffset = chapelSeatPos.x < 0 ? 1.15 : -1.15
    const seatX = Math.max(-13.4, Math.min(13.4, chapelSeatPos.x + sideOffset))
    const seatZ = chapelSeatPos.z
    const dx = seatX - companionNurse.group.position.x
    const dz = seatZ - companionNurse.group.position.z
    const dist = Math.hypot(dx, dz)
    if (dist > 0.25) {
      const step = Math.min(dist, 5.4 * dt)
      companionNurse.group.position.x += (dx / dist) * step
      companionNurse.group.position.z += (dz / dist) * step
      companionNurse.group.position.y = 0
      companionNurse.group.rotation.y = Math.atan2(dx, dz)
      animateAvatarLocomotion(companionNurse, true, 0, tSec)
    } else {
      companionNurse.group.position.set(seatX, 0.2, seatZ)
      companionNurse.group.rotation.y += (Math.PI - companionNurse.group.rotation.y) * Math.min(1, dt * 8)
      animateAvatarLocomotion(companionNurse, false, 0, tSec)
      companionNurse.rig.rotation.x = 0.08 + Math.sin(tSec * 1.4) * 0.025
    }
    return
  }

  if (currentFloor === 1 && canteenSeatPos && activeCanteenTableId) {
    const tbl = CANTEEN_TABLES_6.find((x) => x.id === activeCanteenTableId)
    if (tbl) {
      const nx = tbl.x + (canteenSeatPos.x <= tbl.x ? 1.4 : -1.4)
      const nz = tbl.z
      const dx = nx - companionNurse.group.position.x
      const dz = nz - companionNurse.group.position.z
      const dist = Math.hypot(dx, dz)
      if (dist > 0.25) {
        const step = Math.min(dist, 5.4 * dt)
        companionNurse.group.position.x += (dx / dist) * step
        companionNurse.group.position.z += (dz / dist) * step
        companionNurse.group.position.y = 0
        companionNurse.group.rotation.y = Math.atan2(dx, dz)
        animateAvatarLocomotion(companionNurse, true, 0, tSec)
      } else {
        companionNurse.group.position.set(nx, 0.22, nz)
        companionNurse.group.rotation.y = Math.atan2(tbl.x - nx, tbl.z - nz)
        animateAvatarLocomotion(companionNurse, false, 0, tSec)
      }
      return
    }
  }

  companionNurse.group.position.y = 0
  companionNurse.rig.rotation.x = 0
  _origUpdateNurseV16(tSec, dt)
}

async function refreshRestroomStateV16() {
  try {
    const r = await fetch('/api/restroom/state')
    if (!r.ok) return
    const d = await r.json()
    if (d.stalls) {
      restroomStallsCache = d.stalls
      if (typeof world.setRestroomStallsVisual === 'function') world.setRestroomStallsVisual(d.stalls)
    }
  } catch {}
}
void refreshRestroomStateV16()
setInterval(refreshRestroomStateV16, 7000)

async function doCleanToiletV16(stall = 1) {
  document.getElementById('modal-restroom-v16').classList.add('hidden')
  const r = await fetch('/api/restroom/clean', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, stall }),
  }).catch(() => null)
  if (!r || !r.ok) return
  const d = await r.json()
  if (d.stalls) {
    restroomStallsCache = d.stalls
    if (typeof world.setRestroomStallsVisual === 'function') world.setRestroomStallsVisual(d.stalls)
  }
  if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
  if (d.xpAdded > 0) {
    playDingDong([523, 659, 784])
    const dropTxt = d.lootDrop ? (uiLang === 'vi' ? ` · Nhận ${d.lootDrop.labelVi}` : ` · Found ${d.lootDrop.labelEn}`) : ''
    showAvatarShout(me, uiLang === 'vi' ? `✨🧼 Sạch bong! +${d.xpAdded} XP!` : `✨🧼 Sparkly clean! +${d.xpAdded} XP!`, '', 2800)
    showToast((uiLang === 'vi' ? `✨ Dọn sạch WC! +${d.xpAdded} XP · +${d.coinsAdded || 18} 🪙` : `✨ Scrubbed WC clean! +${d.xpAdded} XP · +${d.coinsAdded || 18} 🪙`) + dropTxt, 4500)
  } else {
    showToast(uiLang === 'vi' ? '✨ Bồn cầu này đã sạch sẵn rồi!' : '✨ This toilet is already sparkling clean!', 2600)
  }
}

async function doPoopToiletV16(stall = 1) {
  document.getElementById('modal-restroom-v16').classList.add('hidden')
  playDingDong([240, 180])
  showAvatarShout(me, uiLang === 'vi' ? '💩 Ối mở cửa sổ ra!! 🤢💨' : '💩 Phew!! Open a window!! 🤢💨', '', 3400)
  showToast(t('wcPoopToast'), 4000)
  const r = await fetch('/api/restroom/poop', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname: session.nickname, stall }),
  }).catch(() => null)
  if (r && r.ok) {
    const d = await r.json()
    if (d.stalls) {
      restroomStallsCache = d.stalls
      if (typeof world.setRestroomStallsVisual === 'function') world.setRestroomStallsVisual(d.stalls)
    }
  }
}

async function doWashHandsV16() {
  document.getElementById('modal-restroom-v16').classList.add('hidden')
  const r = await fetch('/api/player/restroom', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname }),
  }).catch(() => null)
  if (!r || !r.ok) return
  const d = await r.json()
  if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
  showAvatarShout(me, uiLang === 'vi' ? '🧼 Rửa tay sạch sẽ!' : '🧼 Squeaky clean hands!', '', 2200)
  const wDrop = d.lootDrop ? (uiLang === 'vi' ? ` · Tặng ${d.lootDrop.labelVi} (Click người chơi/NPC để trả viện phí!)` : ` · Got ${d.lootDrop.labelEn} (Tap any player/NPC to pay their bill!)`) : ''
  showToast(d.xpAdded > 0 ? ((uiLang === 'vi' ? `🧼 Rửa tay sạch sẽ! +${d.xpAdded} XP · +${d.coinsAdded || 8} 🪙` : `🧼 Fresh clean hands! +${d.xpAdded} XP · +${d.coinsAdded || 8} 🪙`) + wDrop) : (uiLang === 'vi' ? '🧼 Tay đã rửa sạch hôm nay rồi!' : '🧼 Already got today\'s hand-wash bonus!'), 4600)
}

function openRestroomModalV16(stall = 1) {
  const isVi = uiLang === 'vi'
  const isDirty = Boolean(restroomStallsCache[stall]?.dirty)
  document.getElementById('wc-modal-title').textContent = isVi ? `🚻 Nhà Vệ Sinh · Buồng #${stall}` : `🚻 Restroom · Stall #${stall}`
  document.getElementById('wc-modal-sub').textContent = isDirty
    ? (isVi ? '🤢💨 Buồng này đang bốc mùi xanh lè! Dọn sạch để kiếm +15 XP nha!' : '🤢💨 Uh oh! There is a green stink cloud here — scrub it clean for +15 XP!')
    : (isVi ? '✨ Buồng này đang sạch sẽ. Bạn muốn làm gì?' : '✨ This stall is clean. What would you like to do?')
  const list = document.getElementById('wc-actions-list')
  list.innerHTML = `
    <button type="button" id="wcv16-urine" class="btn btn-teal" style="width:100%;padding:11px;font-size:13px;">${isVi ? '🧪 Lấy Ống Mẫu Nước Tiểu (Đem lên 2F Blood Lab +18 XP)' : '🧪 Collect Urine Sample Cup (Take to 2F Blood Lab +18 XP)'}</button>
    <button type="button" id="wcv16-clean" class="btn btn-amber" style="width:100%;padding:11px;font-size:13px;">${isDirty ? (isVi ? '🧹 Dọn Bồn Cầu Bốc Mùi (+15 XP!)' : '🧹 Clean Stinky Toilet (+15 XP!)') : (isVi ? '✨ Bồn Cầu Đã Sạch' : '✨ Toilet Already Clean')}</button>
    <button type="button" id="wcv16-poop" class="btn btn-danger" style="width:100%;padding:11px;font-size:13px;">${isVi ? '💩 Đi Đại Tiện (Bốc Mùi Xanh Lè lol)' : '💩 Use Toilet (Number 2 — Leaves Stink Cloud lol)'}</button>
    <button type="button" id="wcv16-wash" class="btn" style="width:100%;padding:10px;font-size:13px;">${isVi ? '🧼 Rửa Tay Tại Bồn (+3 XP/ngày)' : '🧼 Wash Hands at Sink (+3 XP/day)'}</button>
  `
  document.getElementById('wcv16-urine').onclick = () => {
    document.getElementById('modal-restroom-v16').classList.add('hidden')
    setCarryingTask({
      type: 'urine_lab',
      label: isVi ? '🧪 Ống Nước Tiểu → Nộp 2F Blood Lab' : '🧪 Urine Sample → Deliver to 2F Lab',
    })
    playDingDong([587, 784])
    showToast(isVi ? '🧪 Đã lấy ống nước tiểu! Lên Thang Máy 2F → Blood Lab nộp nhận +18 XP!' : '🧪 Got Urine Cup! Take Elevator to 2F → Blood Lab for +18 XP!', 4400)
    renderNurseNextPill()
  }
  document.getElementById('wcv16-clean').onclick = () => void doCleanToiletV16(stall)
  document.getElementById('wcv16-poop').onclick = () => void doPoopToiletV16(stall)
  document.getElementById('wcv16-wash').onclick = () => void doWashHandsV16()
  document.getElementById('modal-restroom-v16').classList.remove('hidden')
}
document.getElementById('btn-close-wc-v16').onclick = () => document.getElementById('modal-restroom-v16').classList.add('hidden')

const CANTEEN_DINE_MENU_V16 = [
  { id: 'tea', icon: '🧋', en: 'Matcha Boba & Croissant', vi: 'Trà Sữa Matcha & Bánh Sừng Bò', costXp: 65 },
  { id: 'pho', icon: '🍜', en: 'Chef Sunny Chicken Pho', vi: 'Phở Gà Đặc Biệt Bếp Trưởng', costXp: 110 },
  { id: 'salmon', icon: '🍱', en: 'Seared Salmon Bento Feast', vi: 'Set Cơm Cá Hồi Áp Chảo Thượng Hạng', costXp: 165 },
  { id: 'feast', icon: '🍲', en: 'VIP Royal Recovery Banquet (For 2!)', vi: 'Đại Tiệc Phục Hồi VIP (Cho 2 Người!)', costXp: 230 },
]

function sitAtCanteenTableV16(tableId, seatX, seatZ, tableX, tableZ) {
  clickTarget = null
  canteenSeatPos = { x: seatX, z: seatZ }
  activeCanteenTableId = tableId
  me.group.position.set(seatX, 0.22, seatZ)
  me.group.rotation.y = Math.atan2(tableX - seatX, tableZ - seatZ)
  playDingDong([440, 587])
  if (carryingTask && carryingTask.type === 'dine_meal') {
    const dishLabel = carryingTask.dishName || 'Meal'
    setCarryingTask(null)
    if (typeof world.setTablePlateVisible === 'function') world.setTablePlateVisible(tableId, true)
    showAvatarShout(me, uiLang === 'vi' ? `😋 Ngon quá! Đang ăn ${dishLabel}!` : `😋 Yum! Enjoying ${dishLabel}!`, '', 3600)
    showToast(uiLang === 'vi' ? `🍽️ Đã đặt khay ${dishLabel} lên bàn! Ngồi ăn & trò chuyện nhé (di chuyển để đứng dậy).` : `🍽️ Placed ${dishLabel} on the table! Sit back, eat & chat (move to stand up).`, 4400)
  } else {
    showToast(t('canteenSitToast'), 3600)
  }
}

function renderCanteenDineSectionV16(preselectGuestId = '') {
  const isVi = uiLang === 'vi'
  const myXp = Number(playerProfile?.xp || 0)
  const headEl = document.getElementById('cdine-head')
  const walEl = document.getElementById('cdine-wallet')
  const lblEl = document.getElementById('cdine-guest-lbl')
  const selEl = document.getElementById('cdine-guest-sel')
  const listEl = document.getElementById('cdine-dishes-list')
  if (!listEl || !selEl) return

  if (headEl) headEl.textContent = isVi ? '🍽️ Gọi Món Ăn Tại Bàn (Tốn XP!)' : '🍽️ Order & Dine at Table (Costs XP!)'
  if (walEl) walEl.textContent = `⭐ ${myXp} XP`
  if (lblEl) lblEl.textContent = isVi ? 'Mời đi ăn:' : 'Invite:'

  const realPeers = Array.from(remotePlayers.entries())
    .filter(([pid, av]) => pid && pid !== session.playerId && !pid.startsWith('npc-') && !av.isDirector)
    .map(([pid, av]) => ({ id: pid, nick: av.playerNick || 'Visitor' }))
  selEl.innerHTML = `<option value="">${isVi ? 'Ăn một mình (Tự bưng khay)' : 'Solo Dining (Carry Tray to Table)'}</option>` +
    realPeers.map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === preselectGuestId ? 'selected' : ''}>👤 ${escapeHtml(p.nick)} (${isVi ? 'Mời ăn + Giành thanh toán!' : 'Invite + Fight to Pay!'})</option>`).join('')

  const renderButtons = () => {
    const guestId = selEl.value
    const guestObj = realPeers.find((p) => p.id === guestId)
    listEl.innerHTML = CANTEEN_DINE_MENU_V16.map((d) => {
      const canAfford = myXp >= d.costXp
      const name = isVi ? d.vi : d.en
      const btnTxt = guestObj
        ? (isVi ? `Mời ${guestObj.nick} (-${d.costXp} XP)` : `Treat ${guestObj.nick} (-${d.costXp} XP)`)
        : (isVi ? `Đặt & Bưng Khay (-${d.costXp} XP)` : `Order Tray (-${d.costXp} XP)`)
      return `<div class="ward-order-row" style="padding:7px 10px;margin-bottom:0;background:#fff;">
        <div style="min-width:0;">
          <div style="font-size:12.5px;font-weight:800;">${d.icon} ${escapeHtml(name)}</div>
          <div style="font-size:11px;color:${canAfford ? 'var(--teal-dark)' : '#c0392b'};font-weight:700;">${d.costXp} XP ${!canAfford ? (isVi ? '· Thiếu XP (cày thêm nhiệm vụ!)' : '· Need more XP (do missions!)') : ''}</div>
        </div>
        <button type="button" class="btn ${canAfford ? 'btn-teal' : ''}" data-cdine-id="${d.id}" ${canAfford ? '' : 'disabled'} style="padding:6px 10px;font-size:11.5px;white-space:nowrap;">${escapeHtml(btnTxt)}</button>
      </div>`
    }).join('')

    listEl.querySelectorAll('[data-cdine-id]').forEach((b) => {
      b.onclick = async () => {
        const dish = CANTEEN_DINE_MENU_V16.find((x) => x.id === b.dataset.cdineId)
        if (!dish) return
        const dName = isVi ? dish.vi : dish.en
        if (guestObj) {
          const r = await fetch('/api/canteen/dine-invite', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fromPlayerId: session.playerId, fromNickname: session.nickname, toPlayerId: guestObj.id, toNickname: guestObj.nick, dishName: `${dish.icon} ${dName}`, costXp: dish.costXp }),
          }).catch(() => null)
          const data = r ? await r.json().catch(() => ({})) : {}
          if (!r || !r.ok) { showToast(data.error || 'Invite failed', 3400); return }
          document.getElementById('modal-canteen').classList.add('hidden')
          showToast(isVi ? `📨 Đã mời ${guestObj.nick} ăn ${dName} (${dish.costXp} XP)! Xem bạn ấy có giành thanh toán không nha lol` : `📨 Invited ${guestObj.nick} for ${dName} (${dish.costXp} XP)! Let's see if they fight to pay lol!`, 4600)
        } else {
          const r = await fetch('/api/canteen/order-eat', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, dishName: `${dish.icon} ${dName}`, costXp: dish.costXp }),
          }).catch(() => null)
          const data = r ? await r.json().catch(() => ({})) : {}
          if (!r || !r.ok) { showToast(data.error || 'Not enough XP!', 3400); return }
          if (data.profile) applyPlayerProfile(data.profile, false)
          document.getElementById('modal-canteen').classList.add('hidden')
          setCarryingTask({ type: 'dine_meal', dishName: `${dish.icon} ${dName}`, label: isVi ? `🍽️ Đang bưng ${dName} → Bấm bàn để ngồi ăn!` : `🍽️ Carrying ${dName} → Click any table to eat!` })
          setAvatarCarry(me, 'food')
          playDingDong([523, 659])
          showToast(t('canteenTrayToast'), 4500)
        }
      }
    })
  }
  selEl.onchange = renderButtons
  renderButtons()
}

const _origOpenCanteenV16 = openCanteenModal
openCanteenModal = function (preselectGuestId = '') {
  _origOpenCanteenV16()
  document.getElementById('modal-canteen').classList.remove('hidden')
  renderCanteenDineSectionV16(preselectGuestId)
}

const _popCantBtn = document.getElementById('btn-pop-canteen')
if (_popCantBtn) {
  _popCantBtn.onclick = () => {
    if (!poppedPlayer) return
    const targetId = poppedPlayer.id
    document.getElementById('player-pop-card').classList.add('hidden')
    if (currentFloor !== 1) switchHospitalFloor(1)
    openCanteenModal(targetId)
  }
}

const _origHandleInteractV16 = handleInteract
handleInteract = function (kind, deptId = null, extra = {}) {
  if (kind === 'restroom') { openRestroomModalV16(1); return }
  if (kind === 'wc_toilet') { openRestroomModalV16(Number(extra?.stall || 1)); return }
  if (kind === 'wc_sink') { void doWashHandsV16(); return }
  if (kind === 'canteen_table') {
    const tblId = Number(extra?.tableId || 1)
    const tbl = CANTEEN_TABLES_6.find((x) => x.id === tblId) || CANTEEN_TABLES_6[0]
    const sx = Number(extra?.seatX ?? (tbl.x - 1.4))
    const sz = Number(extra?.seatZ ?? tbl.z)
    sitAtCanteenTableV16(tbl.id, sx, sz, tbl.x, tbl.z)
    return
  }
  if (kind === 'canteen') { openCanteenModal(); return }
  return _origHandleInteractV16(kind, deptId, extra)
}

const _origRenderNotifsV16 = renderSocialNotifications
renderSocialNotifications = function () {
  _origRenderNotifsV16()
  const stack = document.getElementById('social-notif-stack')
  if (!stack) return
  const isVi = uiLang === 'vi'
  const myXp = Number(playerProfile?.xp || 0)
  const notifs = (playerProfile.socialNotifs || []).filter((n) => !dismissedNotifIds.has(n.id))
  const dineInvites = notifs.filter((n) => n.type === 'canteen_invite')
  const dinePaid = notifs.filter((n) => n.type === 'canteen_paid')

  dinePaid.forEach((dp) => {
    if (!announcedNotifIds.has('tray_' + dp.id)) {
      announcedNotifIds.add('tray_' + dp.id)
      setCarryingTask({ type: 'dine_meal', dishName: dp.dishName || 'Meal', label: isVi ? `🍽️ Đang bưng ${dp.dishName} → Ngồi bàn ăn cùng bạn!` : `🍽️ Carrying ${dp.dishName} → Sit at Canteen table!` })
      setAvatarCarry(me, 'food')
      playDingDong([523, 659, 784, 1046])
      showToast(dp.text, 5500)
    }
  })

  if (!dineInvites.length) return
  const html = dineInvites.slice(0, 2).map((n) => {
    const cost = Number(n.costXp || 100)
    const canFight = myXp >= cost
    return `
      <div class="social-notif-card" style="border-color:#f4a261;background:#fffbf2;">
        <div style="font-size:13px;font-weight:800;color:#92400e;">🍽️ ${escapeHtml(n.fromNickname)} ${isVi ? `mời bạn ăn ${escapeHtml(n.dishName)}` : `invited you for ${escapeHtml(n.dishName)}`} (${cost} XP)!</div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <button type="button" class="btn ${canFight ? 'btn-amber' : ''}" data-din-fight="${escapeHtml(n.inviteId)}" ${canFight ? '' : 'disabled'} style="width:100%;padding:7px 9px;font-size:12px;">
            ${canFight
              ? (isVi ? `💪 Giành Thanh Toán! (-${cost} XP · Chivalry Isn't Dead!)` : `💪 Fight to Pay! (-${cost} XP · Chivalry Isn't Dead!)`)
              : (isVi ? `🔒 Thiếu XP để giành trả (cần ${cost} XP, bạn có ${myXp})` : `🔒 Not enough XP to pay (need ${cost} XP, have ${myXp})`)}
          </button>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-teal" data-din-acc="${escapeHtml(n.inviteId)}" style="flex:1;padding:6px 8px;font-size:12px;">${isVi ? '🥰 Để bạn ấy khao' : '🥰 Accept Treat'}</button>
            <button type="button" class="btn" data-din-dec="${escapeHtml(n.inviteId)}" style="padding:6px 10px;font-size:12px;">✕</button>
          </div>
        </div>
      </div>
    `
  }).join('')
  stack.insertAdjacentHTML('afterbegin', html)

  const sendDineResp = async (inviteId, mode) => {
    const r = await fetch('/api/canteen/dine-respond', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, inviteId, mode }),
    }).catch(() => null)
    const d = r ? await r.json().catch(() => ({})) : {}
    if (!r || !r.ok) { showToast(d.error || 'Could not respond', 3400); return }
    if (d.profile) applyPlayerProfile(d.profile, false)
    if (mode !== 'decline') {
      if (currentFloor !== 1) switchHospitalFloor(1)
      setCarryingTask({ type: 'dine_meal', dishName: d.dishName || 'Meal', label: isVi ? `🍽️ Đang bưng ${d.dishName} → Click bàn ngồi ăn!` : `🍽️ Carrying ${d.dishName} → Tap table to eat!` })
      setAvatarCarry(me, 'food')
      playDingDong([523, 659, 784, 1046])
      showToast(mode === 'fight_pay'
        ? (isVi ? `💪👑 CHIVALRY ISN'T DEAD! Bạn đã giành trả ${d.costXp} XP! Bưng khay ra bàn ngồi thôi!` : `💪👑 CHIVALRY ISN'T DEAD! You heroically paid ${d.costXp} XP! Carry your tray to a table!`)
        : (isVi ? `🥰 ${d.paidBy} đã khao bạn! Bưng khay ra bàn Căn Tin ngồi ăn chung nhé!` : `🥰 ${d.paidBy} treated you! Carry your tray to a Canteen table!`), 5200)
    }
    void pollServer()
  }
  stack.querySelectorAll('[data-din-fight]').forEach((b) => { b.onclick = () => void sendDineResp(b.dataset.dinFight, 'fight_pay') })
  stack.querySelectorAll('[data-din-acc]').forEach((b) => { b.onclick = () => void sendDineResp(b.dataset.dinAcc, 'accept_treat') })
  stack.querySelectorAll('[data-din-dec]').forEach((b) => { b.onclick = () => void sendDineResp(b.dataset.dinDec, 'decline') })
}

function getFloorAwareNurseStepV16() {
  const isVi = uiLang === 'vi'
  const lvl = Number(playerProfile?.level || 1)
  const xp = Number(playerProfile?.xp || 0)

  if (currentFloor === 1 && me.group.position.x > 15.2) {
    return {
      text: isVi ? '🚗 Đi vào Cổng Chính SunnyCare →' : '🚗 Walk into SunnyCare Main Gate',
      btn: isVi ? 'Vào Cổng →' : 'Enter →',
      bubble: t('outsideHint'),
      run: () => { clickTarget = { x: 13.5, z: 3.0 } },
    }
  }
  if (isDoctorDoorUnlocked()) {
    const deptName = getDeptLabel(getMyDeptId())
    return {
      text: isVi ? `🚪 Phòng ${deptName} đã mở!` : `🚪 ${deptName} room is open!`,
      btn: isVi ? 'Vào Khám →' : 'Enter →',
      bubble: isVi ? `🎉 Phòng ${deptName} đã mở rồi! Đi theo mình vào khám ngay nhé.` : `🎉 Your ${deptName} room just opened! Follow me right in!`,
      run: () => guidePlayerWithNurse(1, 'door', getMyDeptId()),
    }
  }
  if (urineQuest.active && urineQuest.collected) {
    return {
      text: isVi ? '🧪 Nộp ống nước tiểu ở 2F Lab' : '🧪 Bring Urine Cup to 2F Lab',
      btn: isVi ? '2F Lab →' : '2F Lab →',
      bubble: isVi ? '🧪 Lên 2F Blood Lab nộp ống nước tiểu nhận +18 XP nha!' : '🧪 Head to 2F Blood Lab to drop off your Urine Cup (+18 XP)!',
      run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'lab' }),
    }
  }
  if (carryingTask && carryingTask.type === 'dine_meal') {
    return {
      text: isVi ? '🍽️ Chọn bàn Căn Tin để ngồi ăn!' : '🍽️ Click any Canteen table to eat!',
      btn: isVi ? 'Ngồi Bàn →' : 'Sit →',
      bubble: isVi ? '🍽️ Bưng khay ra bàn ngồi ăn cùng tui nè!' : '🍽️ Bring your tray to a bistro table and sit with me!',
      run: () => sitAtCanteenTableV16(2, -1.4, 31.2, 0.0, 31.2),
    }
  }
  if (currentFloor === 2) {
    const nextRoom = FLOOR2_TASKS_6[Math.floor((Date.now() / 22000) % FLOOR2_TASKS_6.length)] || FLOOR2_TASKS_6[0]
    return {
      text: isVi ? `🧪 2F · ${nextRoom.vi}` : `🧪 2F · ${nextRoom.en}`,
      btn: isVi ? 'Tới Phòng →' : 'Go Room →',
      bubble: pickNurseContextLine(2, uiLang),
      run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: nextRoom.id }),
    }
  }
  if (currentFloor === 3) {
    return {
      text: isVi ? '🙏 3F · Nhà Nguyện 24h' : '🙏 3F · Prayer Chapel (24h)',
      btn: isVi ? 'Bàn Thờ →' : 'Altar →',
      bubble: pickNurseContextLine(3, uiLang),
      run: () => guidePlayerWithNurse(3, 'chapel'),
    }
  }
  if (currentFloor === 4) {
    const pet = ROOFTOP_PETS_8[Math.floor((Date.now() / 25000) % ROOFTOP_PETS_8.length)] || ROOFTOP_PETS_8[0]
    return {
      text: lvl >= 4
        ? (isVi ? `🐾 4F · Nhận nuôi ${pet.name}!` : `🐾 4F · Adopt ${pet.name}!`)
        : (isVi ? `🐾 4F · Vuốt ve ${pet.name}` : `🐾 4F · Pet ${pet.name}`),
      btn: isVi ? 'Thăm Bé →' : 'Visit Pet →',
      bubble: pickNurseContextLine(4, uiLang),
      run: () => guidePlayerWithNurse(4, 'rooftop_pet', null, { petId: pet.id }),
    }
  }
  if (!session.ticketId && lvl === 1) {
    return {
      text: isVi ? '🩺 1F · Lễ Tân Check-In' : '🩺 1F · Reception Check-In',
      btn: isVi ? 'Lễ Tân →' : 'Check In →',
      bubble: pickNurseContextLine(1, uiLang),
      run: () => guidePlayerWithNurse(1, 'checkin'),
    }
  }
  if (session.ticketId && ticketData?.status === 'waiting') {
    const deptName = getDeptLabel(getMyDeptId())
    return {
      text: isVi ? `⏳ #${session.ticketCode} · ${deptName}` : `⏳ #${session.ticketCode} · ${deptName}`,
      btn: isVi ? 'Tới Cửa →' : 'Clinic →',
      bubble: isVi ? `⏳ Số #${session.ticketCode} đang chờ ${deptName}. Cứ dạo Căn Tin hoặc 2F–4F nhé!` : `⏳ Ticket #${session.ticketCode} is queued for ${deptName}. Feel free to dine or explore 2F–4F!`,
      run: () => guidePlayerWithNurse(1, 'door', getMyDeptId()),
    }
  }
  if (lvl === 2) {
    return {
      text: isVi ? '🥤 1F · Giao nước Cấp Cứu' : '🥤 1F · ER Free Drinks',
      btn: isVi ? 'Cấp Cứu →' : 'ER Ward →',
      bubble: pickNurseContextLine(1, uiLang),
      run: () => guidePlayerWithNurse(1, 'ward_vending'),
    }
  }
  return {
    text: isVi ? `🍽️ 1F · Căn Tin (${xp} XP)` : `🍽️ 1F · Canteen (${xp} XP)`,
    btn: isVi ? 'Căn Tin →' : 'Canteen →',
    bubble: pickNurseContextLine(1, uiLang),
    run: () => guidePlayerWithNurse(1, 'canteen'),
  }
}
getActiveNurseStep = getFloorAwareNurseStepV16

function openQuickActionFabMenuV16() {
  const isVi = uiLang === 'vi'
  const head = isVi ? '✨ Hành Động Nhanh' : '✨ Quick Actions'
  const sub = isVi ? `Đang ở Tầng ${currentFloor} · Chạm hoặc rê chọn` : `On ${currentFloor}F · Tap or drag to choose`
  const actions = []
  if (nurseHelpEnabled) {
    actions.push({ label: isVi ? '👩‍⚕️ Hỏi Y Tá Mei' : '👩‍⚕️ Ask Nurse Mei', run: () => openNurseGuideCard() })
    actions.push({ label: isVi ? '👋 Xua Tay Đuổi Y Tá' : '👋 Shoo Nurse Away', run: () => shooNurseAwayTsundere() })
  } else {
    actions.push({ label: isVi ? '👋 Vẫy Gọi Y Tá Mei Lại' : '👋 Wave Nurse Mei Back', run: () => waveNurseBackTsundere() })
  }
  actions.push({ label: isVi ? '🛗 Thang Máy (1F–4F)' : '🛗 Elevator (1F–4F)', run: () => openElevatorModalV16() })
  if (currentFloor === 1) {
    actions.push({ label: isVi ? '🍽️ Căn Tin' : '🍽️ Canteen', run: () => guidePlayerWithNurse(1, 'canteen') })
    actions.push({ label: isVi ? '🚻 Nhà Vệ Sinh (+15 XP)' : '🚻 Restroom (+15 XP)', run: () => guidePlayerWithNurse(1, 'restroom') })
  } else if (currentFloor === 3) {
    actions.push({ label: isVi ? '🪑 Ngồi Ghế Nhà Nguyện' : '🪑 Sit on Pew', run: () => sitOnChapelPew(-4.2, -3.2) })
    actions.push({ label: isVi ? '🕯️ Bàn Thờ Cầu Nguyện' : '🕯️ Prayer Altar', run: () => guidePlayerWithNurse(3, 'chapel') })
  }
  actions.push({ label: isVi ? '⚙️ Cài Đặt & Sổ Tay' : '⚙️ Menu & Settings', run: () => openManualDrawer('guide') })

  const hud = document.getElementById('pov-action-hud')
  document.getElementById('pov-act-head').textContent = head
  document.getElementById('pov-act-sub').textContent = sub
  const grid = document.getElementById('pov-act-grid')
  grid.innerHTML = actions.map((a, idx) => `<button type="button" class="pov-act-pill" data-qfab="${idx}">${escapeHtml(a.label)}</button>`).join('') +
    `<button type="button" class="pov-act-pill" data-qfab-close="1" style="background:rgba(232,93,86,0.28);">✕</button>`
  grid.querySelectorAll('[data-qfab]').forEach((btn) => {
    btn.onclick = () => { hud.classList.add('hidden'); actions[Number(btn.dataset.qfab)]?.run() }
  })
  const cBtn = grid.querySelector('[data-qfab-close]')
  if (cBtn) cBtn.onclick = () => hud.classList.add('hidden')
  hud.classList.remove('hidden')
}
document.getElementById('btn-quick-act-fab').onclick = () => openQuickActionFabMenuV16()

openNurseGuideCard = function () {
  if (companionNurse?.rig) {
    companionNurse.rig.position.y = 0.28
    setTimeout(() => { if (companionNurse?.rig) companionNurse.rig.position.y = 0 }, 180)
  }
  const isVi = uiLang === 'vi'
  const step = getFloorAwareNurseStepV16()
  if (companionNurse) showAvatarShout(companionNurse, step.bubble, '', 4800)

  const lvlEl = document.getElementById('nurse-card-lvl')
  if (lvlEl) lvlEl.textContent = `⭐ Lv.${playerProfile?.level || 1} · ${playerProfile?.xp || 0} XP`
  const msgEl = document.getElementById('nurse-card-msg')
  const gridEl = document.getElementById('nurse-card-actions')
  const actions = []
  if (currentFloor === 2) {
    msgEl.textContent = isVi ? '🧪 Tầng 2 Chẩn Đoán! Cả 6 phòng Xét Nghiệm, X-Quang & Nhà Thuốc đều cày XP lặp lại được!' : '🧪 2F Diagnostics! All 6 Lab, X-Ray & Pharmacy rooms award repeatable XP!'
    actions.push(
      { label: '🩸 Blood Lab (+12 XP)', cls: 'btn-teal', run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'lab' }) },
      { label: '📸 X-Ray & CT (+15 XP)', cls: 'btn-amber', run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'xray' }) },
      { label: isVi ? '💊 Nhà Thuốc (+12 XP)' : '💊 Pharmacy (+12 XP)', cls: '', run: () => guidePlayerWithNurse(2, 'floor2_task', null, { taskId: 'pharmacy' }) },
      { label: isVi ? '🛗 Thang Máy' : '🛗 Elevator', cls: '', run: () => { document.getElementById('nurse-guide-card').classList.add('hidden'); openElevatorModalV16() } },
    )
  } else if (currentFloor === 3) {
    msgEl.textContent = isVi ? '🙏 Nhà Nguyện Tầng 3. Ngồi ghế gỗ mình sẽ ngồi cạnh bạn, hoặc lên Bàn Thờ viết lời nguyện ẩn danh 24h.' : '🙏 3F Prayer Chapel. Sit on a pew and I will sit right beside you, or visit the Altar for 24h anonymous prayers.'
    actions.push(
      { label: isVi ? '🕯️ Bàn Thờ Cầu Nguyện' : '🕯️ Prayer Altar', cls: 'btn-amber', run: () => guidePlayerWithNurse(3, 'chapel') },
      { label: isVi ? '🪑 Ngồi Ghế Gỗ' : '🪑 Sit on Pew', cls: 'btn-teal', run: () => { document.getElementById('nurse-guide-card').classList.add('hidden'); sitOnChapelPew(-4.2, -3.2) } },
      { label: isVi ? '✨ Nghe Câu Kinh Thánh' : '✨ Comforting Verse', cls: '', run: () => { document.getElementById('nurse-guide-card').classList.add('hidden'); showAvatarShout(companionNurse, pickNurseContextLine(3, uiLang), '', 5800) } },
      { label: isVi ? '🛗 Thang Máy' : '🛗 Elevator', cls: '', run: () => { document.getElementById('nurse-guide-card').classList.add('hidden'); openElevatorModalV16() } },
    )
  } else if (currentFloor === 4) {
    msgEl.textContent = isVi ? '🐾 Sân Thượng Cứu Hộ Tầng 4! Chăm 8 bé chó mèo quấn băng — chăm 3 lần hoặc Lv.2 để nhận nuôi bé đi theo bạn!' : '🐾 4F Rooftop Rescue Pets! Care for 8 bandaged dogs & cats — care 3× or Lv.2 to adopt your buddy!'
    actions.push(
      { label: '🐱 Snowy', cls: 'btn-teal', run: () => guidePlayerWithNurse(4, 'rooftop_pet', null, { petId: 'pet-bong' }) },
      { label: '🐶 Biscuit', cls: 'btn-amber', run: () => guidePlayerWithNurse(4, 'rooftop_pet', null, { petId: 'pet-muc' }) },
      { label: '🐶 Peanut', cls: '', run: () => guidePlayerWithNurse(4, 'rooftop_pet', null, { petId: 'pet-banhmi' }) },
      { label: isVi ? '🛗 Thang Máy' : '🛗 Elevator', cls: '', run: () => { document.getElementById('nurse-guide-card').classList.add('hidden'); openElevatorModalV16() } },
    )
  } else {
    msgEl.textContent = step.bubble
    actions.push(
      { label: isVi ? '🩺 Lễ Tân Check-In' : '🩺 Reception Check-In', cls: 'btn-teal', run: () => guidePlayerWithNurse(1, 'checkin') },
      { label: isVi ? '🍽️ Căn Tin (Ăn & Mời Bạn)' : '🍽️ Canteen (Dine & Treat)', cls: 'btn-amber', run: () => guidePlayerWithNurse(1, 'canteen') },
      { label: isVi ? '🚻 Nhà Vệ Sinh (+15 XP)' : '🚻 Restroom (+15 XP)', cls: '', run: () => guidePlayerWithNurse(1, 'restroom') },
      { label: isVi ? '🛗 Thang Máy (2F–4F)' : '🛗 Elevator (2F–4F)', cls: '', run: () => { document.getElementById('nurse-guide-card').classList.add('hidden'); openElevatorModalV16() } },
    )
  }
  gridEl.innerHTML = actions.map((a, idx) => `<button type="button" class="btn ${a.cls}" data-nact="${idx}" style="padding:9px 10px;font-size:12px;">${escapeHtml(a.label)}</button>`).join('')
  gridEl.querySelectorAll('[data-nact]').forEach((b) => { b.onclick = () => actions[Number(b.dataset.nact)]?.run() })
  document.getElementById('nurse-guide-card').classList.remove('hidden')
}

const knownRealPlayerIds = new Set()
let realPlayerTrackerInit = false
let lastSpotPromptAt = 0
let activeSoloSpotTarget = null

function checkSoloSpotterPillV16() {
  const pill = document.getElementById('solo-spot-pill')
  const txt = document.getElementById('solo-spot-text')
  if (!pill || !txt) return
  if (nurseHelpEnabled || inExamRoom || exitedGameFlag || !session.nickname) {
    pill.classList.add('hidden')
    return
  }
  const peers = Array.from(remotePlayers.entries()).filter(([pid, av]) =>
    pid && pid !== session.playerId && !pid.startsWith('npc-') && !av.isDirector
  )
  if (!peers.length) { pill.classList.add('hidden'); return }
  const [pid, av] = peers[0]
  activeSoloSpotTarget = { id: pid, nick: av.playerNick || 'Visitor', x: av.group.position.x, z: av.group.position.z }
  txt.textContent = uiLang === 'vi'
    ? `👋 ${activeSoloSpotTarget.nick} đang ở bệnh viện! Chào & mời ăn Căn Tin?`
    : `👋 ${activeSoloSpotTarget.nick} is here! Say Hi (+5 XP) or invite to Canteen?`
  pill.classList.remove('hidden')
}

document.getElementById('solo-spot-pill').onclick = () => {
  if (!activeSoloSpotTarget) return
  void onTapRealPlayer(activeSoloSpotTarget.id, activeSoloSpotTarget.nick, 1)
}

function checkRealPlayerArrivalAndSpotter() {
  const realOnline = []
  for (const [pid, av] of remotePlayers.entries()) {
    if (!pid || pid === session.playerId || pid.startsWith('npc-') || av.isDirector) continue
    realOnline.push({ id: pid, name: av.playerNick || 'Visitor', floor: Number(av.floor || 1) })
  }
  if (!realPlayerTrackerInit) {
    realOnline.forEach((p) => knownRealPlayerIds.add(p.id))
    realPlayerTrackerInit = true
    checkSoloSpotterPillV16()
    return
  }
  const newcomers = realOnline.filter((p) => !knownRealPlayerIds.has(p.id))
  realOnline.forEach((p) => knownRealPlayerIds.add(p.id))
  checkSoloSpotterPillV16()

  const now = Date.now()
  if (newcomers.length > 0 && !inExamRoom && !exitedGameFlag && now - lastSpotPromptAt > 18000) {
    lastSpotPromptAt = now
    const newcomer = newcomers[0]
    const msg = uiLang === 'vi'
      // [V26_1B3_SOLO_SAYHI_VI]
      ? `👀 Người chơi thật ${newcomer.name} vừa vào bệnh viện! Tìm vẫy chào (+5 XP) hoặc rủ ra Căn Tin nha!`
      : `👀 Real visitor ${newcomer.name} just arrived! Spot them to Say Hi (+5 XP) or invite to Canteen!`
    if (nurseHelpEnabled && companionNurse) showAvatarShout(companionNurse, msg, '', 5500)
    else showToast(msg, 4600)
  }
}

setInterval(() => {
  checkRealPlayerArrivalAndSpotter()
  renderNurseNextPill()
  if (!nurseHelpEnabled || inExamRoom || exitedGameFlag || !session.nickname) return
  const anyModalOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some((m) => !m.classList.contains('hidden'))
  if (anyModalOpen) return

  const realSameFloor = Array.from(remotePlayers.entries()).filter(([pid, av]) =>
    pid && pid !== session.playerId && !pid.startsWith('npc-') && !av.isDirector && Number(av.floor || 1) === currentFloor
  )
  if (realSameFloor.length > 0 && Math.random() < 0.25 && Date.now() - lastSpotPromptAt > 28000) {
    lastSpotPromptAt = Date.now()
    const targetNick = realSameFloor[0][1].playerNick || 'a visitor'
    const spotLine = uiLang === 'vi'
      ? `👀 Thử tìm ${targetNick} trên tầng ${currentFloor} — vẫy chào (+5 XP) hoặc mời ăn Căn Tin nha!`
      : `👀 Spot ${targetNick} on ${currentFloor}F — wave Say Hi (+5 XP) or invite them to Canteen!`
    showAvatarShout(companionNurse, spotLine, '', 5200)
    return
  }
  showAvatarShout(companionNurse, pickNurseContextLine(currentFloor, uiLang), '', 5200)
}, 14500)

function renderStoryboardV16() {
  const sbEl = document.getElementById('guide-storyboard-list')
  if (!sbEl) return
  const isVi = uiLang === 'vi'
  const lvl = Number(playerProfile?.level || 1)
  const items = [
    { ch: 1, icon: '🚗', tEn: 'Ch.1 · Arriving Anxious', tVi: 'Ch.1 · Bước Qua Cổng Chính', dEn: 'Parked outside feeling worried about a symptom, hoping to find a warm clinic.', dVi: 'Đỗ xe ngoài sân với chút bất an, mong tìm nơi dịu dàng lắng nghe mình.' },
    { ch: 2, icon: '🥤', tEn: 'Ch.2 · Helping Around', tVi: 'Ch.2 · Chung Tay Giúp Đỡ', dEn: 'Falling in love with SunnyCare, you deliver Free Drinks to ER Ward beds.', dVi: 'Thấy bệnh viện dễ thương quá, bạn mang nước miễn phí chăm bệnh nhân Cấp Cứu.' },
    { ch: 3, icon: '🍽️', tEn: 'Ch.3 · Called to Volunteer', tVi: 'Ch.3 · Tình Nguyện Viên', dEn: 'The Doctor sees your kindness on a short-staffed day & invites you to serve ER trays & EBM charts.', dVi: 'Bác Sĩ thấy bạn nhiệt tình lúc thiếu nhân sự nên nhờ bạn giao Căn Tin & đọc EBM.' },
    { ch: 4, icon: '🐾', tEn: 'Ch.4 · Rooftop Rescue', tVi: 'Ch.4 · Cứu Hộ Chó Mèo 4F', dEn: 'Your heart melts for 8 bandaged rescue dogs & cats on 4F — care for them & adopt 1 buddy!', dVi: 'Thấy thương 8 bé chó mèo hoang quấn băng trên sân thượng 4F — nhận nuôi 1 bé!' },
  ]
  sbEl.innerHTML = items.map((it) => {
    // [V26_1C_STORYBOARD_UNLOCKED_1]
    const isCur = lvl === it.ch
    const badge = lvl > it.ch ? '✅ ' : isCur ? '▶ ' : '📖 '
    return `<div class="story-card ${isCur ? 'is-current' : ''}" data-sb-ch="${it.ch}">
      <div style="font-size:12px;font-weight:800;color:#1f1a17;">${badge}${it.icon} ${escapeHtml(isVi ? it.tVi : it.tEn)}</div>
      <div style="font-size:11px;color:var(--muted);line-height:1.38;">${escapeHtml(isVi ? it.dVi : it.dEn)}</div>
    </div>`
  }).join('')
  sbEl.querySelectorAll('[data-sb-ch]').forEach((card) => {
    card.onclick = () => { manualDrawerEl.classList.add('hidden'); showStoryChapterModal(Number(card.dataset.sbCh)) }
  })
}

async function fetchAndRenderLeaderboardV16() {
  const lbEl = document.getElementById('guide-leaderboard-list')
  if (!lbEl) return
  const isVi = uiLang === 'vi'
  try {
    const r = await fetch('/api/lobby/leaderboard')
    if (!r.ok) return
    const d = await r.json()
    const rows = Array.isArray(d.leaderboard) ? d.leaderboard : []
    if (!rows.length) {
      lbEl.innerHTML = `<div style="font-size:12px;color:var(--muted);">${isVi ? 'Chưa có dữ liệu xếp hạng.' : 'No volunteers ranked yet.'}</div>`
      return
    }
    lbEl.innerHTML = rows.slice(0, 8).map((p, idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`
      const isMe = p.id === session.playerId
      return `<div class="lb-row ${isMe ? 'is-me' : ''}">
        <span>${medal} ${escapeHtml(p.nickname)}${isMe ? (isVi ? ' (Bạn)' : ' (You)') : ''}</span>
        <span style="color:var(--teal-dark);font-weight:800;">Lv.${p.level} · ${p.careerXp ?? p.xp} XP</span>
      </div>`
    }).join('')
  } catch {}
}

function renderRecentNotifsInDrawerV16() {
  const el = document.getElementById('manual-notifs-list')
  if (!el) return
  const isVi = uiLang === 'vi'
  const notifs = Array.isArray(playerProfile?.socialNotifs) ? playerProfile.socialNotifs : []
  if (!notifs.length) {
    el.innerHTML = `<div style="font-size:12px;color:var(--muted);">${isVi ? 'Chưa có thông báo mới nào.' : 'No recent notifications yet.'}</div>`
    return
  }
  el.innerHTML = notifs.slice(0, 6).map((n) => `
    <div class="ward-order-row" style="padding:7px 10px;background:#fffbeb;border-color:#fde68a;">
      <span style="font-size:12px;line-height:1.35;">${escapeHtml(n.text || '')}</span>
    </div>
  `).join('')
}

function openElevatorModalV16() {
  document.querySelectorAll('#modal-elevator [data-go-floor]').forEach((btn) => {
    const f = Number(btn.dataset.goFloor)
    const isCur = f === currentFloor
    btn.style.outline = isCur ? '3px solid #f4a261' : ''
    let tag = btn.querySelector('.elev-cur-badge')
    if (isCur) {
      if (!tag) {
        tag = document.createElement('span')
        tag.className = 'elev-cur-badge'
        tag.style.cssText = 'float:right;font-size:10.5px;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.28);'
        btn.prepend(tag)
      }
      tag.textContent = t('elevCurrentBadge')
    } else if (tag) {
      tag.remove()
    }
  })
  document.getElementById('modal-elevator').classList.remove('hidden')
}
document.getElementById('btn-floor-chip').onclick = () => openElevatorModalV16()

const _origSwitchFloorV16 = switchHospitalFloor
switchHospitalFloor = function (targetFloor) {
  canteenSeatPos = null
  activeCanteenTableId = null
  _origSwitchFloorV16(targetFloor)
  renderNurseNextPill()
  if (nurseHelpEnabled && companionNurse && !inExamRoom) {
    setTimeout(() => {
      showAvatarShout(companionNurse, pickNurseContextLine(currentFloor, uiLang), '', 5000)
    }, 550)
  }
}

const _origRenderGuideV16 = renderLiveTaskGuidance
renderLiveTaskGuidance = function () {
  _origRenderGuideV16()
  renderStoryboardV16()
  const _md = document.getElementById('manual-drawer'); if (_md && !_md.classList.contains('hidden')) void fetchAndRenderLeaderboardV16()
}
const _origRenderFriendsV16 = renderManualFriendsTab
renderManualFriendsTab = function () {
  _origRenderFriendsV16()
  renderRecentNotifsInDrawerV16()
}

const _origApplyLangV16 = applyUiLanguage
applyUiLanguage = function (lang) {
  _origApplyLangV16(lang)
  syncPersonalLevelHud()
  renderStoryboardV16()
  renderRecentNotifsInDrawerV16()
  renderNurseNextPill()
  checkSoloSpotterPillV16()
}

window.addEventListener('resize', () => syncPersonalLevelHud())
applyUiLanguage(uiLang)


// =========================================================================
// V17 MASTER ENGINE
// =========================================================================

let checkinSnoozedV17 = sessionStorage.getItem('sunnycare_v17_ci_snooze') === '1'
let playerEatingUntilV17 = 0
let nurseLingerUntilV17 = 0
let nurseLingerPosV17 = null
let nurseWcWarnedAtV17 = 0

if (session.m1Failed) { session.m1Failed = false; session.m1DeadlineAt = 0; saveSession() }

function updateCheckinRemindBarV17() {
  const bar = document.getElementById('checkin-remind-bar')
  if (!bar) return
  const shouldShow = Boolean(
    session.nickname &&
    hasEnteredHospitalV16 &&
    // [V26_1C_HIDE_REMIND_HAS_TICKET]
    !session.ticketId && !ticketData &&
    !checkinSnoozedV17 &&
    !inExamRoom &&
    !exitedGameFlag &&
    currentFloor === 1
  )
  bar.classList.toggle('hidden', !shouldShow)
  if (shouldShow) {
    const isVi = uiLang === 'vi'
    // [V26_1B3_VI_CHECKIN_TERMS]
    document.getElementById('ci-rem-text').textContent = isVi
      ? '🩺 Nhiệm vụ chính: Đăng Ký Khám Tại Lễ Tân & Khai Báo Bệnh!'
      : '🩺 Main Mission: Check In at Reception & Share Your Symptoms!'
    document.getElementById('btn-ci-rem-go').textContent = isVi ? '🩺 Đăng Ký Khám Ngay →' : '🩺 Go Check In →'
    document.getElementById('btn-ci-rem-later').textContent = t('checkinLaterBtn')
  }
}

document.getElementById('btn-ci-rem-go').onclick = () => {
  document.getElementById('checkin-remind-bar').classList.add('hidden')
  guidePlayerWithNurse(1, 'checkin')
}
document.getElementById('btn-ci-rem-later').onclick = () => {
  checkinSnoozedV17 = true
  sessionStorage.setItem('sunnycare_v17_ci_snooze', '1')
  document.getElementById('checkin-remind-bar').classList.add('hidden')
  showToast(t('checkinSnoozedToast'), 4400)
}
setInterval(updateCheckinRemindBarV17, 2500)

function syncNurseSettingsBtnV17() {
  const btn = document.getElementById('btn-setting-nurse-v17')
  if (!btn) return
  btn.textContent = nurseHelpEnabled ? t('nurseSettingOn') : t('nurseSettingOff')
  btn.className = nurseHelpEnabled ? 'btn btn-amber' : 'btn btn-teal'
}
document.getElementById('btn-setting-nurse-v17').onclick = () => {
  manualDrawerEl.classList.add('hidden')
  if (nurseHelpEnabled) shooNurseAwayTsundere()
  else waveNurseBackTsundere()
  setTimeout(syncNurseSettingsBtnV17, 200)
}

const _origSitCanteenV17 = sitAtCanteenTableV16
sitAtCanteenTableV16 = function (tableId, seatX, seatZ, tableX, tableZ) {
  const hadMeal = Boolean(carryingTask && carryingTask.type === 'dine_meal')
  _origSitCanteenV17(tableId, seatX, seatZ, tableX, tableZ)
  playerEatingUntilV17 = performance.now() + (hadMeal ? 6500 : 3500)
  nurseLingerUntilV17 = 0
  nurseLingerPosV17 = null
}

const _origUpdateNurseV17 = updateCompanionNurse
updateCompanionNurse = function (tSec, dt) {
  const playerWantsMove = Math.hypot(joyVec.fwd, joyVec.right) > 0.08 || keys['w'] || keys['s'] || keys['a'] || keys['d'] || Boolean(clickTarget)
  if (canteenSeatPos && playerWantsMove) {
    const oldTableId = activeCanteenTableId
    const oldNurseX = companionNurse?.group?.position?.x ?? 0
    const oldNurseZ = companionNurse?.group?.position?.z ?? 31.2
    canteenSeatPos = null
    activeCanteenTableId = null
    playerEatingUntilV17 = 0
    me.group.position.y = 0
    if (oldTableId && ![1, 3, 4, 6].includes(oldTableId) && typeof world.setTablePlateVisible === 'function') {
      world.setTablePlateVisible(oldTableId, false)
    }
    showToast(t('mealFinishedToast'), 2800)
    if (nurseHelpEnabled && companionNurse?.group?.visible && Math.random() < 0.55) {
      nurseLingerUntilV17 = performance.now() + 3800
      nurseLingerPosV17 = { x: oldNurseX, z: oldNurseZ }
      showAvatarShout(companionNurse, pickTsundereExtraV17('linger', uiLang), '', 4000)
    }
  }

  // WC PRIVACY RULE: Nurse Mei NEVER enters Restroom — waits politely outside!
  const playerInWc = currentFloor === 1 && me.group.position.x < -15.0 && me.group.position.z > 13.8
  if (playerInWc && nurseHelpEnabled && companionNurse?.group && performance.now() >= nurseTsundereStompUntil) {
    companionNurse.group.visible = true
    const dx = WC_DOOR_WAIT_POS.x - companionNurse.group.position.x
    const dz = WC_DOOR_WAIT_POS.z - companionNurse.group.position.z
    const dist = Math.hypot(dx, dz)
    if (dist > 0.25) {
      const step = Math.min(dist, 5.2 * dt)
      companionNurse.group.position.x += (dx / dist) * step
      companionNurse.group.position.z += (dz / dist) * step
      companionNurse.group.position.y = 0
      companionNurse.group.rotation.y = Math.atan2(dx, dz)
      animateAvatarLocomotion(companionNurse, true, 0, tSec)
    } else {
      companionNurse.group.position.set(WC_DOOR_WAIT_POS.x, 0, WC_DOOR_WAIT_POS.z)
      companionNurse.group.rotation.y = Math.PI / 2
      animateAvatarLocomotion(companionNurse, false, 0, tSec)
    }
    if (performance.now() - nurseWcWarnedAtV17 > 16000) {
      nurseWcWarnedAtV17 = performance.now()
      showAvatarShout(companionNurse, pickTsundereExtraV17('wcWait', uiLang), '', 4200)
    }
    return
  }

  if (nurseLingerUntilV17 > 0 && nurseHelpEnabled && companionNurse?.group) {
    if (performance.now() < nurseLingerUntilV17 && nurseLingerPosV17) {
      companionNurse.group.visible = true
      companionNurse.group.position.set(nurseLingerPosV17.x, 0.22, nurseLingerPosV17.z)
      animateAvatarLocomotion(companionNurse, false, 0, tSec, 'eat')
      return
    } else {
      nurseLingerUntilV17 = 0
      nurseLingerPosV17 = null
      companionNurse.group.position.y = 0
      showAvatarShout(companionNurse, pickTsundereExtraV17('catchup', uiLang), '', 3800)
    }
  }

  _origUpdateNurseV17(tSec, dt)
  if (currentFloor === 1 && companionNurse?.group && companionNurse.group.position.x < -15.0 && companionNurse.group.position.z > 13.8) {
    companionNurse.group.position.z = 13.4
  }
}

const _origHandleInteractV17 = handleInteract
handleInteract = function (kind, deptId = null, extra = {}) {
  if (kind === 'kids_zone') {
    playDingDong([523, 659, 784])
    showAvatarShout(me, uiLang === 'vi' ? '🧸 Khu vui chơi dễ thương quá!' : '🧸 Cute Kids Playroom!', '', 2600)
    showToast(t('kidsZoneToast'), 3800)
    return
  }
  return _origHandleInteractV17(kind, deptId, extra)
}

const _origOpenNurseCardV17 = openNurseGuideCard
openNurseGuideCard = function () {
  _origOpenNurseCardV17()
  const gridEl = document.getElementById('nurse-card-actions')
  if (!gridEl) return
  const isVi = uiLang === 'vi'
  if (nurseLingerUntilV17 > 0) {
    const catchBtn = document.createElement('button')
    catchBtn.type = 'button'
    catchBtn.className = 'btn btn-teal'
    catchBtn.style.cssText = 'grid-column:1/-1;padding:9px 10px;font-size:12px;'
    catchBtn.textContent = isVi ? '🏃 Kêu Y Tá Đứng Dậy Đi Theo Ngay!' : '🏃 Call Nurse Mei to Follow Now!'
    catchBtn.onclick = () => {
      nurseLingerUntilV17 = 0; nurseLingerPosV17 = null
      document.getElementById('nurse-guide-card').classList.add('hidden')
      showAvatarShout(companionNurse, pickTsundereExtraV17('catchup', uiLang), '', 3800)
    }
    gridEl.prepend(catchBtn)
  }
  syncNurseSettingsBtnV17()
}

const _origOpenCanteenV17 = openCanteenModal
openCanteenModal = function (preselectGuestId = '') {
  _origOpenCanteenV17(preselectGuestId)
  const isVi = uiLang === 'vi'
  const myXp = Number(playerProfile?.xp || 0)
  const lvl = Number(playerProfile?.level || 1)
  const ordersEl = document.getElementById('canteen-orders-list')
  if (!ordersEl) return
  // [V26_1B2_UNLOCK_CANTEEN_V17]
  ordersEl.innerHTML = wardBeds.map((b) => {
    const fo = b.foodOrder
    if (!fo) return ''
    const prep = Number(fo.prepCostXp ?? (fo.count === 1 ? 10 : fo.count === 2 ? 15 : 20))
    const reward = Number(fo.xpReward ?? 35)
    const net = reward - prep
    const canPick = myXp >= prep
    const dishesStr = (fo.items || []).map((i) => `${i.icon} ${isVi ? i.nameVi : i.nameEn}`).join(' + ')
    return `
      <div class="ward-order-row">
        <div style="flex:1;">
          <strong style="font-size:12.5px;">🛏️ ${isVi ? 'Giường' : 'Bed'} #${b.bed} · ${escapeHtml(b.nickname)} (❤️ ${b.hp ?? 50}%)</strong>
          <div style="font-size:11px;font-weight:800;margin-top:2px;color:#1d4e4a;">
            ${isVi ? `Phí bếp -${prep} XP → Giao xong +${reward} XP (Lời +${net} XP!)` : `Prep -${prep} XP → Payout +${reward} XP (+${net} net!)`}
          </div>
          <div style="font-size:11.5px;color:var(--muted);margin-top:1px;">${escapeHtml(dishesStr)}</div>
        </div>
        <button type="button" class="btn ${canPick ? 'btn-teal' : ''}" data-v17-mbed="${b.bed}" data-v17-prep="${prep}" data-v17-rew="${reward}" data-v17-txt="${escapeHtml(dishesStr)}" ${canPick ? '' : 'disabled'} style="padding:6px 10px;font-size:11.5px;white-space:nowrap;">${isVi ? `Nhận (-${prep} XP)` : `Take (-${prep} XP)`}</button>
      </div>
    `
  }).join('')
  ordersEl.querySelectorAll('[data-v17-mbed]').forEach((btn) => {
    btn.onclick = async () => {
      const bed = Number(btn.dataset.v17Mbed)
      const prep = Number(btn.dataset.v17Prep || 10)
      const rew = Number(btn.dataset.v17Rew || 35)
      const txt = btn.dataset.v17Txt || 'Meal'
      const r = await fetch('/api/canteen/pickup-mission', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, bed }),
      }).catch(() => null)
      const d = r ? await r.json().catch(() => ({})) : {}
      if (!r || !r.ok) { showToast(d.error || 'Not enough XP for kitchen prep!', 3600); return }
      if (d.profile) applyPlayerProfile(d.profile, false)
      setCarryingTask({ type: 'food', bed, xpReward: rew, label: isVi ? `🍽️ Giao [${txt.slice(0, 24)}...] → Giường #${bed} (+${rew} XP)` : `🍽️ Deliver to Bed #${bed} (+${rew} XP)` })
      setAvatarCarry(me, 'food')
      document.getElementById('modal-canteen').classList.add('hidden')
      playDingDong([523, 659])
      showToast(isVi ? `🍽️ Đã trả phí bếp -${prep} XP! Giao tới Giường #${bed} để nhận +${rew} XP (Lời +${rew - prep} XP)!` : `🍽️ Paid -${prep} XP prep! Deliver to Bed #${bed} for +${rew} XP (+${rew - prep} net profit)!`, 4400)
    }
  })
}

renderStoryboardV16 = function () {
  const sbEl = document.getElementById('guide-storyboard-list')
  if (!sbEl) return
  const isVi = uiLang === 'vi'
  const lvl = Number(playerProfile?.level || 1)
  const items = [
    { ch: 1, icon: '🚗', tEn: 'Ch.1 · Arriving Anxious', tVi: 'Ch.1 · Bước Qua Cổng Chính', dEn: 'Parked outside feeling worried about a symptom, hoping to find a warm clinic.', dVi: 'Đỗ xe ngoài sân với chút bất an, mong tìm nơi dịu dàng lắng nghe mình.' },
    { ch: 2, icon: '🥤', tEn: 'Ch.2 · Helping Around', tVi: 'Ch.2 · Chung Tay Giúp Đỡ', dEn: 'Falling in love with SunnyCare, you deliver Free Drinks to ER Ward beds.', dVi: 'Thấy bệnh viện dễ thương quá, bạn mang nước miễn phí chăm bệnh nhân Cấp Cứu.' },
    { ch: 3, icon: '🍽️', tEn: 'Ch.3 · Called to Volunteer', tVi: 'Ch.3 · Tình Nguyện Viên', dEn: 'The Doctor sees your kindness on a short-staffed day & invites you to serve ER trays & EBM charts.', dVi: 'Bác Sĩ thấy bạn nhiệt tình lúc thiếu nhân sự nên nhờ bạn giao Căn Tin & đọc EBM.' },
    { ch: 4, icon: '🐾', tEn: 'Ch.4 · Rooftop Rescue', tVi: 'Ch.4 · Cứu Hộ Chó Mèo 4F', dEn: 'Your heart melts for 8 bandaged rescue dogs & cats on 4F — care for them & adopt 1 buddy!', dVi: 'Thấy thương 8 bé chó mèo hoang quấn băng trên sân thượng 4F — nhận nuôi 1 bé!' },
  ]
  sbEl.innerHTML = items.map((it) => {
    // [V26_1C_STORYBOARD_UNLOCKED_2]
    const isCur = lvl === it.ch
    const badge = lvl > it.ch ? '✅ ' : isCur ? '▶ ' : '📖 '
    return `<div class="story-card ${isCur ? 'is-current' : ''}" data-sb-ch="${it.ch}">
      <div style="font-size:12px;font-weight:800;color:#1f1a17;">${badge}${it.icon} ${escapeHtml(isVi ? it.tVi : it.tEn)}</div>
      <div style="font-size:11px;color:var(--muted);line-height:1.38;">${escapeHtml(isVi ? it.dVi : it.dEn)}</div>
    </div>`
  }).join('')
  sbEl.querySelectorAll('[data-sb-ch]').forEach((card) => {
    card.onclick = () => { manualDrawerEl.classList.add('hidden'); showStoryChapterModal(Number(card.dataset.sbCh)) }
  })
}

const _origRenderGuideV17 = renderLiveTaskGuidance
renderLiveTaskGuidance = function () {
  _origRenderGuideV17()
  syncNurseSettingsBtnV17()
  const listEl = document.getElementById('guide-steps-list')
  if (!listEl) return
  const firstBtn = listEl.querySelector('.guide-step-card button')
  if (firstBtn && (playerProfile?.level || 1) >= 2 && session.ticketId) {
    firstBtn.style.display = 'none'
  }
}

syncNurseSettingsBtnV17()
updateCheckinRemindBarV17()


// =========================================================================
// V18 MASTER ENGINE:
// 1) MED SNACK INTERACTIVE HOSPITAL TVs (QUIZ +8 XP · SWIPE FLASHCARDS · 3D SPIN ORGANS!)
// 2) LV.4 VIP CINEMA SEATING & FREE POPCORN
// 3) SYNC CINEMA VIP ROPE VISUAL + GUARANTEED NURSE CATCH-UP
// =========================================================================

let tvMedDataV18 = { cards: [], quizzes: [] }
let tvQuizIdxV18 = 0
let tvCardIdxV18 = 0
let tvCardFlippedV18 = false
let tvOrganStateV18 = { renderer: null, scene: null, camera: null, organGroup: null, autoSpin: true, active: 'heart', dragging: false, lx: 0, ly: 0, raf: 0 }

function build3dOrganMeshV18(kind) {
  const g = new THREE.Group()
  if (kind === 'heart') {
    const hMat = new THREE.MeshStandardMaterial({ color: '#e28f8b', roughness: 0.32, metalness: 0.08 })
    const vMat = new THREE.MeshStandardMaterial({ color: '#c96f6b', roughness: 0.36 })
    const leftV = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 24), hMat); leftV.scale.set(0.85, 1.25, 0.85); leftV.position.set(0.22, -0.1, 0); leftV.rotation.z = 0.25
    const rightV = new THREE.Mesh(new THREE.SphereGeometry(0.82, 24, 24), hMat); rightV.scale.set(0.8, 1.12, 0.78); rightV.position.set(-0.34, 0.05, 0.14); rightV.rotation.z = -0.18
    const aorta = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.18, 14, 24, Math.PI * 1.15), vMat); aorta.position.set(-0.05, 0.92, -0.05); aorta.rotation.z = 0.35
    const svc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.95, 14), new THREE.MeshStandardMaterial({ color: '#7ea1c4', roughness: 0.38 })); svc.position.set(-0.55, 0.85, -0.08)
    const pulm = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.85, 14), vMat); pulm.position.set(0.18, 0.82, 0.28); pulm.rotation.z = -0.45
    g.add(leftV, rightV, aorta, svc, pulm)
  } else if (kind === 'lungs') {
    const lMat = new THREE.MeshStandardMaterial({ color: '#f3a6b1', roughness: 0.42 })
    const trMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 })
    const lungL = new THREE.Mesh(new THREE.SphereGeometry(0.92, 22, 22), lMat); lungL.scale.set(0.68, 1.32, 0.72); lungL.position.set(-0.78, -0.08, 0)
    const lungR = new THREE.Mesh(new THREE.SphereGeometry(0.96, 22, 22), lMat); lungR.scale.set(0.72, 1.35, 0.74); lungR.position.set(0.78, -0.05, 0)
    const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 14), trMat); trachea.position.set(0, 0.95, 0)
    const brL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.7, 10), trMat); brL.position.set(-0.34, 0.35, 0); brL.rotation.z = 0.78
    const brR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.7, 10), trMat); brR.position.set(0.34, 0.35, 0); brR.rotation.z = -0.78
    g.add(lungL, lungR, trachea, brL, brR)
  } else if (kind === 'brain') {
    const bMat = new THREE.MeshStandardMaterial({ color: '#f2b8c6', roughness: 0.55 })
    const hemL = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 24), bMat); hemL.scale.set(0.75, 0.92, 1.18); hemL.position.set(-0.44, 0.15, 0)
    const hemR = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 24), bMat); hemR.scale.set(0.75, 0.92, 1.18); hemR.position.set(0.44, 0.15, 0)
    const cereb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 18), new THREE.MeshStandardMaterial({ color: '#e598a9', roughness: 0.6 })); cereb.scale.set(1.2, 0.65, 0.75); cereb.position.set(0, -0.58, -0.45)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.95, 12), new THREE.MeshStandardMaterial({ color: '#f7d6bf', roughness: 0.5 })); stem.position.set(0, -0.82, -0.1)
    g.add(hemL, hemR, cereb, stem)
  } else if (kind === 'kidneys') {
    const kMat = new THREE.MeshStandardMaterial({ color: '#a84a48', roughness: 0.38 })
    const uMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.5 })
    ;[-0.78, 0.78].forEach((kx, idx) => {
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.65, 20, 20), kMat); k.scale.set(0.68, 1.18, 0.58); k.position.set(kx, idx === 0 ? 0.18 : 0.05, 0); k.rotation.z = idx === 0 ? -0.18 : 0.18
      const ur = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 10), uMat); ur.position.set(kx * 0.55, -0.68, 0); ur.rotation.z = idx === 0 ? 0.22 : -0.22
      g.add(k, ur)
    })
  } else {
    const sMat = new THREE.MeshStandardMaterial({ color: '#e5988b', roughness: 0.4 })
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.95, 22, 22), sMat); bag.scale.set(1.15, 0.85, 0.72); bag.position.set(0.15, -0.15, 0); bag.rotation.z = 0.45
    const eso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.1, 12), sMat); eso.position.set(-0.35, 0.92, 0); eso.rotation.z = -0.15
    const duo = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.15, 12, 18, Math.PI), sMat); duo.position.set(0.75, -0.45, 0); duo.rotation.z = -Math.PI / 2
    g.add(bag, eso, duo)
  }
  return g
}

function initOrSetTvOrganV18(kind = 'heart') {
  const stage = document.getElementById('tv-organ-stage')
  if (!stage) return
  tvOrganStateV18.active = kind
  const labels = {
    heart: uiLang === 'vi' ? '🫀 Tim & Mạch lớn · Kéo xoay 360°' : '🫀 Heart & Major Vessels · Drag 360°',
    lungs: uiLang === 'vi' ? '🫁 Phổi & Khí quản · Kéo xoay 360°' : '🫁 Lungs & Trachea · Drag 360°',
    brain: uiLang === 'vi' ? '🧠 Não bộ & Tiểu não · Kéo xoay 360°' : '🧠 Brain & Cerebellum · Drag 360°',
    kidneys: uiLang === 'vi' ? '🫘 Hai Quả Thận & Niệu quản · Kéo xoay 360°' : '🫘 Kidneys & Ureters · Drag 360°',
    stomach: uiLang === 'vi' ? '🩺 Dạ dày & Tá tràng · Kéo xoay 360°' : '🩺 Stomach & Duodenum · Drag 360°',
  }
  document.getElementById('tv-organ-caption').textContent = labels[kind] || labels.heart
  document.querySelectorAll('#tv-organ-pills [data-organ]').forEach((b) => {
    b.className = b.dataset.organ === kind ? 'btn btn-teal' : 'btn'
  })

  if (!tvOrganStateV18.renderer) {
    const w = Math.max(280, stage.clientWidth || 440)
    const h = 260
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    r.setSize(w, h)
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    stage.innerHTML = ''
    stage.appendChild(r.domElement)
    const sc = new THREE.Scene()
    const cam = new THREE.PerspectiveCamera(42, w / h, 0.1, 50)
    cam.position.set(0, 0.2, 4.2)
    sc.add(new THREE.AmbientLight('#ffffff', 0.85))
    const d1 = new THREE.DirectionalLight('#fff5e6', 1.15); d1.position.set(3, 4, 5); sc.add(d1)
    const d2 = new THREE.DirectionalLight('#93c5fd', 0.55); d2.position.set(-4, -2, -3); sc.add(d2)
    tvOrganStateV18.renderer = r; tvOrganStateV18.scene = sc; tvOrganStateV18.camera = cam

    r.domElement.addEventListener('pointerdown', (e) => { tvOrganStateV18.dragging = true; tvOrganStateV18.lx = e.clientX; tvOrganStateV18.ly = e.clientY })
    window.addEventListener('pointermove', (e) => {
      if (!tvOrganStateV18.dragging || !tvOrganStateV18.organGroup) return
      tvOrganStateV18.organGroup.rotation.y += (e.clientX - tvOrganStateV18.lx) * 0.012
      tvOrganStateV18.organGroup.rotation.x += (e.clientY - tvOrganStateV18.ly) * 0.012
      tvOrganStateV18.lx = e.clientX; tvOrganStateV18.ly = e.clientY
    })
    window.addEventListener('pointerup', () => { tvOrganStateV18.dragging = false })

    const loopOrgan = () => {
      tvOrganStateV18.raf = requestAnimationFrame(loopOrgan)
      if (document.getElementById('modal-medsnack-tv').classList.contains('hidden')) return
      if (tvOrganStateV18.organGroup && tvOrganStateV18.autoSpin && !tvOrganStateV18.dragging) {
        tvOrganStateV18.organGroup.rotation.y += 0.012
      }
      r.render(sc, cam)
    }
    loopOrgan()
  }

  if (tvOrganStateV18.organGroup) tvOrganStateV18.scene.remove(tvOrganStateV18.organGroup)
  tvOrganStateV18.organGroup = build3dOrganMeshV18(kind)
  tvOrganStateV18.scene.add(tvOrganStateV18.organGroup)
}

function renderTvQuizV18() {
  const qs = tvMedDataV18.quizzes || []
  if (!qs.length) return
  const item = qs[tvQuizIdxV18 % qs.length]
  document.getElementById('tv-quiz-topic').textContent = `📚 Med Snack · ${item.topic || 'Clinical Quiz'}`
  document.getElementById('tv-quiz-q').textContent = item.q
  const fb = document.getElementById('tv-quiz-feedback')
  fb.classList.add('hidden')
  const optsEl = document.getElementById('tv-quiz-opts')
  optsEl.innerHTML = (item.opts || []).map((o, idx) => `<button type="button" class="btn" data-tvq-opt="${idx}" style="width:100%;text-align:left;padding:9px 11px;font-size:12.5px;">${String.fromCharCode(65 + idx)}. ${escapeHtml(o)}</button>`).join('')
  optsEl.querySelectorAll('[data-tvq-opt]').forEach((btn) => {
    btn.onclick = async () => {
      const picked = Number(btn.dataset.tvqOpt)
      const ok = picked === Number(item.ans)
      fb.classList.remove('hidden')
      fb.style.background = ok ? '#ecfdf5' : '#fef2f2'
      fb.style.border = ok ? '1.5px solid #10b981' : '1.5px solid #ef4444'
      fb.textContent = (ok ? '✅ ' : '❌ ') + item.exp
      if (ok) {
        playDingDong([523, 659, 784])
        const r = await fetch('/api/tv/quiz-reward', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, quizId: item.id, answerIdx: picked }),
        }).catch(() => null)
        const d = r ? await r.json().catch(() => ({})) : {}
        if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
        if (d.xpAdded > 0) showToast(`📺 +${d.xpAdded} XP (Med Snack Quiz)!`, 2600)
      }
    }
  })
}

function renderTvCardV18() {
  const cs = tvMedDataV18.cards || []
  if (!cs.length) return
  const c = cs[tvCardIdxV18 % cs.length]
  document.getElementById('tv-fc-badge').textContent = `🃏 ${c.system} · ${(tvCardIdxV18 % cs.length) + 1}/${cs.length} (${c.source || 'Med Snack'})`
  document.getElementById('tv-fc-text').textContent = tvCardFlippedV18 ? c.back : c.front
  document.getElementById('tv-fc-hint').textContent = tvCardFlippedV18
    ? (uiLang === 'vi' ? 'Chạm để lật lại câu hỏi ↻' : 'Tap to flip back ↻')
    : (uiLang === 'vi' ? 'Chạm vào thẻ để xem giải thích ↻' : 'Tap card to reveal answer ↻')
}

function setTvTabV18(tab) {
  ;['quiz', 'cards', 'organ'].forEach((k) => {
    document.getElementById(`tv-tab-${k}`)?.classList.toggle('active', k === tab)
    document.getElementById(`tv-pane-${k}`)?.classList.toggle('hidden', k !== tab)
  })
  if (tab === 'organ') setTimeout(() => initOrSetTvOrganV18(tvOrganStateV18.active), 60)
}

async function openMedSnackTvModalV18() {
  document.getElementById('modal-medsnack-tv').classList.remove('hidden')
  const r = await fetch(`/api/tv/medsnack?lang=${uiLang}`).catch(() => null)
  if (r && r.ok) {
    const d = await r.json().catch(() => ({}))
    if (Array.isArray(d.cards)) tvMedDataV18.cards = d.cards
    if (Array.isArray(d.quizzes)) tvMedDataV18.quizzes = d.quizzes
  }
  tvCardFlippedV18 = false
  renderTvQuizV18()
  renderTvCardV18()
  setTvTabV18('quiz')
}

document.getElementById('btn-close-tv').onclick = () => document.getElementById('modal-medsnack-tv').classList.add('hidden')
document.getElementById('tv-tab-quiz').onclick = () => setTvTabV18('quiz')
document.getElementById('tv-tab-cards').onclick = () => setTvTabV18('cards')
document.getElementById('tv-tab-organ').onclick = () => setTvTabV18('organ')
document.getElementById('btn-tv-next-quiz').onclick = () => { tvQuizIdxV18 += 1; renderTvQuizV18() }
document.getElementById('tv-flashcard').onclick = () => { tvCardFlippedV18 = !tvCardFlippedV18; renderTvCardV18() }
document.getElementById('btn-tv-fc-flip').onclick = () => { tvCardFlippedV18 = !tvCardFlippedV18; renderTvCardV18() }
document.getElementById('btn-tv-fc-next').onclick = () => { tvCardIdxV18 += 1; tvCardFlippedV18 = false; renderTvCardV18() }
document.getElementById('btn-tv-fc-prev').onclick = () => { tvCardIdxV18 = Math.max(0, tvCardIdxV18 - 1); tvCardFlippedV18 = false; renderTvCardV18() }
document.querySelectorAll('#tv-organ-pills [data-organ]').forEach((b) => {
  b.onclick = () => initOrSetTvOrganV18(b.dataset.organ)
})
document.getElementById('btn-tv-organ-spin').onclick = () => {
  tvOrganStateV18.autoSpin = !tvOrganStateV18.autoSpin
  document.getElementById('btn-tv-organ-spin').textContent = tvOrganStateV18.autoSpin ? '🔄 Spinning' : '⏸ Paused'
}

// Wire Cinema Seat, Free Popcorn (Lv.4 VIP!), and Med Snack TV into handleInteract!
const _origHandleInteractV18 = handleInteract
handleInteract = function (kind, deptId = null, extra = {}) {
  if (kind === 'medsnack_tv') { void openMedSnackTvModalV18(); return }
  if (kind === 'cinema_seat') {
    const _canCin = (playerProfile?.level || 1) >= 4 || Boolean(playerProfile?.cinemaPassActive) || Number(playerProfile?.inventory?.cinema_pass || 0) > 0
    if (!_canCin) { showToast(t('cinemaLockedToast'), 4000); return }
    if ((playerProfile?.level || 1) < 4 && !playerProfile?.cinemaPassActive) {
      void fetch('/api/cinema/enter', { method: 'POST', headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname }) }).then((r) => r.ok ? r.json() : null).then((d) => { if (d?.profile) applyPlayerProfile(d.profile) }).catch(() => {})
    }
    clickTarget = null
    me.group.position.set(Number(extra?.seatX || -39.6), 0.22, Number(extra?.seatZ || 1.0))
    me.group.rotation.y = -Math.PI / 2
    playerEatingUntilV17 = performance.now() + 5000
    playDingDong([440, 587])
    showToast(t('cinemaSitToast'), 4200)
    return
  }
  if (kind === 'cinema_popcorn') {
    const _hasVoucher = Number(playerProfile?.inventory?.popcorn_voucher || 0) > 0
    const _canCinP = _hasVoucher || (playerProfile?.level || 1) >= 4 || Boolean(playerProfile?.cinemaPassActive) || Number(playerProfile?.inventory?.cinema_pass || 0) > 0
    if (!_canCinP) {
      showToast(uiLang === 'vi' ? '🍿 Vẫy chào hoặc mời bạn bè để nhận Phiếu Bắp Nước Miễn Phí!' : '🍿 Say Hi or invite a friend to earn a Free Popcorn & Drink Voucher (or reach Lv.4)!', 3800)
      return
    }
    void fetch('/api/cinema/popcorn', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname }),
    }).then((r) => r.ok ? r.json() : null).then((d) => {
      if (d?.profile) applyPlayerProfile(d.profile, d.leveledUp)
      setAvatarCarry(me, 'food')
      playDingDong([523, 659, 784])
      showAvatarShout(me, uiLang === 'vi' ? '🍿🥤 Đã đổi Bắp Rang & Nước VIP miễn phí!' : '🍿🥤 Got Free VIP Popcorn & Drink!', '', 3400)
      const extraMsg = d?.usedVoucher
        ? (uiLang === 'vi' ? `🍿 Đã dùng 1 Phiếu Bắp Nước! +${d.xpAdded || 10} XP · +15 🪙` : `🍿 Redeemed 1 Free Popcorn Voucher! +${d.xpAdded || 10} XP · +15 🪙`)
        : (uiLang === 'vi' ? `🍿 Bắp Rang & Nước VIP miễn phí!${d?.xpAdded ? ` +${d.xpAdded} XP` : ''}` : `🍿 Free VIP Popcorn & Drink!${d?.xpAdded ? ` +${d.xpAdded} XP` : ''}`)
      showToast(extraMsg, 4000)
    }).catch(() => {})
    return
  }
  return _origHandleInteractV18(kind, deptId, extra)
}

// Sync Lv.4 Cinema Rope Visual whenever profile updates
const _origApplyProfV18 = applyPlayerProfile
applyPlayerProfile = function (prof, announceLevelUp = false) {
  _origApplyProfV18(prof, announceLevelUp)
  const _lvlNow = Number(playerProfile?.level || 1)
  const _hasCinP = Boolean(playerProfile?.cinemaPassActive) || Number(playerProfile?.inventory?.cinema_pass || 0) > 0
  if (typeof world.setCinemaUnlockedVisual === 'function') {
    world.setCinemaUnlockedVisual(_lvlNow >= 4 || _hasCinP)
  }
  if (typeof world.setPlayerLevelVisual === 'function') {
    world.setPlayerLevelVisual(_lvlNow, false, _hasCinP)
  }
}
if (typeof world.setCinemaUnlockedVisual === 'function') {
  world.setCinemaUnlockedVisual(Number(playerProfile?.level || 1) >= 4)
}


// =========================================================================
// V19 MASTER ENGINE
// =========================================================================

let marketCatalogV19 = []
let activeMarketCatV19 = 'all'
let fullMapFloorV19 = 1

const _origApplyProfV19 = applyPlayerProfile
applyPlayerProfile = function (prof, announceLevelUp = false) {
  _origApplyProfV19(prof, announceLevelUp)
  const coins = Math.max(0, Math.round(Number(playerProfile?.coins ?? 40)))
  const coinChip = document.getElementById('hud-coins')
  if (coinChip) coinChip.textContent = `🪙 ${coins}`

  if (typeof setAvatarCosmetics === 'function') {
    setAvatarCosmetics(me, {
      labCoat: Boolean(playerProfile?.equippedLabCoat),
      starCrown: Boolean(playerProfile?.hasStarCrown),
      baseColor: session.color || '#e85d56',
    })
    if (typeof wearingUniformV23 !== 'undefined' && wearingUniformV23 && typeof setAvatarUniform === 'function') {
      setAvatarUniform(me, true, selectedColor)
    }
  }

  const activeDels = Array.isArray(playerProfile?.activeDeliveries) ? playerProfile.activeDeliveries : []
  if (activeDels.length > 0) {
    const cap = Number(playerProfile?.trayCapacity || 1)
    const bedList = activeDels.map((d) => `#${d.bed}`).join(', ')
    const isVi = uiLang === 'vi'
    setCarryingTask({
      type: 'food',
      beds: activeDels.map((d) => Number(d.bed)),
      bed: Number(activeDels[0].bed),
      label: isVi
        ? `🛒 Khay (${activeDels.length}/${cap}): Giao Giường ${bedList}`
        : `🛒 Tray (${activeDels.length}/${cap}): Deliver Bed ${bedList}`,
    })
  } else if (carryingTask?.type === 'food') {
    setCarryingTask(null)
  }

  if (typeof world.setCinemaUnlockedVisual === 'function') {
    const canCin = Number(playerProfile?.level || 1) >= 4 || Number(playerProfile?.inventory?.cinema_pass || 0) > 0
    world.setCinemaUnlockedVisual(canCin)
  }
}

document.getElementById('btn-drop-carry').onclick = async () => {
  if (carryingTask?.type === 'food') {
    const r = await fetch('/api/canteen/cancel-mission', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname }),
    }).catch(() => null)
    const d = r ? await r.json().catch(() => ({})) : {}
    if (d.profile) applyPlayerProfile(d.profile, false)
    setCarryingTask(null)
    showToast(t('refundToast', { coins: Number(d.refundedCoins || 0) }), 3600)
    return
  }
  setCarryingTask(null)
}

const _origSitCanteenV19 = sitAtCanteenTableV16
sitAtCanteenTableV16 = function (tableId, seatX, seatZ, tableX, tableZ) {
  if (carryingTask && (carryingTask.type === 'food' || carryingTask.type === 'drink')) {
    showToast(t('mustFinishOrderToast'), 4200)
    return
  }
  _origSitCanteenV19(tableId, seatX, seatZ, tableX, tableZ)
}

const _origOpenCanteenV19 = openCanteenModal
openCanteenModal = function (preselectGuestId = '') {
  _origOpenCanteenV19(preselectGuestId)
  const isVi = uiLang === 'vi'
  const myCoins = Math.round(Number(playerProfile?.coins ?? 40))
  const lvl = Number(playerProfile?.level || 1)
  const cap = Number(playerProfile?.trayCapacity || 1)
  const activeDels = Array.isArray(playerProfile?.activeDeliveries) ? playerProfile.activeDeliveries : []
  const ordersEl = document.getElementById('canteen-orders-list')
  if (!ordersEl) return

  document.querySelectorAll('#modal-canteen button').forEach((b) => {
    if (b.textContent.includes('XP') && (b.dataset.dineDish || b.dataset.treatDish)) {
      b.textContent = b.textContent.replace(/XP/g, '🪙')
    }
  })

  // [V26_1B2_UNLOCK_CANTEEN_V19]

  const cd = playerProfile?.cooldowns || {}
  const tripsLeft = cd.foodTripsLeft ?? 3
  const headerBar = `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:10px;background:#eef9f7;border:1px solid #99f6e4;margin-bottom:6px;font-size:11.5px;font-weight:800;color:#0f766e;">
      <span>🛒 ${isVi ? `Khay: ${activeDels.length}/${cap} ngăn · Ca còn lại: ${tripsLeft}/3` : `Tray: ${activeDels.length}/${cap} slots · Shifts left: ${tripsLeft}/3`}</span>
      ${activeDels.length > 0 ? `<button type="button" id="btn-canteen-cancel-all" class="btn btn-danger" style="padding:3px 8px;font-size:11px;">✕ ${isVi ? 'Hủy & Hoàn Xu' : 'Cancel & Refund'}</button>` : `<button type="button" id="btn-canteen-open-shop" class="btn btn-amber" style="padding:3px 8px;font-size:11px;">🏪 ${isVi ? 'Nâng Khay' : 'Upgrade Tray'}</button>`}
    </div>
  `

  ordersEl.innerHTML = headerBar + wardBeds.map((b) => {
    const fo = b.foodOrder
    if (!fo) return ''
    const prep = Number(fo.prepCostCoins ?? fo.prepCostXp ?? 10)
    const xpRew = Number(fo.xpReward ?? 25)
    const coinRew = Math.round(Number(fo.coinReward ?? 38) * (1 + Number(playerProfile?.trayCoinBonus || 0)))
    const alreadyOnTray = activeDels.some((d) => Number(d.bed) === b.bed)
    const trayFull = activeDels.length >= cap
    const canPick = !alreadyOnTray && !trayFull && myCoins >= prep && (activeDels.length > 0 || tripsLeft > 0)
    const dishesStr = (fo.items || []).map((i) => `${i.icon} ${isVi ? i.nameVi : i.nameEn}`).join(' + ')
    return `
      <div class="ward-order-row" style="${alreadyOnTray ? 'border-color:#10b981;background:#f0fdf4;' : ''}">
        <div style="flex:1;">
          <strong style="font-size:12.5px;">🛏️ ${isVi ? 'Giường' : 'Bed'} #${b.bed} · ${escapeHtml(b.nickname)} (❤️ ${b.hp ?? 50}%)</strong>
          <div style="font-size:11px;font-weight:800;margin-top:2px;color:#1d4e4a;">
            ${isVi ? `Cọc -${prep} 🪙 → +${xpRew} XP & +${coinRew} 🪙` : `Deposit -${prep} 🪙 → +${xpRew} XP & +${coinRew} 🪙`}
          </div>
          <div style="font-size:11px;color:var(--muted);">${escapeHtml(dishesStr)}</div>
        </div>
        <button type="button" class="btn ${alreadyOnTray ? 'btn-amber' : canPick ? 'btn-teal' : ''}" data-v19-mbed="${b.bed}" ${canPick ? '' : 'disabled'} style="padding:6px 10px;font-size:11.5px;white-space:nowrap;">
          ${alreadyOnTray ? (isVi ? '✅ Trên khay' : '✅ On Tray') : trayFull ? (isVi ? 'Khay đầy' : 'Tray Full') : (isVi ? `Nhận (-${prep} 🪙)` : `Load (-${prep} 🪙)`)}
        </button>
      </div>
    `
  }).join('')

  const cancelBtn = document.getElementById('btn-canteen-cancel-all')
  if (cancelBtn) cancelBtn.onclick = () => { document.getElementById('btn-drop-carry').click(); setTimeout(() => openCanteenModal(), 300) }
  const shopBtn = document.getElementById('btn-canteen-open-shop')
  if (shopBtn) shopBtn.onclick = () => { document.getElementById('modal-canteen').classList.add('hidden'); openMarketModalV19('tray') }

  ordersEl.querySelectorAll('[data-v19-mbed]').forEach((btn) => {
    btn.onclick = async () => {
      const bed = Number(btn.dataset.v19Mbed)
      const r = await fetch('/api/canteen/pickup-mission', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, bed }),
      }).catch(() => null)
      const d = r ? await r.json().catch(() => ({})) : {}
      if (!r || !r.ok) { showToast(d.error || t('trayFullToast'), 3800); return }
      if (d.profile) applyPlayerProfile(d.profile, false)
      playDingDong([523, 659])
      const loaded = (d.activeDeliveries || []).length
      const maxCap = Number(d.trayCapacity || 1)
      showToast(isVi
        ? `🛒 Đã xếp Giường #${bed} lên khay (${loaded}/${maxCap})! Cọc -${d.prepCostCoins} 🪙.`
        : `🛒 Loaded Bed #${bed} onto tray (${loaded}/${maxCap})! Deposit -${d.prepCostCoins} 🪙.`, 3600)
      if (loaded >= maxCap) document.getElementById('modal-canteen').classList.add('hidden')
      else openCanteenModal()
    }
  })
}

const _origOpenBedV19 = openWardBedModal
openWardBedModal = function (bedNum) {
  _origOpenBedV19(bedNum)
  const actWrap = document.getElementById('bed-modal-actions')
  if (!actWrap) return
  const isVi = uiLang === 'vi'
  const b = wardBeds.find((x) => x.bed === bedNum) || { bed: bedNum, nickname: `Bed #${bedNum}`, color: '#5b8fb9' }
  const activeDels = Array.isArray(playerProfile?.activeDeliveries) ? playerProfile.activeDeliveries : []
  const myOrder = activeDels.find((d) => Number(d.bed) === bedNum)

  if (myOrder && !actWrap.querySelector('[data-v19-del-food]')) {
    const btn = document.createElement('button')
    btn.className = 'btn btn-teal'
    btn.dataset.v19DelFood = String(bedNum)
    btn.style.cssText = 'width:100%;padding:11px;font-size:13.5px;'
    btn.textContent = isVi
      ? `🍽️ Giao Khay Căn Tin Cho Giường #${bedNum} (+${myOrder.xpReward} XP · +${myOrder.coinReward} 🪙)`
      : `🍽️ Deliver Meal to Bed #${bedNum} (+${myOrder.xpReward} XP · +${myOrder.coinReward} 🪙)`
    btn.onclick = async () => {
      const r = await fetch('/api/canteen/deliver-food', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, bed: bedNum }),
      }).catch(() => null)
      const d = r ? await r.json().catch(() => ({})) : {}
      if (!r || !r.ok) { showToast(d.error || 'Delivery error', 3600); return }
      document.getElementById('modal-ward-bed').classList.add('hidden')
      playDingDong([587, 784, 987])
      if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
      if (typeof world.triggerWardBedAction === 'function') {
        if (d.heal?.discharged) {
          world.triggerWardBedAction(bedNum, 'discharge', b.nickname, b.color)
          showToast(t('dischargeToast', { bed: bedNum, name: b.nickname }), 5200)
        } else {
          world.triggerWardBedAction(bedNum, 'eat', b.nickname, b.color)
          showToast(`🍽️ +${d.xpAdded} XP · +${d.coinsAdded || 0} 🪙 (❤️ ${d.heal?.newHp || 90}% HP)`, 4200)
        }
      }
      void fetchWardState()
    }
    actWrap.prepend(btn)
  }

  const soupQty = Number(playerProfile?.inventory?.recovery_soup || 0)
  if (soupQty > 0) {
    const sBtn = document.createElement('button')
    sBtn.className = 'btn btn-amber'
    sBtn.style.cssText = 'width:100%;padding:10px;font-size:12.5px;'
    sBtn.textContent = isVi ? `🍲 Tặng Hộp Súp Hồi Phục (+50% HP · còn ${soupQty})` : `🍲 Give Recovery Soup (+50% HP · ${soupQty} left)`
    sBtn.onclick = async () => {
      const r = await fetch('/api/market/use-gift', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, itemId: 'recovery_soup', bed: bedNum }),
      }).catch(() => null)
      const d = r ? await r.json().catch(() => ({})) : {}
      if (!r || !r.ok) { showToast(d.error || 'Error'); return }
      document.getElementById('modal-ward-bed').classList.add('hidden')
      if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
      if (d.heal?.discharged) {
        world.triggerWardBedAction(bedNum, 'discharge', b.nickname, b.color)
        showToast(t('dischargeToast', { bed: bedNum, name: b.nickname }), 5200)
      } else {
        world.triggerWardBedAction(bedNum, 'eat', b.nickname, b.color)
        showToast(`🍲 +50% HP! +${d.xpAdded} XP · +${d.coinsAdded} 🪙`, 4000)
      }
      void fetchWardState()
    }
    actWrap.appendChild(sBtn)
  }
}

const _origOpenNurseV19 = openNurseGuideCard
openNurseGuideCard = function () {
  _origOpenNurseV19()
  const gridEl = document.getElementById('nurse-card-actions')
  if (!gridEl) return
  const isVi = uiLang === 'vi'
  const toggleBtn = document.createElement('button')
  toggleBtn.type = 'button'
  toggleBtn.className = nurseHelpEnabled ? 'btn btn-danger' : 'btn btn-teal'
  toggleBtn.style.cssText = 'grid-column:1/-1;padding:9px 10px;font-size:12.5px;'
  toggleBtn.textContent = nurseHelpEnabled
    ? (isVi ? '👋 Xua Tay Đuổi Y Tá Mei (Đi dạo 1 mình)' : '👋 Shoo Nurse Mei Away (Explore Solo)')
    : (isVi ? '👋 Vẫy Tay Gọi Y Tá Mei Quay Lại!' : '👋 Wave Nurse Mei Back!')
  toggleBtn.onclick = () => {
    if (nurseHelpEnabled) shooNurseAwayTsundere()
    else waveNurseBackTsundere()
  }
  gridEl.prepend(toggleBtn)

  const flowerQty = Number(playerProfile?.inventory?.sunflower_bouquet || 0)
  if (flowerQty > 0) {
    const flBtn = document.createElement('button')
    flBtn.type = 'button'
    flBtn.className = 'btn btn-amber'
    flBtn.style.cssText = 'grid-column:1/-1;padding:8px 10px;font-size:12px;'
    flBtn.textContent = isVi ? `💐 Tặng Hoa Hướng Dương cho Mei (còn ${flowerQty})` : `💐 Gift Sunflower Bouquet to Mei (${flowerQty} left)`
    flBtn.onclick = async () => {
      const r = await fetch('/api/market/use-gift', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, itemId: 'sunflower_bouquet', targetId: 'nurse-mei' }),
      }).catch(() => null)
      const d = r ? await r.json().catch(() => ({})) : {}
      if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
      document.getElementById('nurse-guide-card').classList.add('hidden')
      playDingDong([523, 659, 784])
      showAvatarShout(companionNurse, uiLang === 'vi' ? '😳💐 Ê tự nhiên tặng hoa tui... c-cảm ơn nha!' : '😳💐 H-hey! Sunflowers for me?! Th-thank you!', '', 4500)
      showToast(t('flowerNurseToast'), 4500)
    }
    gridEl.appendChild(flBtn)
  }
}

async function openMarketModalV19(cat = 'all') {
  activeMarketCatV19 = cat
  document.getElementById('modal-market-v19').classList.remove('hidden')
  const r = await fetch(`/api/market/items?playerId=${encodeURIComponent(session.playerId)}`).catch(() => null)
  if (r && r.ok) {
    const d = await r.json().catch(() => ({}))
    if (Array.isArray(d.items)) marketCatalogV19 = d.items
    if (d.profile) applyPlayerProfile(d.profile, false)
  }
  renderMarketGridV19()
}

function renderMarketGridV19() {
  const isVi = uiLang === 'vi'
  const coins = Math.round(Number(playerProfile?.coins ?? 40))
  const lvl = Number(playerProfile?.level || 1)
  const inv = playerProfile?.inventory || {}
  const eqTray = playerProfile?.equippedTray || 'tray_plastic_1'
  const cap = Number(playerProfile?.trayCapacity || 1)

  document.getElementById('market-balance-line').textContent = `🪙 ${coins} Sunny Coins · ⭐ Lv.${lvl}`
  document.getElementById('market-tray-line').textContent = isVi ? `🛒 Khay hiện tại: ${cap} ngăn` : `🛒 Active Tray: ${cap} slot(s)`
  document.querySelectorAll('#market-tabs [data-mcat]').forEach((b) => b.classList.toggle('active', b.dataset.mcat === activeMarketCatV19))

  const list = activeMarketCatV19 === 'all' ? marketCatalogV19 : marketCatalogV19.filter((i) => i.group === activeMarketCatV19)
  const grid = document.getElementById('market-grid')
  grid.innerHTML = list.map((it) => {
    const ownedQty = Number(inv[it.id] || 0)
    const isOwnedPerm = !it.consumable && ownedQty > 0
    const isEquipped = (it.group === 'tray' && eqTray === it.id) || (it.id === 'cos_labcoat' && playerProfile?.equippedLabCoat)
    const lvlLocked = lvl < it.minLevel
    const canAfford = coins >= it.price
    let btnLabel = ''
    let btnCls = 'btn-teal'
    let disabled = false
    if (lvlLocked) {
      btnLabel = `🔒 Lv.${it.minLevel}`
      btnCls = ''
      disabled = true
    } else if (isOwnedPerm) {
      if (it.group === 'tray' || it.id === 'cos_labcoat') {
        btnLabel = isEquipped ? (isVi ? '✅ Đang dùng' : '✅ Equipped') : (isVi ? 'Trang bị' : 'Equip')
        btnCls = isEquipped ? '' : 'btn-amber'
        disabled = isEquipped && it.group === 'tray'
      } else {
        btnLabel = isVi ? '✅ Đã sở hữu' : '✅ Owned'
        btnCls = ''
        disabled = true
      }
    } else {
      btnLabel = it.price === 0 ? (isVi ? 'Miễn phí' : 'Free') : (isVi ? `Mua · ${it.price} 🪙` : `Buy · ${it.price} 🪙`)
      if (!canAfford) { btnCls = ''; disabled = true }
    }
    return `
      <div class="market-item-card ${isOwnedPerm ? 'owned' : ''}">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:4px;">
            <strong style="font-size:12.5px;">${it.icon} ${escapeHtml(isVi ? it.nameVi : it.nameEn)}</strong>
            ${it.consumable && ownedQty > 0 ? `<span class="cd-badge done">x${ownedQty}</span>` : ''}
          </div>
          <div style="font-size:11px;color:var(--muted);line-height:1.35;margin-top:3px;">${escapeHtml(isVi ? it.descVi : it.descEn)}</div>
        </div>
        <button type="button" class="btn ${btnCls}" data-mk-act="${isOwnedPerm ? 'equip' : 'buy'}" data-mk-id="${it.id}" ${disabled ? 'disabled' : ''} style="width:100%;padding:7px;font-size:11.5px;">${btnLabel}</button>
      </div>
    `
  }).join('')

  grid.querySelectorAll('[data-mk-id]').forEach((btn) => {
    btn.onclick = async () => {
      const act = btn.dataset.mkAct
      const itemId = btn.dataset.mkId
      const url = act === 'equip' ? '/api/market/equip' : '/api/market/buy'
      const r = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, itemId }),
      }).catch(() => null)
      const d = r ? await r.json().catch(() => ({})) : {}
      if (!r || !r.ok) { showToast(d.error || 'Cannot purchase right now', 3400); return }
      if (d.profile) applyPlayerProfile(d.profile, false)
      playDingDong([523, 659, 784])
      renderMarketGridV19()
    }
  })
}

document.getElementById('btn-open-market').onclick = () => void openMarketModalV19('all')
document.getElementById('hud-coins').onclick = () => void openMarketModalV19('all')
document.getElementById('btn-close-market').onclick = () => document.getElementById('modal-market-v19').classList.add('hidden')
document.querySelectorAll('#market-tabs [data-mcat]').forEach((b) => {
  b.onclick = () => { activeMarketCatV19 = b.dataset.mcat; renderMarketGridV19() }
})

const _origHandleInteractV19 = handleInteract
handleInteract = function (kind, deptId = null, extra = {}) {
  if (kind === 'market_shop') { void openMarketModalV19('all'); return }
  if (kind === 'kid_npc' || kind === 'kids_zone') {
    const kidName = extra?.kidName || 'Mimi'
    const candyQty = Number(playerProfile?.inventory?.candy_pack || 0)
    const balQty = Number(playerProfile?.inventory?.balloon_pack || 0)
    if (candyQty > 0) {
      void (async () => {
        const r = await fetch('/api/market/use-gift', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, itemId: 'candy_pack', targetId: kidName }),
        }).catch(() => null)
        const d = r ? await r.json().catch(() => ({})) : {}
        if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
        playDingDong([587, 784, 987])
        if (typeof world.triggerKidCelebrate === 'function') world.triggerKidCelebrate(kidName)
        showAvatarShout(me, uiLang === 'vi' ? `🍬 Tặng kẹo cho ${kidName}!` : `🍬 Fruit candy for ${kidName}!`, '', 2800)
        const bTxt = d.bonusLoot ? (uiLang === 'vi' ? ` · ${d.bonusLoot.labelVi}` : ` · ${d.bonusLoot.labelEn}`) : ''
        showToast(t('candyGivenToast', { kid: kidName, xp: d.xpAdded || 0, coins: d.coinsAdded || 0 }) + bTxt, 4200)
      })()
      return
    }
    if (balQty > 0) {
      void (async () => {
        const r = await fetch('/api/market/use-gift', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, itemId: 'balloon_pack', targetId: kidName }),
        }).catch(() => null)
        const d = r ? await r.json().catch(() => ({})) : {}
        if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
        playDingDong([523, 659, 784])
        if (typeof world.triggerKidCelebrate === 'function') world.triggerKidCelebrate(kidName)
        showAvatarShout(me, `🎈 ${kidName}!`, '', 2600)
        const bTxt = d.bonusLoot ? (uiLang === 'vi' ? ` · ${d.bonusLoot.labelVi}` : ` · ${d.bonusLoot.labelEn}`) : ''
        showToast((uiLang === 'vi' ? `🎈 Bé ${kidName} nhảy cẫng lên mừng! +${d.xpAdded || 12} XP · +${d.coinsAdded || 15} 🪙` : `🎈 ${kidName} jumped for joy! +${d.xpAdded || 12} XP · +${d.coinsAdded || 15} 🪙`) + bTxt, 4000)
      })()
      return
    }
    playDingDong([523, 659])
    showAvatarShout(me, uiLang === 'vi' ? '🎡 Khu Trẻ Em 16 trò vui quá!' : '🎡 16-Ride Kids Wonderland!', '', 2600)
    showToast(uiLang === 'vi' ? '🎡 Khu Vui Chơi Trẻ Em! Ghé 🏪 Chợ mua 🍬 Kẹo hoặc 🎈 Bóng Bay phát cho các bé để nhận +12 XP!' : '🎡 Kids Wonderland! Buy 🍬 Candy or 🎈 Balloons at 🏪 Market to gift kids for +12 XP!', 4200)
    return
  }
  return _origHandleInteractV19(kind, deptId, extra)
}

const _origOpenPetV19 = openRooftopPetModal
openRooftopPetModal = function (petId) {
  _origOpenPetV19(petId)
  const acts = document.getElementById('pet-modal-actions')
  if (!acts) return
  acts.querySelectorAll('.v19-pet-treat-btn').forEach((el) => el.remove())
  const pet = ROOFTOP_PETS_8.find((p) => p.id === petId)
  if (!pet) return
  const isCat = pet.species === 'cat'
  const itemId = isCat ? 'pet_pate' : 'pet_bone'
  const qty = Number(playerProfile?.inventory?.[itemId] || 0)
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = (qty > 0 ? 'btn btn-amber' : 'btn') + ' v19-pet-treat-btn'
  btn.style.cssText = 'width:100%;padding:9px;font-size:12.5px;'
  btn.textContent = qty > 0
    ? (uiLang === 'vi' ? (isCat ? `🐟 Cho ăn Pate Cá Hồi (+15 XP · còn ${qty})` : `🦴 Cho gặm Xương Dinh Dưỡng (+15 XP · còn ${qty})`) : (isCat ? `🐟 Feed Salmon Pate (+15 XP · ${qty} left)` : `🦴 Give Dog Bone (+15 XP · ${qty} left)`))
    : (uiLang === 'vi' ? (isCat ? '🏪 Mua 🐟 Pate Cá Hồi ở Chợ (40 🪙)' : '🏪 Mua 🦴 Xương Gặm ở Chợ (40 🪙)') : (isCat ? '🏪 Buy 🐟 Salmon Pate at Market (40 🪙)' : '🏪 Buy 🦴 Dog Bone at Market (40 🪙)'))
  btn.onclick = async () => {
    if (qty <= 0) { document.getElementById('modal-rooftop-pet').classList.add('hidden'); openMarketModalV19('gift'); return }
    const r = await fetch('/api/market/use-gift', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, itemId, targetId: petId }),
    }).catch(() => null)
    const d = r ? await r.json().catch(() => ({})) : {}
    if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
    document.getElementById('modal-rooftop-pet').classList.add('hidden')
    playDingDong([587, 784, 987])
    showToast(`${isCat ? '🐟' : '🦴'} ${pet.name} loved the treat! +${d.xpAdded || 0} XP · +${d.coinsAdded || 0} 🪙`, 3800)
  }
  acts.appendChild(btn)
}

const TV_QUIZ_SVGS_V19 = {
  heart: '<svg width="170" height="84" viewBox="0 0 170 84"><rect width="170" height="84" rx="10" fill="#0f172a"/><path d="M85 68 C58 48 48 30 62 20 C72 13 82 22 85 28 C88 22 98 13 108 20 C122 30 112 48 85 68Z" fill="#ef4444"/><path d="M85 28 L85 64" stroke="#fecaca" stroke-width="2" stroke-dasharray="3 2"/><circle cx="75" cy="40" r="4" fill="#fde047"/><text x="12" y="20" fill="#fde047" font-size="10" font-weight="bold">Mitral Valve</text><text x="115" y="72" fill="#93c5fd" font-size="9">LV / LA</text></svg>',
  brain: '<svg width="170" height="84" viewBox="0 0 170 84"><rect width="170" height="84" rx="10" fill="#1e1b4b"/><ellipse cx="75" cy="40" rx="26" ry="22" fill="#f472b6"/><ellipse cx="98" cy="40" rx="26" ry="22" fill="#fb7185"/><path d="M70 30 Q85 40 72 52 M96 28 Q84 40 98 52" stroke="#fff1f2" stroke-width="2" fill="none"/><text x="10" y="74" fill="#fde047" font-size="10" font-weight="bold">F.A.S.T · Time = Brain</text></svg>',
  lungs: '<svg width="170" height="84" viewBox="0 0 170 84"><rect width="170" height="84" rx="10" fill="#0f172a"/><rect x="81" y="10" width="8" height="24" rx="3" fill="#e2e8f0"/><ellipse cx="64" cy="48" rx="19" ry="24" fill="#f9a8d4"/><ellipse cx="106" cy="48" rx="19" ry="24" fill="#f9a8d4"/><path d="M44 74 Q85 64 126 74" stroke="#38bdf8" stroke-width="3" fill="none"/><text x="10" y="20" fill="#7dd3fc" font-size="10" font-weight="bold">Diaphragm ↓ Inhale</text></svg>',
  stomach: '<svg width="170" height="84" viewBox="0 0 170 84"><rect width="170" height="84" rx="10" fill="#064e3b"/><path d="M72 14 L72 34 C54 44 62 72 96 66 C114 62 118 42 100 36 C92 34 86 24 86 14" fill="#fb923c" stroke="#fed7aa" stroke-width="2"/><text x="10" y="20" fill="#fde047" font-size="10" font-weight="bold">Vit C: Fe3+ → Fe2+</text></svg>',
}
const _origRenderTvQuizV19 = renderTvQuizV18
renderTvQuizV18 = function () {
  _origRenderTvQuizV19()
  const qs = tvMedDataV18.quizzes || []
  const item = qs[tvQuizIdxV18 % Math.max(1, qs.length)]
  const box = document.getElementById('tv-quiz-illus')
  if (box && item) box.innerHTML = TV_QUIZ_SVGS_V19[item.illus || 'heart'] || TV_QUIZ_SVGS_V19.heart
}

// [V26_1C_FAST_TRAVEL_EXACT_MAP_BOXES] Hitboxes 1:1 with drawn Full Map canvas + real 3D room warp targets!
const FAST_TRAVEL_ZONES_1F = [
  { id: 'gym', x1: -15, z1: -44, x2: 15, z2: -28, tx: 0, tz: -34, req: 1, fill: '#dcfce7', stroke: '#16a34a', full: '🏋️ Gym', fullVi: '🏋️ Phòng Gym', short: 'Gym' },
  { id: 'clinics', x1: -15, z1: -28, x2: 15, z2: -7, tx: 0, tz: -14, req: 1, fill: '#e0f2fe', stroke: '#0284c7', full: '🩺 5 Clinics', fullVi: '🩺 5 Phòng Khám', short: 'Clinics' },
  { id: 'lobby', x1: -15, z1: -7, x2: 15, z2: 10, tx: 0, tz: 3, req: 1, fill: '#fef9c3', stroke: '#ca8a04', full: '🏥 Lobby', fullVi: '🏥 Sảnh Chính', short: 'Lobby' },
  { id: 'er', x1: -15, z1: 10, x2: 15, z2: 27, tx: 0, tz: 18.5, req: 1, fill: '#fee2e2', stroke: '#dc2626', full: '🛏️ ER Ward', fullVi: '🛏️ Phòng Cấp Cứu', short: 'ER' },
  { id: 'canteen', x1: -15, z1: 27, x2: 15, z2: 44, tx: 0, tz: 34, req: 1, fill: '#ffedd5', stroke: '#f97316', full: '🍽️ Canteen', fullVi: '🍽️ Căn Tin', short: 'Canteen' },
  { id: 'park', x1: 15, z1: -14, x2: 42, z2: 24, tx: 26, tz: 3, req: 1, fill: '#d9f99d', stroke: '#65a30d', full: '🌳 Park', fullVi: '🌳 Công Viên', short: 'Park' },
  { id: 'maternity', x1: -34, z1: -44, x2: -15, z2: -12, tx: -84, tz: 22, req: 1, fill: '#fce7f3', stroke: '#db2777', full: '👶 Maternity', fullVi: '👶 Phòng Hộ Sinh', short: 'OB' },
  { id: 'kids', x1: -34, z1: -12, x2: -15, z2: 14, tx: -28, tz: -4, req: 1, fill: '#fdf4ff', stroke: '#c026d3', full: '🎡 Kids Zone', fullVi: '🎡 Khu Trẻ Em', short: 'Kids' },
  { id: 'cinema', x1: -49, z1: -12, x2: -34, z2: 14, tx: -53, tz: -6, req: 1, fill: '#312e81', stroke: '#fbbf24', full: '🎬 Cinema', fullVi: '🎬 Rạp Phim', short: '🎬', dark: true },
  { id: 'karaoke', x1: -74, z1: -12, x2: -49, z2: 20, tx: -53, tz: 31, req: 1, fill: '#581c87', stroke: '#e879f9', full: '🎤 Karaoke', fullVi: '🎤 Phòng Karaoke', short: '🎤', dark: true },
  { id: 'wc', x1: -25, z1: 14, x2: -15, z2: 23, tx: -25.5, tz: 31, req: 1, fill: '#bae6fd', stroke: '#0369a1', full: '🚻 Restroom', fullVi: '🚻 Nhà Vệ Sinh', short: 'WC' },
  { id: 'spa', x1: -49, z1: 14, x2: -25, z2: 44, tx: -84, tz: -22, req: 1, fill: '#ccfbf1', stroke: '#0d9488', full: '🛁 Spa', fullVi: '🛁 Khu Spa', short: 'Spa' },
]

function renderFloorPlanOnCanvasV19(canvas, floorNum, isFull = false) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const W = canvas.width, H = canvas.height
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, W, H)

  const minX = floorNum === 1 ? -102 : -17, maxX = floorNum === 1 ? 45 : 17
  const minZ = floorNum >= 3 ? -16 : -46, maxZ = floorNum === 1 ? 46 : 14
  const mx = (x) => ((x - minX) / (maxX - minX)) * (W - 14) + 7
  const mz = (z) => ((z - minZ) / (maxZ - minZ)) * (H - 14) + 7
  const myLvl = Number(playerProfile?.level || 1)
  const hasPass = Boolean(playerProfile?.cinemaPassActive) || Number(playerProfile?.inventory?.cinema_pass || 0) > 0

  const box = (x1, z1, x2, z2, fill, stroke, label = '', dark = false, locked = false) => {
    const rx = mx(x1), ry = mz(z1), rw = mx(x2) - rx, rh = mz(z2) - ry
    ctx.fillStyle = fill; ctx.fillRect(rx, ry, rw, rh)
    if (locked) { ctx.fillStyle = 'rgba(15,23,42,0.42)'; ctx.fillRect(rx, ry, rw, rh) }
    ctx.strokeStyle = stroke; ctx.lineWidth = isFull ? 1.8 : 1; ctx.strokeRect(rx, ry, rw, rh)
    if (label) {
      ctx.fillStyle = (dark || locked) ? '#fde047' : '#0f172a'
      ctx.font = isFull ? 'bold 9.5px sans-serif' : 'bold 6.5px sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(locked && isFull ? '🔒 ' + label : label, rx + rw / 2, ry + rh / 2, Math.max(20, rw - 4))
    }
  }

  if (floorNum === 1) {
    box(-71, -44, -65, 44, '#e2e8f0', '#94a3b8', '')
    box(-41, 10, -36, 35, '#e2e8f0', '#94a3b8', '')
    box(-65, 12, -41, 18, '#e2e8f0', '#94a3b8', '')
    FAST_TRAVEL_ZONES_1F.forEach((z) => {
      const locked = z.id === 'cinema' ? (myLvl < 4 && !hasPass) : myLvl < z.req
      box(z.x1, z.z1, z.x2, z.z2, z.fill, z.stroke, isFull ? z.full : z.short, Boolean(z.dark), locked)
    })
    MEDSNACK_TV_POSITIONS.filter((tv) => tv.floor === 1).forEach((tv) => {
      ctx.fillStyle = '#0d9488'
      ctx.fillRect(mx(tv.x) - 2.5, mz(tv.z) - 2.5, 5, 5)
    })
    if (playerProfile?.hasWalkie && (restroomStallsCache[1]?.dirty || restroomStallsCache[2]?.dirty)) {
      ctx.fillStyle = '#84cc16'
      ctx.beginPath(); ctx.arc(mx(-25.5), mz(30), isFull ? 6.5 : 4, 0, Math.PI * 2); ctx.fill()
    }
  } else if (floorNum === 2) {
    box(-15, -44, 15, -28, '#dbeafe', '#1d4ed8', '📸 X-Ray & CT Radiology')
    box(-15, -28, -3.6, -7, '#e0f2fe', '#0284c7', '🩸 Blood · 💊 Pharm · 🫀 ECG')
    box(3.6, -28, 15, -7, '#f0fdf4', '#16a34a', '🧘 Physio · 📚 Library')
    box(-15, -7, 15, 10, '#fef9c3', '#ca8a04', '🛗 2F Elevator & TV')
  } else if (floorNum === 3) {
    box(-14, -14, 14, 10, '#fef3c7', '#b45309', '🙏 3F Prayer Chapel · Say Amen!')
  } else {
    box(-14, -14, 14, 10, '#dcfce7', '#15803d', '🐾 4F Rooftop Rescue Pets (8)')
  }

  if (floorNum === currentFloor && me?.group) {
    const px = mx(me.group.position.x), pz = mz(me.group.position.z)
    ctx.fillStyle = '#ef4444'
    ctx.beginPath(); ctx.arc(px, pz, isFull ? 6.5 : 4.2, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke()
  }
}

setInterval(() => {
  const mini = document.getElementById('minimap-canvas')
  if (mini) {
    renderFloorPlanOnCanvasV19(mini, currentFloor, false)
    const cap = document.getElementById('minimap-cap')
    // [V26_1B2_MINIMAP_CAP_I18N]
    if (cap) cap.textContent = uiLang === 'vi' ? `🗺️ Bản Đồ ${currentFloor}F · Chạm` : `🗺️ ${currentFloor}F Map · Tap`
  }
  const fullModal = document.getElementById('modal-full-map')
  if (fullModal && !fullModal.classList.contains('hidden')) {
    renderFloorPlanOnCanvasV19(document.getElementById('full-map-canvas'), fullMapFloorV19, true)
  }
}, 260)

function openFullMapModalV19(fl = currentFloor) {
  fullMapFloorV19 = fl
  document.getElementById('modal-full-map').classList.remove('hidden')
  document.querySelectorAll('#modal-full-map [data-map-f]').forEach((b) => {
    b.className = Number(b.dataset.mapF) === fl ? 'btn btn-teal' : 'btn'
  })
  renderFloorPlanOnCanvasV19(document.getElementById('full-map-canvas'), fl, true)
  const isVi = uiLang === 'vi'
  document.getElementById('full-map-legend').innerHTML = isVi
    ? '🔴 <strong>Vị trí của bạn</strong> · 🟦 <strong>TV Med Snack (Quiz + 3D)</strong> · Đi theo <strong>vạch màu trên sàn</strong>: Xanh dương (Khu Trẻ Em &amp; WC) · Đỏ (Cấp Cứu) · Cam (Căn Tin) · Vàng (Chợ SunnyCare) · Xanh ngọc (Phòng Khám Kính &amp; Gym).'
    : '🔴 <strong>You are here</strong> · 🟦 <strong>Med Snack TVs (Quiz + 3D)</strong> · Follow the <strong>colored floor stripes</strong>: Blue (Kids &amp; WC) · Red (ER Ward) · Orange (Canteen) · Gold (Market) · Teal (Glass Clinics &amp; Gym).'
}

document.getElementById('minimap-wrap').onclick = () => openFullMapModalV19(currentFloor)
document.getElementById('btn-close-full-map').onclick = () => document.getElementById('modal-full-map').classList.add('hidden')
document.querySelectorAll('#modal-full-map [data-map-f]').forEach((b) => {
  b.onclick = () => openFullMapModalV19(Number(b.dataset.mapF))
})

function updateAccountChipV19() {
  const btn = document.getElementById('btn-open-account')
  if (!btn) return
  if (playerAccount) {
    btn.textContent = `👤 ${playerAccount.username}`
    btn.className = 'btn btn-teal'
  } else {
    const _gxp = Number(playerProfile?.careerXp ?? playerProfile?.xp ?? 0)
    btn.textContent = uiLang === 'vi' ? `👤 Khách (${_gxp} XP)` : `👤 Guest (${_gxp} XP)`
    btn.className = 'btn'
  }
}

async function loadPlayerMedicalHistoryV19() {
  const listEl = document.getElementById('pauth-history-list')
  if (!listEl) return
  listEl.innerHTML = '<div style="font-size:12px;color:var(--muted);">Loading history...</div>'
  const r = await fetch(`/api/player/${encodeURIComponent(session.playerId)}/history`, { headers: getPlayerAuthHeaders() }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  const items = Array.isArray(d.history) ? d.history : []
  if (!items.length) {
    listEl.innerHTML = `<div style="font-size:12px;color:var(--muted);padding:8px;background:#f8fafc;border-radius:10px;">${uiLang === 'vi' ? 'Chưa có lịch sử khám bệnh nào. Hãy tới Quầy Lễ Tân Check-In để lưu hồ sơ đầu tiên!' : 'No saved consultations yet. Check in at Reception to save your first clinical record!'}</div>`
    return
  }
  listEl.innerHTML = items.map((h) => `
    <div style="border:1px solid var(--line);border-radius:11px;padding:8px 10px;background:#fffdf9;font-size:11.5px;line-height:1.4;">
      <div style="display:flex;justify-content:space-between;font-weight:800;color:#0f766e;">
        <span>🩺 #${escapeHtml(h.ticketCode)} · ${escapeHtml(h.department || 'clinic')}</span>
        <span>${escapeHtml(String(h.createdAt || '').slice(0, 10))}</span>
      </div>
      <div style="margin-top:3px;"><strong>Symptoms:</strong> ${escapeHtml(String(h.symptoms || '').slice(0, 120))}</div>
      ${h.preliminaryDx ? `<div style="margin-top:2px;color:#1d4e4a;"><strong>Dx:</strong> ${escapeHtml(String(h.preliminaryDx).slice(0, 140))}</div>` : ''}
      ${h.labSummary ? `<div style="margin-top:2px;color:#92400e;"><strong>Lab:</strong> ${escapeHtml(String(h.labSummary).slice(0, 140))}</div>` : ''}
    </div>
  `).join('')
}

function openAccountModalV19() {
  document.getElementById('modal-player-auth').classList.remove('hidden')
  const isIn = Boolean(playerAccount)
  document.getElementById('pauth-logged-out').classList.toggle('hidden', isIn)
  if (!isIn) {
    const _pu = document.getElementById('pauth-user'); const _pp = document.getElementById('pauth-pass')
    if (_pu) _pu.value = ''; if (_pp) _pp.value = ''
  }
  document.getElementById('pauth-logged-in').classList.toggle('hidden', !isIn)
  if (isIn) {
    document.getElementById('pauth-summary').innerHTML = `
      <strong>✅ Logged in as @${escapeHtml(playerAccount.username)}</strong> (${escapeHtml(playerAccount.nickname)})<br/>
      ⭐ Lv.${playerProfile?.level || 1} · ${playerProfile?.xp || 0} XP · 🪙 ${playerProfile?.coins || 0} Sunny Coins
    `
    void loadPlayerMedicalHistoryV19()
  }
}

async function doPlayerAuthV19(mode) {
  const errEl = document.getElementById('pauth-err')
  errEl.classList.add('hidden')
  const username = document.getElementById('pauth-user').value.trim()
  const password = document.getElementById('pauth-pass').value
  const nickInput = document.getElementById('wel-nick')?.value?.trim()
  const r = await fetch(mode === 'register' ? '/api/player-auth/register' : '/api/player-auth/login', {
    method: 'POST', headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ username, password, nickname: nickInput || session.nickname || username, color: selectedColor, guestPlayerId: session.playerId, guestToken: guestSessionToken }),
  }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  if (!r || !r.ok) {
    errEl.textContent = d.error || 'Login failed'
    errEl.classList.remove('hidden')
    return
  }
  playerAuthToken = d.token
  playerAccount = d.account
  try { localStorage.setItem(PLAYER_AUTH_KEY, playerAuthToken) } catch {}
  session.playerId = d.account.playerId
  session.nickname = d.account.nickname
  session.color = d.account.color || session.color
  saveSession()
  if (d.profile) applyPlayerProfile(d.profile, false)
  updateAccountChipV19()
  document.getElementById('modal-player-auth').classList.add('hidden')
  document.getElementById('modal-welcome').classList.add('hidden')
  updateSpriteText(me.nameTag, session.ticketCode ? `#${session.ticketCode} ${session.nickname}` : session.nickname, 'rgba(255,255,255,0.95)', '#1f1a17')
  playDingDong([523, 659, 784])
  showToast(uiLang === 'vi' ? `✅ Đăng nhập thành công (@${d.account.username})! Toàn bộ XP, Xu & Lịch Sử đã được đồng bộ!` : `✅ Logged in (@${d.account.username})! XP, Coins & Medical History synced!`, 4200)
}

document.getElementById('btn-open-account').onclick = () => openAccountModalV19()
document.getElementById('btn-welcome-login').onclick = () => openAccountModalV19()
document.getElementById('btn-close-pauth').onclick = () => document.getElementById('modal-player-auth').classList.add('hidden')
document.getElementById('btn-pauth-login').onclick = () => void doPlayerAuthV19('login')
document.getElementById('btn-pauth-reg').onclick = () => void doPlayerAuthV19('register')
document.getElementById('btn-pauth-logout').onclick = () => {
  playerAuthToken = ''; playerAccount = null
  try { localStorage.removeItem(PLAYER_AUTH_KEY); localStorage.removeItem(STORE_KEY) } catch {}
  location.reload()
}

if (playerAuthToken) {
  fetch(`/api/player-auth/me?token=${encodeURIComponent(playerAuthToken)}`)
    .then((r) => r.ok ? r.json() : null)
    .then((d) => {
      if (d?.ok && d.account) {
        playerAccount = d.account
        session.playerId = d.account.playerId
        session.nickname = d.account.nickname
        saveSession()
        if (d.profile) applyPlayerProfile(d.profile, false)
      } else {
        playerAuthToken = ''
        try { localStorage.removeItem(PLAYER_AUTH_KEY) } catch {}
      }
      updateAccountChipV19()
    }).catch(() => updateAccountChipV19())
} else {
  updateAccountChipV19()
}

const _origRenderGuideV19 = renderLiveTaskGuidance
renderLiveTaskGuidance = function () {
  _origRenderGuideV19()
  const listEl = document.getElementById('guide-steps-list')
  if (!listEl) return
  const isVi = uiLang === 'vi'
  const cd = playerProfile?.cooldowns || {}
  const fmtWait = (sec) => sec > 0 ? `⏳ ${Math.ceil(sec / 60)}m` : (isVi ? '✅ Sẵn sàng' : '✅ Ready')
  const rows = [
    // [V26_1B3_CHECKLIST_PRIORITY_VI]
    { icon: '🩺', t: isVi ? 'Đăng Ký Khám Lễ Tân & Khai Báo Bệnh (Chính)' : 'Reception Check-In & Symptoms (Main)', badge: session.ticketId ? (isVi ? '✅ Xong' : '✅ Done') : (isVi ? '🔥 Ưu Tiên' : '🔥 Priority'), cls: session.ticketId ? 'done' : 'wait' },
    { icon: '📺', t: isVi ? `TV Trắc Nghiệm Y Khoa (${cd.tvQuizToday || 0}/5 hôm nay)` : `Med Snack TV Quiz (${cd.tvQuizToday || 0}/5 today)`, badge: (cd.tvQuizToday || 0) >= 5 ? (isVi ? '✅ Đủ' : '✅ Max') : '+12 XP · +15 🪙', cls: (cd.tvQuizToday || 0) >= 5 ? 'done' : '' },
    { icon: '🥤', t: isVi ? `Giao Nước Cấp Cứu (còn ${cd.drinkTripsLeft ?? 3}/3 ca)` : `ER Free Drinks (${cd.drinkTripsLeft ?? 3}/3 shifts)`, badge: fmtWait(cd.drinkNextInSec || 0), cls: cd.drinkNextInSec ? 'wait' : 'done' },
    { icon: '🍽️', t: isVi ? `Giao Cơm Căn Tin (còn ${cd.foodTripsLeft ?? 3}/3 ca)` : `Canteen Meals (${cd.foodTripsLeft ?? 3}/3 shifts)`, badge: fmtWait(cd.foodNextInSec || 0), cls: cd.foodNextInSec ? 'wait' : 'done' },
    { icon: '📚', t: isVi ? `Đọc Bệnh Án EBM (${cd.ebmToday || 0}/5 hôm nay)` : `EBM Charts (${cd.ebmToday || 0}/5 today)`, badge: (cd.ebmToday || 0) >= 5 ? (isVi ? '✅ Đủ' : '✅ Max') : '+25 XP · +30 🪙', cls: (cd.ebmToday || 0) >= 5 ? 'done' : '' },
    { icon: '🍬', t: isVi ? `Phát Kẹo Khu Trẻ Em (${cd.kidsCandyToday || 0}/3 bé)` : `Give Candy in Kids Zone (${cd.kidsCandyToday || 0}/3)`, badge: (cd.kidsCandyToday || 0) >= 3 ? (isVi ? '✅ Đủ' : '✅ Max') : '+12 XP · +15 🪙', cls: (cd.kidsCandyToday || 0) >= 3 ? 'done' : '' },
    { icon: '🏋️', t: isVi ? `Tập Phòng Gym (${playerProfile?.gymCountToday || 0}/10 máy)` : `Hospital Gym (${playerProfile?.gymCountToday || 0}/10)`, badge: (playerProfile?.gymCountToday || 0) >= 10 ? (isVi ? '✅ Đủ' : '✅ Max') : (isVi ? '+5 XP/máy' : '+5 XP/machine'), cls: (playerProfile?.gymCountToday || 0) >= 10 ? 'done' : '' },
    { icon: '🙏', t: isVi ? '3F Nhà Nguyện (Viết lời chúc / Thắp nến)' : '3F Prayer Chapel (Anonymous Prayer)', badge: cd.chapelDoneToday ? (isVi ? '✅ Xong' : '✅ Done') : '+10 XP', cls: cd.chapelDoneToday ? 'done' : '' },
  ]
  const block = document.createElement('div')
  block.style.cssText = 'margin-top:8px;padding:10px;border-radius:12px;background:#f8fafc;border:1.5px solid #cbd5e1;display:flex;flex-direction:column;gap:6px;'
  block.innerHTML = `<div style="font-size:11.5px;font-weight:800;color:#0f766e;">📋 ${isVi ? 'CHECKLIST KHÁM PHÁ & THỜI GIAN HỒI (ANTI-FARM)' : 'EXPLORE CHECKLIST & LIVE COOLDOWNS'}</div>` +
    rows.map((r) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11.5px;"><span>${r.icon} ${r.t}</span><span class="cd-badge ${r.cls}">${r.badge}</span></div>`).join('')
  listEl.appendChild(block)
}


// =========================================================================
// V22 MASTER ENGINE:
// 1) 1-TAP AERIAL CITY VIEW TOGGLE
// 2) SMART JOIN-BY-SIDE INVITE (?join=<inviterId>)
// 3) KARAOKE STAGE (4 SYNTH TRACKS + SCROLLING LYRICS + DANCE!)
// 4) BATHHOUSE SHOWERS, MATERNITY CHEER & MEADOWVIEW LN HOUSE PREVIEWS
// 5) UPGRADED NON-OVERLAPPING 1F HOSPITAL + MEADOWVIEW CITY MAP!
// =========================================================================

let cityViewActiveV22 = false
let activeKaraokeTimerV22 = null
let activeKaraokeDanceUntilV22 = 0

function syncCityViewBtnV22() {
  const btn = document.getElementById('btn-city-view')
  if (!btn) return
  btn.classList.toggle('active', cityViewActiveV22)
  btn.textContent = cityViewActiveV22 ? t('followViewBtn') : t('cityViewBtn')
}

const btnCityViewEl = document.getElementById('btn-city-view')
if (btnCityViewEl) {
  btnCityViewEl.onclick = (e) => {
    e.stopPropagation()
    cityViewActiveV22 = !cityViewActiveV22
    if (cityViewActiveV22) {
      if (camCtrl.state.povMode) camCtrl.setPovMode(false)
      camCtrl.state.distance = 86.0
      camCtrl.state.pitch = 0.96
    } else {
      camCtrl.state.distance = 9.2
      camCtrl.state.pitch = 0.42
    }
    syncCityViewBtnV22()
  }
}

// --- SMART JOIN-BY-SIDE INVITE (?join=<inviterId>&inviter=<name>) ---
const _urlParamsV22 = new URLSearchParams(window.location.search)
const pendingJoinInviterIdV22 = (_urlParamsV22.get('join') || '').trim()
const pendingJoinInviterNameV22 = (_urlParamsV22.get('inviter') || 'Your Friend').trim()
let joinBySideHandledV22 = false

async function tryJoinBesideInviterV22() {
  if (!pendingJoinInviterIdV22 || joinBySideHandledV22 || !session.nickname) return
  if (pendingJoinInviterIdV22 === session.playerId) { joinBySideHandledV22 = true; return }
  joinBySideHandledV22 = true
  try {
    const r = await fetch(`/api/lobby/locate?playerId=${encodeURIComponent(pendingJoinInviterIdV22)}`)
    const d = r.ok ? await r.json().catch(() => ({})) : {}
    if (!d?.ok || !d.online) {
      showToast(uiLang === 'vi'
        ? `🏥 ${pendingJoinInviterNameV22} vừa tạm rời khỏi bệnh viện — bạn đang ở Sảnh Chính SunnyCare!`
        : `🏥 ${pendingJoinInviterNameV22} stepped away — welcome to SunnyCare Main Lobby!`, 4600)
      return
    }
    hasEnteredHospitalV16 = true
    localStorage.setItem('sunnycare_v16_entered', '1')
    document.getElementById('modal-nurse-choice')?.classList.add('hidden')
    const targetFloor = Number(d.floor || 1)
    if (targetFloor !== currentFloor) switchHospitalFloor(targetFloor)
    // Compute safe spot 1.6m beside inviter validated through collision!
    const safePos = resolveHospitalMovement(d.x, d.z, d.x + 1.65, d.z + 0.55, {
      floor: targetFloor,
      halfWidth: hospitalHalfW,
      canEnterExamRoom: true,
      canteenUnlocked: true,
      cinemaUnlocked: true,
    })
    me.group.position.set(safePos.x, 0, safePos.z)
    me.group.rotation.y = Math.atan2(d.x - safePos.x, d.z - safePos.z)
    if (typeof camCtrl.snapCamera === 'function') {
      camCtrl.snapCamera(safePos.x, 0, safePos.z, 0.25, 0.42, 9.2, camera)
    }
    playDingDong([523, 659, 784, 1046])
    showAvatarShout(me, uiLang === 'vi' ? `👋 Chào ${d.nickname || pendingJoinInviterNameV22}! Mình tới rồi!` : `👋 Hey ${d.nickname || pendingJoinInviterNameV22}! I'm here!`, '', 4200)
    showToast(t('joinedBesideToast', { name: d.nickname || pendingJoinInviterNameV22 }), 5200)
    // Reward the inviter (+25 XP & +30 Coins)!
    void fetch('/api/lobby/invite-reward', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviterId: pendingJoinInviterIdV22, joinerId: session.playerId, joinerNickname: session.nickname }),
    }).catch(() => {})
    // Clean query string so refreshing later doesn't re-jump unexpectedly
    try { window.history.replaceState({}, '', window.location.pathname) } catch {}
  } catch {}
}

const _v22PrevWelGo = document.getElementById('btn-welcome-go').onclick
document.getElementById('btn-welcome-go').onclick = () => {
  if (_v22PrevWelGo) _v22PrevWelGo()
  setTimeout(() => void tryJoinBesideInviterV22(), 420)
}
setTimeout(() => { if (session.nickname && pendingJoinInviterIdV22) void tryJoinBesideInviterV22() }, 950)

// --- KARAOKE STAGE INTERACTIVE SONG PICKER + SYNTH + LIVE LYRICS + DANCE ---
const KARAOKE_SONGS_V22 = [
  {
    id: 'sunny-pop', icon: '☀️', title: 'SunnyCare Groove (Upbeat Pop)',
    notes: [523, 659, 784, 880, 784, 659, 587, 659, 784, 1046],
    lyrics: [
      '♪ Walking down Meadowview with a sunny smile! ♪',
      '♪ Everybody clap your hands at SunnyCare tonight! ♪',
      '♪ Dancing with friends under disco lights! ✨ ♪',
      '♪ Healing hearts & singing loud — yeah! 🎤 ♪',
    ],
  },
  {
    id: 'texas-country', icon: '🤠', title: 'Meadowview Lane Breeze (Texas Acoustic)',
    notes: [392, 440, 494, 587, 659, 587, 494, 440, 392, 587],
    lyrics: [
      '♪ Blue Texas sky over Ranch Road trees! 🌳 ♪',
      '♪ Front porch breeze on 4510 Meadowview! 🏡 ♪',
      '♪ Good neighbors waving every single day! 👋 ♪',
      '♪ Singing sweet harmonies along the way! 🎸 ♪',
    ],
  },
  {
    id: 'disco-fever', icon: '🪩', title: 'Night Shift Disco Fever (Dance Mix)',
    notes: [440, 523, 659, 784, 659, 880, 988, 880, 784, 659],
    lyrics: [
      '♪ Spin that disco ball — feel the rhythm glow! 🪩 ♪',
      '♪ Put your hands up high on the karaoke floor! 🕺 ♪',
      '♪ Even the nurses are busting a move! 💃 ♪',
      '♪ SunnyCare party never stops! 🎶 ♪',
    ],
  },
  {
    id: 'cozy-lofi', icon: '🌙', title: 'Warm Tea Lullaby (Cozy Duet)',
    notes: [330, 392, 494, 523, 494, 392, 349, 440, 523, 659],
    lyrics: [
      '♪ Take a slow deep breath, you are safe right here! 🍵 ♪',
      '♪ Warm stars shining over SunnyCare tonight! ✨ ♪',
      '♪ Side by side with friends, everything feels bright! 💛 ♪',
    ],
  },
]

function stopKaraokeV22() {
  if (activeKaraokeTimerV22) { clearInterval(activeKaraokeTimerV22); activeKaraokeTimerV22 = null }
  activeKaraokeDanceUntilV22 = 0
  document.getElementById('karaoke-lyrics-bar')?.classList.add('hidden')
}

function startKaraokeSongV22(song) {
  stopKaraokeV22()
  document.getElementById('modal-karaoke-v22')?.classList.add('hidden')
  // Step onto the glowing stage!
  me.group.position.set(KARAOKE_POS.x - 5.5, 0.45, KARAOKE_POS.z)
  me.group.rotation.y = Math.PI / 2
  activeKaraokeDanceUntilV22 = performance.now() + 18000
  const bar = document.getElementById('karaoke-lyrics-bar')
  const txt = document.getElementById('karaoke-lyrics-text')
  if (bar && txt) {
    bar.classList.remove('hidden')
    txt.textContent = `${song.icon} ${song.lyrics[0]}`
  }
  showAvatarShout(me, `🎤 ${song.lyrics[0]}`, '', 3600)
  let step = 0
  playDingDong([song.notes[0], song.notes[1]])
  activeKaraokeTimerV22 = setInterval(() => {
    step++
    if (step >= 16 || performance.now() > activeKaraokeDanceUntilV22) { stopKaraokeV22(); return }
    const n = song.notes[step % song.notes.length]
    if (!session.soundMuted) playDingDong([n])
    if (step % 4 === 0) {
      const line = song.lyrics[Math.floor(step / 4) % song.lyrics.length]
      if (txt) txt.textContent = `${song.icon} ${line}`
      showAvatarShout(me, `🎵 ${line}`, '', 3200)
    }
  }, 1100)

  void fetch('/api/wings/activity', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, kind: 'karaoke' }),
  }).then((r) => r.ok ? r.json() : null).then((d) => {
    if (d?.profile) applyPlayerProfile(d.profile, d.leveledUp)
    if (d?.xpAdded) showToast(`🎤 +${d.xpAdded} XP · +${d.coinsAdded || 18} 🪙!`, 3600)
  }).catch(() => {})
}

function openKaraokeModalV22() {
  const list = document.getElementById('karaoke-song-list')
  if (!list) return
  list.innerHTML = KARAOKE_SONGS_V22.map((s) => `
    <button type="button" class="btn btn-teal" data-ksong="${s.id}" style="width:100%;padding:11px;text-align:left;font-size:13px;">
      ${s.icon} <strong>${escapeHtml(s.title)}</strong>
    </button>
  `).join('')
  list.querySelectorAll('[data-ksong]').forEach((b) => {
    b.onclick = () => {
      const song = KARAOKE_SONGS_V22.find((x) => x.id === b.dataset.ksong)
      if (song) startKaraokeSongV22(song)
    }
  })
  document.getElementById('modal-karaoke-v22').classList.remove('hidden')
}

document.getElementById('btn-close-karaoke').onclick = () => document.getElementById('modal-karaoke-v22').classList.add('hidden')
document.getElementById('btn-stop-karaoke').onclick = () => stopKaraokeV22()

// Cute bounce-dance loop while player is singing Karaoke!
setInterval(() => {
  if (activeKaraokeDanceUntilV22 > performance.now() && me?.rig) {
    const tNow = performance.now() * 0.006
    me.rig.position.y = Math.abs(Math.sin(tNow)) * 0.25
    me.rig.rotation.z = Math.sin(tNow * 0.8) * 0.16
  } else if (me?.rig && !isSeated && me.rig.rotation.z !== 0) {
    me.rig.rotation.z = 0
  }
}, 32)

// --- HANDLE INTERACTIONS FOR KARAOKE, BATHHOUSE, MATERNITY & MEADOWVIEW HOUSE LOTS ---
const _origHandleInteractV22 = handleInteract
handleInteract = function (kind, deptId = null, extra = {}) {
  if (kind === 'karaoke_stage') { openKaraokeModalV22(); return }
  if (kind === 'bathhouse') {
    playDingDong([523, 659, 784])
    showAvatarShout(me, uiLang === 'vi' ? '🫧✨ Tắm nước ấm sảng khoái quá!' : '🫧✨ Fresh & clean after a warm soak!', '', 3600)
    void fetch('/api/wings/activity', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, kind: 'bathhouse' }),
    }).then((r) => r.ok ? r.json() : null).then((d) => {
      if (d?.profile) applyPlayerProfile(d.profile, d.leveledUp)
      showToast(t('bathhouseToast', { xp: d?.xpAdded || 0, coins: d?.coinsAdded || 0 }), 4200)
    }).catch(() => {})
    return
  }
  if (kind === 'maternity_room') {
    playDingDong([587, 784, 987])
    showAvatarShout(me, uiLang === 'vi' ? '👶💖 Chúc mừng em bé chào đời!' : '👶💖 Welcome to the world, baby!', '', 3600)
    void fetch('/api/wings/activity', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, kind: 'maternity' }),
    }).then((r) => r.ok ? r.json() : null).then((d) => {
      if (d?.profile) applyPlayerProfile(d.profile, d.leveledUp)
      showToast(t('maternityToast', { xp: d?.xpAdded || 0, coins: d?.coinsAdded || 0 }), 4200)
    }).catch(() => {})
    return
  }
  if (kind === 'house_lot') {
    playDingDong([523, 659])
    showToast(t('housePreviewToast', {
      addr: extra?.addr || 'Meadowview Ln',
      style: extra?.style || 'Texas Brick Home',
      price: extra?.price || 2800,
    }), 5200)
    return
  }
  return _origHandleInteractV22(kind, deptId, extra)
}

// --- UPGRADED NON-OVERLAPPING 1F HOSPITAL + MEADOWVIEW LN & RANCH RD CITY MAP ---
renderFloorPlanOnCanvasV19 = function (canvas, floorNum, isFull = false) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const W = canvas.width, H = canvas.height
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = floorNum === 1 ? '#eef7ea' : '#f8fafc'
  ctx.fillRect(0, 0, W, H)

  const minX = floorNum === 1 ? -78 : -17, maxX = floorNum === 1 ? 104 : 17
  const minZ = floorNum >= 3 ? -16 : (floorNum === 1 ? -54 : -45)
  const maxZ = floorNum === 1 ? 78 : 14
  const mx = (x) => ((x - minX) / (maxX - minX)) * (W - 14) + 7
  const mz = (z) => ((z - minZ) / (maxZ - minZ)) * (H - 14) + 7

  const box = (x1, z1, x2, z2, fill, stroke, label = '', textCol = '#0f172a') => {
    const rx = mx(x1), ry = mz(z1), rw = mx(x2) - rx, rh = mz(z2) - ry
    ctx.fillStyle = fill; ctx.fillRect(rx, ry, rw, rh)
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = isFull ? 1.6 : 1.0; ctx.strokeRect(rx, ry, rw, rh) }
    if (label) {
      ctx.fillStyle = textCol
      ctx.font = isFull ? 'bold 9.5px sans-serif' : 'bold 6.5px sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(label, rx + rw / 2, ry + rh / 2)
    }
  }

  if (floorNum === 1) {
    // Texas Suburb Roads (Meadowview Ln & Ranch Rd)
    box(59, -54, 71, 68, '#e6dfd1', '#c7beae', isFull ? 'Meadowview Ln' : '')
    box(-78, 56, 104, 68, '#e6dfd1', '#c7beae', isFull ? 'Ranch Rd · Sachse, TX' : 'Ranch Rd')
    // 10 Houses along Meadowview Ln
    MEADOWVIEW_HOUSES.forEach((h) => {
      box(h.x - 5.5, h.z - 6.0, h.x + 5.5, h.z + 6.0, '#d97757', '#7c2d12', isFull && h.id === 'lot_4150' ? '4150' : '', '#ffffff')
    })
    // Corner Landmark
    box(86, 70, 102, 77, '#dc2626', '#7f1d1d', isFull ? "Church's TX" : '', '#fde047')

    // [V26_1B2_MAP_CANVAS_VI]
    const _mVi = uiLang === 'vi'
    box(-15, -44, 15, -28, '#dcfce7', '#16a34a', isFull ? (_mVi ? '🏋️ Phòng Gym' : '🏋️ Gym') : (_mVi ? 'Gym' : 'Gym'))
    box(-15, -28, 15, -7, '#e0f2fe', '#0284c7', isFull ? (_mVi ? '🩺 5 Phòng Khám' : '🩺 5 Clinics') : (_mVi ? 'Khám' : 'Clinic'))
    box(-15, -7, 15, 10, '#fef9c3', '#ca8a04', isFull ? (_mVi ? '🏥 Sảnh Chính' : '🏥 Lobby') : (_mVi ? 'Sảnh' : 'Lobby'))
    box(8, 3, 14.5, 9.5, '#fed7aa', '#ea580c', isFull ? '🏪' : '')
    box(-15, 10, 15, 27, '#fee2e2', '#dc2626', isFull ? (_mVi ? '🛏️ Cấp Cứu' : '🛏️ ER Ward') : (_mVi ? 'Cấp Cứu' : 'ER'))
    box(-15, 27, 15, 44, '#ffedd5', '#f97316', isFull ? (_mVi ? '🍽️ Căn Tin' : '🍽️ Canteen') : (_mVi ? 'Căn Tin' : 'Food'))
    box(15, -14, 42, 24, '#d9f99d', '#65a30d', isFull ? (_mVi ? '🌳 Công Viên' : '🌳 Park') : (_mVi ? 'CViên' : 'Park'))
    box(-34, -44, -15, -12, '#fce7f3', '#db2777', isFull ? (_mVi ? '👶 Hộ Sinh' : '👶 Maternity') : (_mVi ? 'Hộ Sinh' : 'Baby'))
    box(-34, -12, -15, 14, '#fdf4ff', '#c026d3', isFull ? (_mVi ? '🎡 Khu Trẻ Em' : '🎡 Kids') : (_mVi ? 'Trẻ Em' : 'Kids'))
    box(-49, -12, -34, 14, '#312e81', '#fbbf24', isFull ? (_mVi ? '🎬 Rạp Phim' : '🎬 Cinema') : '🎬', '#fde047')
    box(-74, -12, -49, 20, '#581c87', '#e879f9', isFull ? (_mVi ? '🎤 Phòng Karaoke' : '🎤 Karaoke') : '🎤', '#fef08a')
    box(-25, 14, -15, 23, '#bae6fd', '#0369a1', isFull ? (_mVi ? '🚻 Nhà VS' : '🚻 WC') : 'WC')
    box(-49, 14, -25, 44, '#ccfbf1', '#0d9488', isFull ? (_mVi ? '🛁 Khu Spa' : '🛁 Spa') : 'Spa')

    // Med Snack TVs
    MEDSNACK_TV_POSITIONS.filter((tv) => tv.floor === 1).forEach((tv) => {
      ctx.fillStyle = '#0d9488'
      ctx.fillRect(mx(tv.x) - 2.5, mz(tv.z) - 2.5, 5, 5)
    })
  } else if (floorNum === 2) {
    box(-15, -44, 15, -28, '#dbeafe', '#1d4ed8', '📸 X-Ray & CT')
    box(-15, -28, -3.6, -7, '#e0f2fe', '#0284c7', '🩸 Blood · 💊 Pharm')
    box(3.6, -28, 15, -7, '#f0fdf4', '#16a34a', '🧘 Physio · 📚 Lib')
    box(-15, -7, 15, 10, '#fef9c3', '#ca8a04', '🛗 2F Elevator')
  } else if (floorNum === 3) {
    box(-14, -14, 14, 10, '#fef3c7', '#b45309', '🙏 3F Prayer Chapel')
  } else {
    box(-14, -14, 14, 10, '#dcfce7', '#15803d', '🐾 4F Rescue Pets')
  }

  if (floorNum === currentFloor && me?.group) {
    const px = mx(me.group.position.x), pz = mz(me.group.position.z)
    ctx.fillStyle = '#ef4444'
    ctx.beginPath(); ctx.arc(px, pz, isFull ? 5.5 : 3.8, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke()
  }
}


// =========================================================================
// V23 MASTER ENGINE:
// 1) NURSE MEI STAYS INSIDE WHEN PLAYER WALKS OUTSIDE (>14.8 or z>44.5)
// 2) 10-MIN EXPLORE COUNTDOWN + CHECK-IN REMINDER POPUP
// 3) EXAM ROOM LAB UPLOAD GATE + RARE RANDOM (20%) 30s URINE QUEST
// 4) LIVE CONTEXTUAL ZONE GUIDANCE PILL (SHOWS EXACT ACTIONS & XP RIGHT HERE!)
// 5) SPA HOP-ON MASSAGE BED (DOCTOR WALKS OVER!), FREE HOSPITAL UNIFORM + SETTINGS TOGGLE
// 6) MATERNITY ASSIST DELIVERY + KIDS CRY & CANDY COMFORT!
// =========================================================================

let wearingUniformV23 = localStorage.getItem('sunnycare_v23_uniform') === '1'

function applyUniformVisualV23() {
  if (typeof setAvatarUniform === 'function' && me) {
    setAvatarUniform(me, wearingUniformV23, selectedColor)
  }
  const btn = document.getElementById('btn-setting-uniform-v23')
  if (btn) {
    btn.textContent = wearingUniformV23 ? t('uniformOnBtn') : t('uniformOffBtn')
    btn.className = wearingUniformV23 ? 'btn btn-teal' : 'btn'
  }
  const qBtn = document.getElementById('btn-hud-uniform-quick')
  if (qBtn) {
    qBtn.className = wearingUniformV23 ? 'btn btn-teal' : 'btn'
    qBtn.title = wearingUniformV23
      ? (uiLang === 'vi' ? 'Đang mặc Đồng Phục Bệnh Nhân (Bấm để đổi về đồ gốc)' : 'Wearing Patient Uniform (Tap for original outfit)')
      : (uiLang === 'vi' ? 'Mặc nhanh Đồng Phục Bệnh Nhân (Free)' : 'Wear Patient Uniform (Free)')
  }
}
const _quickUnifBtnV243 = document.getElementById('btn-hud-uniform-quick')
if (_quickUnifBtnV243) {
  _quickUnifBtnV243.onclick = () => {
    wearingUniformV23 = !wearingUniformV23
    try { localStorage.setItem('sunnycare_v23_uniform', wearingUniformV23 ? '1' : '0') } catch {}
    applyUniformVisualV23()
    playDingDong([523, 659])
    showToast(wearingUniformV23 ? t('uniformEquippedToast') : t('uniformRemovedToast'), 3400)
  }
}

const btnSettingUniformV23 = document.getElementById('btn-setting-uniform-v23')
if (btnSettingUniformV23) {
  btnSettingUniformV23.onclick = () => {
    wearingUniformV23 = !wearingUniformV23
    try { localStorage.setItem('sunnycare_v23_uniform', wearingUniformV23 ? '1' : '0') } catch {}
    applyUniformVisualV23()
    playDingDong([523, 659])
    showToast(wearingUniformV23 ? t('uniformEquippedToast') : t('uniformRemovedToast'), 3800)
  }
}
setTimeout(() => { applyUniformVisualV23(); syncNurseSettingsBtnV17() }, 350)

let nurseReturnedOutsideV23 = false
const _origUpdateNurseV23 = updateCompanionNurse
updateCompanionNurse = function (tSec, dt) {
  const playerOutside = currentFloor === 1 && (me.group.position.x > 14.8 || me.group.position.z > 44.5)
  if (nurseHelpEnabled && playerOutside && companionNurse?.group) {
    if (!nurseReturnedOutsideV23) {
      nurseReturnedOutsideV23 = true
      showAvatarShout(companionNurse, uiLang === 'vi' ? '👋 Bạn cứ đi dạo ngoài phố nhé, Mei quay vô sảnh đợi!' : "👋 Enjoy your walk outside! I'll wait inside the Lobby!", '', 4200)
    }
    const tx = 9.5, tz = 3.0
    const dx = tx - companionNurse.group.position.x
    const dz = tz - companionNurse.group.position.z
    const d = Math.hypot(dx, dz)
    companionNurse.group.visible = true
    if (d > 0.35) {
      companionNurse.group.position.x += (dx / d) * 3.8 * dt
      companionNurse.group.position.z += (dz / d) * 3.8 * dt
      companionNurse.group.rotation.y = Math.atan2(dx, dz)
      animateAvatarLocomotion(companionNurse, true, 0, tSec)
    } else {
      animateAvatarLocomotion(companionNurse, false, 0, tSec)
    }
    return
  }
  if (!playerOutside) nurseReturnedOutsideV23 = false
  return _origUpdateNurseV23(tSec, dt)
}

let exploreDeadlineV23 = Number(sessionStorage.getItem('sunnycare_v23_exp_deadline') || 0)
let exploreTimeoutShownV23 = false

function startExploreCountdownV23(minutes = 10) {
  exploreDeadlineV23 = Date.now() + minutes * 60 * 1000
  exploreTimeoutShownV23 = false
  checkinSnoozedV17 = true
  try {
    sessionStorage.setItem('sunnycare_v17_ci_snooze', '1')
    sessionStorage.setItem('sunnycare_v23_exp_deadline', String(exploreDeadlineV23))
  } catch {}
  document.getElementById('checkin-remind-bar')?.classList.add('hidden')
  updateExploreTimerPillV23()
}

function updateExploreTimerPillV23() {
  const pill = document.getElementById('explore-timer-pill')
  const txt = document.getElementById('explore-timer-text')
  if (!pill || !txt) return
  // V26 Step 1: Explore countdown removed permanently (zero pressure!)
  pill.classList.add('hidden')
  return
  const remMs = exploreDeadlineV23 - Date.now()
  if (remMs <= 0) {
    pill.classList.add('hidden')
    if (!exploreTimeoutShownV23) {
      exploreTimeoutShownV23 = true
      playDingDong([587, 784, 987])
      document.getElementById('modal-explore-timeout')?.classList.remove('hidden')
    }
    return
  }
  const mins = Math.floor(remMs / 60000)
  const secs = Math.floor((remMs % 60000) / 1000)
  txt.textContent = uiLang === 'vi'
    ? `⏳ Khám phá: ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    : `⏳ Explore: ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  pill.classList.remove('hidden')
}
setInterval(updateExploreTimerPillV23, 1000)

const _bExp1 = document.getElementById('btn-ci-explore-first')
if (_bExp1) _bExp1.onclick = () => {
  document.getElementById('modal-checkin')?.classList.add('hidden')
  startExploreCountdownV23(10)
  showToast(uiLang === 'vi' ? '⏳ Bạn có 10 phút đi dạo SunnyCare — hết giờ mình sẽ nhắc quay lại Check-In nhé!' : '⏳ 10-min explore timer started! I will remind you to check in when time is up.', 4400)
}
const _bExp2 = document.getElementById('btn-ci-rem-later')
if (_bExp2) _bExp2.onclick = () => {
  startExploreCountdownV23(10)
  showToast(uiLang === 'vi' ? '⏳ Bạn có 10 phút đi dạo SunnyCare — hết giờ mình sẽ nhắc quay lại Check-In nhé!' : '⏳ 10-min explore timer started! I will remind you to check in when time is up.', 4400)
}
document.getElementById('btn-exp-checkin-now').onclick = () => {
  exploreDeadlineV23 = 0
  try { sessionStorage.removeItem('sunnycare_v23_exp_deadline') } catch {}
  document.getElementById('explore-timer-pill')?.classList.add('hidden')
  if (currentFloor !== 1) switchHospitalFloor(1)
  handleInteract('checkin')
}
document.getElementById('btn-timeout-checkin').onclick = () => {
  document.getElementById('modal-explore-timeout')?.classList.add('hidden')
  exploreDeadlineV23 = 0
  try { sessionStorage.removeItem('sunnycare_v23_exp_deadline') } catch {}
  if (currentFloor !== 1) switchHospitalFloor(1)
  handleInteract('checkin')
}
document.getElementById('btn-timeout-more').onclick = () => {
  document.getElementById('modal-explore-timeout')?.classList.add('hidden')
  startExploreCountdownV23(10)
}

const urineRollByTicketV23 = new Map()
let labAutoPoppedTicketV23 = ''

setInterval(() => {
  const labBtn = document.getElementById('btn-open-lab')
  const urineBtn = document.getElementById('btn-start-urine-quest')
  if (!ticketData || !inExamRoom) {
    if (labBtn) labBtn.classList.add('hidden')
    if (urineBtn) urineBtn.classList.add('hidden')
    return
  }
  const docMsgs = (ticketData.messages || []).filter((m) => m.role === 'doctor' || m.role === 'director')
  const docChattedEnough = docMsgs.length >= 2 || Boolean(ticketData.clinicAdvice) || ticketData.status === 'awaiting_labs' || ticketData.status === 'report_ready'
  if (labBtn) labBtn.classList.toggle('hidden', !docChattedEnough)

  if (ticketData.status === 'awaiting_labs' && !ticketData.labSubmission?.files?.length && labAutoPoppedTicketV23 !== ticketData.id) {
    labAutoPoppedTicketV23 = ticketData.id
    const labEl = document.getElementById('modal-lab')
    if (labEl && labEl.classList.contains('hidden')) {
      document.getElementById('lab-email').value = session.email || ticketData.email || ''
      labEl.classList.remove('hidden')
    }
  }

  if (docMsgs.length >= 1 && !urineRollByTicketV23.has(ticketData.id)) {
    const rolled = Math.random() < 0.20
    urineRollByTicketV23.set(ticketData.id, rolled)
    if (rolled) {
      showToast(uiLang === 'vi' ? '🧪 Bác Sĩ vừa yêu cầu mẫu nước tiểu gấp (30s · +20 XP)!' : '🧪 Doctor randomly requested a quick 30s urine sample (+20 XP)!', 4400)
    }
  }
  const showUrine = Boolean(urineRollByTicketV23.get(ticketData.id)) && !urineQuest.active
  if (urineBtn) urineBtn.classList.toggle('hidden', !showUrine)
}, 1200)

function detectCurrentZoneV23() {
  const x = me?.group?.position?.x ?? 0
  const z = me?.group?.position?.z ?? 0
  const isVi = uiLang === 'vi'
  if (currentFloor === 2) return { icon: '🧪', name: isVi ? 'Tầng 2 · Xét Nghiệm' : '2F · Labs', hint: isVi ? 'X-Ray (+15 XP) · Blood/Siêu âm/Nhà thuốc (+12 XP) · Physio/Thư viện (+10 XP)' : 'X-Ray (+15 XP) · Blood/Ultrasound/Pharmacy (+12 XP) · Physio/Library (+10 XP)' }
  if (currentFloor === 3) return { icon: '🙏', name: isVi ? 'Tầng 3 · Nhà Nguyện' : '3F · Chapel', hint: isVi ? 'Viết lời cầu nguyện ẩn danh hoặc an ủi người khác (+10 XP) · Thắp nến' : 'Write an anonymous prayer or comfort someone (+10 XP) · Light candles' }
  if (currentFloor === 4) return { icon: '🐾', name: isVi ? 'Tầng 4 · Thú Cưng' : '4F · Pets', hint: isVi ? 'Vuốt ve (+3 XP) · Cho ăn Pate/Xương (+15 XP) · Nhận nuôi ở Lv.4' : 'Pet rescue animals (+3 XP) · Feed Pate/Bone (+15 XP) · Adopt at Lv.4' }
  if (x > 43 || z > 44.5) return { icon: '🏡', name: 'Meadowview Ln · Ranch Rd', hint: isVi ? 'Chạm biển FOR SALE màu đỏ trước nhà (Meadowview Ln) để xem lô đất!' : 'Tap any red FOR SALE yard sign (Meadowview Ln) to preview homes!' }
  if (x > 15) return { icon: '🌳', name: isVi ? 'Công Viên Ngoài Cổng' : 'SunnyCare Park', hint: isVi ? 'Đi vào cổng chính Đăng Ký Khám Lễ Tân hoặc đi tiếp ra phố Meadowview Ln!' : 'Walk inside to Check In at Reception, or stroll east to Meadowview Ln!' }
  // [V26_1B2_ZONE_PILL_VI]
  if (x < -49) return { icon: '🎤', name: isVi ? 'Phòng Karaoke' : 'Karaoke', hint: isVi ? 'Bấm lên Sân Khấu chọn bài hát & nhảy cùng bạn bè/NPC (+12 XP · +18 🪙)' : 'Tap the Stage to pick a song & dance with friends/NPCs (+12 XP · +18 🪙)' }
  if (x < -34 && z <= 14) return { icon: '🎬', name: isVi ? 'Rạp Phim' : 'Cinema', hint: isVi ? 'Ngồi xem phim & lấy Bắp Rang miễn phí tại quầy (+10 XP · +15 🪙)' : 'Watch a movie & grab free Popcorn at the counter (+10 XP · +15 🪙)' }
  if (x < -25 && z > 14) return { icon: '🛁', name: isVi ? 'Khu Spa' : 'Spa', hint: isVi ? 'Nhảy lên giường Massage (+12 XP) · Tắm/Ngâm bồn (+10 XP) · Tủ đồ lấy Đồng Phục Free!' : 'Hop on a Massage Bed (+12 XP) · Shower/Soak (+10 XP) · Lockers for Free Uniform!' }
  if (x < -15 && z > 14) return { icon: '🚻', name: isVi ? 'Nhà Vệ Sinh' : 'WC', hint: isVi ? 'Rửa tay (+3 XP) · Dọn bồn cầu bẩn (+15~25 XP)' : 'Wash hands (+3 XP) · Clean dirty stalls (+15~25 XP)' }
  if (x < -15 && z < -12) return { icon: '👶', name: isVi ? 'Phòng Hộ Sinh' : 'Maternity', hint: isVi ? 'Bấm vào giường sinh/Bác sĩ để phụ đỡ đẻ (+15 XP · +20 🪙) & xem y tá bế bé!' : 'Tap a bed/Doctor to assist OB-GYN delivery (+15 XP · +20 🪙) & watch newborn!' }
  if (x < -15) return { icon: '🎡', name: isVi ? 'Khu Trẻ Em' : 'Kids', hint: isVi ? 'Click bé NPC để chọc bé khóc 😭 → Cho Kẹo Trái Cây dỗ bé nín (+12 XP)!' : 'Tap any Kid NPC to make them cry 😭 → Give Fruit Candy to comfort (+12 XP)!' }
  if (z < -28) return { icon: '🏋️', name: isVi ? 'Phòng Gym' : 'Gym', hint: isVi ? 'Bấm vào 10 máy tập thể dục nhận +5 XP & +8 🪙 mỗi máy!' : 'Train on 10 fitness machines for +5 XP & +8 🪙 each!' }
  if (z < -7) return { icon: '🩺', name: isVi ? 'Phòng Khám' : 'Clinics', hint: isVi ? 'Bước vào phòng khám của bạn khi cửa bật xanh · Hoặc đi thẳng lên Phòng Gym!' : 'Enter your clinic room when called · Or walk north to the Gym!' }
  if (z > 27) return { icon: '🍽️', name: isVi ? 'Căn Tin' : 'Canteen', hint: isVi ? 'Nhận khay giao cơm (+25~60 XP) · Mua đồ ăn & mời bạn bè ngồi ăn chung!' : 'Deliver ER meals (+25~60 XP) · Order food & invite friends to dine!' }
  if (z > 10) return { icon: '🛏️', name: isVi ? 'Phòng Cấp Cứu' : 'ER Ward', hint: isVi ? 'Giao nước Free (+15 XP) · Đọc Bệnh Án EBM (+25 XP) · Tặng Súp hồi phục!' : 'Deliver Free Drinks (+15 XP) · Solve EBM Charts (+25 XP) · Heal beds!' }
  return { icon: '🏥', name: isVi ? 'Sảnh Chính' : 'Lobby', hint: isVi ? 'Nhiệm vụ #1: Đăng Ký Khám Lễ Tân (+30 XP) · Xem TV Quiz (+12 XP) · Ghé Cửa Hàng!' : '#1 Mission: Check In at Reception (+30 XP) · Wall TV Quiz (+12 XP) · Visit Shop!' }
}

setInterval(() => {
  const el = document.getElementById('zone-guide-pill')
  if (!el) return
  if (!session.nickname || inExamRoom || exitedGameFlag) { el.classList.add('hidden'); return }
  const z = detectCurrentZoneV23()
  el.innerHTML = `<div style="color:#0f766e;font-weight:900;">${z.icon} ${escapeHtml(z.name)}</div><div style="font-weight:600;color:#334155;">${escapeHtml(z.hint)}</div>`
  el.classList.remove('hidden')
}, 900)

let lyingMassageBedUntilV23 = 0
let activeCryingKidNameV23 = ''

setInterval(() => {
  if (lyingMassageBedUntilV23 > 0) {
    const moved = Math.hypot(joyVec.fwd, joyVec.right) > 0.08 || keys['w'] || keys['s'] || keys['a'] || keys['d'] || keys[' ']
    if (moved || performance.now() > lyingMassageBedUntilV23) {
      lyingMassageBedUntilV23 = 0
      if (me?.rig) {
        me.rig.rotation.z = 0
        me.group.position.y = 0
      }
    }
  }
}, 80)

function openKidCryModalV23(kidName) {
  activeCryingKidNameV23 = kidName
  const candyQty = Number(playerProfile?.inventory?.candy_pack || 0)
  const isVi = uiLang === 'vi'
  document.getElementById('kid-cry-title').textContent = isVi ? `😭 ${kidName} đang khóc òa!` : `😭 ${kidName} started crying!`
  document.getElementById('kid-cry-body').textContent = candyQty > 0
    ? (isVi ? `Bạn đang có ${candyQty} Kẹo Trái Cây — tặng bé 1 viên để bé nín khóc ngay nhé!` : `You have ${candyQty} Fruit Candy — give one to comfort ${kidName} right away!`)
    : (isVi ? `Bạn chưa có Kẹo Trái Cây (mua ở Market)! Không sao, bé sẽ tự nín sau vài phút nữa thôi 😆` : `You have 0 Fruit Candy (grab some at Market)! No worries — ${kidName} will calm down on their own in ~2 minutes 😆`)
  const btn = document.getElementById('btn-kid-give-candy')
  if (btn) {
    btn.classList.toggle('hidden', candyQty <= 0)
    btn.textContent = isVi ? `🍬 Cho Kẹo Dỗ Bé Nín (+12 XP · còn ${candyQty})` : `🍬 Give Candy to Comfort (+12 XP · ${candyQty} left)`
  }
  document.getElementById('modal-kid-cry-v23').classList.remove('hidden')
}

document.getElementById('btn-kid-cry-close').onclick = () => document.getElementById('modal-kid-cry-v23').classList.add('hidden')
document.getElementById('btn-kid-give-candy').onclick = async () => {
  document.getElementById('modal-kid-cry-v23').classList.add('hidden')
  const kidName = activeCryingKidNameV23 || 'Mimi'
  const r = await fetch('/api/market/use-gift', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, itemId: 'candy_pack', targetId: kidName }),
  }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
  if (typeof world.comfortKidWithCandy === 'function') world.comfortKidWithCandy(kidName)
  playDingDong([587, 784, 987])
  showAvatarShout(me, uiLang === 'vi' ? `🍬 Ngoan nào ${kidName}, cho kẹo nè!` : `🍬 Here's sweet candy, ${kidName}!`, '', 3200)
  showToast(t('candyGivenToast', { kid: kidName, xp: d.xpAdded || 0, coins: d.coinsAdded || 0 }), 3800)
}

// V23.1 SPA POSE TRACKER (SOAKING IN WOODEN TUB / SHOWERING / MASSAGE) & 4-ACTION BAR!
let activeSpaPoseUntilV231 = 0
let activeSpaPoseTypeV231 = ''

function openSpaOutfitModalV231() {
  const isVi = uiLang === 'vi'
  document.getElementById('spa-outfit-title').textContent = isVi ? '👕 Tủ Quần Áo · Đồng Phục Free' : '👕 Spa Lockers · Free Uniform'
  document.getElementById('spa-outfit-sub').textContent = isVi
    ? 'Tắm xong chọn mặc Đồng Phục Bệnh Viện SunnyCare (miễn phí) hoặc đổi lại đồ cũ bất cứ lúc nào!'
    : 'Put on the Free SunnyCare Hospital Uniform after your bath, or switch back to your original avatar anytime!'
  document.getElementById('btn-outfit-wear-uniform').textContent = isVi ? '👕 Mặc Đồng Phục Bệnh Viện (Free)' : '👕 Wear Hospital Uniform (Free)'
  document.getElementById('btn-outfit-wear-original').textContent = isVi ? '🎨 Đổi Về Giao Diện Gốc' : '🎨 Switch Back to Original Outfit'
  document.getElementById('modal-spa-outfit')?.classList.remove('hidden')
}

document.getElementById('btn-close-spa-outfit').onclick = () => document.getElementById('modal-spa-outfit').classList.add('hidden')
document.getElementById('btn-outfit-wear-uniform').onclick = () => {
  document.getElementById('modal-spa-outfit').classList.add('hidden')
  wearingUniformV23 = true
  try { localStorage.setItem('sunnycare_v23_uniform', '1') } catch {}
  applyUniformVisualV23()
  playDingDong([523, 659, 784])
  showAvatarShout(me, uiLang === 'vi' ? '👕 Đã mặc Đồng Phục Bệnh Viện SunnyCare!' : '👕 Wearing SunnyCare Hospital Uniform!', '', 3600)
  showToast(t('uniformEquippedToast'), 4200)
}
document.getElementById('btn-outfit-wear-original').onclick = () => {
  document.getElementById('modal-spa-outfit').classList.add('hidden')
  wearingUniformV23 = false
  try { localStorage.setItem('sunnycare_v23_uniform', '0') } catch {}
  applyUniformVisualV23()
  playDingDong([440, 392])
  showAvatarShout(me, uiLang === 'vi' ? '🎨 Đã đổi về giao diện cũ!' : '🎨 Back to original outfit!', '', 3000)
  showToast(t('uniformRemovedToast'), 3600)
}

function exitSpaPoseV231() {
  if (!activeSpaPoseTypeV231) return
  if (activeSpaPoseTypeV231 === 'tub') {
    me.group.position.x = -43.6
  } else if (activeSpaPoseTypeV231 === 'shower') {
    me.group.position.z = 40.4
  }
  activeSpaPoseTypeV231 = ''
  activeSpaPoseUntilV231 = 0
  if (me?.rig) { me.rig.rotation.z = 0; me.rig.position.y = 0 }
  me.group.position.y = 0
}

setInterval(() => {
  if (activeSpaPoseTypeV231) {
    const moved = Math.hypot(joyVec.fwd, joyVec.right) > 0.08 || keys['w'] || keys['s'] || keys['a'] || keys['d'] || keys[' ']
    if (moved || performance.now() > activeSpaPoseUntilV231) {
      exitSpaPoseV231()
    } else if (activeSpaPoseTypeV231 === 'tub' && me?.rig) {
      me.rig.position.y = Math.sin(performance.now() * 0.004) * 0.04
    } else if (activeSpaPoseTypeV231 === 'shower' && me?.rig) {
      me.rig.rotation.z = Math.sin(performance.now() * 0.008) * 0.07
    }
  }
  const bar = document.getElementById('spa-actions-bar')
  if (!bar) return
  const x = me?.group?.position?.x ?? 0, z = me?.group?.position?.z ?? 0
  const inSpa = currentFloor === 1 && x >= -49.2 && x <= -24.8 && z >= 14.0 && z <= 44.2 && !inExamRoom && !exitedGameFlag && Boolean(session.nickname)
  bar.classList.toggle('hidden', !inSpa)
  if (inSpa) {
    const isVi = uiLang === 'vi'
    document.getElementById('btn-spa-act-shower').textContent = isVi ? '🚿 Tắm Vòi' : '🚿 Shower'
    document.getElementById('btn-spa-act-tub').textContent = isVi ? '🛁 Thùng Gỗ' : '🛁 Cedar Tub'
    document.getElementById('btn-spa-act-massage').textContent = isVi ? '💆 Massage' : '💆 Massage'
    document.getElementById('btn-spa-act-outfit').textContent = isVi ? '👕 Thay Đồ' : '👕 Outfit'
  }
}, 120)

document.getElementById('btn-spa-act-shower').onclick = () => {
  exitSpaPoseV231()
  walkToAndInteract('spa_shower', null, { stallX: -38.2, stallZ: 42.3 })
}
document.getElementById('btn-spa-act-tub').onclick = () => {
  exitSpaPoseV231()
  const tz = (me.group.position.z < 28.0) ? 24.0 : 32.0
  walkToAndInteract('spa_tub', null, { tubX: -46.2, tubZ: tz })
}
document.getElementById('btn-spa-act-massage').onclick = () => {
  exitSpaPoseV231()
  walkToAndInteract('spa_massage_bed', null, { bedX: -34.6, bedZ: 29.4 })
}
document.getElementById('btn-spa-act-outfit').onclick = () => {
  exitSpaPoseV231()
  walkToAndInteract('spa_locker', null, { lockerZ: Math.max(22.6, Math.min(39.0, me.group.position.z)) })
}

const _origHandleInteractV23 = handleInteract
handleInteract = function (kind, deptId = null, extra = {}) {
  if (kind === 'spa_shower') {
    const sx = Number(extra?.stallX ?? -38.2)
    const sz = Number(extra?.stallZ ?? 42.3)
    me.group.position.set(sx, 0.08, sz)
    me.group.rotation.y = Math.PI
    activeSpaPoseTypeV231 = 'shower'
    activeSpaPoseUntilV231 = performance.now() + 9000
    playDingDong([523, 659, 784])
    showAvatarShout(me, uiLang === 'vi' ? '🚿🫧 Đang tắm vòi sen mát rượi quá!' : '🚿🫧 Refreshing warm shower!', '', 4200)
    void fetch('/api/wings/activity', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, kind: 'shower' }),
    }).then((r) => r.ok ? r.json() : null).then((d) => {
      if (d?.profile) applyPlayerProfile(d.profile, d.leveledUp)
      const msg = d?.xpAdded
        ? (uiLang === 'vi' ? `🚿 Tắm vòi sen sảng khoái! +${d.xpAdded} XP · +${d.coinsAdded || 15} 🪙` : `🚿 Fresh warm shower! +${d.xpAdded} XP · +${d.coinsAdded || 15} 🪙`)
        : (uiLang === 'vi' ? '🚿 Đang tắm vòi sen cực mát! (Bấm WASD để bước ra)' : '🚿 Enjoying a warm shower! (Press WASD to step out)')
      showToast(msg, 4200)
    }).catch(() => {})
    return
  }
  if (kind === 'spa_tub') {
    const tx = Number(extra?.tubX ?? -46.2)
    const tz = Number(extra?.tubZ ?? 24.0)
    me.group.position.set(tx, 0.14, tz)
    me.group.rotation.y = Math.PI / 2
    activeSpaPoseTypeV231 = 'tub'
    activeSpaPoseUntilV231 = performance.now() + 12000
    playDingDong([440, 523, 659])
    showAvatarShout(me, uiLang === 'vi' ? '🛁♨️ Vô thùng gỗ ngâm nước ấm thích quá!' : '🛁♨️ Soaking in the warm cedar tub — heaven!', '', 4500)
    void fetch('/api/wings/activity', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, kind: 'tub' }),
    }).then((r) => r.ok ? r.json() : null).then((d) => {
      if (d?.profile) applyPlayerProfile(d.profile, d.leveledUp)
      const msg = d?.xpAdded
        ? (uiLang === 'vi' ? `🛁 Ngâm thùng gỗ nước ấm cực đã! +${d.xpAdded} XP · +${d.coinsAdded || 15} 🪙` : `🛁 Relaxing cedar tub soak! +${d.xpAdded} XP · +${d.coinsAdded || 15} 🪙`)
        : (uiLang === 'vi' ? '🛁 Đang ngâm mình trong thùng gỗ nước ấm! (Bấm WASD để ra)' : '🛁 Soaking in the warm wooden tub! (Press WASD to exit)')
      showToast(msg, 4200)
    }).catch(() => {})
    return
  }
  if (kind === 'spa_locker') {
    openSpaOutfitModalV231()
    return
  }
  if (kind === 'spa_massage_bed') {
    const bx = Number(extra?.bedX ?? -36.5)
    const bz = Number(extra?.bedZ ?? 29.4)
    me.group.position.set(bx, 0.56, bz)
    me.group.rotation.y = Math.PI / 2
    me.rig.rotation.z = Math.PI / 2
    lyingMassageBedUntilV23 = performance.now() + 7000
    if (typeof world.requestSpaMassageAt === 'function') world.requestSpaMassageAt(bx, bz)
    playDingDong([440, 554, 659])
    showAvatarShout(me, uiLang === 'vi' ? '💆✨ Nằm lên giường massage thư giãn quá!' : '💆✨ Hopping on the massage bed — so relaxing!', '', 3600)
    void fetch('/api/wings/activity', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, kind: 'massage' }),
    }).then((r) => r.ok ? r.json() : null).then((d) => {
      if (d?.profile) applyPlayerProfile(d.profile, d.leveledUp)
      if (d?.xpAdded) showToast(t('massageToast', { xp: d.xpAdded, coins: d.coinsAdded || 18 }), 4200)
    }).catch(() => {})
    return
  }
  if (kind === 'maternity_room') {
    playDingDong([587, 784, 987, 1046])
    showAvatarShout(me, uiLang === 'vi' ? '👶🩺 Phụ Bác Sĩ đỡ đẻ: Hít sâu, thở đều nào!' : '👶🩺 Assisting OB-GYN: Deep breath, you got this!', '', 3800)
    void fetch('/api/wings/activity', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, kind: 'maternity' }),
    }).then((r) => r.ok ? r.json() : null).then((d) => {
      if (d?.profile) applyPlayerProfile(d.profile, d.leveledUp)
      showToast(t('maternityAssistToast', { xp: d?.xpAdded || 0, coins: d?.coinsAdded || 0 }), 4200)
    }).catch(() => {})
    return
  }
  if (kind === 'kid_npc') {
    const kidName = extra?.kidName || 'Mimi'
    if (typeof world.triggerKidCry === 'function') world.triggerKidCry(kidName)
    playDingDong([392, 330])
    openKidCryModalV23(kidName)
    return
  }
  return _origHandleInteractV23(kind, deptId, extra)
}


// =========================================================================
// V24 PLAYER ENGINE:
// 1) REAL-TIME NEW PLAYER JOIN ANNOUNCEMENTS (Say Hi / Add Friend / Beckon)
// 2) MUTUAL FRIEND "BECKON OVER HERE" (QUẮC VỀ PHÍA MÌNH) + AUTO-WALK / MANUAL LEAD-FOLLOW
// 3) SYNC DIRECTOR'S CUSTOM HOSPITAL LAYOUT & SPAWNED NPCs LIVE!
// =========================================================================

const seenJoinEventIdsV24 = new Set()
let activeBeckonTargetV24 = null
let lastCustomLayoutVerV24 = -1

async function fetchAndApplyCustomLayoutV24() {
  try {
    const r = await fetch('/api/hospital/custom-layout')
    if (!r.ok) return
    const d = await r.json().catch(() => ({}))
    if (d?.ok && d.layout && typeof world.applyCustomHospitalLayout === 'function') {
      lastCustomLayoutVerV24 = Number(d.layout.version || 0)
      world.applyCustomHospitalLayout(d.layout)
    }
  } catch {}
}
function syncCustomLayoutIfChangedV24(ver) {
  if (Number(ver || 0) !== lastCustomLayoutVerV24) void fetchAndApplyCustomLayoutV24()
}
setTimeout(() => void fetchAndApplyCustomLayoutV24(), 600)
if (typeof applyUniformVisualV23 === 'function') applyUniformVisualV23()
setTimeout(() => { if (typeof applyUniformVisualV23 === 'function') applyUniformVisualV23() }, 300)

function detectZoneShortNameV24() {
  const z = typeof detectCurrentZoneV23 === 'function' ? detectCurrentZoneV23() : { name: 'SunnyCare' }
  return z.name || 'SunnyCare'
}

async function sendBeckonToFriendV24(targetId, targetNick) {
  const r = await fetch('/api/player/beckon', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fromPlayerId: session.playerId,
      fromNickname: session.nickname,
      toPlayerId: targetId,
      zone: detectZoneShortNameV24(),
      floor: currentFloor,
      x: me.group.position.x,
      z: me.group.position.z,
    }),
  }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  if (!r || !r.ok) {
    showToast(d.error || (uiLang === 'vi' ? 'Cần kết bạn trước để quắc nhau!' : 'Accept friend request first!'), 3400)
    return
  }
  playDingDong([587, 784, 987])
  showAvatarShout(me, uiLang === 'vi' ? `🫶 ${targetNick} ơi, lại đây chơi nè!` : `🫶 Hey ${targetNick}, come over here!`, '', 3600)
  showToast(t('beckonSentToast', { name: targetNick }), 4000)
}

async function respondToBeckonV24(fromId, fromNick, accept, notifId, fallbackFloor = 1, fallbackX = 0, fallbackZ = 4) {
  const r = await fetch('/api/player/beckon/respond', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, fromId, accept, notifId }),
  }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  if (d.profile) applyPlayerProfile(d.profile)
  if (!accept) return
  const tgt = d.target || { id: fromId, nickname: fromNick, floor: fallbackFloor, x: fallbackX, z: fallbackZ }
  activeBeckonTargetV24 = {
    id: fromId,
    nickname: tgt.nickname || fromNick,
    floor: Number(tgt.floor || 1),
    x: Number(tgt.x ?? 0),
    z: Number(tgt.z ?? 4),
    autoWalking: false,
  }
  playDingDong([523, 659, 784])
  showToast(t('beckonAcceptedToast', { name: activeBeckonTargetV24.nickname }), 4600)
  updateBeckonFollowPillV24()
}

function updateBeckonFollowPillV24() {
  const pill = document.getElementById('beckon-follow-pill')
  const txt = document.getElementById('beckon-follow-text')
  const btnAuto = document.getElementById('btn-beckon-autowalk')
  if (!pill || !txt) return
  if (!activeBeckonTargetV24) { pill.classList.add('hidden'); return }
  const isVi = uiLang === 'vi'
  const flNote = activeBeckonTargetV24.floor !== currentFloor ? ` (${activeBeckonTargetV24.floor}F)` : ''
  txt.textContent = isVi
    ? `🫶 Đang hướng tới ${activeBeckonTargetV24.nickname}${flNote}`
    : `🫶 Heading to ${activeBeckonTargetV24.nickname}${flNote}`
  if (btnAuto) {
    btnAuto.textContent = isVi ? `🚶 Đi tới chỗ ${activeBeckonTargetV24.nickname}` : `🚶 Walk to ${activeBeckonTargetV24.nickname}`
  }
  pill.classList.remove('hidden')
}

document.getElementById('btn-beckon-autowalk').onclick = () => {
  if (!activeBeckonTargetV24) return
  if (activeBeckonTargetV24.floor !== currentFloor) {
    switchHospitalFloor(activeBeckonTargetV24.floor)
  }
  activeBeckonTargetV24.autoWalking = true
  isSeated = false
  clickTarget = new THREE.Vector3(activeBeckonTargetV24.x, 0, activeBeckonTargetV24.z)
  showToast(uiLang === 'vi'
    ? `🚶 Đang tự động đi tới chỗ ${activeBeckonTargetV24.nickname}... (Bấm phím mũi tên để tự lái)`
    : `🚶 Auto-walking to ${activeBeckonTargetV24.nickname}... (Use Arrow/WASD keys to walk manually)`, 3400)
}
document.getElementById('btn-beckon-cancel').onclick = () => {
  activeBeckonTargetV24 = null
  clickTarget = null
  updateBeckonFollowPillV24()
}

setInterval(async () => {
  if (!activeBeckonTargetV24) return
  const liveAv = remotePlayers.get(activeBeckonTargetV24.id)
  if (liveAv) {
    activeBeckonTargetV24.x = liveAv.group.position.x
    activeBeckonTargetV24.z = liveAv.group.position.z
    activeBeckonTargetV24.floor = currentFloor
  } else {
    try {
      const r = await fetch(`/api/lobby/locate?playerId=${encodeURIComponent(activeBeckonTargetV24.id)}`)
      const d = r.ok ? await r.json().catch(() => ({})) : {}
      if (d?.ok && d.online) {
        activeBeckonTargetV24.floor = Number(d.floor || 1)
        activeBeckonTargetV24.x = Number(d.x || 0)
        activeBeckonTargetV24.z = Number(d.z || 4)
      }
    } catch {}
  }
  if (activeBeckonTargetV24.autoWalking && activeBeckonTargetV24.floor === currentFloor) {
    clickTarget = new THREE.Vector3(activeBeckonTargetV24.x, 0, activeBeckonTargetV24.z)
  }
  const dist = Math.hypot(me.group.position.x - activeBeckonTargetV24.x, me.group.position.z - activeBeckonTargetV24.z)
  if (activeBeckonTargetV24.floor === currentFloor && dist < 2.5) {
    const metName = activeBeckonTargetV24.nickname
    activeBeckonTargetV24 = null
    clickTarget = null
    playDingDong([523, 659, 784, 1046])
    showAvatarShout(me, uiLang === 'vi' ? `👋 Tới chỗ ${metName} rồi nè!` : `👋 Made it to ${metName}!`, '', 3400)
    showToast(t('beckonArrivedToast', { name: metName }), 3800)
  }
  updateBeckonFollowPillV24()
}, 900)

window.addEventListener('keydown', (e) => {
  if (activeBeckonTargetV24 && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    activeBeckonTargetV24.autoWalking = false
  }
})

const _origRefreshPopV24 = typeof refreshPopPlayerCard === 'function' ? refreshPopPlayerCard : null
if (_origRefreshPopV24) {
  refreshPopPlayerCard = function () {
    _origRefreshPopV24()
    const btnB = document.getElementById('btn-pop-beckon')
    if (btnB && poppedPlayer) {
      const isFriend = getFriendRelation(poppedPlayer.id) === 'friends'
      btnB.classList.toggle('hidden', !isFriend)
      btnB.textContent = t('beckonBtn')
    }
  }
}
document.getElementById('btn-pop-beckon').onclick = () => {
  if (poppedPlayer) void sendBeckonToFriendV24(poppedPlayer.id, poppedPlayer.nickname)
}

document.getElementById('btn-open-friends').onclick = () => {
  const list = document.getElementById('friends-list')
  const friends = playerProfile.friends || []
  const isVi = uiLang === 'vi'
  if (!friends.length) {
    list.innerHTML = `<div style="font-size:13px;color:var(--muted);padding:10px;text-align:center;">${isVi ? 'Chưa có bạn bè nào — bấm vào người chơi khác hoặc thẻ thông báo người mới join để kết bạn nhé!' : 'No friends yet — tap other players or join banners to add friends!'}</div>`
  } else {
    list.innerHTML = friends.map((f) => {
      const liveP = allOnlinePlayersMap.get(f.id)
      const av = remotePlayers.get(f.id)
      const isOnline = Boolean(liveP || av)
      let loc = isVi ? '⚪ Offline' : '⚪ Offline'
      if (isOnline) {
        const fl = Number(liveP?.floor || currentFloor || 1)
        if (fl > 1) {
          loc = isVi ? `🟢 Online · Tầng ${fl}F` : `🟢 Online · Floor ${fl}F`
        } else {
          const z = Number(liveP?.z ?? av?.group?.position?.z ?? 0)
          loc = isVi
            ? (z < -20 ? '🟢 Online · 1F Gym/Hộ Sinh' : z < -7 ? '🟢 Online · 1F Phòng Khám' : z < 10 ? '🟢 Online · 1F Sảnh/Tây' : z < 27 ? '🟢 Online · 1F Cấp Cứu/Spa' : '🟢 Online · 1F Căn Tin/Phố')
            : (z < -20 ? '🟢 Online · 1F Gym/Maternity' : z < -7 ? '🟢 Online · 1F Clinics' : z < 10 ? '🟢 Online · 1F Lobby/West' : z < 27 ? '🟢 Online · 1F ER/Spa' : '🟢 Online · 1F Canteen/City')
        }
      }
      return `
        <div class="ward-order-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><strong>👤 ${escapeHtml(f.nickname)}</strong><div style="font-size:11.5px;color:var(--muted);">${loc}</div></div>
          <div style="display:flex;gap:5px;">
            ${isOnline ? `<button type="button" class="btn btn-amber" data-fr-beckon="${escapeHtml(f.id)}" data-fr-nick="${escapeHtml(f.nickname)}" style="padding:5px 9px;font-size:11.5px;">🫶 ${isVi ? 'Quắc Lại Đây' : 'Beckon'}</button>` : ''}
            <button type="button" class="btn btn-teal" data-fr-hi="${escapeHtml(f.id)}" data-fr-nick="${escapeHtml(f.nickname)}" style="padding:5px 9px;font-size:11.5px;">👋 Hi</button>
          </div>
        </div>
      `
    }).join('')
    list.querySelectorAll('[data-fr-beckon]').forEach((b) => {
      b.onclick = () => {
        document.getElementById('modal-friends').classList.add('hidden')
        void sendBeckonToFriendV24(b.dataset.frBeckon, b.dataset.frNick)
      }
    })
    list.querySelectorAll('[data-fr-hi]').forEach((b) => {
      b.onclick = () => void doSayHiToPlayer(b.dataset.frHi, b.dataset.frNick)
    })
  }
  document.getElementById('modal-friends').classList.remove('hidden')
}

const _origRenderSocialNotifsV24 = renderSocialNotifications
renderSocialNotifications = function () {
  _origRenderSocialNotifsV24()
  const stack = document.getElementById('social-notif-stack')
  if (!stack) return
  const beckons = (playerProfile?.socialNotifs || []).filter((n) => n.type === 'beckon' && !dismissedNotifIds.has(n.id))
  if (!beckons.length) return
  const isVi = uiLang === 'vi'
  const extraHtml = beckons.slice(0, 2).map((n) => `
    <div class="social-notif-card" style="border:2px solid #0284c7;background:#f0f9ff;">
      <div style="font-size:13px;font-weight:800;color:#0c4a6e;">
        ${isVi ? `🫶 ${escapeHtml(n.fromNickname)} đang quắc bạn đi về phía họ (${escapeHtml(n.zone || 'SunnyCare')})!` : escapeHtml(n.text)}
      </div>
      <div style="display:flex;gap:6px;">
        <button type="button" class="btn btn-teal" data-bk-yes="${escapeHtml(n.fromId)}" data-bk-nick="${escapeHtml(n.fromNickname)}" data-bk-id="${escapeHtml(n.id)}" data-bk-fl="${Number(n.floor || 1)}" data-bk-x="${Number(n.x || 0)}" data-bk-z="${Number(n.z || 4)}" style="flex:1;padding:6px 8px;font-size:12px;">${isVi ? '🚶 Đồng ý đi tới' : '🚶 Accept & Follow'}</button>
        <button type="button" class="btn" data-bk-no="${escapeHtml(n.fromId)}" data-bk-nick="${escapeHtml(n.fromNickname)}" data-bk-id="${escapeHtml(n.id)}" style="padding:6px 10px;font-size:12px;">${isVi ? '✕ Để sau' : '✕ Later'}</button>
      </div>
    </div>
  `).join('')
  stack.insertAdjacentHTML('afterbegin', extraHtml)
  stack.querySelectorAll('[data-bk-yes]').forEach((b) => {
    b.onclick = () => void respondToBeckonV24(b.dataset.bkYes, b.dataset.bkNick, true, b.dataset.bkId, Number(b.dataset.bkFl), Number(b.dataset.bkX), Number(b.dataset.bkZ))
  })
  stack.querySelectorAll('[data-bk-no]').forEach((b) => {
    b.onclick = () => void respondToBeckonV24(b.dataset.bkNo, b.dataset.bkNick, false, b.dataset.bkId)
  })
}

function handleRecentJoinsV24(joins) {
  const stack = document.getElementById('join-toast-stack')
  if (!stack || !session.nickname) return
  joins.forEach((j) => {
    if (!j.id || j.playerId === session.playerId || seenJoinEventIdsV24.has(j.id)) return
    seenJoinEventIdsV24.add(j.id)
    const isVi = uiLang === 'vi'
    const isFr = getFriendRelation(j.playerId) === 'friends'
    const card = document.createElement('div')
    card.className = 'join-toast-card'
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <span style="font-size:12.5px;font-weight:800;color:#0369a1;">${escapeHtml(t('joinedGameBanner', { name: j.nickname }))}</span>
        <button type="button" class="btn jn-close" style="padding:1px 6px;font-size:10.5px;">✕</button>
      </div>
      <div style="display:flex;gap:5px;">
        <button type="button" class="btn btn-amber jn-hi" style="flex:1;padding:5px 7px;font-size:11.5px;">${isVi ? '👋 Vẫy Chào' : '👋 Say Hi'}</button>
        ${isFr
          ? `<button type="button" class="btn btn-teal jn-beckon" style="flex:1;padding:5px 7px;font-size:11.5px;">🫶 ${isVi ? 'Quắc Lại' : 'Beckon'}</button>`
          : `<button type="button" class="btn btn-teal jn-friend" style="flex:1;padding:5px 7px;font-size:11.5px;">🤝 ${isVi ? 'Kết Bạn' : 'Add Friend'}</button>`
        }
      </div>
    `
    card.querySelector('.jn-close').onclick = () => card.remove()
    card.querySelector('.jn-hi').onclick = () => { void doSayHiToPlayer(j.playerId, j.nickname); card.remove() }
    const frBtn = card.querySelector('.jn-friend')
    if (frBtn) frBtn.onclick = () => { void sendOrAcceptFriendRequest(j.playerId, j.nickname); card.remove() }
    const bkBtn = card.querySelector('.jn-beckon')
    if (bkBtn) bkBtn.onclick = () => { void sendBeckonToFriendV24(j.playerId, j.nickname); card.remove() }
    stack.prepend(card)
    playDingDong([523, 659])
    setTimeout(() => { if (card.parentNode) card.remove() }, 15000)
  })
}

// --- V24 SAFE BOOTSTRAP ---
syncLangFlagBtns()
renderNurseNextPill()
setInterval(pollServer, 1200)
void pollServer()
animate()


// =========================================================================
// V25.1 SETTINGS CONTROLS GUIDE (DESKTOP vs MOBILE) + SESSION TOKEN BOOTSTRAP
// =========================================================================
let activeCtrlGuideTabV25 = isTouchDevice() ? 'mobile' : 'desktop'
function renderSettingsControlsGuideV25() {
  const body = document.getElementById('ctrl-guide-body')
  const bDesk = document.getElementById('btn-ctrl-tab-desk')
  const bMob = document.getElementById('btn-ctrl-tab-mob')
  if (!body) return
  if (bDesk) bDesk.className = activeCtrlGuideTabV25 === 'desktop' ? 'btn btn-teal' : 'btn'
  if (bMob) bMob.className = activeCtrlGuideTabV25 === 'mobile' ? 'btn btn-teal' : 'btn'
  const isVi = uiLang === 'vi'
  if (activeCtrlGuideTabV25 === 'desktop') {
    body.innerHTML = isVi
      ? `<div>• <strong>W A S D</strong> hoặc <strong>Phím Mũi Tên</strong>: Đi bộ</div>
         <div>• <strong>Click lên sàn</strong>: Tự tìm đường đi bộ qua cửa</div>
         <div>• <strong>Space</strong>: Nhảy (Jump) · <strong>E</strong> hoặc <strong>Click đồ vật</strong>: Tương tác</div>
         <div>• <strong>Giữ chuột kéo</strong>: Xoay camera · <strong>Cuộn / Pinch</strong>: Zoom to/nhỏ</div>
         <div>• <strong>V</strong>: Đổi góc nhìn thứ nhất (POV) · <strong>Enter</strong>: Nhắn bong bóng 3 giây</div>`
      : `<div>• <strong>W A S D</strong> or <strong>Arrow Keys</strong>: Walk</div>
         <div>• <strong>Click floor</strong>: Auto-walk with doorway pathfinding</div>
         <div>• <strong>Space</strong>: Jump · <strong>E</strong> or <strong>Click objects</strong>: Interact</div>
         <div>• <strong>Click &amp; Drag</strong>: Rotate camera · <strong>Scroll / Pinch</strong>: Zoom in/out</div>
         <div>• <strong>V</strong>: Toggle 1st-Person POV · <strong>Enter</strong>: 3s public shout</div>`
  } else {
    body.innerHTML = isVi
      ? `<div>• <strong>Joystick góc trái</strong>: Di chuyển nhân vật</div>
         <div>• <strong>Chạm lên sàn</strong>: Tự tìm đường đi bộ qua cửa</div>
         <div>• <strong>Nút ⬆️ Jump</strong>: Nhảy · <strong>Chạm đồ vật / Nút tương tác</strong>: Sử dụng</div>
         <div>• <strong>Vuốt 1 ngón trên màn hình</strong>: Xoay góc camera</div>
         <div>• <strong>Chụm / Mở 2 ngón (Pinch)</strong>: Phóng to / Thu nhỏ bản đồ</div>`
      : `<div>• <strong>Left Joystick</strong>: Walk around</div>
         <div>• <strong>Tap floor</strong>: Auto-walk through doorways</div>
         <div>• <strong>⬆️ Jump button</strong>: Jump · <strong>Tap object / Action button</strong>: Interact</div>
         <div>• <strong>1-Finger Swipe</strong>: Rotate camera view</div>
         <div>• <strong>2-Finger Pinch</strong>: Zoom in / out</div>`
  }
}
const _bDeskV25 = document.getElementById('btn-ctrl-tab-desk')
const _bMobV25 = document.getElementById('btn-ctrl-tab-mob')
if (_bDeskV25) _bDeskV25.onclick = () => { activeCtrlGuideTabV25 = 'desktop'; renderSettingsControlsGuideV25() }
if (_bMobV25) _bMobV25.onclick = () => { activeCtrlGuideTabV25 = 'mobile'; renderSettingsControlsGuideV25() }
renderSettingsControlsGuideV25()
void ensurePlayerSessionToken()


// =========================================================================
// V25.2 FAST TRAVEL MINIMAP + BILL-PAY MEDICINE + FLOOR 3 SAY AMEN + SURGERY & NURSERY INTERACTIONS
// =========================================================================
const _fullMapCanvasV252 = document.getElementById('full-map-canvas')
if (_fullMapCanvasV252) {
  _fullMapCanvasV252.style.cursor = 'pointer'
  _fullMapCanvasV252.addEventListener('click', (e) => {
    if (fullMapFloorV19 !== 1) return
    const rect = _fullMapCanvasV252.getBoundingClientRect()
    const cx = ((e.clientX - rect.left) / rect.width) * _fullMapCanvasV252.width
    const cy = ((e.clientY - rect.top) / rect.height) * _fullMapCanvasV252.height
    // [V26_1B2_MAP_CLICK_UNLOCK_AND_ALIGN]
    const wx = ((cx - 7) / (_fullMapCanvasV252.width - 14)) * (104 - -78) + -78
    const wz = ((cy - 7) / (_fullMapCanvasV252.height - 14)) * (78 - -54) + -54
    const hit = FAST_TRAVEL_ZONES_1F.find((z) => wx >= z.x1 && wx <= z.x2 && wz >= z.z1 && wz <= z.z2)
    if (!hit) return
    if (currentFloor !== 1) switchHospitalFloor(1)
    warpPlayerTo(hit.tx, hit.tz, 0)
    document.getElementById('modal-full-map')?.classList.add('hidden')
    playDingDong([523, 659])
    // [V26_1B3_FAST_TRAVEL_TOAST_VI]
    showToast(uiLang === 'vi' ? `⚡ Dịch chuyển nhanh tới ${hit.fullVi || hit.full}!` : `⚡ Fast-traveled to ${hit.full}!`, 2400)
  })
}

async function doPayBillMedicineV252(targetId, targetNickname) {
  const r = await fetch('/api/player/pay-bill', {
    method: 'POST', headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, targetId, targetNickname }),
  }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  if (!r || !r.ok) { showToast(d.error || 'Need Bill-Pay Medicine from WC sink!', 3000); return }
  if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
  playDingDong([523, 659, 784, 1046])
  showAvatarShout(me, uiLang === 'vi' ? `💊 Đã trả sạch viện phí cho ${targetNickname}!` : `💊 Paid ${targetNickname}'s entire hospital bill!`, '', 3600)
  if (!d.isRealTarget && typeof world.triggerNpcCelebrate === 'function') world.triggerNpcCelebrate(targetNickname)
  showToast(uiLang === 'vi' ? `💊🎉 Đã thanh toán viện phí cho ${targetNickname}! +${d.xpAdded || 10} XP · +${d.coinsAdded || 12} 🪙` : `💊🎉 Paid ${targetNickname}'s hospital bill! +${d.xpAdded || 10} XP · +${d.coinsAdded || 12} 🪙`, 4200)
  refreshPopPlayerCard()
}

async function doChapelComfortV252(targetId, targetNickname) {
  const r = await fetch('/api/chapel/comfort', {
    method: 'POST', headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, targetId, targetNickname }),
  }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  if (!r || !r.ok) return
  if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
  playDingDong([523, 659, 784])
  showAvatarShout(me, uiLang === 'vi' ? `🙏 Amen! Chúc ${targetNickname} bình an nhé!` : `🙏 Amen! Peace & healing to ${targetNickname}!`, '', 3400)
  const dropMsg = d.lootDrop ? (uiLang === 'vi' ? ` · Nhận ${d.lootDrop.labelVi}` : ` · Received ${d.lootDrop.labelEn}`) : ''
  showToast((uiLang === 'vi' ? `🙏 Đã gửi lời an ủi & Say Amen tới ${targetNickname}!${d.xpAdded ? ` +${d.xpAdded} XP` : ''}` : `🙏 Comforted & said Amen with ${targetNickname}!${d.xpAdded ? ` +${d.xpAdded} XP` : ''}`) + dropMsg, 4400)
}

const _origRefreshPopV252 = refreshPopPlayerCard
refreshPopPlayerCard = function () {
  _origRefreshPopV252()
  if (!poppedPlayer) return
  const bPay = document.getElementById('btn-pop-paybill')
  const bAmen = document.getElementById('btn-pop-amen')
  const medQty = Number(playerProfile?.inventory?.med_bill_voucher || 0)
  if (bPay) {
    bPay.classList.toggle('hidden', medQty <= 0)
    bPay.textContent = uiLang === 'vi' ? `💊 Trả Viện Phí (${medQty})` : `💊 Pay Bill (${medQty})`
  }
  if (bAmen) bAmen.classList.toggle('hidden', currentFloor !== 3)
}
const _bPopPay = document.getElementById('btn-pop-paybill')
if (_bPopPay) _bPopPay.onclick = () => { if (poppedPlayer) void doPayBillMedicineV252(poppedPlayer.id, poppedPlayer.nickname) }
const _bPopAmen = document.getElementById('btn-pop-amen')
if (_bPopAmen) _bPopAmen.onclick = () => { if (poppedPlayer) void doChapelComfortV252(poppedPlayer.id, poppedPlayer.nickname) }

const _origHandleInteractV252 = handleInteract
handleInteract = function (kind, deptId = null, extra = {}) {
  if (kind === 'chapel_comfort') {
    void doChapelComfortV252('chapel_' + (extra?.npcName || 'visitor'), extra?.npcName || 'Visitor')
    return
  }
  if (kind === 'npc_person') {
    const npcName = extra?.npcName || (uiLang === 'vi' ? 'Bệnh Nhân' : 'Patient')
    if (Number(playerProfile?.inventory?.med_bill_voucher || 0) > 0) {
      void doPayBillMedicineV252('npc_' + npcName, npcName)
    } else {
      playDingDong([523, 659])
      showAvatarShout(me, `👋 Hi ${npcName}!`, '', 2400)
      showToast(uiLang === 'vi' ? `👋 Chào ${npcName}! (Rửa tay ở WC 1F để nhận 💊 Thuốc trả viện phí tặng họ nhảy lên ăn mừng nhé!)` : `👋 Hi ${npcName}! (Wash hands at 1F WC to get 💊 Bill-Pay Medicine to gift them!)`, 3800)
    }
    return
  }
  if (kind === 'surgery_room' || kind === 'nursery_room') {
    const actKind = kind === 'surgery_room' ? 'surgery' : 'nursery'
    void fetch('/api/wings/activity', {
      method: 'POST', headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, kind: actKind }),
    }).then((r) => r.ok ? r.json() : null).then((d) => {
      if (d?.profile) applyPlayerProfile(d.profile, d.leveledUp)
      playDingDong([523, 659, 784])
      const dropTxt = d?.lootDrop ? (uiLang === 'vi' ? ` · Nhận ${d.lootDrop.labelVi}` : ` · Found ${d.lootDrop.labelEn}`) : ''
      if (actKind === 'surgery') {
        showAvatarShout(me, uiLang === 'vi' ? '🔪 Quan sát & hỗ trợ ca phẫu thuật thành công!' : '🔪 Assisted surgical team in the OR!', '', 3400)
        showToast((d?.xpAdded ? (uiLang === 'vi' ? `🔪 Hỗ trợ Phòng Phẫu Thuật! +${d.xpAdded} XP · +${d.coinsAdded || 22} 🪙` : `🔪 Surgery Center assist! +${d.xpAdded} XP · +${d.coinsAdded || 22} 🪙`) : (uiLang === 'vi' ? '🔪 Các bác sĩ đang phẫu thuật trực tiếp cho bệnh nhân!' : '🔪 Surgeons are actively operating in OR-2!')) + dropTxt, 4200)
      } else {
        showAvatarShout(me, uiLang === 'vi' ? '👶 Các em bé sơ sinh trong phòng NICU dễ thương quá!' : '👶 Visiting the adorable newborns in NICU!', '', 3400)
        showToast((d?.xpAdded ? (uiLang === 'vi' ? `👶 Thăm Phòng Em Bé Sơ Sinh! +${d.xpAdded} XP · +${d.coinsAdded || 20} 🪙` : `👶 Visited Newborn Nursery! +${d.xpAdded} XP · +${d.coinsAdded || 20} 🪙`) : (uiLang === 'vi' ? '👶 Phòng Em Bé Sơ Sinh & Lồng Ấp NICU ấm áp!' : '👶 Cozy Newborn Nursery & NICU!')) + dropTxt, 4200)
      }
    }).catch(() => {})
    return
  }
  return _origHandleInteractV252(kind, deptId, extra)
}

if (typeof world.setPlayerLevelVisual === 'function') {
  world.setPlayerLevelVisual(Number(playerProfile?.level || 1), false, Boolean(playerProfile?.cinemaPassActive) || Number(playerProfile?.inventory?.cinema_pass || 0) > 0)
}


// =========================================================================
// V25.3 LIVE STAFF CELEBRATIONS (CHECK-IN & MARKET BUY) + 5 SURPRISE EVENTS!
// =========================================================================
const _seenRecentEventsV253 = new Set()
function handleRecentEventsV253(list) {
  if (!Array.isArray(list)) return
  for (const ev of list) {
    if (!ev?.id || _seenRecentEventsV253.has(ev.id)) continue
    _seenRecentEventsV253.add(ev.id)
    if (ev.type === 'checkin' && typeof world.triggerReceptionCelebrate === 'function') {
      world.triggerReceptionCelebrate(ev.nickname || 'Guest')
    } else if (ev.type === 'market_buy' && typeof world.triggerMarketCelebrate === 'function') {
      world.triggerMarketCelebrate(ev.nickname || 'Guest', ev.itemName || '')
    } else if (ev.type === 'staff_highfive' && typeof world.triggerStaffHighFive === 'function') {
      world.triggerStaffHighFive(ev.staffId, ev.bossName || '👑 Boss Sunny', ev.bossX, ev.bossZ)
    }
  }
}

async function claimSurpriseEventV253(kind, successVi, successEn) {
  const r = await fetch('/api/events/surprise', {
    method: 'POST', headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, kind }),
  }).catch(() => null)
  const d = r ? await r.json().catch(() => ({})) : {}
  if (!r || !r.ok) return null
  if (d.profile) applyPlayerProfile(d.profile, d.leveledUp)
  if (!d.alreadyClaimed) {
    playDingDong([523, 659, 784, 1046])
    const dropTxt = d.lootDrop ? (uiLang === 'vi' ? ` · Nhận ${d.lootDrop.labelVi}` : ` · Got ${d.lootDrop.labelEn}`) : ''
    showToast((uiLang === 'vi' ? successVi : successEn) + (d.xpAdded ? ` +${d.xpAdded} XP` : '') + (d.coinsAdded ? ` · +${d.coinsAdded} 🪙` : '') + dropTxt, 4200)
  } else {
    showToast(uiLang === 'vi' ? '✨ Bạn vừa tham gia sự kiện bất ngờ này rồi, chờ lượt sau nha!' : '✨ You already joined this surprise event — catch the next one!', 2600)
  }
  return d
}

function openLostVisitorModalV253() {
  const st = typeof world.getActiveSurpriseState === 'function' ? world.getActiveSurpriseState() : null
  const q = st?.lostQuestion
  if (!q) {
    showToast(uiLang === 'vi' ? '🧭 Vị khách vừa tìm được đường rồi!' : '🧭 That visitor already found their way!', 2400)
    return
  }
  const modal = document.getElementById('modal-lost-visitor')
  const qEl = document.getElementById('lost-q-text')
  const optsEl = document.getElementById('lost-q-opts')
  if (!modal || !qEl || !optsEl) return
  const isVi = uiLang === 'vi'
  qEl.textContent = isVi ? q.qVi : q.qEn
  const opts = isVi ? q.optsVi : q.optsEn
  optsEl.innerHTML = opts.map((txt, idx) => `<button type="button" class="btn btn-teal" data-lidx="${idx}" style="width:100%;padding:10px 12px;text-align:left;font-size:13px;">➡️ ${txt}</button>`).join('')
  optsEl.querySelectorAll('button[data-lidx]').forEach((b) => {
    b.onclick = () => {
      const picked = Number(b.dataset.lidx)
      modal.classList.add('hidden')
      if (picked === q.ans) {
        if (typeof world.completeLostVisitorQuest === 'function') world.completeLostVisitorQuest()
        showAvatarShout(me, isVi ? '🧭 Đi lối này nè bạn ơi!' : '🧭 Right this way!', '', 2800)
        void claimSurpriseEventV253('lost_visitor', '🧭 Chỉ đường siêu chuẩn!', '🧭 Great directions!')
      } else {
        playDingDong([320, 260])
        showToast(isVi ? '😅 Hình như ngược đường rồi, mở Bản Đồ xem thử rồi chỉ lại nhé!' : '😅 Oops, wrong way! Check the Map and try again!', 3000)
      }
    }
  })
  modal.classList.remove('hidden')
}
const _bCloseLost = document.getElementById('btn-close-lost')
if (_bCloseLost) _bCloseLost.onclick = () => document.getElementById('modal-lost-visitor')?.classList.add('hidden')

const _origHandleInteractV253 = handleInteract
handleInteract = function (kind, deptId = null, extra = {}) {
  if (kind === 'lost_visitor_quest') { openLostVisitorModalV253(); return }
  if (kind === 'break_party_join') {
    showAvatarShout(me, uiLang === 'vi' ? '🎉 Quẩy giờ giải lao cùng Bác sĩ & Y tá!!' : '🎉 Joining Sunny Break Time with Staff!!', '', 3200)
    void claimSurpriseEventV253('break_party', '🎉 Vui quá! Tham gia Giờ Giải Lao Sunny!', '🎉 Joined Sunny Break Time!')
    return
  }
  if (kind === 'baby_parade_cheer') {
    showAvatarShout(me, uiLang === 'vi' ? '👶💖 Chúc mừng em bé mới chào đời!!' : '👶💖 Welcome little newborn!!', '', 3200)
    void claimSurpriseEventV253('baby_parade', '👶💖 Chúc mừng em bé sang Phòng Sơ Sinh!', '👶💖 Cheered the Newborn Parade!')
    return
  }
  if (kind === 'chef_flash_soup') {
    showAvatarShout(me, uiLang === 'vi' ? '🍲 Cảm ơn Chef Sunny tặng Súp Vàng!' : '🍲 Thanks Chef Sunny for the free Golden Soup!', '', 3200)
    void claimSurpriseEventV253('chef_soup', '🍲 Nhận thành công Súp Vàng miễn phí từ Chef Sunny!', '🍲 Claimed Free Golden Soup from Chef Sunny!')
    return
  }
  return _origHandleInteractV253(kind, deptId, extra)
}

const _origApplyProfV253 = applyPlayerProfile
applyPlayerProfile = function (prof, announceLevelUp = false) {
  _origApplyProfV253(prof, announceLevelUp)
  if (typeof updateAccountChipV19 === 'function') updateAccountChipV19()
}


// =========================================================================
// V26 STEP 1: DOCTOR PAGER + UNDER-18 TOGGLE + "3 FUN THINGS TODAY" + NEUTRAL DOCTOLIB LINK
// =========================================================================
var checkinIsUnder18V26 = false
var lastDoctorRealMsgIdV26 = ''
var pagerHasUnreadV26 = false
var fun3CollapsedV26 = false

const _bAge18 = document.getElementById('btn-ci-age-18plus')
const _bAgeU18 = document.getElementById('btn-ci-age-u18')
function syncCiAgeButtonsV26() {
  if (!_bAge18 || !_bAgeU18) return
  _bAge18.className = checkinIsUnder18V26 ? 'btn' : 'btn btn-teal'
  _bAgeU18.className = checkinIsUnder18V26 ? 'btn btn-amber' : 'btn'
}
if (_bAge18) _bAge18.onclick = () => { checkinIsUnder18V26 = false; syncCiAgeButtonsV26() }
if (_bAgeU18) _bAgeU18.onclick = () => { checkinIsUnder18V26 = true; syncCiAgeButtonsV26() }

function getDoctolibSearchUrlV26(dept) {
  const map = {
    er: 'https://www.doctolib.fr/medecin-generaliste',
    internal: 'https://www.doctolib.fr/medecin-generaliste',
    surgery: 'https://www.doctolib.fr/chirurgien-visceral-et-digestif',
    ent_derm: 'https://www.doctolib.fr/dermatologue',
    uro_psych: 'https://www.doctolib.fr/urologue',
  }
  return map[dept] || 'https://www.doctolib.fr/medecin-generaliste'
}

function updateDoctorPagerV26() {
  const pill = document.getElementById('doctor-pager-pill')
  const txtEl = document.getElementById('doctor-pager-text')
  const docLink = document.getElementById('btn-sum-doctolib')
  if (docLink) {
    docLink.href = getDoctolibSearchUrlV26(ticketData?.department || session.department || 'internal')
    docLink.textContent = uiLang === 'vi' ? '🔎 Tìm bác sĩ chuyên khoa thật trên Doctolib ↗' : '🔎 Find a Real Specialist on Doctolib ↗'
  }
  if (!pill || !txtEl) return
  const chatVisible = !document.getElementById('consult-panel')?.classList.contains('hidden')
  const hasActive = Boolean(ticketData && ['waiting', 'called', 'in_consult'].includes(ticketData.status))
  if (!hasActive || chatVisible) {
    pill.classList.add('hidden')
    return
  }
  pill.classList.remove('hidden')
  if (pagerHasUnreadV26) {
    pill.style.background = '#0d9488'
    pill.style.color = '#ffffff'
    pill.style.borderColor = '#fef08a'
    txtEl.textContent = uiLang === 'vi' ? '🔔 Bác Sĩ vừa nhắn! Bấm Mở Chat ngay' : '🔔 Doctor replied! Tap to Open Chat'
  } else {
    pill.style.background = '#ffffff'
    pill.style.color = '#134e4a'
    pill.style.borderColor = '#0d9488'
    txtEl.textContent = uiLang === 'vi' ? '📟 Bác Sĩ đang xem hồ sơ · Tự do dạo chơi!' : '📟 Doctor reviewing chart · Explore freely!'
  }
}

function checkDoctorPagerBuzzV26(tkt) {
  if (!tkt || !Array.isArray(tkt.messages)) { updateDoctorPagerV26(); return }
  const realDocMsgs = tkt.messages.filter((m) => (m.role === 'doctor' || m.role === 'director') && !m.screeningAuto)
  const latest = realDocMsgs[realDocMsgs.length - 1]
  if (latest && latest.id !== lastDoctorRealMsgIdV26) {
    const firstBoot = !lastDoctorRealMsgIdV26
    lastDoctorRealMsgIdV26 = latest.id
    const chatVisible = !document.getElementById('consult-panel')?.classList.contains('hidden')
    if (!firstBoot && !chatVisible) {
      pagerHasUnreadV26 = true
      playDingDong([659, 880, 1046])
      showToast(uiLang === 'vi' ? '📟 Ting-Tong! Bác Sĩ SunnyCare vừa nhắn tin cho bạn!' : '📟 Ting-Tong! Your SunnyCare doctor just replied!', 5200)
    }
  }
  updateDoctorPagerV26()
}

const _bPagerPill = document.getElementById('doctor-pager-pill')
if (_bPagerPill) {
  _bPagerPill.onclick = () => {
    pagerHasUnreadV26 = false
    document.getElementById('consult-panel')?.classList.remove('hidden')
    renderConsultHud()
    updateDoctorPagerV26()
  }
}

const _bMinConsultV26 = document.getElementById('btn-min-consult')
if (_bMinConsultV26) {
  _bMinConsultV26.addEventListener('click', () => setTimeout(updateDoctorPagerV26, 40))
}

const _bConsultQuiz = document.getElementById('btn-consult-quiz')
if (_bConsultQuiz) {
  _bConsultQuiz.onclick = () => {
    if (typeof openMedSnackTvModalV18 === 'function') void openMedSnackTvModalV18()
  }
}
const _bConsultRoam = document.getElementById('btn-consult-pager-roam')
if (_bConsultRoam) {
  _bConsultRoam.onclick = () => {
    document.getElementById('consult-panel')?.classList.add('hidden')
    if (inExamRoom && typeof exitExamRoom === 'function') exitExamRoom()
    updateDoctorPagerV26()
    showToast(uiLang === 'vi' ? '📟 Đã bật Máy Nhắn Tin! Bạn cứ đi chơi cả 4 tầng, khi bác sĩ nhắn sẽ báo ngay.' : '📟 Doctor Pager On! Explore all 4 floors freely — we\'ll chime when your doctor replies.', 4500)
  }
}

function renderFun3CardV26() {
  const card = document.getElementById('fun3-card')
  const listEl = document.getElementById('fun3-list')
  const titleEl = document.getElementById('fun3-title')
  if (!card || !listEl || !titleEl) return
  if (fun3CollapsedV26 || !session.nickname || inExamRoom || exitedGameFlag) {
    card.classList.add('hidden')
    return
  }
  const isVi = uiLang === 'vi'
  titleEl.textContent = isVi ? '✨ 3 Việc Vui Hôm Nay' : '✨ 3 Fun Things Today'
  const cd = playerProfile?.cooldowns || {}
  const petsCared = Number(playerProfile?.petCareCountToday || 0)
  const items = [
    { done: Boolean(cd.chapelDoneToday), icon: '🕯️', label: isVi ? 'Thắp nến Nhà Thờ (3F)' : 'Light a Candle (3F)', floor: 3 },
    { done: petsCared > 0, icon: '🐾', label: isVi ? 'Chăm chó mèo hoang (4F)' : 'Heal a Stray Pet (4F)', floor: 4 },
    { done: Number(playerProfile?.deliveriesCount || 0) > 0, icon: '🍲', label: isVi ? 'Giao nước/cơm ER (1F)' : 'Deliver ER Meal (1F)', floor: 1 },
  ]
  listEl.innerHTML = items.map((it) => `
    <button type="button" data-fun3-fl="${it.floor}" style="display:flex;align-items:center;gap:6px;width:100%;text-align:left;padding:5px 7px;border-radius:9px;border:1px solid ${it.done ? '#bbf7d0' : '#f1f5f9'};background:${it.done ? '#f0fdf4' : '#ffffff'};cursor:pointer;font-size:11.5px;font-weight:700;color:${it.done ? '#15803d' : '#1e293b'};text-decoration:${it.done ? 'line-through' : 'none'};">
      <span>${it.done ? '✅' : it.icon}</span>
      <span style="flex:1;">${it.label}</span>
    </button>
  `).join('')
  listEl.querySelectorAll('button[data-fun3-fl]').forEach((btn) => {
    btn.onclick = () => {
      const fl = Number(btn.dataset.fun3Fl || 1)
      if (typeof switchHospitalFloor === 'function' && fl !== currentFloor) switchHospitalFloor(fl)
    }
  })
  card.classList.remove('hidden')
}
const _bFun3Toggle = document.getElementById('btn-fun3-toggle')
if (_bFun3Toggle) _bFun3Toggle.onclick = () => { fun3CollapsedV26 = true; renderFun3CardV26() }
setTimeout(() => { renderFun3CardV26(); updateDoctorPagerV26() }, 1200)

// [V26_1A_CLIENT_FLOW]
;(function initV261AConsultFlow() {
  var URG_CHIPS = {
    en: ['Chest pain / pressure', 'Trouble breathing', 'Heavy bleeding', 'Fainting / confusion', 'Severe worsening pain', 'Thoughts of harming myself'],
    vi: ['Đau / tức ngực', 'Khó thở', 'Chảy máu nhiều', 'Ngất / lú lẫn', 'Đau nặng lên nhanh', 'Ý nghĩ tự làm hại bản thân'],
  }
  var pickedUrg = new Set(), lastNotifId = ''
  const rKey = (id) => 'sunnycare_v261a_lastread_' + String(id || '')
  const getRead = (id) => { try { return localStorage.getItem(rKey(id)) || '' } catch { return '' } }
  const isNotifMsg = (m) => Boolean(m && (m.kind === 'mei_nudge' || m.kind === 'mei_nudge_post' || ((m.role === 'doctor' || m.role === 'director') && !m.screeningAuto)))

  function markRead(tkt) {
    if (!tkt?.messages?.length) return
    const last = tkt.messages[tkt.messages.length - 1]
    if (last?.id) { lastNotifId = last.id; try { localStorage.setItem(rKey(tkt.id), last.id) } catch {} }
    pagerHasUnreadV26 = false
  }
  function countUnread(tkt) {
    if (!tkt?.messages?.length) return 0
    const lr = getRead(tkt.id), si = lr ? tkt.messages.findIndex((m) => m.id === lr) : -1
    let c = 0
    for (let i = si + 1; i < tkt.messages.length; i++) if (isNotifMsg(tkt.messages[i])) c += 1
    return c
  }
  function renderQueueStrip() {
    const uBadge = document.getElementById('room-urgent-badge'), strip = document.getElementById('consult-queue-strip')
    const qText = document.getElementById('consult-queue-text'), uBtn = document.getElementById('btn-consult-urgent-v261a')
    if (!ticketData) { uBadge?.classList.add('hidden'); strip?.classList.add('hidden'); return }
    const isVi = uiLang === 'vi', isUrg = Boolean(ticketData.urgentFlag || ticketData.urgency === 'urgent')
    if (uBadge) { uBadge.classList.toggle('hidden', !isUrg); uBadge.textContent = isVi ? '🚨 KHẨN · URGENT' : '🚨 URGENT' }
    const qs = window.__lastQueueStatusV261A, active = ['waiting', 'called', 'in_consult'].includes(ticketData.status)
    if (strip && qText) {
      strip.classList.toggle('hidden', !active)
      if (active) {
        strip.style.background = isUrg ? '#fef2f2' : '#f0fdfa'; strip.style.borderColor = isUrg ? '#fecaca' : '#99f6e4'; strip.style.color = isUrg ? '#991b1b' : '#115e59'
        if (qs?.doctorReplied) qText.textContent = isVi ? '🩺 Bác sĩ đang trao đổi cùng bạn' : '🩺 Your doctor is in chat'
        else if (qs) qText.textContent = isVi ? `📋 Hàng đợi #${qs.position}/${qs.total} · ${qs.rangeVi}` : `📋 Queue #${qs.position}/${qs.total} · ${qs.rangeEn}`
        else qText.textContent = isVi ? '📋 Hồ sơ đang chờ bác sĩ · Trong ít phút tới' : '📋 Chart queued · Within a few minutes'
      }
    }
    if (uBtn) { uBtn.classList.toggle('hidden', isUrg); uBtn.textContent = isVi ? '🚨 Trở nặng?' : '🚨 Getting worse?' }
  }

  const _baseRenderConsult = renderConsultHud
  renderConsultHud = function () {
    _baseRenderConsult(); renderQueueStrip()
    if (!document.getElementById('consult-panel')?.classList.contains('hidden') && ticketData) markRead(ticketData)
    updateDoctorPagerV26()
  }

  updateDoctorPagerV26 = function () {
    const pill = document.getElementById('doctor-pager-pill'), txt = document.getElementById('doctor-pager-text')
    const badge = document.getElementById('doctor-pager-badge'), icon = document.getElementById('doctor-pager-icon')
    const docLink = document.getElementById('btn-sum-doctolib')
    if (docLink) {
      docLink.href = getDoctolibSearchUrlV26(ticketData?.department || session.department || 'internal')
      docLink.textContent = uiLang === 'vi' ? '🔎 Tìm bác sĩ chuyên khoa thật trên Doctolib ↗' : '🔎 Find a Real Specialist on Doctolib ↗'
    }
    if (!pill || !txt) return
    const chatVis = !document.getElementById('consult-panel')?.classList.contains('hidden')
    const hasAct = Boolean(ticketData && ['waiting', 'called', 'in_consult', 'awaiting_labs', 'report_ready'].includes(ticketData.status))
    if (!hasAct || chatVis || exitedGameFlag) { pill.classList.add('hidden'); return }
    pill.classList.remove('hidden')
    const isVi = uiLang === 'vi', isUrg = Boolean(ticketData.urgentFlag || ticketData.urgency === 'urgent')
    const unread = countUnread(ticketData), qs = window.__lastQueueStatusV261A
    if (badge) { badge.classList.toggle('hidden', unread <= 0); badge.textContent = String(unread) }
    if (icon) icon.textContent = isUrg ? '🚨' : (unread > 0 ? '🔔' : '💬')
    if (unread > 0) {
      pill.style.background = isUrg ? '#dc2626' : '#0d9488'; pill.style.color = '#fff'; pill.style.borderColor = '#fef08a'
      txt.textContent = isVi ? `Mở Chat (#${ticketData.ticketCode}) · Có tin mới!` : `Open Chat (#${ticketData.ticketCode}) · New message!`
    } else if (isUrg) {
      pill.style.background = '#fef2f2'; pill.style.color = '#991b1b'; pill.style.borderColor = '#dc2626'
      const rng = qs ? (isVi ? qs.rangeVi : qs.rangeEn) : (isVi ? 'ưu tiên' : 'priority')
      txt.textContent = isVi ? `URGENT #${ticketData.ticketCode} · Mở Chat (${rng})` : `URGENT #${ticketData.ticketCode} · Open Chat (${rng})`
    } else {
      pill.style.background = '#fff'; pill.style.color = '#134e4a'; pill.style.borderColor = '#0d9488'
      const pos = qs && !qs.doctorReplied ? `#${qs.position} · ${isVi ? qs.rangeVi : qs.rangeEn}` : `#${ticketData.ticketCode}`
      txt.textContent = isVi ? `Mở Chat (${pos})` : `Open Chat (${pos})`
    }
  }

  checkDoctorPagerBuzzV26 = function (tkt) {
    if (!tkt?.messages) { updateDoctorPagerV26(); return }
    const notifs = tkt.messages.filter(isNotifMsg), latest = notifs[notifs.length - 1]
    if (!document.getElementById('consult-panel')?.classList.contains('hidden')) { markRead(tkt); renderQueueStrip(); updateDoctorPagerV26(); return }
    if (latest && latest.id !== lastNotifId && latest.id !== getRead(tkt.id)) {
      lastNotifId = latest.id; pagerHasUnreadV26 = true
      const isMei = latest.kind === 'mei_nudge' || latest.kind === 'mei_nudge_post'
      playDingDong(isMei ? [587, 784] : [659, 880, 1046])
      showToast(uiLang === 'vi'
        ? (isMei ? '💁‍♀️ Y tá Mei vừa nhắn trong phòng khám! Bấm Mở Chat để xem.' : '🔔 Bác sĩ SunnyCare vừa nhắn cho bạn! Bấm Mở Chat ngay.')
        : (isMei ? '💁‍♀️ Nurse Mei checked in on your visit! Tap Open Chat to view.' : '🔔 Your doctor at SunnyCare replied! Tap Open Chat now.'), 5200)
    }
    updateDoctorPagerV26()
  }

  function openConsultChatAnywhereV261A() {
    window.__consultOpenAnywhereV261A = true; consultMinimized = false
    if (ticketData) markRead(ticketData)
    syncRoomPanels(); renderConsultHud(); updateDoctorPagerV26()
  }
  window.openConsultChatAnywhereV261A = openConsultChatAnywhereV261A

  const pPill = document.getElementById('doctor-pager-pill')
  if (pPill) pPill.onclick = () => openConsultChatAnywhereV261A()
  const roamBtn = document.getElementById('btn-consult-pager-roam')
  if (roamBtn) roamBtn.onclick = () => {
    window.__consultOpenAnywhereV261A = false; consultMinimized = true
    if (inExamRoom && typeof exitExamRoom === 'function') exitExamRoom(); else syncRoomPanels()
    updateDoctorPagerV26()
    showToast(uiLang === 'vi' ? '📟 Đã bật Máy Nhắn Tin! Bạn cứ đi chơi mọi tầng — bấm Mở Chat bất cứ lúc nào.' : '📟 Doctor Pager On! Explore any floor freely — tap Open Chat anytime.', 4200)
  }

  function openActiveTicketDedupModalV261A() {
    if (!ticketData) { openCheckinModal(); return }
    const isVi = uiLang === 'vi', qs = window.__lastQueueStatusV261A, code = ticketData.ticketCode || session.ticketCode || ''
    const dept = getDeptLabel(ticketData.department || session.department || 'internal')
    const wait = qs && !qs.doctorReplied ? (isVi ? ` (Hàng đợi #${qs.position} · ${qs.rangeVi})` : ` (Queue #${qs.position} · ${qs.rangeEn})`) : ''
    document.getElementById('dedup-title-v261a').textContent = isVi ? `🩺 Bạn đang có vé #${code}` : `🩺 Active Visit #${code}`
    document.getElementById('dedup-body-v261a').textContent = isVi
      ? `Hồ sơ #${code} tại ${dept} đang hoạt động${wait}. Không cần lấy số mới — hãy mở lại phòng khám của mình, hoặc báo ngay nếu triệu chứng trở nặng.`
      : `Your visit #${code} (${dept}) is already active${wait}. No need to check in again — jump back into your clinic room, or alert the doctor if you are getting worse.`
    document.getElementById('btn-dedup-enter-v261a').textContent = isVi ? '🩺 Vào Phòng Khám / Mở Chat Của Tôi' : '🩺 Enter My Clinic Room / Open Chat'
    document.getElementById('btn-dedup-urgent-v261a').textContent = isVi ? '🚨 Tôi Trở Nặng / Triệu Chứng Mới' : "🚨 I'm Getting Worse / New Urgent Symptom"
    document.getElementById('btn-dedup-explore-v261a').textContent = isVi ? '🚶 Tiếp Tục Dạo Chơi (Bật Pager)' : '🚶 Keep Exploring (Pager On)'
    document.getElementById('modal-active-ticket-v261a').classList.remove('hidden')
  }
  window.openActiveTicketDedupModalV261A = openActiveTicketDedupModalV261A

  document.getElementById('btn-close-dedup-v261a').onclick = () => document.getElementById('modal-active-ticket-v261a').classList.add('hidden')
  document.getElementById('btn-dedup-explore-v261a').onclick = () => document.getElementById('modal-active-ticket-v261a').classList.add('hidden')
  document.getElementById('btn-dedup-enter-v261a').onclick = () => {
    document.getElementById('modal-active-ticket-v261a').classList.add('hidden')
    if (currentFloor === 1 && typeof enterExamRoom === 'function') void enterExamRoom(true)
    else openConsultChatAnywhereV261A()
  }

  function openUrgentEscalationModalV261A() {
    if (!ticketData) return
    pickedUrg.clear()
    const isVi = uiLang === 'vi'
    document.getElementById('urg-title-v261a').textContent = isVi ? '🚨 Tôi Trở Nặng / Triệu Chứng Khẩn' : '🚨 Getting Worse / New Urgent Symptom'
    document.getElementById('urg-sub-v261a').textContent = isVi
      ? `Cập nhật ngay vào vé #${ticketData.ticketCode} và đẩy lên đầu hàng đợi URGENT (không sàng lọc lại). Nếu nguy kịch, hãy gọi cấp cứu ngay lập tức!`
      : `Updates active ticket #${ticketData.ticketCode} and moves it to the top of the URGENT queue (no normal re-screening). If life-threatening, call emergency services immediately!`
    const noteEl = document.getElementById('urg-note-v261a'); noteEl.value = ''
    noteEl.placeholder = isVi ? 'Mô tả thêm triệu chứng mới hoặc dấu hiệu trở nặng...' : 'Describe what got worse or your new symptom...'
    document.getElementById('urg-err-v261a').classList.add('hidden')
    document.getElementById('btn-submit-urg-v261a').textContent = isVi ? '🚨 Đánh Dấu KHẨN & Gửi Bác Sĩ Ngay' : '🚨 Mark URGENT & Alert Doctor Now'
    const wrap = document.getElementById('urg-chips-v261a'); wrap.innerHTML = ''
    ;(isVi ? URG_CHIPS.vi : URG_CHIPS.en).forEach((lbl) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = lbl
      b.style.cssText = 'padding:5px 10px;font-size:12px;border:1.5px solid #fecaca;background:#fff;color:#991b1b;'
      b.onclick = () => {
        if (pickedUrg.has(lbl)) { pickedUrg.delete(lbl); b.style.background = '#fff'; b.style.color = '#991b1b' }
        else { pickedUrg.add(lbl); b.style.background = '#dc2626'; b.style.color = '#fff' }
      }
      wrap.appendChild(b)
    })
    document.getElementById('modal-urgent-v261a').classList.remove('hidden')
  }
  document.getElementById('btn-dedup-urgent-v261a').onclick = () => { document.getElementById('modal-active-ticket-v261a').classList.add('hidden'); openUrgentEscalationModalV261A() }
  document.getElementById('btn-consult-urgent-v261a').onclick = () => openUrgentEscalationModalV261A()
  document.getElementById('btn-close-urg-v261a').onclick = () => document.getElementById('modal-urgent-v261a').classList.add('hidden')
  document.getElementById('btn-submit-urg-v261a').onclick = async () => {
    if (!session.ticketId) return
    const errEl = document.getElementById('urg-err-v261a'), note = document.getElementById('urg-note-v261a').value.trim(), chips = Array.from(pickedUrg)
    if (!chips.length && note.length < 2) {
      errEl.textContent = uiLang === 'vi' ? 'Vui lòng chọn ít nhất 1 dấu hiệu hoặc mô tả ngắn.' : 'Please select at least 1 symptom or type a brief update.'
      errEl.classList.remove('hidden'); return
    }
    errEl.classList.add('hidden')
    const btn = document.getElementById('btn-submit-urg-v261a'); btn.disabled = true
    try {
      const r = await fetch(`/api/ticket/${encodeURIComponent(session.ticketId)}/escalate-urgent`, {
        method: 'POST', headers: getPlayerAuthHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ chips, text: note }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { errEl.textContent = d.error || 'Could not escalate case.'; errEl.classList.remove('hidden'); return }
      ticketData = d.ticket
      if (d.queueStatus) window.__lastQueueStatusV261A = d.queueStatus
      document.getElementById('modal-urgent-v261a').classList.add('hidden')
      playDingDong([784, 987, 1175]); openConsultChatAnywhereV261A()
    } finally { btn.disabled = false }
  }
})()

// [V26_1A2_CLIENT_FIX] Independent 3s Ticket Poller (all floors) + Immediate 1/3 Queue Strip & HUD Wait Range
;(function initV261A2Fix() {
  var ticketPollBusyV261A2 = false
  var lastTicketNotifIdV261A2 = ''
  const rKey = (id) => 'sunnycare_v261a_lastread_' + String(id || '')
  const getRead = (id) => { try { return localStorage.getItem(rKey(id)) || '' } catch { return '' } }
  const isNotifMsg = (m) => Boolean(m && (m.kind === 'mei_nudge' || m.kind === 'mei_nudge_post' || ((m.role === 'doctor' || m.role === 'director') && !m.screeningAuto)))

  function ensureQueueFallback(tkt) {
    if (window.__lastQueueStatusV261A) return window.__lastQueueStatusV261A
    if (!tkt || !['waiting', 'called', 'in_consult'].includes(tkt.status)) return null
    const isUrg = Boolean(tkt.urgentFlag || tkt.urgency === 'urgent')
    return {
      position: 1, total: 1, urgent: isUrg, doctorReplied: Boolean(tkt.doctorRepliedYet),
      rangeEn: isUrg ? '3–7 min (priority)' : '5–10 min',
      rangeVi: isUrg ? 'khoảng 3–7 phút (ưu tiên)' : 'khoảng 5–10 phút',
    }
  }

  function syncQueueStripForceV261A2() {
    const uBadge = document.getElementById('room-urgent-badge')
    const strip = document.getElementById('consult-queue-strip')
    const qText = document.getElementById('consult-queue-text')
    const uBtn = document.getElementById('btn-consult-urgent-v261a')
    if (!ticketData) {
      if (uBadge) uBadge.classList.add('hidden')
      if (strip) { strip.classList.add('hidden'); strip.style.display = 'none' }
      return
    }
    const isVi = uiLang === 'vi'
    const isUrg = Boolean(ticketData.urgentFlag || ticketData.urgency === 'urgent')
    const active = ['waiting', 'called', 'in_consult'].includes(ticketData.status)
    const qs = ensureQueueFallback(ticketData)
    if (uBadge) {
      uBadge.classList.toggle('hidden', !isUrg)
      uBadge.textContent = isVi ? '🚨 KHẨN · URGENT' : '🚨 URGENT'
    }
    if (strip && qText) {
      strip.classList.toggle('hidden', !active)
      strip.style.display = active ? 'flex' : 'none'
      if (active) {
        strip.style.background = isUrg ? '#fef2f2' : '#f0fdfa'
        strip.style.borderColor = isUrg ? '#fecaca' : '#99f6e4'
        strip.style.color = isUrg ? '#991b1b' : '#115e59'
        if (qs?.doctorReplied) qText.textContent = isVi ? '🩺 Bác sĩ đang trao đổi cùng bạn' : '🩺 Your doctor is in chat'
        else if (qs) qText.textContent = isVi ? `📋 Hàng đợi #${qs.position}/${qs.total} · ${qs.rangeVi}` : `📋 Queue #${qs.position}/${qs.total} · ${qs.rangeEn}`
      }
    }
    if (uBtn) {
      uBtn.classList.toggle('hidden', isUrg || !active)
      uBtn.style.display = (isUrg || !active) ? 'none' : 'inline-flex'
      uBtn.textContent = isVi ? '🚨 Trở nặng?' : '🚨 Getting worse?'
    }
  }

  // Wrap renderConsultHud so Queue Strip + Getting worse? ALWAYS appear from Screening 1/3 onward
  const _prevRenderConsult1A2 = renderConsultHud
  renderConsultHud = function () {
    _prevRenderConsult1A2()
    syncQueueStripForceV261A2()
  }

  // Wrap updateMissionHud so outside chat (1F-4F Explore/Walk Around) shows real Queue Range instead of only YOUR TURN / NOW #A001
  const _prevUpdateMission1A2 = updateMissionHud
  updateMissionHud = function () {
    _prevUpdateMission1A2()
    if (!ticketData || !['waiting', 'called', 'in_consult'].includes(ticketData.status)) return
    const isVi = uiLang === 'vi', isUrg = Boolean(ticketData.urgentFlag || ticketData.urgency === 'urgent')
    const qs = ensureQueueFallback(ticketData)
    const ledEl = document.getElementById('hud-led')
    if (ledEl && !ticketData.doctorRepliedYet) {
      ledEl.textContent = isUrg
        ? `🚨 URGENT #${ticketData.ticketCode}`
        : `📋 #${qs?.position || 1} · #${ticketData.ticketCode}`
    }
    const chatOpen = !document.getElementById('consult-panel')?.classList.contains('hidden')
    if (!inExamRoom && !chatOpen && qs && !qs.doctorReplied) {
      const label = document.getElementById('mission-label')
      const text = document.getElementById('mission-text')
      const cta = document.getElementById('mission-cta')
      const deptName = getDeptLabel(getMyDeptId())
      if (label) label.textContent = isUrg ? `🚨 URGENT · ${deptName} · #${ticketData.ticketCode}` : `📋 ${deptName} · #${ticketData.ticketCode}`
      if (text) {
        text.textContent = isVi
          ? `Hàng đợi #${qs.position}/${qs.total} · ${qs.rangeVi} — cứ tự do dạo chơi, Pager sẽ báo khi có tin mới!`
          : `Queue #${qs.position}/${qs.total} · ${qs.rangeEn} — explore freely, your Pager chimes on any reply!`
      }
      if (cta) {
        cta.innerHTML = `<button id="act-open-chat-1a2" class="btn btn-teal urgent-cta-btn">${isVi ? '💬 Mở Chat' : '💬 Open Chat'}</button>`
        const b = document.getElementById('act-open-chat-1a2')
        if (b) b.onclick = () => { if (typeof window.openConsultChatAnywhereV261A === 'function') window.openConsultChatAnywhereV261A() }
      }
    }
  }

  // Replace checkDoctorPagerBuzzV26 cleanly (single chime + 6.5s high-z Toast + red unread badge at ANY floor 1F-4F)
  function markReadV261A2(tkt) {
    if (!tkt?.messages?.length) return
    const last = tkt.messages[tkt.messages.length - 1]
    if (last?.id) {
      lastTicketNotifIdV261A2 = last.id
      try { localStorage.setItem(rKey(tkt.id), last.id) } catch {}
    }
    pagerHasUnreadV26 = false
  }
  checkDoctorPagerBuzzV26 = function (tkt) {
    if (!tkt?.messages) { updateDoctorPagerV26(); return }
    const chatVis = !document.getElementById('consult-panel')?.classList.contains('hidden')
    if (chatVis) {
      markReadV261A2(tkt)
      syncQueueStripForceV261A2()
      updateDoctorPagerV26()
      return
    }
    const notifs = tkt.messages.filter(isNotifMsg)
    const latest = notifs[notifs.length - 1]
    if (latest && latest.id !== lastTicketNotifIdV261A2 && latest.id !== getRead(tkt.id)) {
      lastTicketNotifIdV261A2 = latest.id
      pagerHasUnreadV26 = true
      const isMei = latest.kind === 'mei_nudge' || latest.kind === 'mei_nudge_post'
      try { playDingDong(isMei ? [587, 784] : [659, 880, 1046]) } catch {}
      showToast(
        uiLang === 'vi'
          ? (isMei ? '💁‍♀️ Y tá Mei vừa nhắn trong phòng khám! Bấm Mở Chat để xem.' : '🔔 Bác sĩ SunnyCare vừa nhắn cho bạn! Bấm Mở Chat ngay.')
          : (isMei ? '💁‍♀️ Nurse Mei checked in on your visit! Tap Open Chat to view.' : '🔔 Your doctor at SunnyCare replied! Tap Open Chat now.'),
        6500
      )
    }
    updateDoctorPagerV26()
    syncQueueStripForceV261A2()
    const badge = document.getElementById('doctor-pager-badge')
    if (badge) badge.style.display = badge.classList.contains('hidden') ? 'none' : 'inline-flex'
  }

  // Independent 3-second ticket poller — NEVER blocked by pollServer() or 3D avatar rendering on 4F!
  async function pollActiveTicketV261A2() {
    if (ticketPollBusyV261A2 || isBannedFlag || exitedGameFlag || !session.ticketId) return
    ticketPollBusyV261A2 = true
    try {
      let headers = getPlayerAuthHeaders()
      let url = `/api/ticket/${encodeURIComponent(session.ticketId)}?playerId=${encodeURIComponent(session.playerId)}&_t=${Date.now()}`
      let tr = await fetch(url, { headers, cache: 'no-store' })
      if (tr.status === 401 && typeof ensurePlayerSessionToken === 'function') {
        await ensurePlayerSessionToken()
        tr = await fetch(url, { headers: getPlayerAuthHeaders(), cache: 'no-store' })
      }
      if (!tr.ok) return
      const trJson = await tr.json().catch(() => null)
      if (!trJson?.ticket) return
      const prevCount = Array.isArray(ticketData?.messages) ? ticketData.messages.length : 0
      ticketData = trJson.ticket
      if (trJson.queueStatus !== undefined) window.__lastQueueStatusV261A = trJson.queueStatus
      if (ticketData.department) session.department = ticketData.department
      doctorActivity = trJson.doctorActivity || doctorActivity
      const chatOpen = !document.getElementById('consult-panel')?.classList.contains('hidden')
      const newCount = Array.isArray(ticketData.messages) ? ticketData.messages.length : 0
      if (chatOpen && newCount !== prevCount) {
        renderConsultHud()
        updateReplyTimerUi()
      } else if (chatOpen) {
        syncQueueStripForceV261A2()
      }
      checkDoctorPagerBuzzV26(ticketData)
      updateMissionHud()
    } catch {}
    finally { ticketPollBusyV261A2 = false }
  }
  window.pollActiveTicketV261A2 = pollActiveTicketV261A2

  // Hook floor switch so switching to 2F/3F/4F immediately refreshes ticket + Pager
  const _prevSwitchFloor1A2 = switchHospitalFloor
  switchHospitalFloor = function (targetFloor) {
    _prevSwitchFloor1A2(targetFloor)
    setTimeout(() => { updateDoctorPagerV26(); updateMissionHud(); void pollActiveTicketV261A2() }, 120)
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) void pollActiveTicketV261A2() })
  setInterval(() => { void pollActiveTicketV261A2() }, 3000)
  setTimeout(() => { syncQueueStripForceV261A2(); void pollActiveTicketV261A2() }, 800)
})()

// [V26_1B_IDENTITY_I18N_CONTROLLER]
;(function initV261BIdentityAndI18n() {
  function syncOneTapLangAndUiV261B() {
    const isVi = uiLang === 'vi'
    const langBtn = document.getElementById('btn-lang-quick-v261b')
    if (langBtn) { langBtn.textContent = isVi ? '🇻🇳 VI' : '🇺🇸 EN'; langBtn.title = isVi ? 'Đổi nhanh EN / VI' : 'Switch EN / VI (1-tap)' }
    const chSub = document.getElementById('chapel-sub-v261b')
    if (chSub) chSub.innerHTML = isVi
      ? 'Viết lời cầu nguyện hoặc tâm sự <strong>100% ẩn danh</strong> (không hiện tên ai cả). Lời cầu nguyện sẽ được giữ trong 24 giờ để mọi người cùng đọc, thắp nến và gửi lời an ủi (+10 XP/ngày).'
      : 'Write a <strong>100% anonymous</strong> prayer or wish (no names shown). Notes stay for 24 hours so visitors can light candles and share comfort (+10 XP/day).'
    const exSub = document.getElementById('exit-sub-v261b')
    if (exSub) exSub.textContent = isVi
      ? 'Bạn đã rời khỏi bệnh viện (nhân vật 3D của bạn đã được ẩn khỏi sảnh). Tiến trình cấp độ, XP, thú cưng nhận nuôi và danh sách bạn bè vẫn được lưu an toàn!'
      : 'You have left the hospital (your 3D avatar is hidden from the lobby). Your level, XP, adopted pet, and friends list remain safely saved!'
    const rb = document.getElementById('room-badge')
    if (rb && (!ticketData || !ticketData.sideChair)) rb.textContent = t('withAiDoctor')
    const endB = document.getElementById('btn-end-consult-session')
    if (endB) { endB.textContent = t('endVisitBtn'); endB.title = t('tipEndVisit') }
    const endY = document.getElementById('btn-end-consult-yes')
    if (endY) endY.textContent = t('endConsultYes')
    const uniB = document.getElementById('btn-hud-uniform-quick')
    if (uniB) uniB.title = t('tipUniformQuick')
    const vendB = document.getElementById('btn-open-vending')
    if (vendB) vendB.textContent = t('snackBar')
    const shopB = document.getElementById('btn-open-market')
    if (shopB) shopB.textContent = isVi ? '🏪 Cửa Hàng' : '🏪 Shop'
    const exitB = document.getElementById('btn-exit-game')
    if (exitB) exitB.textContent = isVi ? '🚪 Thoát' : '🚪 Exit'
    const menuB = document.getElementById('btn-toggle-manual')
    if (menuB) menuB.title = isVi ? 'Menu & Cài Đặt' : 'Menu & Settings'
    const ebmB = document.getElementById('ebm-bed-badge')
    if (ebmB) ebmB.textContent = isVi ? '+25 XP khi trả lời đúng' : '+25 XP on correct answer'
    const f2B = document.getElementById('btn-do-f2-task')
    if (f2B && (f2B.textContent.includes('Nhiệm Vụ') || f2B.textContent.includes('Start Task'))) f2B.textContent = isVi ? '✅ Thực Hiện Nhiệm Vụ (+15 XP)' : '✅ Start Task (+15 XP)'
    if (typeof world?.syncWardBedsVisual === 'function' && Array.isArray(wardBeds)) world.syncWardBedsVisual(wardBeds, playerProfile?.level || 1, uiLang)
    if (typeof renderSettingsControlsGuideV25 === 'function') renderSettingsControlsGuideV25()
    if (typeof renderLiveTaskGuidance === 'function') renderLiveTaskGuidance()
    // [V26_1B2_INSTANT_LANG_SYNC]
    const dShop = document.getElementById('btn-drawer-shop'); if (dShop) dShop.textContent = isVi ? '🏪 Cửa Hàng' : '🏪 Shop'
    const dAcc = document.getElementById('btn-drawer-account'); if (dAcc) dAcc.textContent = isVi ? '👤 Tài Khoản' : '👤 Account'
    const dPov = document.getElementById('btn-drawer-pov'); if (dPov) dPov.textContent = isVi ? '👁️ Góc Nhìn' : '👁️ POV'
    const dUni = document.getElementById('btn-drawer-uniform'); if (dUni) dUni.textContent = isVi ? '👕 Đồng Phục' : '👕 Uniform'
    const dEx = document.getElementById('btn-drawer-exit'); if (dEx) dEx.textContent = isVi ? '🚪 Thoát' : '🚪 Exit'
    const hPov = document.getElementById('btn-toggle-pov'); if (hPov) hPov.textContent = camCtrl?.state?.povMode ? t('povOn') : t('povOff')
    if (typeof updateMissionHud === 'function') updateMissionHud()
    if (typeof updateCheckinRemindBarV17 === 'function') updateCheckinRemindBarV17()
    if (typeof syncCityViewBtnV22 === 'function') syncCityViewBtnV22()
    if (typeof updateAccountChipV19 === 'function') updateAccountChipV19()
    if (typeof applyUniformVisualV23 === 'function') applyUniformVisualV23()
    const zp = document.getElementById('zone-guide-pill')
    if (zp && session.nickname && !inExamRoom && !exitedGameFlag && typeof detectCurrentZoneV23 === 'function') {
      const z = detectCurrentZoneV23()
      zp.innerHTML = `<div style="color:#0f766e;font-weight:900;">${z.icon} ${escapeHtml(z.name)}</div><div style="font-weight:600;color:#334155;">${escapeHtml(z.hint)}</div>`
    }
    // [V26_1B3_SYNC_NURSE_SAYHI_VI]
    const cap = document.getElementById('minimap-cap'); if (cap) cap.textContent = isVi ? `🗺️ Bản Đồ ${currentFloor}F · Chạm` : `🗺️ ${currentFloor}F Map · Tap`
    if (typeof companionNurse !== 'undefined' && companionNurse?.nameTag) {
      updateSpriteText(companionNurse.nameTag, isVi ? '👩‍⚕️ Y Tá Mei · Bấm Vào!' : '👩‍⚕️ Nurse Mei · Tap!', 'rgba(255,255,255,0.95)', '#1f1a17')
    }
    const popHi = document.getElementById('btn-pop-sayhi'); if (popHi) popHi.textContent = isVi ? '👋 Vẫy Chào (+5 XP)' : '👋 Say Hi (+5 XP)'
    const soloCta = document.getElementById('solo-spot-cta'); if (soloCta) soloCta.textContent = isVi ? 'Vẫy Chào →' : 'Say Hi →'
    const nSet = document.getElementById('btn-setting-nurse-v17')
    if (nSet) nSet.textContent = nurseHelpEnabled ? (isVi ? '👩‍⚕️ Y Tá Mei Đồng Hành: BẬT' : '👩‍⚕️ 1-on-1 Nurse Mei: ON') : (isVi ? '👩‍⚕️ Y Tá Mei Đồng Hành: TẮT' : '👩‍⚕️ 1-on-1 Nurse Mei: OFF')
    if (typeof syncLangFlagBtns === 'function') syncLangFlagBtns()
    if (typeof updateDoctorPagerV26 === 'function') updateDoctorPagerV26()
    if (ticketData && !document.getElementById('consult-panel')?.classList.contains('hidden')) renderConsultHud()
  }
  const _prevApplyLang1B = applyUiLanguage
  applyUiLanguage = function (newLang) { _prevApplyLang1B(newLang); syncOneTapLangAndUiV261B() }
  const quickLangBtn = document.getElementById('btn-lang-quick-v261b')
  if (quickLangBtn) quickLangBtn.onclick = () => {
    const next = uiLang === 'vi' ? 'en' : 'vi'
    applyUiLanguage(next)
    showToast(next === 'vi' ? '🇻🇳 Đã chuyển sang Tiếng Việt' : '🇺🇸 Switched to English', 2200)
  }
  // [V26_1C_NICKNAME_LEADERBOARD_SYNC]
  const _prevWelGo1C = document.getElementById('btn-welcome-go')?.onclick
  const _welBtn1C = document.getElementById('btn-welcome-go')
  if (_welBtn1C) {
    _welBtn1C.onclick = () => {
      if (typeof _prevWelGo1C === 'function') _prevWelGo1C()
      if (session.nickname) {
        void (async () => {
          try {
            await fetch('/api/lobby/heartbeat', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ playerId: session.playerId, role: 'patient', nickname: session.nickname, ticketCode: session.ticketCode || '', color: selectedColor, inRoom: inExamRoom, x: me?.group?.position?.x || 0, z: me?.group?.position?.z || 4.5, level: playerProfile?.level || 1, floor: currentFloor }),
            })
            if (typeof fetchAndRenderLeaderboardV16 === 'function') await fetchAndRenderLeaderboardV16()
            if (typeof updateAccountChipV19 === 'function') updateAccountChipV19()
          } catch {}
        })()
      }
    }
  }
  const _prevFloor1C = switchHospitalFloor
  switchHospitalFloor = function (targetFloor) {
    _prevFloor1C(targetFloor)
    if (typeof updateCheckinRemindBarV17 === 'function') updateCheckinRemindBarV17()
  }
  setTimeout(() => {
    try { applyUiLanguage(uiLang) } catch {}
    syncOneTapLangAndUiV261B()
    if (typeof updateCheckinRemindBarV17 === 'function') updateCheckinRemindBarV17()
    if (typeof fetchAndRenderLeaderboardV16 === 'function') void fetchAndRenderLeaderboardV16()
  }, 400)
})()

// [V26_1D_POLISH_LOADING_CONTROLLER]
;(function initV261DPolishAndLoading() {
  var returningAwaitToastShownV261D = false

  // 0) Consultation Summary UX: NEVER auto-open; explicit View Summary on Pager & inside Chat; easy ✕ & backdrop close
  const sumModalEl = document.getElementById('modal-summary')
  if (sumModalEl) {
    sumModalEl.classList.add('hidden')
    sumModalEl.addEventListener('click', (e) => {
      if (e.target === sumModalEl) sumModalEl.classList.add('hidden')
    })
  }
  const sumCloseBtn = document.getElementById('btn-close-summary-v261d')
  if (sumCloseBtn) sumCloseBtn.onclick = () => sumModalEl?.classList.add('hidden')
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sumModalEl && !sumModalEl.classList.contains('hidden')) sumModalEl.classList.add('hidden')
  })

  // Create sleek Pager Dock next to #doctor-pager-pill for manual "View Summary" trigger
  let pagerDock = document.getElementById('v261d-pager-dock')
  const origPagerPill = document.getElementById('doctor-pager-pill')
  if (!pagerDock && origPagerPill && origPagerPill.parentNode) {
    pagerDock = document.createElement('div')
    pagerDock.id = 'v261d-pager-dock'
    origPagerPill.parentNode.insertBefore(pagerDock, origPagerPill)
    pagerDock.appendChild(origPagerPill)
  }
  let pagerSumBtn = document.getElementById('btn-pager-summary-v261d')
  if (!pagerSumBtn && pagerDock) {
    pagerSumBtn = document.createElement('button')
    pagerSumBtn.id = 'btn-pager-summary-v261d'
    pagerSumBtn.type = 'button'
    pagerSumBtn.className = 'hidden'
    pagerSumBtn.innerHTML = '<span>📋</span><span id="pager-summary-text-v261d">View Summary</span><span id="pager-summary-badge-v261d" class="hidden">1</span>'
    pagerDock.appendChild(pagerSumBtn)
  }
  // Create in-chat "View Summary" button right below #consult-queue-strip
  let chatSumBtn = document.getElementById('btn-chat-summary-v261d')
  const qStripEl = document.getElementById('consult-queue-strip')
  if (!chatSumBtn && qStripEl && qStripEl.parentNode) {
    chatSumBtn = document.createElement('button')
    chatSumBtn.id = 'btn-chat-summary-v261d'
    chatSumBtn.type = 'button'
    chatSumBtn.className = 'btn btn-amber hidden'
    chatSumBtn.style.cssText = 'width:100%;padding:7px 10px;font-size:12px;font-weight:800;flex-shrink:0;'
    qStripEl.insertAdjacentElement('afterend', chatSumBtn)
  }

  function sumSeenKeyV261D(tkt) { return 'sunnycare_v261d_sumopened_' + String(tkt?.id || '') }
  function openSummaryManuallyV261D() {
    if (!ticketData?.clinicAdvice) return
    try { localStorage.setItem(sumSeenKeyV261D(ticketData), String(ticketData.clinicAdvice.advisedAt || '1')) } catch {}
    if (typeof openSummaryModal === 'function') openSummaryModal()
    const docLink = document.getElementById('btn-sum-doctolib')
    if (docLink) {
      docLink.textContent = uiLang === 'vi' ? '🔎 Tìm bác sĩ chuyên khoa thật trên Doctolib ↗' : '🔎 Find a Real Specialist on Doctolib ↗'
    }
    syncSummaryTriggersV261D()
  }
  if (pagerSumBtn) pagerSumBtn.onclick = () => openSummaryManuallyV261D()
  if (chatSumBtn) chatSumBtn.onclick = () => openSummaryManuallyV261D()

  function syncSummaryTriggersV261D() {
    const isVi = uiLang === 'vi'
    const hasAdv = Boolean(ticketData?.clinicAdvice && !exitedGameFlag)
    const chatVis = !document.getElementById('consult-panel')?.classList.contains('hidden')
    const advTs = String(ticketData?.clinicAdvice?.advisedAt || '')
    const openedTs = (() => { try { return localStorage.getItem(sumSeenKeyV261D(ticketData)) || '' } catch { return '' } })()
    const hasUnreadSummary = Boolean(hasAdv && advTs && openedTs !== advTs)

    if (pagerSumBtn) {
      pagerSumBtn.classList.toggle('hidden', !hasAdv || chatVis)
      const txtEl = document.getElementById('pager-summary-text-v261d')
      const bdgEl = document.getElementById('pager-summary-badge-v261d')
      if (txtEl) txtEl.textContent = isVi ? 'Xem Tóm Tắt' : 'View Summary'
      if (bdgEl) {
        bdgEl.classList.toggle('hidden', !hasUnreadSummary)
        bdgEl.textContent = '1'
      }
    }
    if (chatSumBtn) {
      chatSumBtn.classList.toggle('hidden', !hasAdv)
      chatSumBtn.textContent = isVi ? '📋 Xem Tóm Tắt Buổi Khám' : '📋 View Consultation Summary'
    }
    // Returning awaiting_labs case: show ONLY a small non-blocking toast once per reload (NEVER modal!)
    if (!returningAwaitToastShownV261D && ticketData && ['awaiting_labs', 'report_ready'].includes(ticketData.status) && !chatVis && !exitedGameFlag) {
      returningAwaitToastShownV261D = true
      if (ticketData.clinicAdvice?.advisedAt) lastAdviceSeen = ticketData.clinicAdvice.advisedAt
      showToast(
        isVi
          ? '📋 Hồ sơ chờ xét nghiệm của bạn đang sẵn sàng — bấm "Xem Tóm Tắt" trên Pager bất cứ lúc nào.'
          : '📋 Your visit summary is ready — tap "View Summary" on your Pager anytime.',
        4200
      )
    }
  }
  window.syncSummaryTriggersV261D = syncSummaryTriggersV261D

  // Keep Pager & Summary trigger synced and NEVER show Upload Lab / Doctolib on the initial lobby banner
  const _prevPager1D = updateDoctorPagerV26
  updateDoctorPagerV26 = function () {
    _prevPager1D()
    syncSummaryTriggersV261D()
  }
  const _prevMission1D = updateMissionHud
  updateMissionHud = function () {
    _prevMission1D()
    const st = ticketData?.status
    if (!inExamRoom && (st === 'awaiting_labs' || st === 'report_ready' || st === 'completed')) {
      const b = document.getElementById('urgent-banner')
      if (b) b.classList.add('hidden')
      const upBtn = document.getElementById('act-upload-lab-hud')
      if (upBtn) upBtn.remove()
    }
    syncSummaryTriggersV261D()
  }

  // 1) Fast Loading: hydrate prefetched ticket/chat BEFORE waiting for 3s poll, then dismiss splash cleanly
  function dismissLoadingScreenV261D() {
    const el = document.getElementById('v261d-loading-screen')
    if (el && !el.classList.contains('is-done')) el.classList.add('is-done')
  }
  if (window.__prefetchedTicketPromiseV261D) {
    Promise.resolve(window.__prefetchedTicketPromiseV261D).then((trJson) => {
      if (trJson?.ticket && session.ticketId && trJson.ticket.id === session.ticketId) {
        ticketData = trJson.ticket
        if (ticketData.clinicAdvice?.advisedAt) lastAdviceSeen = ticketData.clinicAdvice.advisedAt
        if (trJson.queueStatus !== undefined) window.__lastQueueStatusV261A = trJson.queueStatus
        if (ticketData.department) session.department = ticketData.department
        if (typeof updateDoctorPagerV26 === 'function') updateDoctorPagerV26()
        if (typeof updateMissionHud === 'function') updateMissionHud()
        if (typeof updateCheckinRemindBarV17 === 'function') updateCheckinRemindBarV17()
        if (inExamRoom || !document.getElementById('consult-panel')?.classList.contains('hidden')) {
          if (typeof renderConsultHud === 'function') renderConsultHud()
        }
      }
    }).catch(() => {})
  }
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(dismissLoadingScreenV261D, 120)))

  // 2) Render explicit 120 / 350 / 1200 XP milestones in Guide on every update
  function renderGuideMilestonesV261D() {
    const wrap = document.getElementById('guide-milestones-v261d')
    if (!wrap) return
    const lvl = Number(playerProfile?.level || 1)
    const steps = [
      { l: 1, txt: 'Lv.1 · 0 XP' },
      { l: 2, txt: 'Lv.2 · 120 XP' },
      { l: 3, txt: 'Lv.3 · 350 XP' },
      { l: 4, txt: 'Lv.4 · 1200 XP' },
    ]
    wrap.innerHTML = steps.map((s) => `<span class="v261d-ms-chip ${lvl >= s.l ? 'is-hit' : ''}">${s.txt}</span>`).join('')
  }
  const _prevGuide1D = renderLiveTaskGuidance
  renderLiveTaskGuidance = function () {
    _prevGuide1D()
    renderGuideMilestonesV261D()
  }
  renderGuideMilestonesV261D()

  // 3) Clear stale panels/popups & immediately refresh Zone Pill on ANY teleport / warp / floor switch
  function refreshZonePillNowV261D() {
    const zp = document.getElementById('zone-guide-pill')
    if (!zp) return
    if (!session.nickname || inExamRoom || exitedGameFlag) { zp.classList.add('hidden'); return }
    if (typeof detectCurrentZoneV23 === 'function') {
      const z = detectCurrentZoneV23()
      zp.innerHTML = `<div style="color:#0f766e;font-weight:900;">${z.icon} ${escapeHtml(z.name)}</div><div style="font-weight:600;color:#334155;">${escapeHtml(z.hint)}</div>`
      zp.classList.remove('hidden')
    }
  }
  function clearStalePanelsOnTravelV261D() {
    ;['player-pop-card', 'pov-action-hud', 'nurse-guide-card', 'modal-full-map', 'modal-elevator', 'modal-ward-bed', 'modal-ward-drink', 'modal-canteen'].forEach((id) => {
      document.getElementById(id)?.classList.add('hidden')
    })
    try { poppedPlayer = null } catch {}
    try { lastPovTargetKey = '' } catch {}
    refreshZonePillNowV261D()
  }
  window.clearStalePanelsOnTravelV261D = clearStalePanelsOnTravelV261D

  try {
    if (typeof warpPlayerTo === 'function') {
      const _prevWarp1D = warpPlayerTo
      warpPlayerTo = function (...args) {
        const res = _prevWarp1D.apply(this, args)
        clearStalePanelsOnTravelV261D()
        return res
      }
    }
  } catch {}

  const _prevSwitchFloor1D = switchHospitalFloor
  switchHospitalFloor = function (targetFloor) {
    _prevSwitchFloor1D(targetFloor)
    clearStalePanelsOnTravelV261D()
    setTimeout(enforceNameplateOcclusionAndClampV261D, 80)
  }

  ;['warp-lobby', 'warp-ward', 'warp-canteen', 'warp-gym', 'full-map-canvas'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => setTimeout(clearStalePanelsOnTravelV261D, 40))
  })

  // Ensure birth year input is NEVER pre-filled with 1998
  const _byInp = document.getElementById('room-birthyear')
  if (_byInp) { _byInp.placeholder = 'YYYY'; if (_byInp.value === '1998') _byInp.value = '' }

  // 4) Runtime Nameplate & 3D Label Anti-Bloat + Anti-Wall/Floor Bleed Guard (ZERO geometry changes!)
  const _tmpWorldPos1D = new THREE.Vector3()
  function enforceNameplateOcclusionAndClampV261D() {
    if (!scene || !camera) return
    const isCity = typeof cityViewActiveV22 !== 'undefined' && Boolean(cityViewActiveV22)
    try {
      if (remotePlayers && typeof remotePlayers.forEach === 'function') {
        remotePlayers.forEach((av) => {
          if (av?.group && av.floor !== undefined && Number(av.floor) !== Number(currentFloor)) {
            av.group.visible = false
          }
        })
      }
    } catch {}

    scene.traverse((obj) => {
      if (!obj) return
      if (obj.isMesh && obj.material && obj.material.depthTest === false && !obj.userData?.isUiReticle) {
        obj.material.depthTest = true
      }
      if (!obj.isSprite || !obj.material) return
      if (obj.material.depthTest !== true) { obj.material.depthTest = true; obj.material.needsUpdate = true }
      if (obj.material.depthWrite !== false) { obj.material.depthWrite = false; obj.material.needsUpdate = true }
      // [V26_1D2_SCREEN_SPACE_CLAMP]
      if (obj.renderOrder !== 0) obj.renderOrder = 0

      let p = obj.parent, ancestorHidden = false
      while (p) { if (p.visible === false) { ancestorHidden = true; break } p = p.parent }
      if (ancestorHidden) return

      obj.getWorldPosition(_tmpWorldPos1D)
      const dist = camera.position.distanceTo(_tmpWorldPos1D)
      const maxDist = isCity ? 180 : 26
      if (dist > maxDist) {
        if (obj.visible) { obj.visible = false; obj.userData._v261dCulledDist = true }
        return
      } else if (obj.userData._v261dCulledDist) {
        obj.visible = true
        obj.userData._v261dCulledDist = false
      }

      const map = obj.material.map
      if (map && map.isCanvasTexture && map.image && map.image.height > 0) {
        if (!obj.userData._v261dBaseH) {
          const curH = Number(obj.scale?.y || 0.42)
          if (curH > 0.05 && curH <= 0.72) obj.userData._v261dBaseH = Math.min(curH, 0.44)
        }
        const baseH = obj.userData._v261dBaseH
        if (baseH) {
          // [V26_1D2_PERSPECTIVE_CAP] Mathematical screen-space cap: <=5.2% viewport height in POV, <=6.2% normal (zero Reception/POV bloat!)
          const vFovRad = (Number(camera.fov || 50) * Math.PI) / 180
          const visH = 2 * Math.max(0.7, dist) * Math.tan(vFovRad / 2)
          const isPovNow = Boolean(camCtrl?.state?.povMode)
          const aspect = map.image.width / Math.max(1, map.image.height)
          let effH = Math.min(baseH, visH * (isPovNow ? 0.052 : 0.062))
          const maxW = Math.min(2.15, visH * (isPovNow ? 0.24 : 0.30))
          let effW = effH * aspect
          if (effW > maxW) { effW = maxW; effH = maxW / Math.max(0.5, aspect) }
          obj.scale.set(effW, effH, 1)
        }
      }
    })
  }
  window.enforceNameplateOcclusionAndClampV261D = enforceNameplateOcclusionAndClampV261D
  // [V26_1F_DISABLE_180MS_LOOP] Removed competing 180ms loop (root cause of sprite/TV flicker!)
  setTimeout(enforceNameplateOcclusionAndClampV261D, 250)
  // [V26_1D2_BIRTHYEAR_GUARD] Guarantee room-birthyear is blank on every profile/ticket
  var lastBirthTktId1D2 = ''
  const _prevRenderConsult1D2 = renderConsultHud
  renderConsultHud = function () {
    _prevRenderConsult1D2()
    const byEl = document.getElementById('room-birthyear')
    if (byEl) {
      byEl.placeholder = 'YYYY'
      const curId = String(ticketData?.id || '')
      if (curId !== lastBirthTktId1D2) { lastBirthTktId1D2 = curId; byEl.value = '' }
      if (!ticketData?.intake?.birth_year && byEl.value === '1998') byEl.value = ''
    }
    if (typeof window.syncSummaryTriggersV261D === 'function') window.syncSummaryTriggersV261D()
  }
  setTimeout(syncSummaryTriggersV261D, 500)
})()

// [V26_1D3_HARDENING_AND_REAL_DOCTORS]
;(function initV261D3HardeningAndDoctors() {
  // -------------------------------------------------------------------------
  // PART A: 1D3 HARDENING (Summary guard, 60fps POV nameplate clamp, Guide 4 chips, Birthyear, End Visit)
  // -------------------------------------------------------------------------
  window.__allowManualSummaryV261D3 = false
  if (typeof openSummaryModal === 'function') {
    const _rawOpenSum1D3 = openSummaryModal
    openSummaryModal = function () {
      if (!window.__allowManualSummaryV261D3) return
      return _rawOpenSum1D3.apply(this, arguments)
    }
  }
  const _pSum1D3 = document.getElementById('btn-pager-summary-v261d')
  const _cSum1D3 = document.getElementById('btn-chat-summary-v261d')
  function triggerManualSummary1D3() {
    if (!ticketData?.clinicAdvice) return
    try { localStorage.setItem('sunnycare_v261d_sumopened_' + String(ticketData.id || ''), String(ticketData.clinicAdvice.advisedAt || '1')) } catch {}
    window.__allowManualSummaryV261D3 = true
    try { openSummaryModal() } finally { window.__allowManualSummaryV261D3 = false }
    const docLink = document.getElementById('btn-sum-doctolib')
    if (docLink) docLink.textContent = uiLang === 'vi' ? '🔎 Tìm bác sĩ chuyên khoa thật trên Doctolib ↗' : '🔎 Find a Real Specialist on Doctolib ↗'
    if (typeof window.syncSummaryTriggersV261D === 'function') window.syncSummaryTriggersV261D()
  }
  if (_pSum1D3) _pSum1D3.onclick = triggerManualSummary1D3
  if (_cSum1D3) _cSum1D3.onclick = triggerManualSummary1D3

  // Prevent syncRoomPanels from ever unhiding #urgent-banner with Upload Lab / Doctolib for awaiting_labs/report_ready/completed
  if (typeof syncRoomPanels === 'function') {
    const _prevSyncRooms1D3 = syncRoomPanels
    syncRoomPanels = function () {
      _prevSyncRooms1D3()
      const st = ticketData?.status
      if (!inExamRoom && (st === 'awaiting_labs' || st === 'report_ready' || st === 'completed')) {
        document.getElementById('urgent-banner')?.classList.add('hidden')
        document.getElementById('act-upload-lab-hud')?.remove()
      }
      if (typeof window.syncSummaryTriggersV261D === 'function') window.syncSummaryTriggersV261D()
    }
  }

  // Force #modal-summary hidden on boot/reload
  document.getElementById('modal-summary')?.classList.add('hidden')

  // Guarantee Guide ALWAYS renders all 4 milestone chips in EN & VI on real UI
  function ensureGuideChips1D3() {
    const goalEl = document.getElementById('guide-next-goal')
    let wrap = document.getElementById('guide-milestones-v261d')
    if (!wrap && goalEl && goalEl.parentNode) {
      wrap = document.createElement('div')
      wrap.id = 'guide-milestones-v261d'
      goalEl.insertAdjacentElement('afterend', wrap)
    }
    if (!wrap) return
    const lvl = Number(playerProfile?.level || 1)
    const steps = [
      { l: 1, txt: 'Lv.1 · 0 XP' },
      { l: 2, txt: 'Lv.2 · 120 XP' },
      { l: 3, txt: 'Lv.3 · 350 XP' },
      { l: 4, txt: 'Lv.4 · 1200 XP' },
    ]
    wrap.innerHTML = steps.map((s) => `<span class="v261d-ms-chip ${lvl >= s.l ? 'is-hit' : ''}">${s.txt}</span>`).join('')
  }
  const _prevGuide1D3 = renderLiveTaskGuidance
  renderLiveTaskGuidance = function () { _prevGuide1D3(); ensureGuideChips1D3() }
  const _prevSyncLvl1D3 = syncPersonalLevelHud
  syncPersonalLevelHud = function () { _prevSyncLvl1D3(); ensureGuideChips1D3() }
  ;['btn-toggle-manual', 'hud-level'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => setTimeout(ensureGuideChips1D3, 30))
  })
  ensureGuideChips1D3()

  // Strictly purge 1998 placeholder/value on room-birthyear
  function purgeBirthYear1998() {
    const by = document.getElementById('room-birthyear')
    if (!by) return
    by.removeAttribute('data-i18n-ph')
    by.placeholder = 'YYYY'
    if (by.value === '1998' || (!ticketData?.intake?.birth_year && !document.activeElement?.isSameNode?.(by))) {
      if (!ticketData?.intake?.birth_year && by.value === '1998') by.value = ''
    }
  }
  purgeBirthYear1998()

  // Send immediate heartbeat clearing ticketCode on End Visit so remote nameplates clear too
  const _endYesBtn1D3 = document.getElementById('btn-end-consult-yes')
  if (_endYesBtn1D3) {
    _endYesBtn1D3.addEventListener('click', () => {
      setTimeout(() => {
        if (!session.ticketId) {
          try { updateSpriteText(me.nameTag, session.nickname || t('you'), 'rgba(255,255,255,0.95)', '#1f1a17') } catch {}
          void fetch('/api/lobby/heartbeat', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playerId: session.playerId, role: 'patient', nickname: session.nickname || 'Visitor', ticketCode: '', color: selectedColor, inRoom: false, x: me?.group?.position?.x || 0, z: me?.group?.position?.z || 4.5, level: playerProfile?.level || 1, floor: currentFloor }),
          }).catch(() => {})
        }
      }, 350)
    })
  }

  // Clear old chat cleanly the moment user clicks Submit Check-In
  document.getElementById('btn-submit-checkin')?.addEventListener('click', () => {
    const cb = document.getElementById('chat-box'); if (cb) cb.innerHTML = ''
    const by = document.getElementById('room-birthyear'); if (by) { by.value = ''; by.placeholder = 'YYYY' }
  }, true)

  // -------------------------------------------------------------------------
  // PART B: REAL DOCTOR NPC ROSTER (39 profiles: 10 Surgery + Anesthesia + 13x2 Clinics)
  // -------------------------------------------------------------------------
  const rosterById = new Map((DOCTOR_NPC_ROSTER_V2 || []).map((d) => [d.id, d]))
  const realDoctorActors = []
  const realDoctorMeshesByFloor = { 1: [], 2: [], 3: [], 4: [] }
  let activeBriefDocId = ''

  function formatDoctorNameplateV261D3(doc, isVi) {
    let nm = String(doc.name || '')
    if (isVi) nm = nm.replace(/^Pr\s+/i, 'GS. ').replace(/^Dr\s+/i, 'BS. ')
    const icon = doc.room === 'surgery_room' ? '🔪' : doc.room === 'surgery_support_anesthesia' ? '💉' : '🩺'
    return `${icon} ${nm}`
  }

  function renderDoctorBriefModalV261D3(doc) {
    if (!doc) return
    const isVi = uiLang === 'vi'
    const roleTag = document.getElementById('docbrief-role-tag')
    const nameEl = document.getElementById('docbrief-name')
    const subEl = document.getElementById('docbrief-sub')
    const badgesEl = document.getElementById('docbrief-badges')
    const hlLbl = document.getElementById('docbrief-hl-label')
    const bioEl = document.getElementById('docbrief-bio')
    const noteEl = document.getElementById('docbrief-note')
    const ciBtn = document.getElementById('btn-docbrief-checkin-v261d3')
    const okBtn = document.getElementById('btn-docbrief-ok-v261d3')

    const isSurg = doc.room === 'surgery_room'
    const isAnes = doc.room === 'surgery_support_anesthesia'
    if (roleTag) roleTag.textContent = isSurg ? (isVi ? '🔪 Bác sĩ Phẫu thuật' : '🔪 Surgical Specialist') : isAnes ? (isVi ? '💉 Gây mê Hồi sức' : '💉 Anesthesiology Support') : (isVi ? '🩺 Bác sĩ Chuyên khoa' : '🩺 Clinic Specialist')
    if (nameEl) nameEl.textContent = doc.name
    if (subEl) subEl.textContent = `${isVi ? doc.specVi : doc.specEn} · ${doc.city}`

    // Badges: Verified experience ONLY for the 3 verified profiles (Chapelon 15+, d'Arailh 15+, Vranic 30), else OMITTED!
    const chips = []
    if (doc.exp === '15+') chips.push(`<span style="padding:3px 9px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:11.5px;font-weight:800;">⭐ ${isVi ? 'Hơn 15 năm kinh nghiệm' : '15+ years experience'}</span>`)
    else if (doc.exp === '30') chips.push(`<span style="padding:3px 9px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:11.5px;font-weight:800;">⭐ ${isVi ? '30 năm kinh nghiệm' : '30 years experience'}</span>`)
    if (Array.isArray(doc.langs) && doc.langs.length) {
      chips.push(`<span style="padding:3px 9px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:11.5px;font-weight:700;">🌐 ${escapeHtml(doc.langs.join(' · '))}</span>`)
    }
    if (badgesEl) {
      badgesEl.innerHTML = chips.join('')
      badgesEl.classList.toggle('hidden', chips.length === 0)
    }
    if (hlLbl) hlLbl.textContent = isVi ? 'THÔNG TIN CHUYÊN KHOA & ĐIỂM NỔI BẬT' : 'SPECIALTY BIO & PUBLIC HIGHLIGHTS'
    if (bioEl) bioEl.textContent = isVi ? doc.bioVi : doc.bioEn
    // STRICTLY NO Doctolib link/button while permission_status !== 'approved' or click_enabled !== true!
    if (noteEl) noteEl.textContent = isVi
      ? 'Hồ sơ giới thiệu chuyên khoa mang tính tham khảo giúp bạn hiểu rõ lĩnh vực từng bác sĩ tại SunnyCare. Bạn có thể đăng ký khám tại Lễ Tân để chia sẻ triệu chứng.'
      : 'Specialty brief for educational orientation at SunnyCare so you feel comfortable before sharing your symptoms at Reception.'
    if (ciBtn) ciBtn.textContent = session.ticketId ? (isVi ? '💬 Mở Khung Chat Khám' : '💬 Open My Clinic Chat') : (isVi ? '🩺 Đăng Ký Khám Tại Lễ Tân' : '🩺 Check In at Reception')
    if (okBtn) okBtn.textContent = isVi ? 'Đóng' : 'Close'
  }

  // [V26_1F_CONSENT_OFF_BRIEF] Option (a): Disable brief modal completely until per-doctor consent is approved
  function openRealDoctorBriefV261D3(docId) {
    const doc = rosterById.get(String(docId || ''))
    if (!doc || !doc.click_enabled || doc.permission_status !== 'approved') return
    activeBriefDocId = doc.id
    renderDoctorBriefModalV261D3(doc)
    document.getElementById('modal-doctor-brief-v261d3')?.classList.remove('hidden')
  }
  window.openRealDoctorBriefV261D3 = openRealDoctorBriefV261D3

  const briefModalEl = document.getElementById('modal-doctor-brief-v261d3')
  const closeBrief = () => { activeBriefDocId = ''; briefModalEl?.classList.add('hidden') }
  document.getElementById('btn-close-docbrief-v261d3')?.addEventListener('click', closeBrief)
  document.getElementById('btn-docbrief-ok-v261d3')?.addEventListener('click', closeBrief)
  briefModalEl?.addEventListener('click', (e) => { if (e.target === briefModalEl) closeBrief() })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && briefModalEl && !briefModalEl.classList.contains('hidden')) closeBrief() })
  document.getElementById('btn-docbrief-checkin-v261d3')?.addEventListener('click', () => {
    closeBrief()
    if (session.ticketId && typeof window.openConsultChatAnywhereV261A === 'function') window.openConsultChatAnywhereV261A()
    else if (typeof openCheckinModal === 'function') openCheckinModal()
  })

  // Spawn all 37 active 3D real doctor NPCs (10 Surgery + 1 Anesthesia + 13x2 Clinics) without touching 3D geometry!
  function spawnRealDoctorNpcsV261D3() {
    const f1 = world?.floor1Group || scene?.children?.[0]
    const f2 = world?.floor2Group || scene?.children?.[1]
    if (!f1 || !f2 || typeof createAvatar !== 'function') return

    // Hide generic placeholder dummies in Surgery & 5 1F Clinics (keep objects alive in memory so animateAiDoctor never breaks)
    try {
      if (Array.isArray(world?.surgDocs)) world.surgDocs.forEach((sd) => { if (sd?.av?.group) sd.av.group.visible = false })
      if (world?.deptDoctors) {
        const vals = world.deptDoctors instanceof Map ? Array.from(world.deptDoctors.values()) : Object.values(world.deptDoctors)
        vals.forEach((dd) => { if (dd?.avatar?.group) dd.avatar.group.visible = false })
      }
    } catch {}

    const isVi = uiLang === 'vi'
    let idxCounter = 0
    for (const [docId, plan] of Object.entries(DOCTOR_ROOM_PLANS_V2 || {})) {
      const doc = rosterById.get(docId)
      if (!doc || !Array.isArray(plan.wps) || plan.wps.length < 2) continue
      const grpTarget = plan.floor === 2 ? f2 : f1
      const av = createAvatar(plan.col || '#0d9488', formatDoctorNameplateV261D3(doc, isVi), 'doctor')
      const wp0 = plan.wps[0]
      av.group.position.set(wp0[0], 0, wp0[1])
      if (av.nameTag?.sprite?.material) {
        av.nameTag.sprite.material.depthTest = true
        av.nameTag.sprite.material.depthWrite = false
        av.nameTag.sprite.renderOrder = 0
      }
      // [V26_1F9_DIRECT_DOCTOR_BINDING] Register EVERY spawned real doctor directly for abbreviated nameplate & in-game profile!
      if (!window.__realDocEntries1F9) window.__realDocEntries1F9 = []
      if (!window.__realDocMeshesByFloor1F9) window.__realDocMeshesByFloor1F9 = { 1: [], 2: [], 3: [], 4: [] }
      if (!window.__realDocMeshMap1F9) window.__realDocMeshMap1F9 = new Map()
      if (av?.group) av.group.userData = { ...(av.group.userData || {}), realDoctorId: doc.id }
      ;[av.hitBox, av.body, av.head, av.nameTag?.sprite].forEach((m) => {
        if (!m) return
        m.userData = { ...(m.userData || {}), realDoctorId: doc.id }
        if (m !== av.nameTag?.sprite) {
          window.__realDocMeshMap1F9.set(m, doc)
          window.__realDocMeshesByFloor1F9[plan.floor].push(m)
        }
      })
      window.__realDocEntries1F9.push({ doc, av, floor: plan.floor })
      // [V26_1F4_RECORD_UNCONSENTED_DOCS] Track unconsented real-doctor meshes so clicks are swallowed (no walk-to!)
      if (!window.__unconsentedDocMeshesByFloor1F4) window.__unconsentedDocMeshesByFloor1F4 = { 1: [], 2: [], 3: [], 4: [] }
      if (!doc.click_enabled || doc.permission_status !== 'approved') {
        ;[av.hitBox, av.body, av.head].forEach((m) => { if (m) window.__unconsentedDocMeshesByFloor1F4[plan.floor].push(m) })
      }
      // [V26_1F2_DOCTOR_DECORATIVE_ONLY] Option (a): Keep real-doctor NPCs non-clickable until consent
      if (doc.click_enabled && doc.permission_status === 'approved') {
        ;[av.hitBox, av.body, av.head, av.nameTag?.sprite].forEach((m) => {
          if (!m) return
          m.userData = { ...(m.userData || {}), interact: 'real_doctor_npc', doctorId: doc.id, realDoctorId: doc.id }
          if (m !== av.nameTag?.sprite) {
            if (world?.clickablesByFloor?.[plan.floor]) world.clickablesByFloor[plan.floor].push(m)
            realDoctorMeshesByFloor[plan.floor].push(m)
          }
        })
      }
      grpTarget.add(av.group)
      realDoctorActors.push({
        doc, plan, av,
        wpIdx: idxCounter % plan.wps.length,
        pauseUntil: performance.now() + 800 + (idxCounter * 310) % 2400,
        nextShoutAt: performance.now() + 5000 + (idxCounter * 1900) % 14000,
        speed: 0.92 + ((idxCounter % 5) * 0.09),
      })
      idxCounter += 1
    }
    window.__realDoctorActorsCountV261D3 = realDoctorActors.length
  }
  spawnRealDoctorNpcsV261D3()

  // Hook handleInteract + canvas short-click raycaster so clicking ANY real doctor NPC opens brief immediately
  if (typeof handleInteract === 'function') {
    const _prevHI1D3 = handleInteract
    handleInteract = function (kind, deptId, extra) {
      if (kind === 'real_doctor_npc') { openRealDoctorBriefV261D3(extra?.doctorId || extra?.realDoctorId || deptId); return }
      return _prevHI1D3.apply(this, arguments)
    }
  }
  const _docRay1D3 = new THREE.Raycaster()
  const _docPtr1D3 = new THREE.Vector2()
  let _downX1D3 = 0, _downY1D3 = 0
  const _canvasWrap1D3 = document.getElementById('canvas-wrap')
  if (_canvasWrap1D3) {
    _canvasWrap1D3.addEventListener('pointerdown', (e) => { _downX1D3 = e.clientX; _downY1D3 = e.clientY }, true)
    _canvasWrap1D3.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - _downX1D3, e.clientY - _downY1D3) > 7) return
      const meshes = realDoctorMeshesByFloor[currentFloor]
      if (!meshes?.length || !camera) return
      const rect = _canvasWrap1D3.getBoundingClientRect()
      _docPtr1D3.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      _docPtr1D3.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      _docRay1D3.setFromCamera(_docPtr1D3, camera)
      const hits = _docRay1D3.intersectObjects(meshes, false)
      if (hits.length && hits[0].object?.userData?.realDoctorId) {
        openRealDoctorBriefV261D3(hits[0].object.userData.realDoctorId)
      }
    }, false)
  }

  // Sync all 37 doctor nameplates + open brief modal immediately on EN/VI language switch
  const _prevLang1D3 = applyUiLanguage
  applyUiLanguage = function (newLang) {
    _prevLang1D3(newLang)
    const isVi = uiLang === 'vi'
    realDoctorActors.forEach((a) => {
      if (a.av?.nameTag) updateSpriteText(a.av.nameTag, formatDoctorNameplateV261D3(a.doc, isVi), 'rgba(42,157,143,0.95)', '#ffffff')
    })
    if (activeBriefDocId && briefModalEl && !briefModalEl.classList.contains('hidden')) {
      renderDoctorBriefModalV261D3(rosterById.get(activeBriefDocId))
    }
    ensureGuideChips1D3()
    purgeBirthYear1998()
  }

  // 60fps animation loop: (1) smooth living doctor patrols & care actions + (2) flicker-free screen-space nameplate clamp
  const SURG_LINES_EN = ['🩺 Checking OR vitals', '📋 Reviewing surgical plan', '🩹 Patient care check', '✨ Ready to assist']
  const SURG_LINES_VI = ['🩺 Kiểm tra chỉ số mổ', '📋 Xem kế hoạch phẫu thuật', '🩹 Chăm sóc bệnh nhân', '✨ Sẵn sàng hỗ trợ']
  const CLIN_LINES_EN = ['🩺 Reviewing chart', '💬 Here to listen', '📋 Checking symptoms', '✨ Welcome to our clinic']
  const CLIN_LINES_VI = ['🩺 Đang xem hồ sơ', '💬 Luôn sẵn sàng lắng nghe', '📋 Kiểm tra triệu chứng', '✨ Chào mừng đến phòng khám']
  const _tmpPos1D3 = new THREE.Vector3()
  let _lastFrame1D3 = performance.now()

  function tick1D3Frame(nowMs) {
    const dt = Math.min(0.08, Math.max(0.004, (nowMs - _lastFrame1D3) / 1000))
    _lastFrame1D3 = nowMs
    const tSec = nowMs * 0.001
    const isVi = uiLang === 'vi'

    // 1) Animate all active real doctor NPCs on the current floor (never frozen!)
    for (let i = 0; i < realDoctorActors.length; i++) {
      const a = realDoctorActors[i]
      if (a.plan.floor !== currentFloor) continue
      const wps = a.plan.wps
      const tgt = wps[a.wpIdx]
      const pos = a.av.group.position
      let moving = false
      if (nowMs >= a.pauseUntil) {
        const dx = tgt[0] - pos.x, dz = tgt[1] - pos.z
        const d = Math.hypot(dx, dz)
        if (d < 0.22) {
          a.wpIdx = (a.wpIdx + 1) % wps.length
          a.pauseUntil = nowMs + 1600 + ((i * 370) % 1800)
        } else {
          const step = Math.min(d, a.speed * dt)
          pos.x += (dx / d) * step
          pos.z += (dz / d) * step
          a.av.group.rotation.y = Math.atan2(dx, dz)
          moving = true
        }
      }
      if (typeof animateAvatarLocomotion === 'function') {
        animateAvatarLocomotion(a.av, moving, 0, tSec + i * 0.4, moving ? '' : 'care')
      }
      if (!moving && a.av.rig?.armR) {
        a.av.rig.armR.rotation.x = -0.45 + Math.sin(tSec * 3.2 + i) * 0.22
      }
      if (nowMs >= a.nextShoutAt && typeof showAvatarShout === 'function') {
        a.nextShoutAt = nowMs + 16000 + ((i * 2300) % 14000)
        const pool = a.plan.role === 'clinic' ? (isVi ? CLIN_LINES_VI : CLIN_LINES_EN) : (isVi ? SURG_LINES_VI : SURG_LINES_EN)
        showAvatarShout(a.av, pool[Math.floor(Math.random() * pool.length)], '', 2800)
      }
    }

    // 2) Flicker-free 60fps screen-space nameplate clamp + strict occlusion (zero POV bloat!)
    if (scene && camera) {
      const isCity = typeof cityViewActiveV22 !== 'undefined' && Boolean(cityViewActiveV22)
      const isPov = Boolean(camCtrl?.state?.povMode)
      const vFovRad = (Number(camera.fov || 50) * Math.PI) / 180
      const tanHalfFov = Math.tan(vFovRad / 2)
      // [V26_1F4_THROTTLED_SPRITE_CLAMP] Cached sprites at 8Hz (eliminates 60fps scene.traverse stutter!)
      if (typeof window.__runSpriteClamp1F4 === 'function') window.__runSpriteClamp1F4(nowMs)
    }
    requestAnimationFrame(tick1D3Frame)
  }
  requestAnimationFrame(tick1D3Frame)
})()

// [V26_1E_REAL_PLAYER_PRIORITY]
;(function initV261ERealPlayerPriority() {
  // A. VI RELOAD PERSISTENCE
  const LANG_KEY_1E = 'sunnycare_v26_lang'
  try {
    const saved1E = localStorage.getItem(LANG_KEY_1E) || localStorage.getItem('sunnycare_lang_v1') || localStorage.getItem('sunnycare_lang')
    if (saved1E && (saved1E === 'vi' || saved1E === 'en') && saved1E !== uiLang) applyUiLanguage(saved1E)
  } catch {}

  // B. PROMINENT INVITE FRIENDS CTA + EXACT ROOM/FLOOR/COORDS SPAWN BESIDE INVITER
  const JOIN_SESS_KEY = 'sunnycare_v261e_pending_join'
  try {
    const sp = new URLSearchParams(location.search), jId = (sp.get('join') || '').trim()
    if (jId && jId !== session.playerId) {
      sessionStorage.setItem(JOIN_SESS_KEY, JSON.stringify({
        inviterId: jId,
        fx: sp.has('fx') ? Number(sp.get('fx')) : null,
        fz: sp.has('fz') ? Number(sp.get('fz')) : null,
        ff: sp.has('ff') ? Math.max(1, Math.min(4, Number(sp.get('ff') || 1))) : null,
      }))
    }
  } catch {}

  async function copyTextReliableV261E(text) {
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true } } catch {}
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;top:-999px;opacity:0;'
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok
    } catch { return false }
  }

  async function copyInviteLinkHereV261E() {
    const px = Number(me?.group?.position?.x ?? 0), pz = Number(me?.group?.position?.z ?? 4.5)
    const fl = Math.max(1, Math.min(4, Number(currentFloor || 1)))
    try {
      void fetch('/api/lobby/heartbeat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, role: 'patient', nickname: session.nickname || 'Visitor', ticketCode: session.ticketCode || '', color: selectedColor, inRoom: inExamRoom, x: px, z: pz, level: playerProfile?.level || 1, floor: fl }),
      })
    } catch {}
    const url = `${location.origin}/?join=${encodeURIComponent(session.playerId)}&fx=${px.toFixed(1)}&fz=${pz.toFixed(1)}&ff=${fl}`
    await copyTextReliableV261E(url)
    try { playDingDong([587, 784, 987]) } catch {}
    showToast(uiLang === 'vi' ? '✅ Link đã copy, gửi cho bạn bè tới chơi cùng!' : '✅ Link copied — send to friends to join right beside you!', 3800)
    window.__lastCopiedInviteUrlV261E = url
  }
  window.copyInviteLinkHereV261E = copyInviteLinkHereV261E

  const invHudBtn = document.getElementById('btn-invite-hud-v261e')
  if (invHudBtn) invHudBtn.onclick = () => void copyInviteLinkHereV261E()
  const invMenuBtn = document.getElementById('btn-invite-friends')
  if (invMenuBtn) invMenuBtn.onclick = () => void copyInviteLinkHereV261E()

  let joinSpawnDoneV261E = false
  async function trySpawnBesideInviterV261E() {
    if (joinSpawnDoneV261E || !session.nickname) return
    let info = null
    try { const raw = sessionStorage.getItem(JOIN_SESS_KEY); if (raw) info = JSON.parse(raw) } catch {}
    if (!info || !info.inviterId || info.inviterId === session.playerId) return
    joinSpawnDoneV261E = true
    try { sessionStorage.removeItem(JOIN_SESS_KEY) } catch {}

    let tx = Number.isFinite(info.fx) ? info.fx : null, tz = Number.isFinite(info.fz) ? info.fz : null
    let tf = Number.isFinite(info.ff) ? info.ff : 1, invNick = uiLang === 'vi' ? 'bạn của bạn' : 'your friend'
    try {
      const r = await fetch(`/api/lobby/locate?playerId=${encodeURIComponent(info.inviterId)}`, { cache: 'no-store' })
      if (r.ok) {
        const d = await r.json().catch(() => null)
        if (d?.found) { tx = Number(d.x); tz = Number(d.z); tf = Math.max(1, Math.min(4, Number(d.floor || 1))); if (d.nickname) invNick = d.nickname }
      }
    } catch {}
    if (tx === null || tz === null) return
    if (tf !== currentFloor && typeof switchHospitalFloor === 'function') switchHospitalFloor(tf)
    const nx = tx + (tx > 11 ? -1.4 : 1.4), nz = tz + (tz > 40 ? -1.2 : 0.7)
    if (typeof warpPlayerTo === 'function') warpPlayerTo(nx, nz, Math.atan2(tx - nx, tz - nz))
    else if (me?.group) { me.group.position.set(nx, 0, nz); me.group.rotation.y = Math.atan2(tx - nx, tz - nz) }
    resetCameraStandardV261E()
    if (typeof pollServer === 'function') { void pollServer(); setTimeout(() => void pollServer(), 700) }
    showToast(uiLang === 'vi' ? `🎉 Bạn đã xuất hiện cạnh ${invNick} (Tầng ${tf}F)!` : `🎉 Spawned right beside ${invNick} (${tf}F)!`, 4200)
  }

  // C. ZERO-SILENCE INSTANT EMERGENCY HANDLER (0ms client + server sync)
  function normalizeEmergV261E(raw) {
    return String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
  }
  function detectEmergClientV261E(raw) {
    const s = normalizeEmergV261E(raw)
    if (!s.trim()) return null
    const isPoison = /(uong thuoc tay|nuot thuoc tay|thuoc tay|bleach|eau de javel|javel|ngo doc|poison|overdose|qua lieu|hoa chat|thuoc tru sau|pesticide|intoxication|surdose|nuot pin|uong xang|uong dau|uong axit|swallowed.*chemical|drank.*bleach|drink.*bleach)/i.test(s)
    const isSelfHarm = /(tu tu|tu sat|tu hai|muon chet|chet di|ket thuc cuoc doi|suicide|suicider|kill myself|end my life|self.?harm|hurt myself|want to die|envie de mourir|me tuer)/i.test(s)
    // [V26_1F_BROAD_RED_FLAG_CLIENT]
    const isAcute = /(khong tho duoc|kho tho nang|kho tho du doi|ngat tho|ngung tho|dau nguc|tuc nguc|chay mau o at|cant breathe|can't breathe|cannot breathe|hard to breathe|severe shortness of breath|chest pain|crushing chest|unconscious|bat tinh|dot quy|stroke)/i.test(s)
    if (!isPoison && !isSelfHarm && !isAcute) return null
    return { isPoison, isSelfHarm, isAcute }
  }
  // [V26_1F2_CLIENT_EMERG_MSG_LANG] Match emergency bubble language to patient message text
  function buildClientEmergBubbleTextV261E(info, rawTxt = '') {
    const raw = String(rawTxt || '')
    const hasVi = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(raw) || /(uong thuoc tay|ngo doc|qua lieu|dau nguc|tuc nguc|kho tho|tu tu|tu hai|muon chet)/i.test(normalizeEmergV261E(raw))
    const hasEn = /(bleach|poison|overdose|chest pain|cant breathe|can't breathe|cannot breathe|shortness of breath|suicide|self.?harm|kill myself|want to die)/i.test(normalizeEmergV261E(raw))
    const isVi = hasVi ? true : hasEn ? false : (uiLang === 'vi')
    if (info.isPoison && info.isSelfHarm) return isVi ? '🚨 KHẨN CẤP Y TẾ: Gọi ngay 15 hoặc 112 (và 3114 tại Pháp nếu có ý định tự hại). KHÔNG tự gây nôn trừ khi Trung tâm Chống độc hướng dẫn. Hãy nhờ người ở gần ở cạnh bạn ngay lúc này.' : '🚨 MEDICAL EMERGENCY: Call 15 or 112 now (and 3114 in France for self-harm). Do NOT induce vomiting unless Poison Control instructs you. Ask someone nearby to stay with you right now.'
    if (info.isPoison) return isVi ? '🚨 KHẨN CẤP NGỘ ĐỘC: Gọi ngay 15 (SAMU) hoặc 112. KHÔNG tự gây nôn trừ khi Trung tâm Chống độc hướng dẫn. Hãy nhờ người ở gần ở cạnh bạn ngay lúc này.' : '🚨 POISONING / OVERDOSE EMERGENCY: Call 15 (SAMU) or 112 right now. Do NOT induce vomiting unless instructed by a Poison Control Center. Ask someone nearby to stay with you immediately.'
    if (info.isSelfHarm) return isVi ? '🚨 KHẨN CẤP — BẠN KHÔNG ĐƠN ĐỘC: Gọi ngay 3114 (tổng đài phòng chống tự tử tại Pháp, 24/7) hoặc 15 / 112. Hãy nhờ người ở gần ở cạnh bạn ngay lúc này.' : '🚨 EMERGENCY — YOU ARE NOT ALONE: Call 3114 (France 24/7 crisis line) or 15 / 112 right now. Please ask someone nearby to stay with you immediately.'
    return isVi ? '🚨 KHẨN CẤP Y TẾ: Gọi ngay 15 hoặc 112 và nhờ người ở gần ở cạnh bạn ngay lúc này.' : '🚨 MEDICAL EMERGENCY: Call 15 or 112 immediately and ask someone nearby to stay with you.'
  }

  let emergStripEl = document.getElementById('v261e-emerg-strip')
  const qStrip1E = document.getElementById('consult-queue-strip')
  if (!emergStripEl && qStrip1E && qStrip1E.parentNode) {
    emergStripEl = document.createElement('div'); emergStripEl.id = 'v261e-emerg-strip'; emergStripEl.className = 'hidden'
    emergStripEl.onclick = () => emergStripEl.classList.toggle('is-expanded')
    qStrip1E.insertAdjacentElement('afterend', emergStripEl)
  }

  function syncEmergencyOneLineStripV261E(infoOverride = null) {
    if (!emergStripEl) return
    const isUrg = Boolean(infoOverride || ticketData?.urgentFlag || ticketData?.urgency === 'urgent')
    emergStripEl.classList.toggle('hidden', !isUrg)
    if (!isUrg) return
    const isVi = uiLang === 'vi', allTxt = (ticketData?.messages || []).map((m) => m.text || '').join(' ')
    const info = infoOverride || detectEmergClientV261E(allTxt) || {}
    if (info.isPoison) emergStripEl.textContent = isVi ? '🚨 KHẨN: Gọi 15 / 112 · KHÔNG tự gây nôn · Nhờ người ở cạnh ngay' : '🚨 URGENT: Call 15 / 112 · Do NOT induce vomiting · Stay with someone nearby'
    else if (info.isSelfHarm) emergStripEl.textContent = isVi ? '🚨 KHẨN: Gọi 3114 (Pháp) hoặc 15 / 112 · Nhờ người ở cạnh ngay' : '🚨 URGENT: Call 3114 (France) or 15 / 112 · Ask someone nearby to stay'
    else emergStripEl.textContent = isVi ? '🚨 CA KHẨN: Gọi 15 / 112 nếu nguy hiểm · Đã đưa lên đầu hàng đợi' : '🚨 URGENT: Call 15 / 112 if in danger · Prioritized at top of queue'
  }

  function onInstantChatSendCheckV261E() {
    const txt = (document.getElementById('chat-input')?.value || '').trim(), info = detectEmergClientV261E(txt)
    if (!info) return
    syncEmergencyOneLineStripV261E(info)
    try { playDingDong([880, 660, 880]) } catch {}
    const uBadge = document.getElementById('room-urgent-badge')
    // [V26_1F_STOP_SCREENING_ON_EMERG] Immediately stop screening choices & quiz on emergency
    document.getElementById('quick-ans-box')?.classList.add('hidden')
    document.getElementById('modal-medsnack-tv')?.classList.add('hidden')
    if (uBadge) { uBadge.classList.remove('hidden'); uBadge.textContent = uiLang === 'vi' ? '🚨 KHẨN · URGENT' : '🚨 URGENT' }
    const box = document.getElementById('chat-box')
    if (box) {
      const bubble = document.createElement('div'); bubble.className = 'bubble doctor'
      bubble.style.cssText = 'background:#fef2f2;border:1.5px solid #dc2626;color:#991b1b;font-weight:700;'
      // [V26_1F2_PASS_TXT_CLIENT_EMERG]
      document.getElementById('consult-panel')?.classList.add('is-emergency')
      document.body.classList.add('v261f2-emerg-active')
      bubble.textContent = buildClientEmergBubbleTextV261E(info, txt); box.appendChild(bubble); box.scrollTop = box.scrollHeight
    }
  }
  document.getElementById('btn-send-chat')?.addEventListener('click', onInstantChatSendCheckV261E, true)
  document.getElementById('chat-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) onInstantChatSendCheckV261E() }, true)

  // D. INFORMATION BUDGET: NO QUIZ DURING CHAT + FOCUSED CHAT
  function enforceNoQuizDuringChatV261E() {
    if (!document.getElementById('consult-panel')?.classList.contains('hidden')) {
      document.getElementById('modal-medsnack-tv')?.classList.add('hidden')
      document.getElementById('btn-consult-quiz')?.classList.add('hidden')
      document.getElementById('birth-bar')?.classList.add('hidden')
    }
  }
  if (typeof openMedSnackTvModalV18 === 'function') {
    const _prevOpenTv1E = openMedSnackTvModalV18
    openMedSnackTvModalV18 = function () {
      if (!document.getElementById('consult-panel')?.classList.contains('hidden')) {
        showToast(uiLang === 'vi' ? '🩺 Đang khám với bác sĩ — ẩn chat nếu bạn muốn chơi Quiz.' : '🩺 Quiz is paused while chatting with your doctor.', 2600)
        return
      }
      return _prevOpenTv1E.apply(this, arguments)
    }
  }

  const _prevRenderConsult1E = renderConsultHud
  renderConsultHud = function () {
    _prevRenderConsult1E()
    enforceNoQuizDuringChatV261E()
    syncEmergencyOneLineStripV261E()
    const qaBox = document.getElementById('quick-ans-box')
    if (qaBox && ticketData) {
      const msgs = Array.isArray(ticketData.messages) ? ticketData.messages : [], last = msgs[msgs.length - 1]
      const doneScr = ticketData.screeningComplete === true || ticketData.screeningStage === 'done'
      if (doneScr && (!last || last.role === 'patient' || last.kind === 'emergency_instant' || !Array.isArray(last.choices) || !last.choices.length)) qaBox.classList.add('hidden')
    }
    document.querySelectorAll('#chat-box .bubble.doctor').forEach((el) => {
      if (el.textContent && (el.textContent.includes('15 (SAMU)') || el.textContent.includes('3114') || el.textContent.includes('KHẨN CẤP'))) {
        el.style.background = '#fef2f2'; el.style.border = '1.5px solid #dc2626'; el.style.color = '#991b1b'; el.style.fontWeight = '700'
      }
    })
  }

  // E. ANTI-STUCK CAMERA + 1-TAP RESET VIEW BUTTON (MOBILE & DESKTOP)
  let resetCamBtn = document.getElementById('btn-reset-cam-v261e')
  if (!resetCamBtn) {
    resetCamBtn = document.createElement('button'); resetCamBtn.id = 'btn-reset-cam-v261e'; resetCamBtn.type = 'button'; resetCamBtn.textContent = '🎥 Reset'
    document.body.appendChild(resetCamBtn)
  }
  function resetCameraStandardV261E() {
    try { if (camCtrl?.state?.povMode && typeof camCtrl.setPovMode === 'function') camCtrl.setPovMode(false) } catch {}
    try { cityViewActiveV22 = false; if (typeof syncCityViewBtnV22 === 'function') syncCityViewBtnV22() } catch {}
    const px = Number(me?.group?.position?.x ?? 0), pz = Number(me?.group?.position?.z ?? 4.5)
    if (typeof camCtrl?.snapCamera === 'function') camCtrl.snapCamera(px, 0, pz, 0, 0.42, 9.2, camera)
    else if (camCtrl?.state) { camCtrl.state.yaw = 0; camCtrl.state.pitch = 0.42; camCtrl.state.distance = 9.2; camCtrl.state.lookX = px; camCtrl.state.lookZ = pz }
  }
  window.resetCameraStandardV261E = resetCameraStandardV261E
  resetCamBtn.onclick = () => { resetCameraStandardV261E(); showToast(uiLang === 'vi' ? '🎥 Đã đưa góc nhìn về chuẩn!' : '🎥 Camera view reset!', 1600) }

  const _prevWarp1E = warpPlayerTo
  warpPlayerTo = function (...args) { const r = _prevWarp1E.apply(this, args); resetCameraStandardV261E(); return r }
  const _prevFloor1E = switchHospitalFloor
  switchHospitalFloor = function (tf) { _prevFloor1E(tf); setTimeout(resetCameraStandardV261E, 40) }
  ;['btn-min-consult', 'btn-consult-pager-roam', 'btn-end-consult-yes'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => setTimeout(resetCameraStandardV261E, 80))
  })
  const _prevWelGo1E = document.getElementById('btn-welcome-go')?.onclick
  const _welBtn1E = document.getElementById('btn-welcome-go')
  if (_welBtn1E) _welBtn1E.onclick = () => { if (typeof _prevWelGo1E === 'function') _prevWelGo1E(); setTimeout(() => { resetCameraStandardV261E(); void trySpawnBesideInviterV261E() }, 280) }

  // F. CANTEEN, INVITE TO CANTEEN, GLOWING GUIDE SPRITE DOTS & SURGERY ZONE PILL
  const _prevDetectZone1E = detectCurrentZoneV23
  detectCurrentZoneV23 = function () {
    const x = me?.group?.position?.x ?? 0, z = me?.group?.position?.z ?? 0, isVi = uiLang === 'vi'
    if (currentFloor === 1 && x < -15 && x > -42 && z < -20) {
      // [V26_1F2_SURGERY_ZONE_COPY_CLEAN] Remove doctor-brief click copy per Option (a)
      return { icon: '🔪', name: isVi ? 'Phòng Phẫu Thuật' : 'Surgery Center', hint: isVi ? 'Khu phẫu thuật SunnyCare (3 phòng mổ)' : 'SunnyCare Surgery Center (3 ORs)' }
    }
    const base = _prevDetectZone1E()
    if (base && typeof base.hint === 'string') base.hint = base.hint.split('·')[0].trim()
    return base
  }

  const popCanteenBtn = document.getElementById('btn-pop-canteen')
  if (popCanteenBtn) {
    popCanteenBtn.onclick = () => {
      const nick = poppedPlayer?.nickname || (uiLang === 'vi' ? 'bạn của bạn' : 'your friend'), targetId = poppedPlayer?.id || ''
      document.getElementById('player-pop-card')?.classList.add('hidden')
      try { poppedPlayer = null } catch {}
      showToast(uiLang === 'vi' ? `🍽️ Đã mời ${nick} ra Căn Tin — ${nick} nhận lời! Đang đi tới Căn Tin...` : `🍽️ Invited ${nick} to Canteen — accepted! Heading to Canteen...`, 3200)
      if (currentFloor !== 1) switchHospitalFloor(1)
      warpPlayerTo(0.0, 35.5, 0)
      resetCameraStandardV261E()
      setTimeout(() => { if (typeof openCanteenModal === 'function') openCanteenModal(targetId) }, 650)
    }
  }

  let carryBannerEl = document.getElementById('v261e-carry-banner')
  if (!carryBannerEl) {
    carryBannerEl = document.createElement('div'); carryBannerEl.id = 'v261e-carry-banner'; carryBannerEl.className = 'hidden'
    carryBannerEl.innerHTML = '<span id="v261e-carry-text"></span><button id="btn-drop-carry-v261e" type="button" class="btn" style="padding:2px 8px;font-size:11px;background:#ffffff;color:#0f766e;">✕</button>'
    document.body.appendChild(carryBannerEl)
    document.getElementById('btn-drop-carry-v261e').onclick = () => {
      if (typeof setCarryingTask === 'function') setCarryingTask(null)
      syncCarryVisualsV261E(); showToast(uiLang === 'vi' ? '🧺 Đã đặt khay/đồ uống xuống.' : '🧺 Dropped carried item.', 2000)
    }
  }

  // Lightweight Sprite glowing trail dots (zero 3D building geometry!)
  const guideDotsGrp1E = new THREE.Group(), guideDotSprites1E = []
  try {
    const dc = document.createElement('canvas'); dc.width = 64; dc.height = 64
    const dctx = dc.getContext('2d')
    dctx.fillStyle = '#f59e0b'; dctx.beginPath(); dctx.arc(32, 32, 24, 0, Math.PI * 2); dctx.fill()
    dctx.strokeStyle = '#fef08a'; dctx.lineWidth = 6; dctx.stroke()
    const dTex = new THREE.CanvasTexture(dc)
    const dMat = new THREE.SpriteMaterial({ map: dTex, transparent: true, depthTest: true, depthWrite: false })
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Sprite(dMat); sp.scale.set(0.42, 0.42, 1); sp.visible = false
      guideDotsGrp1E.add(sp); guideDotSprites1E.push(sp)
    }
    const f1 = world?.floor1Group || scene?.children?.[0]
    if (f1) f1.add(guideDotsGrp1E)
  } catch {}

  function syncCarryVisualsV261E() {
    const isVi = uiLang === 'vi', hasCarry = Boolean(carryingTask && carryingTask.bed)
    carryBannerEl.classList.toggle('hidden', !hasCarry)
    if (!hasCarry) { guideDotSprites1E.forEach((m) => { m.visible = false }); return }
    const bedObj = (wardBeds || []).find((x) => x.bed === carryingTask.bed)
    const bedWho = bedObj?.nickname ? ` (${bedObj.nickname})` : ''
    const txtEl = document.getElementById('v261e-carry-text')
    if (txtEl) txtEl.textContent = isVi
      ? `${carryingTask.type === 'drink' ? '🥤' : '🍽️'} Giao cho Giường #${carryingTask.bed}${bedWho} — đi theo chấm vàng!`
      : `${carryingTask.type === 'drink' ? '🥤' : '🍽️'} Deliver to Bed #${carryingTask.bed}${bedWho} — follow the glowing dots!`
    const bp = (typeof WARD_BED_POSITIONS !== 'undefined' ? WARD_BED_POSITIONS : []).find((p) => p.bed === carryingTask.bed)
    if (bp && me?.group && currentFloor === 1) {
      const sx = me.group.position.x, sz = me.group.position.z
      guideDotSprites1E.forEach((m, idx) => {
        const t = (idx + 1) / (guideDotSprites1E.length + 1)
        m.position.set(sx + (bp.x - sx) * t, 0.32, sz + (bp.z - sz) * t); m.visible = true
      })
    }
  }
  if (typeof setCarryingTask === 'function') {
    const _prevSetCarry1E = setCarryingTask
    setCarryingTask = function (task) { _prevSetCarry1E(task); if (task && task.bed) resetCameraStandardV261E(); syncCarryVisualsV261E() }
  }

  // Canteen affordability, typo fix & clear feedback
  if (typeof openCanteenModal === 'function') {
    const _prevOpenCan1E = openCanteenModal
    openCanteenModal = function (...args) {
      _prevOpenCan1E.apply(this, args)
      const isVi = uiLang === 'vi', myCoins = Number(playerProfile?.coins || 0), modal = document.getElementById('modal-canteen')
      if (!modal) return
      modal.querySelectorAll('h2, h3, div, strong, p').forEach((el) => {
        if (el.childNodes.length === 1 && el.textContent.includes('Đơn Đặt Bện ')) el.textContent = el.textContent.replace(/Đơn Đặt Bện /g, 'Đơn Đặt Bệnh ')
      })
      modal.querySelectorAll('button').forEach((btn) => {
        const m = btn.textContent.match(/(\d+)\s*🪙/)
        if (!m) return
        const cost = Number(m[1])
        if (cost > 0 && myCoins < cost) {
          const miss = cost - myCoins; btn.style.opacity = '0.72'; btn.disabled = false
          if (!btn.dataset.v261eLockedAnnot) { btn.dataset.v261eLockedAnnot = '1'; btn.textContent += isVi ? ` (🔒 Thiếu ${miss} 🪙)` : ` (🔒 Need ${miss} 🪙)` }
          btn.onclick = (e) => {
            e.preventDefault(); e.stopPropagation()
            showToast(isVi ? `🔒 Chưa đủ Xu (có ${myCoins} 🪙, cần ${cost} 🪙 — thiếu ${miss} 🪙). Tập Gym hoặc giao nước Free để kiếm thêm!` : `🔒 Not enough Coins (have ${myCoins} 🪙, need ${cost} 🪙 — short ${miss} 🪙). Try Gym or Free Drinks!`, 3800)
          }
        }
      })
    }
  }

  // Free Drink cooldown check at machine + ER Bed dedup & EBM unlock
  if (typeof openWardDrinkModal === 'function') {
    const _prevDrink1E = openWardDrinkModal
    openWardDrinkModal = function () {
      _prevDrink1E()
      const isVi = uiLang === 'vi', waitSec = Number(playerProfile?.cooldowns?.drinkNextInSec || 0)
      const sub = document.getElementById('ward-drink-sub'), list = document.getElementById('ward-drink-list')
      if (sub) sub.textContent = waitSec > 0
        ? (isVi ? `⏳ Máy nước đang nghỉ — ca tiếp theo sẵn sàng sau ${Math.ceil(waitSec / 60)} phút!` : `⏳ Free Drink machine resting — next shift ready in ${Math.ceil(waitSec / 60)}m!`)
        : (isVi ? '✅ Lấy đồ uống MIỄN PHÍ mang tới giường bệnh nhân đang cần (+15 XP)!' : '✅ Grab a FREE drink and deliver it to an ER Ward bed (+15 XP)!')
      if (waitSec > 0 && list) {
        list.querySelectorAll('button').forEach((b) => {
          b.style.opacity = '0.65'
          b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); showToast(isVi ? `⏳ Máy nước đang nghỉ — ca tiếp theo sau ${Math.ceil(waitSec / 60)} phút!` : `⏳ Free Drink shifts resting! Next shift ready in ${Math.ceil(waitSec / 60)}m.`, 3400) }
        })
      }
    }
  }

  if (typeof openWardBedModal === 'function') {
    const _prevBed1E = openWardBedModal
    openWardBedModal = function (bedNum) {
      _prevBed1E(bedNum)
      const isVi = uiLang === 'vi', actWrap = document.getElementById('bed-modal-actions')
      if (!actWrap) return
      const trayBtns = Array.from(actWrap.querySelectorAll('button')).filter((b) => b.textContent.includes('🍽️'))
      if (trayBtns.length > 1) trayBtns.slice(1).forEach((b) => b.remove())
      Array.from(actWrap.querySelectorAll('button')).forEach((b) => {
        if (b.textContent.includes('EBM') && (b.textContent.includes('🔒') || b.textContent.includes('150 XP'))) {
          b.className = 'btn btn-primary'; b.textContent = isVi ? '📚 Đọc Bệnh Án EBM (+25 XP)' : '📚 Review Clinical EBM Chart (+25 XP)'
          b.onclick = () => { document.getElementById('modal-ward-bed')?.classList.add('hidden'); if (typeof openEbmModal === 'function') void openEbmModal(bedNum) }
        }
      })
    }
  }

  const _prevShowToast1E = showToast
  showToast = function (msg, ms = 3400) {
    let out = String(msg || '')
    if (uiLang === 'vi' && out.includes('Free Drink shifts resting')) {
      const m = out.match(/(\d+m)/)
      out = `⏳ Hết lượt giao nước miễn phí tạm thời — ca tiếp theo sẵn sàng sau ${m ? m[1] : 'ít phút'}!`
    }
    return _prevShowToast1E(out, ms)
  }

  // [V26_1F2_NO_BOOT_LANG_OVERWRITE] Do not overwrite saved language during boot timer
  function sync1EUiLang() {
    const isVi = uiLang === 'vi'
    if (invHudBtn) { invHudBtn.textContent = isVi ? '👥 Mời Bạn Bè' : '👥 Invite Friends'; invHudBtn.title = isVi ? 'Copy link mời bạn bè xuất hiện ngay cạnh bạn' : 'Copy link so friends spawn right beside you' }
    if (resetCamBtn) resetCamBtn.textContent = isVi ? '🎥 Góc Chuẩn' : '🎥 Reset View'
    if (popCanteenBtn) popCanteenBtn.textContent = isVi ? '🍽️ Mời Ra Căn Tin' : '🍽️ Invite to Canteen'
    syncEmergencyOneLineStripV261E()
    syncCarryVisualsV261E()
  }
  const _prevLang1E = applyUiLanguage
  applyUiLanguage = function (newLang) { _prevLang1E(newLang); sync1EUiLang() }

  // G. 60FPS CAMERA ANTI-STUCK GUARD + HIDE 3D LV LOCK SPRITES + UPDATE GUIDE DOTS
  const _headVec1E = new THREE.Vector3()
  function tick1ECameraAndGuides() {
    if (me?.group && camera && camCtrl?.state) {
      const isPov = Boolean(camCtrl.state.povMode), isCity = typeof cityViewActiveV22 !== 'undefined' && Boolean(cityViewActiveV22)
      if (!isPov && !isCity) {
        // [V26_1F_HARD_CAM_CLAMP] Prevent camera clipping into avatar head or floor on mobile/desktop
        if (camCtrl.state.distance < 5.6) camCtrl.state.distance = 5.6
        if (camCtrl.state.distance > 115) camCtrl.state.distance = 115
        if (camCtrl.state.pitch < 0.26) camCtrl.state.pitch = 0.26
        if (camCtrl.state.pitch > 1.18) camCtrl.state.pitch = 1.18
        _headVec1E.set(me.group.position.x, 1.45, me.group.position.z)
        if (camera.position.distanceTo(_headVec1E) < 4.0 || camera.position.y < 1.50) {
          camCtrl.state.distance = Math.max(camCtrl.state.distance, 9.0)
          camCtrl.state.pitch = Math.max(camCtrl.state.pitch, 0.44)
          if (camera.position.y < 1.45) camera.position.y = 1.45
        }
      }
      const chatOpen = !document.getElementById('consult-panel')?.classList.contains('hidden')
      if (resetCamBtn) resetCamBtn.classList.toggle('hidden', chatOpen || exitedGameFlag)
      if (chatOpen) enforceNoQuizDuringChatV261E()
      if (carryingTask?.bed) syncCarryVisualsV261E()
    }
    requestAnimationFrame(tick1ECameraAndGuides)
  }
  requestAnimationFrame(tick1ECameraAndGuides)

  setTimeout(() => {
    try { scene?.traverse((o) => { if (o?.isSprite && (String(o.userData?.lastKey || '').includes('🔒 Lv.') || String(o.name || '').includes('lock'))) o.visible = false }) } catch {}
    sync1EUiLang()
    if (session.nickname) void trySpawnBesideInviterV261E()
  }, 550)
})()

// [V26_1F_LAYER1_CLOSURE]
;(function initV261FLayer1Closure() {
  // -------------------------------------------------------------------------
  // A. P1-2: ANTI-FLICKER SPEECH BUBBLES (>=3.8s min duration, max 3 concurrent, smooth fade)
  // -------------------------------------------------------------------------
  const activeAmbientShouts1F = new Map() // sprite -> { shownAt, hideAt, isPlayer }
  // [V26_1F3_FIX_ES_MODULE_SHOUT_CRASH] Removed illegal ES-module reassignment of imported showAvatarShout (caused TypeError & blank Canteen!); <=3 bubble cap runs cleanly in 1F2

  // [V26_1F4_KILL_DEAD_BUBBLE_RAF] Disabled unused rAF loop to save FPS
  function tickBubbleFades1F() { return;
    const now = performance.now()
    for (const [sp, st] of activeAmbientShouts1F.entries()) {
      if (!sp?.material) { activeAmbientShouts1F.delete(sp); continue }
      if (now >= st.hideAt || !sp.visible) {
        sp.material.opacity = 1
        activeAmbientShouts1F.delete(sp)
        continue
      }
      const age = now - st.shownAt
      const rem = st.hideAt - now
      let op = 1
      if (age < 250) op = Math.max(0.05, age / 250)
      else if (rem < 400) op = Math.max(0.05, rem / 400)
      sp.material.opacity = op
    }
    requestAnimationFrame(tickBubbleFades1F)
  }
  requestAnimationFrame(tickBubbleFades1F)

  // -------------------------------------------------------------------------
  // B. P1-1: FIRST SCREEN DECLUTTER (Sync body.v261f-needs-checkin + concise mobile invite button)
  // -------------------------------------------------------------------------
  function syncFirstScreenClean1F() {
    const ciBar = document.getElementById('checkin-remind-bar')
    const needsCi = Boolean(ciBar && !ciBar.classList.contains('hidden'))
    document.body.classList.toggle('v261f-needs-checkin', needsCi)
    const invB = document.getElementById('btn-invite-hud-v261e')
    if (invB && window.innerWidth <= 430) {
      invB.textContent = uiLang === 'vi' ? '👥 Mời Bạn' : '👥 Invite'
    } else if (invB) {
      invB.textContent = uiLang === 'vi' ? '👥 Mời Bạn Bè' : '👥 Invite Friends'
    }
  }
  setInterval(syncFirstScreenClean1F, 600)
  window.addEventListener('resize', syncFirstScreenClean1F)
  syncFirstScreenClean1F()

  // -------------------------------------------------------------------------
  // C. P1-1: PROGRESSIVE DISCLOSURE 3-TAB CANTEEN (Dine Here / Treat Friend / ER Deliveries)
  // Max 3 visible dishes, Coins-only currency (XP never spent!), unaffordable items folded cleanly
  // -------------------------------------------------------------------------
  const CANTEEN_COIN_DISHES_1F = [
    { id: 'pho_ga', icon: '🍜', nameEn: 'Chicken Pho', nameVi: 'Phở Gà Nóng', price: 15, xpGain: 10 },
    { id: 'salmon_bowl', icon: '🍱', nameEn: 'Salmon Rice Bowl', nameVi: 'Cơm Cá Hồi', price: 25, xpGain: 15 },
    { id: 'matcha_boba', icon: '🧋', nameEn: 'Warm Ginger Tea & Cake', nameVi: 'Trà Gừng & Bánh Ngọt', price: 12, xpGain: 8 },
    { id: 'steak_plate', icon: '🥩', nameEn: 'Chef Special Platter', nameVi: 'Phần Ăn Đặc Biệt Bếp Trưởng', price: 60, xpGain: 25 },
  ]
  let activeCanteenTab1F = 'dine'
  let activeTreatGuestId1F = ''

  function renderClean3TabCanteen1F(preselectGuestId = '') {
    const modal = document.getElementById('modal-canteen')
    const card = modal?.querySelector('.modal-card')
    if (!modal || !card) return
    if (preselectGuestId) { activeTreatGuestId1F = preselectGuestId; activeCanteenTab1F = 'treat' }
    const isVi = uiLang === 'vi'
    const myCoins = Number(playerProfile?.coins || 0)

    // Hide legacy cluttered sections inside modal-canteen (keep modal-head intact)
    const head = card.querySelector('.modal-head')
    Array.from(card.children).forEach((ch) => {
      if (ch !== head && ch.id !== 'v261f-canteen-root') ch.style.display = 'none'
    })

    let root = document.getElementById('v261f-canteen-root')
    if (!root) {
      root = document.createElement('div')
      root.id = 'v261f-canteen-root'
      card.appendChild(root)
    }

    const affordable = CANTEEN_COIN_DISHES_1F.filter((d) => myCoins >= d.price).slice(0, 3)
    const locked = CANTEEN_COIN_DISHES_1F.filter((d) => myCoins < d.price)

    // Build online real players list for Treat a Friend tab
    const peers = []
    try {
      if (remotePlayers && typeof remotePlayers.forEach === 'function') {
        remotePlayers.forEach((av, pid) => {
          if (pid && pid !== session.playerId && !pid.startsWith('npc-') && !av.isDirector) {
            peers.push({ id: pid, nick: av.playerNick || 'Visitor' })
          }
        })
      }
    } catch {}
    if (!activeTreatGuestId1F && peers.length) activeTreatGuestId1F = peers[0].id

    const renderDishRows = (list, mode) => {
      if (!list.length) {
        return `<div style="font-size:12.5px;color:var(--muted);padding:10px;text-align:center;">${isVi ? 'Bạn đang có ' + myCoins + ' 🪙 — hãy tập Gym (+8 🪙) hoặc giao nước Free để kiếm thêm Xu nhé!' : 'You have ' + myCoins + ' 🪙 — try Gym (+8 🪙) or Free Drinks to earn more Coins!'}</div>`
      }
      return list.map((d) => `
        <div class="v261f-dish-row">
          <div>
            <strong style="font-size:13.5px;">${d.icon} ${escapeHtml(isVi ? d.nameVi : d.nameEn)}</strong>
            <div style="font-size:11.5px;color:#0f766e;font-weight:700;">🪙 ${d.price} · +${d.xpGain} XP</div>
          </div>
          <button type="button" class="btn btn-teal" data-c1f-act="${mode}" data-c1f-dish="${d.id}" data-c1f-cost="${d.price}" style="padding:6px 12px;font-size:12px;white-space:nowrap;">
            ${mode === 'treat' ? (isVi ? '🎁 Đãi' : '🎁 Treat') : (isVi ? '🍽️ Gọi món' : '🍽️ Order')} · ${d.price} 🪙
          </button>
        </div>
      `).join('')
    }

    const lockedFoldHtml = locked.length ? `
      <details class="v261f-locked-fold">
        <summary>${isVi ? `Xem thêm ${locked.length} món chưa đủ Xu` : `Show ${locked.length} more item(s) needing more Coins`}</summary>
        <div style="display:flex;flex-direction:column;gap:5px;margin-top:6px;">
          ${locked.map((d) => `<div style="display:flex;justify-content:space-between;"><span>${d.icon} ${escapeHtml(isVi ? d.nameVi : d.nameEn)}</span><strong>${isVi ? 'Cần' : 'Needs'} ${d.price} 🪙 (${isVi ? 'thiếu' : 'short'} ${d.price - myCoins} 🪙)</strong></div>`).join('')}
        </div>
      </details>
    ` : ''

    // ER Delivery orders (max 3 shown initially; Coins deposit only)
    const erOrders = (wardBeds || []).filter((b) => b && b.foodOrder).slice(0, 3)
    const erHtml = erOrders.length ? erOrders.map((b) => {
      const fo = b.foodOrder
      const dishesStr = (fo.items || []).map((i) => `${i.icon} ${isVi ? i.nameVi : i.nameEn}`).join(' + ')
      const xpRew = Number(fo.xpReward || 35)
      return `
        <div class="v261f-dish-row">
          <div style="flex:1;min-width:0;">
            <strong style="font-size:13px;">🛏️ ${isVi ? 'Giường' : 'Bed'} #${b.bed} · ${escapeHtml(b.nickname)}</strong>
            <div style="font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(dishesStr)}</div>
          </div>
          <button type="button" class="btn btn-amber" data-c1f-er-bed="${b.bed}" data-c1f-er-xp="${xpRew}" data-c1f-er-txt="${escapeHtml(dishesStr)}" style="padding:6px 11px;font-size:12px;white-space:nowrap;">
            ${isVi ? 'Nhận Khay' : 'Take Tray'} (+${xpRew} XP)
          </button>
        </div>
      `
    }).join('') : `<div style="font-size:12.5px;color:var(--muted);padding:10px;text-align:center;">${isVi ? 'Hiện chưa có đơn đặt từ Phòng Cấp Cứu.' : 'No pending ER meal orders right now.'}</div>`

    const friendSelectHtml = peers.length ? `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:12px;">
        <strong>${isVi ? 'Chọn bạn:' : 'Friend:'}</strong>
        <select id="v261f-treat-peer" style="flex:1;padding:6px 8px;border-radius:10px;border:1.5px solid var(--line);font:inherit;">
          ${peers.map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === activeTreatGuestId1F ? 'selected' : ''}>👤 ${escapeHtml(p.nick)}</option>`).join('')}
        </select>
      </div>
    ` : `<div style="font-size:12px;color:#92400e;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:8px 10px;margin-bottom:8px;">${isVi ? '💡 Chưa có bạn nào online — bấm "👥 Mời Bạn Bè" trên góc phải để rủ bạn vào ăn cùng!' : '💡 No other players online yet — tap "👥 Invite Friends" on top right to dine together!'}</div>`

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--muted);margin-bottom:4px;">
        <span>${isVi ? 'Chọn 1 mục bên dưới · Chỉ dùng Xu (🪙), không tốn XP' : 'Pick 1 action below · Uses Coins (🪙) only, never spends XP'}</span>
        <strong style="color:#0f766e;">🪙 ${myCoins}</strong>
      </div>
      <div id="v261f-canteen-tabs">
        <button type="button" class="v261f-ctab ${activeCanteenTab1F === 'dine' ? 'active' : ''}" data-ctab="dine">${isVi ? '🍽️ Ăn tại đây' : '🍽️ Dine Here'}</button>
        <button type="button" class="v261f-ctab ${activeCanteenTab1F === 'treat' ? 'active' : ''}" data-ctab="treat">${isVi ? '🎁 Đãi bạn' : '🎁 Treat Friend'}</button>
        <button type="button" class="v261f-ctab ${activeCanteenTab1F === 'er' ? 'active' : ''}" data-ctab="er">${isVi ? '🛏️ Giao suất ER' : '🛏️ ER Meals'}</button>
      </div>
      <div class="v261f-canteen-pane ${activeCanteenTab1F === 'dine' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:7px;">
        ${renderDishRows(affordable, 'dine')}
        ${lockedFoldHtml}
      </div>
      <div class="v261f-canteen-pane ${activeCanteenTab1F === 'treat' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:7px;">
        ${friendSelectHtml}
        ${renderDishRows(affordable, 'treat')}
        ${lockedFoldHtml}
      </div>
      <div class="v261f-canteen-pane ${activeCanteenTab1F === 'er' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:7px;">
        ${erHtml}
      </div>
    `

    root.querySelectorAll('[data-ctab]').forEach((b) => {
      b.onclick = () => { activeCanteenTab1F = b.dataset.ctab; renderClean3TabCanteen1F() }
    })
    const peerSel = root.querySelector('#v261f-treat-peer')
    if (peerSel) peerSel.onchange = () => { activeTreatGuestId1F = peerSel.value }

    // Wire Dine / Treat 1-tap Coin order
    root.querySelectorAll('[data-c1f-act]').forEach((btn) => {
      btn.onclick = async () => {
        const mode = btn.dataset.c1fAct
        const dishId = btn.dataset.c1fDish
        const dish = CANTEEN_COIN_DISHES_1F.find((x) => x.id === dishId) || CANTEEN_COIN_DISHES_1F[0]
        if (Number(playerProfile?.coins || 0) < dish.price) {
          showToast(isVi ? `🔒 Thiếu ${dish.price - Number(playerProfile?.coins || 0)} 🪙!` : `🔒 Need ${dish.price - Number(playerProfile?.coins || 0)} more Coins!`, 3000)
          return
        }
        const targetPeer = mode === 'treat' ? peers.find((p) => p.id === activeTreatGuestId1F) : null
        if (mode === 'treat' && !targetPeer) {
          showToast(isVi ? '💡 Mời bạn bè vào phòng bằng nút 👥 Mời Bạn Bè trước nhé!' : '💡 Invite a friend first using 👥 Invite Friends!', 3000)
          return
        }
        btn.disabled = true
        try {
          const r = await fetch('/api/canteen/order-eat', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              playerId: session.playerId, nickname: session.nickname,
              dishId: dish.id, dishName: isVi ? dish.nameVi : dish.nameEn,
              costCoins: dish.price, payWithCoins: true,
              treatTargetId: targetPeer?.id || '', treatTargetNick: targetPeer?.nick || '',
            }),
          }).catch(() => null)
          const d = r ? await r.json().catch(() => ({})) : {}
          if (r && r.ok && d.profile) applyPlayerProfile(d.profile, Boolean(d.leveledUp))
          modal.classList.add('hidden')
          try { playDingDong([587, 784, 987]) } catch {}
          if (typeof showAvatarShout === 'function') showAvatarShout(me, `${dish.icon} ${isVi ? 'Ngon quá!' : 'Yummy!'}`, '', 3800)
          showToast(
            targetPeer
              ? (isVi ? `🎁 Đã đãi ${targetPeer.nick} món ${dish.nameVi}!` : `🎁 Treated ${targetPeer.nick} to ${dish.nameEn}!`)
              : (isVi ? `🍽️ Đã gọi ${dish.nameVi} — chúc ngon miệng!` : `🍽️ Ordered ${dish.nameEn} — enjoy your meal!`),
            3600
          )
        } finally { btn.disabled = false }
      }
    })

    // Wire ER Tray delivery pickup (instant tray in hand + glowing floor guide dots + 1-line guide)
    root.querySelectorAll('[data-c1f-er-bed]').forEach((btn) => {
      btn.onclick = () => {
        const bed = Number(btn.dataset.c1fErBed)
        const xpReward = Number(btn.dataset.c1fErXp || 35)
        const txt = btn.dataset.c1fErTxt || (isVi ? 'Suất ăn' : 'Meal')
        setCarryingTask({ type: 'food', bed, xpReward, label: isVi ? `🍽️ Giao [${txt.slice(0, 24)}...] → Giường #${bed}` : `🍽️ Deliver [${txt.slice(0, 24)}...] → Bed #${bed}` })
        modal.classList.add('hidden')
        showToast(isVi ? `🍽️ Đã nhận khay cho Giường #${bed}! Đi theo chấm vàng tới giao ngay (+${xpReward} XP)!` : `🍽️ Tray in hand for Bed #${bed}! Follow the glowing dots to deliver (+${xpReward} XP)!`, 3800)
      }
    })
  }

  // [V26_1F2_EXPOSE_CANTEEN_RENDERER]
  window.renderClean3TabCanteen1F = renderClean3TabCanteen1F
  if (typeof openCanteenModal === 'function') {
    const _prevOpenCan1F = openCanteenModal
    openCanteenModal = function (preselectGuestId = '') {
      _prevOpenCan1F(preselectGuestId)
      renderClean3TabCanteen1F(preselectGuestId)
    }
  }
})()

// [V26_1F2_HARDENING_CONTROLLER]
;(function initV261F2Fixes() {
  // -------------------------------------------------------------------------
  // 1) BULLETPROOF 3-TAB CANTEEN RENDER (MutationObserver + Direct Hook, EN & VI)
  // -------------------------------------------------------------------------
  const canteenModalEl = document.getElementById('modal-canteen')
  function forceRenderCanteen3TabV261F2() {
    if (!canteenModalEl || canteenModalEl.classList.contains('hidden')) return
    const card = canteenModalEl.querySelector('.modal-card')
    if (!card) return
    const isVi = uiLang === 'vi'
    const h2 = card.querySelector('.modal-head h2')
    if (h2) h2.textContent = isVi ? '🍽️ Căn Tin SunnyCare' : '🍽️ SunnyCare Canteen'
    const closeBtn = card.querySelector('#btn-close-canteen')
    if (closeBtn) closeBtn.textContent = isVi ? 'Đóng' : 'Close'
    // Call 1F renderer if present, or fallback minimal 3-tab render
    if (typeof window.renderClean3TabCanteen1F === 'function') {
      window.renderClean3TabCanteen1F()
    }
  }
  if (canteenModalEl && typeof MutationObserver !== 'undefined') {
    const mo = new MutationObserver(() => {
      if (!canteenModalEl.classList.contains('hidden')) {
        forceRenderCanteen3TabV261F2()
        setTimeout(forceRenderCanteen3TabV261F2, 60)
        setTimeout(forceRenderCanteen3TabV261F2, 260)
      }
    })
    mo.observe(canteenModalEl, { attributes: true, attributeFilter: ['class'] })
  }

  // -------------------------------------------------------------------------
  // 2) REAL CAMERA UNSTUCK + SMART TV-WALL AVOIDANCE + RAYCAST WALL PULL-IN
  // -------------------------------------------------------------------------
  function realResetCameraV261F2() {
    try { if (camCtrl?.state?.povMode && typeof camCtrl.setPovMode === 'function') camCtrl.setPovMode(false) } catch {}
    try { cityViewActiveV22 = false; if (typeof syncCityViewBtnV22 === 'function') syncCityViewBtnV22() } catch {}
    try { clickTarget = null } catch {}
    if (me?.group) {
      me.group.visible = true
      if (me.head) me.head.visible = true
      if (me.body) me.body.visible = true
      // If avatar somehow got wedged inside z=-7 TV partition wall, nudge safely clear
      const px0 = Number(me.group.position.x || 0), pz0 = Number(me.group.position.z || 4.5)
      if (currentFloor === 1 && Math.abs(pz0 - (-7.0)) < 1.1 && Math.abs(px0) > 3.0) {
        me.group.position.z = pz0 >= -7.0 ? -5.2 : -8.8
      }
    }
    const px = Number(me?.group?.position?.x ?? 0), pz = Number(me?.group?.position?.z ?? 4.5)
    // Choose yaw & distance so camera NEVER sits on the opposite side of the z=-7 TV wall!
    let targetYaw = 0, targetPitch = 0.46, targetDist = 7.4
    if (currentFloor === 1 && pz < -7.0 && pz > -15.5) {
      // Just north of z=-7 TV wall: look south-ward OR keep camera inside hallway north of wall
      targetYaw = Math.PI
      targetDist = 6.2
    } else if (currentFloor === 1 && pz <= -15.5 && pz > -28.0) {
      targetDist = 6.4
    }
    // Reset ALL possible internal camCtrl state fields
    if (camCtrl?.state) {
      camCtrl.state.povMode = false
      camCtrl.state.yaw = targetYaw
      camCtrl.state.pitch = targetPitch
      camCtrl.state.distance = targetDist
      if ('targetYaw' in camCtrl.state) camCtrl.state.targetYaw = targetYaw
      if ('targetPitch' in camCtrl.state) camCtrl.state.targetPitch = targetPitch
      if ('targetDistance' in camCtrl.state) camCtrl.state.targetDistance = targetDist
      if ('lookX' in camCtrl.state) camCtrl.state.lookX = px
      if ('lookZ' in camCtrl.state) camCtrl.state.lookZ = pz
      if ('panX' in camCtrl.state) camCtrl.state.panX = 0
      if ('panZ' in camCtrl.state) camCtrl.state.panZ = 0
    }
    if (typeof camCtrl?.snapCamera === 'function') {
      try { camCtrl.snapCamera(px, 0, pz, targetYaw, targetPitch, targetDist, camera) } catch {}
    }
    // Direct Three.js camera placement guarantee
    if (camera) {
      const horiz = Math.cos(targetPitch) * targetDist
      const cx = px + Math.sin(targetYaw) * horiz
      const cy = 1.4 + Math.sin(targetPitch) * targetDist
      const cz = pz + Math.cos(targetYaw) * horiz
      camera.position.set(cx, cy, cz)
      camera.lookAt(px, 1.35, pz)
      camera.updateMatrixWorld?.()
    }
  }
  window.resetCameraStandardV261E = realResetCameraV261F2
  const rCamB = document.getElementById('btn-reset-cam-v261e')
  if (rCamB) {
    rCamB.onclick = () => {
      realResetCameraV261F2()
      setTimeout(realResetCameraV261F2, 60)
      showToast(uiLang === 'vi' ? '🎥 Đã đưa góc nhìn về chuẩn!' : '🎥 Camera view reset!', 1600)
    }
  }

  // -------------------------------------------------------------------------
  // 3) PERSIST LANGUAGE ACROSS RELOAD + CLEAN EN LEAKS IN VI + ACCOUNT NICKNAME EDIT
  // -------------------------------------------------------------------------
  const ALL_LANG_KEYS = ['sunnycare_v26_lang', 'sunnycare_lang_v1', 'sunnycare_lang', 'lobbymed_lang']
  function readSavedLangV261F2() {
    for (const k of ALL_LANG_KEYS) {
      try { const v = localStorage.getItem(k); if (v === 'vi' || v === 'en') return v } catch {}
    }
    return null
  }
  function writeSavedLangV261F2(lang) {
    if (lang !== 'vi' && lang !== 'en') return
    for (const k of ALL_LANG_KEYS) { try { localStorage.setItem(k, lang) } catch {} }
  }

  function syncViCleanupsAndTooltipsV261F2() {
    const isVi = uiLang === 'vi'
    // Tooltips on HUD & Elevator
    const tipMap = {
      'btn-floor-chip': isVi ? 'Thang Máy (1F · 2F · 3F · 4F)' : 'Elevator (1F · 2F · 3F · 4F)',
      'hud-level': isVi ? 'Cấp độ & Hướng dẫn XP' : 'Level & XP Guide',
      'hud-coins': isVi ? 'Xu SunnyCare' : 'SunnyCare Coins',
      'btn-toggle-manual': isVi ? 'Menu & Cài Đặt' : 'Menu & Settings',
      'btn-quick-act-fab': isVi ? 'Thao tác nhanh (Y tá · Ngồi · Thang máy)' : 'Quick Actions (Nurse · Sit · Elevator)',
      'btn-open-account': isVi ? 'Tài khoản & Lịch sử khám' : 'Account & Medical History',
      'btn-open-market': isVi ? 'Cửa hàng SunnyCare' : 'SunnyCare Shop',
    }
    for (const [id, tip] of Object.entries(tipMap)) {
      const el = document.getElementById(id)
      if (el) el.title = tip
    }
    // Queue board / Mission label EN leaks
    const mLbl = document.getElementById('mission-label')
    if (mLbl && isVi && /QUEUE TV|SUNNYCARE · QUEUE/i.test(mLbl.textContent || '')) {
      mLbl.textContent = 'SUNNYCARE · BẢNG SỐ THỨ TỰ'
    }
    const ledEl = document.getElementById('hud-led')
    if (ledEl && isVi && /Lobby Open/i.test(ledEl.textContent || '')) ledEl.textContent = '🏥 Sảnh Đang Mở'

    // Account modal VI translations + inline Nickname Editor (fixes "nickname không đổi được trong Account")
    const authModal = document.getElementById('modal-player-auth')
    if (authModal) {
      const h2 = authModal.querySelector('.modal-head h2')
      if (h2) h2.textContent = isVi ? '👤 Tài Khoản & Hồ Sơ Khám' : '👤 Account & Medical History'
      const closeA = authModal.querySelector('#btn-close-pauth, .modal-head button')
      if (closeA && isVi && /Close/i.test(closeA.textContent || '')) closeA.textContent = 'Đóng'
      const histEl = document.getElementById('pauth-history-list')
      if (histEl && isVi && /Loading history/i.test(histEl.textContent || '')) {
        histEl.innerHTML = '<div style="font-size:12px;color:var(--muted);">Đang tải lịch sử khám...</div>'
      }
      // Inject clean Nickname Editor bar at top of Account modal if not present
      const card = authModal.querySelector('.modal-card')
      let nickBox = document.getElementById('v261f2-nick-edit-box')
      if (card && !nickBox) {
        nickBox = document.createElement('div')
        nickBox.id = 'v261f2-nick-edit-box'
        nickBox.style.cssText = 'display:flex;gap:6px;align-items:center;padding:8px 10px;border-radius:12px;background:#f8fafc;border:1.5px solid #e2e8f0;margin-bottom:10px;'
        nickBox.innerHTML = '<input id="v261f2-nick-inp" type="text" maxlength="20" style="flex:1;padding:6px 9px;border-radius:9px;border:1.5px solid #cbd5e1;font:inherit;font-size:13px;" /><button id="v261f2-nick-save" type="button" class="btn btn-teal" style="padding:6px 12px;font-size:12px;white-space:nowrap;"></button>'
        const head = card.querySelector('.modal-head')
        if (head) head.insertAdjacentElement('afterend', nickBox)
        document.getElementById('v261f2-nick-save').onclick = async () => {
          const inp = document.getElementById('v261f2-nick-inp')
          const val = (inp?.value || '').trim().slice(0, 20)
          if (val.length < 2) { showToast(uiLang === 'vi' ? 'Nhập tên ít nhất 2 ký tự nhé!' : 'Please enter at least 2 characters!', 2600); return }
          session.nickname = val
          if (typeof saveSession === 'function') saveSession()
          try { updateSpriteText(me.nameTag, session.ticketCode ? `#${session.ticketCode} ${session.nickname}` : session.nickname, 'rgba(255,255,255,0.95)', '#1f1a17') } catch {}
          try {
            await fetch('/api/lobby/heartbeat', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ playerId: session.playerId, role: 'patient', nickname: session.nickname, ticketCode: session.ticketCode || '', color: selectedColor, inRoom: inExamRoom, x: me?.group?.position?.x || 0, z: me?.group?.position?.z || 4.5, level: playerProfile?.level || 1, floor: currentFloor }),
            })
            if (typeof fetchAndRenderLeaderboardV16 === 'function') await fetchAndRenderLeaderboardV16()
            if (typeof updateAccountChipV19 === 'function') updateAccountChipV19()
          } catch {}
          showToast(uiLang === 'vi' ? `✅ Đã đổi tên thành ${val}!` : `✅ Nickname updated to ${val}!`, 2800)
        }
      }
      const nInp = document.getElementById('v261f2-nick-inp')
      const nBtn = document.getElementById('v261f2-nick-save')
      if (nInp) {
        nInp.placeholder = isVi ? 'Đổi tên hiển thị...' : 'Edit display nickname...'
        if (!document.activeElement?.isSameNode?.(nInp)) nInp.value = session.nickname || ''
      }
      if (nBtn) nBtn.textContent = isVi ? '💾 Lưu Tên' : '💾 Save Name'
    }
    if (canteenModalEl && !canteenModalEl.classList.contains('hidden')) forceRenderCanteen3TabV261F2()
  }

  // Wrap applyUiLanguage to persist across ALL keys and run VI cleanups
  const _prevApply1F2 = applyUiLanguage
  applyUiLanguage = function (newLang) {
    if (newLang === 'vi' || newLang === 'en') writeSavedLangV261F2(newLang)
    _prevApply1F2(newLang)
    syncViCleanupsAndTooltipsV261F2()
  }

  // Restore saved language reliably AFTER boot settles (prevents reset to EN on reload!)
  // [V26_1F11_NO_BOOT_LANG_FLIP] Apply saved language ONCE immediately (zero startup language flip!)
  const bootSavedLang = readSavedLangV261F2()
  if (bootSavedLang && uiLang !== bootSavedLang) { try { applyUiLanguage(bootSavedLang) } catch {} }
  else { try { syncViCleanupsAndTooltipsV261F2() } catch {} }

  // -------------------------------------------------------------------------
  // 4) EMERGENCY UI CLEANUP + LATEST-MESSAGE LANGUAGE & TYPE MATCHING
  // -------------------------------------------------------------------------
  function detectClientEmergLang1F2(rawText) {
    const raw = String(rawText || '')
    if (/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(raw)) return 'vi'
    const s = raw.toLowerCase()
    if (/(uong thuoc tay|ngo doc|qua lieu|dau nguc|tuc nguc|kho tho|tu tu|tu hai|muon chet)/i.test(s)) return 'vi'
    if (/(bleach|poison|overdose|chest pain|cant breathe|can't breathe|cannot breathe|shortness of breath|suicide|self.?harm|kill myself|want to die)/i.test(s)) return 'en'
    return uiLang === 'vi' ? 'vi' : 'en'
  }

  function syncEmergencyFocusUi1F2() {
    const panel = document.getElementById('consult-panel')
    if (!panel) return
    const msgs = Array.isArray(ticketData?.messages) ? ticketData.messages : []
    const hasEmergMsg = msgs.some((m) => m.kind === 'emergency_instant')
    const isEmerg = Boolean(ticketData && (ticketData.urgentFlag || ticketData.urgency === 'urgent' || hasEmergMsg))
    panel.classList.toggle('is-emergency', isEmerg)
    document.body.classList.toggle('v261f2-emerg-active', isEmerg)
    if (!isEmerg) return

    // Match 1-line red banner strictly to the LATEST patient emergency message (no stale bleach banner!)
    const strip = document.getElementById('v261e-emerg-strip')
    if (strip) {
      let latestPatTxt = ''
      for (let i = msgs.length - 1; i >= 0; i--) {
        if (msgs[i]?.role === 'patient' && msgs[i]?.text) { latestPatTxt = msgs[i].text; break }
      }
      const lang = detectClientEmergLang1F2(latestPatTxt)
      const isVi = lang === 'vi'
      const norm = latestPatTxt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
      const isPoison = /(uong thuoc tay|thuoc tay|bleach|javel|ngo doc|poison|overdose|qua lieu|hoa chat)/i.test(norm)
      const isSelfHarm = /(tu tu|tu sat|tu hai|muon chet|suicide|self.?harm|kill myself|want to die)/i.test(norm)
      strip.classList.remove('hidden')
      if (isPoison && isSelfHarm) strip.textContent = isVi ? '🚨 KHẨN: Gọi 15 / 112 & 3114 · KHÔNG tự gây nôn · Nhờ người ở cạnh ngay' : '🚨 URGENT: Call 15 / 112 & 3114 · Do NOT induce vomiting · Stay with someone nearby'
      else if (isPoison) strip.textContent = isVi ? '🚨 KHẨN NGỘ ĐỘC: Gọi 15 / 112 · KHÔNG tự gây nôn · Nhờ người ở cạnh ngay' : '🚨 POISON EMERGENCY: Call 15 / 112 · Do NOT induce vomiting · Stay with someone nearby'
      else if (isSelfHarm) strip.textContent = isVi ? '🚨 KHẨN: Gọi 3114 (Pháp) hoặc 15 / 112 · Nhờ người ở cạnh ngay' : '🚨 URGENT: Call 3114 (France) or 15 / 112 · Ask someone nearby to stay'
      else strip.textContent = isVi ? '🚨 KHẨN CẤP Y TẾ: Gọi 15 / 112 ngay · Nhờ người ở cạnh bạn ngay lúc này' : '🚨 MEDICAL EMERGENCY: Call 15 / 112 right now · Ask someone nearby to stay'
    }
  }
  const _prevRenderConsult1F2 = renderConsultHud
  renderConsultHud = function () {
    _prevRenderConsult1F2()
    syncEmergencyFocusUi1F2()
  }

  // -------------------------------------------------------------------------
  // 5) 60FPS GLOBAL SPEECH BUBBLE CAP (STRICTLY <= 3 CONCURRENT) + WALL-OCCLUSION CAMERA GUARD
  // -------------------------------------------------------------------------
  const _camRay1F2 = new THREE.Raycaster()
  const _camHead1F2 = new THREE.Vector3()
  const _camDir1F2 = new THREE.Vector3()
  const _spPos1F2 = new THREE.Vector3()
  const _wallMeshes1F2 = []
  setTimeout(() => {
    try {
      const f1 = world?.floor1Group || scene?.children?.[0]
      f1?.traverse((o) => {
        if (o?.isMesh && !o.userData?.isCharacterRoot && !o.name?.startsWith('walkable-')) {
          const g = o.geometry?.parameters
          if (g && (Number(g.height || 0) >= 2.2)) _wallMeshes1F2.push(o)
        }
      })
    } catch {}
  }, 1500)

  // [V26_1F4_KILL_STUTTER_WALL_TRAVERSE] Replaced 60fps traverse + camera fight with smooth 10Hz guard
  function tick1F2BubbleCapAndWallCam() { return;
    if (scene && camera) {
      // A) Strictly cap ALL visible NPC speech-bubble sprites (both world.js & game.js!) to <= 3 closest
      const activeShouts = []
      const myShoutSp = me?.emoteTag?.sprite || null
      scene.traverse((obj) => {
        if (!obj || !obj.isSprite || !obj.visible || obj === myShoutSp) return
        // Identify avatar emoteTag speech bubbles (sit at local y >= 2.45 inside an avatar group having a lower nameTag sprite)
        if (obj.position.y >= 2.45 && obj.parent?.children?.length >= 2) {
          let hasLowerTag = false
          for (let i = 0; i < obj.parent.children.length; i++) {
            const sib = obj.parent.children[i]
            if (sib && sib !== obj && sib.isSprite && sib.position.y < obj.position.y - 0.15) { hasLowerTag = true; break }
          }
          if (hasLowerTag) {
            let hiddenAnc = false, p = obj.parent
            while (p) { if (p.visible === false) { hiddenAnc = true; break } p = p.parent }
            if (!hiddenAnc) {
              obj.getWorldPosition(_spPos1F2)
              activeShouts.push({ sp: obj, d: camera.position.distanceTo(_spPos1F2) })
            }
          }
        }
      })
      if (activeShouts.length > 3) {
        activeShouts.sort((a, b) => a.d - b.d)
        for (let i = 3; i < activeShouts.length; i++) activeShouts[i].sp.visible = false
      }
      // Hide any ambient bubble beyond 16m so distant tiny text never clutters the lobby
      for (let i = 0; i < Math.min(3, activeShouts.length); i++) {
        if (activeShouts[i].d > 16) activeShouts[i].sp.visible = false
      }

      // B) Wall-occlusion pull-in: prevent camera from sitting behind the TV wall or any partition wall!
      const isPov = Boolean(camCtrl?.state?.povMode)
      const isCity = typeof cityViewActiveV22 !== 'undefined' && Boolean(cityViewActiveV22)
      if (!isPov && !isCity && me?.group && _wallMeshes1F2.length && currentFloor === 1) {
        _camHead1F2.set(me.group.position.x, 1.55, me.group.position.z)
        _camDir1F2.subVectors(camera.position, _camHead1F2)
        const camDist = _camDir1F2.length()
        if (camDist > 2.8 && camDist < 22) {
          _camDir1F2.normalize()
          _camRay1F2.set(_camHead1F2, _camDir1F2)
          _camRay1F2.far = camDist - 0.35
          const hits = _camRay1F2.intersectObjects(_wallMeshes1F2, false)
          if (hits.length > 0 && hits[0].distance > 1.2) {
            const safeDist = Math.max(2.4, hits[0].distance - 0.45)
            camera.position.copy(_camHead1F2).addScaledVector(_camDir1F2, safeDist)
            camera.lookAt(_camHead1F2)
          }
        }
      }
    }
    requestAnimationFrame(tick1F2BubbleCapAndWallCam)
  }
  requestAnimationFrame(tick1F2BubbleCapAndWallCam)
})()

// [V26_1F3_WORLD_AS_UI_CONTROLLER]
;(function initV261F3WorldAsUi() {
  const ctxCardEl = document.getElementById('v261f3-ctx-card'), ctxTitleEl = document.getElementById('v261f3-ctx-title')
  const ctxSubEl = document.getElementById('v261f3-ctx-sub'), ctxBodyEl = document.getElementById('v261f3-ctx-body')
  const ctxCloseBtn = document.getElementById('v261f3-ctx-close'), hintPillEl = document.getElementById('v261f3-hint-pill')
  const hintTextEl = document.getElementById('v261f3-hint-text'), hintCloseBtn = document.getElementById('v261f3-hint-close')

  const HINT_DISMISS_KEY = 'sunnycare_v261f3_hint_dismissed'
  let activeCtxState = null, chefSoupUntilMs = 0, chefSoupLastBubbleKey = '', chefSoupClaimedKey = ''
  const CANTEEN_DISHES_1F3 = [
    { id: 'matcha_boba', icon: '🧋', nameEn: 'Warm Ginger Tea & Cake', nameVi: 'Trà Gừng & Bánh Ngọt', price: 12, xpGain: 8 },
    { id: 'pho_ga', icon: '🍜', nameEn: 'Chicken Pho', nameVi: 'Phở Gà Nóng', price: 15, xpGain: 10 },
    { id: 'salmon_bowl', icon: '🍱', nameEn: 'Salmon Rice Bowl', nameVi: 'Cơm Cá Hồi', price: 25, xpGain: 15 },
    { id: 'steak_plate', icon: '🥩', nameEn: 'Chef Special Platter', nameVi: 'Phần Ăn Đặc Biệt', price: 60, xpGain: 25 },
  ]

  function closeWorldCtxCardV261F3() {
    if (activeCtxState?.timer) clearInterval(activeCtxState.timer)
    activeCtxState = null; ctxCardEl?.classList.add('hidden')
  }
  window.closeWorldCtxCardV261F3 = closeWorldCtxCardV261F3
  if (ctxCloseBtn) ctxCloseBtn.onclick = closeWorldCtxCardV261F3
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && activeCtxState) closeWorldCtxCardV261F3() })

  // [V26_1F4_REAL_CLOCK_SOUP] Synchronized real 45s Golden Soup window every 2 minutes (always matches real clock!)
  function getSoupSecondsLeftV261F3() {
    const nowSec = Math.floor(Date.now() / 1000)
    const cycId = 'cyc-' + Math.floor(nowSec / 120)
    const inCyc = nowSec % 120
    // [V26_1F8_SOUP_75S_WINDOW] Generous 75s claim window every 2 minutes (only 45s wait between batches!)
    if (inCyc < 75) {
      chefSoupLastBubbleKey = cycId
      if (chefSoupClaimedKey === cycId) return 0
      return 75 - inCyc
    }
    return 0
  }

  function getNearbyRealPlayersV261F3(maxDist = 16) {
    const out = []
    try {
      const mx = Number(me?.group?.position?.x ?? 0), mz = Number(me?.group?.position?.z ?? 0)
      remotePlayers?.forEach((av, pid) => {
        if (!pid || pid === session.playerId || pid.startsWith('npc-') || av.isDirector || Number(av.floor || 1) !== Number(currentFloor || 1)) return
        const d = Math.hypot((av.group?.position?.x ?? 0) - mx, (av.group?.position?.z ?? 0) - mz)
        if (d <= maxDist) out.push({ id: pid, nick: av.playerNick || 'Visitor', dist: d })
      })
    } catch {}
    return out.sort((a, b) => a.dist - b.dist)
  }

  function playActionCompleteV261F3(shoutText, toastText) {
    closeWorldCtxCardV261F3()
    try { playDingDong([587, 784, 987]) } catch {}
    if (me?.rig?.armR) { me.rig.armR.rotation.x = -1.1; setTimeout(() => { if (me?.rig?.armR) me.rig.armR.rotation.x = 0 }, 900) }
    if (shoutText && typeof showAvatarShout === 'function' && me) showAvatarShout(me, shoutText, '', 3500)
    if (toastText) showToast(toastText, 3400)
  }

  let pendingCtxWalk = null
  function approachAndOpenCtxV261F3(kind, targetPos, extra = {}) {
    closeWorldCtxCardV261F3()
    const mx = Number(me?.group?.position?.x ?? 0), mz = Number(me?.group?.position?.z ?? 0)
    const dist = targetPos ? Math.hypot(targetPos.x - mx, targetPos.z - mz) : 0
    if (!targetPos || dist <= 4.6) {
      if (targetPos && me?.group) me.group.rotation.y = Math.atan2(targetPos.x - mx, targetPos.z - mz)
      if (typeof window.resetCameraStandardV261E === 'function' && dist > 2.2) window.resetCameraStandardV261E()
      openWorldCtxCardV261F3(kind, 'layer1', extra); return
    }
    pendingCtxWalk = { kind, extra, tx: targetPos.x, tz: targetPos.z, startedAt: Date.now() }
    try { clickTarget = new THREE.Vector3(targetPos.x, 0, targetPos.z) } catch {}
    setTimeout(() => {
      if (pendingCtxWalk && pendingCtxWalk.kind === kind && Date.now() - pendingCtxWalk.startedAt >= 4300) {
        const pw = pendingCtxWalk; pendingCtxWalk = null; try { clickTarget = null } catch {}
        openWorldCtxCardV261F3(pw.kind, 'layer1', pw.extra)
      }
    }, 4500)
  }
  window.approachAndOpenCtxV261F3 = approachAndOpenCtxV261F3

  function renderActionButtonsV261F3(buttons) {
    ctxBodyEl.innerHTML = ''
    const wrap = document.createElement('div'); wrap.className = 'v261f3-ctx-actions'
    buttons.slice(0, 3).forEach((b) => {
      const btn = document.createElement('button'); btn.type = 'button'
      btn.className = 'v261f3-ctx-btn' + (b.cls ? ' ' + b.cls : '')
      if (b.disabled) btn.disabled = true
      btn.innerHTML = `<span>${b.label}</span>${b.badge ? `<span class="v261f3-ctx-badge">${escapeHtml(b.badge)}</span>` : ''}`
      btn.onclick = () => b.run && b.run(btn)
      wrap.appendChild(btn)
    })
    ctxBodyEl.appendChild(wrap)
  }

  function addBackButtonV261F3(kind, extra) {
    const back = document.createElement('button'); back.type = 'button'; back.className = 'v261f3-ctx-back'
    back.textContent = uiLang === 'vi' ? '← Quay lại' : '← Back'
    back.onclick = () => openWorldCtxCardV261F3(kind, 'layer1', extra)
    ctxBodyEl.appendChild(back)
  }

  function openWorldCtxCardV261F3(kind, layer = 'layer1', extra = {}) {
    if (!ctxCardEl || !ctxTitleEl || !ctxSubEl || !ctxBodyEl) return
    if (activeCtxState?.timer) clearInterval(activeCtxState.timer)
    activeCtxState = { kind, layer, extra, timer: null }
    const isVi = uiLang === 'vi', myCoins = Number(playerProfile?.coins || 0)
    ;['modal-canteen', 'modal-elevator', 'nurse-guide-card', 'player-pop-card', 'modal-player-auth'].forEach((id) => document.getElementById(id)?.classList.add('hidden'))

    if (kind === 'chef_sunny' || kind === 'canteen') {
      const soupSec = getSoupSecondsLeftV261F3(), nearPeers = getNearbyRealPlayersV261F3(16)
      ctxTitleEl.textContent = isVi ? '👨‍🍳 Đầu Bếp Sunny' : '👨‍🍳 Chef Sunny'
      if (layer === 'layer1') {
        ctxSubEl.textContent = soupSec > 0
          ? (isVi ? `Mẻ Súp Vàng nóng hổi đang miễn phí! (🪙 ${myCoins})` : `Fresh Golden Soup is free right now! (🪙 ${myCoins})`)
          // [V26_1F7_NEXT_SOUP_SUBTITLE] Show next Golden Soup batch countdown when inactive
          : (() => { const nw = typeof window.getNextSoupWaitText1F7 === 'function' ? window.getNextSoupWaitText1F7(isVi) : ''; return isVi ? `Căn Tin · Chỉ dùng Xu (🪙 ${myCoins})${nw ? ' · Súp Vàng sau ' + nw : ''}` : `Canteen · Coins only (🪙 ${myCoins})${nw ? ' · Next soup in ' + nw : ''}` })()
        const btns = []
        // [V26_1F6_GOLDEN_SOUP_LIFECYCLE_BTN] Clearly explain Golden Soup reward before clicking & launch visible 5-stage bowl lifecycle!
        if (soupSec > 0) {
          ctxSubEl.textContent = isVi ? '🍲 Quà Súp Vàng định kỳ (+15 XP & +15 🪙 khi ăn tại bàn · không hiệu ứng phụ)' : '🍲 Recurring Golden Soup gift (+15 XP & +15 🪙 when eaten at table · no buff)'
          btns.push({
            cls: 'is-gift', label: isVi ? '🍲 Nhận súp miễn phí (+15 XP · +15 🪙)' : '🍲 Get free soup (+15 XP · +15 🪙)', badge: isVi ? `còn ${soupSec}s` : `${soupSec}s left`,
            run: () => {
              chefSoupClaimedKey = chefSoupLastBubbleKey || 'banner'; chefSoupUntilMs = 0
              if (typeof window.startGoldenSoupLifecycle1F6 === 'function') window.startGoldenSoupLifecycle1F6()
            },
          })
        }
        btns.push({ cls: soupSec > 0 ? '' : 'is-primary', label: isVi ? '🍽️ Ăn tại đây' : '🍽️ Dine here', badge: `🪙 ${myCoins}`, run: () => openWorldCtxCardV261F3('chef_sunny', 'dine', extra) })
        if (soupSec <= 0 && nearPeers.length > 0) btns.push({ label: isVi ? `🎁 Đãi ${nearPeers[0].nick}` : `🎁 Treat ${nearPeers[0].nick}`, run: () => openWorldCtxCardV261F3('chef_sunny', 'treat', { peer: nearPeers[0] }) })
        btns.push({ label: isVi ? '🛏️ Giao suất ER' : '🛏️ ER meals', badge: '+35 XP', run: () => openWorldCtxCardV261F3('chef_sunny', 'er', extra) })
        renderActionButtonsV261F3(btns)
        // [V26_1F8_LIVE_CARD_TIMER_ALWAYS] Tick live every 1s in BOTH active AND waiting states while Chef card is open!
        activeCtxState.timer = setInterval(() => {
          if (!activeCtxState || activeCtxState.layer !== 'layer1') return
          const left = getSoupSecondsLeftV261F3()
          const bdg = ctxBodyEl.querySelector('.is-gift .v261f3-ctx-badge')
          if (soupSec > 0) {
            if (left <= 0) {
              const nxtWait = typeof window.getNextSoupWaitText1F7 === 'function' ? window.getNextSoupWaitText1F7(isVi) : (isVi ? '45s' : '45s')
              showToast(isVi ? `⏳ Mẻ Súp Vàng miễn phí vừa hết — mẻ mới ra lò sau ${nxtWait}!` : `⏳ Free Golden Soup batch just ended — next batch ready in ${nxtWait}!`, 3800)
              openWorldCtxCardV261F3('chef_sunny', 'layer1', extra)
            } else if (bdg) bdg.textContent = isVi ? `còn ${left}s` : `${left}s left`
          } else {
            if (left > 0) {
              openWorldCtxCardV261F3('chef_sunny', 'layer1', extra)
            } else {
              const nw = typeof window.getNextSoupWaitText1F7 === 'function' ? window.getNextSoupWaitText1F7(isVi) : ''
              if (ctxSubEl) ctxSubEl.textContent = isVi ? `Căn Tin · Chỉ dùng Xu (🪙 ${Number(playerProfile?.coins || 0)})${nw ? ' · Súp Vàng sau ' + nw : ''}` : `Canteen · Coins only (🪙 ${Number(playerProfile?.coins || 0)})${nw ? ' · Next soup in ' + nw : ''}`
            }
          }
        }, 1000)
      } else if (layer === 'dine' || layer === 'treat') {
        const peer = extra?.peer || null
        // [V26_1F7_PAID_DISH_REWARD_CLARITY] Explain paid dish reward upfront before clicking
        ctxSubEl.textContent = layer === 'treat' && peer ? (isVi ? `Chọn món đãi ${peer.nick} · Dùng Xu, cộng thêm XP (🪙 ${myCoins})` : `Treat ${peer.nick} · Costs Coins, grants XP (🪙 ${myCoins})`) : (isVi ? `Chọn món ăn tại bàn · Trả Xu, nhận thêm XP · Không tiêu XP (🪙 ${myCoins})` : `Order to eat at table · Costs Coins, grants XP · Zero XP spent (🪙 ${myCoins})`)
        ctxBodyEl.innerHTML = ''; addBackButtonV261F3('chef_sunny', extra)
        const list = document.createElement('div'); list.className = 'v261f3-ctx-detail'
        const affordable = CANTEEN_DISHES_1F3.filter((d) => myCoins >= d.price).slice(0, 3), locked = CANTEEN_DISHES_1F3.filter((d) => myCoins < d.price)
        if (!affordable.length) {
          const note = document.createElement('div'); note.style.cssText = 'font-size:12.5px;color:#64748b;padding:8px 0;'
          note.textContent = isVi ? `Bạn có ${myCoins} 🪙 (món rẻ nhất 12 🪙) — tập Gym hoặc giao nước Free để kiếm Xu nhé!` : `You have ${myCoins} 🪙 (starts at 12 🪙) — try Gym or Free Drinks to earn Coins!`
          list.appendChild(note)
        } else {
          affordable.forEach((d, idx) => {
            const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'v261f3-ctx-btn' + (idx === 0 ? ' is-primary' : '')
            // [V26_1F7_DISH_BUTTON_XP_BADGE] Show exact +XP reward right on every paid dish button
            btn.innerHTML = `<span>${d.icon} ${escapeHtml(isVi ? d.nameVi : d.nameEn)} <small style="opacity:0.82;font-weight:700;">(+${d.xpGain} XP)</small></span><span class="v261f3-ctx-badge">🪙 ${d.price}</span>`
            // [V26_1F4_WIRE_REAL_DISH_ORDER] Real Coin deduction -> 3s Chef prep -> 3D served dish -> tap to eat
            btn.onclick = async () => {
              btn.disabled = true
              try { if (typeof window.startRealCanteenOrder1F4 === 'function') await window.startRealCanteenOrder1F4(d, peer) }
              finally { btn.disabled = false }
            }
            list.appendChild(btn)
          })
        }
        if (locked.length) {
          const det = document.createElement('details'); det.className = 'v261f-locked-fold'
          det.innerHTML = `<summary>${isVi ? `Xem thêm ${locked.length} món cần thêm Xu` : `Show ${locked.length} more needing Coins`}</summary><div style="margin-top:5px;display:flex;flex-direction:column;gap:4px;">${locked.map((d) => `<div style="display:flex;justify-content:space-between;"><span>${d.icon} ${escapeHtml(isVi ? d.nameVi : d.nameEn)}</span><strong>${d.price} 🪙</strong></div>`).join('')}</div>`
          list.appendChild(det)
        }
        ctxBodyEl.appendChild(list)
      } else if (layer === 'er') {
        ctxSubEl.textContent = isVi ? 'Chọn 1 khay mang tới Phòng Cấp Cứu' : 'Pick 1 meal tray for ER Ward'
        ctxBodyEl.innerHTML = ''; addBackButtonV261F3('chef_sunny', extra)
        const list = document.createElement('div'); list.className = 'v261f3-ctx-detail'
        const orders = (wardBeds || []).filter((b) => b && b.foodOrder).slice(0, 3)
        if (!orders.length) list.innerHTML = `<div style="font-size:12.5px;color:#64748b;padding:6px 0;">${isVi ? 'Hiện chưa có đơn đặt từ Phòng Cấp Cứu.' : 'No ER meal orders waiting right now.'}</div>`
        else orders.forEach((b, idx) => {
          const fo = b.foodOrder, xpR = Number(fo.xpReward || 35), dishes = (fo.items || []).map((i) => `${i.icon} ${isVi ? i.nameVi : i.nameEn}`).join(' + ')
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'v261f3-ctx-btn' + (idx === 0 ? ' is-primary' : '')
          btn.innerHTML = `<span>🛏️ ${isVi ? 'Giường' : 'Bed'} #${b.bed} · ${escapeHtml(b.nickname)}</span><span class="v261f3-ctx-badge">+${xpR} XP</span>`
          btn.onclick = () => {
            setCarryingTask({ type: 'food', bed: b.bed, xpReward: xpR, label: isVi ? `🍽️ Giao → Giường #${b.bed}` : `🍽️ Deliver → Bed #${b.bed}` })
            playActionCompleteV261F3(isVi ? `🍽️ Giao Giường #${b.bed}!` : `🍽️ To Bed #${b.bed}!`, isVi ? `🍽️ Đã nhận khay (${dishes}) — đi theo chấm vàng tới Giường #${b.bed}!` : `🍽️ Tray ready (${dishes}) — follow the glowing dots to Bed #${b.bed}!`)
          }
          list.appendChild(btn)
        })
        ctxBodyEl.appendChild(list)
      }
    } else if (kind === 'checkin') {
      const hasTkt = Boolean(session.ticketId && ticketData && ticketData.status !== 'completed')
      ctxTitleEl.textContent = isVi ? '💁‍♀️ Quầy Lễ Tân' : '💁‍♀️ Reception Desk'
      if (layer === 'layer1') {
        ctxSubEl.textContent = hasTkt ? (isVi ? `Lượt khám #${session.ticketCode || ''} đang mở` : `Active visit #${session.ticketCode || ''}`) : (isVi ? 'Chào mừng đến Bệnh viện SunnyCare!' : 'Welcome to SunnyCare Hospital!')
        renderActionButtonsV261F3([
          { cls: 'is-primary', label: hasTkt ? (isVi ? '💬 Mở Khung Chat Khám' : '💬 Open My Clinic Chat') : (isVi ? '🩺 Đăng Ký Khám (+30 XP)' : '🩺 Check In (+30 XP)'), run: () => { closeWorldCtxCardV261F3(); if (hasTkt && typeof isReturningPatient === 'function' && isReturningPatient()) openReceptionistModal(); else if (hasTkt && typeof window.openConsultChatAnywhereV261A === 'function') window.openConsultChatAnywhereV261A(); else if (typeof openCheckinModal === 'function') openCheckinModal() } },
          { label: isVi ? '🗺️ Hỏi Đường' : '🗺️ Ask Directions', run: () => openWorldCtxCardV261F3('checkin', 'directions', extra) },
          { label: isVi ? '📋 Xem Hàng Chờ Của Tôi' : '📋 My Queue Status', run: () => openWorldCtxCardV261F3('checkin', 'queue', extra) },
        ])
      } else if (layer === 'directions') {
        ctxSubEl.textContent = isVi ? 'Chọn nơi bạn muốn đi tới ngay' : 'Pick where you want to go'
        ctxBodyEl.innerHTML = ''; addBackButtonV261F3('checkin', extra)
        const list = document.createElement('div'); list.className = 'v261f3-ctx-detail'
        // [V26_1F10_EXACT_CLINIC_SURGERY_TELEPORT] Teleport cleanly INSIDE Surgery Center & 1F Clinic Wing right beside real doctors (NEVER on grass!)
        ;[{ icon: '🔪', vi: 'Phòng Phẫu Thuật (10 BS)', en: 'Surgery Center (10 Surgeons)', wing: 'surgery' }, { icon: '🏥', vi: 'Khu Phòng Khám (1F)', en: 'Clinic Wing (1F)', wing: 'clinic' }, { icon: '🍽️', vi: 'Căn Tin (Đầu bếp Sunny)', en: 'Canteen (Chef Sunny)', x: 0, z: 36.5 }].forEach((s, i) => {
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'v261f3-ctx-btn' + (i === 0 ? ' is-primary' : '')
          btn.innerHTML = `<span>${s.icon} ${isVi ? s.vi : s.en}</span><span class="v261f3-ctx-badge">→</span>`
          btn.onclick = () => {
            if (s.wing && typeof window.teleportToDoctorWing1F10 === 'function') window.teleportToDoctorWing1F10(s.wing)
            else { if (currentFloor !== 1) switchHospitalFloor(1); warpPlayerTo(s.x, s.z, 0) }
            playActionCompleteV261F3('', isVi ? `🚶 Đã tới ${s.vi}!` : `🚶 Arrived at ${s.en}!`)
          }
          list.appendChild(btn)
        })
        ctxBodyEl.appendChild(list)
      } else if (layer === 'queue') {
        ctxSubEl.textContent = isVi ? 'Tình trạng lượt khám hiện tại' : 'Current visit & queue status'
        ctxBodyEl.innerHTML = ''; addBackButtonV261F3('checkin', extra)
        const qs = window.__lastQueueStatusV261A, info = document.createElement('div')
        info.style.cssText = 'font-size:13px;line-height:1.5;padding:10px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;'
        info.textContent = hasTkt ? (isVi ? `🎫 Số vé: #${session.ticketCode} · Vị trí: #${qs?.position || 1}/${qs?.total || 1} (${qs?.rangeVi || 'Đang trong hàng chờ'})` : `🎫 Ticket: #${session.ticketCode} · Queue: #${qs?.position || 1}/${qs?.total || 1} (${qs?.rangeEn || 'In queue'})`) : (isVi ? 'Bạn chưa lấy số khám. Bấm Đăng Ký Khám để bắt đầu (+30 XP · +25 🪙).' : 'No active ticket yet. Tap Check In to start (+30 XP · +25 🪙).')
        ctxBodyEl.appendChild(info)
      }
    } else if (kind === 'nurse_help') {
      const hasTkt = Boolean(session.ticketId && ticketData && ['waiting', 'called', 'in_consult'].includes(ticketData.status))
      ctxTitleEl.textContent = isVi ? '👩‍⚕️ Y Tá Mei' : '👩‍⚕️ Nurse Mei'
      if (layer === 'layer1') {
        ctxSubEl.textContent = isVi ? 'Mình luôn ở đây hỗ trợ bạn!' : 'Always here to help!'
        renderActionButtonsV261F3([
          { cls: 'is-primary', label: isVi ? '📋 Tình trạng lượt khám' : '📋 Visit status', run: () => openWorldCtxCardV261F3('nurse_help', 'status', extra) },
          // [V26_1F4_MEI_ALWAYS_URGENT] Always show Getting worse on Nurse Mei card (even before check-in)
          { cls: 'is-danger', label: isVi ? '🚨 Tôi thấy nặng hơn' : '🚨 Getting worse', run: () => {
            closeWorldCtxCardV261F3()
            if (hasTkt) { if (typeof window.openConsultChatAnywhereV261A === 'function') window.openConsultChatAnywhereV261A(); setTimeout(() => document.getElementById('btn-consult-urgent-v261a')?.click(), 180) }
            else { if (typeof openCheckinModal === 'function') openCheckinModal(); showToast(isVi ? '🚨 Nếu nguy hiểm tính mạng, gọi ngay 15 hoặc 112!' : '🚨 If in immediate danger, call 15 or 112 right now!', 4200) }
          } },
          { label: isVi ? '💬 Hỏi một câu' : '💬 Ask a question', run: () => openWorldCtxCardV261F3('nurse_help', 'ask', extra) },
        ])
      } else if (layer === 'status') {
        ctxSubEl.textContent = isVi ? 'Lượt khám của bạn' : 'Your visit status'
        ctxBodyEl.innerHTML = ''; addBackButtonV261F3('nurse_help', extra)
        const qs = window.__lastQueueStatusV261A, box = document.createElement('div')
        box.style.cssText = 'font-size:13px;line-height:1.5;padding:10px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:8px;'
        box.textContent = hasTkt ? (isVi ? `Vé #${session.ticketCode} đang chờ bác sĩ (${qs?.rangeVi || 'sớm phản hồi'}). Bạn cứ đi dạo, có tin nhắn Pager sẽ rung ngay!` : `Ticket #${session.ticketCode} is active (${qs?.rangeEn || 'in queue'}). Explore freely — your Pager rings on reply!`) : (isVi ? 'Bạn chưa đăng ký khám. Ghé Quầy Lễ Tân ở sảnh 1F để lấy số nhé!' : 'No active visit yet. Tap Reception in the 1F Lobby to check in!')
        ctxBodyEl.appendChild(box)
        if (hasTkt) {
          const ob = document.createElement('button'); ob.type = 'button'; ob.className = 'v261f3-ctx-btn is-primary'; ob.textContent = isVi ? '💬 Mở Khung Chat Ngay' : '💬 Open Chat Now'
          ob.onclick = () => { closeWorldCtxCardV261F3(); if (typeof window.openConsultChatAnywhereV261A === 'function') window.openConsultChatAnywhereV261A() }
          ctxBodyEl.appendChild(ob)
        }
      } else if (layer === 'ask') {
        ctxSubEl.textContent = isVi ? 'Chọn 1 câu hỏi nhanh' : 'Pick 1 quick question'
        ctxBodyEl.innerHTML = ''; addBackButtonV261F3('nurse_help', extra)
        const list = document.createElement('div'); list.className = 'v261f3-ctx-detail'
        ;[
          { qVi: '🩺 Khám bác sĩ như thế nào?', qEn: '🩺 How does a clinic visit work?', aVi: 'Đăng ký ở Lễ Tân → trả lời 3 câu nhanh → đi dạo tự do, bác sĩ nhắn Pager sẽ rung!', aEn: 'Check in at Reception → answer 3 quick questions → explore freely, your Pager alerts you!' },
          { qVi: '🪙 Kiếm Xu ở đâu nhanh?', qEn: '🪙 How do I earn Coins?', aVi: 'Đăng ký khám (+25 🪙), tập Gym (+8 🪙/máy), hoặc nhận Súp Vàng miễn phí tại Căn Tin!', aEn: 'Check in (+25 🪙), train in the Gym (+8 🪙/machine), or grab Free Golden Soup at the Canteen!' },
          { qVi: '🛗 Các tầng có gì vui?', qEn: '🛗 What is on each floor?', aVi: '1F: Sảnh, Khám, ER, Căn Tin, Gym · 2F: Xét Nghiệm · 3F: Nhà Nguyện · 4F: Thú Cưng!', aEn: '1F: Lobby, Clinics, ER, Canteen, Gym · 2F: Labs · 3F: Chapel · 4F: Rescue Pets!' },
        ].forEach((item) => {
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'v261f3-ctx-btn'; btn.textContent = isVi ? item.qVi : item.qEn
          btn.onclick = () => playActionCompleteV261F3('', isVi ? item.aVi : item.aEn)
          list.appendChild(btn)
        })
        ctxBodyEl.appendChild(list)
      }
    } else if (kind === 'elevator') {
      ctxTitleEl.textContent = isVi ? '🛗 Thang Máy SunnyCare' : '🛗 SunnyCare Elevator'
      ctxSubEl.textContent = isVi ? 'Chọn tầng muốn đến' : 'Choose your floor'
      ctxBodyEl.innerHTML = ''
      const grid = document.createElement('div'); grid.className = 'v261f3-floor-grid'
      ;[{ f: 1, vi: '1F · Sảnh & Căn Tin', en: '1F · Lobby & Canteen' }, { f: 2, vi: '2F · Xét Nghiệm', en: '2F · Diagnostics' }, { f: 3, vi: '3F · Nhà Nguyện', en: '3F · Prayer Chapel' }, { f: 4, vi: '4F · Thú Cưng', en: '4F · Rescue Pets' }].forEach((fl) => {
        const isHere = Number(currentFloor) === fl.f
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'v261f3-floor-btn' + (isHere ? ' is-here' : ''); btn.disabled = isHere
        btn.innerHTML = `<div>${isVi ? fl.vi : fl.en}</div>${isHere ? `<div style="font-size:10.5px;color:#0f766e;margin-top:2px;">${isVi ? 'Đang ở đây' : 'You are here'}</div>` : ''}`
        btn.onclick = () => { closeWorldCtxCardV261F3(); switchHospitalFloor(fl.f) }
        grid.appendChild(btn)
      })
      ctxBodyEl.appendChild(grid)
    } else if (kind === 'self_avatar') {
      const lvl = Number(playerProfile?.level || 1), xp = Number(playerProfile?.xp || 0)
      ctxTitleEl.textContent = `👤 ${session.nickname || (isVi ? 'Nhân vật của bạn' : 'Your Avatar')}`
      if (layer === 'layer1') {
        ctxSubEl.textContent = `⭐ Lv.${lvl} · ${xp} XP · 🪙 ${myCoins}`
        renderActionButtonsV261F3([
          { cls: 'is-primary', label: isVi ? '👤 Hồ sơ của tôi' : '👤 My Profile', run: () => openWorldCtxCardV261F3('self_avatar', 'profile', extra) },
          { label: isVi ? '🎒 Túi đồ' : '🎒 Inventory', run: () => openWorldCtxCardV261F3('self_avatar', 'inventory', extra) },
          { label: isVi ? '🏆 Thành tích' : '🏆 Achievements', run: () => openWorldCtxCardV261F3('self_avatar', 'progress', extra) },
        ])
      } else if (layer === 'profile') {
        ctxSubEl.textContent = isVi ? 'Đổi tên hiển thị & thông tin cá nhân' : 'Edit display name & profile'
        ctxBodyEl.innerHTML = ''; addBackButtonV261F3('self_avatar', extra)
        const box = document.createElement('div'); box.className = 'v261f3-ctx-detail'
        box.innerHTML = `<div style="display:flex;gap:6px;"><input id="v261f3-self-nick" type="text" maxlength="20" value="${escapeHtml(session.nickname || '')}" placeholder="${isVi ? 'Tên mới...' : 'New nickname...'}" style="flex:1;padding:8px 10px;border-radius:10px;border:1.5px solid #cbd5e1;font:inherit;font-size:13px;" /><button id="v261f3-self-save" type="button" class="btn btn-teal" style="padding:8px 12px;font-size:12.5px;white-space:nowrap;">${isVi ? '💾 Lưu' : '💾 Save'}</button></div><div style="font-size:12px;color:#64748b;">${isVi ? `Cấp độ: Lv.${lvl} (${xp} XP) · Xu: ${myCoins} 🪙` : `Level: Lv.${lvl} (${xp} XP) · Coins: ${myCoins} 🪙`}</div>`
        ctxBodyEl.appendChild(box)
        box.querySelector('#v261f3-self-save').onclick = async () => {
          const val = (box.querySelector('#v261f3-self-nick')?.value || '').trim().slice(0, 20)
          if (val.length < 2) { showToast(isVi ? 'Nhập tên ít nhất 2 ký tự nhé!' : 'Enter at least 2 characters!', 2400); return }
          session.nickname = val; if (typeof saveSession === 'function') saveSession()
          try { updateSpriteText(me.nameTag, session.ticketCode ? `#${session.ticketCode} ${val}` : val, 'rgba(255,255,255,0.95)', '#1f1a17') } catch {}
          try {
            await fetch('/api/lobby/heartbeat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: session.playerId, role: 'patient', nickname: val, ticketCode: session.ticketCode || '', color: selectedColor, inRoom: inExamRoom, x: me?.group?.position?.x || 0, z: me?.group?.position?.z || 4.5, level: lvl, floor: currentFloor }) })
            if (typeof fetchAndRenderLeaderboardV16 === 'function') await fetchAndRenderLeaderboardV16()
          } catch {}
          playActionCompleteV261F3('', isVi ? `✅ Đã đổi tên thành ${val}!` : `✅ Renamed to ${val}!`)
        }
      } else if (layer === 'inventory') {
        ctxSubEl.textContent = isVi ? 'Đồ đang có & đồng phục miễn phí' : 'Your items & free uniform'
        ctxBodyEl.innerHTML = ''; addBackButtonV261F3('self_avatar', extra)
        const inv = playerProfile?.inventory || {}, info = document.createElement('div')
        info.style.cssText = 'font-size:13px;line-height:1.6;padding:9px 10px;border-radius:11px;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:8px;'
        info.innerHTML = `🍬 ${isVi ? 'Kẹo Trái Cây' : 'Fruit Candy'}: ${Number(inv.candy_pack || 0)}<br/>🪙 ${isVi ? 'Xu SunnyCare' : 'SunnyCare Coins'}: ${myCoins}`
        ctxBodyEl.appendChild(info)
        const uBtn = document.createElement('button'); uBtn.type = 'button'; uBtn.className = 'v261f3-ctx-btn is-primary'
        uBtn.textContent = isVi ? '👕 Đổi Đồng Phục Bệnh Nhân / Đồ Gốc' : '👕 Switch Patient Uniform / Outfit'
        uBtn.onclick = () => { closeWorldCtxCardV261F3(); document.getElementById('btn-hud-uniform-quick')?.click() }
        ctxBodyEl.appendChild(uBtn)
      } else if (layer === 'progress') {
        ctxSubEl.textContent = isVi ? 'Mốc thăng cấp SunnyCare' : 'SunnyCare XP Milestones'
        ctxBodyEl.innerHTML = ''; addBackButtonV261F3('self_avatar', extra)
        const row = document.createElement('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;padding:6px 0;'
        row.innerHTML = [{ l: 1, txt: 'Lv.1 · 0 XP' }, { l: 2, txt: 'Lv.2 · 120 XP' }, { l: 3, txt: 'Lv.3 · 350 XP' }, { l: 4, txt: 'Lv.4 · 1200 XP' }].map((s) => `<span style="padding:4px 9px;border-radius:999px;font-size:12px;font-weight:800;${lvl >= s.l ? 'background:#0d9488;color:#fff;' : 'background:#f1f5f9;color:#475569;'}">${s.txt}</span>`).join('')
        ctxBodyEl.appendChild(row)
      }
    } else if (kind === 'locked_door') {
      ctxTitleEl.textContent = isVi ? '🚪 Cửa Phòng Khám' : '🚪 Clinic Room Door'
      ctxSubEl.textContent = isVi ? 'Phòng khám này chưa tới lượt của bạn — hãy đăng ký hoặc chờ số tại Sảnh Chính nhé.' : 'This clinic room is not ready for your turn yet — please wait in the Main Lobby.'
      const btns = [{ cls: 'is-primary', label: isVi ? '🚶 Quay lại Sảnh Chính' : '🚶 Return to Lobby', run: () => { closeWorldCtxCardV261F3(); warpPlayerTo(0.4, 5.5, Math.PI) } }]
      if (!session.ticketId) btns.push({ label: isVi ? '🩺 Tới Quầy Lễ Tân' : '🩺 Go to Reception', run: () => approachAndOpenCtxV261F3('checkin', { x: -7.5, z: -2.0 }) })
      renderActionButtonsV261F3(btns)
    }
    ctxCardEl.classList.remove('hidden')
  }
  window.openWorldCtxCardV261F3 = openWorldCtxCardV261F3

  if (typeof handleInteract === 'function') {
    const _prevHI1F3 = handleInteract
    handleInteract = function (kind, deptId, extra) {
      // [V26_1F4_CHEF_OPEN_FROM_TABLES] Open Chef Sunny card immediately if player is anywhere in Canteen (<=11m)
      if (kind === 'chef_sunny' || kind === 'canteen') {
        const dChef = me?.group ? Math.hypot(me.group.position.x, me.group.position.z - 40.0) : 0
        if (dChef <= 11.5) openWorldCtxCardV261F3('chef_sunny', 'layer1', extra || {})
        else approachAndOpenCtxV261F3('chef_sunny', { x: 0.0, z: 39.0 }, extra || {})
        return
      }
      if (kind === 'checkin') { approachAndOpenCtxV261F3('checkin', { x: -7.5, z: -2.0 }, extra || {}); return }
      if (kind === 'nurse_help') { const np = companionNurse?.group?.position; approachAndOpenCtxV261F3('nurse_help', np ? { x: np.x, z: np.z } : null, extra || {}); return }
      if (kind === 'elevator') { openWorldCtxCardV261F3('elevator', 'layer1', extra || {}); return }
      if (kind === 'self_avatar') { openWorldCtxCardV261F3('self_avatar', 'layer1', extra || {}); return }
      if (kind === 'door') {
        const canEnter = Boolean(ticketData && ['called', 'in_consult'].includes(ticketData.status) && (!deptId || deptId === ticketData.department))
        if (!canEnter) { openWorldCtxCardV261F3('locked_door', 'layer1', { deptId }); return }
      }
      return _prevHI1F3.apply(this, arguments)
    }
  }
  const fChipBtn = document.getElementById('btn-floor-chip')
  if (fChipBtn) fChipBtn.onclick = () => openWorldCtxCardV261F3('elevator', 'layer1', {})

  // Subtle hover glow + direct click on Chef Sunny, Reception, Nurse Mei & Player's Own Avatar (NEVER unconsented real doctors!)
  const _ray1F3 = new THREE.Raycaster(), _ptr1F3 = new THREE.Vector2(), _wrap1F3 = document.getElementById('canvas-wrap')
  let _downX1F3 = 0, _downY1F3 = 0, _hoveredMesh1F3 = null, _hoveredPrevEmissive = null
  function getInteractiveMeshes1F3() {
    const out = []
    if (me?.body) out.push(me.body); if (me?.head) out.push(me.head); if (me?.hitBox) out.push(me.hitBox)
    if (currentFloor === 1) {
      if (world?.chefNpc) [world.chefNpc.hitBox, world.chefNpc.body, world.chefNpc.head].forEach((m) => { if (m) out.push(m) })
      if (world?.recepNpc) [world.recepNpc.hitBox, world.recepNpc.body, world.recepNpc.head].forEach((m) => { if (m) out.push(m) })
    }
    if (companionNurse) [companionNurse.hitBox, companionNurse.body, companionNurse.head].forEach((m) => { if (m) out.push(m) })
    return out
  }
  function clearHoverGlow1F3() {
    if (_hoveredMesh1F3?.material?.emissive && _hoveredPrevEmissive !== null) { try { _hoveredMesh1F3.material.emissive.setHex(_hoveredPrevEmissive) } catch {} }
    _hoveredMesh1F3 = null; _hoveredPrevEmissive = null; if (_wrap1F3) _wrap1F3.style.cursor = ''
  }
  if (_wrap1F3) {
    _wrap1F3.addEventListener('pointerdown', (e) => { _downX1F3 = e.clientX; _downY1F3 = e.clientY }, true)
    // [V26_1F4_THROTTLE_HOVER_RAYCAST] Max 8Hz hover raycast to eliminate mouse-move stutter
    let _lastHoverMs1F4 = 0
    _wrap1F3.addEventListener('pointermove', (e) => {
      if (!camera) return
      const _hm = performance.now(); if (_hm - _lastHoverMs1F4 < 120) return; _lastHoverMs1F4 = _hm
      const rect = _wrap1F3.getBoundingClientRect()
      _ptr1F3.x = ((e.clientX - rect.left) / rect.width) * 2 - 1; _ptr1F3.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      _ray1F3.setFromCamera(_ptr1F3, camera)
      const list = [...getInteractiveMeshes1F3(), ...((world?.clickablesByFloor?.[currentFloor] || []).filter((m) => m && m.userData?.interact && m.userData.interact !== 'real_doctor_npc'))]
      const hits = _ray1F3.intersectObjects(list, false)
      if (!hits.length) { clearHoverGlow1F3(); return }
      const obj = hits[0].object
      if (obj === _hoveredMesh1F3) return
      clearHoverGlow1F3(); _wrap1F3.style.cursor = 'pointer'
      if (obj?.material?.emissive) { _hoveredMesh1F3 = obj; _hoveredPrevEmissive = obj.material.emissive.getHex(); try { obj.material.emissive.setHex(0x1f5f58) } catch {} }
    }, { passive: true })
    _wrap1F3.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - _downX1F3, e.clientY - _downY1F3) > 7 || !camera) return
      const rect = _wrap1F3.getBoundingClientRect()
      _ptr1F3.x = ((e.clientX - rect.left) / rect.width) * 2 - 1; _ptr1F3.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      _ray1F3.setFromCamera(_ptr1F3, camera)
      const hits = _ray1F3.intersectObjects(getInteractiveMeshes1F3(), false)
      if (!hits.length) return
      const obj = hits[0].object
      if (obj === me?.body || obj === me?.head || obj === me?.hitBox) { openWorldCtxCardV261F3('self_avatar', 'layer1', {}); return }
      if (world?.chefNpc && (obj === world.chefNpc.body || obj === world.chefNpc.head || obj === world.chefNpc.hitBox)) { approachAndOpenCtxV261F3('chef_sunny', { x: 0.0, z: 39.0 }, {}); return }
      if (world?.recepNpc && (obj === world.recepNpc.body || obj === world.recepNpc.head || obj === world.recepNpc.hitBox)) { approachAndOpenCtxV261F3('checkin', { x: -7.5, z: -2.0 }, {}); return }
      if (companionNurse && (obj === companionNurse.body || obj === companionNurse.head || obj === companionNurse.hitBox)) openWorldCtxCardV261F3('nurse_help', 'layer1', {})
    }, false)
  }

  // Secondary 1-Hint Guidance Pill (max 1 hint, dismissible once per session, opens target's card!)
  function syncSingleHintPill1F3() {
    if (!hintPillEl || !hintTextEl) return
    const dismissed = (() => { try { return sessionStorage.getItem(HINT_DISMISS_KEY) === '1' } catch { return false } })()
    const chatOpen = !document.getElementById('consult-panel')?.classList.contains('hidden'), soupSec = getSoupSecondsLeftV261F3(), isVi = uiLang === 'vi'
    if (dismissed || !session.nickname || inExamRoom || chatOpen || exitedGameFlag || activeCtxState) { hintPillEl.classList.add('hidden'); return }
    if (soupSec > 0 && currentFloor === 1) {
      hintTextEl.textContent = isVi ? `🍲 Súp Vàng miễn phí tại Đầu bếp Sunny (còn ${soupSec}s) →` : `🍲 Free Golden Soup at Chef Sunny (${soupSec}s left) →`
      hintPillEl.dataset.hintTarget = 'chef_sunny'; hintPillEl.classList.remove('hidden')
    } else if (!session.ticketId && currentFloor === 1) {
      hintTextEl.textContent = isVi ? '💡 Gợi ý: Chạm Quầy Lễ Tân để đăng ký khám →' : '💡 Tip: Tap Reception Desk to check in →'
      hintPillEl.dataset.hintTarget = 'checkin'; hintPillEl.classList.remove('hidden')
    } else hintPillEl.classList.add('hidden')
  }
  if (hintCloseBtn) hintCloseBtn.onclick = (e) => { e.stopPropagation(); try { sessionStorage.setItem(HINT_DISMISS_KEY, '1') } catch {}; hintPillEl?.classList.add('hidden') }
  if (hintPillEl) hintPillEl.onclick = () => { if (hintPillEl.dataset.hintTarget === 'chef_sunny') approachAndOpenCtxV261F3('chef_sunny', { x: 0.0, z: 39.0 }, {}); else approachAndOpenCtxV261F3('checkin', { x: -7.5, z: -2.0 }, {}) }

  // Real active indicator icon pulsing above Chef Sunny ONLY while Free Golden Soup is live!
  let chefGiftIconSp = null
  try {
    const gc = document.createElement('canvas'); gc.width = 96; gc.height = 96
    const gctx = gc.getContext('2d'); gctx.fillStyle = '#f59e0b'; gctx.beginPath(); gctx.arc(48, 48, 36, 0, Math.PI * 2); gctx.fill(); gctx.strokeStyle = '#fef08a'; gctx.lineWidth = 6; gctx.stroke()
    gctx.font = 'bold 42px sans-serif'; gctx.textAlign = 'center'; gctx.textBaseline = 'middle'; gctx.fillText('🍲', 48, 50)
    chefGiftIconSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthTest: true, depthWrite: false }))
    chefGiftIconSp.scale.set(0.62, 0.62, 1); chefGiftIconSp.position.set(0, 3.15, 0); chefGiftIconSp.visible = false
    if (world?.chefNpc?.group) world.chefNpc.group.add(chefGiftIconSp)
  } catch {}

  function tick1F3WorldUi(nowMs) {
    if (pendingCtxWalk && me?.group) {
      const d = Math.hypot(me.group.position.x - pendingCtxWalk.tx, me.group.position.z - pendingCtxWalk.tz)
      if (d <= 4.0) {
        const pw = pendingCtxWalk; pendingCtxWalk = null; try { clickTarget = null } catch {}
        if (typeof window.resetCameraStandardV261E === 'function') window.resetCameraStandardV261E()
        openWorldCtxCardV261F3(pw.kind, 'layer1', pw.extra)
      }
    }
    const soupSec = getSoupSecondsLeftV261F3()
    if (chefGiftIconSp) { chefGiftIconSp.visible = soupSec > 0 && currentFloor === 1; if (chefGiftIconSp.visible) chefGiftIconSp.position.y = 3.15 + Math.sin(nowMs * 0.006) * 0.14 }
    requestAnimationFrame(tick1F3WorldUi)
  }
  requestAnimationFrame(tick1F3WorldUi)
  setInterval(syncSingleHintPill1F3, 800); setTimeout(syncSingleHintPill1F3, 600)

  const _prevLang1F3 = applyUiLanguage
  applyUiLanguage = function (newLang) { _prevLang1F3(newLang); syncSingleHintPill1F3(); if (activeCtxState) openWorldCtxCardV261F3(activeCtxState.kind, activeCtxState.layer, activeCtxState.extra) }
})()

// [V26_1F4_ACTION_LOOPS_AND_PERF]
;(function initV261F4ActionLoopsAndPerf() {
  // -------------------------------------------------------------------------
  // 1) PERFORMANCE: Cached sprite list + 8 Hz nameplate clamp & <=3 bubble cap (ZERO 60fps scene.traverse!)
  // -------------------------------------------------------------------------
  let cachedSprites1F4 = [], lastSpriteScan1F4 = 0, lastClampRun1F4 = 0
  const _tmpPos1F4 = new THREE.Vector3()
  function refreshSpriteCache1F4(nowMs) {
    if (!scene || (nowMs - lastSpriteScan1F4 < 2500 && cachedSprites1F4.length)) return
    lastSpriteScan1F4 = nowMs
    const arr = []
    scene.traverse((o) => { if (o?.isSprite && o.material) arr.push(o) })
    cachedSprites1F4 = arr
  }
  function runThrottledSpriteClampAndCap1F4(nowMs) {
    if (!scene || !camera || nowMs - lastClampRun1F4 < 130) return
    lastClampRun1F4 = nowMs
    refreshSpriteCache1F4(nowMs)
    const isCity = typeof cityViewActiveV22 !== 'undefined' && Boolean(cityViewActiveV22)
    const isPov = Boolean(camCtrl?.state?.povMode)
    const hideDist = isCity ? 170 : 22, showDist = isCity ? 150 : 17
    const tanHalfFov = Math.tan(((Number(camera.fov || 50) * Math.PI) / 180) / 2)
    const myShoutSp = me?.emoteTag?.sprite || null
    const activeShouts = []

    for (let i = 0; i < cachedSprites1F4.length; i++) {
      const obj = cachedSprites1F4[i]
      if (!obj || !obj.material) continue
      if (obj.material.depthTest !== true) { obj.material.depthTest = true; obj.material.needsUpdate = true }
      if (obj.material.depthWrite !== false) { obj.material.depthWrite = false; obj.material.needsUpdate = true }
      if (obj.renderOrder !== 0) obj.renderOrder = 0
      let hiddenAnc = false, p = obj.parent
      while (p) { if (p.visible === false) { hiddenAnc = true; break } p = p.parent }
      if (hiddenAnc) continue

      obj.getWorldPosition(_tmpPos1F4)
      const dist = camera.position.distanceTo(_tmpPos1F4)
      if (dist > hideDist) {
        if (obj.visible) { obj.visible = false; obj.userData._v261dCulledDist = true }
        continue
      } else if (dist < showDist && obj.userData._v261dCulledDist) {
        obj.visible = true; obj.userData._v261dCulledDist = false
      } else if (obj.userData._v261dCulledDist) continue

      if (obj.visible && obj !== myShoutSp && obj.position.y >= 2.45 && obj.parent?.children?.length >= 2) {
        let hasLowerTag = false
        for (let k = 0; k < obj.parent.children.length; k++) {
          const sib = obj.parent.children[k]
          if (sib && sib !== obj && sib.isSprite && sib.position.y < obj.position.y - 0.15) { hasLowerTag = true; break }
        }
        if (hasLowerTag) activeShouts.push({ sp: obj, d: dist })
      }

      const map = obj.material.map
      if (map?.isCanvasTexture && map.image?.height > 0) {
        if (!obj.userData._v261dBaseH) {
          const curH = Number(obj.scale?.y || 0.40)
          if (curH > 0.05 && curH <= 0.72) obj.userData._v261dBaseH = Math.min(curH, 0.42)
        }
        const baseH = obj.userData._v261dBaseH
        if (baseH) {
          const visH = 2 * Math.max(0.65, dist) * tanHalfFov
          const aspect = map.image.width / Math.max(1, map.image.height)
          let effH = Math.min(baseH, visH * (isPov ? 0.045 : 0.054))
          const maxW = Math.min(1.90, visH * (isPov ? 0.22 : 0.27))
          let effW = effH * aspect
          if (effW > maxW) { effW = maxW; effH = maxW / Math.max(0.5, aspect) }
          if (Math.abs((obj.scale.x || 0) - effW) > 0.015 || Math.abs((obj.scale.y || 0) - effH) > 0.010) obj.scale.set(effW, effH, 1)
        }
      }
    }
    if (activeShouts.length > 3) {
      activeShouts.sort((a, b) => a.d - b.d)
      for (let i = 3; i < activeShouts.length; i++) activeShouts[i].sp.visible = false
    }
    for (let i = 0; i < Math.min(3, activeShouts.length); i++) {
      if (activeShouts[i].d > 16) activeShouts[i].sp.visible = false
    }
  }
  window.__runSpriteClamp1F4 = runThrottledSpriteClampAndCap1F4

  // -------------------------------------------------------------------------
  // 2) EN & VI RELOAD PERSISTENCE + LANGUAGE LEAK CLEANUPS (MIỄN PHÍ / ĐANG CHỜ / MAP TABS)
  // -------------------------------------------------------------------------
  const LANG_KEYS_1F4 = ['sunnycare_v26_lang', 'sunnycare_lang_v1', 'sunnycare_lang', 'lobbymed_lang']
  function persistLangStrict1F4(lang) {
    if (lang !== 'vi' && lang !== 'en') return
    for (const k of LANG_KEYS_1F4) { try { localStorage.setItem(k, lang) } catch {} }
  }
  // Intercept language switch button in capture phase so new lang is written BEFORE anything else
  document.getElementById('btn-lang-quick-v261b')?.addEventListener('click', () => {
    const next = uiLang === 'vi' ? 'en' : 'vi'
    persistLangStrict1F4(next)
  }, true)

  function scrubLanguageLeaks1F4() {
    const isVi = uiLang === 'vi'
    // Sync single-hint CSS class so #solo-spot-pill NEVER stacks with #v261f3-hint-pill
    const hp = document.getElementById('v261f3-hint-pill')
    document.body.classList.toggle('v261f4-hint-visible', Boolean(hp && !hp.classList.contains('hidden')))
    // Queue status badge "IN QUEUE" -> "ĐANG CHỜ" in VI
    const qPill = document.getElementById('consult-queue-text')
    if (qPill && isVi && /IN QUEUE/i.test(qPill.textContent || '')) qPill.textContent = qPill.textContent.replace(/IN QUEUE/gi, 'ĐANG CHỜ')
    // Map modal tabs ("1F Main" -> "1F Sảnh" in VI)
    document.querySelectorAll('#modal-full-map button, .map-floor-tabs button').forEach((b) => {
      const txt = b.textContent || ''
      if (isVi) {
        if (/1Fs*Main/i.test(txt)) b.textContent = '1F Sảnh'
        else if (/2Fs*(Lab|Diag)/i.test(txt)) b.textContent = '2F Xét Nghiệm'
        else if (/3Fs*Chapel/i.test(txt)) b.textContent = '3F Nhà Nguyện'
        else if (/4Fs*Pet/i.test(txt)) b.textContent = '4F Thú Cưng'
      } else {
        if (/1Fs*Sảnh/i.test(txt)) b.textContent = '1F Main'
        else if (/2Fs*Xét Nghiệm/i.test(txt)) b.textContent = '2F Labs'
        else if (/3Fs*Nhà Nguyện/i.test(txt)) b.textContent = '3F Chapel'
        else if (/4Fs*Thú Cưng/i.test(txt)) b.textContent = '4F Pets'
      }
    })
    // Localize emergency badge to match latest patient message language
    const uBadge = document.getElementById('room-urgent-badge')
    const strip = document.getElementById('v261e-emerg-strip')
    if (uBadge && !uBadge.classList.contains('hidden') && strip && !strip.classList.contains('hidden')) {
      uBadge.textContent = /KHẨN/.test(strip.textContent || '') ? '🚨 KHẨN CẤP' : '🚨 URGENT'
    }
  }
  setInterval(scrubLanguageLeaks1F4, 700)

  // Localize incoming/outgoing wave toasts and "FREE" leaks in showToast
  const _prevToast1F4 = showToast
  showToast = function (msg, ms = 3400) {
    let out = String(msg || '')
    if (uiLang === 'vi') {
      const wm = out.match(/([A-Za-z0-9_.-]+)s+waved at you/i)
      if (wm) out = `👋 ${wm[1]} vừa vẫy tay chào bạn!`
      out = out.replace(/\bFREE\b/g, 'MIỄN PHÍ')
    }
    return _prevToast1F4(out, ms)
  }

  // -------------------------------------------------------------------------
  // 3) REAL CLOSED CANTEEN ORDER LOOP (Coins Deducted + Chef Prepares 3s + 3D Dish on Table + Tap to Eat!)
  // -------------------------------------------------------------------------
  const mealPillEl = document.getElementById('v261f4-meal-pill')
  let activeMeal1F4 = null // { dish, group, labelSp, eatMesh, ready, startedAt }
  const CANTEEN_TABLES_1F4 = [[-3.5, 36.2], [3.5, 36.2], [-3.5, 32.0], [3.5, 32.0], [0.0, 38.4]]

  function clearActiveMealMesh1F4() {
    if (activeMeal1F4?.group && activeMeal1F4.group.parent) activeMeal1F4.group.parent.remove(activeMeal1F4.group)
    activeMeal1F4 = null
    mealPillEl?.classList.add('hidden')
  }

  function spawn3DFoodOnTable1F4(dish) {
    const f1 = world?.floor1Group || scene?.children?.[0]
    if (!f1 || !me?.group) return
    const mx = me.group.position.x, mz = me.group.position.z
    let best = CANTEEN_TABLES_1F4[0], bestD = 999
    for (const pt of CANTEEN_TABLES_1F4) {
      const d = Math.hypot(pt[0] - mx, pt[1] - mz)
      if (d < bestD) { bestD = d; best = pt }
    }
    // Place on nearest table if in Canteen, else right in front of counter pickup spot
    const tx = bestD <= 6.5 ? best[0] : 0.0
    const tz = bestD <= 6.5 ? best[1] : 39.8
    const grp = new THREE.Group()
    grp.position.set(tx, 0.92, tz)

    // Visible floating dish icon sprite + clickable hitbox (ZERO building geometry edits!)
    const fc = document.createElement('canvas'); fc.width = 256; fc.height = 128
    const fctx = fc.getContext('2d')
    fctx.fillStyle = 'rgba(255,251,235,0.96)'; fctx.beginPath(); fctx.roundRect?.(8, 12, 240, 104, 22); fctx.fill()
    fctx.strokeStyle = '#f59e0b'; fctx.lineWidth = 6; fctx.stroke()
    fctx.font = 'bold 46px sans-serif'; fctx.textAlign = 'center'; fctx.fillText(dish.icon || '🍽️', 128, 56)
    fctx.fillStyle = '#92400e'; fctx.font = 'bold 20px sans-serif'
    fctx.fillText(uiLang === 'vi' ? '🍽️ Bấm để ăn!' : '🍽️ Tap to eat!', 128, 96)
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(fc), transparent: true, depthTest: true }))
    sp.scale.set(1.35, 0.68, 1); sp.position.set(0, 0.55, 0)
    sp.userData = { interact: 'eat_served_meal_1f4' }
    grp.add(sp)
    f1.add(grp)
    activeMeal1F4 = { dish, group: grp, eatMesh: sp, ready: true, startedAt: Date.now() }
  }

  function finishEatingMeal1F4() {
    if (!activeMeal1F4) return
    const dish = activeMeal1F4.dish, isVi = uiLang === 'vi'
    const dName = isVi ? dish.nameVi : dish.nameEn
    clearActiveMealMesh1F4()
    try { playDingDong([659, 880, 1046]) } catch {}
    // 2s eating animation on player's avatar
    let step = 0
    const eatIv = setInterval(() => {
      step += 1
      if (me?.rig?.armR) me.rig.armR.rotation.x = step % 2 === 0 ? -1.15 : -0.45
      if (step >= 6) { clearInterval(eatIv); if (me?.rig?.armR) me.rig.armR.rotation.x = 0 }
    }, 280)
    if (typeof showAvatarShout === 'function' && me) showAvatarShout(me, `😋 ${dish.icon} ${isVi ? 'Ngon tuyệt!' : 'Delicious!'}`, '', 3600)
    showToast(isVi ? `✨ Đã ăn xong ${dName}! Thật ấm bụng!` : `✨ Finished ${dName}! So tasty!`, 3400)
  }

  window.startRealCanteenOrder1F4 = async function (dish, peer = null) {
    const isVi = uiLang === 'vi', dName = isVi ? dish.nameVi : dish.nameEn
    const r = await fetch('/api/canteen/order-eat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, dishId: dish.id, dishName: dName, costCoins: dish.price, xpGain: dish.xpGain || 8, treatTargetId: peer?.id || '' }),
    }).catch(() => null)
    const res = r ? await r.json().catch(() => ({})) : {}
    if (!r || !r.ok) {
      showToast(isVi ? `🔒 Chưa đủ Xu (hiện có ${Number(res.coins ?? playerProfile?.coins ?? 0)} 🪙, cần ${dish.price} 🪙)!` : `🔒 Not enough Coins (have ${Number(res.coins ?? playerProfile?.coins ?? 0)} 🪙, need ${dish.price} 🪙)!`, 3400)
      return false
    }
    if (res.profile) {
      applyPlayerProfile(res.profile, Boolean(res.leveledUp))
      const cEl = document.getElementById('hud-coins')
      if (cEl) cEl.textContent = `🪙 ${Number(res.profile.coins || 0)}`
    }
    if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
    clearActiveMealMesh1F4()
    try { playDingDong([523, 659]) } catch {}
    // Chef Sunny prepares meal for 3 seconds (real visible feedback!)
    if (world?.chefNpc) {
      if (typeof showAvatarShout === 'function') showAvatarShout(world.chefNpc, isVi ? `👨‍🍳 Đang làm ${dName} (3s)...` : `👨‍🍳 Preparing ${dName} (3s)...`, '', 3200)
      if (world.chefNpc.rig?.armR) { world.chefNpc.rig.armR.rotation.x = -0.9; setTimeout(() => { if (world.chefNpc.rig?.armR) world.chefNpc.rig.armR.rotation.x = 0 }, 2800) }
    }
    showToast(isVi ? `🪙 -${dish.price} Xu (còn ${Number(res.newCoins ?? 0)} 🪙) · Đầu bếp Sunny đang chuẩn bị ${dName}...` : `🪙 -${dish.price} Coins (${Number(res.newCoins ?? 0)} left) · Chef Sunny is preparing ${dName}...`, 3000)
    if (mealPillEl) {
      mealPillEl.classList.remove('hidden', 'is-ready')
      mealPillEl.textContent = isVi ? `👨‍🍳 Đầu bếp Sunny đang làm ${dName}... (3s)` : `👨‍🍳 Chef Sunny is preparing ${dName}... (3s)`
      mealPillEl.onclick = null
    }
    setTimeout(() => {
      spawn3DFoodOnTable1F4(dish)
      try { playDingDong([587, 784, 987]) } catch {}
      if (world?.chefNpc && typeof showAvatarShout === 'function') {
        showAvatarShout(world.chefNpc, isVi ? `🔔 ${dName} xong rồi! Mời ăn nhé!` : `🔔 ${dName} is ready! Enjoy!`, '', 4000)
      }
      if (mealPillEl) {
        mealPillEl.classList.remove('hidden')
        mealPillEl.classList.add('is-ready')
        mealPillEl.textContent = isVi ? `${dish.icon} ${dName} đã lên bàn — Bấm để ăn ngay!` : `${dish.icon} ${dName} is served — Tap to eat!`
        mealPillEl.onclick = finishEatingMeal1F4
      }
    }, 3000)
    return true
  }

  // -------------------------------------------------------------------------
  // 4) REAL TWO-SIDED WAVE LOOP (+5 XP + 2s Waving Animation + Peer Notification + 1 Card Only!)
  // -------------------------------------------------------------------------
  const popCardEl = document.getElementById('player-pop-card')
  if (popCardEl && typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => {
      if (!popCardEl.classList.contains('hidden') && typeof window.closeWorldCtxCardV261F3 === 'function') {
        window.closeWorldCtxCardV261F3()
      }
    }).observe(popCardEl, { attributes: true, attributeFilter: ['class'] })
  }

  function animateAvatarWave1F4(av, shoutTxt) {
    if (!av) return
    if (shoutTxt && typeof showAvatarShout === 'function') showAvatarShout(av, shoutTxt, '', 3200)
    let tick = 0
    const iv = setInterval(() => {
      tick += 1
      if (av.rig?.armR) { av.rig.armR.rotation.x = -2.4; av.rig.armR.rotation.z = tick % 2 === 0 ? 0.35 : -0.35 }
      if (tick >= 8) { clearInterval(iv); if (av.rig?.armR) { av.rig.armR.rotation.x = 0; av.rig.armR.rotation.z = 0 } }
    }, 220)
  }

  const waveBtn1F4 = document.getElementById('btn-pop-wave')
  if (waveBtn1F4) {
    waveBtn1F4.onclick = async () => {
      const targetId = poppedPlayer?.id || '', targetNick = poppedPlayer?.nickname || (uiLang === 'vi' ? 'bạn' : 'friend')
      popCardEl?.classList.add('hidden')
      if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
      try { poppedPlayer = null } catch {}
      const isVi = uiLang === 'vi'
      animateAvatarWave1F4(me, isVi ? `👋 Chào ${targetNick}!` : `👋 Hi ${targetNick}!`)
      if (!targetId) return
      const r = await fetch('/api/lobby/wave', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname || 'Visitor', targetId, targetNick }),
      }).catch(() => null)
      const d = r ? await r.json().catch(() => ({})) : {}
      if (d?.profile) applyPlayerProfile(d.profile, Boolean(d.leveledUp))
      try { playDingDong([587, 784]) } catch {}
      if (d?.xpAdded > 0) {
        showToast(isVi ? `👋 Đã vẫy tay chào ${targetNick}! (+${d.xpAdded} XP)` : `👋 Waved at ${targetNick}! (+${d.xpAdded} XP)`, 3200)
      } else {
        showToast(isVi ? `👋 Đã vẫy tay chào ${targetNick}! (XP nhận lại sau ${d.cooldownSec || 30}s)` : `👋 Waved at ${targetNick}! (XP ready again in ${d.cooldownSec || 30}s)`, 3000)
      }
    }
  }

  // Poll incoming waves from other real players every 4s!
  setInterval(async () => {
    if (!session.playerId || !session.nickname || exitedGameFlag) return
    const r = await fetch(`/api/lobby/waves?playerId=${encodeURIComponent(session.playerId)}`, { cache: 'no-store' }).catch(() => null)
    if (!r || !r.ok) return
    const d = await r.json().catch(() => null)
    if (!Array.isArray(d?.waves) || !d.waves.length) return
    const isVi = uiLang === 'vi'
    d.waves.forEach((w) => {
      try { playDingDong([659, 880]) } catch {}
      showToast(isVi ? `👋 ${w.fromNick} vừa vẫy tay chào bạn!` : `👋 ${w.fromNick} waved at you!`, 3600)
      const peerAv = remotePlayers?.get?.(w.fromId)
      if (peerAv) animateAvatarWave1F4(peerAv, isVi ? `👋 Chào ${session.nickname}!` : `👋 Hi ${session.nickname}!`)
    })
  }, 4000)

  // -------------------------------------------------------------------------
  // 5) CAPTURE-PHASE CLICK ROUTER: Unconsented Real-Doctor Non-Walk + Eat Dish + Nurse Mei + Chef From Tables
  // -------------------------------------------------------------------------
  const _capRay1F4 = new THREE.Raycaster(), _capPtr1F4 = new THREE.Vector2(), _wrap1F4 = document.getElementById('canvas-wrap')
  let _capDownX = 0, _capDownY = 0
  if (_wrap1F4) {
    _wrap1F4.addEventListener('pointerdown', (e) => { _capDownX = e.clientX; _capDownY = e.clientY }, true)
    _wrap1F4.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - _capDownX, e.clientY - _capDownY) > 7 || !camera) return
      const rect = _wrap1F4.getBoundingClientRect()
      _capPtr1F4.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      _capPtr1F4.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      _capRay1F4.setFromCamera(_capPtr1F4, camera)

      // A) Tap served 3D dish on Canteen table -> eat!
      if (activeMeal1F4?.eatMesh) {
        const eh = _capRay1F4.intersectObjects([activeMeal1F4.eatMesh], false)
        if (eh.length) { e.stopPropagation(); finishEatingMeal1F4(); return }
      }
      // B) Swallow clicks on unconsented real-doctor NPCs completely (NO popup, NO highlight, NO walking!)
      const unconsented = window.__unconsentedDocMeshesByFloor1F4?.[currentFloor] || []
      // [V26_1F8_NO_STOP_PROP_1F4] NEVER swallow pointerup with stopImmediatePropagation (fixes stuck camera drag!)
      if (companionNurse) {
        const nm = [companionNurse.hitBox, companionNurse.body, companionNurse.head, companionNurse.nameTag?.sprite].filter(Boolean)
        if (_capRay1F4.intersectObjects(nm, false).length) {
          setTimeout(() => { try { clickTarget = null } catch {} }, 0)
          if (typeof window.openWorldCtxCardV261F3 === 'function') window.openWorldCtxCardV261F3('nurse_help', 'layer1', {})
          return
        }
      }
      if (currentFloor === 1 && world?.chefNpc) {
        const cm = [world.chefNpc.hitBox, world.chefNpc.body, world.chefNpc.head, world.chefNpc.nameTag?.sprite].filter(Boolean)
        if (_capRay1F4.intersectObjects(cm, false).length) {
          setTimeout(() => { try { clickTarget = null } catch {} }, 0)
          if (typeof window.walkCleanlyToChefSunny1F8 === 'function') window.walkCleanlyToChefSunny1F8()
          else if (typeof window.openWorldCtxCardV261F3 === 'function') window.openWorldCtxCardV261F3('chef_sunny', 'layer1', {})
          return
        }
      }
    }, true)
  }

  // -------------------------------------------------------------------------
  // 6) CANTEEN GLASS BARRIER + REAL SYNCHRONIZED SOUP ANNOUNCEMENT (NO "FREE" LEAK IN VI)
  // -------------------------------------------------------------------------
  let lastSoupAnnounceCycle = -1
  setInterval(() => {
    // Keep avatar out of Canteen glass counter (z: 40.3..43.2)
    if (currentFloor === 1 && me?.group) {
      const x = me.group.position.x, z = me.group.position.z
      if (Math.abs(x) <= 7.8 && z > 40.1 && z < 43.3) {
        me.group.position.z = 39.9
        try { if (clickTarget && clickTarget.z > 40.0) clickTarget = null } catch {}
      }
    }
    // Real 45s Golden Soup broadcast every 2 minutes in pure VI or EN
    const nowSec = Math.floor(Date.now() / 1000)
    const cycIdx = Math.floor(nowSec / 120), inCyc = nowSec % 120
    if (inCyc < 45 && cycIdx !== lastSoupAnnounceCycle && currentFloor === 1 && world?.chefNpc && typeof showAvatarShout === 'function') {
      lastSoupAnnounceCycle = cycIdx
      const left = 45 - inCyc
      const msg = uiLang === 'vi'
        ? `🍲 Súp Vàng vừa ra lò! Bấm Đầu bếp Sunny nhận MIỄN PHÍ (${left}s)!`
        : `🍲 Fresh Golden Soup! Tap Chef Sunny for FREE (${left}s left)!`
      showAvatarShout(world.chefNpc, msg, '', 5500)
    }
  }, 350)
})()

// [V26_1F5_FINAL_POLISH_CONTROLLER]
;(function initV261F5FinalPolish() {
  // -------------------------------------------------------------------------
  // 1) STRICTLY 1 CARD & 1 HINT AT A TIME + AUTO-CLOSE ON WAVE CLICK (VI & EN)
  // -------------------------------------------------------------------------
  const ctxEl = document.getElementById('v261f3-ctx-card')
  const popEl = document.getElementById('player-pop-card')
  function syncSingleCardAndHint1F5() {
    const ctxOpen = Boolean(ctxEl && !ctxEl.classList.contains('hidden'))
    const popOpen = Boolean(popEl && !popEl.classList.contains('hidden'))
    if (ctxOpen && popOpen) popEl.classList.add('hidden')
    document.body.classList.toggle('v261f5-ctx-open', ctxOpen)
    document.body.classList.toggle('v261f5-card-open', ctxOpen || popOpen)
    const hp = document.getElementById('v261f3-hint-pill')
    document.body.classList.toggle('v261f4-hint-visible', Boolean(hp && !hp.classList.contains('hidden')))
  }
  if (typeof MutationObserver !== 'undefined') {
    [ctxEl, popEl, document.getElementById('v261f3-hint-pill')].filter(Boolean).forEach((el) => {
      new MutationObserver(syncSingleCardAndHint1F5).observe(el, { attributes: true, attributeFilter: ['class', 'style'] })
    })
  }
  // Guarantee #player-pop-card ALWAYS closes immediately when clicking Wave in BOTH VI & EN!
  document.getElementById('btn-pop-wave')?.addEventListener('click', () => {
    if (popEl) { popEl.classList.add('hidden'); popEl.style.display = '' }
    if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
    syncSingleCardAndHint1F5()
  }, true)

  // -------------------------------------------------------------------------
  // 2) RELIABLE NURSE MEI CLICK IN VI & EN (RECURSIVE RAYCAST + HUD BUTTONS + VI NAMEPLATE)
  // -------------------------------------------------------------------------
  const _meiRay1F5 = new THREE.Raycaster(), _meiPtr1F5 = new THREE.Vector2(), _wrap1F5 = document.getElementById('canvas-wrap')
  let _mDownX = 0, _mDownY = 0
  if (_wrap1F5) {
    _wrap1F5.addEventListener('pointerdown', (e) => { _mDownX = e.clientX; _mDownY = e.clientY }, true)
    _wrap1F5.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - _mDownX, e.clientY - _mDownY) > 8 || !camera) return
      if (!companionNurse?.group || !companionNurse.group.visible) return
      const rect = _wrap1F5.getBoundingClientRect()
      _meiPtr1F5.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      _meiPtr1F5.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      _meiRay1F5.setFromCamera(_meiPtr1F5, camera)
      const hits = _meiRay1F5.intersectObject(companionNurse.group, true)
      // [V26_1F8_NO_STOP_PROP_1F5] Let pointerup reach camCtrl cleanly
      if (hits.length) {
        setTimeout(() => { try { clickTarget = null } catch {} }, 0)
        if (typeof window.openWorldCtxCardV261F3 === 'function') window.openWorldCtxCardV261F3('nurse_help', 'layer1', {})
      }
    }, true)
  }
  ;['btn-call-nurse', 'qa-call-nurse'].forEach((id) => {
    const b = document.getElementById(id)
    if (b) b.addEventListener('click', (e) => {
      e.preventDefault(); e.stopImmediatePropagation()
      if (typeof window.openWorldCtxCardV261F3 === 'function') window.openWorldCtxCardV261F3('nurse_help', 'layer1', {})
    }, true)
  })

  // -------------------------------------------------------------------------
  // 3) COMPLETE VI LANGUAGE SCRUB (Phim Free, Internal Medicine, Close/Dismiss, Shop, Guide, Map, Wave, URGENT)
  // -------------------------------------------------------------------------
  const VI_TEXT_REPLACEMENTS_1F5 = [
    [/Phim\s+Free/gi, 'Phim Miễn Phí'],
    [/\bFREE\b/g, 'MIỄN PHÍ'],
    [/Internal Medicine/gi, 'Nội Khoa Tổng Quát'],
    [/\b1Fs*Main\b/gi, '1F Sảnh'],
    [/\b2Fs*(?:Labs?|Diagnostics?)\b/gi, '2F Xét Nghiệm'],
    [/\b3Fs*Chapel\b/gi, '3F Nhà Nguyện'],
    [/\b4Fs*Pets?\b/gi, '4F Thú Cưng'],
    [/\bURGENT\b/g, 'KHẨN CẤP'],
    [/\bIN QUEUE\b/gi, 'ĐANG CHỜ'],
    [/^Close$/i, 'Đóng'],
    [/^Dismiss$/i, 'Ẩn'],
    [/^Shop$/i, 'Cửa Hàng'],
    [/^Outfits?$/i, 'Trang Phục'],
    [/^Items?$/i, 'Vật Phẩm'],
    [/^Snacks?$/i, 'Đồ Ăn Nhẹ'],
    [/^Gifts?$/i, 'Quà Tặng'],
    [/^Guide$/i, 'Hướng Dẫn'],
    [/^Account$/i, 'Tài Khoản'],
    [/^Leaderboard$/i, 'Bảng Xếp Hạng'],
    [/^Settings$/i, 'Cài Đặt'],
  ]

  function scrubAllViLeaks1F5() {
    const isVi = uiLang === 'vi'
    // Nurse Mei 3D nameplate
    if (companionNurse?.nameTag) {
      try { updateSpriteText(companionNurse.nameTag, isVi ? '👩‍⚕️ Y Tá Mei · Chạm!' : '👩‍⚕️ Nurse Mei · Tap!', 'rgba(236,72,153,0.95)', '#ffffff') } catch {}
    }
    // Hint close button aria-label
    const hc = document.getElementById('v261f3-hint-close')
    if (hc) hc.setAttribute('aria-label', isVi ? 'Ẩn' : 'Dismiss')
    const cc = document.getElementById('v261f3-ctx-close')
    if (cc) cc.setAttribute('aria-label', isVi ? 'Đóng' : 'Close')

    if (!isVi) return
    // Wave button text in VI
    const wb = document.getElementById('btn-pop-wave')
    if (wb && /Wave/i.test(wb.textContent || '')) wb.textContent = '👋 Vẫy Chào (+5 XP)'
    // Urgent button in chat
    const ub = document.getElementById('btn-consult-urgent-v261a')
    if (ub) ub.textContent = '🚨 Tôi thấy nặng hơn'
    const urgBadge = document.getElementById('room-urgent-badge')
    if (urgBadge && !urgBadge.classList.contains('hidden')) urgBadge.textContent = '🚨 KHẨN CẤP'

    // Scrub visible modals & HUD buttons cleanly (leaf text nodes only so event listeners stay 100% intact!)
    const roots = ['modal-market-v19', 'modal-player-auth', 'modal-full-map', 'guide-drawer', 'modal-guide', 'nurse-guide-card', 'player-pop-card', 'consult-panel', 'cinema-modal']
    for (const rid of roots) {
      const root = document.getElementById(rid)
      if (!root) continue
      root.querySelectorAll('button, h2, h3, span, a, label, th, summary').forEach((el) => {
        if (el.children.length > 0) return
        const orig = (el.textContent || '').trim()
        if (!orig || orig.length > 80) return
        let nxt = orig
        for (const [rePat, repl] of VI_TEXT_REPLACEMENTS_1F5) nxt = nxt.replace(rePat, repl)
        if (nxt !== orig) el.textContent = nxt
      })
    }
    // Also scrub any button in document saying "Phim Free"
    document.querySelectorAll('button, .pill-card span').forEach((el) => {
      if (el.children.length === 0 && /Phim\s+Free/i.test(el.textContent || '')) {
        el.textContent = el.textContent.replace(/Phim\s+Free/gi, 'Phim Miễn Phí')
      }
    })
  }
  const _prevLang1F5 = applyUiLanguage
  applyUiLanguage = function (newLang) {
    _prevLang1F5(newLang)
    setTimeout(scrubAllViLeaks1F5, 30)
  }
  setInterval(scrubAllViLeaks1F5, 900)
  setTimeout(scrubAllViLeaks1F5, 450)

  // -------------------------------------------------------------------------
  // 4) SMOOTH 15Hz CAMERA WALL/VENDING OBSTACLE GUARD + STRICT CANTEEN GLASS BARRIER
  // -------------------------------------------------------------------------
  const _obsRay1F5 = new THREE.Raycaster(), _obsHead1F5 = new THREE.Vector3(), _obsDir1F5 = new THREE.Vector3()
  let _obsMeshes1F5 = [], _lastObsCheck1F5 = 0
  setTimeout(() => {
    try {
      const f1 = world?.floor1Group || scene?.children?.[0]
      f1?.traverse((o) => {
        if (!o?.isMesh || o.userData?.isCharacterRoot || o.name?.startsWith('walkable-')) return
        const g = o.geometry?.parameters
        if (g && Number(g.height || 0) >= 1.7) _obsMeshes1F5.push(o)
      })
    } catch {}
  }, 1600)

  // [V26_1F6_KILL_CAMERA_FIGHT_FLICKER] Disabled 15Hz camera.position.lerp fight with camCtrl (root cause of global flicker!)
  function tickSmoothCamAndGlass1F5(nowMs) { return;
    // Tight Canteen glass counter barrier (z <= 39.05 so avatar NEVER half-clips glass at z ~ 40.2!)
    if (currentFloor === 1 && me?.group) {
      const x = me.group.position.x, z = me.group.position.z
      if (Math.abs(x) <= 8.6 && z > 39.1 && z < 43.8) {
        me.group.position.z = 39.0
        try { if (clickTarget && clickTarget.z > 39.05) clickTarget = null } catch {}
      }
    }
    // Lightweight 15Hz (every 65ms) smooth camera obstacle pull-in (walls & vending machine, zero stutter!)
    if (nowMs - _lastObsCheck1F5 >= 65 && currentFloor === 1 && me?.group && camera && _obsMeshes1F5.length) {
      _lastObsCheck1F5 = nowMs
      const isPov = Boolean(camCtrl?.state?.povMode)
      const isCity = typeof cityViewActiveV22 !== 'undefined' && Boolean(cityViewActiveV22)
      if (!isPov && !isCity) {
        _obsHead1F5.set(me.group.position.x, 1.55, me.group.position.z)
        _obsDir1F5.subVectors(camera.position, _obsHead1F5)
        const d = _obsDir1F5.length()
        if (d > 2.8 && d < 20) {
          _obsDir1F5.normalize()
          _obsRay1F5.set(_obsHead1F5, _obsDir1F5)
          _obsRay1F5.far = d - 0.35
          const hits = _obsRay1F5.intersectObjects(_obsMeshes1F5, false)
          if (hits.length > 0 && hits[0].distance > 1.2) {
            const safeD = Math.max(2.6, hits[0].distance - 0.55)
            const targetPos = _obsHead1F5.clone().addScaledVector(_obsDir1F5, safeD)
            if (targetPos.y < 1.65) targetPos.y = 1.65
            camera.position.lerp(targetPos, 0.45)
            camera.lookAt(_obsHead1F5)
          }
        }
      }
    }
    requestAnimationFrame(tickSmoothCamAndGlass1F5)
  }
  requestAnimationFrame(tickSmoothCamAndGlass1F5)
})()

// [V26_1F6_MOBILE_DINING_AND_NO_FLICKER]
;(function initV261F6MobileDiningAndNoFlicker() {
  // -------------------------------------------------------------------------
  // 1) MOBILE FPS BOOST + COLLAPSIBLE MINIMAP + STRICT CANTEEN GLASS BARRIER
  // -------------------------------------------------------------------------
  try {
    if (window.innerWidth <= 680 && typeof renderer !== 'undefined' && renderer?.setPixelRatio) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35))
    }
  } catch {}

  const mapTogBtn = document.getElementById('btn-mobile-map-toggle-1f6')
  function syncMapToggleLabel1F6() {
    if (!mapTogBtn) return
    const open = document.body.classList.contains('v261f6-map-open')
    mapTogBtn.textContent = open ? (uiLang === 'vi' ? '✕ Bản Đồ' : '✕ Map') : (uiLang === 'vi' ? '🗺️ Bản Đồ' : '🗺️ Map')
  }
  if (mapTogBtn) {
    mapTogBtn.onclick = () => { document.body.classList.toggle('v261f6-map-open'); syncMapToggleLabel1F6() }
    syncMapToggleLabel1F6()
  }

  // Locate any minimap container dynamically so hiding works regardless of element id
  setTimeout(() => {
    try {
      const mmCanvas = document.querySelector('canvas[id*="mini"], #minimap, #mini-map')
      const mmBox = mmCanvas?.closest?.('div')
      if (mmBox && !mmBox.id) mmBox.id = 'minimap-card'
    } catch {}
  }, 900)

  // -------------------------------------------------------------------------
  // 2) DEDUPLICATE "RUBY JUST JOINED" CARDS + SINGLE CARD/HINT ENFORCEMENT + VI SCRUB
  // -------------------------------------------------------------------------
  const seenJoinCards1F6 = new Map() // key -> lastShownMs
  function dedupAndLocalizeJoinCards1F6() {
    const isVi = uiLang === 'vi'
    const ctxOpen = !document.getElementById('v261f3-ctx-card')?.classList.contains('hidden')
    const popOpen = !document.getElementById('player-pop-card')?.classList.contains('hidden')
    const chatOpen = !document.getElementById('consult-panel')?.classList.contains('hidden')
    const hintOpen = !document.getElementById('v261f3-hint-pill')?.classList.contains('hidden')
    const diningOpen = !document.getElementById('v261f4-meal-pill')?.classList.contains('hidden')
    document.body.classList.toggle('v261f6-ui-busy', Boolean(ctxOpen || popOpen || chatOpen || hintOpen || diningOpen))
    document.body.classList.toggle('v261f6-dining-active', Boolean(diningOpen))

    // Find ANY join cards currently in DOM (by text "just joined" or "vừa vào SunnyCare")
    const joinCards = []
    document.querySelectorAll('body > div, #join-toast-wrap > div, .join-toast').forEach((el) => {
      if (!el || el.id === 'v261f3-ctx-card' || el.id === 'v261f3-hint-pill' || el.id === 'consult-panel') return
      const txt = el.textContent || ''
      if (/(just joined SunnyCare|vừa vào SunnyCare|vừa tham gia SunnyCare)/i.test(txt) && txt.length < 180) {
        joinCards.push(el)
      }
    })
    if (joinCards.length > 0) {
      // Remove duplicates immediately (keep at most 1, or 0 if UI is busy!)
      const busy = ctxOpen || popOpen || chatOpen || hintOpen || diningOpen
      joinCards.forEach((card, idx) => {
        if (busy || idx > 0) { card.remove(); return }
        const who = (card.textContent || '').trim().slice(0, 28)
        const now = Date.now()
        const prev = seenJoinCards1F6.get(who) || 0
        if (!card.dataset.v261f6Tracked) {
          if (now - prev < 180000) { card.remove(); return }
          seenJoinCards1F6.set(who, now)
          card.dataset.v261f6Tracked = '1'
          setTimeout(() => { try { card.remove() } catch {} }, 4200)
        }
        // Localize Say Hi / Add Friend / just joined SunnyCare in VI
        if (isVi) {
          card.querySelectorAll('div, span, button').forEach((n) => {
            if (n.children.length > 0) return
            const t = (n.textContent || '').trim()
            if (/just joined SunnyCare!/i.test(t)) n.textContent = t.replace(/just joined SunnyCare!/i, 'vừa vào SunnyCare!')
            else if (/Say Hi/i.test(t)) n.textContent = '👋 Vẫy Chào'
            else if (/Add Friend/i.test(t)) n.textContent = '🤝 Kết Bạn'
          })
        }
      })
    }

    // Extra VI scrub for Shop, Guide, Blood Lab, Gym, Free toast
    if (isVi) {
      const extraViMap = [
        [/\bBlood Lab\b/gi, 'Xét Nghiệm Máu'],
        [/\bFree\b/gi, 'Miễn Phí'],
        [/\bSay Hi\b/gi, 'Vẫy Chào'],
        [/\bAdd Friend\b/gi, 'Kết Bạn'],
        [/\bGym\b/g, 'Phòng Gym'],
        [/\bTips?\b/g, 'Mẹo'],
        [/\bDaily Quests?\b/gi, 'Nhiệm Vụ Hôm Nay'],
        [/\bMy Profile\b/gi, 'Hồ Sơ'],
      ]
      document.querySelectorAll('#modal-market-v19 button, #modal-market-v19 h2, #modal-market-v19 h3, #modal-market-v19 span, #guide-drawer button, #guide-drawer h2, #guide-drawer h3, #guide-drawer span, #modal-guide button, #modal-guide h2, #modal-guide h3, #modal-guide span').forEach((el) => {
        if (el.children.length > 0) return
        const o = (el.textContent || '').trim()
        if (!o || o.length > 80) return
        let n = o
        for (const [pat, rep] of extraViMap) n = n.replace(pat, rep)
        if (n !== o) el.textContent = n
      })
    }
  }
  setInterval(dedupAndLocalizeJoinCards1F6, 400)

  // -------------------------------------------------------------------------
  // 3) SMART OBSTACLE-FREE RESET VIEW (NO FLICKER! NEVER LANDS INSIDE WALL OR ER SIGN!)
  // -------------------------------------------------------------------------
  let _cachedSolidWalls1F6 = []
  setTimeout(() => {
    try {
      const f1 = world?.floor1Group || scene?.children?.[0]
      f1?.traverse((o) => {
        if (!o?.isMesh || o.userData?.isCharacterRoot || o.name?.startsWith('walkable-')) return
        const g = o.geometry?.parameters
        if (g && (Number(g.height || 0) >= 1.5 || Number(g.width || 0) >= 3.0)) _cachedSolidWalls1F6.push(o)
      })
    } catch {}
  }, 1500)

  const _resetRay1F6 = new THREE.Raycaster(), _resetOrigin1F6 = new THREE.Vector3(), _resetDir1F6 = new THREE.Vector3()
  function pickClearCameraAngle1F6(px, pz) {
    const candidates = [0, Math.PI, Math.PI * 0.5, -Math.PI * 0.5, Math.PI * 0.25, -Math.PI * 0.25]
    let bestYaw = 0, bestDist = 7.4, bestScore = -1
    _resetOrigin1F6.set(px, 1.55, pz)
    const pitch = 0.44
    for (const yaw of candidates) {
      const horiz = Math.cos(pitch), dy = Math.sin(pitch)
      _resetDir1F6.set(Math.sin(yaw) * horiz, dy, Math.cos(yaw) * horiz).normalize()
      let clearance = 9.0
      if (currentFloor === 1 && _cachedSolidWalls1F6.length) {
        _resetRay1F6.set(_resetOrigin1F6, _resetDir1F6)
        _resetRay1F6.far = 9.0
        const hits = _resetRay1F6.intersectObjects(_cachedSolidWalls1F6, false)
        if (hits.length > 0) clearance = Math.max(2.6, hits[0].distance - 0.65)
      }
      // Slight preference for yaw=0 when clearance is equally wide
      const score = clearance + (yaw === 0 ? 0.35 : 0)
      // [V26_1F10_MIN_CLEAR_DIST_68] Never squeeze Reset View closer than 6.8m
      if (score > bestScore) { bestScore = score; bestYaw = yaw; bestDist = Math.min(8.6, Math.max(6.8, clearance)) }
    }
    return { yaw: bestYaw, pitch, distance: bestDist }
  }

  function smartResetCameraV261F6() {
    try { if (camCtrl?.state?.povMode && typeof camCtrl.setPovMode === 'function') camCtrl.setPovMode(false) } catch {}
    try { cityViewActiveV22 = false; if (typeof syncCityViewBtnV22 === 'function') syncCityViewBtnV22() } catch {}
    try { clickTarget = null } catch {}
    if (me?.group) { me.group.visible = true; if (me.head) me.head.visible = true; if (me.body) me.body.visible = true }
    const px = Number(me?.group?.position?.x ?? 0), pz = Number(me?.group?.position?.z ?? 4.5)
    const pick = pickClearCameraAngle1F6(px, pz)
    if (camCtrl?.state) {
      camCtrl.state.povMode = false
      camCtrl.state.yaw = pick.yaw
      camCtrl.state.pitch = pick.pitch
      camCtrl.state.distance = pick.distance
      if ('targetYaw' in camCtrl.state) camCtrl.state.targetYaw = pick.yaw
      if ('targetPitch' in camCtrl.state) camCtrl.state.targetPitch = pick.pitch
      if ('targetDistance' in camCtrl.state) camCtrl.state.targetDistance = pick.distance
      if ('lookX' in camCtrl.state) camCtrl.state.lookX = px
      if ('lookZ' in camCtrl.state) camCtrl.state.lookZ = pz
    }
    if (typeof camCtrl?.snapCamera === 'function') {
      try { camCtrl.snapCamera(px, 0, pz, pick.yaw, pick.pitch, pick.distance, camera) } catch {}
    }
  }
  window.resetCameraStandardV261E = smartResetCameraV261F6
  const resetBtn1F6 = document.getElementById('btn-reset-cam-v261e')
  if (resetBtn1F6) {
    resetBtn1F6.onclick = () => {
      smartResetCameraV261F6()
      showToast(uiLang === 'vi' ? '🎥 Đã đưa góc nhìn về vị trí thoáng!' : '🎥 Camera reset to clear view!', 1600)
    }
  }

  // -------------------------------------------------------------------------
  // 4) ANTI-WALL-RAMMING STUCK DETECTOR + SAFE BATHHOUSE/MASSAGE DOORWAY ROUTING + GLASS BARRIER
  // -------------------------------------------------------------------------
  let _lastWalkPosX = 0, _lastWalkPosZ = 0, _stuckTicks = 0
  setInterval(() => {
    if (!me?.group) return
    // Strict Canteen glass counter barrier (z <= 38.5 across full counter width)
    if (currentFloor === 1) {
      const x = me.group.position.x, z = me.group.position.z
      if (Math.abs(x) <= 9.6 && z > 38.6 && z < 44.6) {
        me.group.position.z = 38.45
        try { if (clickTarget && clickTarget.z > 38.55) clickTarget = null } catch {}
      }
    }
    // Stuck click-to-walk detector: if trying to walk into a wall and barely moving -> stop ramming cleanly!
    if (typeof clickTarget !== 'undefined' && clickTarget && !exitedGameFlag) {
      const mx = me.group.position.x, mz = me.group.position.z
      const moved = Math.hypot(mx - _lastWalkPosX, mz - _lastWalkPosZ)
      const rem = Math.hypot(clickTarget.x - mx, clickTarget.z - mz)
      if (rem > 1.0 && moved < 0.09) {
        _stuckTicks += 1
        if (_stuckTicks >= 2) {
          clickTarget = null
          _stuckTicks = 0
        }
      } else {
        _stuckTicks = 0
      }
      _lastWalkPosX = mx; _lastWalkPosZ = mz
    } else {
      _stuckTicks = 0
      _lastWalkPosX = me.group.position.x; _lastWalkPosZ = me.group.position.z
    }
  }, 350)

  // Prevent Bathhouse / Massage / Shower / Cedar Bath buttons from walking backwards into WC wall!
  document.addEventListener('click', (e) => {
    const btn = e.target?.closest?.('button')
    if (!btn || !me?.group || currentFloor !== 1) return
    const txt = (btn.textContent || '').toLowerCase()
    const inBathOrWcArea = me.group.position.x < -15 && me.group.position.z > 10 && me.group.position.z < 42
    if (inBathOrWcArea && /(massage|mát-xa|tắm vòi|shower|cedar|bồn ngâm)/i.test(txt)) {
      try { clickTarget = null } catch {}
      setTimeout(() => {
        // Place cleanly inside Bathhouse open floor facing stations (never ramming WC dividing wall!)
        if (me?.group && me.group.position.x > -26.5) {
          warpPlayerTo(-31.5, 25.0, Math.PI * 0.5)
          smartResetCameraV261F6()
        }
      }, 60)
    }
  }, true)

  // -------------------------------------------------------------------------
  // 5) FULL 5-STAGE COZY DINING & GOLDEN SOUP LIFECYCLE (Order -> Counter Pickup -> Carry -> Sit & Eat -> Return Empty Bowl!)
  // -------------------------------------------------------------------------
  const mealPill1F6 = document.getElementById('v261f4-meal-pill')
  const TABLES_1F6 = [
    { tx: -3.5, tz: 36.2, sx: -3.5, sz: 34.8 },
    { tx: 3.5, tz: 36.2, sx: 3.5, sz: 34.8 },
    { tx: -3.5, tz: 32.0, sx: -3.5, sz: 30.6 },
    { tx: 3.5, tz: 32.0, sx: 3.5, sz: 30.6 },
  ]
  const COUNTER_PICKUP_1F6 = { x: 0.0, z: 38.2, bowlX: 0.0, bowlZ: 40.0 }
  const KITCHEN_RETURN_1F6 = { x: 2.2, z: 38.2 }

  let dining1F6 = null // { dish, isSoup, stage, worldMesh, handMesh, table, eatTimer }

  function build3DTrayMesh1F6(dish, empty = false) {
    const grp = new THREE.Group()
    // Tray base
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.05, 0.44),
      new THREE.MeshStandardMaterial({ color: empty ? '#94a3b8' : '#d97706', roughness: 0.6 })
    )
    grp.add(tray)
    // Bowl / Plate
    const bowlCol = dish.isSoup ? '#f59e0b' : '#ffffff'
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.12, 0.13, 14),
      new THREE.MeshStandardMaterial({ color: bowlCol, roughness: 0.35 })
    )
    bowl.position.set(-0.07, 0.09, 0)
    grp.add(bowl)
    // Food filling inside bowl (disappears when empty!)
    if (!empty) {
      const fill = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.15, 0.04, 14),
        new THREE.MeshStandardMaterial({ color: dish.isSoup ? '#fbbf24' : '#ea580c', emissive: dish.isSoup ? '#b45309' : '#000000', emissiveIntensity: dish.isSoup ? 0.35 : 0 })
      )
      fill.position.set(-0.07, 0.145, 0)
      grp.add(fill)
    }
    // Small drink cup on tray
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.05, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: empty ? '#cbd5e1' : '#10b981', roughness: 0.4 })
    )
    cup.position.set(0.18, 0.09, -0.05)
    grp.add(cup)
    return grp
  }

  function clearDiningObjects1F6() {
    if (dining1F6?.eatTimer) clearInterval(dining1F6.eatTimer)
    if (dining1F6?.worldMesh?.parent) dining1F6.worldMesh.parent.remove(dining1F6.worldMesh)
    if (dining1F6?.handMesh?.parent) dining1F6.handMesh.parent.remove(dining1F6.handMesh)
    if (me?.rig) {
      if (me.rig.armL) me.rig.armL.rotation.x = 0
      if (me.rig.armR) me.rig.armR.rotation.x = 0
      if (me.group) me.group.position.y = 0
    }
    dining1F6 = null
    mealPill1F6?.classList.add('hidden')
  }

  function setDiningPill1F6(text, isReadyStyle, onClickFn) {
    if (!mealPill1F6) return
    mealPill1F6.textContent = text
    mealPill1F6.classList.remove('hidden')
    mealPill1F6.classList.toggle('is-ready', Boolean(isReadyStyle))
    mealPill1F6.onclick = onClickFn || null
  }

  function attachTrayToHands1F6(dish, empty = false) {
    if (dining1F6?.handMesh?.parent) dining1F6.handMesh.parent.remove(dining1F6.handMesh)
    if (!me?.group) return
    const hm = build3DTrayMesh1F6(dish, empty)
    hm.position.set(0, 1.05, 0.58)
    me.group.add(hm)
    if (me.rig?.armL) me.rig.armL.rotation.x = -0.75
    if (me.rig?.armR) me.rig.armR.rotation.x = -0.75
    dining1F6.handMesh = hm
  }

  function moveAvatarSmoothThen1F6(tx, tz, faceX, faceZ, onDone) {
    if (!me?.group) { onDone(); return }
    const mx = me.group.position.x, mz = me.group.position.z
    const dist = Math.hypot(tx - mx, tz - mz)
    if (dist <= 1.6) {
      me.group.position.set(tx, 0, tz)
      me.group.rotation.y = Math.atan2(faceX - tx, faceZ - tz)
      onDone(); return
    }
    // Smooth 450ms walk glide inside Canteen open floor (guaranteed zero wall clip!)
    const startX = mx, startZ = mz, dur = Math.min(900, Math.max(380, dist * 160)), t0 = performance.now()
    me.group.rotation.y = Math.atan2(tx - mx, tz - mz)
    function stepGlide(now) {
      const p = Math.min(1, (now - t0) / dur)
      const ease = 1 - Math.pow(1 - p, 2)
      me.group.position.set(startX + (tx - startX) * ease, 0, startZ + (tz - startZ) * ease)
      if (p < 1) requestAnimationFrame(stepGlide)
      else {
        me.group.rotation.y = Math.atan2(faceX - tx, faceZ - tz)
        onDone()
      }
    }
    requestAnimationFrame(stepGlide)
  }

  function step2PickupAtCounter1F6() {
    if (!dining1F6 || dining1F6.stage !== 'ready_at_counter') return
    const isVi = uiLang === 'vi', dName = isVi ? dining1F6.dish.nameVi : dining1F6.dish.nameEn
    moveAvatarSmoothThen1F6(COUNTER_PICKUP_1F6.x, COUNTER_PICKUP_1F6.z, 0, 41.5, () => {
      if (!dining1F6) return
      if (dining1F6.worldMesh?.parent) dining1F6.worldMesh.parent.remove(dining1F6.worldMesh)
      dining1F6.worldMesh = null
      dining1F6.stage = 'carrying_to_table'
      attachTrayToHands1F6(dining1F6.dish, false)
      try { playDingDong([587, 784]) } catch {}
      showToast(isVi ? `🍽️ Đã nhận khay ${dName}! Mang ra bàn ngồi ăn nhé!` : `🍽️ Picked up ${dName}! Carry it to a table to eat!`, 3200)
      setDiningPill1F6(
        isVi ? `🪑 Mang ${dName} ra bàn ngồi ăn →` : `🪑 Carry ${dName} to table & sit →`,
        true,
        step3SitAndEat1F6
      )
    })
  }

  function step3SitAndEat1F6() {
    if (!dining1F6 || dining1F6.stage !== 'carrying_to_table') return
    const isVi = uiLang === 'vi', dName = isVi ? dining1F6.dish.nameVi : dining1F6.dish.nameEn
    // [V26_1F7_REAL_BOX3_SEATED_DINING] Use real Box3 table top & stool coordinates + lock true 60fps seated pose!
    const tbl = typeof window.getBestRealCanteenSeat1F7 === 'function' ? window.getBestRealCanteenSeat1F7() : { tx: 3.5, tz: 35.8, bowlX: 3.5, bowlY: 0.90, bowlZ: 35.35, sx: 3.5, sz: 34.6, seatY: -0.14 }
    dining1F6.table = tbl
    moveAvatarSmoothThen1F6(tbl.sx, tbl.sz, tbl.tx, tbl.tz, () => {
      if (!dining1F6) return
      if (dining1F6.handMesh?.parent) dining1F6.handMesh.parent.remove(dining1F6.handMesh)
      dining1F6.handMesh = null
      if (me?.rig?.armL) me.rig.armL.rotation.x = 0
      // [V26_1F8_CLEAR_CAM_ON_SIT] Seat cleanly + immediately reset camera to clear unobstructed angle during eating!
      window.__v261f7SeatedLock = { sx: tbl.sx, sz: tbl.sz, seatY: tbl.seatY, tx: tbl.tx, tz: tbl.tz }
      setTimeout(() => { if (typeof window.resetCameraStandardV261E === 'function') window.resetCameraStandardV261E() }, 120)
      const f1 = world?.floor1Group || scene?.children?.[0]
      const tableBowl = build3DTrayMesh1F6(dining1F6.dish, false)
      tableBowl.position.set(tbl.bowlX, tbl.bowlY, tbl.bowlZ)
      if (f1) f1.add(tableBowl)
      dining1F6.worldMesh = tableBowl
      dining1F6.stage = 'eating'

      // 4-second cozy seated eating animation!
      let secLeft = 4, biteStep = 0
      setDiningPill1F6(isVi ? `${dining1F6.dish.icon} Đang ngồi thưởng thức ${dName}... (${secLeft}s)` : `${dining1F6.dish.icon} Enjoying ${dName} at table... (${secLeft}s)`, false, null)
      if (typeof showAvatarShout === 'function' && me) showAvatarShout(me, isVi ? `😋 Ngon quá!` : `😋 So warm & tasty!`, '', 3600)
      dining1F6.eatTimer = setInterval(async () => {
        biteStep += 1
        if (me?.rig?.armR) me.rig.armR.rotation.x = biteStep % 2 === 0 ? -1.25 : -0.55
        if (biteStep % 2 === 0) {
          secLeft = Math.max(0, secLeft - 1)
          if (secLeft > 0) setDiningPill1F6(isVi ? `${dining1F6.dish.icon} Đang ngồi thưởng thức ${dName}... (${secLeft}s)` : `${dining1F6.dish.icon} Enjoying ${dName} at table... (${secLeft}s)`, false, null)
        }
        if (biteStep >= 8) {
          clearInterval(dining1F6.eatTimer); dining1F6.eatTimer = null
          if (me?.rig?.armR) me.rig.armR.rotation.x = 0
          // Award Free Golden Soup reward on finishing meal (so eating truly feels meaningful!)
          if (dining1F6.isSoup) {
            try {
              const r = await fetch('/api/player/surprise-event', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, eventId: 'chef_soup' }),
              }).catch(() => null)
              const d = r ? await r.json().catch(() => ({})) : {}
              if (d?.profile) applyPlayerProfile(d.profile, Boolean(d.leveledUp))
            } catch {}
            showToast(isVi ? '🍲 Ăn xong Súp Vàng! Quà định kỳ +15 XP & +15 🪙 — nhớ bưng tô trả bếp nhé!' : '🍲 Finished Golden Soup! Recurring gift +15 XP & +15 🪙 — return your empty bowl!', 4000)
          } else {
            showToast(isVi ? `✨ Đã ăn xong ${dName}! Hãy bưng tô rỗng trả lại quầy bếp nhé!` : `✨ Finished ${dName}! Return your empty bowl to the kitchen counter!`, 3600)
          }
          // Swap full bowl on table for visibly EMPTY bowl!
          if (dining1F6.worldMesh?.parent) dining1F6.worldMesh.parent.remove(dining1F6.worldMesh)
          // [V26_1F7_EMPTY_BOWL_TABLETOP_POS]
          const emptyBowl = build3DTrayMesh1F6(dining1F6.dish, true)
          emptyBowl.position.set(tbl.bowlX, tbl.bowlY, tbl.bowlZ)
          if (f1) f1.add(emptyBowl)
          dining1F6.worldMesh = emptyBowl
          dining1F6.stage = 'returning_bowl'
          try { playDingDong([659, 880]) } catch {}
          setDiningPill1F6(
            isVi ? '🥣 Bưng tô rỗng trả lại quầy bếp →' : '🥣 Return empty bowl to kitchen →',
            true,
            step5ReturnBowlToKitchen1F6
          )
        }
      }, 500)
    })
  }

  function step5ReturnBowlToKitchen1F6() {
    if (!dining1F6 || dining1F6.stage !== 'returning_bowl') return
    const isVi = uiLang === 'vi'
    // [V26_1F7_STAND_UP_ON_RETURN] Release seated lock & stand up cleanly!
    window.__v261f7SeatedLock = null
    if (me?.rig?.legL) me.rig.legL.rotation.x = 0
    if (me?.rig?.legR) me.rig.legR.rotation.x = 0
    if (me?.group) me.group.position.y = 0
    if (dining1F6.worldMesh?.parent) dining1F6.worldMesh.parent.remove(dining1F6.worldMesh)
    dining1F6.worldMesh = null
    attachTrayToHands1F6(dining1F6.dish, true)
    setDiningPill1F6(isVi ? '🚶 Đang bưng tô trả bếp...' : '🚶 Returning empty bowl...', false, null)
    moveAvatarSmoothThen1F6(KITCHEN_RETURN_1F6.x, KITCHEN_RETURN_1F6.z, 0, 42.0, () => {
      // Empty bowl disappears cleanly at kitchen counter! ZERO leftover dishes!
      clearDiningObjects1F6()
      try { playDingDong([587, 784, 1046]) } catch {}
      if (world?.chefNpc && typeof showAvatarShout === 'function') {
        showAvatarShout(world.chefNpc, isVi ? '🙏 Cảm ơn bạn đã trả tô sạch sẽ!' : '🙏 Thanks for returning your bowl!', '', 3800)
      }
      showToast(isVi ? '✨ Đã trả tô rỗng tại quầy bếp! Hẹn gặp lại ở Căn Tin nhé!' : '✨ Empty bowl returned to the kitchen! See you again at the Canteen!', 3400)
    })
  }

  function beginCozyDiningLifecycle1F6(dish, isSoup = false) {
    const isVi = uiLang === 'vi', dName = isVi ? dish.nameVi : dish.nameEn
    clearDiningObjects1F6()
    dining1F6 = { dish: { ...dish, isSoup }, isSoup, stage: 'preparing', worldMesh: null, handMesh: null, table: null, eatTimer: null }
    if (world?.chefNpc) {
      if (typeof showAvatarShout === 'function') showAvatarShout(world.chefNpc, isVi ? `👨‍🍳 Đang múc ${dName} (3s)...` : `👨‍🍳 Plating ${dName} (3s)...`, '', 3000)
      if (world.chefNpc.rig?.armR) { world.chefNpc.rig.armR.rotation.x = -0.9; setTimeout(() => { if (world.chefNpc.rig?.armR) world.chefNpc.rig.armR.rotation.x = 0 }, 2400) }
    }
    setDiningPill1F6(isVi ? `👨‍🍳 Đầu bếp Sunny đang chuẩn bị ${dName}...` : `👨‍🍳 Chef Sunny is preparing ${dName}...`, false, null)
    setTimeout(() => {
      if (!dining1F6) return
      const f1 = world?.floor1Group || scene?.children?.[0]
      // [V26_1F7_COUNTER_TRAY_REAL_POS] Place ready tray directly on real Box3 counter top
      const cSpot = typeof window.getRealCanteenCounterSpot1F7 === 'function' ? window.getRealCanteenCounterSpot1F7() : { x: 0, y: 1.05, z: 40.4 }
      const counterTray = build3DTrayMesh1F6(dining1F6.dish, false)
      counterTray.position.set(cSpot.x, cSpot.y + 0.03, cSpot.z)
      if (f1) f1.add(counterTray)
      dining1F6.worldMesh = counterTray
      dining1F6.stage = 'ready_at_counter'
      try { playDingDong([587, 784, 987]) } catch {}
      if (world?.chefNpc && typeof showAvatarShout === 'function') {
        showAvatarShout(world.chefNpc, isVi ? `🔔 ${dName} xong rồi! Ra quầy lấy khay nhé!` : `🔔 ${dName} is ready at the counter!`, '', 4000)
      }
      setDiningPill1F6(
        isVi ? `${dish.icon} Lấy khay ${dName} tại quầy →` : `${dish.icon} Pick up ${dName} at counter →`,
        true,
        step2PickupAtCounter1F6
      )
    }, 2500)
  }

  // Override 1F4 order function so ordered dishes run the FULL 5-stage cozy lifecycle!
  window.startRealCanteenOrder1F4 = async function (dish, peer = null) {
    const isVi = uiLang === 'vi', dName = isVi ? dish.nameVi : dish.nameEn
    const r = await fetch('/api/canteen/order-eat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, dishId: dish.id, dishName: dName, costCoins: dish.price, xpGain: dish.xpGain || 8, treatTargetId: peer?.id || '' }),
    }).catch(() => null)
    const res = r ? await r.json().catch(() => ({})) : {}
    if (!r || !r.ok) {
      showToast(isVi ? `🔒 Chưa đủ Xu (hiện có ${Number(res.coins ?? playerProfile?.coins ?? 0)} 🪙, cần ${dish.price} 🪙)!` : `🔒 Not enough Coins (have ${Number(res.coins ?? playerProfile?.coins ?? 0)} 🪙, need ${dish.price} 🪙)!`, 3400)
      return false
    }
    if (res.profile) {
      applyPlayerProfile(res.profile, Boolean(res.leveledUp))
      const cEl = document.getElementById('hud-coins')
      if (cEl) cEl.textContent = `🪙 ${Number(res.profile.coins || 0)}`
    }
    if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
    try { playDingDong([523, 659]) } catch {}
    showToast(isVi ? `🪙 -${dish.price} Xu (còn ${Number(res.newCoins ?? 0)} 🪙) · Đầu bếp Sunny đang làm ${dName}!` : `🪙 -${dish.price} Coins (${Number(res.newCoins ?? 0)} left) · Chef Sunny is cooking ${dName}!`, 2800)
    beginCozyDiningLifecycle1F6(dish, false)
    return true
  }

  // Expose Free Golden Soup full 5-stage cozy lifecycle!
  window.startGoldenSoupLifecycle1F6 = function () {
    if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
    beginCozyDiningLifecycle1F6({ id: 'golden_soup', icon: '🍲', nameEn: 'Golden Soup', nameVi: 'Súp Vàng', price: 0, xpGain: 15 }, true)
  }

  // Allow clicking the 3D bowl directly on counter or table to advance the current stage!
  const _trayRay1F6 = new THREE.Raycaster(), _trayPtr1F6 = new THREE.Vector2(), _wrap1F6 = document.getElementById('canvas-wrap')
  let _tDownX = 0, _tDownY = 0
  if (_wrap1F6) {
    _wrap1F6.addEventListener('pointerdown', (e) => { _tDownX = e.clientX; _tDownY = e.clientY }, true)
    _wrap1F6.addEventListener('pointerup', (e) => {
      if (!dining1F6?.worldMesh || Math.hypot(e.clientX - _tDownX, e.clientY - _tDownY) > 8 || !camera) return
      const rect = _wrap1F6.getBoundingClientRect()
      _trayPtr1F6.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      _trayPtr1F6.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      _trayRay1F6.setFromCamera(_trayPtr1F6, camera)
      // [V26_1F8_NO_STOP_PROP_1F6] Let pointerup reach camCtrl cleanly
      if (_trayRay1F6.intersectObject(dining1F6.worldMesh, true).length) {
        setTimeout(() => { try { clickTarget = null } catch {} }, 0)
        if (dining1F6.stage === 'ready_at_counter') step2PickupAtCounter1F6()
        else if (dining1F6.stage === 'returning_bowl') step5ReturnBowlToKitchen1F6()
      }
    }, true)
  }

  const _prevLang1F6 = applyUiLanguage
  applyUiLanguage = function (newLang) { _prevLang1F6(newLang); syncMapToggleLabel1F6(); setTimeout(dedupAndLocalizeJoinCards1F6, 40) }
})()

// [V26_1F7_FINAL_POLISH]
;(function initV261F7FinalPolish() {
  // -------------------------------------------------------------------------
  // 1) DYNAMIC CANTEEN TABLE, STOOL, COUNTER & GLASS BOX3 DISCOVERY (100% REAL COORDINATES!)
  // -------------------------------------------------------------------------
  let discoveredTables1F7 = []   // [{ tx, tz, topY, sx, sz, stoolTopY }]
  let discoveredCounterTop1F7 = { x: 0.0, y: 1.05, z: 40.4 }
  let canteenSolidBoxes1F7 = []  // THREE.Box3[] of glass partitions & counter
  let overheadSignMeshes1F7 = [] // [{ mesh, origOpacity, origTransparent, box }]

  function scanFloor1Geometry1F7() {
    const f1 = world?.floor1Group || scene?.children?.[0]
    if (!f1) return
    f1.updateMatrixWorld(true)
    const tables = [], stools = [], glassBoxes = [], overheadSigns = []
    const tmpBox = new THREE.Box3(), tmpSize = new THREE.Vector3(), tmpCenter = new THREE.Vector3()

    f1.traverse((o) => {
      if (!o?.isMesh || !o.geometry || o.userData?.isCharacterRoot) return
      if (o.name?.startsWith('walkable-')) return
      tmpBox.setFromObject(o)
      if (tmpBox.isEmpty()) return
      tmpBox.getSize(tmpSize)
      tmpBox.getCenter(tmpCenter)

      // A) Overhead hanging signs / archways (like ER Ward red sign at y >= 1.9, z: 6..20)
      // [V26_1F8_EARLY_SIGN_SCAN] Detect full ER Ward overhead arch/sign across lobby & hallway
      if (tmpBox.min.y >= 1.35 && tmpBox.max.y <= 9.0 && tmpCenter.z >= 1.0 && tmpCenter.z <= 26.0 && Math.abs(tmpCenter.x) <= 16.0 && Math.max(tmpSize.x, tmpSize.z) >= 1.3) {
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        mats.forEach((m) => {
          if (m && !m.userData?._v261f7Tracked) {
            m.userData = { ...(m.userData || {}), _v261f7Tracked: true, origOpacity: m.opacity ?? 1, origTrans: Boolean(m.transparent) }
          }
        })
        overheadSigns.push({ mesh: o, box: tmpBox.clone(), center: tmpCenter.clone() })
      }

      // B) Canteen area meshes (z: 25..44, |x| <= 14)
      if (tmpCenter.z >= 25.0 && tmpCenter.z <= 44.5 && Math.abs(tmpCenter.x) <= 14.0) {
        const gType = o.geometry.type || ''
        // Round tabletop: cylinder with diameter 1.1..3.0, thin height 0.04..0.35, top at y 0.65..1.18
        if (gType.includes('Cylinder') && tmpSize.x >= 1.1 && tmpSize.x <= 3.2 && tmpSize.y <= 0.35 && tmpBox.max.y >= 0.65 && tmpBox.max.y <= 1.18 && tmpCenter.z < 39.2) {
          tables.push({ tx: tmpCenter.x, tz: tmpCenter.z, topY: tmpBox.max.y, r: tmpSize.x * 0.5 })
        }
        // Orange stool / seat cube next to tables: width 0.32..0.85, top y 0.25..0.68
        if (gType.includes('Box') && tmpSize.x >= 0.30 && tmpSize.x <= 0.90 && tmpSize.z >= 0.30 && tmpSize.z <= 0.90 && tmpBox.max.y >= 0.25 && tmpBox.max.y <= 0.68 && tmpCenter.z >= 28.0 && tmpCenter.z < 39.2) {
          stools.push({ sx: tmpCenter.x, sz: tmpCenter.z, topY: tmpBox.max.y })
        }
        // Kitchen service counter top (wide box around z 39.2..42.4, top y 0.85..1.35)
        if (gType.includes('Box') && tmpSize.x >= 4.0 && tmpCenter.z >= 39.2 && tmpCenter.z <= 42.6 && tmpBox.max.y >= 0.85 && tmpBox.max.y <= 1.38) {
          discoveredCounterTop1F7 = { x: Math.max(-2.5, Math.min(2.5, tmpCenter.x)), y: tmpBox.max.y, z: Math.max(tmpBox.min.z + 0.35, Math.min(tmpBox.max.z - 0.35, tmpCenter.z)) }
          glassBoxes.push(tmpBox.clone().expandByScalar(0.35))
        }
        // Transparent glass walls/sneeze guards in Canteen (both EN & VI!)
        const mat = Array.isArray(o.material) ? o.material[0] : o.material
        const isGlass = Boolean(mat && (mat.transparent && Number(mat.opacity ?? 1) < 0.92))
        // [V26_1F8_OPEN_CANTEEN_DOORWAY_GLASS] Ignore overhead glass transoms (min.y >= 1.15) & NEVER block open center doorway (|x| <= 2.9, z < 38)!
        const blocksOpenDoor = tmpBox.min.x < 2.9 && tmpBox.max.x > -2.9 && tmpCenter.z < 38.2
        if (isGlass && tmpBox.min.y < 1.15 && tmpBox.max.y >= 0.9 && !blocksOpenDoor && (tmpSize.x >= 1.5 || tmpSize.z >= 1.5)) {
          glassBoxes.push(tmpBox.clone().expandByScalar(0.30))
        }
      }
    })

    // Pair each real table with its closest real stool (or fallback offset 1.15m on south side)
    discoveredTables1F7 = tables.map((t) => {
      let bestStool = null, bestD = 2.6
      for (const s of stools) {
        const d = Math.hypot(s.sx - t.tx, s.sz - t.tz)
        if (d > 0.45 && d < bestD) { bestD = d; bestStool = s }
      }
      return bestStool
        ? { tx: t.tx, tz: t.tz, topY: t.topY, r: t.r, sx: bestStool.sx, sz: bestStool.sz, stoolTopY: bestStool.topY }
        : { tx: t.tx, tz: t.tz, topY: t.topY, r: t.r, sx: t.tx, sz: t.tz - (t.r + 0.55), stoolTopY: 0.45 }
    })
    canteenSolidBoxes1F7 = glassBoxes
    overheadSignMeshes1F7 = overheadSigns
    window.__v261f7CanteenTables = discoveredTables1F7
    window.__v261f7CounterTop = discoveredCounterTop1F7
  }
  // [V26_1F8_FAST_BOOT_SCAN] Run immediately at 150ms so ER Ward sign fades on initial spawn!
  setTimeout(scanFloor1Geometry1F7, 150)
  setTimeout(scanFloor1Geometry1F7, 850)
  setTimeout(scanFloor1Geometry1F7, 2200)

  // Expose exact table/counter lookup to 1F6 dining lifecycle!
  window.getBestRealCanteenSeat1F7 = function () {
    if (!discoveredTables1F7.length) scanFloor1Geometry1F7()
    const mx = me?.group?.position?.x ?? 0, mz = me?.group?.position?.z ?? 37.5
    if (discoveredTables1F7.length) {
      let best = discoveredTables1F7[0], bestD = 999
      for (const t of discoveredTables1F7) {
        const d = Math.hypot(t.sx - mx, t.sz - mz)
        if (d < bestD) { bestD = d; best = t }
      }
      // Compute bowl position ON TOP of table surface, shifted 42% toward the seated player!
      const dx = best.sx - best.tx, dz = best.sz - best.tz
      const len = Math.max(0.01, Math.hypot(dx, dz))
      const edgeOff = Math.min(best.r * 0.55, 0.52)
      return {
        tx: best.tx, tz: best.tz,
        bowlX: best.tx + (dx / len) * edgeOff,
        bowlY: best.topY + 0.03,
        bowlZ: best.tz + (dz / len) * edgeOff,
        sx: best.sx, sz: best.sz,
        // [V26_1F8_TRUE_SEATED_HEIGHT] Seat torso snugly onto stool top (never standing on top of stool!)
        seatY: Math.max(-0.34, Math.min(-0.14, best.stoolTopY - 0.64)),
      }
    }
    return { tx: 3.5, tz: 35.8, bowlX: 3.5, bowlY: 0.90, bowlZ: 35.35, sx: 3.5, sz: 34.6, seatY: -0.14 }
  }
  window.getRealCanteenCounterSpot1F7 = function () {
    if (!discoveredTables1F7.length) scanFloor1Geometry1F7()
    return discoveredCounterTop1F7
  }

  // -------------------------------------------------------------------------
  // 2) 60FPS TRUE SEATED POSTURE LOCK + GLASS COLLISION (BOTH EN & VI) + 10Hz ER SIGN AUTO-FADE
  // -------------------------------------------------------------------------
  let _lastSignFadeMs1F7 = 0
  let _queuedFinalClick1F7 = null
  const _signRay1F7 = new THREE.Raycaster(), _signHead1F7 = new THREE.Vector3(), _signDir1F7 = new THREE.Vector3()

  function tick1F7PostureGlassAndSigns(nowMs) {
    // A) Hold true seated posture on stool during eating so locomotion loop CANNOT stand avatar up!
    const seatLock = window.__v261f7SeatedLock
    if (seatLock && me?.group) {
      me.group.position.set(seatLock.sx, seatLock.seatY, seatLock.sz)
      me.group.rotation.y = Math.atan2(seatLock.tx - seatLock.sx, seatLock.tz - seatLock.sz)
      if (me.rig?.legL) me.rig.legL.rotation.x = -1.35
      if (me.rig?.legR) me.rig.legR.rotation.x = -1.35
      try { clickTarget = null } catch {}
    }

    // B) Language-independent 60fps Canteen glass & counter collision clamp (fixes VI walking through glass!)
    if (currentFloor === 1 && me?.group && !seatLock) {
      const p = me.group.position
      // Hard counter line fallback (front of counter at z <= 38.45)
      if (Math.abs(p.x) <= 9.8 && p.z > 38.55 && p.z < 44.8) {
        p.z = 38.45
        try { if (clickTarget && clickTarget.z > 38.5) clickTarget = null } catch {}
      }
      // [V26_1F8_DOORWAY_CORRIDOR_EXEMPT] Center doorway (|x| <= 2.6, z < 38.3) is ALWAYS passable!
      const inOpenDoorway1F8 = Math.abs(p.x) <= 2.6 && p.z >= 24.5 && p.z <= 38.3
      for (let i = 0; !inOpenDoorway1F8 && i < canteenSolidBoxes1F7.length; i++) {
        const b = canteenSolidBoxes1F7[i]
        if (p.x >= b.min.x && p.x <= b.max.x && p.z >= b.min.z && p.z <= b.max.z) {
          const dMinZ = Math.abs(p.z - b.min.z), dMaxZ = Math.abs(b.max.z - p.z)
          const dMinX = Math.abs(p.x - b.min.x), dMaxX = Math.abs(b.max.x - p.x)
          const m = Math.min(dMinZ, dMaxZ, dMinX, dMaxX)
          if (m === dMinZ) p.z = b.min.z - 0.08
          else if (m === dMaxZ) p.z = b.max.z + 0.08
          else if (m === dMinX) p.x = b.min.x - 0.08
          else p.x = b.max.x + 0.08
        }
      }
      // 2-segment Canteen doorway waypoint router: if clickTarget crosses glass divider (z~27.5, |x|>2.2), route via open center doorway (0, 27.6)!
      if (typeof clickTarget !== 'undefined' && clickTarget) {
        const curSide = p.z < 27.5 ? -1 : p.z > 28.6 ? 1 : 0
        const tgtSide = clickTarget.z < 27.0 ? -1 : clickTarget.z > 29.0 ? 1 : 0
        if (curSide !== 0 && tgtSide !== 0 && curSide !== tgtSide && (Math.abs(p.x) > 2.4 || Math.abs(clickTarget.x) > 2.4) && !_queuedFinalClick1F7) {
          _queuedFinalClick1F7 = { x: clickTarget.x, z: clickTarget.z }
          clickTarget.set(0, 0, curSide < 0 ? 27.2 : 28.8)
        }
        if (_queuedFinalClick1F7 && Math.hypot(p.x, p.z - 28.0) < 2.2) {
          const fin = _queuedFinalClick1F7; _queuedFinalClick1F7 = null
          clickTarget.set(fin.x, 0, fin.z)
        }
      } else {
        _queuedFinalClick1F7 = null
      }
    }

    // [V26_1F17_KILL_1F7_SIGN_FIGHT] Disabled competing 1F7 sign-fade loop (consolidated into single 1F9/1F17 hysteresis controller -> ZERO sign glitch!)
    if (false && nowMs - _lastSignFadeMs1F7 >= 100 && currentFloor === 1 && camera && me?.group && overheadSignMeshes1F7.length) {
      _lastSignFadeMs1F7 = nowMs
      _signHead1F7.set(me.group.position.x, 1.55, me.group.position.z)
      _signDir1F7.subVectors(camera.position, _signHead1F7)
      const camDist = _signDir1F7.length()
      const hasRay = camDist > 0.5
      if (hasRay) { _signDir1F7.normalize(); _signRay1F7.set(_signHead1F7, _signDir1F7); _signRay1F7.far = camDist }
      for (let i = 0; i < overheadSignMeshes1F7.length; i++) {
        const s = overheadSignMeshes1F7[i]
        const nearCam = camera.position.distanceTo(s.center) < 4.5
        const blocksView = hasRay && _signRay1F7.ray.intersectsBox(s.box)
        const shouldFade = nearCam || blocksView
        const mats = Array.isArray(s.mesh.material) ? s.mesh.material : [s.mesh.material]
        mats.forEach((m) => {
          if (!m) return
          const targetOp = shouldFade ? 0.14 : (m.userData?.origOpacity ?? 1)
          if (Math.abs((m.opacity ?? 1) - targetOp) > 0.02) {
            m.transparent = shouldFade ? true : Boolean(m.userData?.origTrans)
            m.opacity = targetOp
            m.needsUpdate = true
          }
        })
      }
    }
    requestAnimationFrame(tick1F7PostureGlassAndSigns)
  }
  requestAnimationFrame(tick1F7PostureGlassAndSigns)

  // [V26_1F11_NO_BOOT_CAM_JUMP] Removed double delayed boot camera snaps (root cause of startup zoom jump flicker!)

  // -------------------------------------------------------------------------
  // 3) EXHAUSTIVE VI TRANSLATOR FOR SHOP, GUIDE, ACCOUNT & ALL MODALS (MutationObserver)
  // -------------------------------------------------------------------------
  // [V26_1F8_SAFE_VI_DICT] Strict word-boundary & idempotent dictionary (zero "Phòng Phòng Gym" or substring corruption!)
  const VI_DICT_1F7 = [
    [/Phòng\s+Phòng\s+Gym/gi, 'Phòng Gym'],
    [/\bSunnyCare\s+Shop\b/gi, 'Cửa Hàng SunnyCare'],
    [/\bPlayer\s+Guide\b/gi, 'Hướng Dẫn Người Chơi'],
    [/\bHospital\s+Guide\b/gi, 'Hướng Dẫn Bệnh Viện'],
    [/\bQuick\s+Guide\b/gi, 'Hướng Dẫn Nhanh'],
    [/\bHow\s+to\s+Play\b/gi, 'Cách Chơi'],
    [/\bLevel\s+Milestones?\b/gi, 'Mốc Thăng Cấp'],
    [/\bDaily\s+Quests?\b/gi, 'Nhiệm Vụ Hôm Nay'],
    [/\bQuick\s+Teleport\b/gi, 'Đi Nhanh'],
    [/\bBlood\s+Lab\b/gi, 'Xét Nghiệm Máu'],
    [/\bLab\s+Diagnostics?\b/gi, 'Khu Xét Nghiệm'],
    [/\bPet\s+Sanctuary\b/gi, 'Khu Thú Cưng'],
    [/\bRescue\s+Pets?\b/gi, 'Thú Cưng Cứu Hộ'],
    [/\bPrayer\s+Chapel\b/gi, 'Nhà Nguyện'],
    [/\bER\s+Ward\b/gi, 'Phòng Cấp Cứu'],
    [/\bMain\s+Lobby\b/gi, 'Sảnh Chính'],
    [/\bReception\s+Desk\b/gi, 'Quầy Lễ Tân'],
    [/\bSurgery\s+Center\b/gi, 'Phòng Phẫu Thuật'],
    [/\bInternal\s+Medicine\b/gi, 'Nội Khoa Tổng Quát'],
    [/\bSnack\s+Bar\b/gi, 'Quầy Nước'],
    [/\bDoctor\s+Coat\b/gi, 'Áo Blouse Bác Sĩ'],
    [/\bPatient\s+Uniform\b/gi, 'Đồng Phục Bệnh Nhân'],
    [/\bFruit\s+Candy\b/gi, 'Kẹo Trái Cây'],
    [/\bBathhouse\b/gi, 'Nhà Tắm Thư Giãn'],
    [/\bRestroom\b/gi, 'Nhà Vệ Sinh'],
    [/\bCanteen\b/gi, 'Căn Tin'],
    [/\bCinema\b/gi, 'Rạp Phim'],
    [/\bDestinations?\b/gi, 'Điểm Đến'],
    [/\bEquipped\b/gi, 'Đang Mặc'],
    [/\bOwned\b/gi, 'Đã Có'],
    [/\bEquip\b/gi, 'Mặc Ngay'],
    [/\bUnlock\b/gi, 'Mở Khóa'],
    [/\bTeleport\b/gi, 'Đi Tới'],
    [/\bOutfits?\b/gi, 'Trang Phục'],
    [/\bAccessories\b/gi, 'Phụ Kiện'],
    [/\bItems?\b/gi, 'Vật Phẩm'],
    [/\bSnacks?\b/gi, 'Đồ Ăn Nhẹ'],
    [/\bGifts?\b/gi, 'Quà Tặng'],
    [/\bLeaderboard\b/gi, 'Bảng Xếp Hạng'],
    [/\bSettings\b/gi, 'Cài Đặt'],
    [/\bAccount\b/gi, 'Tài Khoản'],
    [/\bProfile\b/gi, 'Hồ Sơ'],
    [/\bReception\b/gi, 'Lễ Tân'],
    [/\bSurgery\b/gi, 'Phẫu Thuật'],
    [/\bChapel\b/gi, 'Nhà Nguyện'],
    [/\bLobby\b/gi, 'Sảnh Chính'],
    [/(?<!Phòng\s)\bGym\b/g, 'Phòng Gym'],
    [/\bShop\b/gi, 'Cửa Hàng'],
    [/\bGuide\b/gi, 'Hướng Dẫn'],
    [/\bBuy\b/gi, 'Mua'],
    [/\bCoins?\b/gi, 'Xu'],
    [/\bFree\b/gi, 'Miễn Phí'],
    [/^\s*Close\s*$/i, 'Đóng'],
    [/^\s*Dismiss\s*$/i, 'Ẩn'],
    [/^\s*Use\s*$/i, 'Dùng'],
  ]

  function translateOpenModalsToVi1F7() {
    if (uiLang !== 'vi') return
    document.querySelectorAll('.modal-backdrop:not(.hidden), .drawer:not(.hidden), #guide-drawer:not(.hidden), #modal-market-v19:not(.hidden), #modal-guide:not(.hidden), #modal-manual:not(.hidden)').forEach((container) => {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
      let node
      while ((node = walker.nextNode())) {
        const raw = node.nodeValue || ''
        if (!raw.trim() || raw.length > 140) continue
        let nxt = raw
        for (const [pat, rep] of VI_DICT_1F7) nxt = nxt.replace(pat, rep)
        if (nxt !== raw) node.nodeValue = nxt
      }
    })
  }
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => { if (uiLang === 'vi') translateOpenModalsToVi1F7() }).observe(document.body, {
      attributes: true, attributeFilter: ['class'], subtree: true, childList: true,
    })
  }
  setInterval(translateOpenModalsToVi1F7, 900)

  // Helper: format real countdown until next Golden Soup batch (2m cycle, first 45s active -> 75s wait)
  window.getNextSoupWaitText1F7 = function (isVi) {
    const inCyc = Math.floor(Date.now() / 1000) % 120
    // [V26_1F8_SOUP_WAIT_75S]
    const wait = inCyc < 75 ? 0 : (120 - inCyc)
    if (wait <= 0) return ''
    const m = Math.floor(wait / 60), s = wait % 60
    return isVi ? `${m > 0 ? m + 'p ' : ''}${s}s` : `${m > 0 ? m + 'm ' : ''}${s}s`
  }
})()

// [V26_1F8_PLAYER_PRIORITY_CONTROLLER]
;(function initV261F8PlayerPriority() {
  // -------------------------------------------------------------------------
  // 1) GLOBAL CAMERA DRAG-RELEASE GUARD (Logan 21:06 CET — releasing mouse ALWAYS stops rotation!)
  // -------------------------------------------------------------------------
  function forceEndCameraDrag1F8() {
    try {
      if (camCtrl?.state) {
        for (const k of ['dragging', 'isDragging', 'rotating', 'isRotating', 'pointerDown', 'mouseDown', 'rightDown']) {
          if (k in camCtrl.state) camCtrl.state[k] = false
        }
        if ('activePointerId' in camCtrl.state) camCtrl.state.activePointerId = null
      }
      if (typeof camCtrl?.endDrag === 'function') camCtrl.endDrag()
    } catch {}
  }
  ;['pointerup', 'mouseup', 'pointercancel', 'blur', 'contextmenu'].forEach((ev) => {
    window.addEventListener(ev, forceEndCameraDrag1F8, true)
  })
  document.addEventListener('mouseleave', forceEndCameraDrag1F8, true)
  // Self-heal if mouse button was released outside browser window and user moves mouse back in
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && e.buttons === 0 && (camCtrl?.state?.dragging || camCtrl?.state?.isDragging || camCtrl?.state?.pointerDown)) {
      forceEndCameraDrag1F8()
      try {
        const cv = document.querySelector('#canvas-wrap canvas') || document.getElementById('canvas-wrap')
        cv?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: e.pointerId || 1, clientX: e.clientX, clientY: e.clientY }))
      } catch {}
    }
  }, { passive: true })

  // -------------------------------------------------------------------------
  // 2) LOGAN 21:04 CET DECISION: REAL-DOCTOR NPCs WITH ABBREVIATED SURNAME + IN-GAME PROFILE CARD
  //    (e.g. "Linh Phan" -> "Dr. Linh P." / "BS. Linh P."; ZERO external link/phone/price/rating until consent!)
  // -------------------------------------------------------------------------
  function abbreviateDoctorName1F8(rawName, isVi) {
    let s = String(rawName || '').trim()
    s = s.replace(/^(?:Dr\.?|Pr\.?|BS\.?)\s+/i, '').trim()
    const parts = s.split(/\s+/).filter(Boolean)
    const prefix = isVi ? 'BS. ' : 'Dr. '
    if (parts.length <= 1) return prefix + (parts[0] || 'Doctor')
    const first = parts[0]
    const last = parts[parts.length - 1]
    // Handle French particle surnames like "d'Arailh" -> "d'A."
    let abbr = last[0].toUpperCase() + '.'
    if (/^[dl]'[A-Za-z]/i.test(last)) abbr = last.slice(0, 3) + '.'
    else if (parts.length >= 3 && /^(de|du|la|le|el|al|van|von)$/i.test(parts[parts.length - 2])) {
      abbr = parts[parts.length - 2] + ' ' + last[0].toUpperCase() + '.'
    }
    return `${prefix}${first} ${abbr}`
  }
  window.abbreviateDoctorName1F8 = abbreviateDoctorName1F8

  // Collect & normalize ALL real-doctor avatars so EVERY Surgery & Clinic doctor has a visible abbreviated nameplate & clickable in-game profile!
  const docAvatarEntries1F8 = [] // { doc, av, floor }
  const docMeshLookup1F8 = new Map() // mesh -> doc
  const docMeshesByFloor1F8 = { 1: [], 2: [], 3: [], 4: [] }

  function registerRealDoctorAvatars1F8() {
    if (typeof DOCTOR_NPC_ROSTER_V2 === 'undefined' || !Array.isArray(DOCTOR_NPC_ROSTER_V2)) return
    const byId = new Map(DOCTOR_NPC_ROSTER_V2.map((d) => [String(d.id), d]))
    const byNameKey = new Map()
    DOCTOR_NPC_ROSTER_V2.forEach((d) => {
      const k = String(d.name || d.display_name || '').toLowerCase().replace(/^dr\.?\s*/i, '').trim()
      if (k) byNameKey.set(k, d)
    })

    // Walk floor1Group & floor2Group to find all spawned real doctor avatar groups
    const floors = [
      { fl: 1, grp: world?.floor1Group || scene?.children?.[0] },
      { fl: 2, grp: world?.floor2Group || null },
    ]
    const seenGroups = new Set()
    for (const { fl, grp } of floors) {
      if (!grp) continue
      grp.traverse((o) => {
        if (!o || seenGroups.has(o)) return
        // Detect real doctor avatar group via userData or nameTag text matching roster
        let doc = null
        if (o.userData?.realDoctorId && byId.has(String(o.userData.realDoctorId))) doc = byId.get(String(o.userData.realDoctorId))
        if (!doc && o.children?.length >= 2) {
          for (const ch of o.children) {
            if (ch?.userData?.realDoctorId && byId.has(String(ch.userData.realDoctorId))) { doc = byId.get(String(ch.userData.realDoctorId)); break }
            const lk = String(ch?.userData?.lastKey || '').toLowerCase()
            if (lk) {
              for (const [nk, rd] of byNameKey.entries()) {
                const lastWord = nk.split(/\s+/).pop() || ''
                if (lastWord.length >= 3 && lk.includes(lastWord)) { doc = rd; break }
              }
              if (doc) break
            }
          }
        }
        if (!doc) return
        // Ensure we grab the avatar root group
        const rootGrp = o.isGroup ? o : (o.parent?.isGroup ? o.parent : o)
        if (seenGroups.has(rootGrp)) return
        seenGroups.add(rootGrp)

        // Find nameTag sprite inside rootGrp
        let nameSprite = null
        rootGrp.children.forEach((ch) => {
          if (ch?.isSprite && ch.position.y >= 1.5 && ch.position.y <= 2.55) nameSprite = ch
        })
        docAvatarEntries1F8.push({ doc, grp: rootGrp, nameSprite, floor: fl })
        rootGrp.traverse((m) => {
          if (m?.isMesh) {
            docMeshLookup1F8.set(m, doc)
            if (!docMeshesByFloor1F8[fl].includes(m)) docMeshesByFloor1F8[fl].push(m)
          }
        })
      })
    }
    refreshDoctorNameplates1F8()
  }

  function refreshDoctorNameplates1F8() {
    const isVi = uiLang === 'vi'
    for (const ent of docAvatarEntries1F8) {
      const abbr = abbreviateDoctorName1F8(ent.doc.name || ent.doc.display_name, isVi)
      if (ent.nameSprite) {
        ent.nameSprite.visible = true
        ent.nameSprite.userData._v261dCulledDist = false
        ent.nameSprite.userData._isDoctorNameTag1F8 = true
        // Update canvas texture cleanly with abbreviated surname!
        try {
          const fakeTag = { sprite: ent.nameSprite, lastKey: '' }
          updateSpriteText(fakeTag, `🩺 ${abbr}`, 'rgba(255,255,255,0.95)', '#0f766e')
        } catch {}
      }
    }
  }

  function openInGameDoctorProfileCard1F8(doc) {
    if (!doc) return
    const ctxCard = document.getElementById('v261f3-ctx-card')
    const titleEl = document.getElementById('v261f3-ctx-title')
    const subEl = document.getElementById('v261f3-ctx-sub')
    const bodyEl = document.getElementById('v261f3-ctx-body')
    if (!ctxCard || !titleEl || !subEl || !bodyEl) return
    const isVi = uiLang === 'vi'
    // Close any other open card/pop first -> strictly 1 card!
    ;['modal-canteen', 'modal-elevator', 'nurse-guide-card', 'player-pop-card', 'modal-player-auth', 'modal-doctor-brief-v261d3'].forEach((id) => {
      document.getElementById(id)?.classList.add('hidden')
    })

    // [V26_1F10_RICH_DOCTOR_FIELDS] Read exact camelCase fields from public/doctor_roster.js (specVi/specEn, bioVi/bioEn, exp, langs, city, room)!
    const abbrName = abbreviateDoctorName1F8(doc.name || doc.display_name, isVi)
    const isSurg = doc.room === 'surgery_room', isAnes = doc.room === 'surgery_support_anesthesia'
    const rolePrefix = isSurg ? (isVi ? '🔪 Phẫu thuật' : '🔪 Surgery') : isAnes ? (isVi ? '💉 Gây mê Hồi sức' : '💉 Anesthesiology') : (isVi ? '🩺 Chuyên khoa' : '🩺 Clinic')
    const spec = isVi ? (doc.specVi || doc.specialty_vi || doc.specEn || 'Bác sĩ chuyên khoa') : (doc.specEn || doc.specialty_en || doc.specVi || 'Specialist Physician')
    const city = doc.city || ''
    const exp = doc.exp === '15+' || doc.exp === '30' ? String(doc.exp) : ''
    const bio = isVi ? (doc.bioVi || doc.bio_vi || doc.bioEn || '') : (doc.bioEn || doc.bio_en || doc.bioVi || '')
    const hi = isVi ? (doc.highlightVi || doc.highlight_vi || '') : (doc.highlightEn || doc.highlight_en || '')
    const langs = Array.isArray(doc.langs) && doc.langs.length ? doc.langs.join(' · ') : ''
    const hasConsent = Boolean(doc.permission_status === 'approved' && doc.external_url)

    titleEl.textContent = `🩺 ${abbrName}`
    subEl.textContent = `${rolePrefix} · ${spec}`

    const chips = []
    if (city) chips.push(`📍 ${escapeHtml(city)}`)
    if (exp === '15+') chips.push(isVi ? '⭐ Hơn 15 năm kinh nghiệm' : '⭐ 15+ years experience')
    else if (exp === '30') chips.push(isVi ? '⭐ 30 năm kinh nghiệm' : '⭐ 30 years experience')
    if (langs) chips.push(`🌐 ${escapeHtml(langs)}`)
    chips.push(isVi ? '🏥 Hồ sơ trong game' : '🏥 In-Game Profile')

    bodyEl.innerHTML = `
      <div class="v261f8-doc-meta">${chips.map((c) => `<span class="v261f8-doc-chip">${c}</span>`).join('')}</div>
      ${bio ? `<div class="v261f8-doc-bio">${escapeHtml(bio)}${hi ? `<div style="margin-top:5px;color:#0f766e;font-weight:700;">• ${escapeHtml(hi)}</div>` : ''}</div>` : ''}
      <div class="v261f8-doc-note">${hasConsent ? (isVi ? 'Bác sĩ đã xác nhận liên kết hồ sơ bên ngoài.' : 'External profile link verified with doctor consent.') : (isVi ? 'Hồ sơ giới thiệu trong game · Chưa gắn liên kết, SĐT, giá hay đánh giá bên ngoài.' : 'In-game profile preview · No external links, phone, fees, or ratings shown.')}</div>
      <div class="v261f3-ctx-actions">
        <button id="v261f8-doc-checkin" type="button" class="v261f3-ctx-btn is-primary"><span>${isVi ? '🩺 Đăng Ký Khám Tại Lễ Tân' : '🩺 Check In at Reception'}</span><span>→</span></button>
        ${hasConsent ? `<a href="${escapeHtml(doc.external_url)}" target="_blank" rel="noopener noreferrer" class="v261f3-ctx-btn" style="text-decoration:none;"><span>${isVi ? '🔗 Mở Hồ Sơ Bên Ngoài' : '🔗 View External Profile'}</span><span>↗</span></a>` : ''}
      </div>
    `
    bodyEl.querySelector('#v261f8-doc-checkin')?.addEventListener('click', () => {
      if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
      if (currentFloor !== 1) switchHospitalFloor(1)
      if (typeof window.approachAndOpenCtxV261F3 === 'function') window.approachAndOpenCtxV261F3('checkin', { x: -7.5, z: -2.0 })
    })
    ctxCard.classList.remove('hidden')
    document.body.classList.add('v261f5-ctx-open', 'v261f5-card-open')
  }
  window.openInGameDoctorProfileCard1F8 = openInGameDoctorProfileCard1F8

  // Non-blocking bubble-phase click listener for real-doctor NPCs (NEVER blocks camCtrl pointerup!)
  const _docRay1F8 = new THREE.Raycaster(), _docPtr1F8 = new THREE.Vector2(), _wrap1F8 = document.getElementById('canvas-wrap')
  let _dDownX = 0, _dDownY = 0
  // [V26_1F11_DISABLE_DUP_1F8_DOC_RAY] Disabled duplicate 1F8 doctor raycaster (consolidated into guarded 1F9/1F11 raycaster)
  if (false && _wrap1F8) {
    _wrap1F8.addEventListener('pointerdown', (e) => { _dDownX = e.clientX; _dDownY = e.clientY }, false)
    _wrap1F8.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - _dDownX, e.clientY - _dDownY) > 7 || !camera) return
      const meshes = docMeshesByFloor1F8[currentFloor]
      if (!meshes?.length) return
      const rect = _wrap1F8.getBoundingClientRect()
      _docPtr1F8.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      _docPtr1F8.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      _docRay1F8.setFromCamera(_docPtr1F8, camera)
      const hits = _docRay1F8.intersectObjects(meshes, false)
      if (hits.length) {
        const doc = docMeshLookup1F8.get(hits[0].object)
        if (doc) {
          try { clickTarget = null } catch {}
          openInGameDoctorProfileCard1F8(doc)
        }
      }
    }, false)
  }

  // [V26_1F11_KILL_1F8_TAG_FIGHT] Removed competing 1F8 nameplate painter & 600ms visibility interval (fixes BS. Kadia S. doubling/flicker!)

  // -------------------------------------------------------------------------
  // 3) SMOOTH ER-TO-CANTEEN DOORWAY WALK FOR SOUP HINT & CHEF CLICKS (Logan 21:00 CET!)
  // -------------------------------------------------------------------------
  function walkCleanlyToChefSunny1F8() {
    if (!me?.group) return
    if (currentFloor !== 1) switchHospitalFloor(1)
    try { clickTarget = null } catch {}
    const mx = me.group.position.x, mz = me.group.position.z
    // Already inside Canteen -> open card immediately!
    if (mz >= 29.0 && Math.abs(mx) <= 13.5) {
      if (typeof window.openWorldCtxCardV261F3 === 'function') window.openWorldCtxCardV261F3('chef_sunny', 'layer1', {})
      return
    }
    // Smooth 2-waypoint route via open Canteen center doorway (0, 28.0) -> (0, 37.4) so NEVER blocked by ER beds or glass!
    const wps = [{ x: 0.0, z: 27.6 }, { x: 0.0, z: 37.4 }]
    let idx = 0
    function nextLeg() {
      if (!me?.group || idx >= wps.length) {
        if (typeof window.resetCameraStandardV261E === 'function') window.resetCameraStandardV261E()
        if (typeof window.openWorldCtxCardV261F3 === 'function') window.openWorldCtxCardV261F3('chef_sunny', 'layer1', {})
        return
      }
      const tgt = wps[idx++]
      const sx = me.group.position.x, sz = me.group.position.z
      const dist = Math.hypot(tgt.x - sx, tgt.z - sz)
      const dur = Math.min(850, Math.max(260, dist * 55)), t0 = performance.now()
      me.group.rotation.y = Math.atan2(tgt.x - sx, tgt.z - sz)
      function step(now) {
        const p = Math.min(1, (now - t0) / dur)
        const ease = 1 - Math.pow(1 - p, 2)
        me.group.position.set(sx + (tgt.x - sx) * ease, 0, sz + (tgt.z - sz) * ease)
        if (p < 1) requestAnimationFrame(step)
        else nextLeg()
      }
      requestAnimationFrame(step)
    }
    nextLeg()
  }
  window.walkCleanlyToChefSunny1F8 = walkCleanlyToChefSunny1F8

  // Hook Hint Pill directly so clicking Golden Soup hint from ER Ward ALWAYS walks through open doorway into Canteen!
  const hpEl1F8 = document.getElementById('v261f3-hint-pill')
  if (hpEl1F8) {
    hpEl1F8.onclick = () => {
      if (hpEl1F8.dataset.hintTarget === 'chef_sunny') walkCleanlyToChefSunny1F8()
      else if (typeof window.approachAndOpenCtxV261F3 === 'function') window.approachAndOpenCtxV261F3('checkin', { x: -7.5, z: -2.0 })
    }
  }

  // -------------------------------------------------------------------------
  // 4) NEWBORN/MATERNITY CONTEXT GUARD + SUPPRESS "+0 XP / +0 Coins" TOASTS (Logan 21:01 CET)
  // -------------------------------------------------------------------------
  if (typeof handleInteract === 'function') {
    const _prevHI1F8 = handleInteract
    handleInteract = function (kind, deptId, extra) {
      if (kind === 'chef_sunny' || kind === 'canteen') {
        const mz = me?.group?.position?.z ?? 0
        if (mz < 29.0) { walkCleanlyToChefSunny1F8(); return }
      }
      if (typeof kind === 'string' && /(maternity|newborn|deliver|birth|obstetric)/i.test(kind)) {
        const ctxCard = document.getElementById('v261f3-ctx-card')
        const titleEl = document.getElementById('v261f3-ctx-title')
        const subEl = document.getElementById('v261f3-ctx-sub')
        const bodyEl = document.getElementById('v261f3-ctx-body')
        if (ctxCard && titleEl && subEl && bodyEl) {
          ;['player-pop-card', 'modal-canteen', 'modal-elevator', 'nurse-guide-card'].forEach((id) => document.getElementById(id)?.classList.add('hidden'))
          const isVi = uiLang === 'vi'
          titleEl.textContent = isVi ? '👶 Phòng Hộ Sinh & Sơ Sinh' : '👶 Maternity & Newborn Room'
          subEl.textContent = isVi ? 'Khu chăm sóc mẹ và bé tại SunnyCare' : 'SunnyCare mother & newborn care suite'
          bodyEl.innerHTML = `<div class="v261f3-ctx-actions">
            <button id="v261f8-mat-tour" type="button" class="v261f3-ctx-btn is-primary"><span>${isVi ? '👶 Tham quan phòng sơ sinh' : '👶 Look around newborn room'}</span><span>→</span></button>
            <button id="v261f8-mat-lobby" type="button" class="v261f3-ctx-btn"><span>${isVi ? '🚶 Quay lại Sảnh Chính' : '🚶 Return to Main Lobby'}</span></button>
          </div>`
          bodyEl.querySelector('#v261f8-mat-tour').onclick = () => {
            if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
            showToast(isVi ? '👶 Các bé sơ sinh đang ngủ ngoan dưới sự chăm sóc của đội ngũ sản khoa!' : '👶 The newborns are resting peacefully with the maternity team!', 3400)
          }
          bodyEl.querySelector('#v261f8-mat-lobby').onclick = () => {
            if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
            warpPlayerTo(0.4, 5.5, Math.PI)
          }
          ctxCard.classList.remove('hidden')
          document.body.classList.add('v261f5-ctx-open', 'v261f5-card-open')
          return
        }
      }
      return _prevHI1F8.apply(this, arguments)
    }
  }

  // Suppress any bogus celebratory toast giving +0 XP and +0 Coins
  const _prevToast1F8 = showToast
  showToast = function (msg, ms = 3400) {
    const s = String(msg || '')
    if (/\+0\s*XP/i.test(s) && (/\+0\s*(?:🪙|Xu|Coin)/i.test(s) || /đỡ đẻ|deliver/i.test(s))) return
    return _prevToast1F8(s, ms)
  }

  const _prevLang1F8 = applyUiLanguage
  applyUiLanguage = function (newLang) {
    _prevLang1F8(newLang)
    setTimeout(refreshDoctorNameplates1F8, 60)
  }
})()

// [V26_1F9_FINAL_CLOSURE_CONTROLLER]
;(function initV261F9FinalClosure() {
  // -------------------------------------------------------------------------
  // 1) REAL-DOCTOR ABBREVIATED NAMEPLATES & DIRECT CLICK-TO-PROFILE (ALL 37 DOCTORS ON 1F & 2F!)
  // -------------------------------------------------------------------------
  function formatAbbrDoc1F9(rawName, isVi) {
    if (typeof window.abbreviateDoctorName1F8 === 'function') return window.abbreviateDoctorName1F8(rawName, isVi)
    let s = String(rawName || '').trim().replace(/^(?:Dr\.?|Pr\.?|BS\.?)\s+/i, '').trim()
    const parts = s.split(/\s+/).filter(Boolean)
    const pfx = isVi ? 'BS. ' : 'Dr. '
    if (parts.length <= 1) return pfx + (parts[0] || 'Doctor')
    const last = parts[parts.length - 1]
    const abbr = /^[dl]'[A-Za-z]/i.test(last) ? (last.slice(0, 3) + '.') : (last[0].toUpperCase() + '.')
    return `${pfx}${parts[0]} ${abbr}`
  }

  function applyAbbreviatedDoctorTags1F9() {
    const entries = window.__realDocEntries1F9 || []
    const isVi = uiLang === 'vi'
    for (let i = 0; i < entries.length; i++) {
      const { doc, av } = entries[i]
      if (!av?.nameTag) continue
      const abbr = formatAbbrDoc1F9(doc.name || doc.display_name, isVi)
      try {
        updateSpriteText(av.nameTag, `🩺 ${abbr}`, 'rgba(255,255,255,0.96)', '#0f766e')
        if (av.nameTag.sprite) {
          av.nameTag.sprite.visible = true
          av.nameTag.sprite.userData._v261dCulledDist = false
        }
      } catch {}
    }
  }
  // [V26_1F17_EXPOSE_DOC_TAGS]
  window.applyAbbreviatedDoctorTags1F9 = applyAbbreviatedDoctorTags1F9
  setTimeout(applyAbbreviatedDoctorTags1F9, 250)
  setTimeout(applyAbbreviatedDoctorTags1F9, 1200)
  // [V26_1F11_KILL_1F9_TAG_FIGHT] Removed competing 550ms interval (1F4 hysteresis controller is now the ONLY visibility controller -> zero flicker!)

  // Bubble-phase raycast on ALL directly bound real-doctor meshes (never blocks camCtrl drag-release!)
  const _docRay1F9 = new THREE.Raycaster(), _docPtr1F9 = new THREE.Vector2(), _wrap1F9 = document.getElementById('canvas-wrap')
  let _d1F9DownX = 0, _d1F9DownY = 0
  if (_wrap1F9) {
    _wrap1F9.addEventListener('pointerdown', (e) => { _d1F9DownX = e.clientX; _d1F9DownY = e.clientY }, false)
    _wrap1F9.addEventListener('pointerup', (e) => {
      // [V26_STG1_CLEAN_DOC_CLICK] Block 3D doctor clicks while Chat or Kevin Intro is open (fixes EN profile behind chat!) + ignore hidden higher-level doctors
      if (Math.hypot(e.clientX - _d1F9DownX, e.clientY - _d1F9DownY) > 16 || !camera) return
      if (!document.getElementById('consult-panel')?.classList.contains('hidden')) return
      if (document.body.classList.contains('v26stg1-modal-open')) return
      if (performance.now() - Number(window.__lastNonDocInteractMs1F11 || 0) < 280) return
      // Never open a doctor profile while player is inside Canteen interacting with Chef Sunny!
      if (currentFloor === 1 && me?.group && me.group.position.z > 27.2 && Math.abs(me.group.position.x) < 14.5) return
      // [V26_STG1_VISIBLE_DOC_FILTER] Raycast ONLY currently visible doctors on active floor
      const meshes = (window.__realDocMeshesByFloor1F9?.[currentFloor] || []).filter((m) => { let p = m; while (p) { if (p.visible === false) return false; p = p.parent } return true })
      if (!meshes.length) return
      const rect = _wrap1F9.getBoundingClientRect()
      _docPtr1F9.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      _docPtr1F9.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      _docRay1F9.setFromCamera(_docPtr1F9, camera)
      const prioMeshes = []
      if (world?.chefNpc) [world.chefNpc.hitBox, world.chefNpc.body, world.chefNpc.head].forEach((m) => { if (m) prioMeshes.push(m) })
      if (world?.recepNpc) [world.recepNpc.hitBox, world.recepNpc.body, world.recepNpc.head].forEach((m) => { if (m) prioMeshes.push(m) })
      if (companionNurse) [companionNurse.hitBox, companionNurse.body, companionNurse.head].forEach((m) => { if (m) prioMeshes.push(m) })
      if (me) [me.hitBox, me.body, me.head].forEach((m) => { if (m) prioMeshes.push(m) })
      const prioHits = prioMeshes.length ? _docRay1F9.intersectObjects(prioMeshes, false) : []
      const hits = _docRay1F9.intersectObjects(meshes, false)
      if (!hits.length || hits[0].distance > 32.0) return
      if (prioHits.length && prioHits[0].distance <= hits[0].distance + 0.8) return
      const doc = window.__realDocMeshMap1F9?.get(hits[0].object)
      if (doc && typeof window.openInGameDoctorProfileCard1F8 === 'function') {
        const ent = (window.__realDocEntries1F9 || []).find((x) => x.doc?.id === doc.id)
        if (ent?.av?.group && me?.group) {
          const avatarDist = Math.hypot(me.group.position.x - ent.av.group.position.x, me.group.position.z - ent.av.group.position.z)
          if (avatarDist > 24.0) return
        }
        setTimeout(() => { try { clickTarget = null } catch {} }, 0)
        window.openInGameDoctorProfileCard1F8(doc)
      }
    }, false)
  }

  // -------------------------------------------------------------------------
  // 2) TELEPORT-SAFE OVERHEAD SIGN AUTO-FADE ACROSS ALL ROOMS & FLOORS
  // -------------------------------------------------------------------------
  let allOverheadSigns1F9 = []
  const _sRay1F9 = new THREE.Raycaster(), _sHead1F9 = new THREE.Vector3(), _sDir1F9 = new THREE.Vector3()
  const _sExpBox1F9 = new THREE.Box3()

  function scanAllOverheadSigns1F9() {
    if (!scene) return
    scene.updateMatrixWorld(true)
    const found = []
    const tb = new THREE.Box3(), ts = new THREE.Vector3(), tc = new THREE.Vector3()
    scene.traverse((o) => {
      if (!o?.isMesh || !o.geometry || o.userData?.isCharacterRoot || o.name?.startsWith('walkable-')) return
      tb.setFromObject(o)
      if (tb.isEmpty()) return
      tb.getSize(ts); tb.getCenter(tc)
      // Any elevated overhead sign, header beam, or hanging board across hospital footprint
      if (tb.min.y >= 1.45 && tb.max.y <= 9.5 && Math.abs(tc.x) <= 58 && tc.z >= -48 && tc.z <= 48 && Math.max(ts.x, ts.z) >= 1.1 && ts.y <= 3.6) {
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        mats.forEach((m) => {
          if (m && !m.userData?._v261f9SignTracked) {
            m.userData = { ...(m.userData || {}), _v261f9SignTracked: true, origOp: m.opacity ?? 1, origTr: Boolean(m.transparent) }
          }
        })
        found.push({ mesh: o, box: tb.clone(), center: tc.clone() })
      }
    })
    allOverheadSigns1F9 = found
  }

  function applyOverheadSignFadeNow1F9() {
    if (!camera || !me?.group || !allOverheadSigns1F9.length) return
    _sHead1F9.set(me.group.position.x, 1.55, me.group.position.z)
    _sDir1F9.subVectors(camera.position, _sHead1F9)
    const camDist = _sDir1F9.length()
    const hasRay = camDist > 0.4
    if (hasRay) { _sDir1F9.normalize(); _sRay1F9.set(_sHead1F9, _sDir1F9); _sRay1F9.far = camDist + 0.5 }
    for (let i = 0; i < allOverheadSigns1F9.length; i++) {
      const s = allOverheadSigns1F9[i]
      if (!s.mesh?.visible) continue
      // [V26_STG1_SIGN_HUD_EXCLUSION] 1.8m distance deadband + 2D top-HUD-band exclusion (ndcY > 0.60 fade / < 0.48 restore -> ZERO signs cut HUD!)
      const dCamSign = camera.position.distanceTo(s.center)
      _sExpBox1F9.copy(s.box).expandByScalar(0.35)
      const blocksView = hasRay && _sRay1F9.ray.intersectsBox(_sExpBox1F9)
      const _pSign = s.center.clone().project(camera)
      // [V26_STG2_STABLE_INDOOR_SIGNS] Gentle top-HUD band (0.78/0.64) + 900ms state hold stops Cấp Cứu sign flashing during camera rotation!
      const nowSg = performance.now()
      const inTopHud = _pSign.z < 1 && _pSign.z > -1 && Math.abs(_pSign.x) < 1.02 && _pSign.y > (s._faded1F17 ? 0.64 : 0.78)
      const prevFaded = Boolean(s._faded1F17)
      let fade = prevFaded ? (dCamSign < 5.6 || blocksView || inTopHud) : (dCamSign < 3.8 || blocksView || inTopHud)
      if (fade !== prevFaded) {
        if (nowSg - Number(s._lastFlipStg2 || 0) < 900) fade = prevFaded
        else s._lastFlipStg2 = nowSg
      }
      s._faded1F17 = fade
      const mats = Array.isArray(s.mesh.material) ? s.mesh.material : [s.mesh.material]
      for (let j = 0; j < mats.length; j++) {
        const m = mats[j]; if (!m) continue
        const tgt = fade ? 0.06 : (m.userData?.origOp ?? 1)
        if (Math.abs((m.opacity ?? 1) - tgt) > 0.02) {
          m.transparent = fade ? true : Boolean(m.userData?.origTr)
          m.opacity = tgt
          m.needsUpdate = true
        }
      }
    }
  }
  setTimeout(() => { scanAllOverheadSigns1F9(); applyOverheadSignFadeNow1F9() }, 220)
  setTimeout(() => { scanAllOverheadSigns1F9(); applyOverheadSignFadeNow1F9() }, 1600)
  setInterval(applyOverheadSignFadeNow1F9, 85)

  // Hook warpPlayerTo & switchHospitalFloor so teleporting immediately fades blocking signs & clears old cards!
  if (typeof warpPlayerTo === 'function') {
    const _prevWarp1F9 = warpPlayerTo
    warpPlayerTo = function (...args) {
      if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
      const r = _prevWarp1F9.apply(this, args)
      setTimeout(() => {
        if (typeof window.resetCameraStandardV261E === 'function') window.resetCameraStandardV261E()
        applyOverheadSignFadeNow1F9()
      }, 40)
      return r
    }
  }
  if (typeof switchHospitalFloor === 'function') {
    const _prevFl1F9 = switchHospitalFloor
    switchHospitalFloor = function (tf) {
      if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
      const r = _prevFl1F9(tf)
      // [V26_1F13_STOP_1F10_CAM_OVERWRITE] Refresh signs only (no longer overwrites floor-specific clean camera into south wall!)
      setTimeout(() => {
        scanAllOverheadSigns1F9()
        applyOverheadSignFadeNow1F9()
      }, 90)
      return r
    }
  }

  // -------------------------------------------------------------------------
  // 3) STRICT 1-CARD / 1-MODAL MUTUAL EXCLUSION (ZERO STALE OVERLAPPING CARDS!)
  // -------------------------------------------------------------------------
  // [V26_1F10_REAL_CARD_IDS] Complete verified list of real IDs from public/index.html (includes #manual-drawer!)
  const ALL_CARD_IDS_1F9 = [
    'v261f3-ctx-card', 'player-pop-card', 'nurse-guide-card', 'manual-drawer',
    'mobile-menu-pop', 'shout-emotes-pop', 'modal-canteen', 'modal-elevator',
    'modal-market-v19', 'modal-player-auth', 'modal-ward-bed', 'modal-ward-drink',
    'modal-full-map', 'modal-checkin', 'modal-receptionist', 'modal-vending',
    'modal-spa-outfit', 'modal-restroom-v16', 'modal-chapel', 'modal-rooftop-pet',
    'modal-floor2-task', 'modal-ebm', 'modal-summary', 'modal-active-ticket-v261a', 'modal-urgent-v261a',
  ]
  function enforceSingleCard1F9(activeId) {
    for (let i = 0; i < ALL_CARD_IDS_1F9.length; i++) {
      const id = ALL_CARD_IDS_1F9[i]
      if (id === activeId) continue
      const el = document.getElementById(id)
      if (el && !el.classList.contains('hidden')) {
        if (id === 'v261f3-ctx-card' && typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
        else el.classList.add('hidden')
      }
    }
    document.getElementById('v261f3-hint-pill')?.classList.add('hidden')
    document.getElementById('solo-spot-pill')?.classList.add('hidden')
  }
  if (typeof MutationObserver !== 'undefined') {
    ALL_CARD_IDS_1F9.forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      new MutationObserver(() => {
        if (!el.classList.contains('hidden')) enforceSingleCard1F9(id)
      }).observe(el, { attributes: true, attributeFilter: ['class'] })
    })
  }

  // -------------------------------------------------------------------------
  // 4) COMPLETE VI TRANSLATOR FOR SHOP, GUIDE & QUEUE BOARD (SKIPPING #chat-box & DOCTOR NAMES!)
  // -------------------------------------------------------------------------
  const VI_EXTRA_1F9 = [
    [/\bNow\s+Serving\b/gi, 'Đang Gọi Số'],
    [/\bNo\s+patients?\s+waiting\b/gi, 'Chưa có bệnh nhân chờ'],
    [/\bLobby\s+Open\b/gi, 'Sảnh Đang Mở'],
    [/\bQueue\s+Board\b/gi, 'Bảng Hàng Đợi'],
    [/\bQueue\s+TV\b/gi, 'Bảng Số Thứ Tự'],
    [/\bIn\s+Queue\b/gi, 'Đang Chờ'],
    [/\bWaiting\s+Room\b/gi, 'Phòng Chờ'],
    [/\bCheck[-\s]In\b/gi, 'Đăng Ký Khám'],
    [/\bKids\s+Zone\b/gi, 'Khu Trẻ Em'],
    [/\bMap\s+View\b/gi, 'Xem Bản Đồ'],
    [/\bReset\s+View\b/gi, 'Góc Chuẩn'],
    [/\bInvite\s+Friends?\b/gi, 'Mời Bạn Bè'],
    [/\bMy\s+Profile\b/gi, 'Hồ Sơ'],
    [/\bMedical\s+History\b/gi, 'Lịch Sử Khám'],
    [/\bComing\s+Soon\b/gi, 'Sắp Ra Mắt'],
    [/\bAvailable\b/gi, 'Sẵn Sàng'],
    [/\bCompleted\b/gi, 'Hoàn Thành'],
    [/\bUnlocked\b/gi, 'Đã Mở Khóa'],
    [/\bLocked\b/gi, 'Đang Khóa'],
    [/\bWaiting\b/gi, 'Đang Chờ'],
    [/\bServing\b/gi, 'Đang Khám'],
    [/\bQueue\b/gi, 'Hàng Đợi'],
    [/\bCosmetics\b/gi, 'Trang Phục'],
    [/\bUniforms?\b/gi, 'Đồng Phục'],
    [/\bConsumables\b/gi, 'Vật Phẩm'],
    [/\bSpecials?\b/gi, 'Đặc Biệt'],
    [/\bRewards?\b/gi, 'Phần Thưởng'],
    [/\bMissions?\b/gi, 'Nhiệm Vụ'],
    [/\bAchievements?\b/gi, 'Thành Tích'],
    [/\bInventory\b/gi, 'Túi Đồ'],
    [/\bControls\b/gi, 'Điều Khiển'],
    [/\bExplore\b/gi, 'Khám Phá'],
    [/\bPatients?\b/gi, 'Bệnh Nhân'],
    [/\bTicket\b/gi, 'Vé Khám'],
    [/\bClinics?\b/gi, 'Phòng Khám'],
    [/\bOnline\b/gi, 'Trực Tuyến'],
    [/\bActive\b/gi, 'Đang Mở'],
    [/\bCancel\b/gi, 'Hủy'],
    [/\bConfirm\b/gi, 'Xác Nhận'],
    [/\bContinue\b/gi, 'Tiếp Tục'],
    [/\bStart\b/gi, 'Bắt Đầu'],
    [/\bBack\b/gi, 'Quay Lại'],
    [/\bNext\b/gi, 'Tiếp'],
    [/\bDone\b/gi, 'Xong'],
    [/\bHelp\b/gi, 'Trợ Giúp'],
    [/\bFloor\b/gi, 'Tầng'],
    [/\bShop\b/gi, 'Cửa Hàng'],
    [/\bGuide\b/gi, 'Hướng Dẫn'],
    [/\bOpen\b/gi, 'Mở'],
  ]

  function scrubShopGuideQueueVi1F9() {
    if (uiLang !== 'vi') return
    // [V26_1F10_REAL_VI_SELECTORS] Target exact real DOM IDs (#manual-drawer, #modal-market-v19, #hud-led, #hud-my-ticket, #join-toast-stack)
    const selectors = [
      '#hud-led', '#hud-my-ticket', '#consult-queue-strip', '#side-chair-banner',
      '#manual-drawer:not(.hidden)', '#modal-market-v19:not(.hidden)',
      '#modal-player-auth:not(.hidden)', '#join-toast-stack',
      '.modal-backdrop:not(.hidden)', '.drawer:not(.hidden)',
    ]
    document.querySelectorAll(selectors.join(',')).forEach((root) => {
      if (!root || root.id === 'consult-panel' || root.id === 'v261f3-ctx-card') return
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let node
      while ((node = walker.nextNode())) {
        const parent = node.parentElement
        if (!parent || parent.closest('#chat-box, .v261f8-doc-bio, #v261f3-ctx-title, input, textarea')) continue
        const raw = node.nodeValue || ''
        if (!raw.trim() || raw.length > 160) continue
        let nxt = raw
        for (let i = 0; i < VI_EXTRA_1F9.length; i++) nxt = nxt.replace(VI_EXTRA_1F9[i][0], VI_EXTRA_1F9[i][1])
        if (nxt !== raw) node.nodeValue = nxt
      }
    })
  }
  setInterval(scrubShopGuideQueueVi1F9, 750)

  const _prevLang1F9 = applyUiLanguage
  applyUiLanguage = function (newLang) {
    _prevLang1F9(newLang)
    setTimeout(() => { applyAbbreviatedDoctorTags1F9(); scrubShopGuideQueueVi1F9() }, 50)
  }
})()

// [V26_1F10_FINAL_CLOSURE_CONTROLLER]
;(function initV261F10FinalClosure() {
  // -------------------------------------------------------------------------
  // 1) EXACT INSIDE-BUILDING TELEPORT TO SURGERY CENTER & 1F CLINIC WING (NEVER ON GRASS!)
  // -------------------------------------------------------------------------
  window.teleportToDoctorWing1F10 = function (wing) {
    if (currentFloor !== 1 && typeof switchHospitalFloor === 'function') switchHospitalFloor(1)
    const entries = (window.__realDocEntries1F9 || []).filter((e) => e && e.floor === 1 && e.av?.group)
    let pick = null
    if (wing === 'surgery') {
      pick = entries.find((e) => e.doc?.room === 'surgery_room')
    } else {
      pick = entries.find((e) => e.doc?.room && e.doc.room !== 'surgery_room' && e.doc.room !== 'surgery_support_anesthesia')
    }
    let tx = wing === 'surgery' ? -24.0 : 0.0
    let tz = wing === 'surgery' ? -26.0 : -11.5
    let faceYaw = Math.PI
    if (pick?.av?.group) {
      const dx = Number(pick.av.group.position.x || 0), dz = Number(pick.av.group.position.z || 0)
      // Stand 1.7m toward building center so ALWAYS inside the room & facing the doctor cleanly!
      const toCenterX = -dx, toCenterZ = -dz
      const len = Math.max(0.01, Math.hypot(toCenterX, toCenterZ))
      tx = dx + (toCenterX / len) * 1.75
      tz = dz + (toCenterZ / len) * 1.75
      faceYaw = Math.atan2(dx - tx, dz - tz)
    }
    if (typeof warpPlayerTo === 'function') warpPlayerTo(tx, tz, faceYaw)
    else if (me?.group) { me.group.position.set(tx, 0, tz); me.group.rotation.y = faceYaw }
    setTimeout(() => {
      if (typeof camCtrl?.snapCamera === 'function' && camera) {
        camCtrl.snapCamera(tx, 0, tz, 0, 0.48, 8.2, camera)
      }
    }, 80)
  }

  // -------------------------------------------------------------------------
  // 2) INSTANT VI TRANSLATION ON REAL #manual-drawer (GUIDE) & #modal-market-v19 (SHOP)
  // -------------------------------------------------------------------------
  const VI_EXTRA_1F10 = [
    [/\bWhat to do first\b/gi, 'Nên làm gì trước'],
    [/\bControls\s*&\s*Camera\b/gi, 'Điều Khiển & Camera'],
    [/\bControls\s*&\s*Settings\b/gi, 'Điều Khiển & Cài Đặt'],
    [/\bQuick\s+Map\s+Jump\b/gi, 'Đi Nhanh Trên Bản Đồ'],
    [/\bHospital\s+Map\b/gi, 'Bản Đồ Bệnh Viện'],
    [/\bLevel\s+Progress\b/gi, 'Tiến Độ Cấp Độ'],
    [/\bNext\s+Goal\b/gi, 'Mục Tiêu Tiếp Theo'],
    [/\bYour\s+Balance\b/gi, 'Số Dư Của Bạn'],
    [/\bYour\s+Coins\b/gi, 'Xu Của Bạn'],
    [/\bNo\s+friends\s+yet\b/gi, 'Chưa có bạn bè'],
    [/\bFriend\s+Requests?\b/gi, 'Lời Mời Kết Bạn'],
    [/\bNotifications?\b/gi, 'Thông Báo'],
    [/\bFriends?\b/gi, 'Bạn Bè'],
    [/\bAll\s+Items\b/gi, 'Tất Cả'],
    [/\bHats?\b/gi, 'Mũ'],
    [/\bPets?\b/gi, 'Thú Cưng'],
    [/\bDrinks?\b/gi, 'Đồ Uống'],
    [/\bFoods?\b/gi, 'Đồ Ăn'],
    [/\bWear\b/gi, 'Mặc'],
    [/\bUnequip\b/gi, 'Tháo Ra'],
    [/\bSwitch\b/gi, 'Đổi'],
    [/\bAudio\b/gi, 'Âm Thanh'],
    [/\bSound\b/gi, 'Âm Thanh'],
    [/\bLanguage\b/gi, 'Ngôn Ngữ'],
    [/\bExit\s+Game\b/gi, 'Thoát Game'],
    [/\bLeave\s+Lobby\b/gi, 'Rời Sảnh'],
    [/\bFirst\s+Person\b/gi, 'Góc Nhìn Thứ Nhất'],
    [/\bThird\s+Person\b/gi, 'Góc Nhìn Thứ Ba'],
    [/\bNo\s+active\s+ticket\b/gi, 'Chưa có vé khám'],
    [/\bNot\s+checked\s+in\b/gi, 'Chưa đăng ký khám'],
    [/\bMy\s+Ticket\b/gi, 'Vé Của Tôi'],
    [/\bBalance\b/gi, 'Số Dư'],
    [/\bMenu\b/g, 'Trình Đơn'],
    [/\bMap\b/g, 'Bản Đồ'],
    [/\bPlay\b/gi, 'Chơi'],
    [/\bVisit\b/gi, 'Ghé Thăm'],
  ]

  function scrubRealDrawersVi1F10() {
    if (uiLang !== 'vi') return
    const targets = [
      document.getElementById('manual-drawer'),
      document.getElementById('modal-market-v19'),
      document.getElementById('modal-player-auth'),
      document.getElementById('hud-led'),
      document.getElementById('hud-my-ticket'),
      document.getElementById('join-toast-stack'),
      document.getElementById('side-chair-banner'),
    ].filter((el) => el && !el.classList.contains('hidden'))

    for (const root of targets) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let node
      while ((node = walker.nextNode())) {
        const p = node.parentElement
        if (!p || p.closest('#chat-box, .v261f8-doc-bio, #v261f3-ctx-title, input, textarea')) continue
        const raw = node.nodeValue || ''
        if (!raw.trim() || raw.length > 180) continue
        let nxt = raw
        for (let i = 0; i < VI_EXTRA_1F10.length; i++) nxt = nxt.replace(VI_EXTRA_1F10[i][0], VI_EXTRA_1F10[i][1])
        if (nxt !== raw) node.nodeValue = nxt
      }
    }
  }

  // Observe #manual-drawer, #modal-market-v19 & #join-toast-stack directly!
  if (typeof MutationObserver !== 'undefined') {
    ;['manual-drawer', 'modal-market-v19', 'modal-player-auth', 'join-toast-stack'].forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      new MutationObserver(() => {
        if (id === 'join-toast-stack') {
          // Enforce strictly max 1 child inside #join-toast-stack (zero duplicate Ruby cards!)
          const kids = Array.from(el.children)
          if (kids.length > 1) kids.slice(0, kids.length - 1).forEach((k) => k.remove())
          const busy = document.body.classList.contains('v261f5-card-open') || document.body.classList.contains('v261f6-ui-busy')
          if (busy && el.children.length) el.innerHTML = ''
        }
        if (uiLang === 'vi') scrubRealDrawersVi1F10()
      }).observe(el, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true })
    })
  }
  setInterval(scrubRealDrawersVi1F10, 750)
  const _prevLang1F10 = applyUiLanguage
  applyUiLanguage = function (newLang) { _prevLang1F10(newLang); setTimeout(scrubRealDrawersVi1F10, 40) }
})()

// [V26_1F11_ZERO_FLICKER_AND_CLOSURE]
;(function initV261F11FinalClosure() {
  // -------------------------------------------------------------------------
  // 1) MARK NON-DOCTOR INTERACTIONS SO DOCTOR RAYCAST CAN NEVER HIJACK CHEF/RECEPTION/MEI/SELF
  // -------------------------------------------------------------------------
  window.__lastNonDocInteractMs1F11 = 0
  if (typeof window.openWorldCtxCardV261F3 === 'function') {
    const _rawOpenCtx1F11 = window.openWorldCtxCardV261F3
    window.openWorldCtxCardV261F3 = function (...args) {
      window.__lastNonDocInteractMs1F11 = performance.now()
      return _rawOpenCtx1F11.apply(this, args)
    }
  }
  if (typeof window.walkCleanlyToChefSunny1F8 === 'function') {
    const _rawChefWalk1F11 = window.walkCleanlyToChefSunny1F8
    window.walkCleanlyToChefSunny1F8 = function (...args) {
      window.__lastNonDocInteractMs1F11 = performance.now()
      return _rawChefWalk1F11.apply(this, args)
    }
  }

  // -------------------------------------------------------------------------
  // 2) SINGLE-LAYER ROCK-SOLID DOCTOR NAMEPLATES (ZERO DOUBLING / ZERO FLICKER FOR 10s+)
  // -------------------------------------------------------------------------
  function stabilizeDoctorNameplates1F11() {
    const entries = window.__realDocEntries1F9 || []
    if (!entries.length) return
    const seenDocIds = new Set()
    for (let i = 0; i < entries.length; i++) {
      const ent = entries[i]
      if (!ent?.doc || !ent?.av?.group) continue
      const did = String(ent.doc.id)
      // Hide any accidental duplicate spawn of the same doctor id
      if (seenDocIds.has(did)) {
        ent.av.group.visible = false
        continue
      }
      seenDocIds.add(did)
      // Ensure ONLY ONE clean nameplate sprite on each doctor (suppress overlapping ambient emoteTag in Surgery!)
      const nameSp = ent.av.nameTag?.sprite || null
      if (nameSp) {
        nameSp.position.set(0, 2.22, 0)
        nameSp.renderOrder = 1
        if (nameSp.material) {
          nameSp.material.alphaTest = 0.08
          nameSp.material.depthTest = true
          nameSp.material.depthWrite = false
          nameSp.material.needsUpdate = true
        }
      }
      if (ent.doc.room === 'surgery_room' && ent.av.emoteTag?.sprite) {
        ent.av.emoteTag.sprite.visible = false
      }
    }
  }
  setTimeout(stabilizeDoctorNameplates1F11, 400)
  setTimeout(stabilizeDoctorNameplates1F11, 1800)

  // -------------------------------------------------------------------------
  // 3) ZONE PILL HYSTERESIS (ZERO "Surgery & Trauma" <-> "Phòng Gym" FLICKER!) + INTERACT PROMPT VI
  // -------------------------------------------------------------------------
  let _lastZoneRes1F11 = null, _lastZoneX1F11 = 0, _lastZoneZ1F11 = 0, _lastZoneFloor1F11 = 1, _lastZoneAt1F11 = 0
  if (typeof detectCurrentZoneV23 === 'function') {
    const _prevZone1F11 = detectCurrentZoneV23
    detectCurrentZoneV23 = function () {
      const now = performance.now()
      const x = Number(me?.group?.position?.x ?? 0), z = Number(me?.group?.position?.z ?? 0)
      const isVi = uiLang === 'vi'
      const moved = Math.hypot(x - _lastZoneX1F11, z - _lastZoneZ1F11)
      // Hysteresis: while standing still (< 1.25m move) on the same floor, hold current zone label rock-steady!
      if (_lastZoneRes1F11 && _lastZoneFloor1F11 === currentFloor && _lastZoneRes1F11._lang === uiLang && moved < 1.25 && (now - _lastZoneAt1F11) < 1800) {
        return _lastZoneRes1F11
      }
      let res
      // Crisp non-overlapping Surgery Center boundary on 1F (x <= -14.5 && z <= -18.0) before Gym/Maternity!
      if (currentFloor === 1 && x <= -14.5 && z <= -18.0) {
        res = { icon: '🔪', name: isVi ? 'Phòng Phẫu Thuật' : 'Surgery Center', hint: isVi ? 'Khu phẫu thuật SunnyCare · Chạm bác sĩ xem hồ sơ' : 'SunnyCare Surgery Center · Tap any doctor for profile' }
      } else {
        res = _prevZone1F11() || { icon: '🏥', name: isVi ? 'Sảnh Chính' : 'Main Lobby', hint: '' }
      }
      if (isVi && res) {
        res = {
          ...res,
          name: String(res.name || '').replace(/Surgery\s*&\s*Trauma/gi, 'Phòng Phẫu Thuật').replace(/Surgery\s+Center/gi, 'Phòng Phẫu Thuật'),
          hint: String(res.hint || '')
            .replace(/\bBlood\b/gi, 'Xét Nghiệm Máu')
            .replace(/\bPhysio\b/gi, 'Vật Lý Trị Liệu')
            .replace(/\bFOR\s+SALE\b/gi, 'ĐANG BÁN')
            .replace(/\bFree\b/gi, 'Miễn Phí'),
        }
      }
      res._lang = uiLang
      _lastZoneRes1F11 = res; _lastZoneX1F11 = x; _lastZoneZ1F11 = z; _lastZoneFloor1F11 = currentFloor; _lastZoneAt1F11 = now
      return res
    }
  }

  // -------------------------------------------------------------------------
  // 4) SPACIOUS UPPER-FLOOR (2F/3F/4F) ELEVATOR CAMERA GUARD (NEVER SQUEEZED INTO HEAD!)
  // -------------------------------------------------------------------------
  let _floorCamLockUntil1F11 = 0
  let _floorCamTarget1F11 = { yaw: 0.35, pitch: 0.52, dist: 9.2 }

  function enforceSpaciousUpperFloorCam1F11() {
    if (!me?.group || !camera || currentFloor < 2) return
    const px = Number(me.group.position.x || 0), pz = Number(me.group.position.z || 0)
    const { yaw, pitch, dist } = _floorCamTarget1F11
    if (camCtrl?.state) {
      camCtrl.state.povMode = false
      camCtrl.state.yaw = yaw; camCtrl.state.pitch = pitch; camCtrl.state.distance = dist
      if ('dist' in camCtrl.state) camCtrl.state.dist = dist
      if ('radius' in camCtrl.state) camCtrl.state.radius = dist
      if ('targetYaw' in camCtrl.state) camCtrl.state.targetYaw = yaw
      if ('targetPitch' in camCtrl.state) camCtrl.state.targetPitch = pitch
      if ('targetDistance' in camCtrl.state) camCtrl.state.targetDistance = dist
      if ('lookX' in camCtrl.state) camCtrl.state.lookX = px
      if ('lookZ' in camCtrl.state) camCtrl.state.lookZ = pz
    }
    if (typeof camCtrl?.snapCamera === 'function') {
      try { camCtrl.snapCamera(px, 0, pz, yaw, pitch, dist, camera) } catch {}
    }
    // Direct Three.js placement safety net if camCtrl internal raycast pulled camera into head!
    const headDist = Math.hypot(camera.position.x - px, camera.position.z - pz)
    if (headDist < 5.0 || camera.position.y < 2.2) {
      const horiz = Math.cos(pitch) * dist
      camera.position.set(px + Math.sin(yaw) * horiz, 1.45 + Math.sin(pitch) * dist, pz + Math.cos(yaw) * horiz)
      camera.lookAt(px, 1.35, pz)
    }
  }

  if (typeof switchHospitalFloor === 'function') {
    const _prevSwitch1F11 = switchHospitalFloor
    switchHospitalFloor = function (tf) {
      const res = _prevSwitch1F11(tf)
      const f = Number(currentFloor || tf || 1)
      // [V26_1F13_UNIFIED_FLOOR_SPAWN] Unified wall-free spawn & camera for ALL 4 floors (runs after legacy 40ms/90ms timers!)
      if (typeof window.applyCleanFloorSpawn1F13 === 'function') {
        window.applyCleanFloorSpawn1F13(f)
        setTimeout(() => { if (Number(currentFloor) === f) window.applyCleanFloorSpawn1F13(f) }, 120)
      }
      return res
    }
  }

  // Wrap Reset View so it ALSO gives a guaranteed spacious view on 2F/3F/4F!
  if (typeof window.resetCameraStandardV261E === 'function') {
    const _prevReset1F11 = window.resetCameraStandardV261E
    window.resetCameraStandardV261E = function () {
      // [V26_1F12_INWARD_RESET_VIEW_UPPER] Reset View on 2F/3F/4F points camera toward open room center (0, 0)
      if (currentFloor >= 2 && me?.group && typeof camCtrl?.snapCamera === 'function' && camera) {
        const px = Number(me.group.position.x || 0), pz = Number(me.group.position.z || 0)
        const inwardYaw = Math.atan2(0 - px, 0 - pz)
        camCtrl.snapCamera(px, 0, pz, inwardYaw, 0.50, 8.6, camera)
        return
      }
      return _prevReset1F11()
    }
  }

  // Lightweight 60fps post-frame safety net on 2F/3F/4F: NEVER allow camera inside avatar head (< 4.8m)!
  const _ufHead1F11 = new THREE.Vector3(), _ufDir1F11 = new THREE.Vector3()
  // [V26_1F12_NO_COMPETING_CAM_RAF] Handled cleanly inside world.js applyFollowCamera() -> zero rAF fighting!
  function tickUpperFloorCamGuard1F11(nowMs) { return;
    if (currentFloor >= 2 && me?.group && camera && !camCtrl?.state?.povMode && !(typeof cityViewActiveV22 !== 'undefined' && cityViewActiveV22)) {
      if (nowMs < _floorCamLockUntil1F11) {
        enforceSpaciousUpperFloorCam1F11()
      } else {
        _ufHead1F11.set(me.group.position.x, 1.45, me.group.position.z)
        _ufDir1F11.subVectors(camera.position, _ufHead1F11)
        const d = _ufDir1F11.length()
        if (d < 4.8) {
          if (camCtrl?.state) {
            camCtrl.state.distance = Math.max(Number(camCtrl.state.distance || 8.6), 8.6)
            if ('dist' in camCtrl.state) camCtrl.state.dist = Math.max(Number(camCtrl.state.dist || 8.6), 8.6)
            if ('targetDistance' in camCtrl.state) camCtrl.state.targetDistance = Math.max(Number(camCtrl.state.targetDistance || 8.6), 8.6)
          }
          if (d > 0.05) _ufDir1F11.normalize()
          else _ufDir1F11.set(0.38, 0.52, 0.76).normalize()
          camera.position.copy(_ufHead1F11).addScaledVector(_ufDir1F11, 7.6)
          if (camera.position.y < 2.6) camera.position.y = 2.6
          camera.lookAt(_ufHead1F11)
        }
      }
    }
    requestAnimationFrame(tickUpperFloorCamGuard1F11)
  }
  requestAnimationFrame(tickUpperFloorCamGuard1F11)

  // -------------------------------------------------------------------------
  // 5) EXACT DIRECT VI/EN LOCALIZATION FOR MAP TABS, GUIDE DRAWER, SHOP MODAL & INTERACT PROMPT
  // -------------------------------------------------------------------------
  const INTERACT_VI_MAP_1F11 = [
    [/Surgery\s*&\s*Trauma/gi, 'Phòng Phẫu Thuật'],
    [/Surgery\s+Center/gi, 'Phòng Phẫu Thuật'],
    [/\bTreadmill\b/gi, 'Máy Chạy Bộ'],
    [/\bSpin\s+Bike\b/gi, 'Xe Đạp Tập'],
    [/\bBench\s+Press\b/gi, 'Ghế Đẩy Tạ'],
    [/\bDumbbells?\b/gi, 'Tạ Tay'],
    [/\bPunching\s+Bag\b/gi, 'Bao Cát Tập'],
    [/\bSunny\s+Coins?\b/gi, 'Xu Sunny'],
    [/\bUpgrade\s+Market\b/gi, 'Cửa Hàng Nâng Cấp'],
    [/\bRequires\s+Lv\./gi, 'Cần Lv.'],
    [/\bTrays?\b/gi, 'Khay'],
    [/\bSlots?\b/gi, 'ô'],
    [/\bGear\b/gi, 'Trang Bị'],
    [/\bSpeed\b/gi, 'Tốc Độ'],
    [/\bBoost\b/gi, 'Tăng Cường'],
  ]

  function syncExactUiLocale1F11() {
    const isVi = uiLang === 'vi'
    // A) Full Map Modal tabs & title
    const mapH2 = document.querySelector('#modal-full-map .modal-head h2')
    if (mapH2) mapH2.textContent = isVi ? '🗺️ Bản Đồ & Chỉ Dẫn Bệnh Viện SunnyCare' : '🗺️ SunnyCare Hospital Map & Directory'
    const mapTabs = {
      '1': isVi ? '1F Sảnh' : '1F Main',
      '2': isVi ? '2F Xét Nghiệm' : '2F Labs',
      '3': isVi ? '3F Nhà Nguyện' : '3F Chapel',
      '4': isVi ? '4F Thú Cưng' : '4F Pets',
    }
    document.querySelectorAll('#modal-full-map [data-map-f]').forEach((b) => {
      const k = b.getAttribute('data-map-f')
      if (mapTabs[k]) b.textContent = mapTabs[k]
    })

    // B) Guide & Menu Drawer (#manual-drawer) exact buttons & tabs
    const manTitle = document.querySelector('#manual-drawer [data-i18n="manualTitle"]')
    if (manTitle) manTitle.textContent = isVi ? '📘 Hướng Dẫn & Trình Đơn SunnyCare' : '📘 SunnyCare Guide & Menu'
    const btnTexts = {
      'btn-drawer-shop': isVi ? '🏪 Cửa Hàng' : '🏪 Shop',
      'btn-drawer-account': isVi ? '👤 Tài Khoản' : '👤 Account',
      'btn-drawer-pov': isVi ? '👁️ Góc Nhìn' : '👁️ POV',
      'btn-drawer-uniform': isVi ? '👕 Đồng Phục' : '👕 Uniform',
      'btn-drawer-exit': isVi ? '🚪 Thoát' : '🚪 Exit',
      'btn-close-manual': isVi ? 'Đóng' : 'Close',
      'btn-close-market': isVi ? 'Đóng' : 'Close',
      'btn-close-full-map': isVi ? 'Đóng' : 'Close',
    }
    for (const [id, label] of Object.entries(btnTexts)) {
      const el = document.getElementById(id)
      if (el) el.textContent = label
    }
    const mTabMap = {
      guide: isVi ? '🎯 Lên Cấp' : '🎯 Level Up',
      map: isVi ? '🗺️ Bản Đồ & Menu' : '🗺️ Map & Menu',
    }
    document.querySelectorAll('#manual-drawer [data-mtab]').forEach((b) => {
      const k = b.getAttribute('data-mtab')
      if (mTabMap[k]) b.textContent = mTabMap[k]
      else if (k === 'friends') {
        const sp = b.querySelector('[data-i18n="tabFriends"]')
        if (sp) sp.textContent = isVi ? '🤝 Bạn Bè' : '🤝 Friends'
      }
    })

    // C) Shop Modal (#modal-market-v19) exact title, balance, tray & category tabs
    const mktTitle = document.querySelector('#modal-market-v19 [data-i18n="marketTitle"]')
    if (mktTitle) mktTitle.textContent = isVi ? '🏪 Cửa Hàng Nâng Cấp SunnyCare (20 Món)' : '🏪 SunnyCare Upgrade Market (20 Items)'
    const mCatMap = {
      all: isVi ? 'Tất Cả (20)' : 'All (20)',
      tray: isVi ? '🛒 Khay (5)' : '🛒 Trays (5)',
      gift: isVi ? '🍬 Quà Tặng (6)' : '🍬 Gifts (6)',
      gear: isVi ? '👟 Trang Bị (5)' : '👟 Gear (5)',
      vip: isVi ? '👑 Đặc Quyền (4)' : '👑 VIP (4)',
    }
    document.querySelectorAll('#market-tabs [data-mcat]').forEach((b) => {
      const k = b.getAttribute('data-mcat')
      if (mCatMap[k]) b.textContent = mCatMap[k]
    })

    // D) Scrub dynamic Shop cards, Guide body, Balance/Tray lines & bottom Interact prompt in VI
    if (!isVi) return
    const bal = document.getElementById('market-balance-line')
    if (bal && /Sunny Coins/i.test(bal.textContent || '')) bal.textContent = bal.textContent.replace(/Sunny Coins/gi, 'Xu Sunny')
    const trl = document.getElementById('market-tray-line')
    if (trl && /Tray:/i.test(trl.textContent || '')) trl.textContent = trl.textContent.replace(/Tray:/gi, 'Khay:').replace(/slots?/gi, 'ô')

    document.querySelectorAll('#modal-market-v19:not(.hidden), #manual-drawer:not(.hidden), #modal-full-map:not(.hidden), #interact-prompt, #interact-bar, #btn-interact-mobile, .interact-pill, #zone-guide-pill').forEach((root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let node
      while ((node = walker.nextNode())) {
        const p = node.parentElement
        if (!p || p.closest('#chat-box, input, textarea')) continue
        const raw = node.nodeValue || ''
        if (!raw.trim() || raw.length > 180) continue
        let nxt = raw
        for (let i = 0; i < INTERACT_VI_MAP_1F11.length; i++) nxt = nxt.replace(INTERACT_VI_MAP_1F11[i][0], INTERACT_VI_MAP_1F11[i][1])
        if (nxt !== raw) node.nodeValue = nxt
      }
    })
  }
  setInterval(syncExactUiLocale1F11, 500)
  setTimeout(syncExactUiLocale1F11, 150)

  // [V26_1F12_REFRESH_QUEUE_TV_ON_LANG] Re-render 3D Queue Board canvas immediately on language switch & boot!
  setTimeout(() => { try { if (typeof refreshQueueTv3D === 'function') refreshQueueTv3D() } catch {} }, 320)
  const _prevLang1F11 = applyUiLanguage
  applyUiLanguage = function (newLang) {
    _prevLang1F11(newLang)
    _lastZoneRes1F11 = null
    setTimeout(() => {
      syncExactUiLocale1F11()
      try { if (typeof refreshQueueTv3D === 'function') refreshQueueTv3D() } catch {}
    }, 20)
  }
})()

// [V26_1F13_FLOOR_CAMERA_AND_QUEUE_SYNC]
;(function initV261F13FloorCamAndQueue() {
  window.__sunnyLang1F13 = uiLang

  // -------------------------------------------------------------------------
  // 1) FLOOR 2 PARTITION WALL CACHE + 8-DIR CLEAR CAMERA PICKER + 10Hz WALL AUTO-FADE
  // -------------------------------------------------------------------------
  let f2WallEntries1F13 = [] // [{ mesh, box, center }]
  const _f2Ray1F13 = new THREE.Raycaster(), _f2Head1F13 = new THREE.Vector3(), _f2Dir1F13 = new THREE.Vector3()
  const _f2ExpBox1F13 = new THREE.Box3()

  function scanFloor2Walls1F13() {
    const f2 = world?.floor2Group || scene?.children?.[1]
    if (!f2) return
    f2.updateMatrixWorld(true)
    const list = []
    const tb = new THREE.Box3(), ts = new THREE.Vector3(), tc = new THREE.Vector3()
    f2.traverse((o) => {
      if (!o?.isMesh || !o.geometry || o.userData?.isCharacterRoot || o.name?.startsWith('walkable-')) return
      tb.setFromObject(o)
      if (tb.isEmpty()) return
      tb.getSize(ts); tb.getCenter(tc)
      // Any wall / tall divider on Floor 2 (height >= 1.7m, not floor slab)
      if (ts.y >= 1.7 && tb.max.y <= 9.0 && Math.max(ts.x, ts.z) >= 1.2) {
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        mats.forEach((m) => {
          if (m && !m.userData?._v261f13WallTracked) {
            m.userData = { ...(m.userData || {}), _v261f13WallTracked: true, origOp: m.opacity ?? 1, origTr: Boolean(m.transparent) }
          }
        })
        list.push({ mesh: o, box: tb.clone(), center: tc.clone() })
      }
    })
    f2WallEntries1F13 = list
  }

  function applyFloor2WallFadeNow1F13() {
    if (currentFloor !== 2 || !camera || !me?.group || !f2WallEntries1F13.length) return
    _f2Head1F13.set(me.group.position.x, 1.45, me.group.position.z)
    _f2Dir1F13.subVectors(camera.position, _f2Head1F13)
    const camDist = _f2Dir1F13.length()
    const hasRay = camDist > 0.4
    if (hasRay) { _f2Dir1F13.normalize(); _f2Ray1F13.set(_f2Head1F13, _f2Dir1F13); _f2Ray1F13.far = camDist }
    for (let i = 0; i < f2WallEntries1F13.length; i++) {
      const w = f2WallEntries1F13[i]
      if (!w.mesh) continue
      _f2ExpBox1F13.copy(w.box).expandByScalar(0.35)
      const camInsideOrNear = _f2ExpBox1F13.containsPoint(camera.position) || camera.position.distanceTo(w.center) < 2.2
      const blocksAvatar = hasRay && _f2Ray1F13.ray.intersectsBox(_f2ExpBox1F13)
      const shouldFade = camInsideOrNear || blocksAvatar
      const mats = Array.isArray(w.mesh.material) ? w.mesh.material : [w.mesh.material]
      for (let j = 0; j < mats.length; j++) {
        const m = mats[j]; if (!m) continue
        const tgt = shouldFade ? 0.10 : (m.userData?.origOp ?? 1)
        if (Math.abs((m.opacity ?? 1) - tgt) > 0.02) {
          m.transparent = shouldFade ? true : Boolean(m.userData?.origTr)
          m.opacity = tgt
          m.needsUpdate = true
        }
      }
    }
  }

  function pickClearFloor2Angle1F13(px, pz) {
    if (!f2WallEntries1F13.length) scanFloor2Walls1F13()
    const wallMeshes = f2WallEntries1F13.map((w) => w.mesh)
    const pitch = 0.52
    const candidates = [0, Math.PI, Math.PI * 0.5, -Math.PI * 0.5, Math.PI * 0.25, -Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.75]
    let bestYaw = 0, bestDist = 8.2, bestClear = -1
    _f2Head1F13.set(px, 1.55, pz)
    for (const yaw of candidates) {
      const horiz = Math.cos(pitch), dy = Math.sin(pitch)
      _f2Dir1F13.set(Math.sin(yaw) * horiz, dy, Math.cos(yaw) * horiz).normalize()
      let clearance = 9.2
      if (wallMeshes.length) {
        _f2Ray1F13.set(_f2Head1F13, _f2Dir1F13)
        _f2Ray1F13.far = 9.2
        const hits = _f2Ray1F13.intersectObjects(wallMeshes, false)
        if (hits.length > 0) clearance = hits[0].distance - 0.5
      }
      if (clearance > bestClear) {
        bestClear = clearance
        bestYaw = yaw
        bestDist = Math.min(8.6, Math.max(6.8, clearance))
      }
    }
    return { yaw: bestYaw, pitch, dist: bestDist }
  }

  // Unified clean camera placement for EVERY floor (1F, 2F, 3F, 4F) — runs AFTER legacy 40ms/90ms timers!
  window.applyCleanFloorSpawn1F13 = function (floorNum) {
    const f = Number(floorNum || currentFloor || 1)
    if (!me?.group || !camera) return
    if (f === 1) {
      // Wide-open Main Lobby center facing North straight at the 3D Queue Board TV (0 walls!)
      me.group.position.set(0.0, 0, 3.2)
      me.group.rotation.y = Math.PI
      if (typeof camCtrl?.snapCamera === 'function') camCtrl.snapCamera(0.0, 0, 3.2, 0.0, 0.46, 6.4, camera)
    } else if (f === 2) {
      // Open Floor 2 central hall + 8-direction raycast clear angle + wall auto-fade!
      scanFloor2Walls1F13()
      me.group.position.set(0.0, 0, 2.5)
      me.group.rotation.y = Math.PI
      const pick = pickClearFloor2Angle1F13(0.0, 2.5)
      if (typeof camCtrl?.snapCamera === 'function') camCtrl.snapCamera(0.0, 0, 2.5, pick.yaw, pick.pitch, pick.dist, camera)
      setTimeout(applyFloor2WallFadeNow1F13, 30)
    } else {
      // Proven clear Floor 3 (Chapel) & Floor 4 (Rooftop Pets) open interior view!
      me.group.position.set(-6.8, 0, 4.2)
      me.group.rotation.y = Math.PI * 0.72
      if (typeof camCtrl?.snapCamera === 'function') camCtrl.snapCamera(-6.8, 0, 4.2, 2.35, 0.50, 8.6, camera)
    }
  }

  setInterval(applyFloor2WallFadeNow1F13, 95)

  // Override Reset View on Floor 2 to also use 8-direction clear angle + immediate wall fade
  if (typeof window.resetCameraStandardV261E === 'function') {
    const _prevReset1F13 = window.resetCameraStandardV261E
    window.resetCameraStandardV261E = function () {
      if (currentFloor === 2 && me?.group && typeof camCtrl?.snapCamera === 'function' && camera) {
        const px = Number(me.group.position.x || 0), pz = Number(me.group.position.z || 0)
        const pick = pickClearFloor2Angle1F13(px, pz)
        camCtrl.snapCamera(px, 0, pz, pick.yaw, pick.pitch, pick.dist, camera)
        setTimeout(applyFloor2WallFadeNow1F13, 30)
        return
      }
      return _prevReset1F13()
    }
  }

  // Keep window.__sunnyLang1F13 & 3D Queue Board texture 100% synced at boot & on language change!
  const _prevLang1F13 = applyUiLanguage
  applyUiLanguage = function (newLang) {
    window.__sunnyLang1F13 = newLang === 'vi' ? 'vi' : 'en'
    _prevLang1F13(newLang)
    setTimeout(() => { try { if (typeof refreshQueueTv3D === 'function') refreshQueueTv3D() } catch {} }, 40)
  }
  setTimeout(() => {
    window.__sunnyLang1F13 = uiLang
    try { if (typeof refreshQueueTv3D === 'function') refreshQueueTv3D() } catch {}
  }, 450)
})()

// [V26_1F14_DIRECT_QUEUE_BOARD_RETURN]
;(function initV261F14DirectQueueBoardReturn() {
  let cachedQueueTvPose1F14 = null
  let capturedSpawnPose1F14 = null

  // Capture verified initial spawn pose on 1F as guaranteed fallback
  setTimeout(() => {
    if (currentFloor === 1 && me?.group && camCtrl?.state) {
      capturedSpawnPose1F14 = {
        ax: Number(me.group.position.x || 0),
        az: Number(me.group.position.z || 4.5),
        rotY: Number(me.group.rotation.y || Math.PI),
        yaw: Number(camCtrl.state.yaw || 0),
        pitch: Math.min(0.28, Math.max(0.22, Number(camCtrl.state.pitch || 0.24))),
        dist: Math.min(6.2, Math.max(4.8, Number(camCtrl.state.distance || 5.4))),
      }
    }
  }, 260)

  function detectQueueBoardDirectPose1F14() {
    if (cachedQueueTvPose1F14) return cachedQueueTvPose1F14
    const f1 = world?.floor1Group || scene?.children?.[0]
    if (!f1 || typeof refreshQueueTv3D !== 'function') return null
    const readMats = (o) => (Array.isArray(o.material) ? o.material : [o.material]).filter(Boolean)
    const snap = new Map()
    f1.traverse((o) => {
      if (!o?.isMesh) return
      readMats(o).forEach((m, i) => {
        if (m.map) snap.set(`${o.uuid}:${i}`, { map: m.map, ver: m.map.version })
      })
    })
    window.__sunnyLang1F13 = uiLang
    try { refreshQueueTv3D() } catch {}
    let tvMesh = null
    f1.traverse((o) => {
      if (!o?.isMesh || tvMesh) return
      readMats(o).forEach((m, i) => {
        if (!m.map || tvMesh) return
        const prev = snap.get(`${o.uuid}:${i}`)
        if (!prev || prev.map !== m.map || prev.ver !== m.map.version) tvMesh = o
      })
    })
    if (!tvMesh) return null

    f1.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(tvMesh)
    if (box.isEmpty()) return null
    const center = new THREE.Vector3(), size = new THREE.Vector3()
    box.getCenter(center); box.getSize(size)

    // Determine horizontal front normal of Queue Board pointing INTO open Main Lobby (0, 2)
    const q = new THREE.Quaternion()
    tvMesh.getWorldQuaternion(q)
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(q)
    normal.y = 0
    if (size.x < size.z && Math.abs(normal.x) < 0.5) normal.set(1, 0, 0)
    else if (normal.lengthSq() < 0.01) normal.set(0, 0, 1)
    else normal.normalize()
    // Orient normal toward Lobby center (0, 2.0)
    if (normal.x * (0 - center.x) + normal.z * (2.0 - center.z) < 0) normal.multiplyScalar(-1)

    // [V26_1F16_EXACT_NDC_SOLVER] Solve exact (standOff, dist, pitch, lookYBoost) so Queue Board top edge projects to ndcY ~ +0.50 (well below top HUD bar!)
    const fovRad = ((Number(camera?.fov || 50) * Math.PI) / 180) * 0.5
    const tanHalfFov = Math.tan(fovRad)
    const evalNdcY = (camY, camDistToBoard, lookY, lookDistToBoard, ptY) => {
      const fy = lookY - camY, fz = lookDistToBoard - camDistToBoard
      const fl = Math.hypot(fy, fz) || 1
      const nfy = fy / fl, nfz = fz / fl
      const uy = -nfz, uz = nfy
      const dy = ptY - camY, dz = 0 - camDistToBoard
      const zv = dy * nfy + dz * nfz
      const yv = dy * uy + dz * uz
      return zv > 0.1 ? (yv / (zv * tanHalfFov)) : 99
    }
    let bestPose = null
    for (const candDist of [6.8, 7.6, 8.2]) {
      for (const candPitch of [0.12, 0.16, 0.22]) {
        const horiz = Math.cos(candPitch) * candDist
        const camY = Math.max(2.0, Math.sin(candPitch) * candDist + 1.35)
        for (const candStand of [2.6, 3.4, 4.2, 5.0]) {
          const axC = center.x + normal.x * candStand, azC = center.z + normal.z * candStand
          const camX = axC + normal.x * horiz, camZ = azC + normal.z * horiz
          if (!(Math.abs(axC) <= 9.5 && azC >= -4.8 && azC <= 6.5 && Math.abs(camX) <= 11.5 && camZ >= -5.5 && camZ <= 9.0)) continue
          const camDistBoard = candStand + horiz
          for (const candBoost of [0.6, 0.95, 1.25, 1.55, 1.85]) {
            const lookY = 1.15 + candBoost
            const topN = evalNdcY(camY, camDistBoard, lookY, candStand, box.max.y)
            const botN = evalNdcY(camY, camDistBoard, lookY, candStand, box.min.y)
            if (botN >= -0.15 && topN <= 0.60) {
              const err = Math.abs(topN - 0.48) + 0.04 * Math.abs(candBoost - 1.1)
              if (!bestPose || err < bestPose.err) {
                bestPose = { err, ax: axC, az: azC, pitch: candPitch, dist: candDist, lookYBoost: candBoost }
              }
            }
          }
        }
      }
    }
    const ax = bestPose ? bestPose.ax : (center.x + normal.x * 3.4)
    const az = bestPose ? bestPose.az : (center.z + normal.z * 3.4)
    const pitch = bestPose ? bestPose.pitch : 0.14
    const dist = bestPose ? bestPose.dist : 7.6
    const lookYBoost = bestPose ? bestPose.lookYBoost : 1.35
    const rotY = Math.atan2(center.x - ax, center.z - az)
    const yaw = Math.atan2(normal.x, normal.z)
    // [V26_1F16_SAVE_LOOKY_BOOST]
    cachedQueueTvPose1F14 = { ax, az, rotY, yaw, pitch, dist, lookYBoost }
    return cachedQueueTvPose1F14
  }

  setTimeout(() => { try { detectQueueBoardDirectPose1F14() } catch {} }, 600)

  // Upgrade Floor 1 branch of applyCleanFloorSpawn1F13 ONLY (Floors 2, 3 & 4 remain 100% untouched!)
  if (typeof window.applyCleanFloorSpawn1F13 === 'function') {
    const _prevApply1F13 = window.applyCleanFloorSpawn1F13
    window.applyCleanFloorSpawn1F13 = function (floorNum) {
      const f = Number(floorNum || currentFloor || 1)
      if (f === 1 && me?.group && camera) {
        window.__sunnyLang1F13 = uiLang
        try { if (typeof refreshQueueTv3D === 'function') refreshQueueTv3D() } catch {}
        // [V26_1F16_APPLY_AND_AUTOCLEAR_BOOST] Apply solved lookYBoost on 1F return & auto-clear when moving/dragging/changing floor!
        const pose = detectQueueBoardDirectPose1F14() || { ax: 0.0, az: 1.4, rotY: Math.PI, yaw: 0.0, pitch: 0.14, dist: 7.6, lookYBoost: 1.35 }
        const boostVal = Number.isFinite(Number(pose.lookYBoost)) ? Number(pose.lookYBoost) : 1.35
        me.group.position.set(pose.ax, 0, pose.az)
        me.group.rotation.y = pose.rotY
        if (camCtrl?.state) camCtrl.state.lookYBoost = boostVal
        window.__v261f16BoostOrigin = { x: pose.ax, z: pose.az }
        if (typeof camCtrl?.snapCamera === 'function') {
          camCtrl.snapCamera(pose.ax, 0, pose.az, pose.yaw, pose.pitch, pose.dist, camera)
        }
        return
      }
      if (camCtrl?.state) camCtrl.state.lookYBoost = 0
      window.__v261f16BoostOrigin = null
      return _prevApply1F13(floorNum)
    }
  }
  // [V26_1F16_CLEAR_ON_MOVE_OR_DRAG] Clear temporary Queue Board gaze lift as soon as player walks or drags camera!
  setInterval(() => {
    const origPt = window.__v261f16BoostOrigin
    if (!origPt || !camCtrl?.state || !Number(camCtrl.state.lookYBoost || 0)) return
    if (currentFloor !== 1 || !me?.group || Math.hypot(me.group.position.x - origPt.x, me.group.position.z - origPt.z) > 0.75) {
      camCtrl.state.lookYBoost = 0
      window.__v261f16BoostOrigin = null
    }
  }, 220)
  const _cv1F16 = document.getElementById('canvas-wrap')
  let _pDown1F16 = null
  if (_cv1F16) {
    _cv1F16.addEventListener('pointerdown', (e) => { _pDown1F16 = { x: e.clientX, y: e.clientY } }, { passive: true })
    _cv1F16.addEventListener('pointermove', (e) => {
      if (_pDown1F16 && e.buttons > 0 && Math.hypot(e.clientX - _pDown1F16.x, e.clientY - _pDown1F16.y) > 10 && camCtrl?.state?.lookYBoost) {
        camCtrl.state.lookYBoost = 0
        window.__v261f16BoostOrigin = null
      }
    }, { passive: true })
  }
  document.getElementById('btn-reset-cam-v261e')?.addEventListener('click', () => {
    if (camCtrl?.state) camCtrl.state.lookYBoost = 0
    window.__v261f16BoostOrigin = null
  }, true)
})()

// [V26_1F17_MOBILE_CHAT_AND_CLEANUP]
;(function initV261F17MobileChatAndCleanup() {
  // -------------------------------------------------------------------------
  // 1) RELIABLY BIND ALL REAL-DOCTOR MESHES (INCLUDING CHILD MESHES + NAMETAG SPRITE)
  // -------------------------------------------------------------------------
  function enrichAllRealDoctorMeshes1F17() {
    const entries = window.__realDocEntries1F9 || []
    if (!entries.length) return
    if (!window.__realDocMeshesByFloor1F9) window.__realDocMeshesByFloor1F9 = { 1: [], 2: [], 3: [], 4: [] }
    if (!window.__realDocMeshMap1F9) window.__realDocMeshMap1F9 = new Map()
    for (let i = 0; i < entries.length; i++) {
      const { doc, av, floor } = entries[i]
      if (!doc || !av?.group) continue
      const arr = window.__realDocMeshesByFloor1F9[floor] || (window.__realDocMeshesByFloor1F9[floor] = [])
      av.group.traverse((obj) => {
        if (!obj || (!obj.isMesh && !obj.isSprite)) return
        if (obj === av.emoteTag?.sprite) return
        obj.userData = { ...(obj.userData || {}), realDoctorId: doc.id }
        window.__realDocMeshMap1F9.set(obj, doc)
        if (!arr.includes(obj)) arr.push(obj)
      })
    }
    if (typeof window.applyAbbreviatedDoctorTags1F9 === 'function') {
      try { window.applyAbbreviatedDoctorTags1F9() } catch {}
    }
  }
  setTimeout(enrichAllRealDoctorMeshes1F17, 450)
  setTimeout(enrichAllRealDoctorMeshes1F17, 1900)

  // -------------------------------------------------------------------------
  // 2) COZY GAME-LIKE DOCTOR CHAT: SYNC BODY CLASS, AUTO-SCROLL, PROMINENT "KEEP EXPLORING" & 1-BY-1 STEPPER
  // -------------------------------------------------------------------------
  const consultPanelEl = document.getElementById('consult-panel')
  const chatBoxEl = document.getElementById('chat-box')
  const quickAnsEl = document.getElementById('quick-ans-box')
  const docReplyAlertEl = document.getElementById('v261f17-doc-reply-alert')

  function scrollChatToBottom1F17() {
    if (!chatBoxEl) return
    try { chatBoxEl.scrollTop = chatBoxEl.scrollHeight + 400 } catch {}
    setTimeout(() => { try { chatBoxEl.scrollTop = chatBoxEl.scrollHeight + 400 } catch {} }, 120)
  }

  function forceOpenDoctorChatAndScroll1F17() {
    docReplyAlertEl?.classList.add('hidden')
    if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
    if (typeof window.openConsultChatAnywhereV261A === 'function') {
      try { window.openConsultChatAnywhereV261A() } catch {}
    }
    try { window.__consultOpenAnywhereV261A = true } catch {}
    try { consultMinimized = false } catch {}
    consultPanelEl?.classList.remove('hidden')
    document.body.classList.add('v261f17-chat-open')
    syncChatLabels1F17()
    scrollChatToBottom1F17()
  }
  window.forceOpenDoctorChatAndScroll1F17 = forceOpenDoctorChatAndScroll1F17

  if (docReplyAlertEl) {
    docReplyAlertEl.onclick = forceOpenDoctorChatAndScroll1F17
  }

  function syncChatLabels1F17() {
    const isVi = uiLang === 'vi'
    const minBtn = document.getElementById('btn-min-consult')
    if (minBtn) minBtn.textContent = isVi ? '🚶 Đi dạo tiếp' : '🚶 Keep Exploring'
    const endBtn = document.getElementById('btn-back-lobby')
    if (endBtn) endBtn.textContent = isVi ? 'Kết thúc lượt khám' : 'End visit'
    const urgBtn = document.getElementById('btn-consult-urgent-v261a')
    if (urgBtn) urgBtn.textContent = isVi ? '🚨 Tôi thấy nặng hơn' : '🚨 Getting worse'
    if (docReplyAlertEl && !docReplyAlertEl.classList.contains('hidden')) {
      docReplyAlertEl.textContent = isVi ? '💬 Bác sĩ vừa nhắn! Chạm để mở chat →' : '💬 Your doctor replied! Tap to read →'
    }
  }

  // Convert multi-question Quick Answers wall into clean 1-question-at-a-time stepper!
  let _qaStepIdx1F17 = 0, _qaCollapsed1F17 = false
  function applyQuickAnswersStepper1F17() {
    if (!quickAnsEl || quickAnsEl.classList.contains('hidden')) return
    const rows = Array.from(quickAnsEl.children).filter((ch) => {
      if (!ch || ch.classList?.contains('v261f17-qa-head')) return false
      return ch.querySelectorAll('button').length >= 2
    })
    if (rows.length <= 1) return
    if (_qaStepIdx1F17 >= rows.length) _qaStepIdx1F17 = 0
    const isVi = uiLang === 'vi'
    let head = quickAnsEl.querySelector('.v261f17-qa-head')
    if (!head) {
      head = document.createElement('div')
      head.className = 'v261f17-qa-head'
      quickAnsEl.prepend(head)
    }
    // Hide any original static title div above rows
    Array.from(quickAnsEl.children).forEach((ch) => {
      if (ch !== head && !rows.includes(ch) && ch.querySelectorAll('button').length === 0) {
        ch.classList.add('v261f17-qa-hidden-row')
      }
    })
    head.innerHTML = `
      <span>⚡ ${isVi ? `Gợi ý nhanh (${_qaStepIdx1F17 + 1}/${rows.length})` : `Quick Reply (${_qaStepIdx1F17 + 1}/${rows.length})`}</span>
      <span style="display:flex;gap:4px;">
        <button type="button" class="v261f17-qa-mini-btn" data-qa-act="next">${isVi ? 'Câu sau →' : 'Next →'}</button>
        <button type="button" class="v261f17-qa-mini-btn" data-qa-act="toggle">${_qaCollapsed1F17 ? (isVi ? 'Mở' : 'Show') : (isVi ? 'Ẩn' : 'Hide')}</button>
      </span>
    `
    head.querySelector('[data-qa-act="next"]')?.addEventListener('click', () => {
      _qaCollapsed1F17 = false
      _qaStepIdx1F17 = (_qaStepIdx1F17 + 1) % rows.length
      applyQuickAnswersStepper1F17()
    })
    head.querySelector('[data-qa-act="toggle"]')?.addEventListener('click', () => {
      _qaCollapsed1F17 = !_qaCollapsed1F17
      applyQuickAnswersStepper1F17()
    })
    rows.forEach((row, idx) => {
      row.classList.toggle('v261f17-qa-hidden-row', _qaCollapsed1F17 || idx !== _qaStepIdx1F17)
      if (!row.dataset.v261f17Bound) {
        row.dataset.v261f17Bound = '1'
        row.addEventListener('click', (e) => {
          if (e.target?.closest?.('button')) {
            setTimeout(() => {
              if (_qaStepIdx1F17 + 1 < rows.length) { _qaStepIdx1F17 += 1; applyQuickAnswersStepper1F17() }
            }, 180)
          }
        })
      }
    })
  }

  // Auto-collapse quick answers when player focuses the chat input to type freely
  if (consultPanelEl) {
    consultPanelEl.addEventListener('focusin', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
        if (!_qaCollapsed1F17) { _qaCollapsed1F17 = true; applyQuickAnswersStepper1F17() }
      }
    })
  }

  // Track chat visibility & new doctor messages for clickable reply alert!
  let _lastChatMsgCount1F17 = chatBoxEl ? chatBoxEl.children.length : 0
  if (typeof MutationObserver !== 'undefined') {
    if (consultPanelEl) {
      new MutationObserver(() => {
        const open = !consultPanelEl.classList.contains('hidden')
        document.body.classList.toggle('v261f17-chat-open', open)
        if (open) {
          docReplyAlertEl?.classList.add('hidden')
          syncChatLabels1F17()
          scrollChatToBottom1F17()
          setTimeout(applyQuickAnswersStepper1F17, 60)
        }
      }).observe(consultPanelEl, { attributes: true, attributeFilter: ['class'] })
    }
    if (chatBoxEl) {
      new MutationObserver(() => {
        const cnt = chatBoxEl.children.length
        if (cnt > _lastChatMsgCount1F17) {
          const lastEl = chatBoxEl.lastElementChild
          const txt = (lastEl?.textContent || '').trim()
          const isOpen = consultPanelEl && !consultPanelEl.classList.contains('hidden')
          const isDocMsg = lastEl && !/(patient|self|user|mine)/i.test(lastEl.className || '') && txt.length > 4
          if (isOpen) {
            scrollChatToBottom1F17()
          } else if (isDocMsg && session?.ticketId && docReplyAlertEl) {
            const isVi = uiLang === 'vi'
            docReplyAlertEl.textContent = isVi ? '💬 Bác sĩ vừa nhắn! Chạm để mở chat →' : '💬 Your doctor replied! Tap to read →'
            docReplyAlertEl.classList.remove('hidden')
          }
        }
        _lastChatMsgCount1F17 = cnt
      }).observe(chatBoxEl, { childList: true })
    }
    if (quickAnsEl) {
      new MutationObserver(() => {
        _qaStepIdx1F17 = 0
        setTimeout(applyQuickAnswersStepper1F17, 30)
      }).observe(quickAnsEl, { childList: true, attributes: true, attributeFilter: ['class'] })
    }
  }

  // -------------------------------------------------------------------------
  // 3) DETECT FLOATING PAGER BUTTON ("Mở Chat / Open Chat") -> COMPACT CORNER CHIP + RELIABLE OPEN
  // -------------------------------------------------------------------------
  function styleAndWireFloatingPager1F17() {
    const candidates = document.querySelectorAll('button, [role="button"]')
    candidates.forEach((el) => {
      if (!el || el.id === 'v261f17-doc-reply-alert' || el.closest('#consult-panel, #v261f3-ctx-card, #manual-drawer, .modal-backdrop')) return
      const txt = (el.textContent || '').trim()
      if (/(Mở Chat|Open Chat|Bác sĩ đã nhắn|Doctor replied)/i.test(txt) && txt.length < 75) {
        if (!el.classList.contains('v261f17-pager-chip')) el.classList.add('v261f17-pager-chip')
        if (!el.dataset.v261f17PagerBound) {
          el.dataset.v261f17PagerBound = '1'
          el.addEventListener('click', () => setTimeout(forceOpenDoctorChatAndScroll1F17, 20))
        }
      }
    })
  }
  setInterval(styleAndWireFloatingPager1F17, 450)

  // -------------------------------------------------------------------------
  // 4) SINGLE-TOAST REWARD CLEANUP (KILL LEGACY +6 XP SOUP & POPCORN FREE LEAK) + MEI WAITING RATE LIMIT
  // -------------------------------------------------------------------------
  const _prevToast1F17 = showToast
  showToast = function (msg, ms = 2600) {
    let s = String(msg || '')
    // Suppress duplicate legacy +6 XP Special Soup toast completely!
    if (/Súp Vàng Đặc Biệt|Chef Sunny Special Soup/i.test(s) && /\+6\s*XP/i.test(s)) return
    // Strip legacy Free Cinema Popcorn voucher tail from wave toasts (also kills "Rạp Phim Free" EN leak!)
    if (/Vẫy chào|waved at|Đã vẫy chào/i.test(s)) {
      s = s.replace(/\s*[·•-]\s*(?:Nhận|Got|Earned)[^!]*?(?:Phiếu Bắp|Popcorn)[^!]*$/i, '').trim()
    }
    // If toast announces doctor replied, show clickable reply banner too!
    if (/(Bác sĩ vừa nhắn|Bác sĩ đã trả lời|Doctor replied|Your doctor sent)/i.test(s) && consultPanelEl?.classList.contains('hidden') && docReplyAlertEl) {
      docReplyAlertEl.textContent = uiLang === 'vi' ? '💬 Bác sĩ vừa nhắn! Chạm để mở chat →' : '💬 Your doctor replied! Tap to read →'
      docReplyAlertEl.classList.remove('hidden')
      return
    }
    const isUrg = /🚨|khẩn cấp|cấp cứu|emergency|15|112|911/i.test(s)
    return _prevToast1F17(s, isUrg ? Math.max(ms, 4500) : Math.min(ms, 2600))
  }

  // Rate-limit Nurse Mei repetitive waiting shouts (ES-module safe: observes emoteTag without reassigning showAvatarShout!)
  let _meiWaitCount1F17 = 0, _meiLastWaitMs1F17 = 0, _meiLastKey1F17 = '', _meiLastTicket1F17 = '', _meiSuppressKey1F17 = ''
  setInterval(() => {
    if (typeof companionNurse === 'undefined' || !companionNurse?.emoteTag?.sprite) return
    const sp = companionNurse.emoteTag.sprite
    if (!sp.visible) return
    const key = String(companionNurse.emoteTag.lastKey || '')
    if (!key) return
    const isWaitingReminder = /(bác sĩ|chờ|lượt|hàng đợi|doctor|waiting|queue|pager|kiểm tra|nhắn)/i.test(key)
    if (!isWaitingReminder) return
    if (key === _meiSuppressKey1F17) { sp.visible = false; return }
    const tId = String(session?.ticketId || '')
    if (tId !== _meiLastTicket1F17) { _meiLastTicket1F17 = tId; _meiWaitCount1F17 = 0; _meiLastWaitMs1F17 = 0; _meiLastKey1F17 = ''; _meiSuppressKey1F17 = '' }
    if (key !== _meiLastKey1F17) {
      const busyUi = document.body.classList.contains('v261f17-chat-open') || document.body.classList.contains('v261f5-ctx-open')
      const now = Date.now()
      if (busyUi || _meiWaitCount1F17 >= 2 || (now - _meiLastWaitMs1F17) < 240000) {
        _meiSuppressKey1F17 = key
        sp.visible = false
        return
      }
      _meiWaitCount1F17 += 1; _meiLastWaitMs1F17 = now; _meiLastKey1F17 = key
    }
  }, 260)

  syncChatLabels1F17()
  const _prevLang1F17 = applyUiLanguage
  applyUiLanguage = function (newLang) {
    _prevLang1F17(newLang)
    setTimeout(() => { syncChatLabels1F17(); applyQuickAnswersStepper1F17() }, 40)
  }
})()

// [V26_STG1_BIG_BUILD_CONTROLLER]
;(function initV26StagingBigBuild() {
  const isLocalHostStg = /^(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/i.test(window.location.hostname || '')
  const qaSimEnabled = isLocalHostStg && new URLSearchParams(window.location.search).get('qa_sim') === '1'
  let qaUnlockOverride = false
  let qaSimDateOffsetDays = 0

  function getEffectiveLevelStg1() {
    if (qaUnlockOverride) return 4
    return Math.max(1, Number(playerProfile?.level || 1))
  }
  function syncLevelAndGatesStg1() {
    const eff = getEffectiveLevelStg1()
    window.__v26StagingEffLvl = eff
    document.body.classList.toggle('v26stg1-lv1', eff < 2)
    if (typeof window.__syncStoryBarriersStg1 === 'function') {
      try { window.__syncStoryBarriersStg1(eff, uiLang) } catch {}
    }
    syncLv1VisibleDoctorsStg1()
    refreshRoleMissionPillStg1()
  }

  let _lastGateToastStg1 = 0
  window.__notifyStoryGateStaging = function (zoneId, reqLvl) {
    const now = Date.now()
    if (now - _lastGateToastStg1 < 2200) return
    _lastGateToastStg1 = now
    const isVi = uiLang === 'vi'
    const msg = reqLvl >= 3
      ? (isVi ? '🏗️ Khu mở rộng Cấp 3 — Đồng nghiệp cũ của Kevin sẽ tới tiếp sức ở 350 XP!' : '🏗️ Lv.3 Expansion — Kevin’s old colleagues join to help at 350 XP!')
      : (isVi ? '🏗️ Khu mở rộng Cấp 2 — Kevin đang chờ vốn đầu tư (120 XP)!' : '🏗️ Lv.2 Expansion — Kevin is waiting for Lv.2 funding (120 XP)!')
    showToast(msg, 2600)
  }

  // -------------------------------------------------------------------------
  // 1) DEDICATED REAL-DOCTOR PROFILE CARD (EN & VI, DESKTOP & MOBILE — NEVER BEHIND CHAT!)
  // -------------------------------------------------------------------------
  const docCardEl = document.getElementById('v26-doc-profile-card')
  function closeDedicatedDocCardStg1() {
    if (!docCardEl) return
    docCardEl.classList.add('hidden')
    document.body.classList.remove('v26stg1-modal-open')
  }

  function openDedicatedDocProfileStg1(doc) {
    if (!doc || !docCardEl) return
    // Never open behind an active Doctor Chat panel!
    const chatOpen = !document.getElementById('consult-panel')?.classList.contains('hidden')
    if (chatOpen) return
    if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
    const isVi = uiLang === 'vi'
    const abbr = typeof window.abbreviateDoctorName1F8 === 'function'
      ? window.abbreviateDoctorName1F8(doc.name || doc.display_name || 'Doctor', isVi)
      : (doc.name || 'Doctor')
    const spec = isVi ? (doc.specVi || doc.specEn || 'Bác sĩ chuyên khoa') : (doc.specEn || doc.specVi || 'Specialist Physician')
    const bio = isVi
      ? (doc.bioVi || doc.bioEn || 'Bác sĩ đồng hành cùng BS. Kevin tại cộng đồng SunnyCare.')
      : (doc.bioEn || doc.bioVi || 'Partner physician practicing alongside Dr. Kevin at SunnyCare.')
    const city = doc.city || 'Sachse'
    const verifiedExpIds = new Set(['doc_linh_phan', 'doc_minh_nguyen', 'doc_sarah_chen'])
    const showExp = (doc.verifiedExp || verifiedExpIds.has(String(doc.id))) && doc.exp
    const expBadge = showExp
      ? `<span class="v26-doc-badge">⭐ ${isVi ? `${doc.exp} năm kinh nghiệm` : `${doc.exp} yrs experience`}</span>`
      : ''

    docCardEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
        <div>
          <div style="font-size:16px;font-weight:900;color:#0f172a;">🩺 ${abbr}</div>
          <div style="font-size:12.5px;font-weight:700;color:#0f766e;margin-top:2px;">${spec}</div>
        </div>
        <button id="v26-doc-close-btn" type="button" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:999px;width:30px;height:30px;font-weight:900;cursor:pointer;">✕</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;">
        <span class="v26-doc-badge">📍 ${city}</span>
        <span class="v26-doc-badge">🏥 ${isVi ? 'Hồ sơ trong game' : 'In-game profile'}</span>
        ${expBadge}
      </div>
      <p style="font-size:13px;line-height:1.48;color:#334155;margin:0 0 8px;">${bio}</p>
      <div style="font-size:11px;color:#64748b;margin-bottom:10px;">
        ${isVi ? 'Hồ sơ giới thiệu trong game · Chưa gắn liên kết ngoài, SĐT, giá hay đánh giá.' : 'In-game community profile · No external links, phone, fees, or ratings.'}
      </div>
      <button id="v26-doc-checkin-btn" type="button" class="v26-kevin-btn is-primary">
        ${isVi ? '🩺 Đăng Ký Khám Tại Lễ Tân →' : '🩺 Check In at Reception →'}
      </button>
    `
    docCardEl.classList.remove('hidden')
    document.body.classList.add('v26stg1-modal-open')
    document.getElementById('v26-doc-close-btn')?.addEventListener('click', closeDedicatedDocCardStg1)
    document.getElementById('v26-doc-checkin-btn')?.addEventListener('click', () => {
      closeDedicatedDocCardStg1()
      if (typeof window.approachAndOpenCtxV261F3 === 'function' && typeof RECEPTION_FRONT_POS !== 'undefined') {
        window.approachAndOpenCtxV261F3(RECEPTION_FRONT_POS.x, RECEPTION_FRONT_POS.z, 'reception')
      } else {
        document.getElementById('btn-checkin-open')?.click()
      }
    })
  }
  window.openInGameDoctorProfileCard1F8 = openDedicatedDocProfileStg1

  // Keep 2 open Lv.1 colleague doctors right in the 2 open 1F front clinics (1 verified exp + 1 unverified!)
  let lv1DoctorIdsStg1 = new Set()
  function syncLv1VisibleDoctorsStg1() {
    const entries = window.__realDocEntries1F9 || []
    if (!entries.length) return
    if (lv1DoctorIdsStg1.size === 0) {
      const f1Clinics = entries.filter((e) => e && e.floor === 1 && e.doc && e.doc.room !== 'surgery_room')
      const verified = f1Clinics.find((e) => e.doc.exp) || f1Clinics[0]
      const other = f1Clinics.find((e) => e !== verified && !e.doc.exp) || f1Clinics[1]
      if (verified) {
        verified.doc.verifiedExp = true
        lv1DoctorIdsStg1.add(String(verified.doc.id))
        if (verified.av?.group) verified.av.group.position.set(-6.5, 0, -11.5)
      }
      if (other) {
        lv1DoctorIdsStg1.add(String(other.doc.id))
        if (other.av?.group) other.av.group.position.set(6.5, 0, -11.5)
      }
    }
    const eff = getEffectiveLevelStg1()
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i]
      if (!e?.av?.group || !e.doc) continue
      const isLv1Colleague = lv1DoctorIdsStg1.has(String(e.doc.id))
      if (eff < 2) e.av.group.visible = isLv1Colleague && e.floor === 1
      else if (eff < 3) e.av.group.visible = e.doc.room !== 'surgery_room' && e.floor === 1
      else e.av.group.visible = true
    }
  }
  setTimeout(syncLv1VisibleDoctorsStg1, 650)
  setTimeout(syncLv1VisibleDoctorsStg1, 2100)

  // -------------------------------------------------------------------------
  // 2) DR. KEVIN 3D AVATAR IN MAIN LOBBY + 7-BEAT 60s INTRO DIALOGUE (EN & VI)
  // -------------------------------------------------------------------------
  let kevinAvStg1 = null
  const KEVIN_POS_STG1 = { x: -4.2, z: -1.6 }

  function bindDrKevinAvatarStg1() {
    if (window.__kevinNpcStg1?.group) {
      kevinAvStg1 = window.__kevinNpcStg1
      try { kevinAvStg1.setLang(uiLang) } catch {}
    }
  }
  setTimeout(bindDrKevinAvatarStg1, 250)
  setTimeout(bindDrKevinAvatarStg1, 1400)

  const KEVIN_BEATS_VI = [
    'Chào bạn mới tới thị trấn! Mình là bác sĩ Kevin — mừng bạn ghé SunnyCare.',
    'Sau nhiều năm dành dụm, mình quyết định mở nơi này: một bệnh viện nhỏ vui nhộn, khám chữa bệnh miễn phí cho cộng đồng.',
    'Bất ngờ nhất là một người đồng nghiệp cũ trong thành phố đã đồng ý về chung tay mở phòng khám đầu tiên cùng mình.',
    'Hiện tại SunnyCare vẫn còn nhỏ ấm cúng thôi. Những cánh cửa có biển gỗ là dự định mở rộng khi bệnh viện có thêm vốn đầu tư.',
    'Ở đây bạn cứ thoải mái là một vị khách, một bệnh nhân mới — cần khám thì ghé Lễ Tân, bác sĩ sẽ nhắn qua máy báo bất cứ khi nào bạn đi dạo.',
    'Y tá Mei cũng sẽ đồng hành và hỏi thăm sức khỏe bạn mỗi ngày. Còn đói bụng thì ghé Căn Tin nhận chén Súp Vàng nóng của Đầu bếp Sunny nhé!',
    'Chúc bạn thấy nhẹ nhàng và khỏe lên từng ngày ở SunnyCare. Bạn muốn bắt đầu từ đâu trước nào?',
  ]
  const KEVIN_BEATS_EN = [
    "Welcome to town, friend! I'm Dr. Kevin — so glad you found SunnyCare.",
    'After saving up for years, I finally opened this place — a warm, playful little clinic offering free care for everyone.',
    'Best surprise of all? An old colleague from town jumped in to help me run our very first exam rooms together.',
    'SunnyCare is still small and cozy for now. Those wooden signs mark future wings I hope to expand once we get more support.',
    'Right now, just relax as our guest and new patient. Need a check-up? Reception will get you set up with a pager while you roam.',
    "Nurse Mei will check in on you each day to see how you're feeling. Hungry? Chef Sunny serves warm Golden Soup right in the Canteen!",
    'I hope you feel right at home and healthier every day here. Where would you like to start first?',
  ]

  const kevinCardEl = document.getElementById('v26-kevin-intro-card')
  let _kevinBeatIdx = 0

  function markKevinIntroDoneStg1() {
    try { localStorage.setItem('sunnycare_kevin_intro_v1', '1') } catch {}
    if (kevinCardEl) kevinCardEl.classList.add('hidden')
    document.body.classList.remove('v26stg1-modal-open')
    if (session?.playerId) {
      fetch('/api/kevin/intro-complete', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname }),
      }).then((r) => r.ok ? r.json() : null).then((d) => {
        if (d?.profile && typeof applyPlayerProfile === 'function') applyPlayerProfile(d.profile, false)
      }).catch(() => {})
    }
    refreshRoleMissionPillStg1()
  }

  function renderKevinBeatStg1() {
    if (!kevinCardEl) return
    const isVi = uiLang === 'vi'
    const beats = isVi ? KEVIN_BEATS_VI : KEVIN_BEATS_EN
    const idx = Math.max(0, Math.min(beats.length - 1, _kevinBeatIdx))
    const isLast = idx === beats.length - 1
    kevinCardEl.innerHTML = `
      <div class="v26-kevin-head">
        <div class="v26-kevin-who">
          <span>🩺 ${isVi ? 'BS. Kevin' : 'Dr. Kevin'}</span>
          <span class="v26-kevin-step">${idx + 1}/${beats.length}</span>
        </div>
        <button id="v26-kevin-skip-btn" type="button" class="v26-kevin-skip">${isVi ? 'Bỏ qua' : 'Skip'}</button>
      </div>
      <div class="v26-kevin-text">${beats[idx]}</div>
      <div class="v26-kevin-actions">
        ${!isLast
          ? `<button id="v26-kevin-next-btn" type="button" class="v26-kevin-btn is-primary">${isVi ? 'Tiếp →' : 'Next →'}</button>`
          : `
            <button id="v26-kevin-act-recep" type="button" class="v26-kevin-btn is-primary">${isVi ? '🩺 Đăng ký khám tại Lễ Tân' : '🩺 Check in at Reception'}</button>
            <button id="v26-kevin-act-canteen" type="button" class="v26-kevin-btn">${isVi ? '🍲 Ghé Căn Tin gặp Đầu bếp Sunny' : '🍲 Visit Chef Sunny at the Canteen'}</button>
            <button id="v26-kevin-act-stroll" type="button" class="v26-kevin-btn">${isVi ? '🚶 Tự do dạo Sảnh Chính' : '🚶 Stroll around the Main Lobby'}</button>
          `
        }
      </div>
    `
    kevinCardEl.classList.remove('hidden')
    document.body.classList.add('v26stg1-modal-open')
    document.getElementById('v26-kevin-skip-btn')?.addEventListener('click', markKevinIntroDoneStg1)
    document.getElementById('v26-kevin-next-btn')?.addEventListener('click', () => { _kevinBeatIdx += 1; renderKevinBeatStg1() })
    document.getElementById('v26-kevin-act-recep')?.addEventListener('click', () => {
      markKevinIntroDoneStg1()
      if (typeof window.approachAndOpenCtxV261F3 === 'function' && typeof RECEPTION_FRONT_POS !== 'undefined') {
        window.approachAndOpenCtxV261F3(RECEPTION_FRONT_POS.x, RECEPTION_FRONT_POS.z, 'reception')
      }
    })
    document.getElementById('v26-kevin-act-canteen')?.addEventListener('click', () => {
      markKevinIntroDoneStg1()
      if (typeof window.walkCleanlyToChefSunny1F8 === 'function') window.walkCleanlyToChefSunny1F8()
    })
    document.getElementById('v26-kevin-act-stroll')?.addEventListener('click', markKevinIntroDoneStg1)
  }

  window.startKevinIntroDialogueStg1 = function (forceReplay = false) {
    const already = localStorage.getItem('sunnycare_kevin_intro_v1') === '1' || Boolean(playerProfile?.kevinIntroSeen)
    if (!forceReplay && already) { refreshRoleMissionPillStg1(); return }
    if (typeof window.closeWorldCtxCardV261F3 === 'function') window.closeWorldCtxCardV261F3()
    closeDedicatedDocCardStg1()
    _kevinBeatIdx = 0
    renderKevinBeatStg1()
  }

  function openKevinNpcCardStg1() {
    if (typeof window.openWorldCtxCardV261F3 !== 'function') { window.startKevinIntroDialogueStg1(true); return }
    const isVi = uiLang === 'vi'
    const xp = Number(playerProfile?.xp || 0)
    window.openWorldCtxCardV261F3(
      isVi ? '🩺 BS. Kevin · Người sáng lập' : '🩺 Dr. Kevin · Founder',
      isVi ? `Tiến độ mở rộng Cấp 2: ${xp}/120 XP` : `Lv.2 Expansion Progress: ${xp}/120 XP`,
      [
        {
          cls: 'is-primary',
          label: isVi ? '📋 Mục tiêu hiện tại của bạn' : '📋 Your current goal',
          run: () => { window.closeWorldCtxCardV261F3(); runPrimaryMissionGuideStg1() },
        },
        {
          label: isVi ? '💬 Nghe lại câu chuyện SunnyCare' : '💬 Replay SunnyCare story',
          run: () => { window.closeWorldCtxCardV261F3(); window.startKevinIntroDialogueStg1(true) },
        },
        {
          label: isVi ? '🏗️ Kế hoạch mở rộng Cấp 2' : '🏗️ Lv.2 Expansion Plan',
          run: () => {
            window.closeWorldCtxCardV261F3()
            showToast(isVi ? '🏗️ Đạt 120 XP (Cấp 2), Kevin nhận đầu tư mở Phòng Gym, Rạp Phim, Khu Trẻ Em & Nhà Nguyện!' : '🏗️ At 120 XP (Lv.2), Kevin receives funding to open Gym, Cinema, Kids Zone & Chapel!', 3400)
          },
        },
      ]
    )
  }

  // Click handler for BS. Kevin + Town Homes (Lv.4 lock story note)
  const _stgRay = new THREE.Raycaster(), _stgPtr = new THREE.Vector2(), _stgWrap = document.getElementById('canvas-wrap')
  let _stgDownX = 0, _stgDownY = 0
  if (_stgWrap) {
    _stgWrap.addEventListener('pointerdown', (e) => { _stgDownX = e.clientX; _stgDownY = e.clientY }, false)
    _stgWrap.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - _stgDownX, e.clientY - _stgDownY) > 16 || !camera) return
      if (!document.getElementById('consult-panel')?.classList.contains('hidden')) return
      if (document.body.classList.contains('v26stg1-modal-open')) return
      const rect = _stgWrap.getBoundingClientRect()
      _stgPtr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      _stgPtr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      _stgRay.setFromCamera(_stgPtr, camera)
      if (currentFloor === 1 && kevinAvStg1?.group) {
        const kMeshes = []
        kevinAvStg1.group.traverse((o) => { if (o && (o.isMesh || o.isSprite)) kMeshes.push(o) })
        const kh = _stgRay.intersectObjects(kMeshes, false)
        if (kh.length && kh[0].distance < 22) {
          window.__lastNonDocInteractMs1F11 = performance.now()
          setTimeout(() => { try { clickTarget = null } catch {} }, 0)
          openKevinNpcCardStg1()
          return
        }
      }
      if (currentFloor === 1 && me?.group && (me.group.position.x > 16 || Math.abs(me.group.position.z) > 45)) {
        const hMeshes = window.__sachseTownHomeMeshesStg1 || []
        const hh = hMeshes.length ? _stgRay.intersectObjects(hMeshes, false) : []
        if (hh.length && hh[0].distance < 34) {
          const isVi = uiLang === 'vi'
          showToast(isVi ? '🏡 Khu dân cư Meadowview — Mở mua & trang trí nhà ở Cấp 4 (Bác sĩ cộng đồng)!' : '🏡 Meadowview Neighborhood — Home buying & decorating unlocks at Lv.4 (Community Doctor)!', 3000)
        }
      }
    }, false)
  }

  // -------------------------------------------------------------------------
  // 3) NURSE MEI DAILY CARE ("Chăm sóc mỗi ngày" — 1 tap, 0 XP farm, symptom-aware!)
  // -------------------------------------------------------------------------
  function getTodayStrStg1() {
    const d = new Date(Date.now() + qaSimDateOffsetDays * 86400000)
    return d.toISOString().slice(0, 10)
  }
  function openMeiDailyCareCardStg1() {
    if (typeof window.openWorldCtxCardV261F3 !== 'function') return
    const isVi = uiLang === 'vi'
    const dc = playerProfile?.meiDailyCare || {}
    const today = getTodayStrStg1()
    const lastSym = (ticketData?.symptoms || dc.lastSymptom || '').trim()
    const doneToday = dc.lastDate === today
    if (doneToday) {
      window.openWorldCtxCardV261F3(
        isVi ? '💛 Y Tá Mei · Đã hỏi thăm hôm nay' : '💛 Nurse Mei · Checked in today',
        isVi ? `Chuỗi chăm sóc: ${dc.streak || 1} ngày · Hẹn gặp bạn ngày mai nhé!` : `Care streak: ${dc.streak || 1} day(s) · See you tomorrow!`,
        [{ label: isVi ? '😊 Cảm ơn Mei!' : '😊 Thanks, Mei!', run: () => window.closeWorldCtxCardV261F3() }]
      )
      return
    }
    const q = lastSym
      ? (isVi ? `Lần trước bạn nhắc tới "${lastSym.slice(0, 38)}". Hôm nay bạn thấy trong người thế nào rồi?` : `Last time you mentioned "${lastSym.slice(0, 38)}". How are you feeling today?`)
      : (isVi ? 'Chào ngày mới! Hôm nay sức khỏe và giấc ngủ của bạn ổn chứ?' : 'Good to see you today! How are your energy and rest feeling?')

    const submitCare = (mood, replyVi, replyEn) => {
      window.closeWorldCtxCardV261F3()
      fetch('/api/mei/daily-care', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, nickname: session.nickname, mood, symptom: lastSym, simDate: today }),
      }).then((r) => r.ok ? r.json() : null).then((d) => {
        if (d?.profile && typeof applyPlayerProfile === 'function') applyPlayerProfile(d.profile, false)
        showToast(isVi ? replyVi : replyEn, 3000)
        refreshRoleMissionPillStg1()
      }).catch(() => {})
    }
    window.openWorldCtxCardV261F3(
      isVi ? '💛 Y Tá Mei · Chăm sóc mỗi ngày' : '💛 Nurse Mei · Daily Care',
      q,
      [
        { cls: 'is-primary', label: isVi ? '😊 Đỡ hơn nhiều rồi' : '😊 Feeling much better', run: () => submitCare('better', '💛 Mei đã ghi nhận sức khỏe bạn tiến triển tốt!', '💛 Mei noted you are feeling much better!') },
        { label: isVi ? '😐 Vẫn hơi mệt / khó chịu' : '😐 Still a bit uncomfortable', run: () => submitCare('same', '💛 Nghỉ ngơi và uống nước ấm nhé — cần thì ghé Lễ Tân bất cứ lúc nào!', '💛 Rest & stay hydrated — visit Reception anytime if needed!') },
        { label: isVi ? '🩺 Muốn đăng ký khám lại' : '🩺 I want a check-up', run: () => { submitCare('recheck', '🩺 Đang dẫn bạn tới Lễ Tân đăng ký khám...', '🩺 Guiding you to Reception...'); if (typeof window.approachAndOpenCtxV261F3 === 'function' && typeof RECEPTION_FRONT_POS !== 'undefined') window.approachAndOpenCtxV261F3(RECEPTION_FRONT_POS.x, RECEPTION_FRONT_POS.z, 'reception') } },
      ]
    )
  }
  window.openMeiDailyCareCardStg1 = openMeiDailyCareCardStg1

  // Intercept openWorldCtxCardV261F3 to tailor Lv.1 cards cleanly (max 3 options!):
  // - Chef Sunny at Lv.1: hide "Giao suất ER" staff job
  // - Nurse Mei: include "💛 Chăm sóc mỗi ngày" as option 3
  // - Reception at Lv.1: keep Check-in / Queue + 1-tap to Lv.1 Colleague Doctor & Canteen
  if (typeof window.openWorldCtxCardV261F3 === 'function') {
    const _rawOpenCtxStg1 = window.openWorldCtxCardV261F3
    window.openWorldCtxCardV261F3 = function (title, sub, actions = []) {
      const eff = getEffectiveLevelStg1()
      const isVi = uiLang === 'vi'
      let nextActs = Array.isArray(actions) ? actions.slice() : []
      if (eff < 2 && /(Đầu Bếp Sunny|Chef Sunny)/i.test(String(title || ''))) {
        nextActs = nextActs.filter((a) => !/(Giao suất ER|Deliver ER|ER Meal)/i.test(String(a?.label || '')))
      }
      if (/(Y Tá Mei|Nurse Mei)/i.test(String(title || ''))) {
        const hasDaily = nextActs.some((a) => /(Chăm sóc mỗi ngày|Daily Care)/i.test(String(a?.label || '')))
        if (!hasDaily) {
          if (nextActs.length >= 3) nextActs = nextActs.slice(0, 2)
          nextActs.push({ label: isVi ? '💛 Chăm sóc mỗi ngày' : '💛 Daily Care', run: openMeiDailyCareCardStg1 })
        }
      }
      if (eff < 2 && /(Lễ Tân|Reception)/i.test(String(title || ''))) {
        if (nextActs.length >= 3) nextActs = nextActs.slice(0, 2)
        nextActs.push({
          label: isVi ? '👨‍⚕️ Gặp Bác sĩ đồng nghiệp (1F)' : '👨‍⚕️ Meet Clinic Doctors (1F)',
          run: () => {
            window.closeWorldCtxCardV261F3()
            if (typeof warpPlayerTo === 'function') warpPlayerTo(-4.0, -9.5, Math.PI)
          },
        })
      }
      if (eff < 2 && /(Thang Máy|Elevator)/i.test(String(title || ''))) {
        window.__notifyStoryGateStaging('elevator', 2)
        return
      }
      return _rawOpenCtxStg1(title, sub, nextActs.slice(0, 3))
    }
  }

  // -------------------------------------------------------------------------
  // 4) 1-LINE ROLE & MAIN MISSION PILL (Clear Why / Where / Who / Step 1..3)
  // -------------------------------------------------------------------------
  const rolePillEl = document.getElementById('v26-role-mission-pill')
  function getMissionStateStg1() {
    const isVi = uiLang === 'vi'
    const eff = getEffectiveLevelStg1()
    const hasActiveTicket = Boolean(session?.ticketId && ticketData && ticketData.status !== 'completed')
    const hasEverCheckedIn = Boolean(playerProfile?.hasCheckedIn || hasActiveTicket)
    const meiDone = Boolean(playerProfile?.meiDailyCare?.lastDate)
    if (eff >= 2) {
      return {
        text: isVi ? `⭐ Cấp ${eff} · Khám phá SunnyCare & Phố Meadowview →` : `⭐ Lv.${eff} · Explore SunnyCare & Meadowview Town →`,
        run: () => document.getElementById('minimap-wrap')?.click(),
      }
    }
    if (!hasEverCheckedIn) {
      return {
        text: isVi ? '🩺 Bệnh nhân mới · Bước 1/3: Gặp Lễ Tân đăng ký khám →' : '🩺 New Patient · Step 1/3: Check in at Reception →',
        run: () => { if (typeof window.approachAndOpenCtxV261F3 === 'function' && typeof RECEPTION_FRONT_POS !== 'undefined') window.approachAndOpenCtxV261F3(RECEPTION_FRONT_POS.x, RECEPTION_FRONT_POS.z, 'reception') },
      }
    }
    if (hasActiveTicket) {
      return {
        text: isVi ? '🍲 Bệnh nhân mới · Bước 2/3: Chờ bác sĩ — ghé Đầu bếp Sunny ăn Súp Vàng →' : '🍲 New Patient · Step 2/3: While waiting, grab Golden Soup at Canteen →',
        run: () => { if (typeof window.walkCleanlyToChefSunny1F8 === 'function') window.walkCleanlyToChefSunny1F8() },
      }
    }
    if (!meiDone) {
      return {
        text: isVi ? '💛 Bệnh nhân mới · Bước 3/3: Chạm Y tá Mei để hỏi thăm mỗi ngày →' : '💛 New Patient · Step 3/3: Tap Nurse Mei for Daily Care →',
        run: openMeiDailyCareCardStg1,
      }
    }
    const xp = Number(playerProfile?.xp || 0)
    return {
      text: isVi ? `🏡 Bệnh nhân mới (${xp}/120 XP) · Dạo phố Sachse & gặp BS. Kevin →` : `🏡 New Patient (${xp}/120 XP) · Stroll Sachse Town or visit Dr. Kevin →`,
      run: () => { if (typeof warpPlayerTo === 'function') warpPlayerTo(26, -42, Math.PI) },
    }
  }
  function runPrimaryMissionGuideStg1() { getMissionStateStg1().run() }
  function refreshRoleMissionPillStg1() {
    if (!rolePillEl) return
    const st = getMissionStateStg1()
    rolePillEl.textContent = st.text
    rolePillEl.classList.remove('hidden')
  }
  if (rolePillEl) rolePillEl.onclick = () => runPrimaryMissionGuideStg1()
  setInterval(refreshRoleMissionPillStg1, 1500)

  // -------------------------------------------------------------------------
  // 5) 2D SCREEN-SPACE NON-OVERLAPPING NAMEPLATE CULLING (ZERO OVERLAP, ZERO FLICKER!)
  // -------------------------------------------------------------------------
  const _npWorld = new THREE.Vector3(), _npProj = new THREE.Vector3()
  const _npVisUntil = new WeakMap()
  setInterval(() => {
    if (!camera || !scene) return
    const activeGroup = currentFloor === 1 ? world?.floor1Group : currentFloor === 2 ? world?.floor2Group : currentFloor === 3 ? world?.floor3Group : world?.floor4Group
    if (!activeGroup) return
    const w = window.innerWidth || 1280, h = window.innerHeight || 720
    const isMobile = w <= 680
    // [V26_STG2_STABLE_NAMEPLATES] Generous budget + tighter collision box prevents rotation blink-out
    const maxLabels = isMobile ? 4 : 8
    const boxHalfW = isMobile ? 54 : 62, boxHalfH = 15
    const now = performance.now()

    const cands = []
    const pushAv = (av, prio) => {
      if (!av?.group?.visible || !av?.nameTag?.sprite) return
      const sp = av.nameTag.sprite
      sp.getWorldPosition(_npWorld)
      const dist = camera.position.distanceTo(_npWorld)
      if (dist > (prio >= 2 ? 26 : 19)) { sp.visible = false; return }
      _npProj.copy(_npWorld).project(camera)
      if (_npProj.z > 1 || _npProj.z < -1 || Math.abs(_npProj.x) > 0.96 || _npProj.y > 0.72 || _npProj.y < -0.92) {
        sp.visible = false; return
      }
      cands.push({ sp, prio, dist, sx: (_npProj.x * 0.5 + 0.5) * w, sy: (-_npProj.y * 0.5 + 0.5) * h })
    }

    if (currentFloor === 1) {
      pushAv(kevinAvStg1, 3)
      pushAv(world?.recepNpc, 3)
      pushAv(world?.chefNpc, 3)
      pushAv(companionNurse, 2)
    }
    ;(window.__realDocEntries1F9 || []).forEach((e) => { if (e && e.floor === currentFloor && e.av?.group?.visible) pushAv(e.av, 2) })
    if (typeof otherPlayers !== 'undefined' && otherPlayers?.forEach) {
      otherPlayers.forEach((op) => { if (op?.av && Number(op.floor || 1) === currentFloor) pushAv(op.av, 2) })
    }

    cands.sort((a, b) => (b.prio - a.prio) || (a.dist - b.dist))
    const placed = []
    for (let i = 0; i < cands.length; i++) {
      const c = cands[i]
      const overlaps = placed.some((p) => Math.abs(p.sx - c.sx) < boxHalfW * 2 && Math.abs(p.sy - c.sy) < boxHalfH * 2)
      const keep = !overlaps && placed.length < maxLabels
      if (keep) {
        placed.push(c)
        c.sp.visible = true
        _npVisUntil.set(c.sp, now + 1250)
      } else {
        const holdUntil = _npVisUntil.get(c.sp) || 0
        if (overlaps || now > holdUntil) c.sp.visible = false
      }
    }
  }, 140)

  // -------------------------------------------------------------------------
  // 6) SYNCHRONIZED NORTH-UP SACHSE / MEADOWVIEW MINIMAP & FULL MAP OVERRIDE
  // -------------------------------------------------------------------------
  function drawSachseNorthUpMapStg1(canvas, isFull) {
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const W = canvas.width, H = canvas.height
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#e8f4df'; ctx.fillRect(0, 0, W, H)

    // World bounds X in [-106, 126], Z in [-108, 108] -> North (-Z) is UP!
    const toX = (wx) => ((wx + 106) / 232) * W
    const toY = (wz) => ((wz + 108) / 216) * H

    // Park green patch (J.K. Sachse Park SW)
    ctx.fillStyle = '#bbf7d0'
    ctx.fillRect(toX(-62), toY(66), toX(-14) - toX(-62), toY(98) - toY(66))

    // Streets (exact Google Map skeleton)
    const drawRoad = (x1, z1, x2, z2, lw, col = '#64748b') => {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(toX(x1), toY(z1)); ctx.lineTo(toX(x2), toY(z2)); ctx.stroke()
    }
    const rW = isFull ? 6 : 3
    drawRoad(-80, -102, 82, -102, rW) // Canyon Crest Dr
    drawRoad(-20, -80, 14, -82, rW * 0.85) // Harvest Bend Ln
    drawRoad(14, -82, 42, -76, rW * 0.85)
    drawRoad(-48, -102, -48, -58, rW * 0.85) // Forest Ridge Trl
    drawRoad(-18, -80, -18, -58, rW * 0.85) // Fairmeadow Trl
    drawRoad(-64, -58, 42, -58, rW * 1.05, '#475569') // Meadowview Ln
    drawRoad(42, -102, 42, 58, rW * 1.05, '#475569') // Clearmeadow Ln
    drawRoad(74, -102, 74, -8, rW * 0.85) // Graystone Dr
    drawRoad(74, -10, 96, -34, rW * 0.85)
    drawRoad(96, -34, 120, -92, rW * 0.95) // Cody Ln
    drawRoad(-104, 58, 45, 58, rW * 1.45, '#334155') // Ranch Rd
    drawRoad(44, 58, 122, 96, rW * 1.45, '#334155')

    // Hospital footprint (South of Meadowview, West of Clearmeadow, North of Ranch)
    ctx.fillStyle = '#0d9488'
    ctx.fillRect(toX(-15), toY(-44), toX(15) - toX(-15), toY(44) - toY(-44))
    // Parking & Drop-off between Meadowview Ln & Hospital
    ctx.fillStyle = '#cbd5e1'
    ctx.fillRect(toX(-10), toY(-54), toX(34) - toX(-10), toY(-44) - toY(-54))
    // Red-Roof Church on East side of Clearmeadow Ln (facing West, ZERO house number!)
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(toX(50), toY(7), toX(63) - toX(50), toY(21) - toY(7))
    // Woodbridge Pool (NE)
    ctx.fillStyle = '#06b6d4'
    ctx.fillRect(toX(79), toY(-93), toX(97) - toX(79), toY(-79) - toY(-93))
    // Montessori Academy (South across Ranch Rd)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(toX(4), toY(71), toX(25) - toX(4), toY(84) - toY(71))

    // Labels & North compass
    ctx.fillStyle = '#0f172a'
    ctx.font = isFull ? 'bold 11px -apple-system, sans-serif' : 'bold 8px -apple-system, sans-serif'
    ctx.fillText('N ↑', W - (isFull ? 32 : 20), isFull ? 18 : 11)
    if (isFull) {
      ctx.fillText('Canyon Crest Dr', toX(-30), toY(-104))
      ctx.fillText('Meadowview Ln', toX(-46), toY(-61))
      ctx.fillText('Clearmeadow Ln', toX(45), toY(-30))
      ctx.fillText('Ranch Rd', toX(-10), toY(54))
      ctx.fillStyle = '#ffffff'; ctx.fillText('🏥 SunnyCare', toX(-13), toY(2))
      ctx.fillStyle = '#991b1b'; ctx.fillText('⛪ Church', toX(48), toY(30))
      ctx.fillStyle = '#0369a1'; ctx.fillText('🏊 Pool', toX(79), toY(-72))
      ctx.fillStyle = '#166534'; ctx.fillText('🌳 J.K. Sachse Park', toX(-58), toY(85))
      ctx.fillStyle = '#b45309'; ctx.fillText('🏫 Montessori', toX(2), toY(94))
    }

    // Live red player dot!
    if (me?.group) {
      const px = toX(Number(me.group.position.x || 0)), py = toY(Number(me.group.position.z || 0))
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(px, py, isFull ? 6 : 4, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke()
    }
  }

  // [V26_STG1B_SAFE_MAP_OVERRIDE] Safe try/catch wrapper so minimap override can NEVER crash boot
  try {
    if (typeof renderFloorPlanOnCanvasV19 === 'function') {
      const _prevMapRenderStg1 = renderFloorPlanOnCanvasV19
      renderFloorPlanOnCanvasV19 = function (canvas, fl, isFull) {
        if (Number(fl || 1) === 1) { drawSachseNorthUpMapStg1(canvas, Boolean(isFull)); return }
        return _prevMapRenderStg1(canvas, fl, isFull)
      }
    }
  } catch (err) { console.warn('[STG1B] map override skipped:', err) }

  // Add 1-tap "Stroll Sachse Town / Back to Lobby" button inside Full Map modal
  const fullMapLeg = document.getElementById('full-map-legend')
  if (fullMapLeg && !document.getElementById('v26-btn-stroll-town')) {
    const wrap = document.createElement('div')
    wrap.style.cssText = 'display:flex;gap:6px;margin-top:8px;'
    wrap.innerHTML = `
      <button id="v26-btn-stroll-town" type="button" class="btn btn-teal" style="flex:1;padding:7px;font-size:12px;">🏡 Dạo phố Meadowview / Sachse</button>
      <button id="v26-btn-back-lobby-map" type="button" class="btn" style="flex:1;padding:7px;font-size:12px;">🏥 Về Sảnh Chính 1F</button>
    `
    fullMapLeg.after(wrap)
    document.getElementById('v26-btn-stroll-town')?.addEventListener('click', () => {
      document.getElementById('modal-full-map')?.classList.add('hidden')
      if (currentFloor !== 1 && typeof switchHospitalFloor === 'function') switchHospitalFloor(1)
      if (typeof warpPlayerTo === 'function') warpPlayerTo(34, 8, Math.PI * 0.5)
    })
    document.getElementById('v26-btn-back-lobby-map')?.addEventListener('click', () => {
      document.getElementById('modal-full-map')?.classList.add('hidden')
      if (currentFloor !== 1 && typeof switchHospitalFloor === 'function') switchHospitalFloor(1)
      if (typeof warpPlayerTo === 'function') warpPlayerTo(0, 3.2, Math.PI)
    })
  }

  // -------------------------------------------------------------------------
  // 7) RELIABLE DOCTOR REPLY POLLING ALERT (fires even when chat minimized!)
  // -------------------------------------------------------------------------
  let _lastSeenDocMsgIdStg1 = ''
  setInterval(() => {
    const msgs = Array.isArray(ticketData?.messages) ? ticketData.messages : []
    const lastDoc = [...msgs].reverse().find((m) => m && (m.role === 'doctor' || m.role === 'assistant'))
    if (!lastDoc) return
    const key = String(lastDoc.id || lastDoc.createdAt || lastDoc.text?.slice(0, 24) || '')
    if (!key || key === _lastSeenDocMsgIdStg1) return
    const wasEmpty = _lastSeenDocMsgIdStg1 === ''
    _lastSeenDocMsgIdStg1 = key
    const chatHidden = document.getElementById('consult-panel')?.classList.contains('hidden')
    const alertBtn = document.getElementById('v261f17-doc-reply-alert')
    if (!wasEmpty && chatHidden && alertBtn) {
      alertBtn.textContent = uiLang === 'vi' ? '💬 Bác sĩ vừa nhắn! Chạm để mở chat →' : '💬 Your doctor replied! Tap to read →'
      alertBtn.classList.remove('hidden')
    }
  }, 1100)

  // -------------------------------------------------------------------------
  // 8) LOCALHOST/LAN-ONLY ?qa_sim=1 HELPER BAR (auto-disabled on Render!)
  // -------------------------------------------------------------------------
  const qaBar = document.getElementById('v26-qa-sim-bar')
  if (qaSimEnabled && qaBar) {
    qaBar.innerHTML = `
      <button type="button" data-qa="reply">QA: Sim Doc Reply</button>
      <button type="button" data-qa="nextday">QA: Mei Next Day</button>
      <button type="button" data-qa="unlock">QA: Lv1/Lv4 Toggle</button>
      <button type="button" data-qa="church">QA: Church</button>
      <button type="button" data-qa="pool">QA: Pool</button>
      <button type="button" data-qa="park">QA: Park</button>
      <button type="button" data-qa="kevin">QA: Kevin Intro</button>
    `
    qaBar.classList.remove('hidden')
    qaBar.addEventListener('click', (e) => {
      const act = e.target?.getAttribute?.('data-qa')
      if (!act) return
      if (act === 'reply') {
        if (!session?.ticketId) { showToast('Check in first to test Doctor Reply!', 2500); return }
        fetch('/api/qa/sim-doctor-reply', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticketId: session.ticketId, lang: uiLang }),
        }).then((r) => r.ok ? r.json() : null).then((d) => {
          if (d?.ticket) { ticketData = d.ticket; if (typeof renderConsultHud === 'function') renderConsultHud() }
          const ab = document.getElementById('v261f17-doc-reply-alert')
          if (ab) { ab.textContent = uiLang === 'vi' ? '💬 Bác sĩ vừa nhắn! Chạm để mở chat →' : '💬 Your doctor replied! Tap to read →'; ab.classList.remove('hidden') }
        }).catch(() => {})
      } else if (act === 'nextday') {
        qaSimDateOffsetDays += 1
        showToast(`QA: Simulated date ${getTodayStrStg1()} — tap Nurse Mei!`, 2400)
        openMeiDailyCareCardStg1()
      } else if (act === 'unlock') {
        qaUnlockOverride = !qaUnlockOverride
        syncLevelAndGatesStg1()
        showToast(qaUnlockOverride ? 'QA: Lv.4 All Floors & Wings Unlocked!' : 'QA: Back to Lv.1 Patient Mode', 2200)
      } else if (act === 'church') { if (typeof warpPlayerTo === 'function') warpPlayerTo(42, 14, Math.PI * 0.5) }
      else if (act === 'pool') { if (typeof warpPlayerTo === 'function') warpPlayerTo(86, -74, Math.PI) }
      else if (act === 'park') { if (typeof warpPlayerTo === 'function') warpPlayerTo(-38, 66, 0) }
      else if (act === 'kevin') { window.startKevinIntroDialogueStg1(true) }
    })
  }

  // Sync on profile update, language switch & boot!
  if (typeof applyPlayerProfile === 'function') {
    const _prevProfStg1 = applyPlayerProfile
    applyPlayerProfile = function (...args) {
      const r = _prevProfStg1.apply(this, args)
      syncLevelAndGatesStg1()
      return r
    }
  }
  const _prevLangStg1 = applyUiLanguage
  applyUiLanguage = function (newLang) {
    _prevLangStg1(newLang)
    const isVi = newLang === 'vi'
    if (typeof kevinAvStg1?.setLang === 'function') kevinAvStg1.setLang(newLang)
    const stBtn = document.getElementById('v26-btn-stroll-town')
    if (stBtn) stBtn.textContent = isVi ? '🏡 Dạo phố Meadowview / Sachse' : '🏡 Stroll Meadowview / Sachse'
    const bkBtn = document.getElementById('v26-btn-back-lobby-map')
    if (bkBtn) bkBtn.textContent = isVi ? '🏥 Về Sảnh Chính 1F' : '🏥 Back to 1F Lobby'
    if (kevinCardEl && !kevinCardEl.classList.contains('hidden')) renderKevinBeatStg1()
    syncLevelAndGatesStg1()
  }
  setTimeout(syncLevelAndGatesStg1, 600)
})()


// [V26_STG2B_ORIENTED_MAP_AND_ANTI_POPIN]
;(function initV26Stg2bOrientedMapAndRender() {
  function enforceStg2bRenderStability() {
    try {
      if (typeof camera !== 'undefined' && camera) {
        let dirty = false
        if (Number(camera.far || 0) < 1050) { camera.far = 1100; dirty = true }
        if (Number(camera.near || 0) < 0.24) { camera.near = 0.25; dirty = true }
        if (dirty && typeof camera.updateProjectionMatrix === 'function') camera.updateProjectionMatrix()
      }
      if (typeof scene !== 'undefined' && scene && scene.fog) {
        if ('far' in scene.fog && Number(scene.fog.far || 0) < 950) {
          scene.fog.near = Math.max(Number(scene.fog.near || 0), 320)
          scene.fog.far = 1020
        }
        if ('density' in scene.fog && Number(scene.fog.density || 0) > 0.001) scene.fog.density = 0.0006
      }
      if (typeof world !== 'undefined' && world?.floor1Group) {
        world.floor1Group.traverse((o) => { if (o && o.isMesh && !o.userData?.isAvatarPart) o.frustumCulled = false })
      }
    } catch {}
  }
  setTimeout(enforceStg2bRenderStability, 120)
  setTimeout(enforceStg2bRenderStability, 1300)
  setInterval(() => {
    try {
      if (typeof camera !== 'undefined' && camera && Number(camera.far || 0) < 1050) {
        camera.far = 1100; camera.near = Math.max(Number(camera.near || 0.25), 0.25); camera.updateProjectionMatrix()
      }
    } catch {}
  }, 1600)

  // 1:1 Synchronized Oriented Minimap (+X = Right/North straight out of Main Gate, +Z = Down/East -> Clearmeadow!)
  function drawOrientedMeadowviewMapStg2b(canvas, isFull) {
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const W = canvas.width, H = canvas.height
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#dff0d4'; ctx.fillRect(0, 0, W, H)

    // [V26_STG2E_MINIMAP_SYNC] Expanded bounds X in [-176, 140] (316m) matching 4-col Hospital (-105..+15), Ranch Rd (-126), Park (-156) & School (-148)
    const toX = (wx) => ((wx + 176) / 316) * W
    const toY = (wz) => ((wz + 92) / 214) * H

    // J.K. Sachse Park (Behind-Left across Ranch Rd)
    ctx.fillStyle = '#bbf7d0'
    ctx.fillRect(toX(-172), toY(-60), toX(-140) - toX(-172), toY(-12) - toY(-60))

    // Bright concrete residential roads
    ctx.fillStyle = '#f3efe4'
    ctx.fillRect(toX(61.5), toY(-86), toX(71.5) - toX(61.5), toY(49) - toY(-86))     // Meadowview Ln
    ctx.fillRect(toX(-121), toY(49), toX(118) - toX(-121), toY(59) - toY(49))        // Clearmeadow Ln (RIGHT/BOTTOM!)
    ctx.fillRect(toX(71.5), toY(-29), toX(108) - toX(71.5), toY(-20) - toY(-29))     // Harvest Bend Ln (LEFT/TOP!)
    ctx.fillRect(toX(100), toY(-20), toX(108) - toX(100), toY(49) - toY(-20))        // Harvest Bend Curve
    ctx.fillRect(toX(71.5), toY(11), toX(100) - toX(71.5), toY(16.6) - toY(11))      // Side Alley
    ctx.fillRect(toX(118), toY(-90), toX(126) - toX(118), toY(98) - toY(-90))        // Canyon Crest Dr
    ctx.fillRect(toX(14), toY(84.5), toX(118) - toX(14), toY(91.5) - toY(84.5))      // Graystone Dr

    // Cody Ln NE diagonal + Ranch Rd South diagonal
    ctx.strokeStyle = '#f3efe4'; ctx.lineWidth = isFull ? 5 : 2.5; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(toX(14), toY(88)); ctx.lineTo(toX(88), toY(120)); ctx.stroke()
    // [V26_STG2E_MINIMAP_RANCH_HOSP] Ranch Rd at x = -126 + full 4-column Hospital footprint (-105..+15)
    ctx.strokeStyle = '#475569'; ctx.lineWidth = isFull ? 7 : 3.5
    ctx.beginPath(); ctx.moveTo(toX(-126), toY(-90)); ctx.lineTo(toX(-126), toY(59)); ctx.lineTo(toX(-162), toY(120)); ctx.stroke()

    ctx.fillStyle = '#64748b'
    ctx.fillRect(toX(20), toY(5), toX(38) - toX(20), toY(39) - toY(5))
    ctx.fillRect(toX(38), toY(28), toX(61.5) - toX(38), toY(35) - toY(28))
    ctx.fillRect(toX(25.5), toY(39), toX(32.5) - toX(25.5), toY(49) - toY(39))

    ctx.fillStyle = '#0f766e'
    ctx.fillRect(toX(-105), toY(-44), toX(-15) - toX(-105), toY(44) - toY(-44))
    ctx.fillStyle = '#0d9488'
    ctx.fillRect(toX(-15), toY(-44), toX(15) - toX(-15), toY(44) - toY(-44))
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath(); ctx.arc(toX(25), toY(3), isFull ? 5 : 2.5, 0, Math.PI * 2); ctx.fill()

    // 3 Signature Front Houses along Meadowview Ln (2F Porch Left, Hero Center, Rustic Right)
    ctx.fillStyle = '#844231'; ctx.fillRect(toX(41), toY(-29.5), toX(52) - toX(41), toY(-14.5) - toY(-29.5))
    ctx.fillStyle = '#e6dec9'; ctx.fillRect(toX(41), toY(-9.5), toX(52) - toX(41), toY(5.5) - toY(-9.5))
    ctx.fillStyle = '#ab6047'; ctx.fillRect(toX(41), toY(10.5), toX(52) - toX(41), toY(24.5) - toY(10.5))
    // Opposite AC House & Harvest Bend Corner House
    ctx.fillStyle = '#9c523c'; ctx.fillRect(toX(80.5), toY(-10), toX(92.5) - toX(80.5), toY(6) - toY(-10))
    ctx.fillRect(toX(83), toY(-48), toX(95) - toX(83), toY(-33) - toY(-48))

    // Landmarks: Red-Roof Church (East of Clearmeadow), Woodbridge Pool (NE), Montessori (South)
    ctx.fillStyle = '#dc2626'; ctx.fillRect(toX(9), toY(64), toX(23) - toX(9), toY(77) - toY(64))
    ctx.fillStyle = '#06b6d4'; ctx.fillRect(toX(96), toY(85), toX(112) - toX(96), toY(107) - toY(85))
    // [V26_STG2E_MINIMAP_SCHOOL_LABELS]
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(toX(-154), toY(7), toX(-142) - toX(-154), toY(29) - toY(7))

    // Compass N -> + Labels
    ctx.fillStyle = '#0f172a'
    ctx.font = isFull ? 'bold 11px -apple-system, sans-serif' : 'bold 8px -apple-system, sans-serif'
    ctx.fillText('N →', W - (isFull ? 32 : 20), isFull ? 18 : 11)
    if (isFull) {
      ctx.fillText('Meadowview Ln', toX(56), toY(-68))
      ctx.fillText('Clearmeadow Ln', toX(32), toY(56))
      ctx.fillText('Harvest Bend', toX(73), toY(-22))
      ctx.fillText('Ranch Rd', toX(-134), toY(-64))
      ctx.fillStyle = '#ffffff'; ctx.fillText('🏥 SunnyCare', toX(-48), toY(4))
      ctx.fillStyle = '#991b1b'; ctx.fillText('⛪ Chapel', toX(6), toY(85))
      ctx.fillStyle = '#0369a1'; ctx.fillText('🏊 Pool', toX(92), toY(115))
      ctx.fillStyle = '#166534'; ctx.fillText('🌳 Park', toX(-168), toY(-34))
      ctx.fillStyle = '#b45309'; ctx.fillText('🏫 School', toX(-162), toY(38))
    }

    if (typeof me !== 'undefined' && me?.group) {
      const px = toX(Number(me.group.position.x || 0)), py = toY(Number(me.group.position.z || 0))
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(px, py, isFull ? 6 : 4, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke()
    }
  }

  try {
    if (typeof renderFloorPlanOnCanvasV19 === 'function') {
      const _prevMapStg2b = renderFloorPlanOnCanvasV19
      renderFloorPlanOnCanvasV19 = function (canvas, fl, isFull) {
        if (Number(fl || 1) === 1) { drawOrientedMeadowviewMapStg2b(canvas, Boolean(isFull)); return }
        return _prevMapStg2b(canvas, fl, isFull)
      }
    }
  } catch {}

  // Update 1-tap Stroll Town button: stand on Meadowview Ln facing right toward Clearmeadow T-junction!
  const strollBtn = document.getElementById('v26-btn-stroll-town')
  if (strollBtn) {
    const clone = strollBtn.cloneNode(true)
    strollBtn.replaceWith(clone)
    clone.addEventListener('click', () => {
      document.getElementById('modal-full-map')?.classList.add('hidden')
      if (typeof currentFloor !== 'undefined' && currentFloor !== 1 && typeof switchHospitalFloor === 'function') switchHospitalFloor(1)
      if (typeof warpPlayerTo === 'function') warpPlayerTo(65.0, 26.0, 0)
    })
  }
})()
