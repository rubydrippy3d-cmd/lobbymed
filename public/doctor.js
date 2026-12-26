import * as THREE from 'three'
import { DEPARTMENTS_5, createTranslator, getLocalizedNpcLines } from '/i18n.js?v=254c'
import {
  AI_DOCTOR_DESK_POS,
  DEPT_LIST,
  DIRECTOR_DESK_SEAT_POS,
  PATIENT_MAIN_CHAIR_POS,
  SIDE_CHAIR_SLOTS,
  animateAvatarLocomotion,
  applyBandage,
  buildHospitalWorld,
  createAvatar,
  setAvatarUniform,
  createOrbitCameraController,
  resolveHospitalMovement,
  showAvatarShout,
  showLiveShoutCard,
  updateSpriteText,
} from '/world.js?v=254c'

// --- AUTH STATE ---
const AUTH_TOKEN_KEY = 'lobbymed_staff_token_v1'
let authToken = ''
try { authToken = localStorage.getItem(AUTH_TOKEN_KEY) || '' } catch {}
let currentStaffUser = null

function getMyPlayerId() {
  if (!currentStaffUser) return ''
  return currentStaffUser.role === 'admin' ? 'dir-chief-001' : `staff-${currentStaffUser.id}`
}
function getMyLobbyRole() {
  if (!currentStaffUser) return 'director'
  return currentStaffUser.role === 'admin' ? 'director' : 'staff_doctor'
}
function getMyDisplayLabel() {
  if (!currentStaffUser) return '👑 Viện Trưởng'
  return currentStaffUser.role === 'admin'
    ? `👑 ${currentStaffUser.displayName || 'Viện Trưởng'}`
    : `🩺 ${currentStaffUser.displayName || 'Bác Sĩ'}`
}
function headers() {
  const h = { 'Content-Type': 'application/json' }
  if (authToken) h['Authorization'] = `Bearer ${authToken}`
  return h
}

// --- SOUND NOTIFICATION (DING-DONG FOR CHECK-IN / REPLIES / LABS) ---
function playAdminDing(pattern = [660, 880]) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    pattern.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.14)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.34)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(ctx.currentTime + i * 0.14)
      osc.stop(ctx.currentTime + i * 0.14 + 0.36)
    })
  } catch {}
}

// --- 3D SCENE (EXACT SAME HOSPITAL WORLD AS PATIENTS) ---
const scene = new THREE.Scene()
scene.background = new THREE.Color('#9cd3f5')
const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 720)
camera.position.set(-4.0, 7.8, -4.5)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.getElementById('canvas-wrap').appendChild(renderer.domElement)

const world = buildHospitalWorld(scene)
const tDoc = createTranslator(() => 'vi')
world.applyWorldLanguage('vi', tDoc, getLocalizedNpcLines('vi'))
if (typeof world.setCinemaUnlockedVisual === 'function') world.setCinemaUnlockedVisual(true)

// Controllable Director / Staff Doctor Avatar — HIDDEN until logged in!
const dirMe = createAvatar('#1d4e4a', '👑 Viện Trưởng', 'director')
dirMe.group.position.set(DIRECTOR_DESK_SEAT_POS.x, 0.25, DIRECTOR_DESK_SEAT_POS.z)
dirMe.group.visible = false
scene.add(dirMe.group)

// Stand-in avatars for in-room patients (visible even when patient tab is idle)
const mainDeskPatientProxy = createAvatar('#e85d56', 'Bệnh nhân', 'patient')
mainDeskPatientProxy.group.position.set(PATIENT_MAIN_CHAIR_POS.x, 0.25, PATIENT_MAIN_CHAIR_POS.z)
mainDeskPatientProxy.group.rotation.y = Math.PI
mainDeskPatientProxy.group.visible = false
scene.add(mainDeskPatientProxy.group)

const sideChairProxies = {}
SIDE_CHAIR_SLOTS.forEach((sc) => {
  const av = createAvatar('#457b9d', 'Ghế chờ', 'patient')
  av.group.position.set(sc.x, 0.25, sc.z)
  av.group.rotation.y = -Math.PI / 2
  av.group.visible = false
  scene.add(av.group)
  sideChairProxies[sc.slot] = av
})

const liveLobbyAvatars = new Map()
const seenShoutIds = new Set()
const shoutFeedEl = document.getElementById('shout-feed')

// --- UNIFIED CAMERA CONTROLLER (1 VIEW: ORBIT + ZOOM ANYTIME, SEATED OR WALKING!) ---
// 'seated_desk': Director sits at desk next to AI Doctor; camera orbits the shared Exam Room desks (zoom 4m..22m!)
// 'free_walk': Only Director stands up and walks around Exam Room & Lobby; AI Doctor NPC keeps working!
let cameraMode = 'seated_desk'
let hospitalHalfW = 13.0
let aiDoctorActivity = 'idle'
let aiPausedGlobal = false
let pendingDocImg = ''
let jumpY = 0
let jumpVy = 0

const DESK_FOCUS = { x: 0.4, y: 0.2, z: -12.9 }

const keys = {}
let clickTarget = null
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()

const camCtrl = createOrbitCameraController(renderer.domElement, {
  initialYaw: -0.28,
  initialPitch: 0.44,
  initialDistance: 12.2,
  minDistance: 4.0,
  maxDistance: 128.0,
  onShortClick: (e) => {
    if (!currentStaffUser) return
    const rect = renderer.domElement.getBoundingClientRect()
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(mouse, camera)
    if (typeof handleArchitectCanvasClickV24 === 'function' && handleArchitectCanvasClickV24(raycaster)) return
    const pHitMeshes = []
    for (const [pid, av] of liveLobbyAvatars.entries()) {
      if (av.body && av.head) {
        av.body.userData = { dirClickPlayer: pid, nick: av.playerNick || 'Visitor' }
        av.head.userData = av.body.userData
        pHitMeshes.push(av.body, av.head)
      }
    }
    const pHits = raycaster.intersectObjects(pHitMeshes, false)
    if (pHits.length > 0 && typeof openDirectorGiftModalV24 === 'function') {
      openDirectorGiftModalV24(pHits[0].object.userData.dirClickPlayer)
      return
    }
    if (typeof world.getStaffPickMeshes === 'function') {
      const sHits = raycaster.intersectObjects(world.getStaffPickMeshes(typeof dirFloorV24 !== 'undefined' ? dirFloorV24 : 1), false)
      if (sHits.length > 0) {
        const ud = sHits[0].object.userData || {}
        if (ud.dirStaffId && typeof startBossHighFiveStaffV254 === 'function') {
          startBossHighFiveStaffV254(ud.dirStaffId, ud.dirStaffName || 'Staff')
          return
        }
      }
    }
    const hits = raycaster.intersectObjects(world.getActiveWalkables ? world.getActiveWalkables() : [world.examFloor, world.lobbyFloor, world.rug], false)
    if (hits.length > 0) {
      clickTarget = hits[0].point.clone()
      cameraMode = 'free_walk'
      updateCameraButtons()
    }
  },
})

window.addEventListener('keydown', (e) => {
  if (!currentStaffUser) return
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
  const k = e.key.toLowerCase()
  keys[k] = true
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    cameraMode = 'free_walk'
    clickTarget = null
    updateCameraButtons()
  }
  if (e.code === 'Space') {
    e.preventDefault()
    cameraMode = 'free_walk'
    if (jumpY <= 0.02) jumpVy = 6.4
    updateCameraButtons()
  }
})
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false })

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

function isDirInLobby() { return dirMe.group.position.z > -7.0 }

function updateCameraButtons() {
  const sitBtn = document.getElementById('btn-sit-desk')
  const lobBtn = document.getElementById('btn-go-lobby')
  const supBtn = document.getElementById('btn-toggle-supervise')
  const rightOpen = !document.getElementById('doc-right').classList.contains('hidden')
  if (sitBtn) sitBtn.classList.toggle('btn-amber', cameraMode === 'seated_desk')
  if (lobBtn) lobBtn.textContent = isDirInLobby() ? '🩺 Về Phòng Khám' : '🚶 Ra Sảnh'
  if (supBtn) supBtn.classList.toggle('btn-primary', rightOpen)
}

function sitAtDirectorDesk() {
  clickTarget = null
  cameraMode = 'seated_desk'
  dirMe.group.position.set(DIRECTOR_DESK_SEAT_POS.x, 0.25, DIRECTOR_DESK_SEAT_POS.z)
  dirMe.group.rotation.y = 0
  camCtrl.state.yaw = -0.28
  camCtrl.state.pitch = 0.44
  camCtrl.state.distance = 12.2
  updateCameraButtons()
}

document.getElementById('btn-sit-desk').onclick = () => {
  sitAtDirectorDesk()
  showToast('🪑 Đã ngồi vào Bàn Giám Sát — kéo chuột để xoay, cuộn chuột để zoom xa/gần thoải mái!')
}

// Stroll out to Lobby WITHOUT closing Supervise Panel so you can supervise AI Doctor live while walking!
document.getElementById('btn-go-lobby').onclick = () => {
  clickTarget = null
  if (isDirInLobby()) {
    sitAtDirectorDesk()
    showToast('🩺 Đã quay lại Bàn Giám Sát trong Phòng Khám.')
  } else {
    dirMe.group.position.set(4.5, 0, -4.2)
    cameraMode = 'free_walk'
    camCtrl.state.distance = 9.5
    showToast('🚶 Đã ra Sảnh giao lưu! Bác Sĩ AI vẫn làm việc tiếp và khung Bàn Giám Sát vẫn mở cho bạn theo dõi live.')
  }
  updateCameraButtons()
}

document.getElementById('btn-toggle-supervise').onclick = () => {
  document.getElementById('doc-right').classList.toggle('hidden')
  updateCameraButtons()
}

// --- TOAST & GEMINI ---
let toastTimer = null
function showToast(msg, ms = 3600) {
  const el = document.getElementById('toast-banner')
  if (!el) return
  el.textContent = msg
  el.classList.remove('hidden')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.add('hidden'), ms)
}

const GEMINI_KEY_NAMES = ['lobbymed_gemini_key', 'med_snack_gemini_key', 'gemini_api_key']
function getGeminiKey() {
  for (const k of GEMINI_KEY_NAMES) {
    const v = (localStorage.getItem(k) || '').trim()
    if (v.length > 15) return v
  }
  return ''
}
async function askGemini(prompt) {
  let key = getGeminiKey()
  if (!key) {
    const entered = window.prompt('Nhập Gemini API Key cá nhân (chỉ lưu trên trình duyệt này):')
    if (!entered || !entered.trim()) return ''
    key = entered.trim()
    localStorage.setItem('lobbymed_gemini_key', key)
  }
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(key)
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.3, maxOutputTokens: 450 } }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`)
  return (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim()
}

// --- STATE & NOTIFICATIONS TRACKER ---
let tickets = []
let activeId = ''
let activeEmailDrafts = null
let activeEmailTab = 'email1FreeUpsell'
let lastBriefData = null
let sideChairsMap = { 1: null, 2: null, 3: null }
let doorShouldOpen = false
let lastAnalytics = null

let hasLoadedQueueOnce = false
const knownTicketIds = new Set()
const knownMsgCounts = new Map()
const knownLabCounts = new Map()

document.getElementById('doc-stats-chip')?.addEventListener('click', () => {
  if (!lastAnalytics) { showToast('📊 Chưa tải được thống kê người chơi.'); return }
  showToast(
    `📊 Online: ${lastAnalytics.currentOnline} · Tổng người chơi: ${lastAnalytics.uniqueVisitors} · Hôm nay: ${lastAnalytics.todayUnique} · Lượt vào: ${lastAnalytics.totalSessions} · Đỉnh online: ${lastAnalytics.peakOnline} · Ca khám: ${lastAnalytics.totalTickets}`,
    6500
  )
})

const STATUS_VI = {
  waiting: '🟡 Chờ duyệt đơn',
  called: '🚪 Đã mở cửa mời vào',
  in_consult: '💬 Đang trong phòng khám',
  awaiting_labs: '🏥 Chờ khám thực tế / KQ XN',
  report_ready: '✓ Đã trả phân tích',
  left: '🚪 Đã rời bệnh viện',
  completed: '🏁 Hoàn tất ca',
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function hideRightPanel() {
  document.getElementById('doc-right').classList.add('hidden')
  updateCameraButtons()
}
function clearSelectedCase() {
  activeId = ''
  document.getElementById('ws-active-wrap').classList.add('hidden')
  document.getElementById('ws-empty').classList.remove('hidden')
  renderQueueCards()
}

document.getElementById('btn-close-chat').onclick = () => hideRightPanel()
document.getElementById('btn-toggle-queue').onclick = () => {
  const left = document.getElementById('doc-left')
  left.classList.toggle('hidden')
  shoutFeedEl.style.left = left.classList.contains('hidden') ? '16px' : '312px'
}
document.getElementById('btn-hide-queue').onclick = () => {
  document.getElementById('doc-left').classList.add('hidden')
  shoutFeedEl.style.left = '16px'
}

// --- LIVE AI STATUS & SUPERVISE PAUSE / RESUME ---
function renderAiSuperviseHeader() {
  const pill = document.getElementById('ai-live-pill')
  const desc = document.getElementById('ai-live-desc')
  const gBtn = document.getElementById('btn-toggle-ai-global')
  if (!pill || !gBtn) return

  if (aiPausedGlobal) {
    pill.textContent = '⏸️ Đang tạm dừng'
    pill.className = 'ai-status-pill paused'
    desc.textContent = 'Muse đang tạm nghỉ — bạn toàn quyền điều khiển & nhắn tin không sợ bị đè tin.'
    gBtn.textContent = '▶️ Tiếp tục Muse 24/7'
    gBtn.className = 'btn btn-teal'
  } else if (aiDoctorActivity === 'typing') {
    pill.textContent = '⌨️ Đang gõ câu trả lời...'
    pill.className = 'ai-status-pill thinking'
    desc.textContent = 'Muse đang soạn câu trả lời trực tiếp cho bệnh nhân.'
    gBtn.textContent = '⏸️ Tạm dừng Muse'
    gBtn.className = 'btn btn-amber'
  } else if (aiDoctorActivity === 'thinking') {
    pill.textContent = '🤔 Đang tra Med Snack...'
    pill.className = 'ai-status-pill thinking'
    desc.textContent = 'Muse đang quét cơ sở dữ liệu y khoa để chọn câu hỏi phù hợp.'
    gBtn.textContent = '⏸️ Tạm dừng Muse'
    gBtn.className = 'btn btn-amber'
  } else {
    pill.textContent = '🟢 Đang trực 24/7'
    pill.className = 'ai-status-pill'
    desc.textContent = 'Tự động tiếp nhận & tư vấn 24/7 · Bạn có thể đi dạo mà vẫn theo dõi live.'
    gBtn.textContent = '⏸️ Tạm dừng Muse'
    gBtn.className = 'btn btn-amber'
  }
}

document.getElementById('btn-toggle-ai-global').onclick = async () => {
  const nextPaused = !aiPausedGlobal
  const res = await fetch('/api/muse/ai-pause', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ paused: nextPaused }),
  })
  if (res.ok) {
    aiPausedGlobal = nextPaused
    renderAiSuperviseHeader()
    showToast(nextPaused ? '⏸️ Đã tạm dừng Bác Sĩ AI (Muse) — Viện Trưởng đang tiếp quản!' : '▶️ Đã bật lại chế độ Muse tự động 24/7!')
    await loadQueue()
  }
}

document.getElementById('btn-toggle-ai-case').onclick = async () => {
  if (!activeId) return
  const t = tickets.find((x) => x.id === activeId)
  if (!t) return
  const nextPaused = !Boolean(t.aiPaused)
  const res = await fetch(`/api/muse/ticket/${encodeURIComponent(activeId)}/ai-pause`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ paused: nextPaused }),
  })
  if (res.ok) {
    showToast(nextPaused ? `⏸️ Đã tạm dừng Muse riêng cho ca #${t.ticketCode}.` : `🤖 Muse tiếp tục hỗ trợ ca #${t.ticketCode}.`)
    await loadQueue()
  }
}

async function dismissTicket(id, code, isOnline) {
  if (isOnline && !window.confirm(`Bệnh nhân #${code} vẫn đang online. Xóa đơn check-in này?`)) return
  const res = await fetch(`/api/muse/ticket/${encodeURIComponent(id)}`, { method: 'DELETE', headers: headers() })
  if (res.ok) {
    if (activeId === id) clearSelectedCase()
    await loadQueue()
  }
}

function renderQueueCards() {
  const listEl = document.getElementById('queue-list')
  listEl.innerHTML = tickets.length ? '' : '<div style="font-size:12px;color:var(--muted);">Chưa có bệnh nhân nào check-in.</div>'
  let alertCount = 0
  tickets.forEach((t) => {
    const last = (t.messages || []).slice(-1)[0]
    const needsReply = t.isOnline && last && last.role === 'patient' && ['in_consult', 'awaiting_labs'].includes(t.status)
    const isWaiting = t.status === 'waiting'
    if (isWaiting || needsReply) alertCount += 1
    const card = document.createElement('div')
    card.className = 'q-card' + (t.id === activeId ? ' active' : '') + (t.leftHospital ? ' is-left' : '')
    card.innerHTML = `
      <button type="button" class="q-close" title="Tắt / xóa đơn">×</button>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
        <strong>#${esc(t.ticketCode)} ${esc(t.nickname)}</strong>
        ${needsReply ? '<span style="color:#c0392b;font-size:11px;font-weight:800;">● Mới</span>' : ''}
      </div>
      <div style="margin:4px 0;display:flex;gap:4px;flex-wrap:wrap;">
        ${(() => { const d = DEPARTMENTS_5[t.department] || DEPARTMENTS_5.internal; return `<span class="st-badge" style="background:${d.color};color:#fff;">${d.icon} ${esc(d.shortVi)}</span>` })()}
        <span class="st-badge st-${esc(t.status)}">${t.status === 'awaiting_labs' && t.hasLabUpload ? '📄 ĐÃ NỘP KQ XN' : (STATUS_VI[t.status] || esc(t.status))}</span>
        ${t.aiPaused ? '<span class="st-badge" style="background:#fdecea;color:#922b21;">⏸️ Dừng AI</span>' : ''}
        ${t.trollStrikes > 0 ? `<span class="st-badge" style="background:#fff3cd;color:#856404;">⚠️ ${t.trollStrikes}/3</span>` : ''}
      </div>
      <div style="font-size:11.5px;color:var(--muted);">${esc(t.symptoms.slice(0, 65))}</div>
    `
    card.querySelector('.q-close').onclick = (e) => { e.stopPropagation(); void dismissTicket(t.id, t.ticketCode, t.isOnline) }
    card.onclick = () => selectTicket(t.id)
    listEl.appendChild(card)
  })
  const dot = document.getElementById('q-notif-dot')
  if (dot) {
    dot.textContent = String(alertCount)
    dot.classList.toggle('hidden', alertCount === 0)
  }
}

function syncRoomPatientProxies() {
  const mainTkt = tickets.find((t) => !t.sideChair && ['in_consult', 'called'].includes(t.storedStatus || t.status))
  const liveHasMain = mainTkt && liveLobbyAvatars.has(mainTkt.playerId) && liveLobbyAvatars.get(mainTkt.playerId).inRoom
  if (mainTkt && !liveHasMain) {
    mainDeskPatientProxy.group.visible = true
    mainDeskPatientProxy.bodyMat.color.set(mainTkt.color || '#e85d56')
    updateSpriteText(mainDeskPatientProxy.nameTag, `#${mainTkt.ticketCode} ${mainTkt.nickname}`)
    applyBandage(mainDeskPatientProxy, mainTkt.bandageZone || 'none')
  } else {
    mainDeskPatientProxy.group.visible = false
  }

  ;[1, 2, 3].forEach((slot) => {
    const info = sideChairsMap[slot]
    const proxy = sideChairProxies[slot]
    if (!proxy) return
    if (info) {
      const fullTkt = tickets.find((x) => x.id === info.id)
      const liveInRoom = fullTkt && liveLobbyAvatars.has(fullTkt.playerId) && liveLobbyAvatars.get(fullTkt.playerId).inRoom
      proxy.group.visible = !liveInRoom
      if (info.color) proxy.bodyMat.color.set(info.color)
      updateSpriteText(proxy.nameTag, `#${info.ticketCode} ${info.nickname}`)
      if (fullTkt) applyBandage(proxy, fullTkt.bandageZone || 'none')
    } else {
      proxy.group.visible = false
    }
  })
}

function renderSideChairsStrip() {
  const strip = document.getElementById('side-chairs-strip')
  const countEl = document.getElementById('chair-count')
  if (!strip) return
  let occupied = 0
  strip.innerHTML = ''
  ;[1, 2, 3].forEach((slot) => {
    const info = sideChairsMap[slot]
    const div = document.createElement('div')
    if (info) {
      occupied += 1
      div.className = 'chair-slot occupied' + (info.id === activeId ? ' active-chair' : '')
      const reasonTag = info.reason === 'returning_question' ? '❓ Hỏi thêm' : '⏱️ Im >3p'
      div.innerHTML = `
        <div style="font-weight:800;">Ghế ${slot}</div>
        <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">#${esc(info.ticketCode)} ${esc(info.nickname)}</div>
        <div style="font-size:9.5px;color:${info.unreadCount > 0 ? '#c0392b' : 'var(--muted)'};font-weight:700;">${info.unreadCount > 0 ? '💬 Đã nhắn!' : reasonTag}</div>
      `
      div.onclick = () => selectTicket(info.id)
    } else {
      div.className = 'chair-slot'
      div.innerHTML = `<div style="font-weight:700;">Ghế ${slot}</div><div>Trống</div>`
    }
    strip.appendChild(div)
  })
  if (countEl) countEl.textContent = String(occupied)
}

function processLiveNotifications(incomingTickets) {
  if (!hasLoadedQueueOnce) {
    incomingTickets.forEach((t) => {
      knownTicketIds.add(t.id)
      knownMsgCounts.set(t.id, (t.messages || []).length)
      knownLabCounts.set(t.id, (t.labSubmission?.files || []).length + (t.labSubmission?.notes ? 1 : 0))
    })
    hasLoadedQueueOnce = true
    return
  }

  for (const t of incomingTickets) {
    const msgCount = (t.messages || []).length
    const labCount = (t.labSubmission?.files || []).length + (t.labSubmission?.notes ? 1 : 0)

    if (!knownTicketIds.has(t.id)) {
      knownTicketIds.add(t.id)
      knownMsgCounts.set(t.id, msgCount)
      knownLabCounts.set(t.id, labCount)
      playAdminDing([587, 880])
      showToast(`🔔 Bệnh nhân mới #${t.ticketCode} (${t.nickname}) vừa check-in!`, 5500)
      if (!activeId) selectTicket(t.id)
      continue
    }

    const prevMsgs = knownMsgCounts.get(t.id) ?? msgCount
    if (msgCount > prevMsgs) {
      knownMsgCounts.set(t.id, msgCount)
      const last = (t.messages || []).slice(-1)[0]
      if (last?.role === 'patient') {
        playAdminDing([660, 990])
        showToast(`💬 #${t.ticketCode} (${t.nickname}) vừa nhắn tin mới!`, 4200)
      } else if (last?.role === 'doctor') {
        showToast(`🩺 Bác Sĩ AI vừa trả lời #${t.ticketCode} (${t.nickname})`, 3200)
      }
    }

    const prevLabs = knownLabCounts.get(t.id) ?? labCount
    if (labCount > prevLabs) {
      knownLabCounts.set(t.id, labCount)
      playAdminDing([523, 659, 784])
      showToast(`📄 #${t.ticketCode} (${t.nickname}) vừa nộp kết quả xét nghiệm!`, 5000)
    }
  }
}

async function loadQueue() {
  if (!currentStaffUser) return
  const res = await fetch('/api/muse/queue', { headers: headers() })
  if (res.status === 401) {
    handleForcedLogout()
    return
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) return

  document.getElementById('doc-led').textContent = `NOW SERVING #${data.nowServing || 'A000'}`
  world.updateQueueTv({ header: '☀️ BỆNH VIỆN ĐA KHOA SUNNYCARE', callingCode: data.nowServing || 'A000', sub: 'ĐANG MỜI VÀO PHÒNG KHÁM', nextList: (data.tickets || []).filter((x) => x.status === 'waiting').slice(0, 3).map((x) => x.ticketCode) })
  if (data.wardBeds) world.syncWardBedsVisual(data.wardBeds, 3, 'vi')
  world.setCanteenUnlockedVisual(true)
  if (data.museWake) renderMuseWakeBar(data.museWake)
  if (!document.getElementById('modal-5rooms').classList.contains('hidden')) renderFiveRoomsMonitor()
  aiPausedGlobal = Boolean(data.aiPausedGlobal)
  if (data.aiDoctorActivity) aiDoctorActivity = data.aiDoctorActivity
  renderAiSuperviseHeader()

  if (data.analytics) {
    lastAnalytics = data.analytics
    const sc = document.getElementById('doc-stats-chip')
    if (sc) sc.textContent = `👥 ${data.analytics.currentOnline} online · ${data.analytics.uniqueVisitors} khách`
  }

  tickets = data.tickets || []
  sideChairsMap = data.sideChairs || { 1: null, 2: null, 3: null }
  document.getElementById('q-count').textContent = String(tickets.length)
  document.getElementById('q-count-top').textContent = String(tickets.length)

  processLiveNotifications(tickets)

  // Auto-pick the active consultation on initial open so Director immediately sees AI Doctor's desk & chat!
  if (!activeId && tickets.length > 0) {
    const autoPick =
      tickets.find((t) => ['in_consult', 'called'].includes(t.status)) ||
      tickets.find((t) => t.status === 'waiting') ||
      tickets[0]
    if (autoPick) selectTicket(autoPick.id, { silentOpen: true })
  }

  renderSideChairsStrip()
  renderQueueCards()
  syncRoomPatientProxies()
  if (activeId) syncLiveOnly()
}

function selectTicket(id, opts = {}) {
  activeId = id
  const t = tickets.find((x) => x.id === activeId)
  if (!t) return
  document.getElementById('next-patient-picker').classList.add('hidden')
  if (!opts.silentOpen) document.getElementById('doc-right').classList.remove('hidden')
  document.getElementById('ws-empty').classList.add('hidden')
  document.getElementById('ws-active-wrap').classList.remove('hidden')
  document.getElementById('in-invite-msg').value = `Hi ${t.nickname}, please come on in! The exam room door is open for #${t.ticketCode}.`
  document.getElementById('intel-kw').value = t.symptoms
  document.getElementById('in-questions').value = ''
  selectedDischargeTests = Array.isArray(t.clinicAdvice?.suggestedTestsList) ? [...t.clinicAdvice.suggestedTestsList] : []
  activeEmailDrafts = t.labResult?.emailDrafts || null
  syncLiveOnly()
  renderQueueCards()
  updateCameraButtons()
}

function syncLiveOnly() {
  const t = tickets.find((x) => x.id === activeId)
  if (!t) { clearSelectedCase(); return }
  const tokQuery = encodeURIComponent(authToken)
  doorShouldOpen = t.isOnline && t.status === 'called'

  const dObj = DEPARTMENTS_5[t.department] || DEPARTMENTS_5.internal
  document.getElementById('ws-title').textContent = `#${t.ticketCode} — ${t.nickname} (${dObj.icon} ${dObj.shortVi})`
  const langLabel = (t.language || 'en').toUpperCase()
  const ageLabel = t.intake?.age ? ` · 🎂 ${t.intake.age} tuổi` : ' · 🎂 Chưa rõ năm sinh'
  const bLabel = t.bandageZone && t.bandageZone !== 'none' ? ` · 🩹 ${t.bandageZone}` : ''
  document.getElementById('ws-email').textContent = `🌐 ${langLabel}${ageLabel}${bLabel} · ${t.email ? 'Email: ' + t.email : 'Không có email'}`
  const rc1 = document.getElementById('rej-cnt-1'); if (rc1) rc1.textContent = String(t.trollStrikes || 0)
  const rc2 = document.getElementById('rej-cnt-2'); if (rc2) rc2.textContent = String(t.trollStrikes || 0)

  // Render Muse Keyword Search Transparency Log (Colloquial -> Medical Terms -> Matched Med Snack Articles!)
  const logBox = document.getElementById('ws-muse-log')
  const logBody = document.getElementById('ws-muse-log-body')
  const logCnt = document.getElementById('ws-muse-log-count')
  const hist = Array.isArray(t.searchHistory) ? t.searchHistory : []
  if (logBox && logBody) {
    if (hist.length > 0 || (Array.isArray(t.normalizedTerms) && t.normalizedTerms.length > 0)) {
      logBox.classList.remove('hidden')
      if (logCnt) logCnt.textContent = `${hist.length} lần tra`
      const items = hist.length > 0 ? hist : [{ actor: 'muse', rawQuery: t.symptoms, normalizedTerms: t.normalizedTerms, totalMatched: 0, topArticles: [] }]
      logBody.innerHTML = items.map((entry) => {
        const termsHtml = (entry.normalizedTerms || []).map((kw) => `<span style="display:inline-block;padding:2px 7px;border-radius:999px;background:#2a9d8f;color:#fff;font-size:11px;font-weight:700;margin:2px 3px 0 0;">${esc(kw)}</span>`).join('')
        const artsHtml = (entry.topArticles || []).slice(0, 3).map((a) => `${esc(a.title)} (${a.score}%)`).join(' · ')
        return `
          <div style="background:#292f2b;border:1px solid #3c4640;border-radius:10px;padding:7px 9px;">
            <div style="font-size:11px;color:#b8c4be;"><strong>${entry.actor === 'muse' ? '🤖 Muse' : '👑 Viện Trưởng'}</strong> đọc: <em>"${esc((entry.rawQuery || '').slice(0, 90))}"</em></div>
            <div style="margin-top:3px;">${termsHtml || '<span style="color:#9aa8a1;">(Chưa tách từ khóa)</span>'}</div>
            ${artsHtml ? `<div style="margin-top:4px;font-size:11px;color:#ffd166;">📚 Khớp ${entry.totalMatched || 0} bài: ${artsHtml}</div>` : ''}
          </div>
        `
      }).join('')
    } else {
      logBox.classList.add('hidden')
    }
  }

  const badge = document.getElementById('ws-badge')
  badge.className = `st-badge st-${t.status}`
  badge.textContent = t.status === 'awaiting_labs' && t.hasLabUpload ? '📄 ĐÃ NỘP KQ XN' : (STATUS_VI[t.status] || t.status)

  const caseAiBtn = document.getElementById('btn-toggle-ai-case')
  if (caseAiBtn) {
    caseAiBtn.textContent = t.aiPaused ? '⏸️ Ca này: Dừng AI' : '🤖 Ca này: Auto'
    caseAiBtn.classList.toggle('btn-danger', Boolean(t.aiPaused))
  }

  const chatEl = document.getElementById('ws-chat')
  const atBottom = chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight < 48
  chatEl.innerHTML = (t.messages || []).map((m) => {
    const cls = m.role === 'director' ? 'director' : m.role === 'doctor' ? 'doctor' : m.role === 'system' ? 'system' : 'patient'
    const prefix = m.role === 'director' ? '👑 Viện Trưởng: ' : m.role === 'doctor' ? '🩺 AI Doctor: ' : m.role === 'system' ? '💁‍♀️ ' : '🧑‍⚕️ Bệnh nhân: '
    return `<div class="bubble ${cls}"><strong>${prefix}</strong>${esc(m.text)}</div>`
  }).join('')
  if (atBottom) chatEl.scrollTop = chatEl.scrollHeight

  const labEl = document.getElementById('ws-labs')
  if (t.labSubmission) {
    labEl.classList.remove('hidden')
    const links = (t.labSubmission.files || [])
      .map((f) => `<a target="_blank" href="/api/muse/uploads/${esc(f.fileName)}?token=${tokQuery}" class="btn" style="padding:4px 10px;font-size:11.5px;text-decoration:none;">📎 ${esc(f.origName)} ↗</a>`)
      .join(' ')
    labEl.innerHTML = `
      <div style="font-weight:800;margin-bottom:5px;">📄 Kết quả xét nghiệm bệnh nhân nộp ${t.labSubmission.researchConsent ? '· ✓ Đã đồng ý nghiên cứu' : ''}:</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:5px;">${links || '<em>Chỉ gửi ghi chú chữ</em>'}</div>
      ${t.labSubmission.notes ? `<div style="white-space:pre-wrap;">${esc(t.labSubmission.notes)}</div>` : ''}
    `
  } else labEl.classList.add('hidden')

  const baseSt = t.storedStatus || t.status
  document.getElementById('box-invite').classList.toggle('hidden', baseSt !== 'waiting')
  document.getElementById('box-consult').classList.toggle('hidden', !['called', 'in_consult', 'awaiting_labs'].includes(baseSt))
  document.getElementById('box-lab-review').classList.toggle('hidden', !(t.hasLabUpload || baseSt === 'report_ready'))

  if (t.labResult?.emailDrafts) activeEmailDrafts = t.labResult.emailDrafts
  renderEmailBox()
  updateDoctorTimerUi()
}

function fmtMmSs(sec) {
  const s = Math.max(0, Math.floor(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

function updateDoctorTimerUi() {
  const bar = document.getElementById('ws-timer-bar')
  const txt = document.getElementById('ws-timer-text')
  const resumeBtn = document.getElementById('btn-resume-chair')
  const pingBtn = document.getElementById('btn-ping-patient')
  const holdBtn = document.getElementById('btn-side-chair')
  const t = tickets.find((x) => x.id === activeId)
  if (!bar || !t) { bar?.classList.add('hidden'); return }

  if (t.sideChair) {
    bar.classList.remove('hidden')
    bar.style.background = '#fff8eb'; bar.style.borderColor = '#f4a261'; txt.style.color = '#9c5700'
    const why = t.sideChairReason === 'returning_question' ? 'Quay lại hỏi thêm' : 'Im >3p'
    txt.textContent = `🪑 Ghế chờ #${t.sideChair} (${why})${t.unreadCount > 0 ? ' · 💬 Đã nhắn!' : ''}`
    resumeBtn.classList.remove('hidden')
    if (holdBtn) holdBtn.classList.add('hidden')
    return
  }
  resumeBtn.classList.add('hidden')
  if (holdBtn) holdBtn.classList.remove('hidden')
  const dl = t.turn_deadline_at || t.turnDeadlineAt
  const dlMs = dl ? Date.parse(dl) : 0
  if (!dlMs) {
    if (['called', 'in_consult'].includes(t.storedStatus || t.status)) {
      bar.classList.remove('hidden')
      bar.style.background = '#eef9f7'; bar.style.borderColor = '#bfe6df'; txt.style.color = '#1b6e64'
      txt.textContent = t.unreadCount > 0 ? '✓ Bệnh nhân đã trả lời — tới lượt Bác sĩ' : '⏱️ Đồng hồ sẽ bắt đầu khi gửi câu hỏi'
    } else bar.classList.add('hidden')
    if (pingBtn) { pingBtn.classList.remove('btn-accent'); pingBtn.textContent = '🔔 Ping check' }
    return
  }
  bar.classList.remove('hidden')
  const diffSec = Math.round((dlMs - Date.now()) / 1000)
  if (diffSec > 45) {
    bar.style.background = '#eef9f7'; bar.style.borderColor = '#bfe6df'; txt.style.color = '#1b6e64'
    txt.textContent = `⏱️ Đếm ngược phiên trả lời: ${fmtMmSs(diffSec)}`
    if (pingBtn) { pingBtn.classList.remove('btn-accent'); pingBtn.textContent = '🔔 Ping check' }
  } else if (diffSec > 0) {
    bar.style.background = '#fff8eb'; bar.style.borderColor = '#f4a261'; txt.style.color = '#9c5700'
    txt.textContent = `⏱️ Sắp hết 3 phút: còn ${fmtMmSs(diffSec)}`
  } else {
    bar.style.background = '#fdecea'; bar.style.borderColor = '#e85d56'; txt.style.color = '#922b21'
    txt.textContent = `⚠️ Quá 3 phút (+${fmtMmSs(Math.abs(diffSec))})${t.pingedAt ? ' · Đã Ping' : ''}`
    if (pingBtn) { pingBtn.classList.add('btn-accent'); pingBtn.textContent = t.pingedAt ? '🔔 Ping lại' : '🔔 Ping ngay!' }
  }
}
setInterval(updateDoctorTimerUi, 1000)

function renderEmailBox() {
  const box = document.getElementById('box-emails')
  if (!activeEmailDrafts) { box.classList.add('hidden'); return }
  box.classList.remove('hidden')
  document.getElementById('email-preview').textContent = activeEmailDrafts[activeEmailTab] || ''
  ;['tab-e1', 'tab-e2', 'tab-e3'].forEach((id) => document.getElementById(id).classList.remove('btn-primary'))
  const map = { email1FreeUpsell: 'tab-e1', email2BuyerSequence: 'tab-e2', email3NonBuyerSequence: 'tab-e3' }
  document.getElementById(map[activeEmailTab]).classList.add('btn-primary')
}

// --- HIDDEN MED SNACK RESEARCH DRAWER ---
const intelDrawer = document.getElementById('intel-drawer')
document.getElementById('btn-toggle-intel').onclick = () => intelDrawer.classList.toggle('hidden')
document.getElementById('btn-open-intel-quick').onclick = () => { intelDrawer.classList.remove('hidden'); pushDoctorActivity('thinking'); void runBriefScan() }
document.getElementById('btn-open-intel-step2').onclick = () => { intelDrawer.classList.remove('hidden'); pushDoctorActivity('thinking') }
document.getElementById('btn-close-intel').onclick = () => intelDrawer.classList.add('hidden')

async function runBriefScan(overrideQuery) {
  const kwInput = document.getElementById('intel-kw')
  const q = (overrideQuery ?? kwInput.value).trim()
  const out = document.getElementById('intel-results')
  const breadthEl = document.getElementById('intel-breadth')
  const fullBox = document.getElementById('intel-fulltext')
  const draftBtn = document.getElementById('btn-ai-draft-q')
  fullBox.classList.add('hidden'); draftBtn.classList.add('hidden')
  if (!q) return
  pushDoctorActivity('thinking')
  breadthEl.classList.remove('hidden')
  breadthEl.textContent = '⚡ Đang quét song song 11.005 bài Med Snack...'
  out.innerHTML = ''
  const res = await fetch('/api/muse/medsnack-brief?q=' + encodeURIComponent(q) + (activeId ? '&ticketId=' + encodeURIComponent(activeId) : ''), { headers: headers() })
  const data = await res.json()
  if (data.offline) { breadthEl.innerHTML = '<strong style="color:#ff8a80;">Med Snack (:8788) chưa chạy.</strong>'; return }
  if (data.slangNormalized && data.normalizedQuery && data.normalizedQuery !== q) kwInput.value = data.normalizedQuery
  lastBriefData = data
  const sysSummary = (data.systemsBreakdown || []).map((s) => `${s.system} (${s.count})`).join(' · ')
  breadthEl.innerHTML = `
    <div><strong>Độ rộng:</strong> Khớp <strong>${data.totalMatched || 0}</strong> bệnh · ${esc(sysSummary || 'chưa rõ')}</div>
    <div style="margin-top:3px;font-size:11px;color:#a7d8d0;">Từ khóa: ${esc((data.terms || []).join(', '))}</div>
  `
  const briefList = data.brief || []
  if (briefList.length > 0) draftBtn.classList.remove('hidden')
  briefList.forEach((b, idx) => {
    const div = document.createElement('div')
    div.className = 'intel-card'
    div.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
        <strong style="color:#f4a261;">${idx + 1}. ${esc(b.title)} (${b.matchRatio}% · ${esc(b.system)})</strong>
        <button class="btn" style="padding:2px 8px;font-size:10.5px;">Đọc toàn văn</button>
      </div>
      <div style="color:#e6dfd6;white-space:pre-wrap;">${esc(b.digest)}</div>
    `
    div.querySelector('button').onclick = async () => {
      fullBox.classList.remove('hidden'); fullBox.textContent = 'Đang tải toàn văn...'
      const lr = await fetch('/api/muse/medsnack-lesson/' + encodeURIComponent(b.id), { headers: headers() })
      const ld = await lr.json()
    if (Array.isArray(ld.recentEvents)) {
      if (!window._seenDirEvV253) window._seenDirEvV253 = new Set()
      for (const ev of ld.recentEvents) {
        if (!ev?.id || window._seenDirEvV253.has(ev.id)) continue
        window._seenDirEvV253.add(ev.id)
        if (ev.type === 'checkin' && typeof world.triggerReceptionCelebrate === 'function') world.triggerReceptionCelebrate(ev.nickname || 'Guest')
        if (ev.type === 'market_buy' && typeof world.triggerMarketCelebrate === 'function') world.triggerMarketCelebrate(ev.nickname || 'Guest', ev.itemName || '')
      }
    }
      if (!lr.ok || !ld?.lesson?.body) {
        fullBox.innerHTML = `<strong style="color:#ff8a80;">Lỗi tải toàn văn:</strong> ${esc(ld?.detail || ld?.error || 'Không có dữ liệu')}`
        return
      }
      fullBox.innerHTML = `<strong style="color:#f4a261;">${esc(b.title)}</strong><div style="white-space:pre-wrap;margin-top:6px;max-height:240px;overflow-y:auto;">${esc(ld.lesson.body.slice(0, 8000))}</div>`
    }
    out.appendChild(div)
  })
}

document.getElementById('btn-run-intel').onclick = () => void runBriefScan()
document.getElementById('btn-ai-norm').onclick = async () => {
  const inp = document.getElementById('intel-kw'); const btn = document.getElementById('btn-ai-norm')
  const raw = inp.value.trim(); if (raw.length < 3) return
  btn.disabled = true; btn.textContent = '✨ Đang chuẩn hóa...'
  try {
    const out = await askGemini('Convert this patient symptom description into 3 to 5 standard English clinical terms separated by commas. Output ONLY the terms:\n' + raw)
    if (out) {
      const cleaned = out.replace(/[\r\n]+/g, ' ').replace(/\.$/, '').trim()
      inp.value = cleaned
      if (activeId) await fetch(`/api/muse/ticket/${activeId}/terms`, { method: 'POST', headers: headers(), body: JSON.stringify({ terms: cleaned }) })
      await runBriefScan(cleaned)
    }
  } catch (err) { window.alert(err.message || 'AI error') }
  finally { btn.disabled = false; btn.textContent = '✨ Chuẩn hóa câu văn nói (AI)' }
}

document.getElementById('btn-ai-draft-q').onclick = async () => {
  if (!lastBriefData?.brief?.length) return
  const btn = document.getElementById('btn-ai-draft-q')
  const t = tickets.find((x) => x.id === activeId)
  btn.disabled = true; btn.textContent = '🩺 Đang soạn...'
  try {
    const block = lastBriefData.brief.map((b, i) => `${i + 1}. ${b.title}: ${b.digest.slice(0, 220)}`).join('\n')
    const drafted = await askGemini(`Write 3-4 short numbered follow-up questions in language "${t?.language || 'en'}" to distinguish these possibilities (include 1 red-flag check). Do not diagnose yet.\nPatient: "${t?.symptoms || ''}"\n${block}`)
    if (drafted) {
      if (t && (t.storedStatus === 'waiting' || t.status === 'waiting')) document.getElementById('in-invite-msg').value = drafted
      else document.getElementById('in-questions').value = drafted
    }
  } catch (err) { window.alert(err.message || 'AI error') }
  finally { btn.disabled = false; btn.textContent = '🩺 AI Soạn 3 câu hỏi' }
}

// --- DISCHARGE MODAL ---
const QUICK_TESTS = [
  'In-person physical exam', 'Complete Blood Count (CBC)', 'Basic Metabolic Panel (BMP)',
  'CRP / ESR inflammation markers', 'Anoscopy / Anorectal exam', 'Fecal Occult Blood Test (FOBT)',
  'Urinalysis', 'Liver Function Panel (AST/ALT)', 'Thyroid Panel (TSH)', 'Abdominal Ultrasound',
]
let selectedDischargeTests = []
let selectedUrgency = 'routine'

function renderDischargeTests() {
  const wrap = document.getElementById('dis-selected-tests')
  if (!selectedDischargeTests.length) {
    wrap.innerHTML = '<div style="font-size:12px;color:var(--muted);">Bấm các thẻ gợi ý bên trên hoặc nhập thêm.</div>'
    return
  }
  wrap.innerHTML = ''
  selectedDischargeTests.forEach((txt, idx) => {
    const row = document.createElement('div')
    row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;border-radius:10px;background:#eef9f7;border:1px solid #bfe6df;font-size:12.5px;font-weight:600;'
    row.innerHTML = `<span>• ${esc(txt)}</span><button type="button" class="btn" style="padding:2px 8px;font-size:11px;">×</button>`
    row.querySelector('button').onclick = () => { selectedDischargeTests.splice(idx, 1); renderDischargeTests() }
    wrap.appendChild(row)
  })
}

const chipsEl = document.getElementById('dis-chips')
QUICK_TESTS.forEach((label) => {
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'btn'; b.style.cssText = 'padding:4px 10px;font-size:11.5px;'; b.textContent = '+ ' + label
  b.onclick = () => { if (!selectedDischargeTests.includes(label)) { selectedDischargeTests.push(label); renderDischargeTests() } }
  chipsEl.appendChild(b)
})
document.getElementById('btn-add-test').onclick = () => {
  const inp = document.getElementById('dis-test-custom'); const v = inp.value.trim(); if (!v) return
  if (!selectedDischargeTests.includes(v)) selectedDischargeTests.push(v)
  inp.value = ''; renderDischargeTests()
}
document.querySelectorAll('.dis-urg').forEach((btn) => {
  btn.onclick = () => {
    selectedUrgency = btn.dataset.urg || 'routine'
    document.querySelectorAll('.dis-urg').forEach((x) => x.classList.remove('btn-primary'))
    btn.classList.add('btn-primary')
  }
})
document.getElementById('btn-open-discharge').onclick = () => {
  const t = tickets.find((x) => x.id === activeId)
  document.getElementById('dis-dx').value = t?.clinicAdvice?.possibilities || ''
  document.getElementById('dis-bandage').value = 'auto'
  selectedDischargeTests = Array.isArray(t?.clinicAdvice?.suggestedTestsList) && t.clinicAdvice.suggestedTestsList.length
    ? [...t.clinicAdvice.suggestedTestsList]
    : ['In-person physical exam', 'Complete Blood Count (CBC)']
  selectedUrgency = t?.clinicAdvice?.urgency || 'routine'
  document.querySelectorAll('.dis-urg').forEach((x) => x.classList.toggle('btn-primary', x.dataset.urg === selectedUrgency))
  renderDischargeTests()
  document.getElementById('modal-discharge').classList.remove('hidden')
}
document.getElementById('btn-close-discharge').onclick = () => document.getElementById('modal-discharge').classList.add('hidden')

function showNextPatientPicker(finishedCode) {
  const box = document.getElementById('next-patient-picker')
  const seated = [1, 2, 3].map((s) => sideChairsMap[s] ? { slot: s, ...sideChairsMap[s] } : null).filter(Boolean)
  const waiting = tickets.filter((x) => x.status === 'waiting')
  box.classList.remove('hidden')
  box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
    <strong>✅ Đã chốt ca #${esc(finishedCode)}!</strong>
    <button id="btn-close-next-picker" class="btn" style="padding:2px 8px;font-size:11px;">✕</button>
  </div>`
  box.querySelector('#btn-close-next-picker').onclick = () => box.classList.add('hidden')
  if (seated.length) {
    const h = document.createElement('div'); h.style.cssText = 'font-size:11.5px;font-weight:700;margin:6px 0 4px;'
    h.textContent = '🪑 Mời từ Ghế chờ trong phòng lên bàn:'; box.appendChild(h)
    seated.forEach((s) => {
      const b = document.createElement('button'); b.className = 'btn btn-amber'; b.style.cssText = 'margin:0 6px 6px 0;padding:5px 10px;font-size:11.5px;'
      b.textContent = `Ghế ${s.slot}: #${s.ticketCode} ${s.nickname}`
      b.onclick = async () => {
        await fetch(`/api/muse/ticket/${s.id}/resume-chair`, { method: 'POST', headers: headers(), body: '{}' })
        box.classList.add('hidden'); await loadQueue(); selectTicket(s.id)
      }
      box.appendChild(b)
    })
  }
  if (waiting.length) {
    const h2 = document.createElement('div'); h2.style.cssText = 'font-size:11.5px;font-weight:700;margin:6px 0 4px;'
    h2.textContent = '🏥 Gọi số tiếp theo ngoài Sảnh:'; box.appendChild(h2)
    waiting.slice(0, 4).forEach((w) => {
      const b = document.createElement('button'); b.className = 'btn btn-teal'; b.style.cssText = 'margin:0 6px 6px 0;padding:5px 10px;font-size:11.5px;'
      b.textContent = `#${w.ticketCode} ${w.nickname}`
      b.onclick = () => { box.classList.add('hidden'); selectTicket(w.id) }
      box.appendChild(b)
    })
  }
  if (!seated.length && !waiting.length) {
    const p = document.createElement('div'); p.style.cssText = 'font-size:12px;color:var(--muted);'
    p.textContent = 'Bàn khám đã trống — bạn có thể đi dạo ra sảnh gặp mọi người!'
    box.appendChild(p)
  }
}

document.getElementById('btn-submit-discharge').onclick = async () => {
  if (!activeId) return
  const t = tickets.find((x) => x.id === activeId)
  const code = t?.ticketCode || ''
  const bChoice = document.getElementById('dis-bandage').value
  await fetch(`/api/muse/ticket/${activeId}/advise-clinic`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      preliminaryDiagnosis: document.getElementById('dis-dx').value.trim(),
      suggestedTestsList: selectedDischargeTests,
      urgency: selectedUrgency,
      bandageZone: bChoice === 'auto' ? '' : bChoice,
    }),
  })
  document.getElementById('modal-discharge').classList.add('hidden')
  clearSelectedCase()
  await loadQueue()
  showNextPatientPicker(code)
}

// --- CASE ACTIONS & MODERATION ---
let lastActSent = 0
function pushDoctorActivity(state) {
  if (!activeId || !currentStaffUser) return
  const now = Date.now()
  if (state === 'typing' && now - lastActSent < 2200) return
  lastActSent = now
  void fetch(`/api/muse/ticket/${activeId}/activity`, { method: 'POST', headers: headers(), body: JSON.stringify({ state }) }).catch(() => {})
}
document.getElementById('in-questions')?.addEventListener('input', () => pushDoctorActivity('typing'))

document.getElementById('btn-refresh').onclick = () => void loadQueue()
document.getElementById('btn-invite').onclick = async () => {
  if (!activeId) return
  await fetch(`/api/muse/ticket/${activeId}/invite`, { method: 'POST', headers: headers(), body: JSON.stringify({ message: document.getElementById('in-invite-msg').value }) })
  await loadQueue()
}

async function sendCaseMessage(asDirector) {
  if (!activeId) return
  const text = document.getElementById('in-questions').value.trim()
  if (!text) return
  await fetch(`/api/muse/ticket/${activeId}/questions`, { method: 'POST', headers: headers(), body: JSON.stringify({ text, asDirector }) })
  document.getElementById('in-questions').value = ''
  await loadQueue()
}
document.getElementById('btn-send-q').onclick = () => void sendCaseMessage(false)
document.getElementById('btn-send-director').onclick = () => void sendCaseMessage(true)

document.getElementById('btn-ping-patient').onclick = async () => {
  if (!activeId) return
  await fetch(`/api/muse/ticket/${activeId}/ping`, { method: 'POST', headers: headers(), body: '{}' })
  await loadQueue()
}
document.getElementById('btn-side-chair').onclick = async () => {
  if (!activeId) return
  const res = await fetch(`/api/muse/ticket/${activeId}/side-chair`, { method: 'POST', headers: headers(), body: '{}' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) { window.alert(data.error || 'Không chuyển được qua ghế chờ.'); return }
  clearSelectedCase(); await loadQueue()
}
document.getElementById('btn-resume-chair').onclick = async () => {
  if (!activeId) return
  await fetch(`/api/muse/ticket/${activeId}/resume-chair`, { method: 'POST', headers: headers(), body: '{}' })
  await loadQueue()
}
document.getElementById('btn-send-lobby').onclick = async () => {
  if (!activeId) return
  const reason = window.prompt('Lý do mời bệnh nhân ra sảnh chờ:', 'Triệu chứng chưa đủ rõ để bác sĩ phân tích. Mời bạn ra sảnh và mô tả lại cụ thể hơn nhé!')
  if (reason === null) return
  await fetch(`/api/muse/ticket/${activeId}/send-to-lobby`, { method: 'POST', headers: headers(), body: JSON.stringify({ reason }) })
  clearSelectedCase(); await loadQueue(); showToast('🏠 Đã mời bệnh nhân ra sảnh chờ!')
}
async function kickActivePatient() {
  if (!activeId) return
  const t = tickets.find((x) => x.id === activeId)
  if (!window.confirm(`🚫 Kick & Cấm vĩnh viễn #${t?.ticketCode || ''} (${t?.nickname || ''})?`)) return
  await fetch(`/api/muse/ticket/${activeId}/kick`, { method: 'POST', headers: headers(), body: '{}' })
  clearSelectedCase(); await loadQueue(); showToast('🚫 Đã kick và cấm vĩnh viễn tài khoản vi phạm.')
}
document.getElementById('btn-kick-patient').onclick = () => void kickActivePatient()
document.getElementById('btn-kick-step1').onclick = () => void kickActivePatient()

async function rejectActivePatient() {
  if (!activeId) return
  const t = tickets.find((x) => x.id === activeId)
  const curStrikes = Number(t?.trollStrikes || 0)
  const nextStrike = curStrikes + 1
  const warnPrefix = nextStrike >= 3 ? `⚠️ ĐÂY LÀ LẦN 3/3 — SẼ MỜI BỆNH NHÂN RA KHỎI GAME!\n` : `⚠️ Cảnh báo lần ${nextStrike}/3 cho #${t?.ticketCode || ''} (${t?.nickname || ''}):\n`
  const reason = window.prompt(
    warnPrefix + 'Nhập lý do từ chối yêu cầu điền lại triệu chứng đàng hoàng:',
    'Triệu chứng bạn điền chưa rõ ràng / có dấu hiệu trêu đùa. Vui lòng chọn đúng nhóm bệnh và mô tả nghiêm túc để Bác Sĩ hỗ trợ nhé!'
  )
  if (reason === null) return
  const res = await fetch(`/api/muse/ticket/${encodeURIComponent(activeId)}/reject`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ reason }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) { showToast(data.error || 'Không thể từ chối ca này.'); return }
  clearSelectedCase()
  await loadQueue()
  if (data.banned) showToast(`🚫 Đủ 3/3 cảnh báo — đã mời tài khoản ra khỏi Bệnh viện SunnyCare!`, 5000)
  else showToast(`⚠️ Đã gửi cảnh báo lần ${data.strikes}/3 & yêu cầu bệnh nhân khai báo lại đàng hoàng!`, 4500)
}
document.getElementById('btn-reject-step1').onclick = () => void rejectActivePatient()
document.getElementById('btn-reject-step2').onclick = () => void rejectActivePatient()

document.getElementById('btn-finish-lab').onclick = async () => {
  if (!activeId) return
  const res = await fetch(`/api/muse/ticket/${activeId}/lab-complete`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      freeSummary: document.getElementById('in-free-sum').value,
      fullBreakdown: document.getElementById('in-full-guide').value,
      paypalUrl: document.getElementById('in-paypal').value,
    }),
  })
  const data = await res.json()
  if (data.emailDrafts) {
    activeEmailDrafts = data.emailDrafts
    activeEmailTab = 'email1FreeUpsell'
    renderEmailBox()
    if (data.archive?.ok) showToast('✅ Đã trả phân tích & lưu hồ sơ ẩn danh sang Med Snack!', 4500)
  }
  await loadQueue()
}

document.getElementById('tab-e1').onclick = () => { activeEmailTab = 'email1FreeUpsell'; renderEmailBox() }
document.getElementById('tab-e2').onclick = () => { activeEmailTab = 'email2BuyerSequence'; renderEmailBox() }
document.getElementById('tab-e3').onclick = () => { activeEmailTab = 'email3NonBuyerSequence'; renderEmailBox() }
document.getElementById('btn-copy-email').onclick = () => {
  void navigator.clipboard.writeText(document.getElementById('email-preview').textContent || '')
  document.getElementById('btn-copy-email').textContent = '✓ Đã Copy!'
  setTimeout(() => { document.getElementById('btn-copy-email').textContent = '📋 Copy Email Này' }, 1500)
}

// --- DIRECTOR / DOCTOR 3s PUBLIC SHOUT ---
function compressDocImage(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader()
    fr.onerror = () => reject(new Error('Không đọc được ảnh.'))
    fr.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Định dạng ảnh không hỗ trợ.'))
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

async function attachDocImage(file) {
  if (!file) return
  try {
    pendingDocImg = await compressDocImage(file)
    document.getElementById('doc-shout-thumb').src = pendingDocImg
    document.getElementById('doc-shout-img-preview').classList.remove('hidden')
  } catch (err) { showToast(err.message || 'Lỗi tải ảnh.') }
}

document.getElementById('btn-doc-img').onclick = () => { const f = document.getElementById('doc-shout-file'); f.value = ''; f.click() }
document.getElementById('btn-doc-clear-img').onclick = () => {
  pendingDocImg = ''; document.getElementById('doc-shout-file').value = ''
  document.getElementById('doc-shout-img-preview').classList.add('hidden')
}
document.getElementById('doc-shout-file').addEventListener('change', (e) => {
  const f = e.target.files?.[0]; if (f) void attachDocImage(f)
})
document.getElementById('doc-shout-input').addEventListener('paste', (e) => {
  const items = Array.from(e.clipboardData?.items || [])
  const im = items.find((it) => it.type && it.type.startsWith('image/'))
  if (im) { e.preventDefault(); void attachDocImage(im.getAsFile()) }
})

async function sendDoctorShout() {
  if (!currentStaffUser) return
  const inp = document.getElementById('doc-shout-input')
  const text = inp.value.trim()
  if (!text && !pendingDocImg) return
  try {
    const label = getMyDisplayLabel()
    const res = await fetch('/api/lobby/shout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: getMyPlayerId(),
        role: getMyLobbyRole(),
        isDoctor: currentStaffUser.role === 'admin',
        nickname: label,
        text,
        imageDataUrl: pendingDocImg,
        x: dirMe.group.position.x,
        z: dirMe.group.position.z,
        inRoom: !isDirInLobby(),
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) { showToast(data.error || 'Không gửi được tin.'); return }
    seenShoutIds.add(data.id)
    showAvatarShout(dirMe, text, pendingDocImg)
    showLiveShoutCard(shoutFeedEl, label, text, pendingDocImg, true)
    inp.value = ''
    pendingDocImg = ''
    document.getElementById('doc-shout-file').value = ''
    document.getElementById('doc-shout-img-preview').classList.add('hidden')
  } catch { showToast('Lỗi mạng — không gửi được tin.') }
}
document.getElementById('btn-doc-shout').onclick = () => void sendDoctorShout()
document.getElementById('doc-shout-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') void sendDoctorShout() })

// --- AUTH & ACCOUNT MANAGEMENT ---
function applyLoggedInUi(user) {
  currentStaffUser = user
  const isAdmin = user.role === 'admin'
  document.getElementById('modal-auth').classList.add('hidden')
  document.getElementById('doc-hud-top').classList.remove('hidden')
  document.getElementById('doc-left').classList.remove('hidden')
  document.getElementById('doc-right').classList.remove('hidden')
  document.getElementById('doc-shout-bar').classList.remove('hidden')
  shoutFeedEl.style.left = '312px'

  document.getElementById('staff-role-icon').textContent = isAdmin ? '👑' : '🩺'
  document.getElementById('staff-brand-title').textContent = isAdmin
    ? `Viện Trưởng · ${user.displayName}`
    : `Bác Sĩ · ${user.displayName}`
  document.getElementById('staff-brand-sub').textContent = isAdmin
    ? 'Giám sát AI Doctor (Muse) · Đi dạo & điều khiển tự do'
    : `Bàn ${user.deskId || 'desk-1'} · Chế độ Bác Sĩ Thực Tập + AI`
  document.getElementById('btn-accounts').textContent = isAdmin ? '👥 Tài Khoản' : '🔑 Đổi MK'
  document.getElementById('doc-stats-chip').classList.toggle('hidden', !isAdmin)

  updateSpriteText(dirMe.nameTag, getMyDisplayLabel(), isAdmin ? 'rgba(29,78,74,0.96)' : 'rgba(42,157,143,0.95)', '#ffffff')
  dirMe.group.visible = true
  sitAtDirectorDesk()
  hasLoadedQueueOnce = false
  knownTicketIds.clear()
  knownMsgCounts.clear()
  knownLabCounts.clear()
  void loadQueue()
  void syncDoctorWorld()
}

function showAuthScreen(needsSetup) {
  currentStaffUser = null
  dirMe.group.visible = false
  document.getElementById('doc-hud-top').classList.add('hidden')
  document.getElementById('doc-left').classList.add('hidden')
  document.getElementById('doc-right').classList.add('hidden')
  document.getElementById('doc-shout-bar').classList.add('hidden')
  document.getElementById('intel-drawer').classList.add('hidden')
  document.getElementById('modal-accounts').classList.add('hidden')
  document.getElementById('modal-auth').classList.remove('hidden')

  const setupForm = document.getElementById('form-auth-setup')
  const loginForm = document.getElementById('form-auth-login')
  if (needsSetup) {
    document.getElementById('auth-title').textContent = '👑 Khởi Tạo Tài Khoản Viện Trưởng'
    document.getElementById('auth-sub').innerHTML = 'Chưa có tài khoản Admin nào trên máy chủ này. Tạo tài khoản <strong>Viện Trưởng (Admin)</strong> đầu tiên để bảo vệ phòng khám khi mở public!'
    setupForm.classList.remove('hidden')
    loginForm.classList.add('hidden')
  } else {
    document.getElementById('auth-title').textContent = '🔐 Đăng Nhập Viện Trưởng / Bác Sĩ'
    document.getElementById('auth-sub').innerHTML = 'Khi chưa đăng nhập, avatar Viện Trưởng sẽ <strong>ẩn hoàn toàn</strong> — chỉ còn <strong>Bác Sĩ AI (Muse)</strong> trực khám bệnh 24/7.'
    setupForm.classList.add('hidden')
    loginForm.classList.remove('hidden')
  }
}

function handleForcedLogout() {
  authToken = ''
  try { localStorage.removeItem(AUTH_TOKEN_KEY) } catch {}
  showAuthScreen(false)
}

async function checkAuthOnBoot() {
  try {
    const res = await fetch('/api/auth/status', { headers: headers() })
    const data = await res.json()
    if (data.authenticated && data.user) {
      applyLoggedInUi(data.user)
    } else {
      showAuthScreen(Boolean(data.needsSetup))
    }
  } catch {
    showAuthScreen(false)
  }
}

document.getElementById('form-auth-setup').addEventListener('submit', async (e) => {
  e.preventDefault()
  const errEl = document.getElementById('setup-err')
  errEl.classList.add('hidden')
  const username = document.getElementById('setup-user').value.trim()
  const displayName = document.getElementById('setup-name').value.trim() || 'Viện Trưởng'
  const password = document.getElementById('setup-pass').value
  const pass2 = document.getElementById('setup-pass2').value
  if (password !== pass2) {
    errEl.textContent = 'Hai lần nhập mật khẩu không khớp.'
    errEl.classList.remove('hidden')
    return
  }
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, displayName, password }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    errEl.textContent = data.error || 'Không tạo được tài khoản.'
    errEl.classList.remove('hidden')
    return
  }
  authToken = data.token
  try { localStorage.setItem(AUTH_TOKEN_KEY, authToken) } catch {}
  applyLoggedInUi(data.user)
  showToast('👑 Đã khởi tạo tài khoản Viện Trưởng thành công!', 4000)
})

document.getElementById('form-auth-login').addEventListener('submit', async (e) => {
  e.preventDefault()
  const errEl = document.getElementById('login-err')
  errEl.classList.add('hidden')
  const username = document.getElementById('login-user').value.trim()
  const password = document.getElementById('login-pass').value
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    errEl.textContent = data.error || 'Đăng nhập thất bại.'
    errEl.classList.remove('hidden')
    return
  }
  authToken = data.token
  try { localStorage.setItem(AUTH_TOKEN_KEY, authToken) } catch {}
  document.getElementById('login-pass').value = ''
  applyLoggedInUi(data.user)
  showToast(`👋 Chào mừng ${data.user.displayName}! Bạn đã ngồi vào bàn giám sát.`)
})

document.getElementById('btn-logout').onclick = async () => {
  const pid = getMyPlayerId()
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ playerId: pid }),
    })
  } catch {}
  authToken = ''
  try { localStorage.removeItem(AUTH_TOKEN_KEY) } catch {}
  showAuthScreen(false)
  showToast('🚪 Đã đăng xuất — avatar đã ẩn khỏi phòng, Bác Sĩ AI (Muse) vẫn trực 24/7!', 4200)
}

// Accounts Modal
async function loadAccountsList() {
  if (currentStaffUser?.role !== 'admin') return
  const listEl = document.getElementById('accounts-list')
  listEl.innerHTML = '<div style="font-size:12px;color:var(--muted);">Đang tải...</div>'
  const res = await fetch('/api/muse/users', { headers: headers() })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) { listEl.innerHTML = `<div class="err">${esc(data.error || 'Lỗi tải tài khoản')}</div>`; return }
  listEl.innerHTML = ''
  ;(data.users || []).forEach((u) => {
    const row = document.createElement('div')
    row.className = 'acct-row'
    const roleTag = u.role === 'admin' ? '👑 Admin' : '🩺 Bác Sĩ'
    row.innerHTML = `
      <div>
        <strong>${esc(u.displayName)}</strong> <span style="color:var(--muted);">(@${esc(u.username)})</span>
        <div style="font-size:11px;color:var(--muted);">${roleTag} · ${u.active ? '🟢 Hoạt động' : '🔴 Đã khóa'}</div>
      </div>
      <div style="display:flex;gap:5px;flex-wrap:wrap;">
        <button type="button" class="btn btn-act-reset" style="padding:3px 8px;font-size:11px;">🔑 Đổi MK</button>
        <button type="button" class="btn btn-act-toggle" style="padding:3px 8px;font-size:11px;">${u.active ? '🔒 Khóa' : '🔓 Mở'}</button>
        <button type="button" class="btn btn-danger btn-act-del" style="padding:3px 8px;font-size:11px;">Xóa</button>
      </div>
    `
    row.querySelector('.btn-act-reset').onclick = async () => {
      const np = window.prompt(`Nhập mật khẩu mới cho @${u.username} (tối thiểu 6 ký tự):`)
      if (!np) return
      const r = await fetch(`/api/muse/users/${encodeURIComponent(u.id)}`, { method: 'PATCH', headers: headers(), body: JSON.stringify({ password: np }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) window.alert(d.error || 'Lỗi đổi mật khẩu')
      else showToast(`🔑 Đã đặt lại mật khẩu cho @${u.username}!`)
    }
    row.querySelector('.btn-act-toggle').onclick = async () => {
      const r = await fetch(`/api/muse/users/${encodeURIComponent(u.id)}`, { method: 'PATCH', headers: headers(), body: JSON.stringify({ active: !u.active }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) window.alert(d.error || 'Không cập nhật được')
      else await loadAccountsList()
    }
    row.querySelector('.btn-act-del').onclick = async () => {
      if (!window.confirm(`Xóa tài khoản @${u.username}?`)) return
      const r = await fetch(`/api/muse/users/${encodeURIComponent(u.id)}`, { method: 'DELETE', headers: headers() })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) window.alert(d.error || 'Không xóa được')
      else await loadAccountsList()
    }
    listEl.appendChild(row)
  })
}

document.getElementById('btn-accounts').onclick = () => {
  const isAdmin = currentStaffUser?.role === 'admin'
  document.getElementById('admin-accounts-section').classList.toggle('hidden', !isAdmin)
  document.getElementById('acct-create-err').classList.add('hidden')
  document.getElementById('cp-err').classList.add('hidden')
  document.getElementById('modal-accounts').classList.remove('hidden')
  if (isAdmin) void loadAccountsList()
}
document.getElementById('btn-close-accounts').onclick = () => document.getElementById('modal-accounts').classList.add('hidden')

document.getElementById('btn-create-user').onclick = async () => {
  const errEl = document.getElementById('acct-create-err')
  errEl.classList.add('hidden')
  const username = document.getElementById('new-u-username').value.trim()
  const displayName = document.getElementById('new-u-name').value.trim()
  const password = document.getElementById('new-u-pass').value
  const role = document.getElementById('new-u-role').value
  const res = await fetch('/api/muse/users', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ username, displayName, password, role }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    errEl.textContent = data.error || 'Không tạo được tài khoản.'
    errEl.classList.remove('hidden')
    return
  }
  document.getElementById('new-u-username').value = ''
  document.getElementById('new-u-name').value = ''
  document.getElementById('new-u-pass').value = ''
  showToast(`✅ Đã tạo tài khoản @${data.user.username}!`)
  await loadAccountsList()
}

document.getElementById('btn-change-pass').onclick = async () => {
  const errEl = document.getElementById('cp-err')
  errEl.classList.add('hidden')
  const currentPassword = document.getElementById('cp-current').value
  const newPassword = document.getElementById('cp-new').value
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ currentPassword, newPassword }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    errEl.textContent = data.error || 'Đổi mật khẩu thất bại.'
    errEl.classList.remove('hidden')
    return
  }
  document.getElementById('cp-current').value = ''
  document.getElementById('cp-new').value = ''
  showToast('🔑 Đã đổi mật khẩu thành công!')
}

// --- SYNC PRESENCE (ONLY WHEN LOGGED IN!) & LIVE 3D LOBBY ---
async function syncDoctorWorld() {
  try {
    if (currentStaffUser) {
      await fetch('/api/lobby/heartbeat', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          playerId: getMyPlayerId(),
          role: getMyLobbyRole(),
          isDoctor: currentStaffUser.role === 'admin',
          nickname: getMyDisplayLabel(),
          color: '#1d4e4a',
          floor: typeof dirFloorV24 !== 'undefined' ? dirFloorV24 : 1,
          emote: (typeof dirHighFiveUntilV254 !== 'undefined' && dirHighFiveUntilV254 > performance.now()) ? 'highfive' : '',
          inRoom: !isDirInLobby(),
          x: dirMe.group.position.x,
          z: dirMe.group.position.z,
        }),
      })
    }

    const lr = await fetch('/api/lobby/state')
    if (lr.ok) {
      const st = await lr.json()
      aiDoctorActivity = st.aiDoctorActivity || 'idle'
      renderAiSuperviseHeader()
      if (st.hospital) {
        hospitalHalfW = Math.max(13, (st.hospital.halfWidth || 14) - 1.0)
        world.applyHospitalExpansion(st.hospital)
        document.getElementById('doc-level-chip').textContent = `👑 Lv.MAX · ∞ 🪙 (Hosp Lv.${st.hospital.level})`
      }

      const myId = getMyPlayerId()
      const seen = new Set()
      ;(st.players || []).forEach((p) => {
        if (myId && p.id === myId) return
        seen.add(p.id)
        const isDir = p.role === 'director' || Boolean(p.isDoctor)
        const isStaffDoc = p.role === 'staff_doctor'
        let av = liveLobbyAvatars.get(p.id)
        if (!av) {
          const label = isDir ? '👑 Viện Trưởng' : isStaffDoc ? (p.nickname || '🩺 Bác Sĩ') : (p.ticketCode ? `#${p.ticketCode} ${p.nickname}` : p.nickname)
          av = createAvatar(p.color || '#e85d56', label, isDir ? 'director' : isStaffDoc ? 'doctor' : 'patient')
          av.group.position.set(p.x, 0, p.z)
          scene.add(av.group)
          liveLobbyAvatars.set(p.id, av)
        }
        av.targetX = p.x
        av.targetZ = p.z
        av.inRoom = Boolean(p.inRoom)
        av.playerNick = p.nickname || 'Visitor'
        if (!isDir && !isStaffDoc) {
          applyBandage(av, p.bandageZone || 'none')
          if (typeof setAvatarUniform === 'function') setAvatarUniform(av, Boolean(p.wearingUniform), p.color || '#e85d56')
        }
      })
      for (const [id, av] of liveLobbyAvatars.entries()) {
        if (!seen.has(id)) { scene.remove(av.group); liveLobbyAvatars.delete(id) }
      }
      if (currentStaffUser) syncRoomPatientProxies()

      if (currentStaffUser) {
        ;(st.shouts || []).forEach((sh) => {
          if (seenShoutIds.has(sh.id)) return
          seenShoutIds.add(sh.id)
          if (myId && sh.playerId === myId) {
            showAvatarShout(dirMe, sh.text, sh.imageDataUrl)
            showLiveShoutCard(shoutFeedEl, getMyDisplayLabel(), sh.text, sh.imageDataUrl, true)
          } else {
            const av = liveLobbyAvatars.get(sh.playerId)
            if (av) showAvatarShout(av, sh.text, sh.imageDataUrl)
            showLiveShoutCard(shoutFeedEl, sh.nickname, sh.text, sh.imageDataUrl, Boolean(sh.isDirector))
          }
        })
      }
    }
  } catch {}
}

window.addEventListener('pagehide', () => {
  const pid = getMyPlayerId()
  if (!pid) return
  try { navigator.sendBeacon('/api/lobby/leave', new Blob([JSON.stringify({ playerId: pid })], { type: 'application/json' })) } catch {}
})

// --- 3D ANIMATION LOOP ---
const clock = new THREE.Clock()
function animate() {
  requestAnimationFrame(animate)
  const dt = Math.min(0.05, clock.getDelta())
  const t = clock.elapsedTime
  const nowMs = performance.now()

  if (jumpY > 0 || jumpVy > 0) {
    jumpY += jumpVy * dt
    jumpVy -= 18.5 * dt
    if (jumpY <= 0) { jumpY = 0; jumpVy = 0 }
  }

  let isMoving = false
  if (currentStaffUser && cameraMode === 'free_walk' && !(typeof archModeV24 !== 'undefined' && archModeV24)) {
    const prevX = dirMe.group.position.x
    const prevZ = dirMe.group.position.z
    let rawX = prevX, rawZ = prevZ

    let fwd = 0, right = 0
    if (keys['w'] || keys['arrowup']) fwd += 1
    if (keys['s'] || keys['arrowdown']) fwd -= 1
    if (keys['d'] || keys['arrowright']) right += 1
    if (keys['a'] || keys['arrowleft']) right -= 1

    if (fwd !== 0 || right !== 0) {
      clickTarget = null
      const dir = camCtrl.getCameraRelativeDir(fwd, right)
      rawX += dir.x * 6.2 * dt
      rawZ += dir.z * 6.2 * dt
      const targetRot = Math.atan2(dir.x, dir.z)
      let diff = targetRot - dirMe.group.rotation.y
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      dirMe.group.rotation.y += diff * Math.min(1, dt * 14)
      isMoving = true
    } else if (clickTarget) {
      const vx = clickTarget.x - prevX
      const vz = clickTarget.z - prevZ
      const dist = Math.hypot(vx, vz)
      if (dist > 0.18) {
        rawX += (vx / dist) * 6.2 * dt
        rawZ += (vz / dist) * 6.2 * dt
        dirMe.group.rotation.y = Math.atan2(vx, vz)
        isMoving = true
      } else clickTarget = null
    }

    const res = resolveHospitalMovement(prevX, prevZ, rawX, rawZ, { floor: dirFloorV24, halfWidth: hospitalHalfW, canEnterExamRoom: true, allDoorsOpen: true, canteenUnlocked: true, cinemaUnlocked: true })
    dirMe.group.position.x = res.x
    dirMe.group.position.z = res.z
    dirMe.group.position.y = 0
  }

  if (typeof checkPendingBossHighFiveV254 === 'function') checkPendingBossHighFiveV254()
  animateAvatarLocomotion(dirMe, isMoving, jumpY, t, (typeof dirHighFiveUntilV254 !== 'undefined' && dirHighFiveUntilV254 > performance.now()) ? 'highfive' : '')
  if (currentStaffUser) updateCameraButtons()

  const openSet = new Set()
  if (doorShouldOpen) {
    const activeT = tickets.find((x) => x.id === activeId)
    openSet.add(activeT?.department || 'internal')
  }
  if (currentStaffUser) {
    DEPT_LIST.forEach((d) => {
      if (Math.hypot(dirMe.group.position.x - d.doorX, dirMe.group.position.z - -7.0) < 3.0) openSet.add(d.id)
    })
  }
  world.animateDepartmentDoors(openSet, dt)

  if (typeof archModeV24 !== 'undefined' && archModeV24) {
    dirMe.group.visible = false
    world.aiDoctorAvatar.group.visible = false
    for (const av of liveLobbyAvatars.values()) av.group.visible = false
    let panFwd = 0, panRight = 0
    if (keys['w'] || keys['arrowup']) panFwd += 1
    if (keys['s'] || keys['arrowdown']) panFwd -= 1
    if (keys['d'] || keys['arrowright']) panRight += 1
    if (keys['a'] || keys['arrowleft']) panRight -= 1
    if (keys['q']) camCtrl.state.yaw += 1.6 * dt
    if (keys['e']) camCtrl.state.yaw -= 1.6 * dt
    if (panFwd !== 0 || panRight !== 0) {
      const pDir = camCtrl.getCameraRelativeDir(panFwd, panRight)
      const panSpd = Math.max(14, camCtrl.state.distance * 0.65)
      archCamTargetV244.x = Math.max(-105, Math.min(115, archCamTargetV244.x + pDir.x * panSpd * dt))
      archCamTargetV244.z = Math.max(-85, Math.min(85, archCamTargetV244.z + pDir.z * panSpd * dt))
    }
    camCtrl.applyFollowCamera(camera, archCamTargetV244.x, 0, archCamTargetV244.z, dt)
  } else {
    world.aiDoctorAvatar.group.visible = true
    if (currentStaffUser) dirMe.group.visible = true
    for (const av of liveLobbyAvatars.values()) av.group.visible = true
    if (!currentStaffUser || cameraMode === 'seated_desk') {
      camCtrl.applyFollowCamera(camera, DESK_FOCUS.x, DESK_FOCUS.y, DESK_FOCUS.z, dt)
    } else {
      camCtrl.applyFollowCamera(camera, dirMe.group.position.x, dirMe.group.position.y + jumpY * 0.35, dirMe.group.position.z, dt)
    }
  }

  world.setPartitionWallFade(!currentStaffUser || !isDirInLobby() || cameraMode === 'seated_desk' || camera.position.z < -6.2, dt)

  const activeDepts = new Set(tickets.filter((tk) => !tk.sideChair && ['in_consult', 'called'].includes(tk.storedStatus || tk.status)).map((tk) => tk.department || 'internal'))
  world.animateAiDoctor(aiPausedGlobal ? 'idle' : aiDoctorActivity, t, { dt, activeDepts })
  world.animateAmbientNpcs(dt, nowMs, t)
  if (typeof world.animateHospitalNurses === 'function' && !(typeof archModeV24 !== 'undefined' && archModeV24)) world.animateHospitalNurses(t, dt, nowMs, dirMe.group.position)

  for (const av of liveLobbyAvatars.values()) {
    if (typeof av.targetX === 'number') {
      const vx = av.targetX - av.group.position.x
      const vz = av.targetZ - av.group.position.z
      const d = Math.hypot(vx, vz)
      if (d > 0.05) av.group.rotation.y = Math.atan2(vx, vz)
      av.group.position.x += vx * Math.min(1, dt * 6)
      av.group.position.z += vz * Math.min(1, dt * 6)
      animateAvatarLocomotion(av, d > 0.08, 0, t)
    }
  }

  renderer.render(scene, camera)
}
// V25.1: bootstrap moved cleanly to bottom of module (zero TDZ)


// =========================================================================
// V9 DIRECTOR: 5-ROOM LIVE MONITOR, MUSE BATCH WAKE-UP & ER WARD TRANSFER
// =========================================================================
let lastBatchAlertKey = ''
function renderMuseWakeBar(w) {
  if (!w) return
  const stEl = document.getElementById('muse-wake-status')
  if (stEl) {
    stEl.textContent = w.shouldWake
      ? `🔔 ĐỦ ${w.pendingCount}/${w.minRoomsToWake} CA! Bấm copy "khám ngay" gửi Muse`
      : `⏳ Chờ gom lô Muse: ${w.pendingCount}/${w.minRoomsToWake} ca`
    stEl.style.color = w.shouldWake ? '#52ffb8' : '#ffd166'
  }
  const sel = document.getElementById('muse-wake-threshold')
  if (sel && document.activeElement !== sel) sel.value = String(w.minRoomsToWake || 5)
  if (w.shouldWake) {
    const key = `${w.pendingCount}-${w.minRoomsToWake}`
    if (key !== lastBatchAlertKey) {
      lastBatchAlertKey = key
      showToast(`🔔 Đã đủ ${w.pendingCount}/${w.minRoomsToWake} ca chờ khám! Bấm "Copy khám ngay" gửi cho Muse nhé!`, 5500)
    }
  } else {
    lastBatchAlertKey = ''
  }
}

document.getElementById('muse-wake-threshold').addEventListener('change', async (e) => {
  const val = Number(e.target.value || 3)
  const r = await fetch('/api/muse/wake-config', {
    method: 'POST', headers: headers(),
    body: JSON.stringify({ minRoomsToWake: val, autoWake: true }),
  })
  if (r.ok) {
    const d = await r.json()
    renderMuseWakeBar(d.museWake)
    showToast(`⚙️ Đã đặt ngưỡng đánh thức Muse: đủ ${val} ca chờ khám mới gọi (tiết kiệm credit)!`, 3600)
  }
})

async function triggerManualWakeMuse() {
  const r = await fetch('/api/muse/wake-now', { method: 'POST', headers: headers(), body: '{}' }).catch(() => null)
  let pending = 0
  if (r && r.ok) {
    const d = await r.json()
    if (d.status) { renderMuseWakeBar(d.status); pending = d.status.pendingCount || 0 }
  }
  const cmdText = pending > 0 ? `khám ngay (có ${pending} ca đang chờ trong SunnyCare)` : 'khám ngay'
  try { await navigator.clipboard.writeText(cmdText) } catch {}
  showToast(`📋 Đã copy "${cmdText}" — dán vào khung chat Muse để Muse vào khám 1 lượt (0 tốn credit chờ)!`, 4600)
}

document.getElementById('btn-edit-staff-name').onclick = async () => {
  const curName = currentStaffUser?.displayName || 'Viện Trưởng'
  const nextName = window.prompt('Nhập tên hiển thị mới cho Viện Trưởng (hiện trên đầu nhân vật 3D & khung chat):', curName)
  if (!nextName || !nextName.trim() || nextName.trim() === curName) return
  const clean = nextName.trim().slice(0, 30)
  const res = await fetch('/api/auth/profile', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ displayName: clean }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) { showToast(data.error || 'Không thể đổi tên hiển thị.'); return }
  currentStaffUser = data.user || { ...currentStaffUser, displayName: clean }
  const isAdmin = currentStaffUser.role === 'admin'
  document.getElementById('staff-brand-title').textContent = isAdmin ? `Viện Trưởng · ${currentStaffUser.displayName}` : `Bác Sĩ · ${currentStaffUser.displayName}`
  updateSpriteText(dirMe.nameTag, getMyDisplayLabel(), isAdmin ? 'rgba(29,78,74,0.96)' : 'rgba(42,157,143,0.95)', '#ffffff')
  showToast(`✅ Đã đổi tên hiển thị thành "${getMyDisplayLabel()}"!`, 3200)
}
document.getElementById('btn-wake-muse-now').onclick = () => void triggerManualWakeMuse()
document.getElementById('btn-5rooms-wake').onclick = () => void triggerManualWakeMuse()

// Transfer active patient to ER Inpatient Ward (10-bed Follow-Up)
document.getElementById('btn-transfer-ward').onclick = async () => {
  if (!activeId) return
  const t = tickets.find((x) => x.id === activeId)
  const nextState = !t?.inErWard
  const r = await fetch(`/api/muse/ticket/${encodeURIComponent(activeId)}/transfer-ward`, {
    method: 'POST', headers: headers(),
    body: JSON.stringify({ inWard: nextState }),
  })
  const d = await r.json().catch(() => ({}))
  if (r.ok) {
    showToast(nextState ? `🛏️ Đã chuyển #${t?.ticketCode} xuống Giường #${d.wardBed} · Phòng Cấp Cứu Theo Dõi!` : `✅ Đã cho #${t?.ticketCode} rời giường Phòng Cấp Cứu.`, 4000)
    await loadQueue()
  }
}

// 5-Doctor Unified Monitor Modal
function renderFiveRoomsMonitor() {
  const grid = document.getElementById('five-rooms-grid')
  if (!grid) return
  grid.innerHTML = DEPT_LIST.map((dept) => {
    const roomTickets = tickets.filter((tk) => (tk.department || 'internal') === dept.id && !['completed', 'report_ready'].includes(tk.status))
    const activeT = roomTickets.find((tk) => ['in_consult', 'called'].includes(tk.status)) || roomTickets[0] || null
    const msgsHtml = activeT
      ? (activeT.messages || []).slice(-4).map((m) => `<div style="font-size:11.5px;padding:5px 7px;border-radius:8px;background:${m.role === 'patient' ? '#1f1a17' : m.role === 'director' ? '#eef9f7' : '#ffffff'};color:${m.role === 'patient' ? '#fff' : '#1f1a17'};border:1px solid #e4ddd2;margin-bottom:4px;"><strong>${m.role === 'patient' ? esc(activeT.nickname) : m.role === 'director' ? '👑' : '🩺'}:</strong> ${esc(m.text).slice(0, 120)}</div>`).join('')
      : `<div style="font-size:12px;color:var(--muted);padding:16px 8px;text-align:center;">Phòng đang trống · Bác sĩ AI sẵn sàng</div>`

    return `
      <div style="border:2px solid ${dept.color};border-radius:16px;background:#faf7f2;padding:10px;display:flex;flex-direction:column;gap:7px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="font-size:13px;color:${dept.color};">${dept.icon} ${esc(dept.shortVi)}</strong>
          <span style="font-size:11px;font-weight:800;padding:2px 7px;border-radius:999px;background:${dept.color};color:#fff;">${roomTickets.length} ca</span>
        </div>
        ${activeT ? `
          <div style="font-size:12px;font-weight:800;display:flex;justify-content:space-between;align-items:center;">
            <span>#${esc(activeT.ticketCode)} ${esc(activeT.nickname)}</span>
            ${activeT.inErWard ? `<span style="font-size:10px;background:#e85d56;color:#fff;padding:1px 6px;border-radius:999px;">🛏️ Giường #${activeT.wardBed}</span>` : ''}
          </div>
          <div style="max-height:170px;overflow-y:auto;">${msgsHtml}</div>
          <div style="display:flex;gap:4px;">
            <input type="text" data-room-inp="${activeT.id}" placeholder="Nhắn nhanh..." style="flex:1;min-width:0;padding:5px 8px;border-radius:8px;border:1px solid var(--line);font-size:12px;" />
            <button type="button" class="btn btn-primary" data-room-send="${activeT.id}" style="padding:4px 8px;font-size:11px;">Gửi</button>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn btn-teal" data-room-open="${activeT.id}" style="flex:1;padding:4px 7px;font-size:11px;">Mở Chi Tiết</button>
            <button type="button" class="btn btn-amber" data-room-ward="${activeT.id}" style="flex:1;padding:4px 7px;font-size:11px;">🛏️ ${activeT.inErWard ? 'Rời Giường' : 'Cấp Cứu'}</button>
          </div>
        ` : msgsHtml}
      </div>
    `
  }).join('')

  grid.querySelectorAll('[data-room-open]').forEach((b) => {
    b.onclick = () => {
      document.getElementById('modal-5rooms').classList.add('hidden')
      void selectTicket(b.dataset.roomOpen)
    }
  })
  grid.querySelectorAll('[data-room-send]').forEach((b) => {
    b.onclick = async () => {
      const tid = b.dataset.roomSend
      const inp = grid.querySelector(`[data-room-inp="${tid}"]`)
      const text = inp?.value?.trim()
      if (!text) return
      inp.value = ''
      await fetch(`/api/muse/ticket/${encodeURIComponent(tid)}/questions`, {
        method: 'POST', headers: headers(),
        body: JSON.stringify({ text, asDirector: true }),
      })
      await loadQueue()
    }
  })
  grid.querySelectorAll('[data-room-ward]').forEach((b) => {
    b.onclick = async () => {
      const tid = b.dataset.roomWard
      const tk = tickets.find((x) => x.id === tid)
      await fetch(`/api/muse/ticket/${encodeURIComponent(tid)}/transfer-ward`, {
        method: 'POST', headers: headers(),
        body: JSON.stringify({ inWard: !tk?.inErWard }),
      })
      await loadQueue()
      showToast(`🛏️ Đã cập nhật trạng thái Phòng Cấp Cứu cho #${tk?.ticketCode || ''}!`, 3000)
    }
  })
}

document.getElementById('btn-open-5rooms').onclick = () => {
  renderFiveRoomsMonitor()
  document.getElementById('modal-5rooms').classList.remove('hidden')
}
document.getElementById('btn-close-5rooms').onclick = () => document.getElementById('modal-5rooms').classList.add('hidden')



// =========================================================================
// V24 DIRECTOR GOD MODE: MAP VIEW + 4 FLOORS + UNLIMITED GIFTS + EDIT HOSPITAL ARCHITECT + NPC SPAWNER
// =========================================================================
let dirFloorV24 = 1
let dirMapViewV24 = false
let archModeV24 = false
let archTopDownV244 = false
let archFilterV243 = 'all'
let archSelectedKeyV243 = 'wing:spa'
let archCamTargetV244 = { x: -24, z: 6 }
let archLayoutV24 = { version: 0, wingTransforms: {}, objectTransforms: {}, customBlocks: [], customDoors: [], customNpcs: [] }
const archUndoStackV244 = []

function pushArchUndoV244() {
  try {
    archUndoStackV244.push(JSON.stringify(archLayoutV24))
    if (archUndoStackV244.length > 30) archUndoStackV244.shift()
  } catch {}
}

function getDirectorAuthHeadersV24() {
  const h = { 'Content-Type': 'application/json' }
  const tok = (typeof authToken !== 'undefined' && authToken)
    || localStorage.getItem('lobbymed_staff_token_v1')
    || ''
  if (tok) h['Authorization'] = 'Bearer ' + tok
  return h
}

async function loadDirectorLayoutV24() {
  try {
    const r = await fetch('/api/hospital/custom-layout')
    const d = r.ok ? await r.json().catch(() => ({})) : {}
    if (d?.ok && d.layout) {
      archLayoutV24 = {
        version: Number(d.layout.version || 0),
        wingTransforms: { ...(d.layout.wingTransforms || {}) },
        objectTransforms: { ...(d.layout.objectTransforms || {}) },
        customBlocks: Array.isArray(d.layout.customBlocks) ? d.layout.customBlocks.map((b) => ({ ...b })) : [],
        customDoors: Array.isArray(d.layout.customDoors) ? d.layout.customDoors.map((dr) => ({ ...dr })) : [],
        customNpcs: Array.isArray(d.layout.customNpcs) ? d.layout.customNpcs.map((n) => ({ ...n })) : [],
      }
      if (typeof world.applyCustomHospitalLayout === 'function') world.applyCustomHospitalLayout(archLayoutV24)
      renderArchSelectV24()
      renderDirNpcListV24()
    }
  } catch {}
}
setTimeout(() => void loadDirectorLayoutV24(), 450)

document.getElementById('btn-dir-mapview').onclick = () => {
  dirMapViewV24 = !dirMapViewV24
  cameraMode = 'free_walk'
  if (dirMapViewV24) {
    camCtrl.state.distance = 92.0
    camCtrl.state.pitch = 1.02
    document.getElementById('btn-dir-mapview').textContent = '🎯 Follow'
  } else {
    camCtrl.state.distance = 11.5
    camCtrl.state.pitch = 0.44
    document.getElementById('btn-dir-mapview').textContent = '🗺️ Map View'
  }
}

document.getElementById('btn-dir-floor').onclick = () => {
  dirFloorV24 = (dirFloorV24 % 4) + 1
  if (typeof world.setActiveFloor === 'function') world.setActiveFloor(dirFloorV24)
  dirMe.group.position.set(0, 0, dirFloorV24 >= 3 ? 2.0 : 4.0)
  cameraMode = 'free_walk'
  document.getElementById('btn-dir-floor').textContent = `🏢 ${dirFloorV24}F`
}

function openDirectorGiftModalV24(preselectId = '') {
  const sel = document.getElementById('dir-gift-player-sel')
  if (!sel) return
  const entries = Array.from(liveLobbyAvatars.entries())
  if (!entries.length) {
    sel.innerHTML = '<option value="">(Chưa có người chơi nào đang online)</option>'
  } else {
    sel.innerHTML = entries.map(([pid, av]) => `<option value="${esc(pid)}" ${pid === preselectId ? 'selected' : ''}>👤 ${esc(av.playerNick || pid)}</option>`).join('')
  }
  document.getElementById('modal-dir-gift').classList.remove('hidden')
}
document.getElementById('btn-dir-gift-open').onclick = () => openDirectorGiftModalV24()
document.getElementById('btn-close-dir-gift').onclick = () => document.getElementById('modal-dir-gift').classList.add('hidden')
document.querySelectorAll('.dir-gift-btn').forEach((btn) => {
  btn.onclick = async () => {
    const targetId = document.getElementById('dir-gift-player-sel')?.value
    if (!targetId) { alert('Hãy chờ ít nhất 1 người chơi đang online để tặng quà!'); return }
    const av = liveLobbyAvatars.get(targetId)
    const r = await fetch('/api/muse/gift-player', {
      method: 'POST', headers: getDirectorAuthHeadersV24(),
      body: JSON.stringify({ targetPlayerId: targetId, targetNickname: av?.playerNick || 'Player', giftType: btn.dataset.gift }),
    }).catch(() => null)
    const d = r ? await r.json().catch(() => ({})) : {}
    if (r && r.ok) {
      document.getElementById('modal-dir-gift').classList.add('hidden')
      showAvatarShout(dirMe, `🎁 Đã tặng ${d.targetNickname}: ${d.giftLabel}!`, '', 3600)
      alert(`✅ Đã tặng thành công ${d.giftLabel} cho ${d.targetNickname}!`)
    }
  }
})

// =========================================================================
// V24.4 MAC-NATIVE ARCHITECT MODE:
// - PINCH TO ZOOM (Mac Trackpad ctrlKey wheel + Safari gesturechange)
// - 2-FINGER SWIPE TO PAN SPACE FREELY (any corner, zoom down to 8m!)
// - DIRECT 3D CLICK-HOLD & REAL-TIME DRAG ON ANY ZONE / CORRIDOR / CLONE / OBJECT
// - MAGNETIC 90-DEG EDGE SNAP + TRUE 3D WING DUPLICATION + HIDE ALL CHARACTERS
// =========================================================================
const archGroundPlaneV243 = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const archDragRayV243 = new THREE.Raycaster()
const archDragMouseV243 = new THREE.Vector2()
const archDragHitPtV243 = new THREE.Vector3()
let archDraggingV243 = null
let archCamGestureV244 = null
let archGestureBaseDistV244 = 60

function updateArchHintV243(msg) {
  const el = document.getElementById('arch-hint-bar')
  if (el) el.innerHTML = msg
}

function syncArchResizeButtonsV244() {
  const val = archSelectedKeyV243 || ''
  const delBtn = document.getElementById('btn-arch-del-custom')
  const resWrap = document.getElementById('arch-resize-wrap')
  const isBlk = val.startsWith('blk:') || val.startsWith('door:')
  if (delBtn) delBtn.classList.toggle('hidden', !isBlk)
  if (resWrap) {
    const blk = val.startsWith('blk:') ? (archLayoutV24.customBlocks || []).find((x) => x.id === val.slice(4)) : null
    const canResize = Boolean(blk && blk.kind !== 'clone')
    resWrap.classList.toggle('hidden', !canResize)
    resWrap.style.display = canResize ? 'inline-flex' : 'none'
  }
}

function renderArchSelectV24() {
  const sel = document.getElementById('arch-wing-select')
  if (!sel) return
  const prev = archSelectedKeyV243 || sel.value
  const wingsMeta = typeof world.getEditableWingsMeta === 'function' ? world.getEditableWingsMeta() : {}
  const objsMeta = typeof world.getEditableObjectsMeta === 'function' ? world.getEditableObjectsMeta() : {}
  const opts = []
  opts.push('<optgroup label="🏢 Khu vực & Bản sao">')
  Object.entries(wingsMeta).forEach(([id, m]) => opts.push(`<option value="wing:${id}">${m.label}</option>`))
  ;(archLayoutV24.customBlocks || []).forEach((b) => {
    const ic = b.kind === 'corridor' ? '🛤️' : b.kind === 'clone' ? '⧉' : '🧱'
    opts.push(`<option value="blk:${b.id}">${ic} ${b.title || b.id}</option>`)
  })
  ;(archLayoutV24.customDoors || []).forEach((dr) => {
    opts.push(`<option value="door:${esc(dr.id)}">🚪 ${esc(dr.title || dr.id)}</option>`)
  })
  opts.push('</optgroup>')
  opts.push('<optgroup label="🪑 Đồ vật / Nội thất 3D">')
  Object.values(objsMeta).forEach((o) => opts.push(`<option value="obj:${o.id}">${o.label}</option>`))
  opts.push('</optgroup>')
  sel.innerHTML = opts.join('')
  if (prev && sel.querySelector(`option[value="${prev}"]`)) sel.value = prev
  archSelectedKeyV243 = sel.value
  syncArchResizeButtonsV244()
}

function syncArchHandlesVisualV243() {
  if (typeof world.setArchitectEditModeVisual === 'function') {
    world.setArchitectEditModeVisual(archModeV24, archFilterV243, archSelectedKeyV243)
  }
}

function applyArchPreviewV24() {
  if (typeof world.applyCustomHospitalLayout === 'function') world.applyCustomHospitalLayout(archLayoutV24)
  renderArchSelectV24()
  syncArchHandlesVisualV243()
}

function commitDragStateToLayoutV243(key, res) {
  if (!key || !res) return
  if (key.startsWith('wing:')) {
    archLayoutV24.wingTransforms[key.slice(5)] = { dx: res.dx, dz: res.dz, rotY: res.rotY }
  } else if (key.startsWith('blk:')) {
    const blk = (archLayoutV24.customBlocks || []).find((x) => x.id === key.slice(4))
    if (blk) { blk.x = res.x; blk.z = res.z; blk.rotY = res.rotY }
  } else if (key.startsWith('door:')) {
    const dr = (archLayoutV24.customDoors || []).find((x) => x.id === key.slice(5))
    if (dr) { dr.x = res.x; dr.z = res.z; dr.rotY = res.rotY }
  } else if (key.startsWith('obj:')) {
    if (!archLayoutV24.objectTransforms) archLayoutV24.objectTransforms = {}
    const _prevO = archLayoutV24.objectTransforms[key.slice(4)] || {}; archLayoutV24.objectTransforms[key.slice(4)] = { ..._prevO, x: res.x, z: res.z, rotY: res.rotY }
  }
}

function nudgeSelectedArchV24(dxDelta, dzDelta, rotDelta = 0) {
  pushArchUndoV244()
  const val = document.getElementById('arch-wing-select')?.value || archSelectedKeyV243 || ''
  if (val.startsWith('wing:')) {
    const id = val.slice(5)
    const cur = archLayoutV24.wingTransforms[id] || { dx: 0, dz: 0, rotY: 0 }
    archLayoutV24.wingTransforms[id] = {
      dx: Number(cur.dx || 0) + dxDelta,
      dz: Number(cur.dz || 0) + dzDelta,
      rotY: Number(cur.rotY || 0) + rotDelta,
    }
  } else if (val.startsWith('blk:')) {
    const blk = (archLayoutV24.customBlocks || []).find((x) => x.id === val.slice(4))
    if (blk) {
      blk.x = Number(blk.x || 0) + dxDelta
      blk.z = Number(blk.z || 0) + dzDelta
      blk.rotY = Number(blk.rotY || 0) + rotDelta
    }
  } else if (val.startsWith('door:')) {
    const dr = (archLayoutV24.customDoors || []).find((x) => x.id === val.slice(5))
    if (dr) { dr.x = Number(dr.x || 0) + dxDelta; dr.z = Number(dr.z || 0) + dzDelta; dr.rotY = Number(dr.rotY || 0) + rotDelta }
  } else if (val.startsWith('obj:')) {
    const id = val.slice(4)
    const meta = (world.getEditableObjectsMeta ? world.getEditableObjectsMeta() : {})[id]
    if (meta) {
      if (!archLayoutV24.objectTransforms) archLayoutV24.objectTransforms = {}
      const cur = archLayoutV24.objectTransforms[id] || { x: meta.baseX, z: meta.baseZ, rotY: meta.baseRotY }
      archLayoutV24.objectTransforms[id] = {
        ...cur,
        x: Number(cur.x ?? meta.baseX) + dxDelta,
        z: Number(cur.z ?? meta.baseZ) + dzDelta,
        rotY: Number(cur.rotY ?? meta.baseRotY) + rotDelta,
      }
    }
  }
  applyArchPreviewV24()
}

renderer.domElement.addEventListener('wheel', (e) => {
  if (!archModeV24) return
  e.preventDefault()
  e.stopImmediatePropagation()
  if (e.ctrlKey || e.metaKey) {
    // Mac Trackpad Pinch -> Zoom In / Out smoothly!
    const factor = Math.max(0.72, Math.min(1.35, 1 + e.deltaY * 0.012))
    camCtrl.state.distance = Math.max(8.0, Math.min(155.0, camCtrl.state.distance * factor))
  } else {
    // Mac Trackpad 2-Finger Scroll Up/Down/Left/Right -> Pan camera space!
    const panScale = Math.max(0.025, camCtrl.state.distance * 0.00145)
    const fwdX = -Math.sin(camCtrl.state.yaw), fwdZ = -Math.cos(camCtrl.state.yaw)
    const rightX = Math.cos(camCtrl.state.yaw), rightZ = -Math.sin(camCtrl.state.yaw)
    const dx = (rightX * e.deltaX - fwdX * e.deltaY) * panScale
    const dz = (rightZ * e.deltaX - fwdZ * e.deltaY) * panScale
    archCamTargetV244.x = Math.max(-115, Math.min(115, archCamTargetV244.x + dx))
    archCamTargetV244.z = Math.max(-85, Math.min(85, archCamTargetV244.z + dz))
  }
}, { passive: false, capture: true })

renderer.domElement.addEventListener('gesturestart', (e) => {
  if (!archModeV24) return
  e.preventDefault()
  archGestureBaseDistV244 = camCtrl.state.distance
}, { passive: false })
renderer.domElement.addEventListener('gesturechange', (e) => {
  if (!archModeV24) return
  e.preventDefault()
  if (e.scale > 0.05) {
    camCtrl.state.distance = Math.max(8.0, Math.min(155.0, archGestureBaseDistV244 / e.scale))
  }
}, { passive: false })

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (!archModeV24) return
  e.stopImmediatePropagation()
  e.preventDefault()

  if (e.button === 2 || (e.button === 0 && (e.shiftKey || e.altKey || keys[' ']))) {
    archCamGestureV244 = { mode: 'pan', lastX: e.clientX, lastY: e.clientY }
    renderer.domElement.style.cursor = 'grabbing'
    return
  }
  if (e.button !== 0) return

  const rect = renderer.domElement.getBoundingClientRect()
  archDragMouseV243.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  archDragMouseV243.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  archDragRayV243.setFromCamera(archDragMouseV243, camera)

  const picked = typeof world.pickArchItemAtRay === 'function' ? world.pickArchItemAtRay(archDragRayV243, archFilterV243) : null
  if (picked && archDragRayV243.ray.intersectPlane(archGroundPlaneV243, archDragHitPtV243)) {
    const info = typeof world.getArchItemInfo === 'function' ? world.getArchItemInfo(picked.key) : null
    const offsetX = info ? (info.cx - archDragHitPtV243.x) : 0
    const offsetZ = info ? (info.cz - archDragHitPtV243.z) : 0
    pushArchUndoV244()
    archSelectedKeyV243 = picked.key
    archDraggingV243 = { key: picked.key, isZone: picked.isZone, label: picked.label, offsetX, offsetZ, moved: false }
    const sel = document.getElementById('arch-wing-select')
    if (sel && sel.querySelector(`option[value="${archSelectedKeyV243}"]`)) sel.value = archSelectedKeyV243
    syncArchResizeButtonsV244()
    syncArchHandlesVisualV243()
    renderer.domElement.style.cursor = 'move'
    updateArchHintV243(`✋ Đang nắm kéo <strong>${picked.label}</strong> — rê chuột tự do (tự hút viền vuông góc 🧲), nhấn phím <strong>R</strong> để xoay 90°!`)
  } else {
    archCamGestureV244 = { mode: 'rotate', lastX: e.clientX, lastY: e.clientY }
    renderer.domElement.style.cursor = 'grabbing'
  }
}, true)

window.addEventListener('pointermove', (e) => {
  if (!archModeV24) return
  if (archCamGestureV244) {
    const dx = e.clientX - archCamGestureV244.lastX
    const dy = e.clientY - archCamGestureV244.lastY
    archCamGestureV244.lastX = e.clientX
    archCamGestureV244.lastY = e.clientY
    if (archCamGestureV244.mode === 'rotate') {
      camCtrl.state.yaw -= dx * 0.0065
      camCtrl.state.pitch = Math.max(0.26, Math.min(1.50, camCtrl.state.pitch + dy * 0.0052))
    } else {
      const panScale = Math.max(0.03, camCtrl.state.distance * 0.0018)
      const fwdX = -Math.sin(camCtrl.state.yaw), fwdZ = -Math.cos(camCtrl.state.yaw)
      const rightX = Math.cos(camCtrl.state.yaw), rightZ = -Math.sin(camCtrl.state.yaw)
      archCamTargetV244.x = Math.max(-105, Math.min(115, archCamTargetV244.x + (-rightX * dx + fwdX * dy) * panScale))
      archCamTargetV244.z = Math.max(-85, Math.min(85, archCamTargetV244.z + (-rightZ * dx + fwdZ * dy) * panScale))
    }
    return
  }
  if (!archDraggingV243) return
  const rect = renderer.domElement.getBoundingClientRect()
  archDragMouseV243.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  archDragMouseV243.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  archDragRayV243.setFromCamera(archDragMouseV243, camera)
  if (archDragRayV243.ray.intersectPlane(archGroundPlaneV243, archDragHitPtV243)) {
    archDraggingV243.moved = true
    const rawX = archDragHitPtV243.x + archDraggingV243.offsetX
    const rawZ = archDragHitPtV243.z + archDraggingV243.offsetZ
    const grid = archDraggingV243.isZone ? 0.5 : 0.25
    const sn = typeof world.snapArchPosition === 'function'
      ? world.snapArchPosition(archDraggingV243.key, rawX, rawZ, grid)
      : { x: Math.round(rawX / grid) * grid, z: Math.round(rawZ / grid) * grid, snapped: false }
    const res = typeof world.moveArchItemLive === 'function'
      ? world.moveArchItemLive(archDraggingV243.key, sn.x, sn.z, null, sn.snapped)
      : null
    if (res) {
      commitDragStateToLayoutV243(archDraggingV243.key, res)
      updateArchHintV243(
        `${sn.snapped ? '🧲 <strong style="color:#4ade80;">Khớp viền vuông góc!</strong> · ' : '✋ '}<strong>${archDraggingV243.label}</strong> → (X: <strong>${sn.x}</strong>, Z: <strong>${sn.z}</strong>) · Thả chuột để đặt · Bấm 💾 Lưu khi xong!`
      )
    }
  }
})

window.addEventListener('pointerup', () => {
  if (!archModeV24) return
  if (archCamGestureV244) {
    archCamGestureV244 = null
    renderer.domElement.style.cursor = 'grab'
  }
  if (archDraggingV243) {
    const doneLabel = archDraggingV243.label
    const didMove = archDraggingV243.moved
    archDraggingV243 = null
    renderer.domElement.style.cursor = 'grab'
    if (didMove) {
      updateArchHintV243(`✅ Đã đặt <strong>${doneLabel}</strong>! Bấm <strong>R</strong> xoay 90°, kéo mục khác, hoặc bấm <strong>💾 Lưu &amp; Đồng Bộ</strong>.`)
    }
  }
})

window.addEventListener('keydown', (e) => {
  if (!archModeV24) return
  if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return
  if (e.key === 'r' || e.key === 'R') {
    e.preventDefault()
    nudgeSelectedArchV24(0, 0, Math.PI / 2)
  } else if ((e.metaKey || e.ctrlKey) && (e.key === 'z' || e.key === 'Z')) {
    e.preventDefault()
    document.getElementById('btn-arch-undo')?.click()
  } else if ((e.key === 'Backspace' || e.key === 'Delete') && String(archSelectedKeyV243 || '').startsWith('blk:')) {
    e.preventDefault()
    document.getElementById('btn-arch-del-custom')?.click()
  }
})

function handleArchitectCanvasClickV24() {
  return archModeV24
}

function setArchFilterV243(flt) {
  archFilterV243 = flt
  document.getElementById('btn-arch-flt-all').className = flt === 'all' ? 'btn btn-teal' : 'btn'
  document.getElementById('btn-arch-flt-zones').className = flt === 'zones' ? 'btn btn-teal' : 'btn'
  document.getElementById('btn-arch-flt-objs').className = flt === 'objects' ? 'btn btn-teal' : 'btn'
  syncArchHandlesVisualV243()
}
document.getElementById('btn-arch-flt-all').onclick = () => setArchFilterV243('all')
document.getElementById('btn-arch-flt-zones').onclick = () => setArchFilterV243('zones')
document.getElementById('btn-arch-flt-objs').onclick = () => setArchFilterV243('objects')

document.getElementById('btn-arch-topdown').onclick = () => {
  archTopDownV244 = !archTopDownV244
  camCtrl.state.pitch = archTopDownV244 ? 1.48 : 0.92
  document.getElementById('btn-arch-topdown').textContent = archTopDownV244 ? '🧊 Góc 3D' : '📐 Nhìn Thẳng'
}
document.getElementById('btn-arch-cam-l').onclick = () => { camCtrl.state.yaw += Math.PI / 4 }
document.getElementById('btn-arch-cam-r').onclick = () => { camCtrl.state.yaw -= Math.PI / 4 }
document.getElementById('btn-arch-zoom-in').onclick = () => { camCtrl.state.distance = Math.max(8.0, camCtrl.state.distance * 0.78) }
document.getElementById('btn-arch-zoom-out').onclick = () => { camCtrl.state.distance = Math.min(155.0, camCtrl.state.distance * 1.28) }

document.getElementById('btn-arch-undo').onclick = () => {
  if (!archUndoStackV244.length) { updateArchHintV243('ℹ️ Chưa có thao tác nào để hoàn tác.'); return }
  try {
    archLayoutV24 = JSON.parse(archUndoStackV244.pop())
    applyArchPreviewV24()
    updateArchHintV243('↶ Đã hoàn tác bước vừa rồi!')
  } catch {}
}

function setArchitectModeV24(on) {
  archModeV24 = Boolean(on)
  archDraggingV243 = null
  archCamGestureV244 = null
  camCtrl.state.editMode = archModeV24
  document.getElementById('dir-architect-dock')?.classList.toggle('hidden', !archModeV24)
  document.getElementById('doc-hud-top')?.classList.toggle('hidden', archModeV24 || !currentStaffUser)
  document.getElementById('dir-more-dropdown')?.classList.add('hidden')
  if (typeof world.setCharactersHiddenForEdit === 'function') world.setCharactersHiddenForEdit(archModeV24)
  if (archModeV24) {
    dirFloorV24 = 1
    if (typeof world.setActiveFloor === 'function') world.setActiveFloor(1)
    cameraMode = 'free_walk'
    dirMapViewV24 = true
    archTopDownV244 = false
    archCamTargetV244 = { x: -24, z: 6 }
    camCtrl.state.yaw = 0
    camCtrl.state.distance = 72.0
    camCtrl.state.pitch = 0.96
    document.getElementById('btn-arch-topdown').textContent = '📐 Nhìn Thẳng'
    document.getElementById('doc-left')?.classList.add('hidden')
    document.getElementById('doc-right')?.classList.add('hidden')
    renderArchSelectV24()
    syncArchHandlesVisualV243()
    updateArchHintV243('✨ Đã ẩn toàn bộ nhân vật! <strong>Pinch</strong> để Zoom, <strong>Vuốt 2 ngón</strong> để kéo không gian, <strong>Click giữ trực tiếp</strong> lên Khu vực/Đồ vật để kéo rê real-time!')
  } else {
    syncArchHandlesVisualV243()
    camCtrl.state.distance = 12.0
    camCtrl.state.pitch = 0.44
  }
}

document.getElementById('btn-dir-edit-mode').onclick = () => setArchitectModeV24(!archModeV24)
document.getElementById('btn-arch-close').onclick = () => setArchitectModeV24(false)
document.getElementById('arch-wing-select').onchange = () => {
  archSelectedKeyV243 = document.getElementById('arch-wing-select')?.value || ''
  syncArchResizeButtonsV244()
  syncArchHandlesVisualV243()
  const info = typeof world.getArchItemInfo === 'function' ? world.getArchItemInfo(archSelectedKeyV243) : null
  if (info) {
    archCamTargetV244.x = info.cx
    archCamTargetV244.z = info.cz
  }
}
document.getElementById('btn-arch-left').onclick = () => nudgeSelectedArchV24(-1, 0, 0)
document.getElementById('btn-arch-right').onclick = () => nudgeSelectedArchV24(1, 0, 0)
document.getElementById('btn-arch-up').onclick = () => nudgeSelectedArchV24(0, -1, 0)
document.getElementById('btn-arch-down').onclick = () => nudgeSelectedArchV24(0, 1, 0)
document.getElementById('btn-arch-rotate').onclick = () => nudgeSelectedArchV24(0, 0, Math.PI / 2)

function resizeSelectedBlockV244(dw, dd) {
  const val = archSelectedKeyV243 || ''
  if (!val.startsWith('blk:')) return
  const blk = (archLayoutV24.customBlocks || []).find((x) => x.id === val.slice(4))
  if (!blk || blk.kind === 'clone') return
  pushArchUndoV244()
  blk.w = Math.max(4, Math.min(48, Number(blk.w || 10) + dw))
  blk.d = Math.max(4, Math.min(48, Number(blk.d || 14) + dd))
  applyArchPreviewV24()
  updateArchHintV243(`📏 Kích thước <strong>${blk.title}</strong>: <strong>${blk.w}m × ${blk.d}m</strong>`)
}
document.getElementById('btn-arch-w-minus').onclick = () => resizeSelectedBlockV244(-2, 0)
document.getElementById('btn-arch-w-plus').onclick = () => resizeSelectedBlockV244(2, 0)
document.getElementById('btn-arch-d-minus').onclick = () => resizeSelectedBlockV244(0, -2)
document.getElementById('btn-arch-d-plus').onclick = () => resizeSelectedBlockV244(0, 2)

document.getElementById('btn-arch-add-corr').onclick = () => {
  pushArchUndoV244()
  const n = (archLayoutV24.customBlocks || []).length + 1
  const id = 'corr-' + Date.now().toString(36).slice(-5)
  const spawnX = Math.round(archCamTargetV244.x)
  const spawnZ = Math.round(archCamTargetV244.z)
  archLayoutV24.customBlocks.push({
    id, kind: 'corridor', title: `Hành Lang #${n}`,
    x: spawnX, z: spawnZ, w: 6, d: 18, rotY: 0, color: '#e0f2fe',
  })
  archSelectedKeyV243 = 'blk:' + id
  if (archFilterV243 === 'objects') setArchFilterV243('all')
  applyArchPreviewV24()
  updateArchHintV243(`✅ Đã tạo <strong>🛤️ Hành Lang #${n}</strong> ngay giữa màn hình! Click giữ trực tiếp lên Hành Lang để kéo rê &amp; bấm <strong>💾 Lưu &amp; Đồng Bộ</strong> khi xong!`)
}

document.getElementById('btn-arch-add-blank').onclick = () => {
  const title = prompt('Đặt tên cho Phòng trống mới (VD: Cafe, Yoga, VIP Room...):', 'VIP Lounge')
  if (title === null) return
  pushArchUndoV244()
  const id = 'blk-' + Date.now().toString(36).slice(-5)
  const spawnX = Math.round(archCamTargetV244.x)
  const spawnZ = Math.round(archCamTargetV244.z)
  archLayoutV24.customBlocks.push({
    id, kind: 'blank', title: (title.trim() || 'New Room').slice(0, 20),
    x: spawnX, z: spawnZ, w: 16, d: 14, rotY: 0, color: '#f0fdf4', accent: '#0f766e',
  })
  archSelectedKeyV243 = 'blk:' + id
  if (archFilterV243 === 'objects') setArchFilterV243('all')
  applyArchPreviewV24()
  updateArchHintV243(`✅ Đã tạo phòng <strong>🧱 ${title}</strong>! Click giữ trực tiếp để kéo rê &amp; bấm <strong>💾 Lưu &amp; Đồng Bộ</strong>!`)
}

document.getElementById('btn-arch-dup').onclick = () => {
  const val = document.getElementById('arch-wing-select')?.value || archSelectedKeyV243 || ''
  const id = 'dup-' + Date.now().toString(36).slice(-5)
  if (val.startsWith('wing:')) {
    const wingId = val.slice(5)
    const meta = (world.getEditableWingsMeta ? world.getEditableWingsMeta() : {})[wingId]
    if (!meta) return
    pushArchUndoV244()
    const info = typeof world.getArchItemInfo === 'function' ? world.getArchItemInfo(val) : null
    const sx = Math.round((info ? info.cx : meta.cx) + meta.w + 2)
    const sz = Math.round(info ? info.cz : meta.cz)
    const cleanName = meta.label.replace(/^[^\p{L}\p{N}]+/u, '').trim() + ' #2'
    archLayoutV24.customBlocks.push({
      id,
      kind: 'clone',
      cloneFrom: wingId,
      title: cleanName,
      x: Math.max(-96, Math.min(105, sx)),
      z: Math.max(-72, Math.min(72, sz)),
      w: meta.w,
      d: meta.d,
      rotY: info ? info.rotY : 0,
      color: meta.color,
    })
    archSelectedKeyV243 = 'blk:' + id
    archCamTargetV244.x = Math.max(-96, Math.min(105, sx))
    archCamTargetV244.z = Math.max(-72, Math.min(72, sz))
    applyArchPreviewV24()
    updateArchHintV243(`✅ Đã nhân đôi NGUYÊN BẢN 3D <strong>⧉ ${cleanName}</strong> (đủ tường, bồn, nội thất)! Click giữ trực tiếp để kéo ghép viền &amp; nhớ bấm <strong>💾 Lưu &amp; Đồng Bộ</strong>!`)
  } else if (val.startsWith('blk:')) {
    const src = archLayoutV24.customBlocks.find((x) => x.id === val.slice(4))
    if (!src) return
    pushArchUndoV244()
    archLayoutV24.customBlocks.push({ ...src, id, title: (src.title || 'Block') + ' #2', x: Number(src.x || 0) + 8, z: Number(src.z || 0) + 8 })
    archSelectedKeyV243 = 'blk:' + id
    applyArchPreviewV24()
    updateArchHintV243('✅ Đã nhân đôi bản sao! Click giữ trực tiếp để kéo rê &amp; bấm <strong>💾 Lưu &amp; Đồng Bộ</strong>.')
  } else {
    alert('Hãy click chọn 1 Khu vực (Spa, Cinema, Maternity, Karaoke, WC, Market) hoặc Hành lang để Nhân đôi!')
  }
}

document.getElementById('btn-arch-del-custom').onclick = () => {
  const val = document.getElementById('arch-wing-select')?.value || archSelectedKeyV243 || ''
  if (!val.startsWith('blk:') && !val.startsWith('door:')) return
  pushArchUndoV244()
  if (val.startsWith('door:')) archLayoutV24.customDoors = (archLayoutV24.customDoors || []).filter((x) => x.id !== val.slice(5))
  else archLayoutV24.customBlocks = archLayoutV24.customBlocks.filter((x) => x.id !== val.slice(4))
  archSelectedKeyV243 = 'wing:spa'
  applyArchPreviewV24()
  updateArchHintV243('🗑️ Đã xóa block! Bấm <strong>💾 Lưu &amp; Đồng Bộ</strong> để lưu thay đổi.')
}

async function saveDirectorLayoutToServerV24(reset = false) {
  updateArchHintV243(reset ? '⏳ Đang khôi phục toàn bộ bố cục về mặc định...' : '⏳ Đang lưu bố cục &amp; đồng bộ tới máy chủ...')
  const r = await fetch('/api/muse/hospital-layout', {
    method: 'POST', headers: getDirectorAuthHeadersV24(),
    body: JSON.stringify(reset ? { reset: true } : archLayoutV24),
  }).catch((err) => ({ ok: false, status: 0, _err: String(err) }))
  const d = r && typeof r.json === 'function' ? await r.json().catch(() => ({})) : {}
  if (r && r.ok && d.layout) {
    archLayoutV24 = {
      version: Number(d.layout.version || 0),
      wingTransforms: { ...(d.layout.wingTransforms || {}) },
      objectTransforms: { ...(d.layout.objectTransforms || {}) },
      customBlocks: Array.isArray(d.layout.customBlocks) ? d.layout.customBlocks.map((b) => ({ ...b })) : [],
      customNpcs: Array.isArray(d.layout.customNpcs) ? d.layout.customNpcs.map((n) => ({ ...n })) : [],
    }
    if (reset) archUndoStackV244.length = 0
    applyArchPreviewV24()
    renderDirNpcListV24()
    const msg = reset
      ? '✅ Đã khôi phục 100% bố cục về nguyên bản SunnyCare!'
      : `✅ Đã LƯU THÀNH CÔNG (${archLayoutV24.customBlocks.length} hành lang/phòng nhân đôi · v${archLayoutV24.version}) &amp; đồng bộ tới toàn bộ người chơi!`
    updateArchHintV243(msg)
    alert(msg.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'))
  } else {
    const errTxt = d?.detail || d?.error || r?._err || `HTTP ${r?.status || 'offline'}`
    updateArchHintV243(`❌ Lưu thất bại: ${errTxt}`)
    alert(`❌ Không thể lưu/reset lên server (${errTxt}). Hãy chắc chắn bạn đã đăng nhập Viện Trưởng và server cổng 8790 đang chạy!`)
  }
}
document.getElementById('btn-arch-save').onclick = () => void saveDirectorLayoutToServerV24(false)
document.getElementById('btn-arch-reset').onclick = () => {
  if (confirm('Khôi phục toàn bộ vị trí Khu vực, Đồ vật, Hành lang và bản sao về đúng bố cục gốc?')) {
    void saveDirectorLayoutToServerV24(true)
  }
}

function renderDirNpcListV24() {
  const box = document.getElementById('dir-npc-list')
  if (!box) return
  const npcs = archLayoutV24.customNpcs || []
  if (!npcs.length) {
    box.innerHTML = '<div style="font-size:12px;color:var(--muted);text-align:center;padding:8px;">Chưa có NPC do Viện Trưởng rải thêm — chọn Vai trò & Nhiệm vụ phía trên để rải ngay!</div>'
    return
  }
  box.innerHTML = npcs.map((n) => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:10px;background:#f8fafc;border:1px solid var(--line);font-size:12px;">
      <div><strong>${esc(n.name)}</strong> · <span style="color:#0f766e;">${esc(n.role)}</span> · <span style="color:#64748b;">${esc(n.task)}</span></div>
      <button type="button" class="btn btn-danger dir-npc-del" data-nid="${n.id}" style="padding:3px 8px;font-size:11px;">Xóa</button>
    </div>
  `).join('')
  box.querySelectorAll('.dir-npc-del').forEach((b) => {
    b.onclick = () => {
      archLayoutV24.customNpcs = archLayoutV24.customNpcs.filter((x) => x.id !== b.dataset.nid)
      void saveDirectorLayoutToServerV24(false)
    }
  })
}

document.getElementById('btn-dir-npc-mgr').onclick = () => {
  renderDirNpcListV24()
  document.getElementById('modal-dir-npc').classList.remove('hidden')
}
document.getElementById('btn-close-dir-npc').onclick = () => document.getElementById('modal-dir-npc').classList.add('hidden')
document.getElementById('btn-npc-spawn-add').onclick = () => {
  const name = (document.getElementById('npc-spawn-name')?.value || 'Staff NPC').trim().slice(0, 20)
  const role = document.getElementById('npc-spawn-role')?.value || 'nurse'
  const task = document.getElementById('npc-spawn-task')?.value || 'lobby_greet'
  const colorMap = { nurse: '#ec4899', doctor: '#0284c7', janitor: '#14b8a6', server: '#f59e0b', host: '#a855f7', resident: '#3b82f6' }
  archLayoutV24.customNpcs.push({
    id: 'npc-' + Date.now().toString(36).slice(-5),
    name,
    role,
    task,
    color: colorMap[role] || '#14b8a6',
    x: Math.round(dirMe.group.position.x),
    z: Math.round(dirMe.group.position.z),
  })
  void saveDirectorLayoutToServerV24(false)
}


// --- V25.1 ATTACHABLE 4-DIRECTION DOOR BUTTON + CLEAN MANAGE DROPDOWN + SAFE BOOTSTRAP ---
const _btnAddDoorV25 = document.getElementById('btn-arch-add-door')
if (_btnAddDoorV25) {
  _btnAddDoorV25.onclick = () => {
    const title = prompt('Đặt tên cho Cửa Ra Vào mới (VD: Lối Vào Spa, Cửa Hộ Sinh, Entrance...):', 'Lối Vào')
    if (title === null) return
    pushArchUndoV244()
    if (!Array.isArray(archLayoutV24.customDoors)) archLayoutV24.customDoors = []
    const id = 'door-' + Date.now().toString(36).slice(-5)
    const sx = Math.round(archCamTargetV244.x)
    const sz = Math.round(archCamTargetV244.z)
    archLayoutV24.customDoors.push({ id, title: (title.trim() || 'Lối Vào').slice(0, 18), x: sx, z: sz, w: 4.8, rotY: 0, color: '#0f766e' })
    archSelectedKeyV243 = 'door:' + id
    if (archFilterV243 === 'objects') setArchFilterV243('all')
    applyArchPreviewV24()
    updateArchHintV243(`✅ Đã tạo <strong>🚪 ${esc(title)}</strong>! Bốc kéo dán vào bất kỳ cạnh tường nào (nhấn <strong>R</strong> xoay 4 hướng) rồi bấm <strong>💾 Lưu &amp; Đồng Bộ</strong>!`)
  }
}

const _btnMoreV25 = document.getElementById('btn-dir-more-menu')
const _dropMoreV25 = document.getElementById('dir-more-dropdown')
if (_btnMoreV25 && _dropMoreV25) {
  _btnMoreV25.onclick = (e) => { e.stopPropagation(); _dropMoreV25.classList.toggle('hidden') }
  _dropMoreV25.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => _dropMoreV25.classList.add('hidden'))
  })
  window.addEventListener('click', (e) => {
    if (!_dropMoreV25.contains(e.target) && e.target !== _btnMoreV25) _dropMoreV25.classList.add('hidden')
  })
}

// V25.4 BOSS SUNNY HIGH-5 ANY STAFF NPC (+ REAL-TIME SYNC TO PLAYERS!)
let dirHighFiveUntilV254 = 0
let pendingBossHighFiveV254 = null

function executeBossHighFiveV254(staffId, staffName) {
  const pos = world.getStaffNpcWorldPos ? world.getStaffNpcWorldPos(staffId) : null
  if (pos) {
    dirMe.group.rotation.y = Math.atan2(pos.x - dirMe.group.position.x, pos.z - dirMe.group.position.z)
  }
  dirHighFiveUntilV254 = performance.now() + 2800
  const bossLbl = getMyDisplayLabel() || '👑 Boss Sunny'
  if (typeof world.triggerStaffHighFive === 'function') {
    world.triggerStaffHighFive(staffId, bossLbl, dirMe.group.position.x, dirMe.group.position.z)
  }
  showAvatarShout(dirMe, `🙌 High-five ${staffName}!!`, '', 3000)
  fetch('/api/muse/staff-highfive', {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ staffId, staffName, bossName: bossLbl, bossX: dirMe.group.position.x, bossZ: dirMe.group.position.z }),
  }).catch(() => {})
}

function startBossHighFiveStaffV254(staffId, staffName) {
  const pos = world.getStaffNpcWorldPos ? world.getStaffNpcWorldPos(staffId) : null
  if (!pos) return
  const dist = Math.hypot(pos.x - dirMe.group.position.x, pos.z - dirMe.group.position.z)
  if (dist <= 3.3) {
    pendingBossHighFiveV254 = null
    clickTarget = null
    executeBossHighFiveV254(staffId, staffName)
  } else {
    const ang = Math.atan2(dirMe.group.position.z - pos.z, dirMe.group.position.x - pos.x)
    clickTarget = new THREE.Vector3(pos.x + Math.cos(ang) * 1.9, 0, pos.z + Math.sin(ang) * 1.9)
    pendingBossHighFiveV254 = { staffId, staffName, at: performance.now() }
    cameraMode = 'free_walk'
    updateCameraButtons()
  }
}

function checkPendingBossHighFiveV254() {
  if (!pendingBossHighFiveV254) return
  if (performance.now() - pendingBossHighFiveV254.at > 12000) { pendingBossHighFiveV254 = null; return }
  const pos = world.getStaffNpcWorldPos ? world.getStaffNpcWorldPos(pendingBossHighFiveV254.staffId) : null
  if (!pos) { pendingBossHighFiveV254 = null; return }
  if (Math.hypot(pos.x - dirMe.group.position.x, pos.z - dirMe.group.position.z) <= 2.95) {
    const { staffId, staffName } = pendingBossHighFiveV254
    pendingBossHighFiveV254 = null
    clickTarget = null
    executeBossHighFiveV254(staffId, staffName)
  }
}

function scaleSelectedArchObjV252(delta, resetToDefault = false) {
  const val = document.getElementById('arch-wing-select')?.value || archSelectedKeyV243 || ''
  if (!val.startsWith('obj:')) {
    updateArchHintV243('💡 Chọn 1 <strong>Đồ vật / TV 3D</strong> (bấm lọc 🪑 Đồ vật hoặc click thẳng lên TV/Quầy) để phóng to/thu nhỏ!')
    return
  }
  const id = val.slice(4)
  const meta = (world.getEditableObjectsMeta ? world.getEditableObjectsMeta() : {})[id]
  if (!meta) return
  const baseSc = Number(meta.baseScale || 1)
  pushArchUndoV244()
  if (!archLayoutV24.objectTransforms) archLayoutV24.objectTransforms = {}
  const cur = archLayoutV24.objectTransforms[id] || { x: meta.baseX, z: meta.baseZ, rotY: meta.baseRotY, scale: baseSc }
  const nextScale = resetToDefault ? baseSc : Math.round(Math.max(0.5, Math.min(3.5, Number(cur.scale ?? baseSc) + delta)) * 100) / 100
  archLayoutV24.objectTransforms[id] = { ...cur, scale: nextScale }
  applyArchPreviewV24()
  updateArchHintV243(`📏 Kích thước <strong>${esc(meta.label)}</strong>: <strong>${nextScale.toFixed(2)}×</strong> (nhấn 💾 Lưu &amp; Đồng Bộ để áp dụng!)`)
}
const _bScM = document.getElementById('btn-arch-sc-minus')
const _bScR = document.getElementById('btn-arch-sc-reset')
const _bScP = document.getElementById('btn-arch-sc-plus')
if (_bScM) _bScM.onclick = () => scaleSelectedArchObjV252(-0.25)
if (_bScR) _bScR.onclick = () => scaleSelectedArchObjV252(0, true)
if (_bScP) _bScP.onclick = () => scaleSelectedArchObjV252(0.25)
if (typeof world.setPlayerLevelVisual === 'function') world.setPlayerLevelVisual(99, true, true)

animate()
void checkAuthOnBoot()
void syncDoctorWorld()
setInterval(loadQueue, 2000)
setInterval(syncDoctorWorld, 1200)
