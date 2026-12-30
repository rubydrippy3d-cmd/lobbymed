import { createServer } from 'node:http'
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'
import { DatabaseSync } from 'node:sqlite'
import { exec } from 'node:child_process'
import { gzipSync } from 'node:zlib'

const rootDir = dirname(fileURLToPath(import.meta.url))
const publicDir = join(rootDir, 'public')
const dataDir = join(rootDir, 'data')
const uploadDir = join(dataDir, 'lab_uploads')
const storeFile = join(dataDir, 'lobbymed_store.json')
const auditFile = join(dataDir, 'doctor_audit.jsonl')
const tokenFile = join(dataDir, 'doctor_token.secret')
const usersFile = join(dataDir, 'users.json')
const sessionsFile = join(dataDir, 'auth_sessions.json')
const playerAccountsFile = join(dataDir, 'player_accounts.json')
const playerSessionsFile = join(dataDir, 'player_sessions.json')
const museKeyFile = join(dataDir, 'muse_key.secret')
const playerAuthTokens = new Map()
function loadPlayerSessions() {
  if (!existsSync(playerSessionsFile)) return
  try {
    const raw = JSON.parse(readFileSync(playerSessionsFile, 'utf8'))
    const now = Date.now()
    if (Array.isArray(raw)) {
      for (const s of raw) {
        if (s?.token && s?.playerId && Number(s.expiresAt || 0) > now) {
          playerAuthTokens.set(s.token, { username: s.username || '', playerId: s.playerId, isGuest: Boolean(s.isGuest), expiresAt: Number(s.expiresAt) })
        }
      }
    }
  } catch {}
}
function savePlayerSessions() {
  try {
    mkdirSync(dataDir, { recursive: true })
    const now = Date.now()
    const list = []
    for (const [token, s] of playerAuthTokens.entries()) {
      if (s.expiresAt > now) list.push({ token, username: s.username || '', playerId: s.playerId, isGuest: Boolean(s.isGuest), expiresAt: s.expiresAt })
      else playerAuthTokens.delete(token)
    }
    const tmp = playerSessionsFile + '.tmp.' + process.pid
    writeFileSync(tmp, JSON.stringify(list, null, 2))
    renameSync(tmp, playerSessionsFile)
  } catch {}
}
function issuePlayerToken(playerId, username = '', isGuest = false) {
  const token = randomBytes(24).toString('hex')
  playerAuthTokens.set(token, { username, playerId, isGuest, expiresAt: Date.now() + 30 * 86400000 })
  savePlayerSessions()
  return token
}
function extractPlayerToken(req, urlObj) {
  const hdr = String(req.headers['x-player-token'] || '').trim()
  if (hdr) return hdr
  return String(urlObj?.searchParams?.get('playerToken') || urlObj?.searchParams?.get('token') || '').trim()
}
function getAuthorizedPlayerSession(req, urlObj) {
  const tok = extractPlayerToken(req, urlObj)
  if (!tok) return null
  const s = playerAuthTokens.get(tok)
  if (!s || s.expiresAt < Date.now()) {
    if (s) { playerAuthTokens.delete(tok); savePlayerSessions() }
    return null
  }
  return s
}
loadPlayerSessions()

const PORT = Number(process.env.PORT || 8790)
const MED_SNACK_URL = (process.env.MED_SNACK_URL || 'http://127.0.0.1:8788').replace(/\/$/, '')
const MED_SNACK_PUBLIC_URL = (process.env.MED_SNACK_PUBLIC_URL || 'https://hngs-macbook-air.tail2d455e.ts.net:8443').replace(/\/$/, '')
const MED_SNACK_DB_PATH = process.env.MED_SNACK_DB_PATH || join(homedir(), 'med-snack/server/data/med/medsnack.db')
const MED_SNACK_ARCHIVE_DIR = process.env.MED_SNACK_ARCHIVE_DIR || join(homedir(), 'med-snack/server/data/clinical_archive')
const PRIVATE_ARCHIVE_OWNER = 'ruby.drippy3d@gmail.com'
function loadOrCreateMuseKey() {
  const envK = String(process.env.MUSE_KEY || '').trim()
  if (envK) return envK
  try {
    mkdirSync(dataDir, { recursive: true })
    if (existsSync(museKeyFile)) {
      const k = readFileSync(museKeyFile, 'utf8').trim()
      if (k.length >= 16) return k
    }
    const fresh = randomBytes(24).toString('hex')
    writeFileSync(museKeyFile, fresh + '\n', { mode: 0o600 })
    return fresh
  } catch {
    return randomBytes(24).toString('hex')
  }
}
const MUSE_KEY = loadOrCreateMuseKey()
const TURN_DURATION_MS = 180000
const ALLOWED_LANGS = new Set(['en', 'vi', 'fr', 'es', 'ja', 'ko'])
const ALLOWED_BANDAGES = new Set(['none', 'head', 'throat', 'chest', 'stomach', 'back', 'bottom', 'limb'])

mkdirSync(uploadDir, { recursive: true })

function getDoctorToken() {
  const envTok = String(process.env.DOCTOR_API_TOKEN || '').trim()
  if (envTok) return envTok
  if (existsSync(tokenFile)) {
    const fileTok = readFileSync(tokenFile, 'utf8').trim()
    if (fileTok) return fileTok
  }
  return ''
}

const SIGNING_SECRET = createHmac('sha256', getDoctorToken() || 'lobbymed-fallback')
  .update('signed-lab-v1')
  .digest('hex')

let medSnackRoDb = null
function getMedSnackDb() {
  if (medSnackRoDb) return medSnackRoDb
  if (!existsSync(MED_SNACK_DB_PATH)) return null
  try {
    medSnackRoDb = new DatabaseSync(MED_SNACK_DB_PATH, { readOnly: true })
    return medSnackRoDb
  } catch {
    return null
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
}

// --- IN-MEMORY EPHEMERAL STATE (ZERO DISK BLOAT) ---
const activePlayers = new Map()
const doctorActivities = new Map()
const publicShouts = [] // RAM-only, auto-pruned after ~4s
const recentJoins = [] // V24: RAM-only online join announcements (26s TTL)
const recentEvents = [] // V25.3: RAM-only live celebration triggers (checkin, market_buy · 14s TTL)
const strikeCounts = new Map()
let lastDoctorPollAt = 0

const ABUSIVE_RX = /(?<!\p{L})(?:fuck(?:ing|er)?|shit(?:ty)?|bitch|asshole|cunt|retard|slut|whore|kys|kill\s*yourself|dickhead|motherfucker|nigger|faggot|địt|đụ|lồn|cặc|đéo|đĩ|chó\s*đẻ|óc\s*chó|ngu\s*lồn|vcl|đmm|đm|dm\s+mày|cmm|cút\s+mẹ)(?!\p{L})/iu

function pruneEphemeral() {
  const now = Date.now()
  const playerCutoff = now - 16000
  for (const [k, v] of activePlayers.entries()) {
    if (v.lastSeen < playerCutoff) activePlayers.delete(k)
  }
  while (publicShouts.length > 0 && publicShouts[0].expiresAt <= now) {
    publicShouts.shift()
  }
  while (recentJoins.length > 0 && recentJoins[0].expiresAt <= now) {
    recentJoins.shift()
  }
  while (recentEvents.length > 0 && recentEvents[0].expiresAt <= now) {
    recentEvents.shift()
  }
  if (publicShouts.length > 50) publicShouts.splice(0, publicShouts.length - 50)
}

function setDoctorActivity(ticketId, state, ttlMs = 20000) {
  if (!ticketId) return
  const clean = ['thinking', 'typing', 'idle'].includes(state) ? state : 'idle'
  if (clean === 'idle') doctorActivities.delete(ticketId)
  else doctorActivities.set(ticketId, { state: clean, until: Date.now() + ttlMs })
}

function getDoctorActivity(ticketId) {
  const item = doctorActivities.get(ticketId)
  if (!item || Date.now() > item.until) {
    doctorActivities.delete(ticketId)
    return 'idle'
  }
  return item.state
}

function getGlobalAiDoctorActivity() {
  const now = Date.now()
  for (const [k, v] of doctorActivities.entries()) {
    if (v.until > now && v.state !== 'idle') return v.state
    if (v.until <= now) doctorActivities.delete(k)
  }
  return 'idle'
}

function detectBandageZone(text) {
  const s = String(text || '').toLowerCase()
  if (!s) return 'none'
  if (/(?<!\p{L})(?:hemorrhoid|haemorrhoid|anal|rectal|proctitis|hematochezia|fissure|anus|butt|poop|stool|trĩ|hậu\s*môn|trực\s*tràng|mông)(?!\p{L})/u.test(s)) return 'bottom'
  if (/(?<!\p{L})(?:headache|migraine|vertigo|dizz\w*|concussion|sinus\w*|ear\s*pain|otitis|eye\s*pain|vision|đau\s*đầu|chóng\s*mặt|xoang|đau\s*mắt|đau\s*tai|ù\s*tai)(?!\p{L})/u.test(s)) return 'head'
  if (/(?<!\p{L})(?:throat|tonsil\w*|pharyng\w*|laryng\w*|neck\s*pain|thyroid|ho|ho\s*khan|ho\s*đờm|cough\w*|đau\s*họng|đau\s*cổ|tuyến\s*giáp)(?!\p{L})/u.test(s)) return 'throat'
  if (/(?<!\p{L})(?:chest|heart|cardiac|angina|palpitation|lung|pneumonia|asthma|dyspnea|breath\w*|đau\s*ngực|tức\s*ngực|đau\s*tim|phổi|khó\s*thở)(?!\p{L})/u.test(s)) return 'chest'
  if (/(?<!\p{L})(?:stomach|abdom\w*|belly|tummy|gastr\w*|ulcer|nausea|vomit\w*|diarrhea|liver|gallbladder|appendic\w*|heartburn|đau\s*bụng|dạ\s*dày|đau\s*gan|buồn\s*nôn|tiêu\s*chảy)(?!\p{L})/u.test(s)) return 'stomach'
  if (/(?<!\p{L})(?:back\s*pain|lumbar|spine|sciatica|kidney|flank|đau\s*lưng|cột\s*sống|đau\s*thận)(?!\p{L})/u.test(s)) return 'back'
  if (/(?<!\p{L})(?:knee|ankle|wrist|arm|leg|shoulder|joint|sprain|fracture|rash|skin|đau\s*khớp|đau\s*chân|đau\s*tay|đau\s*vai|đầu\s*gối)(?!\p{L})/u.test(s)) return 'limb'
  return 'none'
}

const ALLOWED_DEPARTMENTS = new Set(['er', 'internal', 'surgery', 'ent_derm', 'uro_psych'])


// =========================================================================
// V26 STEP 1: MUSE INSTANT SERVER SCREENING (0s, 0 VND, 0 AI, 5 DEPTS EN+VI)
// =========================================================================
const MUSE_SCREENING_FLOWS = {
  er: {
    en: [
      { q: 'What worries you most right now?', opts: ['Chest pain/pressure', 'Trouble breathing', 'Severe pain', 'Fever', 'Bleeding', 'Dizziness/fainting', 'Injury', 'Something else'], redOpts: ['Chest pain/pressure', 'Trouble breathing', 'Bleeding', 'Dizziness/fainting'] },
      { q: 'When did it start?', opts: ['Just now', 'Today', '1-3 days', 'Over a week'], redOpts: [] },
      { q: 'How bad is it right now, 0-10?', opts: ['0-3 mild', '4-6 moderate', '7-10 severe'], redOpts: ['7-10 severe'] },
    ],
    vi: [
      { q: 'Điều gì làm bạn lo nhất lúc này?', opts: ['Đau/tức ngực', 'Khó thở', 'Đau dữ dội', 'Sốt', 'Chảy máu', 'Chóng mặt/ngất', 'Chấn thương', 'Khác'], redOpts: ['Đau/tức ngực', 'Khó thở', 'Chảy máu', 'Chóng mặt/ngất'] },
      { q: 'Bắt đầu từ khi nào?', opts: ['Vừa mới', 'Hôm nay', '1-3 ngày', 'Hơn 1 tuần'], redOpts: [] },
      { q: 'Hiện tại mức độ nặng khoảng bao nhiêu, 0-10?', opts: ['0-3 nhẹ', '4-6 vừa', '7-10 nặng'], redOpts: ['7-10 nặng'] },
    ],
  },
  internal: {
    en: [
      { q: 'Which best describes your main symptom?', opts: ['Fever/chills', 'Cough/breathing', 'Stomach/bowel', 'Chest/heart', 'Tiredness/weight change', 'Headache', 'Other'], redOpts: [] },
      { q: 'How long has it been going on?', opts: ['Under a day', '1-3 days', '1-4 weeks', 'Over a month'], redOpts: [] },
      { q: 'Any of these right now?', opts: ['High fever', 'Shortness of breath', 'Chest pain', 'Vomiting blood/black stools', 'Fainting', 'None of these'], redAllExcept: 'None of these' },
    ],
    vi: [
      { q: 'Triệu chứng chính của bạn gần nhất với nhóm nào?', opts: ['Sốt/ớn lạnh', 'Ho/hô hấp', 'Bụng/tiêu hóa', 'Ngực/tim', 'Mệt/thay đổi cân nặng', 'Đau đầu', 'Khác'], redOpts: [] },
      { q: 'Đã kéo dài bao lâu?', opts: ['Dưới 1 ngày', '1-3 ngày', '1-4 tuần', 'Hơn 1 tháng'], redOpts: [] },
      { q: 'Hiện bạn có dấu hiệu nào sau đây không?', opts: ['Sốt cao', 'Khó thở', 'Đau ngực', 'Nôn ra máu/đi ngoài phân đen', 'Ngất', 'Không có'], redAllExcept: 'Không có' },
    ],
  },
  surgery: {
    en: [
      { q: 'Where is the problem?', opts: ['Belly', 'Groin', 'Rectum/anus', 'Lump/swelling', 'Wound/injury', 'Other'], redOpts: [] },
      { q: 'Is the pain getting worse quickly?', opts: ['Yes, much worse', 'Slowly worse', 'Stable', 'Getting better'], redOpts: ['Yes, much worse'] },
      { q: 'Any of these?', opts: ['Fever', 'Vomiting', 'Bleeding', 'Cannot pass stool/gas', 'None of these'], redOpts: ['Fever', 'Vomiting', 'Bleeding', 'Cannot pass stool/gas'] },
    ],
    vi: [
      { q: 'Vấn đề nằm ở vùng nào?', opts: ['Bụng', 'Bẹn', 'Trực tràng/hậu môn', 'U/cục/sưng', 'Vết thương/chấn thương', 'Khác'], redOpts: [] },
      { q: 'Cơn đau có đang nặng lên nhanh không?', opts: ['Có, nặng nhanh', 'Nặng dần', 'Ổn định', 'Đang đỡ'], redOpts: ['Có, nặng nhanh'] },
      { q: 'Bạn có dấu hiệu nào sau đây không?', opts: ['Sốt', 'Nôn', 'Chảy máu', 'Không đi ngoài/trung tiện được', 'Không có'], redOpts: ['Sốt', 'Nôn', 'Chảy máu', 'Không đi ngoài/trung tiện được'] },
    ],
  },
  ent_derm: {
    en: [
      { q: 'Which area is bothering you?', opts: ['Ear', 'Nose/sinus', 'Throat', 'Skin', 'Eye', 'Hair/nails'], redOpts: [] },
      { q: 'What does it feel/look like?', opts: ['Pain', 'Itchy', 'Rash/redness', 'Discharge', 'Swelling', 'Hearing/vision change'], redOpts: [] },
      { q: 'Any of these?', opts: ['Fever', 'Trouble breathing/swallowing', 'Vision loss', 'Spreading redness', 'None of these'], redAllExcept: 'None of these' },
    ],
    vi: [
      { q: 'Vùng nào đang làm bạn khó chịu?', opts: ['Tai', 'Mũi/xoang', 'Họng', 'Da', 'Mắt', 'Tóc/móng'], redOpts: [] },
      { q: 'Cảm giác/hình dạng thế nào?', opts: ['Đau', 'Ngứa', 'Phát ban/đỏ', 'Chảy dịch', 'Sưng', 'Nghe/nhìn thay đổi'], redOpts: [] },
      { q: 'Bạn có dấu hiệu nào sau đây không?', opts: ['Sốt', 'Khó thở/khó nuốt', 'Mất thị lực', 'Vùng đỏ lan nhanh', 'Không có'], redAllExcept: 'Không có' },
    ],
  },
  uro_psych: {
    en: [
      { q: 'What brings you in today?', opts: ['Urination problem', 'Lower belly/flank pain', 'Genital concern', 'Mood/anxiety', 'Sleep', 'Other'], redOpts: [] },
      { q: 'How long has this been going on?', opts: ['Under a day', '1-3 days', '1-4 weeks', 'Over a month'], redOpts: [] },
      { q: 'Any of these right now?', opts: ['Cannot urinate', 'Blood in urine', 'Fever', 'Thoughts of harming myself', 'None of these'], redOpts: ['Cannot urinate', 'Blood in urine', 'Fever', 'Thoughts of harming myself'], selfHarmOpt: 'Thoughts of harming myself' },
    ],
    vi: [
      { q: 'Hôm nay bạn đến khám vì vấn đề gì?', opts: ['Tiểu tiện', 'Đau bụng dưới/hông', 'Vùng sinh dục', 'Tâm trạng/lo âu', 'Giấc ngủ', 'Khác'], redOpts: [] },
      { q: 'Đã kéo dài bao lâu?', opts: ['Dưới 1 ngày', '1-3 ngày', '1-4 tuần', 'Hơn 1 tháng'], redOpts: [] },
      { q: 'Hiện bạn có dấu hiệu nào sau đây không?', opts: ['Bí tiểu', 'Tiểu ra máu', 'Sốt', 'Ý nghĩ tự làm hại bản thân', 'Không có'], redOpts: ['Bí tiểu', 'Tiểu ra máu', 'Sốt', 'Ý nghĩ tự làm hại bản thân'], selfHarmOpt: 'Ý nghĩ tự làm hại bản thân' },
    ],
  },
}

function getScreeningQuestions(dept, lang) {
  const flow = MUSE_SCREENING_FLOWS[dept] || MUSE_SCREENING_FLOWS.internal
  return lang === 'vi' ? flow.vi : flow.en
}

function buildScreeningGreetingMsg(ticket) {
  const isVi = ticket.language === 'vi'
  const qs = getScreeningQuestions(ticket.department, ticket.language)
  const q1 = qs[0]
  const sympShort = String(ticket.bodySystemLabel || (ticket.selectedSymptoms || [])[0] || ticket.symptoms || (isVi ? 'triệu chứng của bạn' : 'your symptoms')).slice(0, 80)
  const under18Line = ticket.isUnder18
    ? (isVi ? '\n\n👨‍👩‍👧 Bạn dưới 18 tuổi nên nhờ người lớn ở cạnh trong buổi khám này nhé.' : '\n\n👨‍👩‍👧 Since you\'re under 18, please have an adult beside you during this visit.')
    : ''
  const greeting = isVi
    ? `Chào ${ticket.nickname}, mình là bác sĩ tại SunnyCare. Mình đã nhận đăng ký khám "${sympShort}" của bạn. Trong lúc mình xem hồ sơ, bạn trả lời nhanh 3 câu ngắn dưới đây để mình thu hẹp nguyên nhân nhanh hơn nhé (bấm chọn hoặc gõ tự do đều được).${under18Line}\n\n1/3. ${q1.q}`
    : `Hi ${ticket.nickname}, I'm your doctor at SunnyCare. I've received your check-in for "${sympShort}". While I review your case, please answer 3 quick questions so I can narrow things down faster (tap an answer or type your own).${under18Line}\n\n1/3. ${q1.q}`
  return {
    id: `msg-${randomUUID().slice(0, 8)}`,
    role: 'doctor',
    kind: 'screening_questions',
    screeningAuto: true,
    text: greeting,
    choices: [{ question: `1/3. ${q1.q}`, options: q1.opts }],
    at: new Date().toISOString(),
  }
}

function detectScreeningRedFlag(dept, lang, qIdx, answerText) {
  const qs = getScreeningQuestions(dept, lang)
  const q = qs[qIdx]
  if (!q) return { red: false, selfHarm: false }
  const lower = String(answerText || '').trim().toLowerCase()
  const selfHarm = Boolean(q.selfHarmOpt && lower.includes(q.selfHarmOpt.toLowerCase())) || /self.?harm|suicid|tự\s*(?:hại|làm\s*hại|tử)/i.test(lower)
  if (selfHarm) return { red: true, selfHarm: true }
  if (q.redAllExcept) {
    const safeMatch = lower === q.redAllExcept.toLowerCase() || /^(none|no|không|ko|không có)$/i.test(lower)
    if (!safeMatch) {
      const matchedAnyOpt = q.opts.some((o) => o !== q.redAllExcept && lower.includes(o.toLowerCase()))
      if (matchedAnyOpt) return { red: true, selfHarm: false }
    }
  }
  if (Array.isArray(q.redOpts) && q.redOpts.some((ro) => lower.includes(ro.toLowerCase()))) {
    return { red: true, selfHarm: false }
  }
  return { red: false, selfHarm: false }
}

function buildRedFlagWarningMsg(lang, isSelfHarm) {
  const isVi = lang === 'vi'
  let txt = isVi
    ? '⚠️ Dấu hiệu bạn vừa chọn có thể nghiêm trọng. Nếu đang xảy ra lúc này, hãy gọi cấp cứu hoặc đến khoa cấp cứu gần nhất ngay — đừng chờ buổi khám online này. Mình đã đánh dấu ca của bạn là khẩn và sẽ xem trước.'
    : '⚠️ What you described can be serious. If it is happening right now, please call your local emergency number or go to the nearest emergency department immediately — do not wait for this online visit. I\'ve marked your case urgent and will review it first.'
  if (isSelfHarm) {
    txt += isVi
      ? '\n\n🆘 Đường dây hỗ trợ khẩn cấp 24/7 (miễn phí): Việt Nam 111 / Cấp cứu 115 · Pháp 3114 / SAMU 15 · Mỹ & Canada 988 · Quốc tế: findahelpline.com'
      : '\n\n🆘 Free 24/7 Crisis Support: France 3114 (SAMU 15) · US/Canada 988 · Vietnam 111/115 · International: findahelpline.com'
  }
  return {
    id: `msg-${randomUUID().slice(0, 8)}`,
    role: 'doctor',
    kind: 'urgent_warning',
    screeningAuto: true,
    text: txt,
    at: new Date().toISOString(),
  }
}

// [V26_1E_EMERGENCY_AND_LOCATE_HELPERS]
const lastKnownPlayerPosV261E = new Map()
function normalizeEmergencyTextV261E(raw) {
  return String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
}
function detectCriticalEmergencyV261E(raw) {
  const s = normalizeEmergencyTextV261E(raw)
  if (!s.trim()) return null
  const isPoison = /(uong thuoc tay|nuot thuoc tay|thuoc tay|bleach|eau de javel|javel|ngo doc|poison|overdose|qua lieu|hoa chat|thuoc tru sau|pesticide|intoxication|surdose|nuot pin|uong xang|uong dau|uong axit|swallowed.*chemical|drank.*bleach|drink.*bleach)/i.test(s)
  const isSelfHarm = /(tu tu|tu sat|tu hai|muon chet|chet di|ket thuc cuoc doi|suicide|suicider|kill myself|end my life|self.?harm|hurt myself|want to die|envie de mourir|me tuer)/i.test(s)
  // [V26_1F_BROAD_RED_FLAG_SRV] Include chest pain, đau ngực, tức ngực, khó thở nặng, severe breathing
  const isAcute = /(khong tho duoc|kho tho nang|kho tho du doi|ngat tho|ngung tho|dau nguc|tuc nguc|chay mau o at|cant breathe|can't breathe|cannot breathe|hard to breathe|severe shortness of breath|chest pain|crushing chest|unconscious|bat tinh|dot quy|stroke)/i.test(s)
  if (!isPoison && !isSelfHarm && !isAcute) return null
  return { isPoison, isSelfHarm, isAcute }
}
// [V26_1F2_EMERG_MSG_LANG] Detect language directly from patient message before falling back to ticket.language
function detectEmergencyLangV261F2(rawText, fallbackLang) {
  const raw = String(rawText || '')
  if (/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(raw)) return 'vi'
  const norm = normalizeEmergencyTextV261E(raw)
  if (/(uong thuoc tay|nuot thuoc tay|thuoc tay|ngo doc|qua lieu|dau nguc|tuc nguc|kho tho|tu tu|tu hai|muon chet)/i.test(norm)) return 'vi'
  if (/(bleach|poison|overdose|chest pain|cant breathe|can't breathe|cannot breathe|shortness of breath|suicide|self.?harm|kill myself|want to die)/i.test(norm)) return 'en'
  return fallbackLang === 'vi' ? 'vi' : 'en'
}
function buildInstantEmergencyMsgV261E(ticket, info, rawText = '') {
  const isVi = detectEmergencyLangV261F2(rawText, ticket?.language) === 'vi'
  let text = ''
  if (info.isPoison && info.isSelfHarm) {
    text = isVi
      ? '🚨 KHẨN CẤP Y TẾ: Hãy gọi ngay 15 (SAMU) hoặc 112 (cấp cứu) ngay lúc này, và gọi 3114 (tổng đài phòng chống tự hại tại Pháp, miễn phí 24/7). KHÔNG tự gây nôn trừ khi Trung tâm Chống độc hướng dẫn. Hãy nhờ người ở gần ở cạnh bạn ngay lập tức.'
      : '🚨 MEDICAL EMERGENCY: Call 15 (SAMU) or 112 right now, and call 3114 (France 24/7 free crisis line). Do NOT induce vomiting unless instructed by a Poison Control Center. Ask someone nearby to stay with you immediately.'
  } else if (info.isPoison) {
    text = isVi
      ? '🚨 KHẨN CẤP NGỘ ĐỘC: Hãy gọi ngay 15 (SAMU) hoặc 112 (cấp cứu) ngay lúc này. KHÔNG tự gây nôn trừ khi Trung tâm Chống độc hướng dẫn. Hãy nhờ người ở gần ở cạnh bạn ngay lập tức.'
      : '🚨 POISONING / OVERDOSE EMERGENCY: Call 15 (SAMU) or 112 immediately. Do NOT induce vomiting unless instructed by a Poison Control Center. Please ask someone nearby to stay with you right now.'
  } else if (info.isSelfHarm) {
    text = isVi
      ? '🚨 KHẨN CẤP — BẠN KHÔNG ĐƠN ĐỘC: Hãy gọi ngay 3114 (tổng đài phòng chống tự tử tại Pháp, miễn phí 24/7) hoặc gọi 15 / 112 ngay lập tức. Hãy nhờ người ở gần ở cạnh bạn ngay lúc này.'
      : '🚨 EMERGENCY — YOU ARE NOT ALONE: Call 3114 (France 24/7 free suicide prevention line) or call 15 / 112 right now. Please ask someone nearby to stay with you immediately.'
  } else {
    text = isVi
      ? '🚨 KHẨN CẤP Y TẾ: Triệu chứng này cần cấp cứu ngay lập tức. Hãy gọi 15 (SAMU) hoặc 112 và nhờ người ở gần ở cạnh bạn ngay lúc này.'
      : '🚨 MEDICAL EMERGENCY: These symptoms need immediate emergency care. Call 15 (SAMU) or 112 right now and ask someone nearby to stay with you.'
  }
  return { id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'emergency_instant', screeningAuto: true, text, at: new Date().toISOString() }
}
function applyCriticalEmergencyOnTicketV261E(ticket, rawText) {
  const info = detectCriticalEmergencyV261E(rawText)
  if (!info || !ticket) return null
  const nowIso = new Date().toISOString()
  ticket.urgentFlag = true; ticket.urgency = 'urgent'; ticket.urgentEscalatedAt = ticket.urgentEscalatedAt || nowIso
  ticket.status = 'in_consult'; ticket.leftAt = null
  ticket.screeningStage = 'done'; ticket.screeningComplete = true; ticket.screeningCompletedAt = ticket.screeningCompletedAt || nowIso
  ticket.updatedAt = nowIso
  if (!Array.isArray(ticket.messages)) ticket.messages = []
  // [V26_1F2_PASS_RAWTEXT_TO_EMERG]
  ticket.messages.push(buildInstantEmergencyMsgV261E(ticket, info, rawText))
  console.log(`[EMERGENCY_INSTANT] #${ticket.ticketCode} poison=${info.isPoison} selfHarm=${info.isSelfHarm}`)
  return info
}

// [V26_1A_MEI_QUEUE_HELPERS]
function getSortedActiveQueueV261A(store) {
  const active = (store.tickets || []).filter((t) => ['waiting', 'called', 'in_consult'].includes(t.status))
  active.sort((a, b) => {
    const uDiff = (b.urgentFlag ? 1 : 0) - (a.urgentFlag ? 1 : 0)
    if (uDiff !== 0) return uDiff
    return (Date.parse(a.urgentEscalatedAt || a.createdAt || 0) || 0) - (Date.parse(b.urgentEscalatedAt || b.createdAt || 0) || 0)
  })
  return active
}

function computeTicketQueueStatusV261A(store, ticket) {
  if (!ticket || !['waiting', 'called', 'in_consult'].includes(ticket.status)) return null
  const pool = getSortedActiveQueueV261A(store).filter((t) => !t.doctorRepliedYet || t.id === ticket.id)
  const posIdx = pool.findIndex((t) => t.id === ticket.id)
  const position = posIdx >= 0 ? posIdx + 1 : 1
  const total = Math.max(position, pool.length)
  const now = Date.now()
  const refTs = Date.parse(ticket.screeningCompletedAt || ticket.urgentEscalatedAt || ticket.createdAt || 0) || now
  const waitedMin = Math.max(0, (now - refTs) / 60000)
  const pollMin = lastDoctorPollAt > 0 ? Math.max(0, (now - lastDoctorPollAt) / 60000) : 0
  const prog = Math.max(waitedMin, pollMin < 10 ? pollMin : waitedMin)
  let rangeEn = '5–10 min', rangeVi = 'khoảng 5–10 phút'
  // [V26_1A2_QUEUE_AND_MEI_3M]
  if (ticket.doctorRepliedYet) { rangeEn = 'Doctor in chat'; rangeVi = 'Bác sĩ đang trong phòng chat' }
  else if (ticket.urgentFlag) {
    if (prog >= 5) { rangeEn = 'very soon (priority)'; rangeVi = 'rất sớm (ưu tiên)' }
    else if (prog >= 2.5) { rangeEn = 'a few minutes (priority)'; rangeVi = 'vài phút tới (ưu tiên)' }
    else { rangeEn = '3–7 min (priority)'; rangeVi = 'khoảng 3–7 phút (ưu tiên)' }
  } else if (position === 1) {
    if (prog >= 7.5) { rangeEn = 'very soon'; rangeVi = 'trong ít phút tới' }
    else if (prog >= 5) { rangeEn = '2–5 min'; rangeVi = 'khoảng 2–5 phút' }
    else if (prog >= 2.5) { rangeEn = '3–7 min'; rangeVi = 'khoảng 3–7 phút' }
  } else {
    const extra = Math.min(12, (position - 1) * 3)
    const lo = Math.max(2, Math.round(5 + extra - Math.min(4, prog * 0.6)))
    const hi = Math.max(lo + 3, Math.round(10 + extra - Math.min(4, prog * 0.6)))
    rangeEn = `${lo}–${hi} min`; rangeVi = `khoảng ${lo}–${hi} phút`
  }
  return { position, total, urgent: Boolean(ticket.urgentFlag), doctorReplied: Boolean(ticket.doctorRepliedYet), rangeEn, rangeVi }
}

function maybeInjectMeiNudge(ticket) {
  if (!ticket || ticket.doctorRepliedYet || !['waiting', 'called', 'in_consult'].includes(ticket.status)) return false
  const now = Date.now(), nowIso = new Date(now).toISOString(), isVi = ticket.language === 'vi'
  const msgs = Array.isArray(ticket.messages) ? ticket.messages : []
  const lastMsgTs = msgs.length ? (Date.parse(msgs[msgs.length - 1].at || 0) || 0) : 0
  const inScreening = typeof ticket.screeningStage === 'number' && ticket.screeningStage >= 1 && ticket.screeningStage <= 3
  // 1) Pre-screening gentle nudge after exact 3m (180s) of silence
  if (inScreening && !ticket.meiNudgeSent) {
    const baseTs = lastMsgTs || Date.parse(ticket.createdAt || 0) || now
    if (now - baseTs >= 180000) {
      ticket.meiNudgeSent = true
      ticket.messages.push({
        id: `msg-${randomUUID().slice(0, 8)}`, role: 'system', kind: 'mei_nudge', screeningAuto: true, at: nowIso,
        text: isVi
          ? `Chào ${ticket.nickname}, mình là y tá Mei. Bác sĩ đang xem hồ sơ của bạn — trả lời nhanh mấy câu trên sẽ giúp bác sĩ hỗ trợ bạn nhanh hơn nhé.`
          : `Hi ${ticket.nickname}, Nurse Mei here. Your doctor is reviewing your case — answering the quick questions above helps them help you faster.`,
      })
      ticket.updatedAt = nowIso
      console.log(`[MEI_PING] #${ticket.ticketCode} pre_screen`)
      return true
    }
  }
  // 2) Post-screening check-in #1 after exact 3m (180s) of silence (keeping screeningAuto: true)
  if ((ticket.screeningComplete || ticket.screeningStage === 'done') && !ticket.meiPostNudge1Sent) {
    const doneTs = Date.parse(ticket.screeningCompletedAt || ticket.urgentEscalatedAt || ticket.updatedAt || ticket.createdAt || 0) || now
    if (now - doneTs >= 180000) {
      ticket.meiPostNudge1Sent = true; ticket.meiPostNudge1At = nowIso
      ticket.messages.push({
        id: `msg-${randomUUID().slice(0, 8)}`, role: 'system', kind: 'mei_nudge_post', screeningAuto: true, at: nowIso,
        text: isVi
          ? `Chào ${ticket.nickname}, y tá Mei ghé thăm bạn đây! Bác sĩ tại SunnyCare vẫn đang xem kỹ hồ sơ của bạn và sẽ phản hồi trong ít phút tới. Bạn cứ thoải mái dạo chơi nhé — máy nhắn tin sẽ kêu ngay khi có tin mới.`
          : `Hi ${ticket.nickname}, Nurse Mei checking in! Your doctor at SunnyCare is still reviewing your chart and will reply in a few minutes. Feel free to keep exploring — your pager will chime as soon as they message.`,
      })
      ticket.updatedAt = nowIso
      console.log(`[MEI_PING] #${ticket.ticketCode} post_screen_1`)
      return true
    }
  }
  // 3) Post-screening check-in #2 after 3m30s (210s) so silence never exceeds 4 min
  if (ticket.meiPostNudge1Sent && !ticket.meiPostNudge2Sent) {
    if (now - (Date.parse(ticket.meiPostNudge1At || 0) || now) >= 210000) {
      ticket.meiPostNudge2Sent = true
      ticket.messages.push({
        id: `msg-${randomUUID().slice(0, 8)}`, role: 'system', kind: 'mei_nudge_post', screeningAuto: true, at: nowIso,
        text: isVi
          ? `Y tá Mei đây ${ticket.nickname} ơi — hồ sơ #${ticket.ticketCode} vẫn đang chờ bác sĩ xem. Nếu triệu chứng nặng hơn lúc này, hãy bấm "Tôi trở nặng / Ca khẩn" hoặc đến cấp cứu gần nhất ngay nhé.`
          : `Nurse Mei again, ${ticket.nickname} — your chart #${ticket.ticketCode} is still queued with your doctor. If symptoms worsen right now, tap "Getting worse / Urgent" or seek local emergency care immediately.`,
      })
      ticket.updatedAt = nowIso
      console.log(`[MEI_PING] #${ticket.ticketCode} post_screen_2`)
      return true
    }
  }
  return false
}

function runMeiSilenceScannerV261A() {
  try {
    const store = readStore(); let dirty = false
    for (const t of store.tickets || []) { if (maybeInjectMeiNudge(t)) { pushEvent(store, 'mei_nudge', t); dirty = true } }
    if (dirty) writeStore(store)
  } catch {}
}

function assignDepartment(bodySystem, selectedSymptoms, rawText) {
  const sys = String(bodySystem || '').trim().toLowerCase()
  const combined = `${sys} ${(Array.isArray(selectedSymptoms) ? selectedSymptoms.join(' ') : '')} ${String(rawText || '')}`.toLowerCase()
  // V25.3 Comprehensive Bilingual Urgent / ER Red-Flag Routing (includes Vietnamese stroke/GI bleed/chest pain/dyspnea!)
  if (/(?<!\p{L})(?:chest\s*pain|crushing\s*chest|shortness\s*of\s*breath|can't\s*breathe|cannot\s*breathe|fainting|unconscious|seizure|heavy\s*bleeding|severe\s*bleeding|vomiting\s*blood|stroke|facial\s*droop|anaphylaxis|đau\s*ngực|tức\s*ngực|đau\s*thắt\s*ngực|khó\s*thở|ngạt\s*thở|méo\s*miệng|nói\s*ngọng|yếu\s*liệt|đột\s*quỵ|nôn\s*ra\s*máu|ói\s*ra\s*máu|ngất\s*xỉu|bất\s*tỉnh|chảy\s*máu\s*ồ\s*ạt|co\s*giật|sốc\s*phản\s*vệ|cấp\s*cứu|tai\s*nạn\s*nặng)(?!\p{L})/u.test(combined)) {
    return 'er'
  }
  // Word-boundary Surgery match (never matches 'acute' for 'cut' or 'heartburn' for 'burn'!)
  if (sys === 'msk' || /(?<!\p{L})(?:fracture\w*|sprain\w*|dislocat\w*|lump|hernia|hemorrhoid\w*|anal|fissure|wound|cut|cuts|laceration|burn|burns|gãy\s*xương|bong\s*gân|trật\s*khớp|chấn\s*thương|cục\s*thịt|thoát\s*vị|trĩ|bẹn|hậu\s*môn|vết\s*thương|bị\s*bỏng|phỏng)(?!\p{L})/u.test(combined)) {
    return 'surgery'
  }
  if (['ent', 'eye', 'derm'].includes(sys)) return 'ent_derm'
  if (['uro_gyn', 'psych'].includes(sys)) return 'uro_psych'
  return 'internal'
}

function recordTicketSearch(ticket, actor, rawQuery, scanResult, explicitTerms = null) {
  if (!ticket) return
  if (!Array.isArray(ticket.searchHistory)) ticket.searchHistory = []
  const normTerms = Array.isArray(explicitTerms) && explicitTerms.length
    ? explicitTerms
    : (Array.isArray(scanResult?.keywords) && scanResult.keywords.length ? scanResult.keywords : [String(scanResult?.normalizedQuery || rawQuery || '').trim()].filter(Boolean))
  const topArticles = (scanResult?.articles || scanResult?.brief || []).slice(0, 5).map((a) => ({
    title: String(a.title || ''),
    score: Number(a.score ?? a.matchRatio ?? 0),
    system: String(a.specialty || a.system || ''),
  }))
  const entry = {
    at: new Date().toISOString(),
    actor: actor || 'muse',
    rawQuery: String(rawQuery || '').slice(0, 240),
    normalizedTerms: normTerms.slice(0, 10),
    totalMatched: Number(scanResult?.breadth?.total ?? scanResult?.totalMatched ?? topArticles.length),
    topArticles,
  }
  const prev = ticket.searchHistory[0]
  if (prev && prev.rawQuery === entry.rawQuery && prev.normalizedTerms.join(',') === entry.normalizedTerms.join(',') && Date.now() - Date.parse(prev.at || 0) < 15000) {
    return
  }
  ticket.searchHistory.unshift(entry)
  if (ticket.searchHistory.length > 15) ticket.searchHistory = ticket.searchHistory.slice(0, 15)
}

function rejectNonsenseTicket(store, ticketId, reasonText, actor = 'director') {
  const idx = store.tickets.findIndex((t) => t.id === ticketId)
  if (idx < 0) return { ok: false, status: 404, error: 'Ticket not found' }
  const [removed] = store.tickets.splice(idx, 1)
  const pid = removed.playerId
  if (!store.trollStrikes || typeof store.trollStrikes !== 'object') store.trollStrikes = {}
  if (!store.pendingAlerts || typeof store.pendingAlerts !== 'object') store.pendingAlerts = {}
  const strikes = Number(store.trollStrikes[pid] || 0) + 1
  store.trollStrikes[pid] = strikes
  const cleanReason = String(reasonText || '').trim().slice(0, 320) || 'Thông tin triệu chứng chưa nghiêm túc hoặc không rõ ràng. Vui lòng chọn đúng nhóm bệnh và mô tả đàng hoàng để Bác Sĩ hỗ trợ chính xác.'
  if (store.nowServing === removed.ticketCode) {
    store.nowServing = store.tickets[0]?.ticketCode || 'A000'
  }
  const nowIso = new Date().toISOString()
  if (strikes >= 3) {
    banPlayer(store, pid, removed.clientIp || '')
    store.pendingAlerts[pid] = {
      id: `alt-${randomUUID().slice(0, 8)}`,
      type: 'banned_troll',
      strikes,
      maxStrikes: 3,
      reason: `🚫 Bạn đã bị cảnh báo 3/3 lần vì điền thông tin không nghiêm túc / phá game. Tài khoản đã bị mời ra khỏi Bệnh viện SunnyCare.`,
      at: nowIso,
    }
    writeStore(store)
    writeAudit({ actor, action: 'reject_ban_3_strikes', ticket_id: removed.id, player_id: pid, strikes })
    return { ok: true, status: 200, action: 'banned', strikes, maxStrikes: 3, banned: true, ticketId: removed.id, ticketCode: removed.ticketCode }
  }
  store.pendingAlerts[pid] = {
    id: `alt-${randomUUID().slice(0, 8)}`,
    type: 'reject_warning',
    strikes,
    maxStrikes: 3,
    reason: cleanReason,
    at: nowIso,
  }
  writeStore(store)
  writeAudit({ actor, action: 'reject_warning', ticket_id: removed.id, player_id: pid, strikes })
  return { ok: true, status: 200, action: 'warned', strikes, maxStrikes: 3, banned: false, ticketId: removed.id, ticketCode: removed.ticketCode }
}


// =========================================================================
// V9 SUNNYCARE RPG · PLAYER XP/LEVELS, 10-BED ER WARD, CANTEEN, EBM & MUSE WAKE-UP
// =========================================================================
const wakeSignalFile = join(dataDir, 'muse_wake_signal.json')


const PRAYER_TTL_MS = 24 * 60 * 60 * 1000
const COOLDOWN_12H_MS = 12 * 60 * 60 * 1000
const ALLOWED_ROOFTOP_PET_IDS = new Set(['pet-bong', 'pet-muc', 'pet-cam', 'pet-sua', 'pet-mochi', 'pet-bo', 'pet-xam', 'pet-banhmi'])

function getActiveChapelPrayers(store) {
  const now = Date.now()
  if (!Array.isArray(store.chapelPrayers)) store.chapelPrayers = []
  store.chapelPrayers = store.chapelPrayers.filter(
    (pr) => Number(pr.expiresAt || 0) > now && !String(pr.id || '').startsWith('pry-seed-')
  )
  return store.chapelPrayers.map((pr) => ({
    id: pr.id,
    text: pr.text,
    candles: Number(pr.candles || 0),
    createdAt: pr.createdAt,
    expiresAt: pr.expiresAt,
    replies: Array.isArray(pr.replies) ? pr.replies.map((r) => ({ id: r.id, text: r.text, at: r.at })) : [],
  }))
}

async function fetchEbmCaseMedSnackAware(completedIds = [], bedNum = 1, rawLang = 'en') {
  const ebmLang = String(rawLang || 'en').toLowerCase() === 'vi' ? 'vi' : 'en'
  const doneSet = new Set(Array.isArray(completedIds) ? completedIds : [])

  // 1. Try Med Snack live HTTP API FIRST with exact ?lang=vi or ?lang=en (matches Med Snack backend translation + illustrations!)
  const apiUrls = [
    `${MED_SNACK_URL}/api/med/cases?type=ebm&lang=${ebmLang}&limit=20`,
    `${MED_SNACK_URL}/api/med/cases?lang=${ebmLang}&limit=20`,
    `${MED_SNACK_URL}/api/cases?lang=${ebmLang}&limit=20`,
  ]
  for (const url of apiUrls) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(2500) })
      if (!r.ok) continue
      const data = await r.json().catch(() => null)
      const list = Array.isArray(data) ? data : (Array.isArray(data?.cases) ? data.cases : Array.isArray(data?.items) ? data.items : [])
      const candidates = list.filter((c) => {
        const v = String(c?.verdict || c?.final_decision || c?.extra?.verdict || '').toLowerCase()
        const isEbm = ['yes', 'no', 'maybe'].includes(v) || String(c?.type || '').toLowerCase().includes('ebm') || String(c?.type || '').toLowerCase().includes('pubmed')
        const hasBody = Boolean(c?.body || c?.body_vi || c?.abstract || c?.context)
        if (!isEbm || !hasBody) return false
        if (ebmLang === 'vi') {
          const sample = String(c?.title_vi || c?.title || '') + ' ' + String(c?.body_vi || c?.body || '')
          return detectLanguage(sample) === 'vi'
        }
        return true
      })
      const picked = candidates.find((c) => !doneSet.has(String(c.id))) || candidates[0]
      if (picked) {
        const verdict = normalizeEbmVerdict(picked.verdict || picked.final_decision || picked.extra?.verdict)
        const rawImg = picked.image_url || picked.illustration_url || picked.image || picked.thumbnail || picked.extra?.image_url || picked.extra?.image || ''
        const imageUrl = rawImg
          ? (String(rawImg).startsWith('http') || String(rawImg).startsWith('data:') ? String(rawImg) : `/api/ebm/media?path=${encodeURIComponent(String(rawImg))}`)
          : ''
        const item = {
          id: String(picked.id),
          pmid: String(picked.pmid || picked.extra?.pmid || ''),
          meta: String(picked.meta || picked.journal || 'PubMedQA · Med Snack'),
          lang: ebmLang,
          title: String(ebmLang === 'vi' ? (picked.title_vi || picked.title) : (picked.title_en || picked.title)),
          body: String(ebmLang === 'vi' ? (picked.body_vi || picked.body || picked.abstract) : (picked.body_en || picked.body || picked.abstract)),
          titleEn: String(picked.title_en || picked.title || ''),
          titleVi: String(picked.title_vi || (ebmLang === 'vi' ? picked.title : '') || ''),
          bodyEn: String(picked.body_en || picked.body || picked.abstract || ''),
          bodyVi: String(picked.body_vi || (ebmLang === 'vi' ? (picked.body || picked.abstract) : '') || ''),
          imageUrl,
          verdict,
          explanationEn: String(picked.explanation_en || picked.long_answer || picked.explanation || `Evidence verdict: ${verdict.toUpperCase()}.`),
          explanationVi: String(picked.explanation_vi || (ebmLang === 'vi' ? (picked.explanation || picked.long_answer) : '') || `Đáp án theo chứng cứ PubMedQA: ${verdict === 'yes' ? 'CÓ' : verdict === 'no' ? 'KHÔNG' : 'CHƯA RÕ'}.`),
          source: 'medsnack_api',
        }
        ebmCacheById.set(item.id, item)
        return item
      }
    } catch {}
  }

  // 2. Try Med Snack SQLite DB directly — check BOTH cases table AND any translation tables (case_translations / translations) + image columns!
  try {
    const db = getMedSnackDb()
    if (db) {
      const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((t) => t.name)
      const caseCols = db.prepare('PRAGMA table_info(cases)').all().map((c) => c.name)
      const hasImgCol = caseCols.find((c) => ['image_url', 'image', 'illustration', 'media_url'].includes(c.toLowerCase()))
      const imgSel = hasImgCol ? `, ${hasImgCol} AS _img` : ''
      const rows = db.prepare(
        `SELECT id, type, pmid, meta, title, body, verdict, extra${imgSel} FROM cases WHERE lower(type) LIKE '%ebm%' OR lower(type) LIKE '%pubmed%' OR lower(verdict) IN ('yes','no','maybe') ORDER BY RANDOM() LIMIT 40`
      ).all()

      // Check if Med Snack stores Vietnamese translations in a side table
      const transTable = tables.find((t) => /translat|i18n|local/i.test(t))
      let transByKey = new Map()
      if (ebmLang === 'vi' && transTable) {
        try {
          const tCols = db.prepare(`PRAGMA table_info(${transTable})`).all().map((c) => c.name)
          const idCol = tCols.find((c) => /case_id|entity_id|item_id|ref_id|^id$/i.test(c))
          const langCol = tCols.find((c) => /lang|locale/i.test(c))
          const titleCol = tCols.find((c) => /title|question/i.test(c))
          const bodyCol = tCols.find((c) => /body|content|text|abstract/i.test(c))
          if (idCol && (titleCol || bodyCol)) {
            const where = langCol ? `WHERE lower(${langCol}) = 'vi'` : ''
            const tRows = db.prepare(`SELECT * FROM ${transTable} ${where} LIMIT 500`).all()
            tRows.forEach((tr) => transByKey.set(String(tr[idCol]), tr))
          }
        } catch {}
      }

      const mapped = rows.map((r) => {
        let ex = {}
        try { ex = r.extra ? JSON.parse(r.extra) : {} } catch {}
        const tr = transByKey.get(String(r.id))
        const titleVi = String(tr?.title || tr?.question || ex.title_vi || ex.question_vi || (detectLanguage(r.title) === 'vi' ? r.title : '') || '')
        const bodyVi = String(tr?.body || tr?.content || tr?.abstract || ex.body_vi || (detectLanguage(r.body) === 'vi' ? r.body : '') || '')
        const rawImg = r._img || ex.image_url || ex.illustration_url || ex.image || ''
        const imageUrl = rawImg
          ? (String(rawImg).startsWith('http') || String(rawImg).startsWith('data:') ? String(rawImg) : `/api/ebm/media?path=${encodeURIComponent(String(rawImg))}`)
          : ''
        const verdict = normalizeEbmVerdict(r.verdict || ex.final_decision || ex.verdict)
        return {
          id: String(r.id),
          pmid: String(r.pmid || ex.pmid || ''),
          meta: String(r.meta || ex.journal || 'PubMedQA · Med Snack'),
          lang: ebmLang,
          titleEn: String(r.title || ex.question || 'Clinical Evidence Question'),
          titleVi,
          bodyEn: String(r.body || ''),
          bodyVi,
          title: ebmLang === 'vi' ? titleVi : String(r.title || ''),
          body: ebmLang === 'vi' ? bodyVi : String(r.body || ''),
          imageUrl,
          verdict,
          explanationEn: String(ex.long_answer || ex.explanation || `Evidence verdict: ${verdict.toUpperCase()}.`),
          explanationVi: String(ex.explanation_vi || ex.long_answer_vi || `Đáp án theo chứng cứ PubMedQA: ${verdict === 'yes' ? 'CÓ' : verdict === 'no' ? 'KHÔNG' : 'CHƯA RÕ'}.`),
          source: 'medsnack_sqlite',
        }
      }).filter((it) => {
        if (!it.bodyEn && !it.bodyVi) return false
        // STRICT LANGUAGE RULE: when user selected VI, NEVER serve an untranslated EN-only row!
        if (ebmLang === 'vi') return Boolean(it.titleVi && it.bodyVi)
        return Boolean(it.titleEn && it.bodyEn)
      })

      const picked = mapped.find((it) => !doneSet.has(it.id)) || mapped[0]
      if (picked) {
        ebmCacheById.set(picked.id, picked)
        return picked
      }
    }
  } catch {}

  // 3. Guaranteed 100% Bilingual Clinical EBM Fallback (Strict VI for vi, EN for all other languages!)
  const fb = FALLBACK_EBM_CASES.find((c) => !doneSet.has(c.id)) || FALLBACK_EBM_CASES[(bedNum - 1) % FALLBACK_EBM_CASES.length]
  const out = {
    ...fb,
    lang: ebmLang,
    title: ebmLang === 'vi' ? fb.titleVi : fb.titleEn,
    body: ebmLang === 'vi' ? fb.bodyVi : fb.bodyEn,
    imageUrl: '',
    meta: `PubMedQA · PMID ${fb.pmid}`,
    source: 'builtin_ebm_bilingual',
  }
  ebmCacheById.set(out.id, out)
  return out
}

function computePlayerLevel(pOrXp) {
  const isObj = pOrXp && typeof pOrXp === 'object'
  const n = Math.max(0, Number(isObj ? Math.max(Number(pOrXp.careerXp || 0), Number(pOrXp.xp || 0)) : pOrXp) || 0)
  const hasCheckedIn = isObj ? Boolean(pOrXp.hasCheckedIn) : true
  const labCount = isObj ? Number(pOrXp.totalLabTasksCount || 0) : 3
  const deliveries = isObj ? Number(pOrXp.deliveriesCount || 0) : 3
  const ebmCount = isObj ? Number(pOrXp.ebmCorrectCount || 0) : 1

  // [V26_1C_SINGLE_THRESHOLDS_NO_GATE] Pure XP milestones 120 / 350 / 1200 (zero gateLocked!)
  if (n >= 1200) return { level: 4, nextXp: 2500, titleEn: 'Senior Intern', titleVi: 'Thực Tập Sinh Xuất Sắc', gateLocked: false, gateReasonEn: '', gateReasonVi: '' }
  if (n >= 350) return { level: 3, nextXp: 1200, titleEn: 'Medical Volunteer', titleVi: 'Tình Nguyện Viên Y Tế', gateLocked: false, gateReasonEn: '', gateReasonVi: '' }
  if (n >= 120) return { level: 2, nextXp: 350, titleEn: 'Hospital Helper', titleVi: 'Người Bạn Bệnh Viện', gateLocked: false, gateReasonEn: '', gateReasonVi: '' }
  return { level: 1, nextXp: 120, titleEn: 'New Patient', titleVi: 'Bệnh Nhân Mới', gateLocked: false, gateReasonEn: '', gateReasonVi: '' }
}

function getActiveNowServing(store) {
  const active = (store.tickets || []).find((t) => {
    const st = getEffectiveStatus(t, activePlayers.has(t.playerId))
    return st === 'called' || st === 'in_consult'
  })
  return active ? active.ticketCode : ''
}


const MARKET_ITEMS_20 = [
  { id: 'tray_plastic_1', group: 'tray', icon: '🟢', nameVi: 'Khay Nhựa Tiêu Chuẩn (1 ngăn)', nameEn: 'Standard Plastic Tray (1 slot)', price: 0, minLevel: 1, capacity: 1, coinBonus: 0, speedBonus: 0, consumable: false, descVi: 'Mặc định: chở 1 đơn nước hoặc cơm mỗi lượt.', descEn: 'Default: carry 1 drink or meal order per trip.' },
  { id: 'tray_large_2', group: 'tray', icon: '🔵', nameVi: 'Khay Nhựa Cỡ Lớn (2 ngăn)', nameEn: 'Large Plastic Tray (2 slots)', price: 80, minLevel: 2, capacity: 2, coinBonus: 0.10, speedBonus: 0, consumable: false, descVi: 'Chở cùng lúc 2 đơn giường ER, thưởng +10% Coins!', descEn: 'Carry 2 ER bed orders at once, +10% Coins!' },
  { id: 'tray_steel_3', group: 'tray', icon: '⚪', nameVi: 'Khay Inox Y Tế (3 ngăn)', nameEn: 'Stainless Medical Tray (3 slots)', price: 220, minLevel: 2, capacity: 3, coinBonus: 0.20, speedBonus: 0.08, consumable: false, descVi: 'Chở 3 đơn/lượt, +20% Coins & đi nhanh +8%!', descEn: 'Carry 3 orders/trip, +20% Coins & +8% walk speed!' },
  { id: 'tray_gold_4', group: 'tray', icon: '🟡', nameVi: 'Khay Vàng Hoàng Gia (4 ngăn)', nameEn: 'Royal Gold Tray (4 slots)', price: 480, minLevel: 3, capacity: 4, coinBonus: 0.35, speedBonus: 0.10, consumable: false, descVi: 'Chở 4 đơn/lượt, +35% Coins & phát sáng sang chảnh!', descEn: 'Carry 4 orders/trip, +35% Coins & golden shine!' },
  { id: 'tray_cart_6', group: 'tray', icon: '🛒', nameVi: 'Xe Đẩy Dinh Dưỡng (6 ngăn)', nameEn: 'SunnyCare Nutrition Cart (6 slots)', price: 950, minLevel: 3, capacity: 6, coinBonus: 0.50, speedBonus: 0.15, consumable: false, descVi: 'Đẩy xe giao tới 6 giường/lượt, +50% Coins!', descEn: 'Deliver up to 6 beds per trip with +50% Coins!' },

  { id: 'candy_pack', group: 'gift', icon: '🍬', nameVi: 'Gói Kẹo Trái Cây (5 viên)', nameEn: 'Fruit Candy Pack (x5)', price: 35, minLevel: 1, qty: 5, consumable: true, descVi: 'Vào Khu Trẻ Em phát kẹo cho các bé NPC (+12 XP / bé, 3 bé/ngày)!', descEn: 'Give candies to Kids NPCs in Playground (+12 XP/kid, 3/day)!' },
  { id: 'balloon_pack', group: 'gift', icon: '🎈', nameVi: 'Bóng Bay Sắc Màu (3 quả)', nameEn: 'Colorful Balloons (x3)', price: 45, minLevel: 1, qty: 3, consumable: true, descVi: 'Tặng trẻ em hoặc bạn bè ngoài Sảnh để tung bóng ăn mừng!', descEn: 'Gift balloons to kids or friends for joyful celebration!' },
  { id: 'pet_bone', group: 'gift', icon: '🦴', nameVi: 'Xương Gặm Dinh Dưỡng (Cún 4F)', nameEn: 'Nutritious Dog Bone (4F)', price: 40, minLevel: 2, qty: 3, consumable: true, descVi: 'Lên Sân Thượng 4F cho 4 bé chó ăn (+15 XP & +15 Coins)!', descEn: 'Feed 4F rescue dogs (+15 XP & +15 Coins)!' },
  { id: 'pet_pate', group: 'gift', icon: '🐟', nameVi: 'Pate Cá Hồi (Mèo 4F)', nameEn: 'Salmon Cat Pate (4F)', price: 40, minLevel: 2, qty: 3, consumable: true, descVi: 'Lên Sân Thượng 4F cho 4 bé mèo ăn (+15 XP & +15 Coins)!', descEn: 'Feed 4F rescue cats (+15 XP & +15 Coins)!' },
  { id: 'recovery_soup', group: 'gift', icon: '🍲', nameVi: 'Hộp Súp Hồi Phục (+50% HP)', nameEn: 'Special Recovery Soup (+50% HP)', price: 60, minLevel: 2, qty: 2, consumable: true, descVi: 'Tặng giường ER hồi ngay +50% máu, dễ kích hoạt xuất viện!', descEn: 'Instant +50% HP heal to any ER bed to trigger discharge!' },
  { id: 'sunflower_bouquet', group: 'gift', icon: '💐', nameVi: 'Bó Hoa Hướng Dương', nameEn: 'Sunflower Bouquet', price: 55, minLevel: 1, qty: 2, consumable: true, descVi: 'Tặng Y tá Mei (mở thoại Tsundere đặc biệt!) hoặc bạn bè.', descEn: 'Gift to Nurse Mei (special blushing line!) or friends.' },

  { id: 'gear_sneakers', group: 'gear', icon: '👟', nameVi: 'Giày Thể Thao Êm Chân', nameEn: 'Comfy Sneakers', price: 150, minLevel: 1, speedBonus: 0.18, consumable: false, descVi: 'Tăng vĩnh viễn +18% tốc độ đi bộ khắp bệnh viện.', descEn: 'Permanent +18% walking speed across the hospital.' },
  { id: 'gear_skates', group: 'gear', icon: '🛼', nameVi: 'Giày Patin Hành Lang', nameEn: 'Hallway Roller Skates', price: 420, minLevel: 3, speedBonus: 0.32, consumable: false, descVi: 'Tăng vĩnh viễn +32% tốc độ di chuyển cực mượt!', descEn: 'Permanent +32% ultra-smooth glide speed!' },
  { id: 'gear_mop', group: 'gear', icon: '🧹', nameVi: 'Cây Lau Nhà Siêu Tốc', nameEn: 'Turbo Cleaning Mop', price: 160, minLevel: 2, consumable: false, descVi: 'Dọn WC bẩn nhận +25 XP & +30 Coins mỗi lần!', descEn: 'Cleaning dirty WC pays +25 XP & +30 Coins!' },
  { id: 'gear_stethoscope', group: 'gear', icon: '🩺', nameVi: 'Ống Nghe Thực Tập Sinh', nameEn: 'Intern Stethoscope', price: 260, minLevel: 3, consumable: false, descVi: 'Thưởng thêm +5 XP mỗi khi giải đúng Bệnh Án EBM hoặc Quiz TV.', descEn: 'Bonus +5 XP on every correct EBM Chart or TV Quiz.' },
  { id: 'gear_walkie', group: 'gear', icon: '📻', nameVi: 'Máy Bộ Đàm Bệnh Viện', nameEn: 'Hospital Walkie-Talkie', price: 200, minLevel: 2, consumable: false, descVi: 'Hiện cảnh báo WC bẩn & giường ER cần giúp ngay trên Minimap!', descEn: 'Shows dirty WC & hungry ER bed pings live on Minimap!' },

  { id: 'cinema_pass', group: 'vip', icon: '🎟️', nameVi: 'Vé Dùng Thử Rạp Phim (1 lần)', nameEn: 'Cinema Trial Pass (x1)', price: 180, minLevel: 2, qty: 1, consumable: true, descVi: 'Mở cửa vào Rạp Chiếu Phim VIP cho người chơi dưới Lv.4!', descEn: 'Enter the Lv.4 VIP Cinema even below Lv.4 (1 entry)!' },
  { id: 'cos_labcoat', group: 'vip', icon: '🧥', nameVi: 'Áo Blouse Tình Nguyện Viên', nameEn: 'Volunteer Lab Coat', price: 300, minLevel: 3, consumable: false, descVi: 'Khoác áo blouse trắng chuyên nghiệp cho nhân vật 3D.', descEn: 'Wear a crisp white volunteer lab coat in 3D.' },
  { id: 'cos_pet_ribbon', group: 'vip', icon: '🎀', nameVi: 'Nơ & Vòng Cổ Thú Cưng', nameEn: 'Pet Ribbon & Collar', price: 240, minLevel: 4, consumable: false, descVi: 'Đeo phụ kiện dễ thương cho bé chó/mèo đang đi theo bạn.', descEn: 'Cute ribbon & collar for your adopted 4F buddy.' },
  { id: 'med_bill_voucher', group: 'gift', icon: '💊', nameVi: 'Gói Thuốc Trả Viện Phí', nameEn: 'Hospital Bill-Pay Medicine', price: 70, minLevel: 1, qty: 1, consumable: true, descVi: 'Rửa tay WC nhận free 1/ngày! Tặng NPC/người chơi để trả sạch viện phí (họ nhảy lên vui mừng!).', descEn: 'Free 1/day from WC hand-wash! Gift to any player/NPC to pay their entire hospital bill!' },
  { id: 'popcorn_voucher', group: 'gift', icon: '🍿', nameVi: 'Phiếu Bắp & Nước Cinema', nameEn: 'Free Cinema Popcorn Voucher', price: 45, minLevel: 1, qty: 1, consumable: true, descVi: 'Chào Say Hi hoặc mời bạn để nhận free! Đổi combo bắp nước VIP tại Rạp Phim.', descEn: 'Earn free by saying Hi or inviting friends! Redeem for VIP Popcorn & Drink at Cinema.' },
  { id: 'cos_star_crown', group: 'vip', icon: '👑', nameVi: 'Huy Hiệu Ngôi Sao SunnyCare', nameEn: 'SunnyCare Star Crown', price: 750, minLevel: 4, consumable: false, descVi: 'Gắn vương miện 👑 trên bảng tên & nổi bật trên Bảng Xếp Hạng!', descEn: 'Adds a golden 👑 crown on your nameplate & leaderboard!' },
]

function getTrayMeta(trayId) {
  return MARKET_ITEMS_20.find((i) => i.id === trayId && i.group === 'tray') || MARKET_ITEMS_20[0]
}

function readPlayerAccounts() {
  if (!existsSync(playerAccountsFile)) return []
  try {
    const raw = JSON.parse(readFileSync(playerAccountsFile, 'utf8'))
    return Array.isArray(raw) ? raw : []
  } catch { return [] }
}
function writePlayerAccounts(list) {
  mkdirSync(dataDir, { recursive: true })
  writeFileSync(playerAccountsFile, JSON.stringify(list, null, 2))
}

function ensurePlayerProfile(store, playerId, nickname = 'Visitor') {
  if (!store.playerProfiles || typeof store.playerProfiles !== 'object') store.playerProfiles = {}
  let p = store.playerProfiles[playerId]
  if (!p) {
    p = {
      id: playerId,
      nickname: String(nickname || 'Visitor').slice(0, 24),
      xp: 0,
      friends: [],
      friendRequestsIn: [],
      friendRequestsOut: [],
      socialNotifs: [],
      hiGivenToday: { date: '', ids: [] },
      gymDoneToday: { date: '', ids: [] },
      floor2DoneToday: { date: '', ids: [] },
      petCareDoneToday: { date: '', ids: [] },
      restroomDoneDate: '',
      chapelDoneDate: '',
      checkinCooldownUntil: 0,
      adoptedPetId: '',
      completedEbmIds: [],
      // [V26_STG1_PROFILE_FIELDS]
      kevinIntroSeen: false,
      meiDailyCare: { lastDate: '', streak: 0, lastSymptom: '', lastMood: '' },
      storyChapterSeen: 0,
      storyLv3Seen: false,
      hasCheckedIn: false,
      totalLabTasksCount: 0,
      deliveriesCount: 0,
      ebmCorrectCount: 0,
      assignedDrinkBed: 1 + (Math.floor(Math.random() * 10)),
      assignedFoodBed: 1 + (Math.floor(Math.random() * 10)),
    }
    store.playerProfiles[playerId] = p
  }
  if (nickname && nickname !== 'Visitor') p.nickname = String(nickname).slice(0, 24)
  if (!Array.isArray(p.friends)) p.friends = []
  if (!Array.isArray(p.friendRequestsIn)) p.friendRequestsIn = []
  if (!Array.isArray(p.friendRequestsOut)) p.friendRequestsOut = []
  if (!Array.isArray(p.socialNotifs)) p.socialNotifs = []
  if (!Array.isArray(p.completedEbmIds)) p.completedEbmIds = []
  if (!p.assignedDrinkBed) p.assignedDrinkBed = 1
  if (!p.assignedFoodBed) p.assignedFoodBed = 2
  if (typeof p.coins !== 'number' || Number.isNaN(p.coins)) p.coins = Math.max(40, Math.round(Number(p.xp || 0) * 0.6) + 40)
  if (!p.inventory || typeof p.inventory !== 'object') p.inventory = { tray_plastic_1: 1 }
  if (!p.inventory.tray_plastic_1) p.inventory.tray_plastic_1 = 1
  if (!p.equippedTray) p.equippedTray = 'tray_plastic_1'
  if (!Array.isArray(p.activeDeliveries)) p.activeDeliveries = []
  if (!Array.isArray(p.drinkTripTimes)) p.drinkTripTimes = []
  if (!Array.isArray(p.foodTripTimes)) p.foodTripTimes = []
  if (!p.ebmDoneToday || typeof p.ebmDoneToday !== 'object') p.ebmDoneToday = { date: '', count: 0 }
  if (!p.kidsCandyDoneToday || typeof p.kidsCandyDoneToday !== 'object') p.kidsCandyDoneToday = { date: '', ids: [] }
  if (!p.petTreatDoneToday || typeof p.petTreatDoneToday !== 'object') p.petTreatDoneToday = { date: '', ids: [] }
  if (!p.floor2RunsToday || typeof p.floor2RunsToday !== 'object') p.floor2RunsToday = { date: '', counts: {} }
  if (!p.taskCooldowns || typeof p.taskCooldowns !== 'object') p.taskCooldowns = {}
  return p
}

function pushSocialNotif(profile, notif) {
  if (!profile) return
  if (!Array.isArray(profile.socialNotifs)) profile.socialNotifs = []
  profile.socialNotifs.unshift({
    id: `sn-${randomUUID().slice(0, 8)}`,
    at: new Date().toISOString(),
    ...notif,
  })
  if (profile.socialNotifs.length > 20) profile.socialNotifs = profile.socialNotifs.slice(0, 20)
}

function summarizeProfile(p) {
  const lvl = computePlayerLevel(p)
  const today = new Date().toISOString().slice(0, 10)
  const gymCountToday = p.gymDoneToday && p.gymDoneToday.date === today ? (p.gymDoneToday.ids || []).length : 0
  const hiCountToday = p.hiGivenToday && p.hiGivenToday.date === today ? (p.hiGivenToday.ids || []).length : 0
  return {
    id: p.id,
    nickname: p.nickname,
    xp: Number(p.xp || 0),
    careerXp: Math.max(Number(p.careerXp || 0), Number(p.xp || 0)),
    level: lvl.level,
    nextXp: lvl.nextXp,
    titleVi: lvl.titleVi,
    titleEn: lvl.titleEn,
    gateLocked: Boolean(lvl.gateLocked),
    gateReasonEn: lvl.gateReasonEn || '',
    gateReasonVi: lvl.gateReasonVi || '',
    // [V26_STG1_SUMMARIZE_FIELDS]
    kevinIntroSeen: Boolean(p.kevinIntroSeen),
    meiDailyCare: p.meiDailyCare || { lastDate: '', streak: 0, lastSymptom: '', lastMood: '' },
    storyChapterSeen: Number(p.storyChapterSeen || 0),
    hasCheckedIn: Boolean(p.hasCheckedIn),
    totalLabTasksCount: Number(p.totalLabTasksCount || 0),
    friends: p.friends || [],
    friendRequestsIn: p.friendRequestsIn || [],
    friendRequestsOut: p.friendRequestsOut || [],
    socialNotifs: p.socialNotifs || [],
    gymCountToday,
    hiCountToday,
    floor2CountToday: p.floor2DoneToday && p.floor2DoneToday.date === today ? (p.floor2DoneToday.ids || []).length : 0,
    petCareCountToday: p.petCareDoneToday && p.petCareDoneToday.date === today ? (p.petCareDoneToday.ids || []).length : 0,
    checkinCooldownUntil: 0,
    adoptedPetId: String(p.adoptedPetId || ''),
    petCareCounts: p.petCareCounts && typeof p.petCareCounts === 'object' ? p.petCareCounts : {},
    storyChapterSeen: Math.max(Number(p.storyChapterSeen || 0), p.storyLv3Seen ? 3 : 0),
    storyLv3Seen: Boolean(p.storyLv3Seen || Number(p.storyChapterSeen || 0) >= 3),
    deliveriesCount: Number(p.deliveriesCount || 0),
    ebmCorrectCount: Number(p.ebmCorrectCount || 0),
    completedEbmCount: (p.completedEbmIds || []).length,
    assignedDrinkBed: Number(p.assignedDrinkBed || 1),
    assignedFoodBed: Number(p.assignedFoodBed || 2),
    coins: Math.max(0, Math.round(Number(p.coins ?? 40))),
    inventory: p.inventory || { tray_plastic_1: 1 },
    equippedTray: p.equippedTray || 'tray_plastic_1',
    trayCapacity: getTrayMeta(p.equippedTray || 'tray_plastic_1').capacity || 1,
    trayCoinBonus: getTrayMeta(p.equippedTray || 'tray_plastic_1').coinBonus || 0,
    speedMultiplier: 1 + (p.inventory?.gear_skates ? 0.32 : p.inventory?.gear_sneakers ? 0.18 : 0) + (getTrayMeta(p.equippedTray || 'tray_plastic_1').speedBonus || 0),
    equippedLabCoat: Boolean(p.equippedLabCoat && p.inventory?.cos_labcoat),
    hasStarCrown: Boolean(p.inventory?.cos_star_crown),
    hasWalkie: Boolean(p.inventory?.gear_walkie),
    hasMop: Boolean(p.inventory?.gear_mop),
    hasStethoscope: Boolean(p.inventory?.gear_stethoscope),
    hasPetRibbon: Boolean(p.inventory?.cos_pet_ribbon),
    cinemaPassActive: Number(p.cinemaPassUnlockedUntil || 0) > Date.now(),
    activeDeliveries: Array.isArray(p.activeDeliveries) ? p.activeDeliveries : [],
    cooldowns: (() => {
      const now = Date.now()
      const drinkRecent = (p.drinkTripTimes || []).filter((ts) => now - ts < 600000)
      const foodRecent = (p.foodTripTimes || []).filter((ts) => now - ts < 900000)
      const drinkNextInSec = drinkRecent.length >= 3 ? Math.max(0, Math.ceil((600000 - (now - Math.min(...drinkRecent))) / 1000)) : 0
      const foodNextInSec = foodRecent.length >= 3 ? Math.max(0, Math.ceil((900000 - (now - Math.min(...foodRecent))) / 1000)) : 0
      const f2Cd = {}
      const f2Counts = (p.floor2RunsToday && p.floor2RunsToday.date === today) ? (p.floor2RunsToday.counts || {}) : {}
      for (const k of ['lab', 'xray', 'ultrasound', 'pharmacy', 'physio', 'library']) {
        const last = Number(p.taskCooldowns?.[k] || 0)
        const rem = Math.max(0, Math.ceil((600000 - (now - last)) / 1000))
        f2Cd[k] = { waitSec: rem, runsToday: Number(f2Counts[k] || 0), maxPerDay: 2 }
      }
      return {
        drinkTripsLeft: Math.max(0, 3 - drinkRecent.length),
        drinkNextInSec,
        foodTripsLeft: Math.max(0, 3 - foodRecent.length),
        foodNextInSec,
        ebmToday: p.ebmDoneToday?.date === today ? Number(p.ebmDoneToday.count || 0) : 0,
        ebmMaxDay: 5,
        tvQuizToday: p.tvQuizDoneToday?.date === today ? (p.tvQuizDoneToday.ids || []).length : 0,
        tvQuizMaxDay: 5,
        kidsCandyToday: p.kidsCandyDoneToday?.date === today ? (p.kidsCandyDoneToday.ids || []).length : 0,
        kidsCandyMaxDay: 3,
        restroomDoneToday: p.restroomDoneDate === today,
        chapelDoneToday: p.chapelDoneDate === today,
        cinemaDoneToday: p.cinemaDoneDate === today,
        floor2: f2Cd,
      }
    })(),
  }
}

function awardPlayerXp(store, playerId, delta, nickname = '', deltaCoins = null) {
  if (!playerId || (!delta && !deltaCoins)) return { profile: null, leveledUp: false, prevLevel: 1, newLevel: 1, coinsAdded: 0 }
  const p = ensurePlayerProfile(store, playerId, nickname)
  const prevLevel = computePlayerLevel(p).level
  // [V26_1F5_AWARD_XP_NAN_GUARD] Protect p.xp & p.coins against NaN/null corruption forever
  const addXp = Number.isFinite(Number(delta)) ? Math.max(0, Number(delta)) : 0
  // [V26_STG1_NO_125X_COIN_INFLATION] Disabled automatic 1.25x XP->Coin minting (explicit coin rewards only!)
  const addCoins = deltaCoins !== null && Number.isFinite(Number(deltaCoins)) ? Number(deltaCoins) : 0
  const baseXp = Number.isFinite(Number(p.xp)) ? Number(p.xp) : Math.max(0, Number(p.careerXp || 0))
  p.xp = Math.max(0, baseXp + addXp)
  p.careerXp = Math.max(Number(p.careerXp || 0), p.xp)
  p.coins = Math.max(0, Math.round(Number(p.coins ?? 40) + addCoins))
  const newLevel = computePlayerLevel(p).level
  return { profile: summarizeProfile(p), leveledUp: newLevel > prevLevel, prevLevel, newLevel, coinsAdded: addCoins }
}

// Daily Rotating Hospital Canteen Menu (Mon–Sun)
const DAILY_CANTEEN_MENUS = [
  // Sunday (0)
  {
    dayVi: 'Chủ Nhật · Thực Đơn Phục Hồi', dayEn: 'Sunday · Recovery Specials',
    items: [
      { id: 'soup_pumpkin', icon: '🥣', nameVi: 'Súp Bí Đỏ Kem Tươi', nameEn: 'Creamy Pumpkin Soup', tier: 1 },
      { id: 'pho_ga', icon: '🍜', nameVi: 'Phở Gà Xé Phay', nameEn: 'Chicken Pho', tier: 2 },
      { id: 'salmon_bowl', icon: '🍱', nameVi: 'Cơm Cá Hồi Áp Chảo', nameEn: 'Seared Salmon Rice Bowl', tier: 3 },
      { id: 'ginger_tea', icon: '🍵', nameVi: 'Trà Gừng Mật Ong', nameEn: 'Honey Ginger Tea', tier: 1 },
      { id: 'avocado_shake', icon: '🥑', nameVi: 'Sinh Tố Bơ Sữa Hạt', nameEn: 'Avocado Oat Shake', tier: 2 },
      { id: 'fruit_box', icon: '🍓', nameVi: 'Hộp Trái Cây Vitamin', nameEn: 'Vitamin Fruit Box', tier: 1 },
    ],
  },
  // Monday (1)
  {
    dayVi: 'Thứ Hai · Năng Lượng Đầu Tuần', dayEn: 'Monday · Fresh Start Menu',
    items: [
      { id: 'chao_ga', icon: '🥣', nameVi: 'Cháo Gà Gừng Nóng', nameEn: 'Warm Ginger Chicken Congee', tier: 1 },
      { id: 'bun_bo', icon: '🍜', nameVi: 'Bún Thịt Bò Thanh Đạm', nameEn: 'Lean Beef Noodle Soup', tier: 2 },
      { id: 'teriyaki_set', icon: '🍱', nameVi: 'Cơm Gà Teriyaki Rau Củ', nameEn: 'Chicken Teriyaki Bento', tier: 3 },
      { id: 'orange_juice', icon: '🍊', nameVi: 'Nước Cam Ép Nguyên Chất', nameEn: 'Fresh Squeezed Orange Juice', tier: 1 },
      { id: 'matcha_latte', icon: '🧋', nameVi: 'Matcha Sữa Yến Mạch', nameEn: 'Oat Matcha Latte', tier: 2 },
      { id: 'yogurt_berry', icon: '🫐', nameVi: 'Sữa Chua Việt Quất', nameEn: 'Blueberry Yogurt Cup', tier: 1 },
    ],
  },
  // Tuesday (2)
  {
    dayVi: 'Thứ Ba · Dinh Dưỡng Xanh', dayEn: 'Tuesday · Green Nutrition',
    items: [
      { id: 'corn_soup', icon: '🌽', nameVi: 'Súp Bắp Cua Bổ Dưỡng', nameEn: 'Sweet Corn Crab Soup', tier: 1 },
      { id: 'hu_tieu', icon: '🍜', nameVi: 'Hủ Tiếu Tôm Thịt', nameEn: 'Clear Pork & Shrimp Noodles', tier: 2 },
      { id: 'brown_rice', icon: '🥗', nameVi: 'Cơm Gạo Lứt Ức Gà', nameEn: 'Brown Rice & Grilled Chicken', tier: 3 },
      { id: 'lemon_honey', icon: '🍋', nameVi: 'Trà Chanh Mật Ong Ấm', nameEn: 'Warm Lemon Honey Tea', tier: 1 },
      { id: 'mango_smoothie', icon: '🥭', nameVi: 'Sinh Tố Xoài Chín', nameEn: 'Golden Mango Smoothie', tier: 2 },
      { id: 'pudding_flan', icon: '🍮', nameVi: 'Bánh Flan Trứng Sữa', nameEn: 'Soft Custard Flan', tier: 1 },
    ],
  },
  // Wednesday (3)
  {
    dayVi: 'Thứ Tư · Ấm Bụng Giữa Tuần', dayEn: 'Wednesday · Midweek Comfort',
    items: [
      { id: 'chao_thit', icon: '🥣', nameVi: 'Cháo Thịt Bằm Trứng Bắc Thảo', nameEn: 'Pork & Century Egg Congee', tier: 1 },
      { id: 'mi_quang', icon: '🍜', nameVi: 'Mì Quảng Gà Ta', nameEn: 'Turmeric Chicken Noodles', tier: 2 },
      { id: 'beef_stew', icon: '🍛', nameVi: 'Bò Hầm Cà Rốt Bánh Mì', nameEn: 'Hearty Beef & Carrot Stew', tier: 3 },
      { id: 'coconut_water', icon: '🥥', nameVi: 'Nước Dừa Tươi Bù Điện Giải', nameEn: 'Fresh Electrolyte Coconut Water', tier: 1 },
      { id: 'berry_shake', icon: '🫐', nameVi: 'Sinh Tố Dâu Tằm Sữa Chua', nameEn: 'Berry Yogurt Smoothie', tier: 2 },
      { id: 'banana_bread', icon: '🍌', nameVi: 'Bánh Chuối Yến Mạch', nameEn: 'Oat Banana Slice', tier: 1 },
    ],
  },
  // Thursday (4)
  {
    dayVi: 'Thứ Năm · Thanh Nhiệt Bổ Dưỡng', dayEn: 'Thursday · Light & Nourishing',
    items: [
      { id: 'lotus_soup', icon: '🥣', nameVi: 'Canh Hạt Sen Sườn Non', nameEn: 'Lotus Seed Rib Soup', tier: 1 },
      { id: 'pho_bo', icon: '🍜', nameVi: 'Phở Bò Tái Nạm', nameEn: 'Classic Beef Pho', tier: 2 },
      { id: 'mackerel_set', icon: '🍱', nameVi: 'Cơm Cá Thu Sốt Cà', nameEn: 'Tomato Mackerel Meal Set', tier: 3 },
      { id: 'chamomile', icon: '🌼', nameVi: 'Trà Hoa Cúc An Thần', nameEn: 'Calming Chamomile Tea', tier: 1 },
      { id: 'soy_milk', icon: '🥛', nameVi: 'Sữa Đậu Nành Hạnh Nhân', nameEn: 'Almond Soy Milk', tier: 2 },
      { id: 'melon_cup', icon: '🍈', nameVi: 'Dưa Lưới Ướp Lạnh', nameEn: 'Chilled Honeydew Cup', tier: 1 },
    ],
  },
  // Friday (5)
  {
    dayVi: 'Thứ Sáu · Thực Đơn Đầu Bếp', dayEn: 'Friday · Chef Care Menu',
    items: [
      { id: 'mushroom_soup', icon: '🍄', nameVi: 'Súp Nấm Hương Nóng', nameEn: 'Warm Shiitake Soup', tier: 1 },
      { id: 'udon_set', icon: '🍲', nameVi: 'Mì Udon Rong Biển Trứng', nameEn: 'Seaweed Egg Udon', tier: 2 },
      { id: 'shrimp_bowl', icon: '🍤', nameVi: 'Cơm Tôm Xào Bông Cải', nameEn: 'Broccoli Shrimp Rice Bowl', tier: 3 },
      { id: 'apple_juice', icon: '🍎', nameVi: 'Nước Ép Táo Cà Rốt', nameEn: 'Apple Carrot Juice', tier: 1 },
      { id: 'cocoa_warm', icon: '☕', nameVi: 'Ca Cao Nóng Ít Đường', nameEn: 'Low-Sugar Warm Cocoa', tier: 2 },
      { id: 'chia_cup', icon: '🍨', nameVi: 'Pudding Hạt Chia Xoài', nameEn: 'Mango Chia Pudding', tier: 1 },
    ],
  },
  // Saturday (6)
  {
    dayVi: 'Thứ Bảy · Cuối Tuần Ấm Áp', dayEn: 'Saturday · Cozy Weekend',
    items: [
      { id: 'chao_ca', icon: '🥣', nameVi: 'Cháo Cá Lóc Rau Đắng', nameEn: 'Herbal Fish Congee', tier: 1 },
      { id: 'bun_ga', icon: '🍜', nameVi: 'Bún Thang Hà Nội', nameEn: 'Hanoi Chicken Noodle Bowl', tier: 2 },
      { id: 'tofu_bento', icon: '🍱', nameVi: 'Bento Đậu Hũ Nấm & Trứng', nameEn: 'Tofu Mushroom Bento', tier: 3 },
      { id: 'peach_tea', icon: '🍑', nameVi: 'Trà Đào Cam Sả', nameEn: 'Peach Lemongrass Tea', tier: 1 },
      { id: 'banana_milk', icon: '🥛', nameVi: 'Sữa Chuối Hàn Quốc', nameEn: 'Sweet Banana Milk', tier: 2 },
      { id: 'croissant_mini', icon: '🥐', nameVi: 'Bánh Sừng Bò Nướng Bơ', nameEn: 'Warm Butter Croissant', tier: 1 },
    ],
  },
]

const WARD_DRINK_POOL = [
  { id: 'water', icon: '💧', nameVi: 'Nước Khoáng Bù Nước', nameEn: 'Electrolyte Water' },
  { id: 'orange', icon: '🍊', nameVi: 'Nước Cam Vitamin C', nameEn: 'Vitamin C Orange Drink' },
  { id: 'tea', icon: '🍵', nameVi: 'Trà Thảo Mộc Ấm', nameEn: 'Warm Herbal Tea' },
  { id: 'milk', icon: '🥛', nameVi: 'Sữa Tươi Dinh Dưỡng', nameEn: 'Nutrition Milk Box' },
  { id: 'boba', icon: '🧋', nameVi: 'Trà Sữa Ít Đường', nameEn: 'Light Matcha Milk Tea' },
]

const WARD_NPC_PATIENTS = [
  { bed: 1, name: 'Mr. Henry', color: '#5b8fb9', condVi: 'Theo dõi huyết áp & nhịp tim', condEn: 'BP & Rhythm Monitoring' },
  { bed: 2, name: 'Clara', color: '#e98a6e', condVi: 'Sốt cao truyền dịch', condEn: 'High Fever · IV Hydration' },
  { bed: 3, name: 'Lucas', color: '#58b38b', condVi: 'Chấn thương cổ chân', condEn: 'Ankle Sprain Recovery' },
  { bed: 4, name: 'Maya', color: '#9c7cc9', condVi: 'Theo dõi đau dạ dày', condEn: 'Stomach Pain Follow-up' },
  { bed: 5, name: 'Noah', color: '#e0a458', condVi: 'Viêm phế quản nhẹ', condEn: 'Mild Bronchitis Care' },
  { bed: 6, name: 'Arthur', color: '#457b9d', condVi: 'Kiểm tra đường huyết', condEn: 'Glucose Observation' },
  { bed: 7, name: 'Chloe', color: '#d46a84', condVi: 'Dị ứng cấp tính đã ổn', condEn: 'Acute Allergy Recovery' },
  { bed: 8, name: 'David', color: '#2a9d8f', condVi: 'Đau thắt lưng cấp', condEn: 'Lower Back Pain Care' },
  { bed: 9, name: 'Sofia', color: '#8e6bbf', condVi: 'Chóng mặt tiền đình', condEn: 'Vertigo Observation' },
  { bed: 10, name: 'Leo', color: '#d97757', condVi: 'Chờ kết quả xét nghiệm máu', condEn: 'Pending Blood Lab Review' },
]

function getTodayCanteenMenu() {
  const dow = new Date().getDay()
  return DAILY_CANTEEN_MENUS[dow] || DAILY_CANTEEN_MENUS[1]
}

function buildFoodOrderForBed(bedNum, seedOffset = 0) {
  const menu = getTodayCanteenMenu()
  const items = menu.items
  const hash = (bedNum * 7 + new Date().getDate() + seedOffset) % 3
  // Complexity: 0 -> 1 item (+30 XP), 1 -> 2 items (+50 XP), 2 -> 3 items big tray (+75 XP)!
  const count = hash + 1
  const picked = []
  for (let i = 0; i < count; i++) {
    picked.push(items[(bedNum + i * 2 + seedOffset) % items.length])
  }
  const prepCostCoins = count === 1 ? 10 : count === 2 ? 15 : 20
  const xpReward = count === 1 ? 25 : count === 2 ? 40 : 60
  const coinReward = count === 1 ? 38 : count === 2 ? 60 : 92
  return {
    items: picked,
    count,
    prepCostXp: prepCostCoins,
    prepCostCoins,
    xpReward,
    coinReward,
    netProfitCoins: coinReward - prepCostCoins,
    tierLabelVi: count === 1 ? `Cọc -10 🪙 → +25 XP & +38 🪙` : count === 2 ? `Cọc -15 🪙 → +40 XP & +60 🪙` : `Cọc -20 🪙 → +60 XP & +92 🪙`,
    tierLabelEn: count === 1 ? `Deposit -10 🪙 → +25 XP & +38 🪙` : count === 2 ? `Deposit -15 🪙 → +40 XP & +60 🪙` : `Deposit -20 🪙 → +60 XP & +92 🪙`,
  }
}

function buildWardBedsState(store) {
  if (!store.wardOrderSeeds || typeof store.wardOrderSeeds !== 'object') store.wardOrderSeeds = {}
  if (!store.wardBedHp || typeof store.wardBedHp !== 'object') store.wardBedHp = {}
  const beds = []
  const realMap = new Map()
  for (const t of store.tickets || []) {
    if (t.inErWard && t.wardBed >= 1 && t.wardBed <= 10 && !realMap.has(t.wardBed)) {
      realMap.set(t.wardBed, t)
    }
  }
  for (let b = 1; b <= 10; b++) {
    const realT = realMap.get(b)
    const npc = WARD_NPC_PATIENTS[b - 1]
    const seed = Number(store.wardOrderSeeds[b] || 0)
    const sugarFreePool = WARD_DRINK_POOL.filter((d) => d.id === 'water' || d.id === 'tea')
    const drinkReq = b === 6 ? sugarFreePool[seed % sugarFreePool.length] : WARD_DRINK_POOL[(b + seed) % WARD_DRINK_POOL.length]
    const foodOrder = buildFoodOrderForBed(b, seed)
    if (realT) {
      beds.push({
        bed: b,
        isRealUser: true,
        playerId: realT.playerId,
        ticketId: realT.id,
        ticketCode: realT.ticketCode,
        nickname: realT.nickname,
        color: realT.color || '#e85d56',
        status: realT.status,
        condVi: realT.bodySystemLabel ? `Theo dõi: ${realT.bodySystemLabel} (Chờ KQ xét nghiệm)` : 'Bệnh nhân theo dõi đặc biệt (Chờ KQ XN)',
        condEn: realT.bodySystemLabel ? `Follow-up: ${realT.bodySystemLabel} (Awaiting Labs)` : 'Special Follow-up (Awaiting Labs)',
        hp: Number(store.wardBedHp[b] || 45),
        drinkReq,
        foodOrder,
      })
    } else {
      if (!store.wardBedHp[b]) store.wardBedHp[b] = 35 + ((b * 13) % 35)
      beds.push({
        bed: b,
        isRealUser: false,
        playerId: `npc-bed-${b}`,
        ticketId: '',
        ticketCode: '',
        nickname: npc.name,
        color: npc.color,
        status: 'inpatient_npc',
        condVi: npc.condVi,
        condEn: npc.condEn,
        hp: Number(store.wardBedHp[b] || 45),
        drinkReq,
        foodOrder,
      })
    }
  }
  return beds
}


function healWardBed(store, bedNum, amount = 30) {
  if (!store.wardBedHp || typeof store.wardBedHp !== 'object') store.wardBedHp = {}
  const cur = Number(store.wardBedHp[bedNum] || 45)
  const next = Math.min(100, cur + amount)
  if (next >= 100) {
    store.wardBedHp[bedNum] = 40
    return { prevHp: cur, newHp: 100, discharged: true }
  }
  store.wardBedHp[bedNum] = next
  return { prevHp: cur, newHp: next, discharged: false }
}

function assignFreeWardBed(store) {
  const used = new Set((store.tickets || []).filter((t) => t.inErWard && t.wardBed).map((t) => t.wardBed))
  for (let b = 1; b <= 10; b++) {
    if (!used.has(b)) return b
  }
  return 1
}

// --- MED SNACK DIRECT EBM (PubMedQA) READER + BUILT-IN BILINGUAL FALLBACK ---
const FALLBACK_EBM_CASES = [
  {
    id: 'ebm-fb-1', pmid: '27690714', specialty: 'Cấp Cứu · Hô Hấp',
    titleEn: 'Can EMS providers deliver appropriate tidal volumes in adult simulated patients using a pediatric bag-valve-mask?',
    titleVi: 'Nhân viên cấp cứu EMS có thể cung cấp thể tích khí lưu thông phù hợp ở bệnh nhân người lớn mô phỏng bằng bóng bóp mặt nạ cỡ trẻ em không?',
    bodyEn: 'INTRODUCTION: Emergency providers often hyperventilate patients with adult bag-valve-mask (BVM) devices. METHODS: 50 urban EMS providers ventilated an adult manikin using adult vs. pediatric BVM across 3 airway scenarios. RESULTS: Pediatric BVM significantly reduced excessive tidal volumes and peak airway pressures while still achieving adequate oxygenation range.',
    bodyVi: 'GIỚI THIỆU: Trong cấp cứu ngoại viện, bóp bóng người lớn thường dễ gây tăng thông khí quá mức. PHƯƠNG PHÁP: 50 nhân viên cấp cứu EMS thực hiện thông khí trên mô hình người lớn bằng bóng bóp cỡ người lớn và cỡ trẻ em qua 3 tình huống đường thở. KẾT QUẢ: Bóng bóp cỡ trẻ em giúp giảm đáng kể tình trạng bơm quá thể tích khí và áp lực đỉnh đường thở, đồng thời vẫn duy trì mức thông khí thích hợp.',
    verdict: 'yes',
    explanationVi: 'CÓ — Nghiên cứu cho thấy bóng bóp cỡ trẻ em giúp nhân viên EMS tránh bóp quá thể tích khí lưu thông (hyperventilation) ở người lớn trong khi vẫn đảm bảo thể tích khí phù hợp.',
    explanationEn: 'YES — Using a pediatric BVM helped EMS providers avoid excessive tidal volumes while staying within the lung-protective target range.',
  },
  {
    id: 'ebm-fb-2', pmid: '30221597', specialty: 'Tim Mạch',
    titleEn: 'Does routine aspirin use reduce first cardiovascular events in healthy adults without prior heart disease?',
    titleVi: 'Sử dụng Aspirin liều thấp hàng ngày có được khuyến cáo thường quy để phòng ngừa nhồi máu cơ tim tiên phát ở người lớn khỏe mạnh trên 60 tuổi không?',
    bodyEn: 'BACKGROUND: Low-dose aspirin prevents recurrent heart attacks, but its role in primary prevention among older healthy adults is debated. RESULTS: Large randomized trials (ASPREE, ARRIVE) showed minimal reduction in first cardiovascular events while significantly increasing major gastrointestinal and intracranial bleeding.',
    bodyVi: 'GIỚI THIỆU: Aspirin liều thấp giúp ngừa tái phát nhồi máu cơ tim, nhưng lợi ích ở người lớn tuổi hoàn toàn khỏe mạnh chưa từng bệnh tim vẫn gây tranh cãi. KẾT QUẢ: Các thử nghiệm ngẫu nhiên quy mô lớn (ASPREE, ARRIVE) ghi nhận lợi ích giảm biến cố tim mạch lần đầu rất nhỏ trong khi nguy cơ xuất huyết tiêu hóa và xuất huyết nội sọ tăng rõ rệt.',
    verdict: 'no',
    explanationVi: 'KHÔNG — Với người khỏe mạnh trên 60 tuổi chưa từng mắc bệnh tim mạch, nguy cơ xuất huyết do Aspirin vượt trội hơn lợi ích dự phòng tiên phát.',
    explanationEn: 'NO — In healthy adults over 60 without prior CVD, major bleeding risks outweigh the small primary prevention benefit.',
  },
  {
    id: 'ebm-fb-3', pmid: '29279934', specialty: 'Nội Tiết · Dinh Dưỡng',
    titleEn: 'Does vitamin D supplementation alone reliably prevent bone fractures in community-dwelling older adults?',
    titleVi: 'Chỉ bổ sung Vitamin D đơn độc có giúp phòng ngừa gãy xương rõ rệt ở người cao tuổi sống tại cộng đồng không?',
    bodyEn: 'METHODS: Meta-analysis of 33 randomized trials involving 51,145 community-dwelling older adults comparing vitamin D alone vs placebo. RESULTS: No statistically significant reduction in hip fractures or total fractures was found with vitamin D monotherapy compared with placebo in non-deficient individuals.',
    bodyVi: 'PHƯƠNG PHÁP: Phân tích gộp 33 thử nghiệm ngẫu nhiên trên 51.145 người cao tuổi sống tại cộng đồng so sánh dùng Vitamin D đơn độc với giả dược. KẾT QUẢ: Không thấy sự giảm có ý nghĩa thống kê về tỷ lệ gãy cổ xương đùi hoặc tổng số ca gãy xương ở nhóm không bị thiếu hụt Vitamin D nặng.',
    verdict: 'no',
    explanationVi: 'KHÔNG — Phân tích gộp trên 51.000 người cho thấy bổ sung Vitamin D đơn độc không làm giảm đáng kể nguy cơ gãy xương ở người cao tuổi khỏe mạnh không thiếu hụt.',
    explanationEn: 'NO — Meta-analysis of 51,000+ adults found no significant fracture reduction from vitamin D monotherapy in non-deficient community adults.',
  },
  {
    id: 'ebm-fb-4', pmid: '29501342', specialty: 'Tiêu Hóa · Ngoại Khoa',
    titleEn: 'Is antibiotic therapy alone non-inferior to appendectomy for uncomplicated acute appendicitis in all patients?',
    titleVi: 'Điều trị kháng sinh đơn thuần có thể thay thế hoàn toàn phẫu thuật cắt ruột thừa trong mọi trường hợp viêm ruột thừa cấp chưa biến chứng không?',
    bodyEn: 'RESULTS: In the APPAC & CODA trials, ~70% of patients with uncomplicated appendicitis avoided surgery at 1 year, but ~29-40% eventually required appendectomy within 1-5 years, especially if an appendicolith was present.',
    bodyVi: 'KẾT QUẢ: Trong các nghiên cứu APPAC và CODA, khoảng 70% bệnh nhân viêm ruột thừa chưa biến chứng tránh được mổ trong năm đầu, nhưng 29–40% vẫn phải phẫu thuật sau 1–5 năm, đặc biệt nếu có sỏi phân ruột thừa. Do đó kết luận tùy từng nhóm bệnh nhân và chưa chắc chắn thay thế hoàn toàn.',
    verdict: 'maybe',
    explanationVi: 'CHƯA RÕ — Kháng sinh là lựa chọn hợp lý ở một số ca chọn lọc, nhưng tỷ lệ tái phát cần mổ lại khoảng 30–40% (cao hơn nếu có sỏi phân) nên chưa thể thay thế hoàn toàn.',
    explanationEn: 'MAYBE — Antibiotics work for many selected uncomplicated cases, but 29–40% recur within 1–5 years (especially with an appendicolith), so surgery remains standard for many.',
  },
  {
    id: 'ebm-fb-5', pmid: '30112490', specialty: 'Thần Kinh · Giấc Ngủ',
    titleEn: 'Does Cognitive Behavioral Therapy for Insomnia (CBT-I) outperform sleeping pills for long-term chronic insomnia?',
    titleVi: 'Liệu pháp Nhận thức – Hành vi cho chứng mất ngủ (CBT-I) có mang lại hiệu quả lâu dài tốt hơn thuốc ngủ ở người mất ngủ mạn tính không?',
    bodyEn: 'METHODS: Systematic review comparing CBT-I vs benzodiazepines/Z-drugs over 6–12 months. RESULTS: CBT-I achieved equal short-term sleep latency improvement and significantly superior sustained remission at 6–12 months without dependence or rebound insomnia.',
    bodyVi: 'PHƯƠNG PHÁP: Tổng quan hệ thống so sánh CBT-I với nhóm thuốc ngủ (benzodiazepine/Z-drug) trong 6–12 tháng. KẾT QUẢ: CBT-I cho hiệu quả cải thiện giấc ngủ tương đương trong ngắn hạn và vượt trội rõ rệt về duy trì ổn định sau 6–12 tháng mà không gây lệ thuộc thuốc hay mất ngủ dội ngược.',
    verdict: 'yes',
    explanationVi: 'CÓ — CBT-I là lựa chọn đầu tay chuẩn y khoa cho mất ngủ mạn tính nhờ hiệu quả bền vững lâu dài và an toàn hơn thuốc ngủ.',
    explanationEn: 'YES — CBT-I is first-line therapy for chronic insomnia, delivering superior long-term remission without medication dependence.',
  },
]

function normalizeEbmVerdict(raw) {
  const v = String(raw || '').trim().toLowerCase()
  if (/^(yes|có|true|positive|1)$/.test(v) || v.startsWith('yes')) return 'yes'
  if (/^(no|không|false|negative|0)$/.test(v) || v.startsWith('no')) return 'no'
  return 'maybe'
}

const ebmCacheById = new Map()

function fetchEbmCaseForPlayer(completedIds = [], bedNum = 1) {
  const doneSet = new Set(Array.isArray(completedIds) ? completedIds : [])
  try {
    const db = getMedSnackDb()
    if (db) {
      // Grab up to 40 EBM / PubMedQA rows from Med Snack SQLite `cases` table!
      const rows = db.prepare(
        "SELECT id, type, pmid, meta, title, body, verdict, extra FROM cases WHERE lower(type) LIKE '%ebm%' OR lower(type) LIKE '%pubmed%' OR lower(verdict) IN ('yes','no','maybe') ORDER BY RANDOM() LIMIT 30"
      ).all()
      const picked = rows.find((r) => !doneSet.has(String(r.id))) || rows[0]
      if (picked && picked.body) {
        let extraObj = {}
        try { extraObj = picked.extra ? JSON.parse(picked.extra) : {} } catch {}
        const verdict = normalizeEbmVerdict(picked.verdict || extraObj.final_decision || extraObj.verdict)
        const item = {
          id: String(picked.id),
          pmid: String(picked.pmid || extraObj.pmid || ''),
          meta: String(picked.meta || extraObj.journal || 'PubMedQA · Med Snack'),
          titleEn: String(picked.title || extraObj.question || 'Clinical Evidence Question'),
          titleVi: String(extraObj.title_vi || extraObj.question_vi || picked.title || 'Câu hỏi Y học chứng cứ EBM'),
          bodyEn: String(picked.body || ''),
          bodyVi: String(extraObj.body_vi || picked.body || ''),
          verdict,
          explanationEn: String(extraObj.long_answer || extraObj.explanation || `Evidence verdict: ${verdict.toUpperCase()}.`),
          explanationVi: String(extraObj.explanation_vi || extraObj.long_answer || `Đáp án theo chứng cứ PubMedQA: ${verdict === 'yes' ? 'CÓ' : verdict === 'no' ? 'KHÔNG' : 'CHƯA RÕ'}.`),
          source: 'medsnack_sqlite',
        }
        ebmCacheById.set(item.id, item)
        return item
      }
    }
  } catch {}

  const fb = FALLBACK_EBM_CASES.find((c) => !doneSet.has(c.id)) || FALLBACK_EBM_CASES[(bedNum - 1) % FALLBACK_EBM_CASES.length]
  ebmCacheById.set(fb.id, fb)
  return { ...fb, meta: `PubMedQA · PMID ${fb.pmid}`, source: 'builtin_ebm' }
}

// --- SMART MUSE BATCH WAKE-UP CONTROLLER (ZERO-CREDIT IDLE!) ---
function computeMuseWakeStatus(store) {
  pruneEphemeral()
  const cfg = store.museWakeConfig && typeof store.museWakeConfig === 'object'
    ? store.museWakeConfig
    : { autoWake: true, minRoomsToWake: 3, lastWakeAt: null, wakeCount: 0, lastTriggerReason: '' }
  const pending = (store.tickets || []).filter((t) => {
    const st = getEffectiveStatus(t, activePlayers.has(t.playerId))
    if (t.aiPaused || store.aiPausedGlobal) return false
    if (st === 'waiting') return true
    if ((st === 'called' || st === 'in_consult') && countUnreadPatientMsgs(t) > 0) return true
    if (st === 'awaiting_labs' && t.notification === 'LAB_SUBMITTED') return true
    return false
  })
  const occupiedDepts = new Set(pending.map((t) => t.department || 'internal'))
  // [V26_1C_NO_AI_COMMENT] Continuous polling active — doctor is always on duty
  const threshold = 1
  const shouldWake = !store.aiPausedGlobal && pending.length >= 1
  return {
    autoWake: cfg.autoWake !== false,
    minRoomsToWake: threshold,
    pendingCount: pending.length,
    occupiedRoomsCount: occupiedDepts.size,
    shouldWake,
    lastWakeAt: cfg.lastWakeAt || null,
    wakeCount: Number(cfg.wakeCount || 0),
    lastTriggerReason: cfg.lastTriggerReason || '',
    pendingTickets: pending.map((t) => ({ ticket_id: t.id, ticket_no: t.ticketCode, department: t.department || 'internal', status: t.status, unread: countUnreadPatientMsgs(t) })),
  }
}

function triggerMuseWakeIfReady(store, forceReason = null) {
  if (!store.museWakeConfig || typeof store.museWakeConfig !== 'object') {
    store.museWakeConfig = { autoWake: true, minRoomsToWake: 3, lastWakeAt: null, wakeCount: 0, lastTriggerReason: '' }
  }
  const status = computeMuseWakeStatus(store)
  const cooldownOk = !status.lastWakeAt || (Date.now() - Date.parse(status.lastWakeAt)) > 25000
  const fire = Boolean(forceReason) || (status.autoWake && status.shouldWake && cooldownOk)
  if (!fire) return { triggered: false, status }

  const nowIso = new Date().toISOString()
  const reason = forceReason || `batch_ready_${status.pendingCount}_of_${status.minRoomsToWake}`
  store.museWakeConfig.lastWakeAt = nowIso
  store.museWakeConfig.wakeCount = Number(store.museWakeConfig.wakeCount || 0) + 1
  store.museWakeConfig.lastTriggerReason = reason

  const payload = {
    wake_id: `wake-${randomUUID().slice(0, 8)}`,
    ts: nowIso,
    reason,
    pending_count: status.pendingCount,
    min_rooms: status.minRoomsToWake,
    tickets: status.pendingTickets,
  }
  try { writeFileSync(wakeSignalFile, JSON.stringify(payload, null, 2)) } catch {}
  writeAudit({ actor: 'muse_wake', reason, pending_count: status.pendingCount, wake_id: payload.wake_id })

  const wakeUrl = String(process.env.MUSE_WAKE_URL || '').trim()
  if (wakeUrl) {
    fetch(wakeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    }).catch(() => {})
  }
  const wakeCmd = String(process.env.MUSE_WAKE_CMD || '').trim()
  if (wakeCmd) {
    exec(wakeCmd, { timeout: 15000 }, () => {})
  }
  return { triggered: true, payload, status: computeMuseWakeStatus(store) }
}

function normalizeStoredStatus(rawStatus) {
  const s = String(rawStatus || 'waiting').trim()
  const map = {
    WAITING: 'waiting', INVITED: 'called', IN_ROOM: 'in_consult',
    ADVISED_CLINIC: 'awaiting_labs', LAB_PENDING: 'awaiting_labs', LAB_DONE: 'report_ready',
    waiting: 'waiting', called: 'called', in_consult: 'in_consult',
    awaiting_labs: 'awaiting_labs', report_ready: 'report_ready', left: 'left', completed: 'completed',
  }
  return map[s] || 'waiting'
}

// [V26_1B2_CANONICAL_STATUS]
function getEffectiveStatus(ticket, isOnline) {
  const base = normalizeStoredStatus(ticket.status)
  if (['waiting', 'called', 'in_consult'].includes(base) && (!isOnline || Boolean(ticket?.leftAt))) return 'left'
  return base
}
function getCanonicalDoctorStatusV261B2(ticket) {
  pruneEphemeral()
  return getEffectiveStatus(ticket, Boolean(ticket && !ticket.leftAt && activePlayers.has(ticket.playerId)))
}

function computeHospitalProgress(store, onlineCount) {
  const xp = Number(store.hospitalXp || 0)
  // Auto-expand by online crowd OR community mission XP!
  const crowdLevel = onlineCount >= 16 ? 3 : onlineCount >= 8 ? 2 : 1
  const xpLevel = xp >= 300 ? 3 : xp >= 100 ? 2 : 1
  const level = Math.max(crowdLevel, xpLevel)
  const nextLevelXp = level === 1 ? 100 : level === 2 ? 300 : 600
  const halfWidth = 14.15
  return { level, xp, nextLevelXp, halfWidth, onlineCount }
}

function defaultAnalytics() {
  return {
    uniqueVisitorIds: [],
    totalSessions: 0,
    peakOnline: 0,
    dailyVisitors: {},
    firstVisitAt: null,
    lastVisitAt: null,
  }
}

function normalizeAnalytics(raw) {
  const a = raw && typeof raw === 'object' ? raw : {}
  const dailyVisitors = a.dailyVisitors && typeof a.dailyVisitors === 'object' ? a.dailyVisitors : {}
  return {
    uniqueVisitorIds: Array.isArray(a.uniqueVisitorIds) ? a.uniqueVisitorIds : [],
    totalSessions: Number(a.totalSessions || 0),
    peakOnline: Number(a.peakOnline || 0),
    dailyVisitors,
    visitLog: Array.isArray(a.visitLog) ? a.visitLog : [],
    firstVisitAt: a.firstVisitAt || null,
    lastVisitAt: a.lastVisitAt || null,
  }
}

function buildAnalyticsSummary(store) {
  pruneEphemeral()
  const a = normalizeAnalytics(store.analytics)
  const today = new Date().toISOString().slice(0, 10)
  const todayList = Array.isArray(a.dailyVisitors[today]) ? a.dailyVisitors[today] : []
  const currentOnline = Array.from(activePlayers.values()).filter((p) => p.role !== 'director' && p.role !== 'staff_doctor' && !p.isDoctor).length
  return {
    currentOnline,
    uniqueVisitors: a.uniqueVisitorIds.length,
    todayUnique: todayList.length,
    totalSessions: a.totalSessions,
    peakOnline: Math.max(a.peakOnline, currentOnline),
    totalTickets: Array.isArray(store.tickets) ? store.tickets.length : 0,
    firstVisitAt: a.firstVisitAt,
    lastVisitAt: a.lastVisitAt,
  }
}

function recordPlayerVisit(store, playerId, isNewSession) {
  if (!playerId) return false
  const a = normalizeAnalytics(store.analytics)
  const today = new Date().toISOString().slice(0, 10)
  const nowIso = new Date().toISOString()
  let changed = false

  if (!a.uniqueVisitorIds.includes(playerId)) {
    a.uniqueVisitorIds.push(playerId)
    if (a.uniqueVisitorIds.length > 50000) a.uniqueVisitorIds.shift()
    if (!a.firstVisitAt) a.firstVisitAt = nowIso
    changed = true
  }
  if (!Array.isArray(a.dailyVisitors[today])) a.dailyVisitors[today] = []
  if (!a.dailyVisitors[today].includes(playerId)) {
    a.dailyVisitors[today].push(playerId)
    changed = true
  }
  // Keep only last 30 days of daily visitor arrays
  const days = Object.keys(a.dailyVisitors).sort()
  if (days.length > 30) {
    for (const oldDay of days.slice(0, days.length - 30)) delete a.dailyVisitors[oldDay]
    changed = true
  }
  if (!Array.isArray(a.visitLog)) a.visitLog = []
  if (isNewSession) {
    a.totalSessions += 1
    a.lastVisitAt = nowIso
    a.visitLog.push({ at: nowIso, playerId })
    if (a.visitLog.length > 500) a.visitLog = a.visitLog.slice(-500)
    changed = true
  }
  const currentOnline = Array.from(activePlayers.values()).filter((p) => p.role !== 'director' && p.role !== 'staff_doctor' && !p.isDoctor).length
  if (currentOnline > a.peakOnline) {
    a.peakOnline = currentOnline
    changed = true
  }
  if (changed) store.analytics = a
  return changed
}

let lastGoodStoreCache = null

function defaultStoreShape() {
  return {
    nextTicketNum: 1,
    nowServing: 'A000',
    hospitalXp: 0,
    aiPausedGlobal: false,
    tickets: [],
    events: [],
    emailQueue: [],
    bannedIds: [],
    bannedIps: [],
    trollStrikes: {},
    pendingAlerts: {},
    playerProfiles: {},
    wardOrderSeeds: {},
    wardBedHp: {},
    dineInvites: [],
    restroomStalls: { 1: { dirty: false, by: '', cleanedAt: Date.now() }, 2: { dirty: false, by: '', cleanedAt: Date.now() }, lastDirtyEventAt: Date.now() },
    museWakeConfig: { autoWake: true, minRoomsToWake: 3, lastWakeAt: null, wakeCount: 0, lastTriggerReason: '' },
    chapelPrayers: [],
    customLayout: { version: 0, wingTransforms: {}, objectTransforms: {}, customBlocks: [], customDoors: [], customNpcs: [] },
    analytics: defaultAnalytics(),
  }
}

function readStore() {
  if (!existsSync(storeFile)) return defaultStoreShape()
  try {
    const parsed = JSON.parse(readFileSync(storeFile, 'utf8'))
    const base = defaultStoreShape()
    const tickets = Array.isArray(parsed?.tickets) ? parsed.tickets : []
    for (const t of tickets) t.status = normalizeStoredStatus(t.status)
    const merged = {
      ...base,
      ...parsed,
      nextTicketNum: Number(parsed?.nextTicketNum || 1),
      nowServing: String(parsed?.nowServing || 'A000'),
      hospitalXp: Number(parsed?.hospitalXp || 0),
      aiPausedGlobal: Boolean(parsed?.aiPausedGlobal),
      tickets,
      events: Array.isArray(parsed?.events) ? parsed.events : [],
      emailQueue: Array.isArray(parsed?.emailQueue) ? parsed.emailQueue : [],
      bannedIds: Array.isArray(parsed?.bannedIds) ? parsed.bannedIds : [],
      bannedIps: Array.isArray(parsed?.bannedIps) ? parsed.bannedIps : [],
      trollStrikes: parsed?.trollStrikes && typeof parsed.trollStrikes === 'object' ? parsed.trollStrikes : {},
      pendingAlerts: parsed?.pendingAlerts && typeof parsed.pendingAlerts === 'object' ? parsed.pendingAlerts : {},
      playerProfiles: parsed?.playerProfiles && typeof parsed.playerProfiles === 'object' ? parsed.playerProfiles : {},
      wardOrderSeeds: parsed?.wardOrderSeeds && typeof parsed.wardOrderSeeds === 'object' ? parsed.wardOrderSeeds : {},
      wardBedHp: parsed?.wardBedHp && typeof parsed.wardBedHp === 'object' ? parsed.wardBedHp : {},
      dineInvites: Array.isArray(parsed?.dineInvites) ? parsed.dineInvites : [],
      restroomStalls: parsed?.restroomStalls && typeof parsed.restroomStalls === 'object' ? parsed.restroomStalls : base.restroomStalls,
      museWakeConfig: parsed?.museWakeConfig && typeof parsed.museWakeConfig === 'object' ? parsed.museWakeConfig : base.museWakeConfig,
      chapelPrayers: Array.isArray(parsed?.chapelPrayers) ? parsed.chapelPrayers : [],
      customLayout: parsed?.customLayout && typeof parsed.customLayout === 'object' && Number(parsed.customLayout.schemaVersion || 0) >= 252
        ? { schemaVersion: 252, version: 0, wingTransforms: {}, objectTransforms: {}, customBlocks: [], customDoors: [], customNpcs: [], ...parsed.customLayout }
        : { schemaVersion: 252, version: Number(parsed?.customLayout?.version || 0) + 1, wingTransforms: {}, objectTransforms: {}, customBlocks: [], customDoors: [], customNpcs: Array.isArray(parsed?.customLayout?.customNpcs) ? parsed.customLayout.customNpcs : [] },
      analytics: normalizeAnalytics(parsed?.analytics),
    }
    lastGoodStoreCache = merged
    return merged
  } catch (err) {
    try {
      const corruptBackup = join(dataDir, `lobbymed_store.corrupt_${Date.now()}.json`)
      copyFileSync(storeFile, corruptBackup)
      console.error('[STORE CORRUPT] Preserved corrupt file at:', corruptBackup, err?.message)
    } catch {}
    if (lastGoodStoreCache) return structuredClone(lastGoodStoreCache)
    throw new Error('Store file corrupted — refusing to overwrite with empty store.')
  }
}

function writeStore(store) {
  mkdirSync(dataDir, { recursive: true })
  if (store.events.length > 500) store.events = store.events.slice(-500)
  if (store.emailQueue.length > 300) store.emailQueue = store.emailQueue.slice(-300)
  const tmpFile = `${storeFile}.tmp.${process.pid}.${Date.now()}`
  writeFileSync(tmpFile, JSON.stringify(store, null, 2))
  renameSync(tmpFile, storeFile)
  lastGoodStoreCache = store
}

function isBanned(store, playerId, ip) {
  if (playerId && store.bannedIds.includes(playerId)) return true
  if (ip && ip !== 'local' && ip !== '::1' && ip !== '127.0.0.1' && store.bannedIps.includes(ip)) return true
  return false
}

function banPlayer(store, playerId, ip) {
  if (playerId && !store.bannedIds.includes(playerId)) store.bannedIds.push(playerId)
  if (ip && ip !== 'local' && ip !== '::1' && ip !== '127.0.0.1' && !store.bannedIps.includes(ip)) store.bannedIps.push(ip)
  if (playerId) activePlayers.delete(playerId)
}

function pushEvent(store, type, ticket) {
  store.events.push({
    id: `evt-${randomUUID().slice(0, 8)}`,
    type,
    ticket_id: ticket.id,
    ticket_no: ticket.ticketCode,
    ts: new Date().toISOString(),
  })
}

function queueEmailPing(store, ticket, kind, note) {
  if (!ticket.email) return false
  store.emailQueue.unshift({
    id: `eml-${randomUUID().slice(0, 8)}`,
    ticket_id: ticket.id,
    ticket_no: ticket.ticketCode,
    kind,
    note,
    queued_at: new Date().toISOString(),
    sent: false,
  })
  return true
}

function writeAudit(entry) {
  try {
    mkdirSync(dataDir, { recursive: true })
    appendFileSync(auditFile, JSON.stringify({ ts: new Date().toISOString(), ...entry }) + '\n')
  } catch {}
}

const rateBuckets = new Map()
function checkRateLimit(ip, limit = 120, windowMs = 60000) {
  const now = Date.now()
  let b = rateBuckets.get(ip)
  if (!b || now > b.resetAt) {
    b = { count: 0, resetAt: now + windowMs }
    rateBuckets.set(ip, b)
  }
  b.count += 1
  return b.count <= limit
}

function countUnreadPatientMsgs(ticket) {
  const msgs = Array.isArray(ticket.messages) ? ticket.messages : []
  let count = 0
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (msgs[i].role === 'patient') count += 1
    else if (msgs[i].screeningAuto || msgs[i].role === 'system') continue
    else break
  }
  return count
}

function isDoctorDeskBusy(store, excludeTicketId = '') {
  pruneEphemeral()
  return store.tickets.some((t) => {
    if (t.id === excludeTicketId) return false
    if (t.sideChair) return false
    const online = activePlayers.has(t.playerId)
    return online && (t.status === 'in_consult' || t.status === 'called')
  })
}

function getOccupiedSideChairs(store) {
  const chairs = { 1: null, 2: null, 3: null }
  for (const t of store.tickets) {
    if (t.sideChair === 1 || t.sideChair === 2 || t.sideChair === 3) {
      chairs[t.sideChair] = {
        id: t.id,
        ticketCode: t.ticketCode,
        nickname: t.nickname,
        color: t.color,
        reason: t.sideChairReason || 'timeout_3m',
        unreadCount: countUnreadPatientMsgs(t),
      }
    }
  }
  return chairs
}

function findFreeSideChair(store) {
  const occ = getOccupiedSideChairs(store)
  for (const slot of [1, 2, 3]) {
    if (!occ[slot]) return slot
  }
  return null
}

function startTurnTimer(ticket, ms = TURN_DURATION_MS) {
  const now = Date.now()
  ticket.lastDoctorMessageAt = new Date(now).toISOString()
  ticket.turnDeadlineAt = new Date(now + ms).toISOString()
  ticket.pingedAt = null
}

function clearTurnTimer(ticket) {
  ticket.turnDeadlineAt = null
  ticket.pingedAt = null
}

function computeTurnTimer(ticket) {
  const deadlineMs = ticket.turnDeadlineAt ? Date.parse(ticket.turnDeadlineAt) : 0
  if (!deadlineMs || ticket.sideChair) {
    return { turn_deadline_at: null, seconds_remaining: null, overdue_seconds: 0, is_overdue_3m: false }
  }
  const diffSec = Math.round((deadlineMs - Date.now()) / 1000)
  return {
    turn_deadline_at: ticket.turnDeadlineAt,
    seconds_remaining: Math.max(0, diffSec),
    overdue_seconds: diffSec < 0 ? Math.abs(diffSec) : 0,
    is_overdue_3m: diffSec <= 0,
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(data))
}

async function readBody(req, maxBytes = 24 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > maxBytes) {
        reject(new Error('Payload too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8').trim()
        resolve(text ? JSON.parse(text) : {})
      } catch {
        resolve({})
      }
    })
    req.on('error', reject)
  })
}

function safeTokenEqual(a, b) {
  const ba = Buffer.from(String(a || ''))
  const bb = Buffer.from(String(b || ''))
  if (ba.length === 0 || ba.length !== bb.length) return false
  return timingSafeEqual(ba, bb)
}

// --- STAFF AUTHENTICATION (ADMIN & DOCTORS · SCRYPT HASHED) ---
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000
const authSessions = new Map()

function loadPersistedSessions() {
  if (!existsSync(sessionsFile)) return
  try {
    const raw = JSON.parse(readFileSync(sessionsFile, 'utf8'))
    const now = Date.now()
    if (Array.isArray(raw)) {
      for (const s of raw) {
        if (s?.token && s?.userId && Number(s.expiresAt || 0) > now) {
          authSessions.set(s.token, { userId: s.userId, expiresAt: Number(s.expiresAt) })
        }
      }
    }
  } catch {}
}
function savePersistedSessions() {
  try {
    mkdirSync(dataDir, { recursive: true })
    const now = Date.now()
    const list = []
    for (const [token, s] of authSessions.entries()) {
      if (s.expiresAt > now) list.push({ token, userId: s.userId, expiresAt: s.expiresAt })
      else authSessions.delete(token)
    }
    writeFileSync(sessionsFile, JSON.stringify(list, null, 2))
  } catch {}
}
loadPersistedSessions()

function readUsers() {
  if (!existsSync(usersFile)) return []
  try {
    const parsed = JSON.parse(readFileSync(usersFile, 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}
function writeUsers(users) {
  mkdirSync(dataDir, { recursive: true })
  writeFileSync(usersFile, JSON.stringify(users, null, 2))
}
function hashPassword(password, saltHex = null) {
  const salt = saltHex || randomBytes(16).toString('hex')
  const hash = scryptSync(String(password), salt, 64).toString('hex')
  return { salt, hash }
}
function ensureEnvAdminUser() {
  const uName = String(process.env.ADMIN_USERNAME || '').trim().toLowerCase()
  const uPass = String(process.env.ADMIN_PASSWORD || '')
  if (!uName || uPass.length < 6) return
  const users = readUsers()
  if (users.some((u) => u.role === 'admin' && u.active !== false)) return
  const { salt, hash } = hashPassword(uPass)
  users.push({
    id: 'usr-admin-env',
    username: uName,
    role: 'admin',
    displayName: String(process.env.ADMIN_DISPLAY_NAME || 'Boss Sunny').trim().slice(0, 30),
    deskId: 'desk-1',
    active: true,
    doctorXp: 0,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  })
  writeUsers(users)
}
ensureEnvAdminUser()

function verifyPassword(password, user) {
  if (!user?.passwordSalt || !user?.passwordHash) return false
  const { hash } = hashPassword(password, user.passwordSalt)
  return safeTokenEqual(hash, user.passwordHash)
}
function sanitizeUser(u) {
  if (!u) return null
  return {
    id: u.id,
    username: u.username,
    role: u.role === 'admin' ? 'admin' : 'doctor',
    displayName: u.displayName || u.username,
    deskId: u.deskId || 'desk-1',
    active: u.active !== false,
    doctorXp: Number(u.doctorXp || 0),
    createdAt: u.createdAt || null,
  }
}
function createSessionForUser(userId) {
  const token = randomBytes(32).toString('hex')
  authSessions.set(token, { userId, expiresAt: Date.now() + SESSION_TTL_MS })
  savePersistedSessions()
  return token
}
function extractAuthToken(req, urlObj) {
  const auth = String(req.headers['authorization'] || '').trim()
  if (auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim()
  const hdr = String(req.headers['x-auth-token'] || '').trim()
  if (hdr) return hdr
  const qTok = String(urlObj?.searchParams?.get('token') || '').trim()
  if (qTok) return qTok
  return ''
}
function getSessionUser(req, urlObj) {
  const tok = extractAuthToken(req, urlObj)
  if (!tok) return null
  const sess = authSessions.get(tok)
  if (!sess) return null
  if (Date.now() > sess.expiresAt) {
    authSessions.delete(tok)
    savePersistedSessions()
    return null
  }
  const users = readUsers()
  const u = users.find((x) => x.id === sess.userId && x.active !== false)
  if (!u) return null
  return u
}
function getAuthorizedStaff(req, urlObj) {
  const sessUser = getSessionUser(req, urlObj)
  if (sessUser) return sanitizeUser(sessUser)
  const headerKey = String(req.headers['x-muse-key'] || '').trim()
  const queryKey = String(urlObj.searchParams.get('key') || '').trim()
  if (safeTokenEqual(headerKey, MUSE_KEY) || safeTokenEqual(queryKey, MUSE_KEY)) {
    return { id: 'dir-chief-001', username: 'admin', role: 'admin', displayName: 'Viện Trưởng', deskId: 'desk-1', active: true, doctorXp: 0 }
  }
  return null
}
function isMuseAuthorized(req, urlObj) {
  return Boolean(getAuthorizedStaff(req, urlObj))
}

function isDoctorBearerAuthorized(req) {
  const expected = getDoctorToken()
  if (!expected) return false
  const auth = String(req.headers['authorization'] || '').trim()
  if (!auth.toLowerCase().startsWith('bearer ')) return false
  return safeTokenEqual(auth.slice(7).trim(), expected)
}

function signLabToken(ticketId, fileName, ttlSeconds = 600) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds
  const payload = `${ticketId}:${fileName}:${exp}`
  const sig = createHmac('sha256', SIGNING_SECRET).update(payload).digest('hex').slice(0, 32)
  return Buffer.from(`${payload}:${sig}`).toString('base64url')
}

function verifyLabToken(token) {
  try {
    const raw = Buffer.from(String(token || ''), 'base64url').toString('utf8')
    const [ticketId, fileName, expStr, sig] = raw.split(':')
    const exp = Number(expStr)
    if (!ticketId || !fileName || !exp || Date.now() / 1000 > exp) return null
    const expectedSig = createHmac('sha256', SIGNING_SECRET).update(`${ticketId}:${fileName}:${exp}`).digest('hex').slice(0, 32)
    if (!safeTokenEqual(sig, expectedSig)) return null
    return { ticketId, fileName, exp }
  } catch {
    return null
  }
}

// --- MED SNACK ARCHIVE (PRIVATE DRAFT FOR ruby.drippy3d@gmail.com) ---
function archiveCaseToMedSnack(ticket, freeSummary, fullBreakdown) {
  try {
    mkdirSync(MED_SNACK_ARCHIVE_DIR, { recursive: true })
    const caseSlug = `case_${ticket.ticketCode.toLowerCase()}_${ticket.id}`
    const caseDir = join(MED_SNACK_ARCHIVE_DIR, caseSlug)
    mkdirSync(caseDir, { recursive: true })

    const consent = Boolean(ticket.labSubmission?.researchConsent)
    if (!consent) return { ok: false, skipped: 'no_consent' }
    const redactPii = (str) => {
      let s = String(str || '')
      s = s.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]')
      s = s.replace(/(?:\+?\d[\d\s.-]{7,}\d)/g, '[REDACTED_PHONE]')
      if (ticket.nickname && ticket.nickname.length >= 2) {
        const esc = ticket.nickname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        s = s.replace(new RegExp(esc, 'gi'), '[PATIENT]')
      }
      return s
    }
    const archivedFiles = []
    const srcFiles = Array.isArray(ticket.labSubmission?.files) ? ticket.labSubmission.files : []
    srcFiles.forEach((f, idx) => {
      const srcPath = join(uploadDir, basename(f.fileName))
      if (!existsSync(srcPath)) return
      const ext = extname(f.fileName).toLowerCase() || '.png'
      const anonName = `${caseSlug}_lab_${idx + 1}${ext}`
      copyFileSync(srcPath, join(caseDir, anonName))
      archivedFiles.push({ file: anonName, redacted_verified: false })
    })

    const anonymizedChat = (ticket.messages || []).map((m) => ({
      role: m.role,
      kind: m.kind || 'reply',
      text: redactPii(m.text),
      ts: m.at,
    }))

    const record = {
      case_id: caseSlug,
      ticket_code: ticket.ticketCode,
      visibility: 'private_draft',
      owner_email: PRIVATE_ARCHIVE_OWNER,
      published: false,
      redacted_reviewed: false,
      patient_consent: consent,
      archived_at: new Date().toISOString(),
      demographics: {
        age: ticket.intake?.age ?? null,
        birth_year: ticket.intake?.birth_year ?? null,
        language: ticket.language || 'en',
      },
      clinical_data: {
        raw_symptom: redactPii(ticket.symptoms),
        normalized_terms: ticket.normalizedTerms || [],
        qa_conversation: anonymizedChat,
        preliminary_dx: ticket.clinicAdvice?.possibilities || '',
        urgency: ticket.clinicAdvice?.urgency || 'routine',
        suggested_tests: ticket.clinicAdvice?.suggestedTestsList || [],
        bandage_zone: ticket.bandageZone || 'none',
        lab_notes: ticket.labSubmission?.notes || '',
        lab_files: archivedFiles,
        free_summary: freeSummary,
        full_breakdown: fullBreakdown || '',
      },
    }

    writeFileSync(join(caseDir, 'record_anonymized.json'), JSON.stringify(record, null, 2))

    const escH = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    const reportHtml = `<!doctype html><html><head><meta charset="utf-8"><title>Clinical Report ${escH(ticket.ticketCode)}</title>
<style>body{font-family:-apple-system,Inter,sans-serif;max-width:760px;margin:28px auto;padding:24px;color:#1f1a17;line-height:1.55}
.tag{display:inline-block;padding:3px 10px;border-radius:999px;background:#eef9f7;color:#1d4e4a;font-weight:700;font-size:12px}
.box{background:#faf7f2;border:1px solid #e5ddd0;border-radius:12px;padding:14px;margin:12px 0;white-space:pre-wrap}
@media print{.no-print{display:none}}</style></head><body>
<div class="no-print" style="margin-bottom:14px;"><button onclick="window.print()">Print / Save PDF</button></div>
<h2>Clinical Lab Analysis Report · ${escH(ticket.ticketCode)}</h2>
<div class="tag">Private Draft · Owner: ${PRIVATE_ARCHIVE_OWNER} · Consent: ${consent ? 'YES' : 'PENDING'}</div>
<h3>Patient Profile (Anonymized)</h3>
<p>Age: ${record.demographics.age ?? 'N/A'} · Language: ${escH(record.demographics.language)}</p>
<h3>Preliminary Assessment</h3><div class="box">${escH(record.clinical_data.preliminary_dx || 'N/A')}</div>
<h3>Free Snapshot</h3><div class="box">${escH(freeSummary)}</div>
<h3>Full Biomarker Breakdown</h3><div class="box">${escH(fullBreakdown || 'Not added yet')}</div>
</body></html>`
    writeFileSync(join(caseDir, 'report.html'), reportHtml)

    const indexPath = join(MED_SNACK_ARCHIVE_DIR, 'cases_index.json')
    let indexList = []
    if (existsSync(indexPath)) {
      try { indexList = JSON.parse(readFileSync(indexPath, 'utf8')) } catch {}
    }
    if (!Array.isArray(indexList)) indexList = []
    indexList = indexList.filter((x) => x.case_id !== caseSlug)
    indexList.unshift({
      case_id: caseSlug,
      ticket_code: ticket.ticketCode,
      visibility: 'private_draft',
      owner_email: PRIVATE_ARCHIVE_OWNER,
      published: false,
      redacted_reviewed: false,
      patient_consent: consent,
      age: record.demographics.age,
      language: record.demographics.language,
      raw_symptom: ticket.symptoms.slice(0, 140),
      preliminary_dx: record.clinical_data.preliminary_dx.slice(0, 160),
      lab_file_count: archivedFiles.length,
      archived_at: record.archived_at,
    })
    writeFileSync(indexPath, JSON.stringify(indexList, null, 2))

    const aiLine = {
      case_id: caseSlug,
      consent,
      published: false,
      age: record.demographics.age,
      language: record.demographics.language,
      raw_symptom: record.clinical_data.raw_symptom,
      normalized_terms: record.clinical_data.normalized_terms,
      qa_conversation: anonymizedChat.map((m) => ({ role: m.role, text: m.text })),
      preliminary_dx: record.clinical_data.preliminary_dx,
      suggested_tests: record.clinical_data.suggested_tests,
      lab_notes: record.clinical_data.lab_notes,
      lab_files: archivedFiles.map((f) => f.file),
      final_explanation: fullBreakdown || freeSummary,
      archived_at: record.archived_at,
    }
    appendFileSync(join(MED_SNACK_ARCHIVE_DIR, 'ai_dataset.jsonl'), JSON.stringify(aiLine) + '\n')
    return { ok: true, case_id: caseSlug, dir: caseDir, consent }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Archive failed' }
  }
}

// --- MED SNACK KNOWLEDGE BRIDGE (0đ) ---
const SLANG_RULES = [
  [/\b(?:bleed(?:ing)?|blood)\b[^,.;]{0,24}\b(?:poo\s*poo|poop(?:ing)?|stool|toilet|bowel|butt|anus)\b/gi, 'rectal bleeding, hematochezia, hemorrhoids, anal fissure'],
  [/\b(?:poo\s*poo|poop(?:ing)?)\b[^,.;]{0,24}\b(?:bleed(?:ing)?|blood)\b/gi, 'rectal bleeding, hematochezia, hemorrhoids, anal fissure'],
  [/\b(?:hurt|burn|pain)[^,.;]{0,20}\b(?:pee|peeing|urinate|urinating)\b/gi, 'dysuria, urinary tract infection'],
  [/\b(?:pee|peeing)\b[^,.;]{0,20}\b(?:blood|red)\b/gi, 'hematuria'],
  [/\b(?:throw(?:ing)?\s*up|puk(?:e|ing))\b/gi, 'vomiting, nausea'],
  [/\b(?:tummy|belly|stomach)\s*(?:ache|hurts?|pain)\b/gi, 'abdominal pain'],
  [/\b(?:can'?t\s*breathe|hard\s*to\s*breathe|out\s*of\s*breath)\b/gi, 'dyspnea, shortness of breath'],
  [/\b(?:spinning|room\s*spinning)\b/gi, 'vertigo, dizziness'],
  [/\b(?:black\s*poop|dark\s*tarry\s*stool)\b/gi, 'melena, gastrointestinal bleeding'],
  [/\b(?:runny\s*poop|watery\s*poop|loose\s*stool)\b/gi, 'diarrhea'],
]

function normalizeColloquialFallback(raw) {
  let out = String(raw || '').trim()
  let changed = false
  for (const [rx, clinical] of SLANG_RULES) {
    if (rx.test(out)) {
      out = out.replace(rx, clinical)
      changed = true
    }
  }
  return { query: out, slangNormalized: changed }
}

async function queryMedSnackSymptoms(keywords) {
  const { query, slangNormalized } = normalizeColloquialFallback(keywords)
  if (!query) return { terms: [], lessons: [], cases: [], normalizedQuery: '', slangNormalized: false }
  try {
    const res = await fetch(`${MED_SNACK_URL}/api/med/symptoms?q=${encodeURIComponent(query)}&lang=en`, { signal: AbortSignal.timeout(6000) })
    if (!res.ok) return { terms: [], lessons: [], cases: [], normalizedQuery: query, slangNormalized, offline: true }
    const data = await res.json()
    return {
      terms: Array.isArray(data?.terms) ? data.terms : [],
      lessons: Array.isArray(data?.lessons) ? data.lessons : [],
      cases: Array.isArray(data?.cases) ? data.cases : [],
      normalizedQuery: query,
      slangNormalized,
    }
  } catch {
    return { terms: [], lessons: [], cases: [], normalizedQuery: query, slangNormalized, offline: true }
  }
}

async function fetchMedSnackLessonFull(lessonId) {
  const id = String(lessonId || '').trim()
  if (!id) return { ok: false, error: 'Missing lesson ID' }
  try {
    const db = getMedSnackDb()
    if (db) {
      const row = db.prepare('SELECT id, title, system, source, body FROM lessons WHERE id = ?').get(id)
      if (row && String(row.body || '').trim()) {
        return { ok: true, lesson: { id: row.id, title: row.title, system: row.system, source: row.source, body: String(row.body) } }
      }
    }
  } catch {}

  const endpoints = [
    `${MED_SNACK_URL}/api/med/lessons/${encodeURIComponent(id)}?lang=en`,
    `${MED_SNACK_URL}/api/med/lesson/${encodeURIComponent(id)}?lang=en`,
  ]
  let lastErr = 'Med Snack backend unreachable'
  for (const url of endpoints) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
      if (!res.ok) { lastErr = `HTTP ${res.status}`; continue }
      const raw = await res.json()
      const unwrapped = raw?.lesson?.lesson || raw?.lesson || raw
      if (unwrapped && String(unwrapped.body || '').trim()) {
        return { ok: true, lesson: { id: unwrapped.id || id, title: unwrapped.title || '', system: unwrapped.system || '', source: unwrapped.source || '', body: String(unwrapped.body) } }
      }
      lastErr = 'Lesson payload missing body'
    } catch (e) {
      lastErr = e instanceof Error ? e.message : 'Fetch error'
    }
  }
  return { ok: false, error: lastErr }
}

function parseArticleSections(bodyText) {
  const raw = String(bodyText || '').trim()
  if (!raw) return null
  const buckets = { etiology: [], history_physical: [], evaluation: [], differential: [], red_flags: [], treatment_overview: [] }
  const introFallback = []
  for (const chunk of raw.split(/\n(?=##\s+)/)) {
    const trimmed = chunk.trim()
    if (!trimmed) continue
    const nl = trimmed.indexOf('\n')
    const heading = (nl >= 0 ? trimmed.slice(0, nl) : trimmed).replace(/^##\s*/, '').trim().toLowerCase()
    const content = (nl >= 0 ? trimmed.slice(nl + 1) : trimmed).replace(/\s+/g, ' ').trim()
    if (!content) continue
    if (/etiology|cause|pathophysiology|epidemiology|risk factor/.test(heading)) buckets.etiology.push(content)
    else if (/history|physical|presentation|clinical|symptom|sign|finding/.test(heading)) buckets.history_physical.push(content)
    else if (/evaluation|diagnos|workup|test|lab|imaging|exam|screening/.test(heading)) buckets.evaluation.push(content)
    else if (/differential/.test(heading)) buckets.differential.push(content)
    else if (/complication|red flag|warning|emergency|prognosis|pearl|deterrence/.test(heading)) buckets.red_flags.push(content)
    else if (/treatment|management|therapy|intervention|prevention/.test(heading)) buckets.treatment_overview.push(content)
    else introFallback.push(content)
  }
  const cap = (arr, limit = 1400) => {
    const joined = arr.join(' ').trim()
    if (!joined) return null
    return joined.length > limit ? joined.slice(0, limit) + '…' : joined
  }
  const sections = {
    etiology: cap(buckets.etiology),
    history_physical: cap(buckets.history_physical),
    evaluation: cap(buckets.evaluation),
    differential: cap(buckets.differential),
    red_flags: cap(buckets.red_flags),
    treatment_overview: cap(buckets.treatment_overview),
  }
  if (!Object.values(sections).some(Boolean) && introFallback.length > 0) {
    sections.history_physical = cap(introFallback, 1800)
  }
  return sections
}

function extractDigestFromSections(sections, fallbackSnippet) {
  if (!sections) return fallbackSnippet || ''
  const parts = []
  if (sections.history_physical) parts.push(`History/Physical: ${sections.history_physical.slice(0, 220)}`)
  if (sections.differential) parts.push(`Differential: ${sections.differential.slice(0, 180)}`)
  if (sections.evaluation) parts.push(`Evaluation: ${sections.evaluation.slice(0, 180)}`)
  if (sections.etiology && parts.length < 2) parts.push(`Etiology: ${sections.etiology.slice(0, 180)}`)
  return parts.length > 0 ? parts.join('\n') : (fallbackSnippet || '')
}

async function runFullScan(rawQuery) {
  const search = await queryMedSnackSymptoms(rawQuery)
  if (search.offline) {
    return { offline: true, normalizedQuery: search.normalizedQuery, slangNormalized: search.slangNormalized, breadth: { total: 0, by_specialty: {} }, warning: 'Med Snack (:8788) is offline.', keywords: [], articles: [] }
  }
  const lessons = search.lessons || []
  const bySpecialty = {}
  for (const l of lessons) {
    const spec = l.system || 'General Medicine'
    bySpecialty[spec] = (bySpecialty[spec] || 0) + 1
  }
  const specCount = Object.keys(bySpecialty).length
  const warning =
    specCount >= 3
      ? 'Broad multi-specialty differential — ask location, duration, and red-flag questions first.'
      : lessons.length > 0
        ? 'Focused differential — ask targeted distinguishing questions across the top candidates.'
        : 'No strong match found — try standard English clinical keywords.'

  const topSix = lessons.slice(0, 6)
  const fullResults = await Promise.all(topSix.map((l) => fetchMedSnackLessonFull(l.id)))
  const articles = topSix.map((l, i) => {
    const res = fullResults[i]
    const sections = res?.ok ? parseArticleSections(res.lesson.body) : null
    return {
      id: l.id,
      title: l.title,
      score: l.matchRatio,
      specialty: l.system || 'General Medicine',
      excerpt: l.snippet || '',
      digest: extractDigestFromSections(sections, l.snippet),
      sections,
      full_text_error: res?.ok ? null : (res?.error || 'Full text unavailable'),
    }
  })

  return { offline: false, normalizedQuery: search.normalizedQuery, slangNormalized: search.slangNormalized, breadth: { total: lessons.length, by_specialty: bySpecialty }, warning, keywords: search.terms || [], articles }
}

function detectLanguage(text) {
  return /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(String(text || '')) ? 'vi' : 'en'
}

function buildEmailSequences(ticket, freeSummary, fullBreakdown, paypalUrl) {
  const price = '$1.99'
  const payLink = paypalUrl || 'https://www.paypal.com/ncp/payment/YOUR_PAYPAL_BUSINESS_LINK'
  const email1FreeUpsell = [
    `Subject: [LobbyMed #${ticket.ticketCode}] Your Lab Snapshot is Ready`,
    '', `Hi ${ticket.nickname},`, '',
    `Thank you for dropping off your real lab results at LobbyMed.`,
    `Most clinic visits only give you 5 minutes — leaving you with a page full of numbers you don't fully understand.`, '',
    `--- YOUR FREE LAB SNAPSHOT ---`, freeSummary, '',
    `Want the complete line-by-line breakdown explaining every single biomarker on your sheet (what's high/low, what it means in plain English, and 5 smart questions to ask your real doctor)?`, '',
    `Unlock Your Full Biomarker Guide (${price} via PayPal): ${payLink}`,
    `(Reply to this email with your PayPal receipt or transaction ID and I'll send the full report right over.)`, '',
    `Disclaimer: LobbyMed is an educational simulation & lab literacy tool. Always rely on your real physician's clinical diagnosis.`,
  ].join('\n')

  const email2BuyerSequence = [
    `Subject: [Unlocked] Your Full Line-by-Line Lab Report (#${ticket.ticketCode}) + Our Story`,
    '', `Hi ${ticket.nickname},`, '',
    `Thank you for supporting LobbyMed. Here is your complete line-by-line biomarker guide:`, '',
    fullBreakdown || '(Paste full biomarker breakdown here)', '', '---',
    `A quick personal note behind LobbyMed:`,
    `I built this tiny virtual clinic because I realized how overwhelming medical jargon feels — both for patients holding lab sheets and for people trying to learn how the human body works.`, '',
    `Behind the scenes, LobbyMed is powered by a growing community of medical students & curious learners using Med Snack — a free, open medical study platform with 11,000+ peer-reviewed guides, 3D organs, and clinical cases.`,
    `Explore Med Snack: ${MED_SNACK_PUBLIC_URL}`, '', `Wishing you great health,`, `Chief Director · LobbyMed`,
  ].join('\n')

  const email3NonBuyerSequence = [
    `Subject: Checking in on #${ticket.ticketCode} — why I built this tiny online hospital`,
    '', `Hi ${ticket.nickname},`, '',
    `Hope you're feeling better since stopping by LobbyMed. No pressure at all about the ${price} full breakdown — I just wanted to share a quick story.`, '',
    `I built LobbyMed because going to a real clinic can feel lonely and rushed, and most people never get taught how to read their own body's signals.`,
    `If you're curious to learn medicine at your own pace (100% free), we also run a medical learning community called Med Snack with 11,000+ peer-reviewed medical guides, interactive 3D organs, and real clinical cases:`,
    `${MED_SNACK_PUBLIC_URL}`, '', `Warmly,`, `Chief Director · LobbyMed`,
  ].join('\n')

  return { email1FreeUpsell, email2BuyerSequence, email3NonBuyerSequence }
}

const server = createServer(async (req, res) => {
  const clientIp = String((process.env.TRUST_PROXY === '1' ? req.headers['x-forwarded-for'] : '') || req.socket?.remoteAddress || 'local').split(',')[0].trim()
  try {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    const path = urlObj.pathname

    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }

    if (path === '/api/health' && req.method === 'GET') {
      const store = readStore()
      return sendJson(res, 200, { ok: true, app: 'LobbyMed', nowServing: getActiveNowServing(store), totalTickets: store.tickets.length, medSnackSqliteReady: Boolean(getMedSnackDb()) })
    }

    // --- STAFF AUTH ROUTES (/api/auth/*) ---
    if (path === '/api/auth/status' && req.method === 'GET') {
      const users = readUsers()
      const hasAdmin = users.some((u) => u.role === 'admin' && u.active !== false)
      const staff = getAuthorizedStaff(req, urlObj)
      return sendJson(res, 200, { ok: true, needsSetup: !hasAdmin, authenticated: Boolean(staff), user: staff })
    }

    if (path === '/api/auth/setup' && req.method === 'POST') {
      ensureEnvAdminUser()
      const users = readUsers()
      if (users.some((u) => u.role === 'admin' && u.active !== false)) {
        return sendJson(res, 409, { error: 'Tài khoản Viện Trưởng (Admin) đã tồn tại. Vui lòng đăng nhập.' })
      }
      const body = await readBody(req)
      const suppliedKey = String(body.setupKey || req.headers['x-muse-key'] || '').trim()
      if (!safeTokenEqual(suppliedKey, MUSE_KEY)) {
        return sendJson(res, 403, { error: 'Cần đúng Mã Bí Mật Chủ Sở Hữu (MUSE_KEY) để khởi tạo Admin.' })
      }
      const username = String(body.username || '').trim().toLowerCase()
      const password = String(body.password || '')
      const displayName = String(body.displayName || 'Viện Trưởng').trim().slice(0, 30)
      if (!/^[a-z0-9._-]{3,24}$/.test(username)) {
        return sendJson(res, 400, { error: 'Tên đăng nhập gồm 3–24 ký tự (chữ thường, số, ., _, -).' })
      }
      if (password.length < 6) {
        return sendJson(res, 400, { error: 'Mật khẩu cần tối thiểu 6 ký tự.' })
      }
      const { salt, hash } = hashPassword(password)
      const adminUser = {
        id: 'usr-' + randomUUID().slice(0, 8),
        username,
        role: 'admin',
        displayName,
        deskId: 'desk-1',
        active: true,
        doctorXp: 0,
        passwordSalt: salt,
        passwordHash: hash,
        createdAt: new Date().toISOString(),
      }
      users.push(adminUser)
      writeUsers(users)
      const token = createSessionForUser(adminUser.id)
      writeAudit({ actor: 'auth_setup', username, role: 'admin', status_code: 201, ip: clientIp })
      return sendJson(res, 201, { ok: true, token, user: sanitizeUser(adminUser) })
    }

    if (path === '/api/auth/login' && req.method === 'POST') {
      if (!checkRateLimit('login:' + clientIp, 30, 60000)) {
        return sendJson(res, 429, { error: 'Thử đăng nhập quá nhiều lần. Vui lòng đợi 1 phút.' })
      }
      const body = await readBody(req)
      const username = String(body.username || '').trim().toLowerCase()
      const password = String(body.password || '')
      const users = readUsers()
      const u = users.find((x) => x.username === username)
      if (!u || !verifyPassword(password, u)) {
        return sendJson(res, 401, { error: 'Sai tên đăng nhập hoặc mật khẩu.' })
      }
      if (u.active === false) {
        return sendJson(res, 403, { error: 'Tài khoản này đã bị tạm khóa bởi Viện Trưởng.' })
      }
      const token = createSessionForUser(u.id)
      writeAudit({ actor: 'auth_login', username: u.username, role: u.role, status_code: 200, ip: clientIp })
      return sendJson(res, 200, { ok: true, token, user: sanitizeUser(u) })
    }

    if (path === '/api/auth/logout' && req.method === 'POST') {
      const tok = extractAuthToken(req, urlObj)
      if (tok) {
        authSessions.delete(tok)
        savePersistedSessions()
      }
      const body = await readBody(req)
      if (body?.playerId) activePlayers.delete(String(body.playerId).trim())
      return sendJson(res, 200, { ok: true })
    }

    if (path === '/api/auth/profile' && req.method === 'POST') {
      const sessUser = getSessionUser(req, urlObj)
      const body = await readBody(req)
      const newName = String(body.displayName || '').trim().slice(0, 30)
      if (newName.length < 2) {
        return sendJson(res, 400, { error: 'Tên hiển thị cần ít nhất 2 ký tự.' })
      }
      if (sessUser) {
        const users = readUsers()
        const target = users.find((x) => x.id === sessUser.id)
        if (!target) return sendJson(res, 404, { error: 'Không tìm thấy tài khoản.' })
        target.displayName = newName
        writeUsers(users)
        return sendJson(res, 200, { ok: true, user: sanitizeUser(target) })
      }
      const staff = getAuthorizedStaff(req, urlObj)
      if (!staff) return sendJson(res, 401, { error: 'Vui lòng đăng nhập trước.' })
      return sendJson(res, 200, { ok: true, user: { ...staff, displayName: newName } })
    }

    if (path === '/api/auth/change-password' && req.method === 'POST') {
      const sessUser = getSessionUser(req, urlObj)
      if (!sessUser) return sendJson(res, 401, { error: 'Vui lòng đăng nhập trước.' })
      const body = await readBody(req)
      const currentPassword = String(body.currentPassword || '')
      const newPassword = String(body.newPassword || '')
      if (!verifyPassword(currentPassword, sessUser)) {
        return sendJson(res, 400, { error: 'Mật khẩu hiện tại không đúng.' })
      }
      if (newPassword.length < 6) {
        return sendJson(res, 400, { error: 'Mật khẩu mới cần tối thiểu 6 ký tự.' })
      }
      const users = readUsers()
      const target = users.find((x) => x.id === sessUser.id)
      if (!target) return sendJson(res, 404, { error: 'Không tìm thấy tài khoản.' })
      const { salt, hash } = hashPassword(newPassword)
      target.passwordSalt = salt
      target.passwordHash = hash
      writeUsers(users)
      return sendJson(res, 200, { ok: true })
    }

    // --- PUBLIC LOBBY STATE + DYNAMIC HOSPITAL EXPANSION + EPHEMERAL 3s SHOUTS ---

    // === V16 ROUTES: LEADERBOARD, CANTEEN SOCIAL DINING ("FIGHT TO PAY!"), RESTROOM STINK & CLEAN (+15 XP) ===

    // === V18 ROUTES: MED SNACK INTERACTIVE HOSPITAL TVs (FLASHCARDS + QUIZ + 3D ORGANS) & LV.4 CINEMA POPCORN ===



    // === V24 ROUTES: FRIEND BECKON ("QUẮC VỀ PHÍA MÌNH") & PUBLIC CUSTOM LAYOUT ===
    if (path === '/api/hospital/custom-layout' && req.method === 'GET') {
      const store = readStore()
      const layout = store.customLayout && typeof store.customLayout === 'object'
        ? store.customLayout
        : { version: 0, wingTransforms: {}, objectTransforms: {}, customBlocks: [], customNpcs: [] }
      return sendJson(res, 200, { ok: true, layout })
    }

    if (path === '/api/player/beckon' && req.method === 'POST') {
      const body = await readBody(req)
      const fromId = String(body.fromPlayerId || '').trim()
      const toId = String(body.toPlayerId || '').trim()
      const zone = String(body.zone || 'SunnyCare').trim().slice(0, 48)
      if (!fromId || !toId || fromId === toId) return sendJson(res, 400, { error: 'Invalid beckon request' })
      const store = readStore()
      const fromP = ensurePlayerProfile(store, fromId, body.fromNickname)
      const toP = ensurePlayerProfile(store, toId)
      const isMutualFriend = (fromP.friends || []).some((f) => f.id === toId)
      if (!isMutualFriend) {
        return sendJson(res, 403, { error: 'Accept friend request first to beckon each other!' })
      }
      const liveFrom = activePlayers.get(fromId)
      const fl = Number(liveFrom?.floor || body.floor || 1)
      const fx = Number(liveFrom?.x ?? body.x ?? 0)
      const fz = Number(liveFrom?.z ?? body.z ?? 4)
      toP.socialNotifs = (toP.socialNotifs || []).filter((n) => !(n.type === 'beckon' && n.fromId === fromId))
      pushSocialNotif(toP, {
        type: 'beckon',
        fromId,
        fromNickname: fromP.nickname || body.fromNickname || 'Friend',
        zone,
        floor: fl,
        x: fx,
        z: fz,
        text: `🫶 ${fromP.nickname || 'Friend'} is beckoning you to come over (${zone})!`,
      })
      writeStore(store)
      return sendJson(res, 200, { ok: true })
    }

    if (path === '/api/player/beckon/respond' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const fromId = String(body.fromId || '').trim()
      const accept = body.accept !== false
      const notifId = String(body.notifId || '').trim()
      if (!pid || !fromId) return sendJson(res, 400, { error: 'Missing playerId or fromId' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const inv = ensurePlayerProfile(store, fromId)
      p.socialNotifs = (p.socialNotifs || []).filter((n) => (notifId ? n.id !== notifId : !(n.type === 'beckon' && n.fromId === fromId)))
      if (accept) {
        pushSocialNotif(inv, {
          type: 'info',
          fromId: pid,
          fromNickname: p.nickname,
          text: `🚶 ${p.nickname} accepted your beckon and is heading over to you!`,
        })
      }
      writeStore(store)
      const liveFrom = activePlayers.get(fromId)
      return sendJson(res, 200, {
        ok: true,
        accepted: accept,
        targetOnline: Boolean(liveFrom),
        target: liveFrom ? { id: liveFrom.id, nickname: liveFrom.nickname, floor: Number(liveFrom.floor || 1), x: Number(liveFrom.x || 0), z: Number(liveFrom.z || 4) } : null,
        profile: summarizeProfile(p),
      })
    }

    // === V22 ROUTES: SMART JOIN-BY-SIDE INVITE LOCATE + REWARD + NEW WINGS ACTIVITIES ===
    if (path === '/api/lobby/locate' && req.method === 'GET') {
      pruneEphemeral()
      const targetId = String(urlObj.searchParams.get('playerId') || '').trim()
      const found = targetId ? activePlayers.get(targetId) : null
      if (!found) return sendJson(res, 200, { ok: true, online: false })
      return sendJson(res, 200, {
        ok: true,
        online: true,
        playerId: found.id,
        nickname: found.nickname,
        floor: Number(found.floor || 1),
        x: Number(found.x || 0),
        z: Number(found.z || 4.0),
      })
    }

    if (path === '/api/lobby/invite-reward' && req.method === 'POST') {
      const body = await readBody(req)
      const inviterId = String(body.inviterId || '').trim()
      const joinerId = String(body.joinerId || '').trim()
      const joinerNick = String(body.joinerNickname || 'A friend').trim().slice(0, 20)
      if (!inviterId || !joinerId || inviterId === joinerId) return sendJson(res, 200, { ok: true, rewarded: false })
      const store = readStore()
      const inv = ensurePlayerProfile(store, inviterId)
      const today = new Date().toISOString().slice(0, 10)
      if (!inv.inviteRewardsToday || inv.inviteRewardsToday.date !== today) inv.inviteRewardsToday = { date: today, ids: [] }
      if (inv.inviteRewardsToday.ids.includes(joinerId) || inv.inviteRewardsToday.ids.length >= 3) {
        return sendJson(res, 200, { ok: true, rewarded: false })
      }
      inv.inviteRewardsToday.ids.push(joinerId)
      inv.inventory.popcorn_voucher = Number(inv.inventory.popcorn_voucher || 0) + 1
      awardPlayerXp(store, inviterId, 25, inv.nickname, 30)
      pushSocialNotif(inv, {
        type: 'info',
        fromId: joinerId,
        fromNickname: joinerNick,
        text: `🎉 ${joinerNick} joined right beside you via your Invite Link! (+25 XP · +30 🪙)`,
      })
      writeStore(store)
      return sendJson(res, 200, { ok: true, rewarded: true })
    }

    if (path === '/api/events/surprise' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const kind = String(body.kind || '').trim()
      if (!pid || !['break_party', 'baby_parade', 'chef_soup', 'lost_visitor'].includes(kind)) {
        return sendJson(res, 400, { error: 'Invalid surprise event' })
      }
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      if (!p.surpriseCooldowns || typeof p.surpriseCooldowns !== 'object') p.surpriseCooldowns = {}
      const cdMap = { break_party: 120000, baby_parade: 90000, chef_soup: 150000, lost_visitor: 90000 }
      const now = Date.now()
      const last = Number(p.surpriseCooldowns[kind] || 0)
      if (now - last < cdMap[kind]) {
        return sendJson(res, 200, { ok: true, alreadyClaimed: true, xpAdded: 0, coinsAdded: 0, profile: summarizeProfile(p) })
      }
      p.surpriseCooldowns[kind] = now
      let xpAdded = 0, coinsAdded = 0, lootDrop = null
      if (kind === 'break_party') { xpAdded = 10; coinsAdded = 15 }
      else if (kind === 'baby_parade') {
        xpAdded = 10; coinsAdded = 10
        p.inventory.balloon_pack = Number(p.inventory.balloon_pack || 0) + 1
        lootDrop = { id: 'balloon_pack', qty: 1, labelVi: '🎈 1× Bóng Bay Chúc Mừng', labelEn: '🎈 1× Celebration Balloon' }
      } else if (kind === 'chef_soup') {
        // [V26_1F17_DISABLE_LEGACY_SOUP_DROP] Replaced by full 5-step Golden Soup lifecycle (+15 XP & +15 Coins -> 1 reward, 1 toast!)
        return sendJson(res, 200, { ok: true, kind, xpAdded: 0, coinsAdded: 0, lootDrop: null, alreadyClaimed: true, ...awardPlayerXp(store, pid, 0, body.nickname, 0) })
      } else if (kind === 'lost_visitor') { xpAdded = 8; coinsAdded = 15 }
      const r = awardPlayerXp(store, pid, xpAdded, body.nickname, coinsAdded)
      store.hospitalXp = Number(store.hospitalXp || 0) + 5
      writeStore(store)
      return sendJson(res, 200, { ok: true, kind, xpAdded, coinsAdded, lootDrop, alreadyClaimed: false, ...r })
    }


    // [V26_STG1_SERVER_ROUTES] Kevin Lv.1 Intro, Nurse Mei Daily Care (0 XP farm) & Localhost-Only QA Sim
    if (path === '/api/kevin/intro-complete' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      p.kevinIntroSeen = true
      p.storyChapterSeen = Math.max(Number(p.storyChapterSeen || 0), 1)
      writeStore(store)
      return sendJson(res, 200, { ok: true, profile: summarizeProfile(p) })
    }

    if (path === '/api/mei/daily-care' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const today = String(body.simDate || new Date().toISOString().slice(0, 10)).slice(0, 10)
      const mood = String(body.mood || 'better').slice(0, 32)
      const symptom = String(body.symptom || '').slice(0, 120)
      if (!p.meiDailyCare || typeof p.meiDailyCare !== 'object') p.meiDailyCare = { lastDate: '', streak: 0, lastSymptom: '', lastMood: '' }
      const alreadyDone = p.meiDailyCare.lastDate === today
      if (!alreadyDone) {
        p.meiDailyCare.lastDate = today
        p.meiDailyCare.streak = Number(p.meiDailyCare.streak || 0) + 1
      }
      if (symptom) p.meiDailyCare.lastSymptom = symptom
      p.meiDailyCare.lastMood = mood
      p.storyChapterSeen = Math.max(Number(p.storyChapterSeen || 0), 3)
      writeStore(store)
      // Strict Lv.1 economy rule: Mei Daily Care does NOT farm XP/Coins (care + chapter progression only!)
      return sendJson(res, 200, { ok: true, alreadyDone, xpAdded: 0, coinsAdded: 0, meiDailyCare: p.meiDailyCare, profile: summarizeProfile(p) })
    }

    if (path === '/api/qa/sim-doctor-reply' && req.method === 'POST') {
      const host = String(req.headers.host || '')
      const isLocalHost = !process.env.RENDER && /^(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/i.test(host)
      if (!isLocalHost) return sendJson(res, 403, { error: 'Staging localhost/LAN only' })
      const body = await readBody(req)
      const tid = String(body.ticketId || '').trim()
      const lang = body.lang === 'vi' ? 'vi' : 'en'
      const store = readStore()
      const ticket = (store.tickets || []).find((x) => x.id === tid || x.ticketCode === tid)
      if (!ticket) return sendJson(res, 404, { error: 'Active ticket not found' })
      if (!Array.isArray(ticket.messages)) ticket.messages = []
      const text = lang === 'vi'
        ? 'Chào bạn, bác sĩ đã xem thông tin đăng ký của bạn. Triệu chứng này bắt đầu từ hôm nào và bạn có thấy sốt hay mệt kèm theo không?'
        : 'Hello! Your doctor has reviewed your check-in. When did these symptoms start, and have you noticed any fever or fatigue?'
      ticket.status = 'in_consult'
      ticket.messages.push({ id: `qa_${Date.now()}`, role: 'doctor', text, createdAt: Date.now() })
      ticket.updatedAt = Date.now()
      writeStore(store)
      return sendJson(res, 200, { ok: true, ticket })
    }

    if (path === '/api/wings/activity' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const kind = String(body.kind || '').trim()
      const rewMap = {
        karaoke: { xp: 12, coins: 18, cap: 1 },
        bathhouse: { xp: 10, coins: 15, cap: 1 },
        shower: { xp: 10, coins: 15, cap: 1 },
        tub: { xp: 10, coins: 15, cap: 1 },
        massage: { xp: 12, coins: 18, cap: 2 },
        maternity: { xp: 15, coins: 20, cap: 2 },
        nursery: { xp: 15, coins: 20, cap: 2 },
        surgery: { xp: 18, coins: 22, cap: 2 },
      }
      if (!pid || !rewMap[kind]) {
        return sendJson(res, 400, { error: 'Invalid wing activity' })
      }
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const today = new Date().toISOString().slice(0, 10)
      if (!p.v23WingsDone || p.v23WingsDone.date !== today) p.v23WingsDone = { date: today, counts: {} }
      const curCount = Number(p.v23WingsDone.counts[kind] || 0)
      const cfg = rewMap[kind]
      if (curCount >= cfg.cap) {
        return sendJson(res, 200, { ok: true, xpAdded: 0, coinsAdded: 0, alreadyDone: true, runsToday: curCount, cap: cfg.cap, profile: summarizeProfile(p) })
      }
      p.v23WingsDone.counts[kind] = curCount + 1
      let lootDrop = null
      if (curCount === 0) {
        if (kind === 'surgery') { p.inventory.recovery_soup = Number(p.inventory.recovery_soup || 0) + 1; lootDrop = { id: 'recovery_soup', qty: 1, labelVi: '🍲 1× Súp Hồi Phục', labelEn: '🍲 1× Recovery Soup' } }
        else if (kind === 'nursery' || kind === 'maternity') { p.inventory.balloon_pack = Number(p.inventory.balloon_pack || 0) + 1; lootDrop = { id: 'balloon_pack', qty: 1, labelVi: '🎈 1× Bóng Bay', labelEn: '🎈 1× Balloon' } }
        else if (kind === 'karaoke' && Math.random() < 0.55) { p.inventory.balloon_pack = Number(p.inventory.balloon_pack || 0) + 1; lootDrop = { id: 'balloon_pack', qty: 1, labelVi: '🎈 1× Bóng Bay', labelEn: '🎈 1× Balloon' } }
        else if (['shower', 'tub', 'massage', 'bathhouse'].includes(kind)) { p.inventory.sunflower_bouquet = Number(p.inventory.sunflower_bouquet || 0) + 1; lootDrop = { id: 'sunflower_bouquet', qty: 1, labelVi: '💐 1× Hoa Hướng Dương', labelEn: '💐 1× Sunflower Bouquet' } }
      }
      const r = awardPlayerXp(store, pid, cfg.xp, body.nickname, cfg.coins)
      store.hospitalXp = Number(store.hospitalXp || 0) + 5
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: cfg.xp, coinsAdded: cfg.coins, lootDrop, alreadyDone: false, runsToday: curCount + 1, cap: cfg.cap, ...r })
    }

    // === V19 ROUTES: SUNNYCARE MARKET (20 ITEMS), GIFTS, PLAYER LOGIN/REGISTER & MEDICAL HISTORY ===
    if (path === '/api/market/items' && req.method === 'GET') {
      const pid = String(urlObj.searchParams.get('playerId') || '').trim()
      const store = readStore()
      const p = pid ? ensurePlayerProfile(store, pid) : null
      return sendJson(res, 200, { ok: true, items: MARKET_ITEMS_20, profile: p ? summarizeProfile(p) : null })
    }

    if (path === '/api/market/buy' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const itemId = String(body.itemId || '').trim()
      const item = MARKET_ITEMS_20.find((i) => i.id === itemId)
      if (!pid || !item) return sendJson(res, 400, { error: 'Invalid shop item' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const curLvl = computePlayerLevel(p).level
      if (curLvl < item.minLevel) {
        return sendJson(res, 403, { error: `Requires Lv.${item.minLevel} to buy ${item.nameEn}!` })
      }
      if (!item.consumable && Number(p.inventory[item.id] || 0) > 0) {
        if (item.group === 'tray') p.equippedTray = item.id
        if (item.id === 'cos_labcoat') p.equippedLabCoat = true
        writeStore(store)
        return sendJson(res, 200, { ok: true, alreadyOwned: true, equipped: true, profile: summarizeProfile(p) })
      }
      if (Number(p.coins || 0) < item.price) {
        return sendJson(res, 400, { error: `Not enough Sunny Coins! Need ${item.price} 🪙 (you have ${Number(p.coins || 0)} 🪙).` })
      }
      p.coins = Math.max(0, Number(p.coins || 0) - item.price)
      p.inventory[item.id] = Number(p.inventory[item.id] || 0) + (item.consumable ? Number(item.qty || 1) : 1)
      if (item.group === 'tray') p.equippedTray = item.id
      if (item.id === 'cos_labcoat') p.equippedLabCoat = true
      const _evNow = Date.now()
      recentEvents.push({ id: `ev-${randomUUID().slice(0, 8)}`, type: 'market_buy', nickname: p.nickname, itemName: item.nameVi || item.nameEn, at: _evNow, expiresAt: _evNow + 14000 })
      if (recentEvents.length > 20) recentEvents.shift()
      writeStore(store)
      return sendJson(res, 200, { ok: true, bought: item, profile: summarizeProfile(p) })
    }

    if (path === '/api/market/equip' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const itemId = String(body.itemId || '').trim()
      const item = MARKET_ITEMS_20.find((i) => i.id === itemId)
      if (!pid || !item) return sendJson(res, 400, { error: 'Invalid item' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      if (!Number(p.inventory[item.id] || 0)) return sendJson(res, 403, { error: 'Item not owned yet' })
      if (item.group === 'tray') p.equippedTray = item.id
      if (item.id === 'cos_labcoat') p.equippedLabCoat = !p.equippedLabCoat
      writeStore(store)
      return sendJson(res, 200, { ok: true, profile: summarizeProfile(p) })
    }

    if (path === '/api/market/use-gift' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const itemId = String(body.itemId || '').trim()
      const targetId = String(body.targetId || 'general').trim()
      if (!pid || !itemId) return sendJson(res, 400, { error: 'Invalid gift request' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      if (Number(p.inventory[itemId] || 0) <= 0) {
        return sendJson(res, 400, { error: 'You have 0 left! Buy more at SunnyCare Market.' })
      }
      const today = new Date().toISOString().slice(0, 10)
      let xpAdded = 0; let coinsAdded = 0; let heal = null
      let bonusLoot = null
      if (itemId === 'candy_pack' || itemId === 'balloon_pack') {
        if (!p.kidsCandyDoneToday || p.kidsCandyDoneToday.date !== today) p.kidsCandyDoneToday = { date: today, ids: [] }
        p.inventory[itemId] -= 1
        if (p.kidsCandyDoneToday.ids.length < 3 && !p.kidsCandyDoneToday.ids.includes(targetId)) {
          p.kidsCandyDoneToday.ids.push(targetId)
          xpAdded = 12; coinsAdded = 15
        } else {
          xpAdded = 4; coinsAdded = 5
        }
        if (Math.random() < 0.35) {
          p.inventory.sunflower_bouquet = Number(p.inventory.sunflower_bouquet || 0) + 1
          bonusLoot = { id: 'sunflower_bouquet', qty: 1, labelVi: '💐 1× Hoa Hướng Dương (bé tặng lại!)', labelEn: '💐 1× Sunflower Bouquet (kid thank-you gift!)' }
        }
      } else if (itemId === 'pet_bone' || itemId === 'pet_pate') {
        if (!p.petTreatDoneToday || p.petTreatDoneToday.date !== today) p.petTreatDoneToday = { date: today, ids: [] }
        p.inventory[itemId] -= 1
        if (!p.petTreatDoneToday.ids.includes(targetId)) {
          p.petTreatDoneToday.ids.push(targetId)
          xpAdded = 15; coinsAdded = 18
        }
      } else if (itemId === 'recovery_soup') {
        const bedNum = Number(body.bed || 1)
        p.inventory[itemId] -= 1
        heal = healWardBed(store, bedNum, 50)
        xpAdded = 18; coinsAdded = 22
      } else if (itemId === 'cinema_pass') {
        p.inventory[itemId] -= 1
        p.cinemaPassUnlockedUntil = Date.now() + 1800000
      } else {
        p.inventory[itemId] -= 1
        xpAdded = 6; coinsAdded = 8
      }
      const resXp = (xpAdded || coinsAdded) ? awardPlayerXp(store, pid, xpAdded, body.nickname, coinsAdded) : { profile: summarizeProfile(p), leveledUp: false }
      writeStore(store)
      return sendJson(res, 200, { ok: true, itemId, xpAdded, coinsAdded, heal, bonusLoot, ...resXp })
    }

    if (path === '/api/player/session' && req.method === 'POST') {
      const body = await readBody(req)
      const existingSess = getAuthorizedPlayerSession(req, urlObj)
      if (existingSess && existingSess.playerId) {
        return sendJson(res, 200, { ok: true, playerId: existingSess.playerId, playerToken: extractPlayerToken(req, urlObj) })
      }
      const reqPid = String(body.playerId || '').trim().slice(0, 48)
      const store = readStore()
      const safePid = reqPid && reqPid.startsWith('guest-') ? reqPid : ('guest-' + Date.now().toString(36) + '-' + randomBytes(3).toString('hex'))
      ensurePlayerProfile(store, safePid, String(body.nickname || 'Visitor').slice(0, 20))
      writeStore(store)
      const playerToken = issuePlayerToken(safePid, '', true)
      return sendJson(res, 200, { ok: true, playerId: safePid, playerToken })
    }

    if (path === '/api/player-auth/register' && req.method === 'POST') {
      if (!checkRateLimit('player_reg:' + clientIp, 15, 60000)) {
        return sendJson(res, 429, { error: 'Too many registration attempts. Please wait 1 minute.' })
      }
      const body = await readBody(req)
      const username = String(body.username || '').trim().toLowerCase()
      const password = String(body.password || '')
      const nickname = String(body.nickname || username).trim().slice(0, 20)
      const color = String(body.color || '#e85d56').slice(0, 16)
      if (!/^[a-z0-9._-]{3,20}$/.test(username)) return sendJson(res, 400, { error: 'Username must be 3–20 letters/numbers (a-z, 0-9, _, -).' })
      if (password.length < 4) return sendJson(res, 400, { error: 'PIN / Password must be at least 4 characters.' })
      const accounts = readPlayerAccounts()
      if (accounts.some((a) => a.username === username)) return sendJson(res, 409, { error: 'Username already taken! Try logging in instead.' })
      const { salt, hash } = hashPassword(password)
      const playerId = 'acc-' + randomUUID().slice(0, 10)
      const acc = { username, playerId, nickname, color, passwordSalt: salt, passwordHash: hash, createdAt: new Date().toISOString() }
      accounts.push(acc)
      writePlayerAccounts(accounts)
      const token = issuePlayerToken(playerId, username, false)
      const store = readStore()
      const p = ensurePlayerProfile(store, playerId, nickname)
      const guestTok = String(body.guestToken || req.headers['x-player-token'] || '').trim()
      const guestSess = guestTok ? playerAuthTokens.get(guestTok) : null
      const guestPid = String(body.guestPlayerId || guestSess?.playerId || '').trim()
      if (guestPid && guestPid.startsWith('guest-') && store.playerProfiles?.[guestPid] && (!guestSess || guestSess.playerId === guestPid)) {
        const gp = store.playerProfiles[guestPid]
        p.xp = Math.max(Number(p.xp || 0), Number(gp.xp || 0))
        p.careerXp = Math.max(Number(p.careerXp || 0), Number(gp.careerXp || 0), p.xp)
        p.coins = Math.max(Number(p.coins || 40), Number(gp.coins || 40))
        p.inventory = { ...(gp.inventory || {}), ...(p.inventory || {}) }
        p.equippedTray = gp.equippedTray || p.equippedTray
        p.equippedLabCoat = Boolean(gp.equippedLabCoat || p.equippedLabCoat)
        p.adoptedPetId = gp.adoptedPetId || p.adoptedPetId
        p.friends = Array.isArray(gp.friends) ? [...gp.friends] : p.friends
        p.hasCheckedIn = Boolean(gp.hasCheckedIn || p.hasCheckedIn)
        p.totalLabTasksCount = Number(gp.totalLabTasksCount || 0)
        p.deliveriesCount = Number(gp.deliveriesCount || 0)
        p.ebmCorrectCount = Number(gp.ebmCorrectCount || 0)
        p.completedEbmIds = Array.isArray(gp.completedEbmIds) ? [...gp.completedEbmIds] : []
        for (const tk of store.tickets || []) {
          if (tk.playerId === guestPid) tk.playerId = playerId
        }
      }
      writeStore(store)
      return sendJson(res, 201, { ok: true, token, account: { username, playerId, nickname, color }, profile: summarizeProfile(p) })
    }

    if (path === '/api/player-auth/login' && req.method === 'POST') {
      if (!checkRateLimit('player_login:' + clientIp, 15, 60000)) {
        return sendJson(res, 429, { error: 'Too many login attempts. Please wait 1 minute.' })
      }
      const body = await readBody(req)
      const username = String(body.username || '').trim().toLowerCase()
      const password = String(body.password || '')
      const accounts = readPlayerAccounts()
      const acc = accounts.find((a) => a.username === username)
      if (!acc || !verifyPassword(password, acc)) return sendJson(res, 401, { error: 'Incorrect username or PIN/password.' })
      const token = issuePlayerToken(acc.playerId, acc.username, false)
      const store = readStore()
      const p = ensurePlayerProfile(store, acc.playerId, acc.nickname)
      writeStore(store)
      return sendJson(res, 200, { ok: true, token, account: { username: acc.username, playerId: acc.playerId, nickname: acc.nickname, color: acc.color }, profile: summarizeProfile(p) })
    }

    if (path === '/api/player-auth/me' && req.method === 'GET') {
      const tok = String(urlObj.searchParams.get('token') || req.headers['x-player-token'] || '').trim()
      const sess = tok ? playerAuthTokens.get(tok) : null
      if (!sess || sess.expiresAt < Date.now()) return sendJson(res, 401, { error: 'Not logged in' })
      const accounts = readPlayerAccounts()
      const acc = accounts.find((a) => a.playerId === sess.playerId)
      if (!acc) return sendJson(res, 404, { error: 'Account not found' })
      const store = readStore()
      const p = ensurePlayerProfile(store, acc.playerId, acc.nickname)
      return sendJson(res, 200, { ok: true, account: { username: acc.username, playerId: acc.playerId, nickname: acc.nickname, color: acc.color }, profile: summarizeProfile(p) })
    }

    const histMatch = path.match(/^\/api\/player\/([a-zA-Z0-9_-]+)\/history$/)
    if (histMatch && req.method === 'GET') {
      const pid = histMatch[1]
      const staffOk = Boolean(getAuthorizedStaff(req, urlObj))
      const pSess = getAuthorizedPlayerSession(req, urlObj)
      if (!staffOk && (!pSess || pSess.playerId !== pid)) {
        return sendJson(res, 401, { error: 'Unauthorized: player session required.' })
      }
      const store = readStore()
      const myTickets = (store.tickets || []).filter((t) => t.playerId === pid).slice(0, 15).map((t) => ({
        id: t.id,
        ticketCode: t.ticketCode,
        department: t.department,
        status: t.status,
        symptoms: t.symptoms,
        createdAt: t.createdAt,
        preliminaryDx: t.clinicAdvice?.possibilities || '',
        suggestedTests: t.clinicAdvice?.suggestedTests || '',
        labSummary: t.labResult?.freeSummary || '',
        messages: (t.messages || []).slice(-12).map((m) => ({ role: m.role, text: m.text, at: m.at })),
      }))
      return sendJson(res, 200, { ok: true, history: myTickets })
    }

    if (path === '/api/tv/medsnack' && req.method === 'GET') {
      const reqLang = String(urlObj.searchParams.get('lang') || 'en').toLowerCase() === 'vi' ? 'vi' : 'en'
      const cards = []
      const quizzes = []
      // 1. Try pulling real Med Snack lessons from SQLite DB if connected
      try {
        const db = getMedSnackDb()
        if (db) {
          const lRows = db.prepare('SELECT id, title, system, body FROM lessons ORDER BY RANDOM() LIMIT 6').all()
          for (const lr of lRows) {
            const cleanBody = String(lr.body || '').replace(/[#*`]+/g, '').replace(/\s+/g, ' ').trim()
            if (cleanBody.length > 30) {
              cards.push({
                id: String(lr.id),
                system: String(lr.system || 'Med Snack'),
                front: String(lr.title || 'Clinical Pearl'),
                back: cleanBody.slice(0, 260) + (cleanBody.length > 260 ? '…' : ''),
                source: 'Med Snack DB',
              })
            }
          }
        }
      } catch {}

      const builtinCards = reqLang === 'vi' ? [
        { id: 'fc-1', system: 'Tim Mạch', front: '🫀 Nhịp tim nghỉ ngơi bình thường của người lớn là bao nhiêu?', back: 'Từ 60 đến 100 nhịp/phút. Vận động viên có thể thấp hơn (40–60 nhịp/phút) nhưng vẫn hoàn toàn khỏe mạnh.', source: 'Med Snack' },
        { id: 'fc-2', system: 'Hô Hấp', front: '🫁 Phổi người có khoảng bao nhiêu phế nang trao đổi khí?', back: 'Khoảng 300 đến 500 triệu phế nang tí hon, tổng diện tích trao đổi oxy tương đương một sân tennis!', source: 'Med Snack' },
        { id: 'fc-3', system: 'Thần Kinh', front: '🧠 Não bộ tiêu thụ bao nhiêu % năng lượng cơ thể?', back: 'Dù chỉ nặng ~2% trọng lượng cơ thể nhưng não bộ tiêu thụ tới ~20% tổng lượng oxy và glucose mỗi ngày.', source: 'Med Snack' },
        { id: 'fc-4', system: 'Thận - Tiết Niệu', front: '🫘 Hai quả thận lọc bao nhiêu lít dịch mỗi ngày?', back: 'Khoảng 180 lít dịch lọc qua cầu thận mỗi ngày, và tái hấp thu 99% để tạo ra ~1.5–2 lít nước tiểu.', source: 'Med Snack' },
        { id: 'fc-5', system: 'Tiêu Hóa', front: '🩺 Dạ dày tự bảo vệ khỏi axit HCl bằng cách nào?', back: 'Lớp chất nhầy giàu bicarbonate phủ kín niêm mạc dạ dày giúp trung hòa axit, ngăn tự tiêu hóa.', source: 'Med Snack' },
        { id: 'fc-6', system: 'Huyết Học', front: '🩸 Đời sống trung bình của một tế bào hồng cầu?', back: 'Khoảng 120 ngày trước khi được lách và gan dọn dẹp để tái sử dụng sắt cho tế bào mới.', source: 'Med Snack' },
      ] : [
        { id: 'fc-1', system: 'Cardiology', front: '🫀 What is a normal adult resting heart rate?', back: '60 to 100 beats per minute. Well-trained athletes may naturally rest at 40–60 bpm.', source: 'Med Snack' },
        { id: 'fc-2', system: 'Pulmonology', front: '🫁 Roughly how many alveoli live inside human lungs?', back: 'Around 300–500 million tiny air sacs — unfolded, their surface area equals half a tennis court!', source: 'Med Snack' },
        { id: 'fc-3', system: 'Neurology', front: '🧠 How much of the body\'s oxygen does the brain consume?', back: 'Roughly 20% of total oxygen and glucose despite being only ~2% of body weight.', source: 'Med Snack' },
        { id: 'fc-4', system: 'Nephrology', front: '🫘 How much fluid do healthy kidneys filter daily?', back: 'About 180 liters of filtrate per day — reabsorbing 99% to produce ~1.5–2L of urine.', source: 'Med Snack' },
        { id: 'fc-5', system: 'Gastroenterology', front: '🩺 How does the stomach avoid digesting itself?', back: 'A thick mucus-bicarbonate barrier coats the lining, neutralizing hydrochloric acid right at the cell surface.', source: 'Med Snack' },
        { id: 'fc-6', system: 'Hematology', front: '🩸 What is the average lifespan of a red blood cell?', back: 'Approximately 120 days before the spleen recycles its iron for brand-new red blood cells.', source: 'Med Snack' },
      ]

      const builtinQuizzes = reqLang === 'vi' ? [
        { id: 'qz-1', topic: 'Tim Mạch', illus: 'heart', q: 'Van tim nào ngăn máu chảy ngược từ tâm thất trái về tâm nhĩ trái?', opts: ['Van hai lá (Mitral)', 'Van ba lá (Tricuspid)', 'Van động mạch phổi', 'Van động mạch chủ'], ans: 0, exp: 'Van hai lá (van nhĩ-thất trái) mở cho máu giàu oxy xuống thất trái và đóng kín khi thất trái bóp.' },
        { id: 'qz-2', topic: 'Cấp Cứu', illus: 'brain', q: 'Dấu hiệu F.A.S.T trong đột quỵ gồm Mặt méo, Yếu tay, Nói khó và chữ T nghĩa là gì?', opts: ['Temperature (Nhiệt độ)', 'Time (Gọi cấp cứu ngay!)', 'Throat (Đau họng)', 'Tiredness (Mệt mỏi)'], ans: 1, exp: 'Time = Thời gian vàng! Gọi cấp cứu ngay lập tức để bảo vệ tế bào não.' },
        { id: 'qz-3', topic: 'Dinh Dưỡng', illus: 'stomach', q: 'Vitamin nào giúp cơ thể hấp thu chất sắt từ thực vật hiệu quả nhất?', opts: ['Vitamin K', 'Vitamin B12', 'Vitamin C', 'Vitamin E'], ans: 2, exp: 'Vitamin C chuyển sắt Fe3+ thành Fe2+ dễ hấp thu hơn nhiều ở tá tràng.' },
        { id: 'qz-4', topic: 'Hô Hấp', illus: 'lungs', q: 'Khi hít vào bình thường, cơ hoành di chuyển theo hướng nào?', opts: ['Co và hạ xuống dưới', 'Giãn và đẩy lên trên', 'Đứng yên hoàn toàn', 'Xoay sang bên trái'], ans: 0, exp: 'Cơ hoành co hạ xuống làm tăng thể tích lồng ngực, giảm áp suất để không khí tràn vào phổi.' },
      ] : [
        { id: 'qz-1', topic: 'Cardiology', illus: 'heart', q: 'Which heart valve separates the left atrium from the left ventricle?', opts: ['Mitral (Bicuspid) Valve', 'Tricuspid Valve', 'Pulmonary Valve', 'Aortic Valve'], ans: 0, exp: 'The Mitral valve opens during diastole to fill the left ventricle and prevents backflow during systole.' },
        { id: 'qz-2', topic: 'Emergency', illus: 'brain', q: 'In stroke recognition (F.A.S.T.), what does the "T" stand for?', opts: ['Temperature check', 'Time to call emergency services', 'Throat pain', 'Tingling toes'], ans: 1, exp: 'Time is brain — rapid emergency care dramatically improves stroke recovery.' },
        { id: 'qz-3', topic: 'Nutrition', illus: 'stomach', q: 'Which vitamin strongly boosts absorption of plant-based (non-heme) iron?', opts: ['Vitamin K', 'Vitamin B12', 'Vitamin C', 'Vitamin E'], ans: 2, exp: 'Vitamin C reduces ferric iron (Fe3+) to ferrous iron (Fe2+), making intestinal absorption much easier.' },
        { id: 'qz-4', topic: 'Pulmonology', illus: 'lungs', q: 'During normal quiet inhalation, what does the diaphragm do?', opts: ['Contracts and moves downward', 'Relaxes and moves upward', 'Stays completely still', 'Twists sideways'], ans: 0, exp: 'Diaphragm contraction expands thoracic volume, lowering pressure so air flows into the lungs.' },
      ]

      return sendJson(res, 200, {
        ok: true,
        cards: reqLang === 'vi' ? builtinCards : [...builtinCards, ...cards].slice(0, 12),
        quizzes: [...builtinQuizzes, ...quizzes],
      })
    }

    if (path === '/api/tv/quiz-reward' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const qid = String(body.quizId || 'qz-1').trim().slice(0, 32)
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const BUILTIN_ANS = { 'qz-1': 0, 'qz-2': 1, 'qz-3': 2, 'qz-4': 0 }
      if (qid in BUILTIN_ANS && body.answerIdx !== undefined && Number(body.answerIdx) !== BUILTIN_ANS[qid]) {
        return sendJson(res, 200, { ok: true, correct: false, xpAdded: 0, coinsAdded: 0 })
      }
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const today = new Date().toISOString().slice(0, 10)
      if (!p.tvQuizDoneToday || p.tvQuizDoneToday.date !== today) p.tvQuizDoneToday = { date: today, ids: [] }
      if (p.tvQuizDoneToday.ids.includes(qid) || p.tvQuizDoneToday.ids.length >= 5) {
        return sendJson(res, 200, { ok: true, xpAdded: 0, alreadyDone: true, profile: summarizeProfile(p) })
      }
      p.tvQuizDoneToday.ids.push(qid)
      const isFirstEver = !p.firstTvQuizDone
      p.firstTvQuizDone = true
      const baseTvXp = isFirstEver ? 20 : 12
      const baseTvCoins = isFirstEver ? 25 : 15
      const addXp = baseTvXp + (p.inventory?.gear_stethoscope ? 5 : 0)
      let lootDrop = null
      if (p.tvQuizDoneToday.ids.length === 3) {
        p.inventory.cinema_pass = Number(p.inventory.cinema_pass || 0) + 1
        lootDrop = { id: 'cinema_pass', qty: 1, labelVi: '🎟️ 1× Vé Rạp Phim VIP', labelEn: '🎟️ 1× VIP Cinema Pass' }
      }
      const r = awardPlayerXp(store, pid, addXp, body.nickname, baseTvCoins)
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: addXp, coinsAdded: baseTvCoins, firstTimeBonus: isFirstEver, lootDrop, alreadyDone: false, ...r })
    }

    if (path === '/api/cinema/enter' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const lvl = computePlayerLevel(p).level
      // V26 Step 1: Cinema open to all players Lv.1+!
      return sendJson(res, 200, { ok: true, unlocked: true, profile: summarizeProfile(p) })
      if (Number(p.inventory?.cinema_pass || 0) > 0) {
        p.inventory.cinema_pass -= 1
        p.cinemaPassUnlockedUntil = Date.now() + 30 * 60000
        writeStore(store)
        return sendJson(res, 200, { ok: true, unlocked: true, passUsed: true, profile: summarizeProfile(p) })
      }
      return sendJson(res, 403, { error: '🎬 SunnyCare Cinema requires Lv.4 or a Cinema Trial Pass from Market!' })
    }

    if (path === '/api/cinema/popcorn' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const lvl = computePlayerLevel(p).level
      const hasVoucher = Number(p.inventory?.popcorn_voucher || 0) > 0
      const hasPass = Number(p.inventory?.cinema_pass || 0) > 0 || Number(p.cinemaPassUnlockedUntil || 0) > Date.now()
      if (!hasVoucher && lvl < 4 && !hasPass) {
        return sendJson(res, 403, { error: '🍿 Say Hi to a player or invite a friend to earn a Free Popcorn & Drink Voucher (or reach Lv.4)!' })
      }
      let usedVoucher = false
      if (hasVoucher) {
        p.inventory.popcorn_voucher = Math.max(0, Number(p.inventory.popcorn_voucher || 0) - 1)
        usedVoucher = true
      }
      const today = new Date().toISOString().slice(0, 10)
      let xpAdded = 0
      if (usedVoucher || p.cinemaDoneDate !== today) {
        p.cinemaDoneDate = today
        const r = awardPlayerXp(store, pid, 10, body.nickname, 15)
        xpAdded = 10
        writeStore(store)
        return sendJson(res, 200, { ok: true, freePopcorn: true, usedVoucher, xpAdded, ...r })
      }
      return sendJson(res, 200, { ok: true, freePopcorn: true, usedVoucher: false, xpAdded: 0, profile: summarizeProfile(p) })
    }

    if (path === '/api/lobby/leaderboard' && req.method === 'GET') {
      const store = readStore()
      const list = Object.values(store.playerProfiles || {})
        .filter((p) => p && p.id && !String(p.id).startsWith('npc-'))
        .map((p) => {
          const lv = computePlayerLevel(p)
          return {
            id: p.id,
            nickname: p.nickname || 'Visitor',
            xp: Number(p.xp || 0),
            careerXp: Math.max(Number(p.careerXp || 0), Number(p.xp || 0)),
            level: lv.level,
            titleEn: lv.titleEn,
            titleVi: lv.titleVi,
            adoptedPetId: p.adoptedPetId || '',
          }
        })
        .sort((a, b) => b.careerXp - a.careerXp || b.xp - a.xp)
        .slice(0, 12)
      return sendJson(res, 200, { ok: true, leaderboard: list })
    }

    // [V26_1F5_COIN_CANTEEN_FIRST] Handle Coin-based Canteen order BEFORE legacy L2973 route!
    if (path === '/api/canteen/order-eat' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim().slice(0, 80)
      const nick = String(body.nickname || 'Visitor').trim().slice(0, 24)
      const cost = Math.max(1, Math.min(500, Math.round(Number(body.costCoins || body.price || 12))))
      const xpGain = Math.max(0, Math.min(25, Math.round(Number(body.xpGain ?? 8))))
      if (!pid) return sendJson(res, 400, { error: 'missing_player_id' })
      const store = readStore()
      const prof = ensurePlayerProfile(store, pid, nick)
      const curCoins = Number.isFinite(Number(prof.coins)) ? Number(prof.coins) : 40
      if (curCoins < cost) {
        return sendJson(res, 400, { error: 'insufficient_coins', coins: curCoins, required: cost, missing: cost - curCoins })
      }
      prof.coins = curCoins - cost
      const xpRes = xpGain > 0 ? awardPlayerXp(store, pid, xpGain, nick, 0) : { profile: summarizeProfile(prof), leveledUp: false }
      writeStore(store)
      return sendJson(res, 200, { ok: true, coinsDeducted: cost, newCoins: prof.coins, xpAdded: xpGain, profile: xpRes.profile || summarizeProfile(prof), leveledUp: Boolean(xpRes.leveledUp) })
    }
    // Legacy route below kept unreachable for /api/canteen/order-eat (zero deletion risk)
    if (false && path === '/api/canteen/order-eat' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const dishName = String(body.dishName || 'Meal Tray').trim().slice(0, 80)
      const costXp = Math.max(45, Math.min(350, Number(body.costXp || 80)))
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      if (Number(p.coins || 0) < costXp) {
        return sendJson(res, 400, { error: `Not enough Sunny Coins! Need ${costXp} 🪙 (you have ${Number(p.coins || 0)} 🪙).` })
      }
      p.coins = Math.max(0, Number(p.coins || 0) - costXp)
      writeStore(store)
      return sendJson(res, 200, { ok: true, spentXp: costXp, dishName, profile: summarizeProfile(p) })
    }

    if (path === '/api/canteen/dine-invite' && req.method === 'POST') {
      const body = await readBody(req)
      const fromId = String(body.fromPlayerId || '').trim()
      const toId = String(body.toPlayerId || '').trim()
      const dishName = String(body.dishName || 'Canteen Feast').trim().slice(0, 80)
      const costXp = Math.max(60, Math.min(400, Number(body.costXp || 120)))
      if (!fromId || !toId || fromId === toId) return sendJson(res, 400, { error: 'Invalid invite players' })
      const store = readStore()
      const host = ensurePlayerProfile(store, fromId, body.fromNickname)
      const guest = ensurePlayerProfile(store, toId, body.toNickname)
      if (Number(host.coins || 0) < costXp) {
        return sendJson(res, 400, { error: `You need ${costXp} 🪙 Coins to invite ${guest.nickname} (current: ${host.coins} 🪙)!` })
      }
      const invId = `din-${randomUUID().slice(0, 8)}`
      if (!Array.isArray(store.dineInvites)) store.dineInvites = []
      store.dineInvites = store.dineInvites.filter((x) => Date.now() - Date.parse(x.at || 0) < 300000)
      const inv = {
        id: invId,
        fromId,
        fromNickname: host.nickname,
        toId,
        toNickname: guest.nickname,
        dishName,
        costXp,
        status: 'pending',
        at: new Date().toISOString(),
      }
      store.dineInvites.unshift(inv)
      pushSocialNotif(guest, {
        type: 'canteen_invite',
        inviteId: invId,
        fromId,
        fromNickname: host.nickname,
        dishName,
        costXp,
        text: `🍽️ ${host.nickname} invited you to the Canteen for ${dishName} (${costXp} XP)! Fight to pay?`,
      })
      writeStore(store)
      return sendJson(res, 200, { ok: true, invite: inv })
    }

    if (path === '/api/canteen/dine-respond' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const inviteId = String(body.inviteId || '').trim()
      const mode = body.mode === 'fight_pay' ? 'fight_pay' : body.mode === 'decline' ? 'decline' : 'accept_treat'
      const store = readStore()
      if (!Array.isArray(store.dineInvites)) store.dineInvites = []
      const inv = store.dineInvites.find((x) => x.id === inviteId)
      if (!inv || inv.status !== 'pending') return sendJson(res, 404, { error: 'Canteen invite expired or already handled.' })
      const host = ensurePlayerProfile(store, inv.fromId, inv.fromNickname)
      const guest = ensurePlayerProfile(store, inv.toId, inv.toNickname)
      guest.socialNotifs = (guest.socialNotifs || []).filter((n) => n.inviteId !== inviteId)

      if (mode === 'decline') {
        inv.status = 'declined'
        pushSocialNotif(host, { type: 'info', fromId: guest.id, fromNickname: guest.nickname, text: `🍽️ ${guest.nickname} is full right now — maybe later!` })
        writeStore(store)
        return sendJson(res, 200, { ok: true, mode, profile: summarizeProfile(guest) })
      }

      if (mode === 'fight_pay') {
        if (Number(guest.coins || 0) < inv.costXp) {
          return sendJson(res, 400, { error: `Not enough Coins to fight for the bill! Need ${inv.costXp} 🪙 (you have ${guest.coins} 🪙).` })
        }
        guest.coins = Math.max(0, Number(guest.coins || 0) - inv.costXp)
        inv.status = 'paid_by_guest'
        pushSocialNotif(host, {
          type: 'canteen_paid',
          fromId: guest.id,
          fromNickname: guest.nickname,
          dishName: inv.dishName,
          text: `💪👑 CHIVALRY ISN'T DEAD! ${guest.nickname} fought for the bill and paid ${inv.costXp} XP for ${inv.dishName}! Grab your tray & sit together!`,
        })
        writeStore(store)
        return sendJson(res, 200, { ok: true, mode, paidBy: guest.nickname, dishName: inv.dishName, costXp: inv.costXp, profile: summarizeProfile(guest) })
      } else {
        if (Number(host.coins || 0) < inv.costXp) {
          return sendJson(res, 400, { error: `${host.nickname} no longer has enough Coins (${inv.costXp} 🪙) to cover the bill!` })
        }
        host.coins = Math.max(0, Number(host.coins || 0) - inv.costXp)
        inv.status = 'paid_by_host'
        pushSocialNotif(host, {
          type: 'canteen_paid',
          fromId: guest.id,
          fromNickname: guest.nickname,
          dishName: inv.dishName,
          text: `🥰 ${guest.nickname} accepted your treat (${inv.dishName} · -${inv.costXp} XP)! Carry your trays to a Canteen table!`,
        })
        writeStore(store)
        return sendJson(res, 200, { ok: true, mode, paidBy: host.nickname, dishName: inv.dishName, costXp: inv.costXp, profile: summarizeProfile(guest) })
      }
    }

    if (path === '/api/restroom/state' && req.method === 'GET') {
      const store = readStore()
      const now = Date.now()
      if (!store.restroomStalls || typeof store.restroomStalls !== 'object') {
        store.restroomStalls = {
          1: { dirty: false, by: '', cleanedAt: now },
          2: { dirty: false, by: '', cleanedAt: now },
          lastDirtyEventAt: now,
        }
        writeStore(store)
      }
      const s1 = store.restroomStalls[1] || { dirty: false, cleanedAt: 0 }
      const s2 = store.restroomStalls[2] || { dirty: false, cleanedAt: 0 }
      const lastClean = Math.max(Number(s1.cleanedAt || 0), Number(s2.cleanedAt || 0), Number(store.restroomStalls.lastDirtyEventAt || 0))
      if (!s1.dirty && !s2.dirty && (now - lastClean) > 210000 && Math.random() < 0.28) {
        const pick = Math.random() < 0.5 ? 1 : 2
        store.restroomStalls[pick] = { dirty: true, by: 'Passing Visitor', at: now }
        store.restroomStalls.lastDirtyEventAt = now
        writeStore(store)
      }
      return sendJson(res, 200, { ok: true, stalls: { 1: store.restroomStalls[1], 2: store.restroomStalls[2] } })
    }

    if (path === '/api/restroom/poop' && req.method === 'POST') {
      const body = await readBody(req)
      const stall = Number(body.stall) === 2 ? 2 : 1
      const store = readStore()
      if (!store.restroomStalls || typeof store.restroomStalls !== 'object') {
        store.restroomStalls = { 1: { dirty: false, by: '' }, 2: { dirty: false, by: '' } }
      }
      store.restroomStalls[stall] = { dirty: true, by: String(body.nickname || 'Visitor').slice(0, 20), at: Date.now() }
      writeStore(store)
      return sendJson(res, 200, { ok: true, stall, stalls: store.restroomStalls })
    }

    if (path === '/api/restroom/clean' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const stall = Number(body.stall) === 2 ? 2 : 1
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      if (!store.restroomStalls || typeof store.restroomStalls !== 'object') {
        store.restroomStalls = { 1: { dirty: true, by: 'Mystery Visitor' }, 2: { dirty: false, by: '' } }
      }
      const stObj = store.restroomStalls[stall]
      if (!stObj || !stObj.dirty) {
        const p = ensurePlayerProfile(store, pid, body.nickname)
        return sendJson(res, 200, { ok: true, xpAdded: 0, alreadyClean: true, stalls: store.restroomStalls, profile: summarizeProfile(p) })
      }
      store.restroomStalls[stall] = { dirty: false, by: '', cleanedAt: Date.now() }
      store.restroomStalls.lastDirtyEventAt = Date.now()
      const pClean = ensurePlayerProfile(store, pid, body.nickname)
      const hasMop = Boolean(pClean.inventory?.gear_mop)
      const addXp = hasMop ? 25 : 15
      const addCoins = hasMop ? 30 : 18
      const dropCandy = Math.random() < 0.65
      const lootDrop = dropCandy
        ? { id: 'candy_pack', qty: 2, labelVi: '🍬 2× Kẹo Trái Cây (tặng bé Khu Trẻ Em!)', labelEn: '🍬 2× Fruit Candies (gift Kids!)' }
        : { id: 'balloon_pack', qty: 1, labelVi: '🎈 1× Bóng Bay (tặng bé Khu Trẻ Em!)', labelEn: '🎈 1× Balloon (gift Kids!)' }
      pClean.inventory[lootDrop.id] = Number(pClean.inventory[lootDrop.id] || 0) + lootDrop.qty
      const r = awardPlayerXp(store, pid, addXp, body.nickname, addCoins)
      store.hospitalXp = Number(store.hospitalXp || 0) + 5
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: addXp, coinsAdded: addCoins, lootDrop, alreadyClean: false, stalls: store.restroomStalls, ...r })
    }

    if (path === '/api/lobby/state' && req.method === 'GET') {
      pruneEphemeral()
      const store = readStore()
      const bandageByPlayer = new Map()
      for (const t of store.tickets) {
        if (t.playerId && t.bandageZone && t.bandageZone !== 'none' && !bandageByPlayer.has(t.playerId)) {
          bandageByPlayer.set(t.playerId, t.bandageZone)
        }
      }
      const players = Array.from(activePlayers.values()).map(({ lastSeen: _l, ...p }) => ({
        ...p,
        bandageZone: (p.role === 'director' || p.isDoctor) ? 'none' : (bandageByPlayer.get(p.id) || p.bandageZone || 'none'),
      }))
      const nonDirectorOnline = players.filter((p) => p.role !== 'director' && p.role !== 'staff_doctor' && !p.isDoctor).length
      const hospital = computeHospitalProgress(store, nonDirectorOnline)
      return sendJson(res, 200, {
        nowServing: getActiveNowServing(store),
        waitingCount: store.tickets.filter((t) => getEffectiveStatus(t, activePlayers.has(t.playerId)) === 'waiting').length,
        hospital,
        aiDoctorActivity: getGlobalAiDoctorActivity(),
        museStatus: (() => {
          const mw = computeMuseWakeStatus(store)
          return {
            pendingCount: mw.pendingCount,
            minRoomsToWake: 1,
            isBreakTime: false,
            lastDoctorPollAt,
            aiPausedGlobal: Boolean(store.aiPausedGlobal),
          }
        })(),
        players,
        shouts: publicShouts.map(({ expiresAt: _e, ...s }) => s),
        recentJoins: recentJoins.map(({ expiresAt: _e, ...j }) => j),
        recentEvents: recentEvents.map(({ expiresAt: _e, ...ev }) => ev),
        customLayoutVersion: Number(store.customLayout?.version || 0),
      })
    }

    // [V26_1F4_ACTION_LOOP_ROUTES] Real Canteen Coin Deduction, Two-Sided Waves & Free Soup Surprise
    if (!globalThis.__pendingWavesV261F4) globalThis.__pendingWavesV261F4 = new Map()
    if (!globalThis.__waveCooldownV261F4) globalThis.__waveCooldownV261F4 = new Map()
    if (!globalThis.__soupCooldownV261F4) globalThis.__soupCooldownV261F4 = new Map()

    if (path === '/api/canteen/order-eat' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim().slice(0, 80)
      const nick = String(body.nickname || 'Visitor').trim().slice(0, 24)
      const cost = Math.max(1, Math.min(500, Math.round(Number(body.costCoins || 0))))
      const xpGain = Math.max(0, Math.min(25, Math.round(Number(body.xpGain || 8))))
      if (!pid) return sendJson(res, 400, { error: 'missing_player_id' })
      const store = readStore()
      const prof = ensurePlayerProfile(store, pid, nick)
      const curCoins = Number(prof.coins || 0)
      if (curCoins < cost) {
        return sendJson(res, 400, { error: 'insufficient_coins', coins: curCoins, required: cost, missing: cost - curCoins })
      }
      prof.coins = curCoins - cost
      const xpRes = xpGain > 0 ? awardPlayerXp(store, pid, nick, xpGain, 0) : { profile: prof, leveledUp: false }
      writeStore(store)
      return sendJson(res, 200, { ok: true, coinsDeducted: cost, newCoins: prof.coins, xpAdded: xpGain, profile: xpRes.profile || prof, leveledUp: Boolean(xpRes.leveledUp) })
    }

    if (path === '/api/player/surprise-event' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim().slice(0, 80)
      const nick = String(body.nickname || 'Visitor').trim().slice(0, 24)
      const evId = String(body.eventId || 'chef_soup').trim()
      if (!pid) return sendJson(res, 400, { error: 'missing_player_id' })
      const k = `${pid}:${evId}`, now = Date.now(), until = Number(globalThis.__soupCooldownV261F4.get(k) || 0)
      if (now < until) {
        const store = readStore(), prof = ensurePlayerProfile(store, pid, nick)
        return sendJson(res, 200, { ok: false, alreadyClaimed: true, cooldownSec: Math.ceil((until - now) / 1000), profile: prof })
      }
      globalThis.__soupCooldownV261F4.set(k, now + 90000)
      const store = readStore()
      // [V26_1F5_FIX_SOUP_AND_WAVE_XP_ARGS] Fixed swapped parameter order: awardPlayerXp(store, playerId, deltaXp, nickname, deltaCoins)!
      const resXp = awardPlayerXp(store, pid, 15, nick, 15)
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: 15, coinsAdded: 15, profile: resXp.profile, leveledUp: Boolean(resXp.leveledUp) })
    }

    if (path === '/api/lobby/wave' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim().slice(0, 80)
      const nick = String(body.nickname || 'Visitor').trim().slice(0, 24)
      const targetId = String(body.targetId || '').trim().slice(0, 80)
      if (!pid || !targetId) return sendJson(res, 400, { error: 'missing_ids' })
      const now = Date.now(), ck = `${pid}->${targetId}`, until = Number(globalThis.__waveCooldownV261F4.get(ck) || 0)
      const store = readStore()
      let xpAdded = 0, leveledUp = false, prof = summarizeProfile(ensurePlayerProfile(store, pid, nick))
      if (now >= until) {
        globalThis.__waveCooldownV261F4.set(ck, now + 45000)
        const rXp = awardPlayerXp(store, pid, 5, nick, 0)
        xpAdded = 5; leveledUp = Boolean(rXp.leveledUp); prof = rXp.profile || prof
        writeStore(store)
      }
      const q = globalThis.__pendingWavesV261F4.get(targetId) || []
      q.push({ fromId: pid, fromNick: nick, at: now })
      globalThis.__pendingWavesV261F4.set(targetId, q.slice(-8))
      return sendJson(res, 200, { ok: true, xpAdded, cooldownSec: now < until ? Math.ceil((until - now) / 1000) : 0, profile: prof, leveledUp })
    }

    if (path === '/api/lobby/waves' && req.method === 'GET') {
      const pid = String(urlObj.searchParams.get('playerId') || '').trim()
      const list = pid ? (globalThis.__pendingWavesV261F4.get(pid) || []) : []
      if (pid) globalThis.__pendingWavesV261F4.delete(pid)
      return sendJson(res, 200, { ok: true, waves: list })
    }

    // [V26_1E_LOCATE_ROUTE] Always locate inviter live OR via lastKnownPlayerPosV261E (exact floor & coords)
    if (path === '/api/lobby/locate' && req.method === 'GET') {
      pruneEphemeral()
      const tid = String(urlObj.searchParams.get('playerId') || '').trim()
      const live = tid ? activePlayers.get(tid) : null, cached = tid ? lastKnownPlayerPosV261E.get(tid) : null
      const hit = live || cached
      if (!hit) return sendJson(res, 200, { ok: true, found: false })
      return sendJson(res, 200, { ok: true, found: true, live: Boolean(live), playerId: tid, nickname: hit.nickname || 'Friend', x: Number(hit.x || 0), z: Number(hit.z || 4.5), floor: Number(hit.floor || 1) })
    }

    if (path === '/api/lobby/heartbeat' && req.method === 'POST') {
      const body = await readBody(req)
      const id = String(body.playerId || '').trim().slice(0, 48)
      if (!id) return sendJson(res, 400, { error: 'bad_request', detail: 'playerId required' })
      const store = readStore()
      const _hbStaff = getAuthorizedStaff(req, urlObj)
      const role = _hbStaff ? (body.role === 'staff_doctor' ? 'staff_doctor' : 'director') : 'patient'
      const isStaff = role === 'director' || role === 'staff_doctor'
      if (!isStaff && isBanned(store, id, clientIp)) {
        return sendJson(res, 403, { banned: true, error: 'You have been permanently banned from LobbyMed for violating community rules.' })
      }
      const prev = activePlayers.get(id)
      const emote = String(body.emote || '').trim().slice(0, 32)
      activePlayers.set(id, {
        id,
        role,
        isDoctor: role === 'director',
        isStaff,
        nickname: role === 'director' ? String(body.nickname || prev?.nickname || '👑 Viện Trưởng').slice(0, 32) : role === 'staff_doctor' ? String(body.nickname || prev?.nickname || '🩺 Bác Sĩ').slice(0, 28) : String(body.nickname || prev?.nickname || 'Visitor').slice(0, 20),
        ticketCode: isStaff ? '' : String(body.ticketCode || prev?.ticketCode || '').slice(0, 10),
        color: role === 'director' ? '#1d4e4a' : role === 'staff_doctor' ? '#2a9d8f' : String(body.color || prev?.color || '#4f8a8b').slice(0, 16),
        inRoom: Boolean(body.inRoom),
        x: Math.max(-75.5, Math.min(130.0, Number(body.x ?? prev?.x ?? 29.2))),
        z: Math.max(-74.0, Math.min(84.0, Number(body.z ?? prev?.z ?? 4.5))),
        emote: emote || (prev && Date.now() - (prev.emoteAt || 0) < 6500 ? prev.emote : ''),
        emoteAt: emote ? Date.now() : prev?.emoteAt || 0,
        carryItem: String(body.carryItem || '').slice(0, 24),
        gymMachine: String(body.gymMachine || '').slice(0, 24),
        level: Number(body.level || prev?.level || 1),
        floor: Math.max(1, Math.min(4, Number(body.floor || prev?.floor || 1))),
        adoptedPetId: String(body.adoptedPetId || prev?.adoptedPetId || '').slice(0, 24),
        wearingUniform: Boolean(body.wearingUniform ?? prev?.wearingUniform ?? false),
        lastSeen: Date.now(),
      })
      pruneEphemeral()
      let profileSummary = null
      if (!isStaff) {
        if (!prev && body.nickname && String(body.nickname).trim() && String(body.nickname).trim() !== 'Visitor') {
          const nowTs = Date.now()
          recentJoins.push({
            id: `jn-${randomUUID().slice(0, 8)}`,
            playerId: id,
            nickname: String(body.nickname).trim().slice(0, 20),
            level: Number(body.level || 1),
            at: nowTs,
            expiresAt: nowTs + 26000,
          })
          if (recentJoins.length > 20) recentJoins.shift()
        }
        // [V26_1E_CACHE_HB_POS]
        const _hbRec = activePlayers.get(id)
        if (_hbRec) lastKnownPlayerPosV261E.set(id, { x: _hbRec.x, z: _hbRec.z, floor: _hbRec.floor || 1, nickname: _hbRec.nickname || 'Friend', at: Date.now() })
        // [V26_1C_NICK_PERSIST_HB]
        const changed = recordPlayerVisit(store, id, !prev)
        const prevStoredNick = String(store.playerProfiles?.[id]?.nickname || '')
        const prof = ensurePlayerProfile(store, id, body.nickname || prev?.nickname || 'Visitor')
        const nickChanged = Boolean(prof.nickname && prof.nickname !== prevStoredNick)
        profileSummary = summarizeProfile(prof)
        let leftCleared = false
        for (const tk of store.tickets || []) {
          if (tk.playerId === id && tk.leftAt && ['waiting', 'called', 'in_consult'].includes(tk.status)) { tk.leftAt = null; leftCleared = true }
          if (nickChanged && tk.playerId === id && ['waiting', 'called', 'in_consult'].includes(tk.status)) tk.nickname = prof.nickname
        }
        if (changed || leftCleared || nickChanged) writeStore(store)
      }
      const pendingAlert = store.pendingAlerts?.[id] || null
      return sendJson(res, 200, { ok: true, pendingAlert, trollStrikes: Number(store.trollStrikes?.[id] || 0), profile: profileSummary })
    }

    // [V26_1B2_LEAVE_MARK_LEFT]
    if (path === '/api/lobby/leave' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      if (pid) {
        activePlayers.delete(pid)
        try {
          const store = readStore(); let dirty = false; const nowIso = new Date().toISOString()
          for (const tk of store.tickets || []) {
            if (tk.playerId === pid && ['waiting', 'called', 'in_consult'].includes(tk.status) && !tk.leftAt) { tk.leftAt = nowIso; dirty = true }
          }
          if (dirty) writeStore(store)
        } catch {}
      }
      return sendJson(res, 200, { ok: true })
    }

    if (path === '/api/lobby/ack-alert' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      if (pid) {
        const store = readStore()
        if (store.pendingAlerts && store.pendingAlerts[pid]) {
          delete store.pendingAlerts[pid]
          writeStore(store)
        }
      }
      return sendJson(res, 200, { ok: true })
    }

    // --- COMMUNITY MISSION XP ENDPOINT (e.g., snack tip preview, missions) ---

    // =========================================================================
    // V9 SUNNYCARE RPG ROUTES (PROFILE, SAY-HI, FRIENDS, GYM, ER WARD, CANTEEN, EBM)
    // =========================================================================
    const profMatch = path.match(/^\/api\/player\/([a-zA-Z0-9_-]+)\/profile$/)
    if (profMatch && req.method === 'GET') {
      const store = readStore()
      const p = ensurePlayerProfile(store, profMatch[1])
      writeStore(store)
      return sendJson(res, 200, { ok: true, profile: summarizeProfile(p), menu: getTodayCanteenMenu() })
    }

    if (path === '/api/player/say-hi' && req.method === 'POST') {
      const body = await readBody(req)
      const fromId = String(body.fromPlayerId || '').trim()
      const toId = String(body.toPlayerId || '').trim()
      if (!fromId || !toId || fromId === toId) return sendJson(res, 400, { error: 'Invalid player IDs' })
      if (toId.startsWith('npc-')) return sendJson(res, 200, { ok: true, xpAdded: 0, isNpc: true })
      const store = readStore()
      const p = ensurePlayerProfile(store, fromId, body.fromNickname)
      const tp = ensurePlayerProfile(store, toId, body.toNickname || 'Visitor')
      const today = new Date().toISOString().slice(0, 10)
      if (!p.hiGivenToday || p.hiGivenToday.date !== today) p.hiGivenToday = { date: today, ids: [] }

      // Always notify target player in real time that someone waved Say Hi!
      const recentSameHi = tp.socialNotifs.some((n) => n.type === 'say_hi' && n.fromId === fromId && (Date.now() - Date.parse(n.at || 0)) < 60000)
      if (!recentSameHi) {
        pushSocialNotif(tp, {
          type: 'say_hi',
          fromId,
          fromNickname: p.nickname,
          text: `👋 ${p.nickname} waved Say Hi to you!`,
        })
      }

      if (p.hiGivenToday.ids.includes(toId)) {
        writeStore(store)
        return sendJson(res, 200, { ok: true, xpAdded: 0, alreadyGreeted: true, profile: summarizeProfile(p) })
      }
      p.hiGivenToday.ids.push(toId)
      let lootDrop = null
      if (p.hiGivenToday.ids.length <= 2) {
        p.inventory.popcorn_voucher = Number(p.inventory.popcorn_voucher || 0) + 1
        lootDrop = { id: 'popcorn_voucher', qty: 1, labelVi: '🍿 1× Phiếu Bắp Nước Rạp Phim Free', labelEn: '🍿 1× Free Cinema Popcorn & Drink Voucher' }
      }
      const resXp = awardPlayerXp(store, fromId, 5, body.fromNickname)
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: 5, lootDrop, alreadyGreeted: false, ...resXp })
    }

    if (path === '/api/player/friend' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const tid = String(body.targetId || '').trim()
      const tNick = String(body.targetNickname || 'Friend').trim().slice(0, 24)
      if (!pid || !tid || pid === tid || tid.startsWith('npc-')) return sendJson(res, 400, { error: 'You can only send friend requests to real players.' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const tp = ensurePlayerProfile(store, tid, tNick)

      if (p.friends.some((f) => f.id === tid)) {
        return sendJson(res, 200, { ok: true, status: 'already_friends', profile: summarizeProfile(p) })
      }

      // If target ALREADY sent us a friend request, accept mutually!
      const incomingIdx = p.friendRequestsIn.findIndex((r) => r.fromId === tid)
      if (incomingIdx >= 0) {
        const nowIso = new Date().toISOString()
        p.friendRequestsIn.splice(incomingIdx, 1)
        tp.friendRequestsOut = tp.friendRequestsOut.filter((r) => r.toId !== pid)
        p.socialNotifs = p.socialNotifs.filter((n) => !(n.type === 'friend_request' && n.fromId === tid))
        if (!p.friends.some((f) => f.id === tid)) p.friends.push({ id: tid, nickname: tp.nickname, since: nowIso })
        if (!tp.friends.some((f) => f.id === pid)) tp.friends.push({ id: pid, nickname: p.nickname, since: nowIso })
        pushSocialNotif(tp, {
          type: 'friend_accepted',
          fromId: pid,
          fromNickname: p.nickname,
          text: `🎉 ${p.nickname} accepted your friend request!`,
        })
        writeStore(store)
        return sendJson(res, 200, { ok: true, status: 'accepted_mutual', profile: summarizeProfile(p) })
      }

      if (p.friendRequestsOut.some((r) => r.toId === tid)) {
        return sendJson(res, 200, { ok: true, status: 'already_sent', profile: summarizeProfile(p) })
      }

      const nowIso = new Date().toISOString()
      p.friendRequestsOut.push({ toId: tid, toNickname: tp.nickname, at: nowIso })
      if (!tp.friendRequestsIn.some((r) => r.fromId === pid)) {
        tp.friendRequestsIn.push({ fromId: pid, fromNickname: p.nickname, at: nowIso })
      }
      pushSocialNotif(tp, {
        type: 'friend_request',
        fromId: pid,
        fromNickname: p.nickname,
        text: `🤝 ${p.nickname} sent you a friend request!`,
      })
      writeStore(store)
      return sendJson(res, 200, { ok: true, status: 'request_sent', profile: summarizeProfile(p) })
    }

    if (path === '/api/player/friend/respond' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const fromId = String(body.fromId || '').trim()
      const action = body.action === 'accept' ? 'accept' : 'decline'
      if (!pid || !fromId) return sendJson(res, 400, { error: 'playerId and fromId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const fp = ensurePlayerProfile(store, fromId)

      p.friendRequestsIn = p.friendRequestsIn.filter((r) => r.fromId !== fromId)
      fp.friendRequestsOut = fp.friendRequestsOut.filter((r) => r.toId !== pid)
      p.socialNotifs = p.socialNotifs.filter((n) => !(n.type === 'friend_request' && n.fromId === fromId))

      if (action === 'accept') {
        const nowIso = new Date().toISOString()
        if (!p.friends.some((f) => f.id === fromId)) p.friends.push({ id: fromId, nickname: fp.nickname, since: nowIso })
        if (!fp.friends.some((f) => f.id === pid)) fp.friends.push({ id: pid, nickname: p.nickname, since: nowIso })
        pushSocialNotif(fp, {
          type: 'friend_accepted',
          fromId: pid,
          fromNickname: p.nickname,
          text: `🎉 ${p.nickname} accepted your friend request!`,
        })
      } else {
        pushSocialNotif(fp, {
          type: 'friend_declined',
          fromId: pid,
          fromNickname: p.nickname,
          text: `ℹ️ ${p.nickname} chưa chấp nhận lời mời kết bạn lần này.`,
        })
      }
      writeStore(store)
      return sendJson(res, 200, { ok: true, action, profile: summarizeProfile(p) })
    }

    if (path === '/api/player/notifs/ack' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const notifId = String(body.notifId || '').trim()
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid)
      if (notifId) {
        p.socialNotifs = p.socialNotifs.filter((n) => n.id !== notifId)
      } else {
        // Keep unresponded friend_request notifs until user accepts/declines
        p.socialNotifs = p.socialNotifs.filter((n) => n.type === 'friend_request')
      }
      writeStore(store)
      return sendJson(res, 200, { ok: true, profile: summarizeProfile(p) })
    }

    if (path === '/api/player/gym' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const mid = String(body.machineId || 'gym-1').trim().slice(0, 24)
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const today = new Date().toISOString().slice(0, 10)
      if (!p.gymDoneToday || p.gymDoneToday.date !== today) p.gymDoneToday = { date: today, ids: [] }
      if (p.gymDoneToday.ids.includes(mid)) {
        return sendJson(res, 200, { ok: true, xpAdded: 0, alreadyTrained: true, profile: summarizeProfile(p) })
      }
      p.gymDoneToday.ids.push(mid)
      let lootDrop = null
      if (p.gymDoneToday.ids.length === 3) {
        p.inventory.candy_pack = Number(p.inventory.candy_pack || 0) + 2
        lootDrop = { id: 'candy_pack', qty: 2, labelVi: '🍬 2× Kẹo Trái Cây', labelEn: '🍬 2× Fruit Candies' }
      }
      const resXp = awardPlayerXp(store, pid, 5, body.nickname, 8)
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: 5, coinsAdded: 8, lootDrop, alreadyTrained: false, ...resXp })
    }

    if (path === '/api/player/story-ack' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const chapter = Math.max(1, Math.min(4, Number(body.chapter || 3)))
      if (pid) {
        const store = readStore()
        const p = ensurePlayerProfile(store, pid)
        p.storyChapterSeen = Math.max(Number(p.storyChapterSeen || 0), chapter)
        if (chapter >= 3) p.storyLv3Seen = true
        writeStore(store)
        return sendJson(res, 200, { ok: true, profile: summarizeProfile(p) })
      }
      return sendJson(res, 200, { ok: true })
    }

    if (path === '/api/ward/state' && req.method === 'GET') {
      const store = readStore()
      const beds = buildWardBedsState(store).map(({ ticketId: _tid, ...pub }) => pub)
      return sendJson(res, 200, { ok: true, beds, menu: getTodayCanteenMenu(), drinks: WARD_DRINK_POOL })
    }

    if (path === '/api/ward/deliver-drink' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const bedNum = Number(body.bed || 1)
      if (!pid || bedNum < 1 || bedNum > 10) return sendJson(res, 400, { error: 'Invalid delivery request' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const curLvl = computePlayerLevel(p).level
      // V26 Step 1: All zones & activities unlocked for Lv.1!
      const now = Date.now()
      p.drinkTripTimes = (p.drinkTripTimes || []).filter((ts) => now - ts < 600000)
      const isLastInBatch = body.isLastInBatch !== false
      if (p.drinkTripTimes.length >= 3 && !body.inActiveBatch) {
        const waitSec = Math.max(1, Math.ceil((600000 - (now - Math.min(...p.drinkTripTimes))) / 1000))
        return sendJson(res, 429, { error: `⏳ Free Drink shifts resting! Next shift ready in ${Math.ceil(waitSec / 60)}m.`, waitSec })
      }
      if (isLastInBatch) p.drinkTripTimes.push(now)
      const tray = getTrayMeta(p.equippedTray)
      const beds = buildWardBedsState(store)
      const targetBed = beds.find((b) => b.bed === bedNum)
      p.deliveriesCount = Number(p.deliveriesCount || 0) + 1
      p.assignedDrinkBed = (bedNum % 10) + 1
      store.wardOrderSeeds[bedNum] = Number(store.wardOrderSeeds[bedNum] || 0) + 1
      store.hospitalXp = Number(store.hospitalXp || 0) + 5
      const heal = healWardBed(store, bedNum, 30)
      const coinsEarned = Math.round(20 * (1 + (tray.coinBonus || 0)))
      let lootDrop = null
      if (p.deliveriesCount % 3 === 0) {
        const isBone = Math.random() < 0.5
        p.inventory[isBone ? 'pet_bone' : 'pet_pate'] = Number(p.inventory[isBone ? 'pet_bone' : 'pet_pate'] || 0) + 1
        lootDrop = isBone
          ? { id: 'pet_bone', qty: 1, labelVi: '🦴 1× Xương Cún (4F)', labelEn: '🦴 1× Dog Bone (4F)' }
          : { id: 'pet_pate', qty: 1, labelVi: '🐟 1× Pate Mèo (4F)', labelEn: '🐟 1× Cat Pate (4F)' }
      }
      const resXp = awardPlayerXp(store, pid, 15, body.nickname, coinsEarned)
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: 15, coinsAdded: coinsEarned, lootDrop, occupant: targetBed, heal, ...resXp })
    }

    if (path === '/api/canteen/menu' && req.method === 'GET') {
      const store = readStore()
      return sendJson(res, 200, { ok: true, menu: getTodayCanteenMenu(), beds: buildWardBedsState(store) })
    }


    if (path === '/api/canteen/pickup-mission' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const bedNum = Number(body.bed || 1)
      if (!pid || bedNum < 1 || bedNum > 10) return sendJson(res, 400, { error: 'Invalid pickup request' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const curLvl = computePlayerLevel(p).level
      // V26 Step 1: Unlocked for Lv.1!
      const now = Date.now()
      p.foodTripTimes = (p.foodTripTimes || []).filter((ts) => now - ts < 900000)
      if (p.activeDeliveries.length === 0 && p.foodTripTimes.length >= 3) {
        const waitSec = Math.max(1, Math.ceil((900000 - (now - Math.min(...p.foodTripTimes))) / 1000))
        return sendJson(res, 429, { error: `⏳ Kitchen shift resting! Next delivery batch in ${Math.ceil(waitSec / 60)}m.`, waitSec })
      }
      const tray = getTrayMeta(p.equippedTray)
      if (p.activeDeliveries.some((d) => Number(d.bed) === bedNum)) {
        return sendJson(res, 400, { error: `Bed #${bedNum} is already on your tray! Deliver it first.` })
      }
      if (p.activeDeliveries.length >= tray.capacity) {
        return sendJson(res, 400, { error: `Tray full (${p.activeDeliveries.length}/${tray.capacity})! Deliver current meals first or buy a bigger Tray at SunnyCare Market!` })
      }
      const beds = buildWardBedsState(store)
      const targetBed = beds.find((b) => b.bed === bedNum)
      const prepCost = Number(targetBed?.foodOrder?.prepCostCoins ?? 10)
      const xpReward = Number(targetBed?.foodOrder?.xpReward ?? 25)
      const coinReward = Math.round(Number(targetBed?.foodOrder?.coinReward ?? 38) * (1 + (tray.coinBonus || 0)))
      if (Number(p.coins || 0) < prepCost) {
        return sendJson(res, 400, { error: `Need ${prepCost} 🪙 kitchen deposit (you have ${Number(p.coins || 0)} 🪙).` })
      }
      p.coins = Math.max(0, Number(p.coins || 0) - prepCost)
      p.activeDeliveries.push({
        bed: bedNum,
        nickname: targetBed?.nickname || `Bed #${bedNum}`,
        prepCostCoins: prepCost,
        xpReward,
        coinReward,
        at: now,
      })
      writeStore(store)
      return sendJson(res, 200, {
        ok: true,
        prepCostCoins: prepCost,
        xpReward,
        coinReward,
        activeDeliveries: p.activeDeliveries,
        trayCapacity: tray.capacity,
        profile: summarizeProfile(p),
      })
    }

    if (path === '/api/canteen/cancel-mission' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const refund = (p.activeDeliveries || []).reduce((acc, d) => acc + Number(d.prepCostCoins || 0), 0)
      p.coins = Math.round(Number(p.coins || 0) + refund)
      p.activeDeliveries = []
      writeStore(store)
      return sendJson(res, 200, { ok: true, refundedCoins: refund, profile: summarizeProfile(p) })
    }

    if (path === '/api/canteen/deliver-food' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const bedNum = Number(body.bed || 1)
      if (!pid || bedNum < 1 || bedNum > 10) return sendJson(res, 400, { error: 'Invalid food delivery' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const curLvl = computePlayerLevel(p).level
      // V26 Step 1: Unlocked for Lv.1!
      const idx = (p.activeDeliveries || []).findIndex((d) => Number(d.bed) === bedNum)
      if (idx < 0) return sendJson(res, 400, { error: `You are not carrying a Canteen meal for Bed #${bedNum}!` })
      const [order] = p.activeDeliveries.splice(idx, 1)
      if (p.activeDeliveries.length === 0) {
        p.foodTripTimes = (p.foodTripTimes || []).filter((ts) => Date.now() - ts < 900000)
        p.foodTripTimes.push(Date.now())
      }
      const beds = buildWardBedsState(store)
      const targetBed = beds.find((b) => b.bed === bedNum)
      const xpReward = Number(order.xpReward || 25)
      const coinReward = Number(order.coinReward || 38)
      p.deliveriesCount = Number(p.deliveriesCount || 0) + 1
      p.assignedFoodBed = ((bedNum + 2) % 10) + 1
      store.wardOrderSeeds[bedNum] = Number(store.wardOrderSeeds[bedNum] || 0) + 1
      store.hospitalXp = Number(store.hospitalXp || 0) + 10
      const heal = healWardBed(store, bedNum, 40)
      const resXp = awardPlayerXp(store, pid, xpReward, body.nickname, coinReward)
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: xpReward, coinsAdded: coinReward, remainingDeliveries: p.activeDeliveries, occupant: targetBed, heal, ...resXp })
    }

    if (path === '/api/ebm/media' && req.method === 'GET') {
      const rawP = String(urlObj.searchParams.get('path') || '').trim()
      if (!rawP || rawP.includes('..') || rawP.includes('\\') || /^(?:https?:|\/\/|file:|data:)/i.test(rawP) || !/^[a-zA-Z0-9/_.,-]+$/.test(rawP)) {
        return sendJson(res, 400, { error: 'Invalid relative media path' })
      }
      const targetUrl = `${MED_SNACK_URL}${rawP.startsWith('/') ? '' : '/'}${rawP}`
      try {
        const mr = await fetch(targetUrl, { signal: AbortSignal.timeout(5000), redirect: 'error' })
        if (!mr.ok) return sendJson(res, 404, { error: 'Image not found' })
        const ctype = String(mr.headers.get('content-type') || '').toLowerCase()
        if (!ctype.startsWith('image/')) return sendJson(res, 403, { error: 'Only image/* media allowed' })
        const buf = Buffer.from(await mr.arrayBuffer())
        res.writeHead(200, { 'Content-Type': ctype, 'Cache-Control': 'public, max-age=3600' })
        res.end(buf)
        return
      } catch {
        return sendJson(res, 404, { error: 'Med Snack image unreachable' })
      }
    }

    if (path === '/api/ebm/case' && req.method === 'GET') {
      const pid = String(urlObj.searchParams.get('playerId') || '').trim()
      const bedNum = Number(urlObj.searchParams.get('bed') || 1)
      const reqLang = String(urlObj.searchParams.get('lang') || 'en').toLowerCase() === 'vi' ? 'vi' : 'en'
      const store = readStore()
      const p = pid ? ensurePlayerProfile(store, pid) : null
      const curLvl = p ? computePlayerLevel(p).level : 3
      // V26 Step 1: EBM cases open for all levels!
      const item = await fetchEbmCaseMedSnackAware(p?.completedEbmIds || [], bedNum, reqLang)
      const { verdict: _v, explanationEn: _ee, explanationVi: _ev, ...safeCase } = item
      return sendJson(res, 200, { ok: true, ebmCase: safeCase })
    }

    if (path === '/api/ebm/answer' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const caseId = String(body.caseId || '').trim()
      const answer = normalizeEbmVerdict(body.answer)
      if (!pid || !caseId) return sendJson(res, 400, { error: 'playerId and caseId required' })
      let item = ebmCacheById.get(caseId) || FALLBACK_EBM_CASES.find((c) => c.id === caseId)
      if (!item) {
        try {
          const db = getMedSnackDb()
          if (db) {
            const row = db.prepare('SELECT id, pmid, title, body, verdict, extra FROM cases WHERE id = ?').get(caseId)
            if (row) {
              let ex = {}
              try { ex = row.extra ? JSON.parse(row.extra) : {} } catch {}
              const v = normalizeEbmVerdict(row.verdict || ex.final_decision)
              item = { id: row.id, verdict: v, explanationEn: ex.long_answer || `Verdict: ${v.toUpperCase()}`, explanationVi: ex.explanation_vi || ex.long_answer || `Đáp án chuẩn: ${v === 'yes' ? 'CÓ' : v === 'no' ? 'KHÔNG' : 'CHƯA RÕ'}.` }
            }
          }
        } catch {}
      }
      if (!item) return sendJson(res, 404, { error: 'EBM case not found' })
      const correct = answer === item.verdict
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      let xpAdded = 0
      let leveledUp = false
      let profile = summarizeProfile(p)
      const todayEbm = new Date().toISOString().slice(0, 10)
      if (!p.ebmDoneToday || p.ebmDoneToday.date !== todayEbm) p.ebmDoneToday = { date: todayEbm, count: 0 }
      if (correct && !p.completedEbmIds.includes(caseId) && p.ebmDoneToday.count < 5) {
        p.completedEbmIds.push(caseId)
        p.ebmCorrectCount = Number(p.ebmCorrectCount || 0) + 1
        p.ebmDoneToday.count += 1
        const bonusXp = p.inventory?.gear_stethoscope ? 5 : 0
        const r = awardPlayerXp(store, pid, 25 + bonusXp, body.nickname, 30)
        xpAdded = 25 + bonusXp
        leveledUp = r.leveledUp
        profile = r.profile
        store.hospitalXp = Number(store.hospitalXp || 0) + 10
        writeStore(store)
      }
      return sendJson(res, 200, {
        ok: true,
        correct,
        expectedVerdict: item.verdict,
        explanationVi: item.explanationVi,
        explanationEn: item.explanationEn,
        xpAdded,
        leveledUp,
        profile,
      })
    }


    // =========================================================================
    // V12 ROUTES: END-SESSION (12H), URINE 30S, RESTROOM, FLOOR 2 TASKS, FLOOR 3 CHAPEL (24H), FLOOR 4 ROOFTOP PETS (ADOPT AT LV.4!)
    // =========================================================================
    const endSessMatch = path.match(/^\/api\/ticket\/([a-zA-Z0-9-]+)\/end-session$/)
    if (endSessMatch && req.method === 'POST') {
      const store = readStore()
      const ticket = store.tickets.find((t) => t.id === endSessMatch[1])
      if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
      const nowIso = new Date().toISOString()
      ticket.status = 'completed'
      ticket.sideChair = null
      ticket.sideChairReason = null
      clearTurnTimer(ticket)
      setDoctorActivity(ticket.id, 'idle')
      ticket.messages.push({
        id: `msg-${randomUUID().slice(0, 8)}`,
        role: 'system',
        kind: 'session_ended',
        text: '🚶 Visitor chose to walk around the hospital first and can check in again later.',
        at: nowIso,
      })
      ticket.updatedAt = nowIso
      const p = ensurePlayerProfile(store, ticket.playerId, ticket.nickname)
      p.checkinCooldownUntil = 0
      store.nowServing = getActiveNowServing(store)
      writeStore(store)
      return sendJson(res, 200, { ok: true, ticket, cooldownUntil: 0, profile: summarizeProfile(p) })
    }

    if (path === '/api/player/urine-quest' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const ticketId = String(body.ticketId || '').trim()
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const uProf = ensurePlayerProfile(store, pid, body.nickname)
      const uToday = new Date().toISOString().slice(0, 10)
      if (!uProf.urineDoneToday || uProf.urineDoneToday.date !== uToday) uProf.urineDoneToday = { date: uToday, count: 0, lastAt: 0 }
      if (uProf.urineDoneToday.count >= 3 || (Date.now() - Number(uProf.urineDoneToday.lastAt || 0)) < 180000) {
        return sendJson(res, 200, { ok: true, xpAdded: 0, cooldown: true, profile: summarizeProfile(uProf) })
      }
      uProf.urineDoneToday.count += 1
      uProf.urineDoneToday.lastAt = Date.now()
      const resXp = awardPlayerXp(store, pid, 20, body.nickname)
      if (ticketId) {
        const ticket = store.tickets.find((t) => t.id === ticketId)
        if (ticket) {
          ticket.messages.push({
            id: `msg-${randomUUID().slice(0, 8)}`,
            role: 'system',
            kind: 'urine_sample',
            // [V26_1B_SRV_URINE_I18N]
            text: ticket.language === 'vi' ? '🧪 Bệnh nhân đã hoàn thành nhiệm vụ chạy ra Phòng Vệ Sinh lấy mẫu nước tiểu và quay lại ghế kịp trong 30 giây! (+20 XP)' : '🧪 Patient completed the 30-second restroom urine sample task and returned on time! (+20 XP)',
            at: new Date().toISOString(),
          })
          ticket.updatedAt = new Date().toISOString()
        }
      }
      store.hospitalXp = Number(store.hospitalXp || 0) + 5
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: 20, ...resXp })
    }

    if (path === '/api/player/restroom' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const today = new Date().toISOString().slice(0, 10)
      if (p.restroomDoneDate === today) return sendJson(res, 200, { ok: true, xpAdded: 0, alreadyDone: true, profile: summarizeProfile(p) })
      p.restroomDoneDate = today
      p.inventory.med_bill_voucher = Number(p.inventory.med_bill_voucher || 0) + 1
      const lootDrop = { id: 'med_bill_voucher', qty: 1, labelVi: '💊 1× Gói Thuốc Trả Viện Phí', labelEn: '💊 1× Hospital Bill-Pay Medicine' }
      const resXp = awardPlayerXp(store, pid, 5, body.nickname, 8)
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: 5, coinsAdded: 8, lootDrop, alreadyDone: false, ...resXp })
    }

    if (path === '/api/player/floor2-task' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const taskId = String(body.taskId || 'xray').trim().slice(0, 24)
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const today = new Date().toISOString().slice(0, 10)
      if (!p.floor2DoneToday || p.floor2DoneToday.date !== today) p.floor2DoneToday = { date: today, ids: [] }
      if (!p.taskCooldowns || typeof p.taskCooldowns !== 'object') p.taskCooldowns = {}
      const now = Date.now()
      if (!p.floor2RunsToday || p.floor2RunsToday.date !== today) p.floor2RunsToday = { date: today, counts: {} }
      const runsToday = Number(p.floor2RunsToday.counts[taskId] || 0)
      if (runsToday >= 2) {
        return sendJson(res, 200, { ok: true, xpAdded: 0, dailyCapReached: true, profile: summarizeProfile(p) })
      }
      const lastAt = Number(p.taskCooldowns[taskId] || 0)
      const cdMs = 600000
      if (now - lastAt < cdMs) {
        const waitSec = Math.ceil((cdMs - (now - lastAt)) / 1000)
        return sendJson(res, 200, { ok: true, xpAdded: 0, cooldownSec: waitSec, profile: summarizeProfile(p) })
      }
      p.taskCooldowns[taskId] = now
      p.floor2RunsToday.counts[taskId] = runsToday + 1
      p.totalLabTasksCount = Number(p.totalLabTasksCount || 0) + 1
      if (!p.floor2DoneToday.ids.includes(taskId)) p.floor2DoneToday.ids.push(taskId)
      const xpMap = { xray: 15, urine_lab: 18, lab: 12, ultrasound: 12, pharmacy: 12, physio: 10, library: 10 }
      const reward = Number(xpMap[taskId] || 20)
      const resXp = awardPlayerXp(store, pid, reward, body.nickname)
      store.hospitalXp = Number(store.hospitalXp || 0) + 5
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: reward, cooldownSec: 0, ...resXp })
    }

    if (path === '/api/rooftop/pet-care' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const petId = String(body.petId || '').trim()
      if (!pid || !ALLOWED_ROOFTOP_PET_IDS.has(petId)) return sendJson(res, 400, { error: 'Invalid pet' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      if (!p.petCareCounts || typeof p.petCareCounts !== 'object') p.petCareCounts = {}
      if (!p.petCareLastAt || typeof p.petCareLastAt !== 'object') p.petCareLastAt = {}
      const now = Date.now()
      const last = Number(p.petCareLastAt[petId] || 0)
      if (now - last < 8000) {
        return sendJson(res, 200, { ok: true, xpAdded: 0, cooldownSec: Math.ceil((8000 - (now - last)) / 1000), careCount: Number(p.petCareCounts[petId] || 0), profile: summarizeProfile(p) })
      }
      p.petCareLastAt[petId] = now
      p.petCareCounts[petId] = Number(p.petCareCounts[petId] || 0) + 1
      const today = new Date().toISOString().slice(0, 10)
      if (!p.petCareDoneToday || p.petCareDoneToday.date !== today) p.petCareDoneToday = { date: today, ids: [] }
      const firstToday = !p.petCareDoneToday.ids.includes(petId)
      if (firstToday) p.petCareDoneToday.ids.push(petId)
      const xpGain = firstToday ? 10 : 4
      const coinsGain = firstToday ? 12 : 5
      const resXp = awardPlayerXp(store, pid, xpGain, body.nickname, coinsGain)
      writeStore(store)
      return sendJson(res, 200, { ok: true, xpAdded: xpGain, coinsAdded: coinsGain, careCount: p.petCareCounts[petId], canAdoptNow: p.petCareCounts[petId] >= 3, ...resXp })
    }

    if (path === '/api/rooftop/adopt' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const petId = String(body.petId || '').trim()
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const curLvl = computePlayerLevel(p).level
      if (petId && !ALLOWED_ROOFTOP_PET_IDS.has(petId)) return sendJson(res, 400, { error: 'Invalid petId' })
      const cares = Number(p.petCareCounts?.[petId] || 0)
      const canAdoptFree = cares >= 3 || curLvl >= 2
      if (petId && !canAdoptFree) {
        if (body.buyCollar && Number(p.coins || 0) >= 150) {
          p.coins = Math.max(0, Number(p.coins || 0) - 150)
        } else {
          return sendJson(res, 403, { error: `🐾 Care for this pet ${Math.max(1, 3 - cares)} more time(s) (or reach Lv.2 / buy Pet Collar 150 🪙) to adopt!` })
        }
      }
      p.adoptedPetId = petId
      writeStore(store)
      return sendJson(res, 200, { ok: true, adoptedPetId: petId, profile: summarizeProfile(p) })
    }

    if (path === '/api/player/pay-bill' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const targetId = String(body.targetId || 'npc').trim()
      const targetName = String(body.targetNickname || 'Patient').trim().slice(0, 24)
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      if (Number(p.inventory?.med_bill_voucher || 0) <= 0) {
        return sendJson(res, 400, { error: 'Wash hands at the WC sink (1F) to get free Hospital Bill-Pay Medicine first!' })
      }
      p.inventory.med_bill_voucher -= 1
      const resXp = awardPlayerXp(store, pid, 10, body.nickname, 12)
      const isRealTarget = targetId && !targetId.startsWith('npc') && targetId !== pid
      if (isRealTarget) {
        const tp = ensurePlayerProfile(store, targetId, targetName)
        awardPlayerXp(store, targetId, 5, targetName, 25)
        pushSocialNotif(tp, {
          type: 'bill_paid',
          fromId: pid,
          fromNickname: p.nickname,
          text: `💊🎉 ${p.nickname} vừa thanh toán sạch hóa đơn viện phí cho bạn! (+25 🪙 miễn phí 100% lol)`,
        })
      }
      store.hospitalXp = Number(store.hospitalXp || 0) + 5
      writeStore(store)
      return sendJson(res, 200, { ok: true, targetId, targetName, isRealTarget, xpAdded: 10, coinsAdded: 12, ...resXp })
    }

    if (path === '/api/chapel/comfort' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const targetId = String(body.targetId || 'chapel_npc').trim()
      const targetName = String(body.targetNickname || 'Visitor').trim().slice(0, 24)
      if (!pid) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      const p = ensurePlayerProfile(store, pid, body.nickname)
      const today = new Date().toISOString().slice(0, 10)
      if (!p.chapelComfortToday || p.chapelComfortToday.date !== today) p.chapelComfortToday = { date: today, ids: [] }
      const already = p.chapelComfortToday.ids.includes(targetId) || p.chapelComfortToday.ids.length >= 2
      let lootDrop = null, xpAdded = 0, coinsAdded = 0
      if (!already) {
        p.chapelComfortToday.ids.push(targetId)
        xpAdded = 10; coinsAdded = 12
        const dropBone = Math.random() < 0.5
        lootDrop = dropBone
          ? { id: 'pet_bone', qty: 1, labelVi: '🦴 1× Xương Cún (mang lên 4F phát thú cưng!)', labelEn: '🦴 1× Dog Bone (take to 4F pets!)' }
          : { id: 'pet_pate', qty: 1, labelVi: '🐟 1× Pate Mèo (mang lên 4F phát thú cưng!)', labelEn: '🐟 1× Cat Pate (take to 4F pets!)' }
        p.inventory[lootDrop.id] = Number(p.inventory[lootDrop.id] || 0) + 1
      }
      if (targetId && !targetId.startsWith('chapel_') && !targetId.startsWith('npc') && targetId !== pid) {
        const tp = ensurePlayerProfile(store, targetId, targetName)
        pushSocialNotif(tp, {
          type: 'chapel_amen',
          fromId: pid,
          fromNickname: p.nickname,
          text: `🙏🕊️ ${p.nickname} đã gửi lời an ủi & Say Amen cho bạn tại Nhà Nguyện 3F!`,
        })
      }
      const resXp = (xpAdded || coinsAdded) ? awardPlayerXp(store, pid, xpAdded, body.nickname, coinsAdded) : { profile: summarizeProfile(p), leveledUp: false }
      writeStore(store)
      return sendJson(res, 200, { ok: true, targetName, xpAdded, coinsAdded, lootDrop, alreadyDone: already, ...resXp })
    }

    if (path === '/api/chapel/prayers' && req.method === 'GET') {
      const store = readStore()
      const prayers = getActiveChapelPrayers(store)
      writeStore(store)
      return sendJson(res, 200, { ok: true, prayers })
    }

    if (path === '/api/chapel/prayers' && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const text = String(body.text || '').trim().slice(0, 480)
      if (text.length < 4) return sendJson(res, 400, { error: 'Please write at least 4 characters.' })
      if (ABUSIVE_RX.test(text)) return sendJson(res, 400, { error: 'Please keep the Prayer Chapel kind and respectful.' })
      const store = readStore()
      getActiveChapelPrayers(store)
      const now = Date.now()
      const prayer = {
        id: `pry-${randomUUID().slice(0, 8)}`,
        text,
        candles: 1,
        createdAt: new Date(now).toISOString(),
        expiresAt: now + PRAYER_TTL_MS,
        replies: [],
      }
      store.chapelPrayers.unshift(prayer)
      if (store.chapelPrayers.length > 80) store.chapelPrayers = store.chapelPrayers.slice(0, 80)
      let xpAdded = 0; let leveledUp = false; let profile = null
      if (pid) {
        const p = ensurePlayerProfile(store, pid, body.nickname)
        const today = new Date().toISOString().slice(0, 10)
        if (p.chapelDoneDate !== today) {
          p.chapelDoneDate = today
          const r = awardPlayerXp(store, pid, 10, body.nickname)
          xpAdded = 10; leveledUp = r.leveledUp; profile = r.profile
        } else profile = summarizeProfile(p)
      }
      writeStore(store)
      return sendJson(res, 201, { ok: true, prayer, prayers: getActiveChapelPrayers(store), xpAdded, leveledUp, profile })
    }

    const chapelReplyMatch = path.match(/^\/api\/chapel\/prayers\/([a-zA-Z0-9-]+)\/reply$/)
    if (chapelReplyMatch && req.method === 'POST') {
      const body = await readBody(req)
      const pid = String(body.playerId || '').trim()
      const text = String(body.text || '').trim().slice(0, 320)
      if (text.length < 2) return sendJson(res, 400, { error: 'Please write a short comforting reply.' })
      if (ABUSIVE_RX.test(text)) return sendJson(res, 400, { error: 'Please send a warm, respectful message.' })
      const store = readStore()
      getActiveChapelPrayers(store)
      const target = store.chapelPrayers.find((pr) => pr.id === chapelReplyMatch[1])
      if (!target) return sendJson(res, 404, { error: 'This prayer has expired (24h) or no longer exists.' })
      if (!Array.isArray(target.replies)) target.replies = []
      target.replies.push({ id: `rep-${randomUUID().slice(0, 8)}`, text, at: new Date().toISOString() })
      let xpAdded = 0; let leveledUp = false; let profile = null
      if (pid) {
        const p = ensurePlayerProfile(store, pid, body.nickname)
        const today = new Date().toISOString().slice(0, 10)
        if (p.chapelDoneDate !== today) {
          p.chapelDoneDate = today
          const r = awardPlayerXp(store, pid, 10, body.nickname)
          xpAdded = 10; leveledUp = r.leveledUp; profile = r.profile
        } else profile = summarizeProfile(p)
      }
      writeStore(store)
      return sendJson(res, 200, { ok: true, prayers: getActiveChapelPrayers(store), xpAdded, leveledUp, profile })
    }

    const chapelCandleMatch = path.match(/^\/api\/chapel\/prayers\/([a-zA-Z0-9-]+)\/candle$/)
    if (chapelCandleMatch && req.method === 'POST') {
      const store = readStore()
      getActiveChapelPrayers(store)
      const target = store.chapelPrayers.find((pr) => pr.id === chapelCandleMatch[1])
      if (!target) return sendJson(res, 404, { error: 'Not found' })
      target.candles = Number(target.candles || 0) + 1
      writeStore(store)
      return sendJson(res, 200, { ok: true, prayers: getActiveChapelPrayers(store) })
    }

    if (path === '/api/lobby/xp' && req.method === 'POST') {
      const body = await readBody(req)
      const delta = Math.max(0, Math.min(25, Number(body.delta || 5)))
      const store = readStore()
      store.hospitalXp = Number(store.hospitalXp || 0) + delta
      writeStore(store)
      return sendJson(res, 200, { ok: true, hospital: computeHospitalProgress(store, activePlayers.size) })
    }

    // --- EPHEMERAL 3-SECOND PUBLIC SHOUT (TEXT + IMAGE, RAM-ONLY, ZERO DISK) ---
    if (path === '/api/lobby/shout' && req.method === 'POST') {
      const body = await readBody(req, 2 * 1024 * 1024)
      const playerId = String(body.playerId || '').trim().slice(0, 48)
      const isDir = Boolean(getAuthorizedStaff(req, urlObj))
      if (!playerId) return sendJson(res, 400, { error: 'playerId required' })
      const store = readStore()
      if (!isDir && isBanned(store, playerId, clientIp)) {
        return sendJson(res, 403, { banned: true, error: 'You are permanently banned from LobbyMed.' })
      }
      const text = String(body.text || '').trim().slice(0, 180)
      let imageDataUrl = ''
      const rawImg = String(body.imageDataUrl || '').trim()
      if (rawImg) {
        if (!/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(rawImg)) {
          return sendJson(res, 400, { error: 'Image format not supported. Please choose PNG, JPG, WEBP, or GIF.' })
        }
        if (rawImg.length > 850000) {
          return sendJson(res, 400, { error: 'Image too large even after compression. Try a smaller photo.' })
        }
        imageDataUrl = rawImg
      }
      if (!text && !imageDataUrl) return sendJson(res, 400, { error: 'Please type a message or choose an image.' })

      if (!isDir && text && ABUSIVE_RX.test(text)) {
        const strikes = (strikeCounts.get(playerId) || 0) + 1
        strikeCounts.set(playerId, strikes)
        if (strikes >= 3) {
          banPlayer(store, playerId, clientIp)
          writeStore(store)
          return sendJson(res, 403, { banned: true, error: '🤖 Moderation Bot: Permanently banned for repeated rude/abusive messages (3/3 strikes).' })
        }
        return sendJson(res, 400, {
          moderated: true,
          strikes,
          error: `🤖 Moderation Bot Warning (${strikes}/3): Rude or abusive language is not allowed here. 3 strikes = permanent ban.`,
        })
      }

      const actor = activePlayers.get(playerId)
      const now = Date.now()
      const shout = {
        id: `sh-${randomUUID().slice(0, 8)}`,
        playerId,
        isDirector: isDir,
        nickname: isDir ? String(body.nickname || actor?.nickname || '👑 Viện Trưởng').slice(0, 32) : String(actor?.nickname || body.nickname || 'Visitor').slice(0, 20),
        text,
        imageDataUrl,
        x: Number(actor?.x ?? body.x ?? 0),
        z: Number(actor?.z ?? body.z ?? 4.5),
        inRoom: Boolean(actor?.inRoom ?? body.inRoom),
        at: now,
        expiresAt: now + 4200, // 3s display + polling cushion, RAM only!
      }
      publicShouts.push(shout)
      pruneEphemeral()
      return sendJson(res, 200, { ok: true, id: shout.id })
    }

    // --- PATIENT TICKET API ---
    if (path === '/api/ticket' && req.method === 'POST') {
      const body = await readBody(req)
      const nickname = String(body.nickname || '').trim().slice(0, 24)
      const bodySystem = String(body.bodySystem || '').trim().slice(0, 32)
      const bodySystemLabel = String(body.bodySystemLabel || '').trim().slice(0, 60)
      const selectedSymptoms = Array.isArray(body.selectedSymptoms)
        ? body.selectedSymptoms.map((s) => String(s || '').trim().slice(0, 80)).filter(Boolean).slice(0, 12)
        : []
      const noteText = String(body.symptoms || body.note || '').trim().slice(0, 1200)
      const assembledParts = []
      if (bodySystemLabel) assembledParts.push(`[${bodySystemLabel}]`)
      if (selectedSymptoms.length) assembledParts.push(selectedSymptoms.join(', '))
      if (noteText && (!selectedSymptoms.length || !noteText.startsWith('['))) assembledParts.push(noteText)
      const symptoms = (assembledParts.join(' — ') || noteText).trim().slice(0, 1400)
      const email = String(body.email || '').trim().slice(0, 120)
      const color = String(body.color || '#4f8a8b').slice(0, 16)
      const playerId = String(body.playerId || randomUUID().slice(0, 12)).slice(0, 48)
      const store = readStore()
      if (isBanned(store, playerId, clientIp)) {
        return sendJson(res, 403, { banned: true, error: 'You have been permanently banned from SunnyCare Hospital.' })
      }
      const existingProf = ensurePlayerProfile(store, playerId, nickname)
      existingProf.checkinCooldownUntil = 0
      if (nickname.length < 2) return sendJson(res, 400, { error: 'Please enter a nickname (2+ chars).' })
      if (symptoms.length < 2 && selectedSymptoms.length === 0) return sendJson(res, 400, { error: 'Please select at least one symptom or briefly describe how you feel.' })

      // V26 Step 1: Duplicate Ticket Guard — reuse active ticket instead of spawning duplicates!
      const activeExisting = (store.tickets || []).find(
        (t) => t.playerId === playerId && ['waiting', 'called', 'in_consult'].includes(t.status)
      )
      if (activeExisting) {
        const curSess = getAuthorizedPlayerSession(req, urlObj)
        const issuedTok = curSess && curSess.playerId === playerId ? extractPlayerToken(req, urlObj) : issuePlayerToken(playerId, '', playerId.startsWith('guest-'))
        const { clientIp: _cip, ...safeExisting } = activeExisting
        // [V26_1C_DEDUP_NO_REWARD] Never double-award XP/coins on duplicate check-in
        return sendJson(res, 200, { ticket: safeExisting, playerToken: issuedTok, duplicateMerged: true, xpAdded: 0, coinsAdded: 0, profile: summarizeProfile(existingProf), queueStatus: computeTicketQueueStatusV261A(store, activeExisting) })
      }

      const num = store.nextTicketNum
      store.nextTicketNum = num + 1
      store.hospitalXp = Number(store.hospitalXp || 0) + 10
      const ticketCode = `A${String(num).padStart(3, '0')}`
      const nowIso = new Date().toISOString()
      const rawLang = String(body.language || '').trim().toLowerCase()
      const language = ALLOWED_LANGS.has(rawLang) ? rawLang : detectLanguage(symptoms)
      const byNum = Number(body.birthYear)
      const nowYear = new Date().getFullYear()
      const birthYear = Number.isInteger(byNum) && byNum >= 1900 && byNum <= nowYear ? byNum : null
      const age = birthYear ? nowYear - birthYear : null
      const isUnder18 = Boolean(body.isUnder18) || (age !== null && age < 18)
      const explicitDept = String(body.department || '').trim().toLowerCase()
      const department = ALLOWED_DEPARTMENTS.has(explicitDept) ? explicitDept : assignDepartment(bodySystem, selectedSymptoms, symptoms)

      const ticket = {
        id: `tkt-${randomUUID().slice(0, 10)}`,
        ticketCode, playerId, clientIp, nickname, email, color, symptoms,
        bodySystem: bodySystem || 'general',
        bodySystemLabel: bodySystemLabel || '',
        selectedSymptoms,
        department,
        language,
        isUnder18,
        intake: { birth_year: birthYear, age, is_under_18: isUnder18, duration: null, severity: null },
        normalizedTerms: null,
        searchHistory: [],
        bandageZone: 'none',
        status: 'in_consult',
        screeningStage: 1,
        screeningComplete: false,
        screeningAnswers: [],
        urgentFlag: false,
        doctorRepliedYet: false,
        meiNudgeSent: false,
        createdAt: nowIso, updatedAt: nowIso,
        messages: [{ id: `msg-${randomUUID().slice(0, 8)}`, role: 'patient', kind: 'intake', text: symptoms, at: nowIso }],
        clinicAdvice: null, labSubmission: null, labResult: null, notification: '',
        sideChair: null, sideChairReason: null, turnDeadlineAt: null, lastDoctorMessageAt: null, pingedAt: null,
      }
      ticket.messages.push(buildScreeningGreetingMsg(ticket))
      store.tickets.unshift(ticket)
      // [V26_1E_CHECKIN_EMERGENCY]
      applyCriticalEmergencyOnTicketV261E(ticket, `${symptoms} ${(selectedSymptoms || []).join(' ')}`)
      // [V26_1C_CHECKIN_REWARD_30_25]
      const ciProf = ensurePlayerProfile(store, playerId, nickname)
      ciProf.hasCheckedIn = true
      const ciRewardRes = awardPlayerXp(store, playerId, 30, nickname, 25)
      const _ciEvNow = Date.now()
      recentEvents.push({ id: `ev-${randomUUID().slice(0, 8)}`, type: 'checkin', nickname: ticket.nickname, ticketCode: ticket.ticketCode, at: _ciEvNow, expiresAt: _ciEvNow + 14000 })
      if (recentEvents.length > 20) recentEvents.shift()
      pushEvent(store, 'new_ticket', ticket)
      triggerMuseWakeIfReady(store)
      writeStore(store)
      activePlayers.set(playerId, { id: playerId, role: 'patient', isDoctor: false, nickname, ticketCode, color, inRoom: false, x: -7.5, z: -2.0, emote: '', emoteAt: 0, lastSeen: Date.now() })
      const curSess = getAuthorizedPlayerSession(req, urlObj)
      const issuedTok = curSess && curSess.playerId === playerId ? extractPlayerToken(req, urlObj) : issuePlayerToken(playerId, '', playerId.startsWith('guest-'))
      const { clientIp: _cip, ...safeTicket } = ticket
      return sendJson(res, 201, { ticket: safeTicket, playerToken: issuedTok, xpAdded: 30, coinsAdded: 25, profile: ciRewardRes.profile, leveledUp: Boolean(ciRewardRes.leveledUp), queueStatus: computeTicketQueueStatusV261A(store, ticket) })
    }

    const ticketMatch = path.match(/^\/api\/ticket\/([a-zA-Z0-9-]+)$/)
    if (ticketMatch && req.method === 'GET') {
      const store = readStore()
      const ticket = store.tickets.find((t) => t.id === ticketMatch[1])
      if (!ticket) {
        const pid = String(urlObj.searchParams.get('playerId') || '').trim()
        if (isBanned(store, pid, clientIp)) return sendJson(res, 403, { banned: true, error: 'You have been permanently banned from LobbyMed.' })
        return sendJson(res, 404, { error: 'Ticket not found' })
      }
      if (isBanned(store, ticket.playerId, clientIp)) {
        return sendJson(res, 403, { banned: true, error: 'You have been permanently banned from LobbyMed.' })
      }
      const staffOk = Boolean(getAuthorizedStaff(req, urlObj))
      const pSess = getAuthorizedPlayerSession(req, urlObj)
      if (!staffOk && (!pSess || pSess.playerId !== ticket.playerId)) {
        return sendJson(res, 401, { error: 'Unauthorized: ticket belongs to another session.' })
      }
      if (maybeInjectMeiNudge(ticket)) writeStore(store)
      const { clientIp: _cip, ...safe } = ticket
      if (!staffOk) delete safe.email
      if (safe.labResult) { const { emailDrafts: _ed, ...pubLab } = safe.labResult; safe.labResult = pubLab }
      return sendJson(res, 200, { ticket: safe, nowServing: getActiveNowServing(store), doctorActivity: getDoctorActivity(ticket.id), queueStatus: computeTicketQueueStatusV261A(store, ticket) })
    }

    const intakeMatch = path.match(/^\/api\/ticket\/([a-zA-Z0-9-]+)\/intake$/)
    if (intakeMatch && req.method === 'POST') {
      const body = await readBody(req)
      const store = readStore()
      const ticket = store.tickets.find((t) => t.id === intakeMatch[1])
      if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
      const _pSess = getAuthorizedPlayerSession(req, urlObj)
      if (!getAuthorizedStaff(req, urlObj) && (!_pSess || _pSess.playerId !== ticket.playerId)) return sendJson(res, 403, { error: 'Unauthorized ticket action' })
      const byNum = Number(body.birthYear)
      const nowYear = new Date().getFullYear()
      if (!Number.isInteger(byNum) || byNum < 1900 || byNum > nowYear) {
        return sendJson(res, 400, { error: 'Please enter a valid birth year (e.g. 1998).' })
      }
      const age = nowYear - byNum
      ticket.intake = { ...(ticket.intake || {}), birth_year: byNum, age }
      if (body.email && String(body.email).includes('@')) ticket.email = String(body.email).trim().slice(0, 120)
      const nowIso = new Date().toISOString()
      ticket.messages.push({
        id: `msg-${randomUUID().slice(0, 8)}`,
        role: 'system',
        kind: 'intake_update',
        text: ticket.language === 'vi'
          ? `🎂 Đã cập nhật năm sinh ${byNum} (${age} tuổi) vào hồ sơ bệnh án.`
          : `🎂 Updated medical chart with birth year ${byNum} (age ${age}).`,
        at: nowIso,
      })
      ticket.updatedAt = nowIso
      pushEvent(store, 'patient_reply', ticket)
      writeStore(store)
      return sendJson(res, 200, { ok: true, ticket })
    }

    const enterMatch = path.match(/^\/api\/ticket\/([a-zA-Z0-9-]+)\/enter-room$/)
    if (enterMatch && req.method === 'POST') {
      const store = readStore()
      const ticket = store.tickets.find((t) => t.id === enterMatch[1])
      if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
      if (ticket.status === 'called') {
        ticket.status = 'in_consult'
        // [V26_1C_REENTRY_NO_TIMER] Keep room relaxed without 3-min timer pressure
        ticket.updatedAt = new Date().toISOString()
        writeStore(store)
      }
      return sendJson(res, 200, { ticket })
    }

    const reentryMatch = path.match(/^\/api\/ticket\/([a-zA-Z0-9-]+)\/request-reentry$/)
    if (reentryMatch && req.method === 'POST') {
      const store = readStore()
      const ticket = store.tickets.find((t) => t.id === reentryMatch[1])
      if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
      if (isBanned(store, ticket.playerId, clientIp)) {
        return sendJson(res, 403, { banned: true, error: 'You have been permanently banned.' })
      }
      const nowIso = new Date().toISOString()
      const busy = isDoctorDeskBusy(store, ticket.id)
      if (!busy) {
        ticket.status = 'in_consult'
        ticket.sideChair = null
        ticket.sideChairReason = null
        store.nowServing = ticket.ticketCode
        startTurnTimer(ticket, TURN_DURATION_MS)
        ticket.messages.push({
          id: `msg-${randomUUID().slice(0, 8)}`,
          role: 'system',
          kind: 'reentry',
          // [V26_1C_REENTRY_THE_DOCTOR_FREE]
          text: ticket.language === 'vi' ? `Lễ tân đã mời ${ticket.nickname} quay lại phòng — Bác sĩ đang rảnh, mời bạn ngồi vào ghế nhé!` : `Receptionist checked ${ticket.nickname} back in — the doctor is free, please take a seat at the desk!`,
          at: nowIso,
        })
        ticket.updatedAt = nowIso
        pushEvent(store, 'patient_reply', ticket)
        writeStore(store)
        // [V26_1D_REENTRY_DESK_QS]
        ticket.leftAt = null
        const { clientIp: _rcip1, ...safeReTkt1 } = ticket
        return sendJson(res, 200, { ok: true, placement: 'desk', ticket: safeReTkt1, queueStatus: computeTicketQueueStatusV261A(store, ticket) })
      }
      const slot = ticket.sideChair || findFreeSideChair(store)
      if (!slot) {
        return sendJson(res, 409, {
          ok: false,
          placement: 'lobby_wait',
          // [V26_1C_REENTRY_BUSY_NO_AI]
          error: ticket.language === 'vi' ? 'Bác sĩ đang bận và 3 ghế chờ trong phòng đã kín. Bạn vui lòng chờ ở sảnh và thử lại sau ít phút nhé!' : 'The doctor is busy and all 3 waiting chairs inside the room are full right now. Please hang out in the lobby and try again shortly!',
        })
      }
      ticket.status = 'in_consult'
      ticket.sideChair = slot
      ticket.sideChairReason = 'returning_question'
      clearTurnTimer(ticket)
      ticket.messages.push({
        id: `msg-${randomUUID().slice(0, 8)}`,
        role: 'system',
        kind: 'reentry',
        // [V26_1B_SRV_CHAIR_NO_AI]
        text: ticket.language === 'vi' ? `Lễ tân đã xếp ${ticket.nickname} ngồi ghế chờ #${slot} (Bác sĩ đang khám cho bệnh nhân khác).` : `Receptionist seated ${ticket.nickname} on Side Chair #${slot} (your doctor is currently with another patient).`,
        at: nowIso,
      })
      ticket.updatedAt = nowIso
      pushEvent(store, 'patient_reply', ticket)
      writeStore(store)
      // [V26_1D_REENTRY_CHAIR_QS]
      ticket.leftAt = null
      const { clientIp: _rcip2, ...safeReTkt2 } = ticket
      return sendJson(res, 200, { ok: true, placement: 'side_chair', sideChair: slot, ticket: safeReTkt2, queueStatus: computeTicketQueueStatusV261A(store, ticket) })
    }

    const replyMatch = path.match(/^\/api\/ticket\/([a-zA-Z0-9-]+)\/reply$/)
    if (replyMatch && req.method === 'POST') {
      const body = await readBody(req)
      const text = String(body.text || '').trim().slice(0, 1200)
      if (!text) return sendJson(res, 400, { error: 'Message required' })
      const store = readStore()
      const ticket = store.tickets.find((t) => t.id === replyMatch[1])
      if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
      const _pSess = getAuthorizedPlayerSession(req, urlObj)
      if (!getAuthorizedStaff(req, urlObj) && (!_pSess || _pSess.playerId !== ticket.playerId)) return sendJson(res, 403, { error: 'Unauthorized ticket action' })
      const nowIso = new Date().toISOString()
      ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'patient', kind: 'reply', text, at: nowIso })
      // [V26_1E_REPLY_EMERGENCY]
      const _emergInfo1E = applyCriticalEmergencyOnTicketV261E(ticket, text)
      if (_emergInfo1E) {
        pushEvent(store, 'urgent_escalated', ticket); writeStore(store)
        return sendJson(res, 200, { ticket, emergencyTriggered: true, queueStatus: computeTicketQueueStatusV261A(store, ticket) })
      }
      clearTurnTimer(ticket)
      if (!ticket.doctorRepliedYet && typeof ticket.screeningStage === 'number' && ticket.screeningStage >= 1 && ticket.screeningStage <= 3) {
        const curStageIdx = ticket.screeningStage - 1
        const qs = getScreeningQuestions(ticket.department, ticket.language)
        if (!Array.isArray(ticket.screeningAnswers)) ticket.screeningAnswers = []
        ticket.screeningAnswers.push({ q: qs[curStageIdx]?.q || `Q${ticket.screeningStage}`, a: text, at: nowIso })
        const rf = detectScreeningRedFlag(ticket.department, ticket.language, curStageIdx, text)
        // [V26_1A_REPLY_STAMPS]
        if (rf.red && !ticket.urgentFlag) {
          ticket.urgentFlag = true; ticket.urgency = 'urgent'; ticket.urgentEscalatedAt = nowIso
          ticket.messages.push(buildRedFlagWarningMsg(ticket.language, rf.selfHarm))
        }
        if (ticket.screeningStage < 3 && qs[ticket.screeningStage]) {
          ticket.screeningStage += 1
          const nextQ = qs[ticket.screeningStage - 1]
          ticket.messages.push({
            id: `msg-${randomUUID().slice(0, 8)}`,
            role: 'doctor',
            kind: 'screening_questions',
            screeningAuto: true,
            text: `${ticket.screeningStage}/3. ${nextQ.q}`,
            choices: [{ question: `${ticket.screeningStage}/3. ${nextQ.q}`, options: nextQ.opts }],
            at: new Date().toISOString(),
          })
        } else {
          ticket.screeningStage = 'done'
          ticket.screeningComplete = true
          ticket.screeningCompletedAt = nowIso
          const isVi = ticket.language === 'vi'
          ticket.messages.push({
            id: `msg-${randomUUID().slice(0, 8)}`,
            role: 'doctor',
            kind: 'screening_done',
            screeningAuto: true,
            text: isVi
              ? `Cảm ơn ${ticket.nickname}! Mình đã ghi đủ thông tin sàng lọc và đang xem kỹ hồ sơ của bạn — bác sĩ sẽ phản hồi trong ít phút tới. Trong lúc chờ, bạn cứ bấm Quiz y khoa (+12 XP) hoặc đóng khung chat đi dạo SunnyCare tự do, 📟 Máy Nhắn Tin sẽ kêu Ting-Tong ngay khi bác sĩ nhắn!`
              : `Thank you, ${ticket.nickname}! I have your quick screening answers and am reviewing your chart — your doctor will reply in a few minutes. While you wait, feel free to try a quick Medical Quiz (+12 XP) or close chat and explore SunnyCare — your 📟 Doctor Pager will chime the moment the doctor messages you!`,
            at: new Date().toISOString(),
          })
        }
      }
      ticket.updatedAt = new Date().toISOString()
      pushEvent(store, 'patient_reply', ticket)
      triggerMuseWakeIfReady(store)
      writeStore(store)
      return sendJson(res, 200, { ticket, queueStatus: computeTicketQueueStatusV261A(store, ticket) })
    }

    // [V26_1A_ESCALATE_URGENT_ROUTE]
    const urgentEscMatch = path.match(/^\/api\/ticket\/([a-zA-Z0-9-]+)\/escalate-urgent$/)
    if (urgentEscMatch && req.method === 'POST') {
      const body = await readBody(req)
      const note = String(body.text || body.symptoms || '').trim().slice(0, 1200)
      const chips = Array.isArray(body.chips) ? body.chips.map((c) => String(c || '').trim()).filter(Boolean).slice(0, 8) : []
      const combined = [chips.join(', '), note].filter(Boolean).join(' — ').trim()
      if (!combined) return sendJson(res, 400, { error: 'Please select or describe your urgent symptom.' })
      const store = readStore()
      const ticket = store.tickets.find((t) => t.id === urgentEscMatch[1])
      if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
      const _pSess = getAuthorizedPlayerSession(req, urlObj)
      if (!getAuthorizedStaff(req, urlObj) && (!_pSess || _pSess.playerId !== ticket.playerId)) return sendJson(res, 403, { error: 'Unauthorized ticket action' })
      const nowIso = new Date().toISOString()
      const isSelfHarm = /self.?harm|suicid|harming myself|tự\s*(?:hại|làm\s*hại|tử)/i.test(combined)
      ticket.urgentFlag = true; ticket.urgency = 'urgent'; ticket.urgentEscalatedAt = nowIso
      ticket.screeningStage = 'done'; ticket.screeningComplete = true; ticket.screeningCompletedAt = ticket.screeningCompletedAt || nowIso
      if (!['waiting', 'called', 'in_consult'].includes(ticket.status)) ticket.status = 'in_consult'
      ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'patient', kind: 'urgent_escalation', text: `[URGENT UPDATE] ${combined}`, at: nowIso })
      ticket.messages.push(buildRedFlagWarningMsg(ticket.language || 'en', isSelfHarm))
      ticket.updatedAt = nowIso
      pushEvent(store, 'urgent_escalation', ticket)
      triggerMuseWakeIfReady(store, 'urgent_patient_escalation')
      writeStore(store)
      const { clientIp: _cip, ...safeTkt } = ticket
      return sendJson(res, 200, { ok: true, ticket: safeTkt, queueStatus: computeTicketQueueStatusV261A(store, ticket) })
    }

    const needTimeMatch = path.match(/^\/api\/ticket\/([a-zA-Z0-9-]+)\/need-time$/)
    if (needTimeMatch && req.method === 'POST') {
      const store = readStore()
      const ticket = store.tickets.find((t) => t.id === needTimeMatch[1])
      if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
      const nowIso = new Date().toISOString()
      ticket.turnDeadlineAt = new Date(Date.now() + 120000).toISOString()
      ticket.pingedAt = null
      ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'patient', kind: 'need_time', text: "I'm still here! I need 2 more minutes to finish typing my answer.", at: nowIso })
      ticket.updatedAt = nowIso
      pushEvent(store, 'patient_reply', ticket)
      writeStore(store)
      return sendJson(res, 200, { ticket })
    }

    const labMatch = path.match(/^\/api\/ticket\/([a-zA-Z0-9-]+)\/lab$/)
    if (labMatch && req.method === 'POST') {
      const body = await readBody(req)
      const store = readStore()
      const ticket = store.tickets.find((t) => t.id === labMatch[1])
      if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
      const _pSess = getAuthorizedPlayerSession(req, urlObj)
      if (!getAuthorizedStaff(req, urlObj) && (!_pSess || _pSess.playerId !== ticket.playerId)) return sendJson(res, 403, { error: 'Unauthorized ticket action' })
      const email = String(body.email || ticket.email || '').trim().slice(0, 120)
      const notes = String(body.notes || '').trim().slice(0, 1200)
      const incomingFiles = Array.isArray(body.files) ? body.files.slice(0, 5) : []
      if (!email || !email.includes('@')) return sendJson(res, 400, { error: 'Please enter a valid email so we can send your analysis.' })
      if (incomingFiles.length === 0 && notes.length < 8) return sendJson(res, 400, { error: 'Please upload at least 1 lab photo/PDF or type your lab values.' })

      const nowIso = new Date().toISOString()
      const savedFiles = []
      for (const f of incomingFiles) {
        const m = String(f?.dataUrl || '').trim().match(/^data:(image\/(?:png|jpeg|jpg|webp|gif)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/)
        if (!m) continue
        const ext = m[1] === 'application/pdf' ? 'pdf' : m[1].includes('png') ? 'png' : m[1].includes('webp') ? 'webp' : 'jpg'
        const buf = Buffer.from(m[2], 'base64')
        if (buf.length > 8 * 1024 * 1024) continue
        const fileName = `lab-${ticket.ticketCode.toLowerCase()}-${randomUUID().slice(0, 8)}.${ext}`
        writeFileSync(join(uploadDir, fileName), buf)
        savedFiles.push({ id: `lab-${randomUUID().slice(0, 8)}`, fileName, origName: String(f?.name || fileName).slice(0, 60), status: 'uploaded', uploadedAt: nowIso })
      }
      ticket.email = email
      const prevFiles = Array.isArray(ticket.labSubmission?.files) ? ticket.labSubmission.files : []
      ticket.labSubmission = {
        files: [...prevFiles, ...savedFiles],
        notes: [ticket.labSubmission?.notes, notes].filter(Boolean).join('\n').trim(),
        researchConsent: Boolean(body.researchConsent),
        submittedAt: nowIso,
      }
      ticket.status = 'awaiting_labs'
      ticket.notification = 'LAB_SUBMITTED'
      ticket.updatedAt = nowIso
      store.hospitalXp = Number(store.hospitalXp || 0) + 15
      ticket.inErWard = false
      ticket.wardBed = null
      awardPlayerXp(store, ticket.playerId, 25, ticket.nickname)
      pushEvent(store, 'lab_uploaded', ticket)
      triggerMuseWakeIfReady(store)
      writeStore(store)
      return sendJson(res, 200, { ticket })
    }

    // --- SIGNED LAB DOWNLOAD ---
    const signedLabMatch = path.match(/^\/api\/doctor\/signed-lab\/([A-Za-z0-9_-]+)$/)
    if (signedLabMatch && req.method === 'GET') {
      const verified = verifyLabToken(signedLabMatch[1])
      if (!verified) return sendJson(res, 401, { error: 'invalid_or_expired_signature', detail: 'Signed lab URL has expired or is invalid.' })
      const safe = basename(verified.fileName)
      const full = join(uploadDir, safe)
      if (!existsSync(full)) return sendJson(res, 404, { error: 'not_found', detail: 'Lab file not found.' })
      writeAudit({ actor: 'pax_signed_download', method: 'GET', path: '/api/doctor/signed-lab', ticket_id: verified.ticketId, status_code: 200, ip: clientIp })
      res.writeHead(200, { 'Content-Type': MIME[extname(safe).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'private, no-store' })
      res.end(readFileSync(full))
      return
    }

    // =========================================================================
    // PAX SCOPED DOCTOR API (/api/doctor/* · 0đ)
    // =========================================================================
    if (path.startsWith('/api/doctor/')) {
      if (!checkRateLimit(clientIp, 120, 60000)) {
        writeAudit({ actor: 'pax_doctor_api', method: req.method, path, status_code: 429, ip: clientIp })
        return sendJson(res, 429, { error: 'rate_limited', detail: 'Too many requests.' })
      }
      if (!isDoctorBearerAuthorized(req)) {
        writeAudit({ actor: 'unauthorized', method: req.method, path, status_code: 401, ip: clientIp })
        return sendJson(res, 401, { error: 'unauthorized', detail: 'Valid Authorization: Bearer <DOCTOR_API_TOKEN> header is required.' })
      }

      if (path === '/api/doctor/wake-status' && req.method === 'GET') {
        const store = readStore()
        return sendJson(res, 200, computeMuseWakeStatus(store))
      }

      const docWardMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/transfer-ward$/)
      if (docWardMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === docWardMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found' })
        const enable = body.inWard !== false
        ticket.inErWard = enable
        ticket.wardBed = enable ? (ticket.wardBed || assignFreeWardBed(store)) : null
        if (enable && ticket.status !== 'awaiting_labs') ticket.status = 'awaiting_labs'
        ticket.updatedAt = new Date().toISOString()
        writeStore(store)
        return sendJson(res, 200, { ok: true, in_er_ward: ticket.inErWard, ward_bed: ticket.wardBed })
      }

      if (path === '/api/doctor/queue' && req.method === 'GET') {
        lastDoctorPollAt = Date.now()
        pruneEphemeral()
        const store = readStore()
        // [V26_1B2_QUEUE_CANONICAL]
        const sortedForDoctor = [...(store.tickets || [])].sort((a, b) => {
          const stA = getCanonicalDoctorStatusV261B2(a), stB = getCanonicalDoctorStatusV261B2(b)
          const actDiff = (['waiting', 'called', 'in_consult'].includes(stB) ? 1 : 0) - (['waiting', 'called', 'in_consult'].includes(stA) ? 1 : 0)
          if (actDiff !== 0) return actDiff
          const uDiff = (b.urgentFlag ? 1 : 0) - (a.urgentFlag ? 1 : 0)
          if (uDiff !== 0) return uDiff
          return (Date.parse(a.urgentEscalatedAt || a.createdAt || 0) || 0) - (Date.parse(b.urgentEscalatedAt || b.createdAt || 0) || 0)
        })
        const queue = sortedForDoctor.map((t) => ({
          ticket_id: t.id,
          ticket_no: t.ticketCode,
          nickname: t.nickname,
          status: getCanonicalDoctorStatusV261B2(t),
          raw_symptom: t.symptoms,
          language: t.language || 'en',
          age: t.intake?.age ?? null,
          bandage_zone: t.bandageZone || 'none',
          department: t.department || 'internal',
          body_system: t.bodySystem || 'general',
          selected_symptoms: Array.isArray(t.selectedSymptoms) ? t.selectedSymptoms : [],
          troll_strikes: Number(store.trollStrikes?.[t.playerId] || 0),
          urgent_flag: Boolean(t.urgentFlag),
          screening_stage: t.screeningStage ?? 'done',
          screening_complete: t.screeningComplete !== false,
          is_under_18: Boolean(t.isUnder18),
          created_at: t.createdAt,
          unread_count: countUnreadPatientMsgs(t),
          lab_upload_count: Array.isArray(t.labSubmission?.files) ? t.labSubmission.files.length : 0,
          side_chair: t.sideChair || null,
          side_chair_reason: t.sideChairReason || null,
          pinged_at: t.pingedAt || null,
          paused_by_supervisor: Boolean(store.aiPausedGlobal || t.aiPaused),
          ai_paused_global: Boolean(store.aiPausedGlobal),
          ...computeTurnTimer(t),
        }))
        writeAudit({ actor: 'pax_doctor_api', method: 'GET', path, status_code: 200, count: queue.length, ip: clientIp })
        return sendJson(res, 200, queue)
      }

      if (path === '/api/doctor/events' && req.method === 'GET') {
        const sinceRaw = String(urlObj.searchParams.get('since') || '').trim()
        const sinceMs = sinceRaw ? (Number.isFinite(Number(sinceRaw)) ? Number(sinceRaw) : Date.parse(sinceRaw)) : 0
        const store = readStore()
        const events = store.events.filter((e) => !sinceMs || Date.parse(e.ts) > sinceMs)
        writeAudit({ actor: 'pax_doctor_api', method: 'GET', path, status_code: 200, count: events.length, ip: clientIp })
        return sendJson(res, 200, { server_ts: new Date().toISOString(), events })
      }

      const ctxMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/context$/)
      if (ctxMatch && req.method === 'GET') {
        pruneEphemeral()
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === ctxMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: `Ticket ${ctxMatch[1]} not found.` })
        setDoctorActivity(ticket.id, 'thinking', 20000)
        const queryToScan = Array.isArray(ticket.normalizedTerms) && ticket.normalizedTerms.length > 0 ? ticket.normalizedTerms.join(', ') : ticket.symptoms
        const scan = await runFullScan(queryToScan)
        const freshStore = readStore()
        const freshTicket = freshStore.tickets.find((t) => t.id === ticket.id) || ticket
        recordTicketSearch(freshTicket, 'muse', queryToScan, scan, Array.isArray(freshTicket.normalizedTerms) && freshTicket.normalizedTerms.length ? freshTicket.normalizedTerms : null)
        writeStore(freshStore)
        // [V26_1B2_CONTEXT_CANONICAL]
        const ctxTkt = freshTicket || ticket
        const labFiles = Array.isArray(ctxTkt.labSubmission?.files) ? ctxTkt.labSubmission.files : []
        const payload = {
          ticket: { id: ctxTkt.id, no: ctxTkt.ticketCode, created_at: ctxTkt.createdAt, updated_at: ctxTkt.updatedAt },
          nickname: ctxTkt.nickname,
          status: getCanonicalDoctorStatusV261B2(ctxTkt),
          unread_count: countUnreadPatientMsgs(ctxTkt),
          language: ticket.language || detectLanguage(ticket.symptoms),
          raw_symptom: ticket.symptoms,
          intake: ticket.intake || { birth_year: null, age: null, duration: null, severity: null },
          bandage_zone: ticket.bandageZone || 'none',
          department: ticket.department || 'internal',
          body_system: ticket.bodySystem || 'general',
          selected_symptoms: Array.isArray(ticket.selectedSymptoms) ? ticket.selectedSymptoms : [],
          troll_strikes: Number(store.trollStrikes?.[ticket.playerId] || 0),
          urgent_flag: Boolean(ticket.urgentFlag),
          screening_stage: ticket.screeningStage ?? 'done',
          screening_complete: ticket.screeningComplete !== false,
          is_under_18: Boolean(ticket.isUnder18),
          search_history: Array.isArray(ticket.searchHistory) ? ticket.searchHistory : [],
          chat: (ticket.messages || []).map((m) => ({ id: m.id, role: m.role, kind: m.kind || 'reply', text: m.text, ts: m.at })),
          normalized_terms: Array.isArray(ticket.normalizedTerms) ? ticket.normalizedTerms : null,
          scan: { breadth: scan.breadth, warning: scan.warning, keywords: scan.keywords, articles: scan.articles.map(({ digest: _d, ...a }) => a) },
          clinic_advice: ticket.clinicAdvice || null,
          lab_uploads: labFiles.map((f, i) => ({ id: f.id || `file-${i}`, filename: f.origName || f.fileName, status: f.status || 'uploaded', uploaded_at: f.uploadedAt || ticket.labSubmission?.submittedAt || null })),
          lab_notes: ticket.labSubmission?.notes || null,
          email_on_file: Boolean(ticket.email && ticket.email.includes('@')),
          side_chair: ticket.sideChair || null,
          side_chair_reason: ticket.sideChairReason || null,
          pinged_at: ticket.pingedAt || null,
          paused_by_supervisor: Boolean(store.aiPausedGlobal || ticket.aiPaused),
          ai_paused_global: Boolean(store.aiPausedGlobal),
          ...computeTurnTimer(ticket),
        }
        writeAudit({ actor: 'pax_doctor_api', method: 'GET', path, ticket_id: ticket.id, status_code: 200, articles: scan.articles.length, ip: clientIp })
        return sendJson(res, 200, payload)
      }

      const scanMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/scan$/)
      if (scanMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === scanMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        const rawTerms = Array.isArray(body.terms)
          ? body.terms.map((x) => String(x || '').trim()).filter(Boolean)
          : String(body.terms || body.query || '').split(',').map((x) => x.trim()).filter(Boolean)
        if (rawTerms.length === 0) return sendJson(res, 400, { error: 'bad_request', detail: 'Provide { "terms": [...] }.' })
        setDoctorActivity(ticket.id, 'thinking', 20000)
        const scan = await runFullScan(rawTerms.join(', '))
        const freshStore = readStore()
        const freshTicket = freshStore.tickets.find((t) => t.id === ticket.id) || ticket
        freshTicket.normalizedTerms = rawTerms
        recordTicketSearch(freshTicket, 'muse', freshTicket.symptoms, scan, rawTerms)
        freshTicket.updatedAt = new Date().toISOString()
        writeStore(freshStore)
        writeAudit({ actor: 'pax_doctor_api', method: 'POST', path, ticket_id: ticket.id, status_code: 200, terms: rawTerms, ip: clientIp })
        return sendJson(res, 200, { breadth: scan.breadth, warning: scan.warning, keywords: scan.keywords, articles: scan.articles.map(({ digest: _d, ...a }) => a) })
      }

      const msgMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/messages$/)
      if (msgMatch && req.method === 'POST') {
        const body = await readBody(req)
        const text = String(body.text || '').trim().slice(0, 3000)
        const allowedKinds = new Set(['screening_questions', 'follow_up', 'explanation'])
        const kind = allowedKinds.has(body.kind) ? body.kind : 'follow_up'
        if (!text) return sendJson(res, 400, { error: 'bad_request', detail: 'Field "text" is required.' })
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === msgMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        if (store.aiPausedGlobal || ticket.aiPaused) {
          // [V26_1C_SUPERVISOR_NO_AI_DOCTOR]
          return sendJson(res, 409, { error: 'paused_by_supervisor', detail: 'Supervisor has paused doctor automation for this case. Wait until resumed.' })
        }
        const nowIso = new Date().toISOString()
        const messageId = `msg-${randomUUID().slice(0, 8)}`
        if (ticket.status === 'waiting') { store.nowServing = ticket.ticketCode; ticket.status = 'called' }
        const choices = Array.isArray(body.choices) ? body.choices.slice(0, 8) : undefined
        ticket.doctorRepliedYet = true
        ticket.screeningComplete = true
        ticket.messages.push({ id: messageId, role: 'doctor', kind, text, ...(choices ? { choices } : {}), at: nowIso })
        ticket.notification = 'NEW_QUESTIONS'
        // V26 Step 1: No stressful 3-minute timer push; patient has Doctor Pager!
        setDoctorActivity(ticket.id, 'idle')
        ticket.updatedAt = nowIso
        pushEvent(store, 'ai_doctor_reply', ticket)
        writeStore(store)
        writeAudit({ actor: 'pax_doctor_api', method: 'POST', path, ticket_id: ticket.id, status_code: 200, kind, ip: clientIp })
        return sendJson(res, 200, { message_id: messageId, ts: nowIso, delivered: true, status: getEffectiveStatus(ticket, activePlayers.has(ticket.playerId)) })
      }

      const invLabMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/invite-labs$/)
      if (invLabMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === invLabMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        const diffNotes = String(body.differential_notes || '').trim()
        const testsList = Array.isArray(body.suggested_tests)
          ? body.suggested_tests.map((x) => String(x || '').trim()).filter(Boolean)
          : String(body.suggested_tests || '').split(/[\n,]+/).map((x) => x.trim()).filter(Boolean)
        const testsText = testsList.join(', ') || 'Complete Blood Count (CBC) and an in-person physical exam'
        const urgency = ['routine', 'soon', 'urgent'].includes(body.urgency) ? body.urgency : 'routine'
        const explicitZone = String(body.bandage_zone || '').trim().toLowerCase()
        const autoZone = ALLOWED_BANDAGES.has(explicitZone) && explicitZone !== 'none'
          ? explicitZone
          : detectBandageZone(`${diffNotes} ${(ticket.normalizedTerms || []).join(' ')} ${ticket.symptoms}`)
        const finalMsg = String(body.message || '').trim() || [
          diffNotes ? `Preliminary assessment: ${diffNotes}.` : 'Thank you for sharing those details.',
          `Recommended real-world tests to ask your doctor about: ${testsText}.`,
          'Please visit a real clinic to get evaluated and run these tests. Once you have your lab sheet, click "I already have recent lab results" right here so we can walk through every number with you.',
        ].join('\n\n')
        const nowIso = new Date().toISOString()
        const messageId = `msg-${randomUUID().slice(0, 8)}`
        ticket.clinicAdvice = { possibilities: diffNotes, suggestedTests: testsText, suggestedTestsList: testsList.length ? testsList : [testsText], urgency, advisedAt: nowIso }
        ticket.bandageZone = autoZone
        ticket.status = 'awaiting_labs'
        ticket.sideChair = null
        ticket.sideChairReason = null
        clearTurnTimer(ticket)
        setDoctorActivity(ticket.id, 'idle')
        ticket.notification = 'ADVISED_CLINIC'
        ticket.messages.push({ id: messageId, role: 'doctor', kind: 'invite_labs', text: finalMsg, at: nowIso })
        ticket.updatedAt = nowIso
        store.hospitalXp = Number(store.hospitalXp || 0) + 20
        if (urgency === 'urgent' || body.transfer_to_ward) {
          ticket.inErWard = true
          ticket.wardBed = ticket.wardBed || assignFreeWardBed(store)
        }
        awardPlayerXp(store, ticket.playerId, 30, ticket.nickname)
        const emailPingQueued = queueEmailPing(store, ticket, 'invite_labs', finalMsg.slice(0, 200))
        writeStore(store)
        writeAudit({ actor: 'pax_doctor_api', method: 'POST', path, ticket_id: ticket.id, status_code: 200, bandage: autoZone, ip: clientIp })
        return sendJson(res, 200, { ok: true, status: 'awaiting_labs', bandage_zone: autoZone, message_id: messageId, ts: nowIso, email_ping_queued: emailPingQueued })
      }

      const getLabMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/labs\/([a-zA-Z0-9._-]+)$/)
      if (getLabMatch && req.method === 'GET') {
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === getLabMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        const files = Array.isArray(ticket.labSubmission?.files) ? ticket.labSubmission.files : []
        const found = files.find((f) => f.id === getLabMatch[2] || f.fileName === getLabMatch[2])
        if (!found) return sendJson(res, 404, { error: 'not_found', detail: 'Lab upload not found.' })
        if (String(urlObj.searchParams.get('mode') || '').trim() === 'signed') {
          const sigTok = signLabToken(ticket.id, found.fileName, 600)
          const proto = req.headers['x-forwarded-proto'] || 'http'
          const host = req.headers['host'] || `localhost:${PORT}`
          return sendJson(res, 200, { id: found.id, filename: found.origName || found.fileName, signed_url: `${proto}://${host}/api/doctor/signed-lab/${sigTok}`, expires_in_seconds: 600, ocr_text: ticket.labSubmission?.notes || null })
        }
        const safe = basename(found.fileName)
        const full = join(uploadDir, safe)
        if (!existsSync(full)) return sendJson(res, 404, { error: 'not_found', detail: 'File missing.' })
        res.writeHead(200, { 'Content-Type': MIME[extname(safe).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'private, no-store' })
        res.end(readFileSync(full))
        return
      }

      const expMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/explanation$/)
      if (expMatch && req.method === 'POST') {
        const body = await readBody(req)
        const text = String(body.text || '').trim()
        if (!text) return sendJson(res, 400, { error: 'bad_request', detail: 'Field "text" is required.' })
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === expMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        const nowIso = new Date().toISOString()
        const messageId = `msg-${randomUUID().slice(0, 8)}`
        const emailDrafts = buildEmailSequences(ticket, text, String(body.full_breakdown || '').trim(), String(body.paypal_url || '').trim())
        ticket.labResult = { freeSummary: text, upsellPrice: '$1.99', emailSentTo: ticket.email, completedAt: nowIso, emailDrafts }
        ticket.status = 'report_ready'
        ticket.sideChair = null
        ticket.sideChairReason = null
        clearTurnTimer(ticket)
        setDoctorActivity(ticket.id, 'idle')
        ticket.notification = 'LAB_DONE'
        ticket.messages.push({ id: messageId, role: 'doctor', kind: 'explanation', text, at: nowIso })
        ticket.updatedAt = nowIso
        store.hospitalXp = Number(store.hospitalXp || 0) + 25
        const archive = archiveCaseToMedSnack(ticket, text, String(body.full_breakdown || '').trim())
        const emailPingQueued = queueEmailPing(store, ticket, 'report_ready', text.slice(0, 200))
        writeStore(store)
        writeAudit({ actor: 'pax_doctor_api', method: 'POST', path, ticket_id: ticket.id, status_code: 200, archived: archive.ok, ip: clientIp })
        return sendJson(res, 200, { ok: true, status: 'report_ready', message_id: messageId, ts: nowIso, email_ping_queued: emailPingQueued, archive })
      }

      const docPingMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/ping$/)
      if (docPingMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === docPingMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        const nowIso = new Date().toISOString()
        const messageId = `msg-${randomUUID().slice(0, 8)}`
        const pingText = String(body.text || `Hey ${ticket.nickname}, are you still there? Do you need a bit more time to answer?`).trim()
        ticket.pingedAt = nowIso
        ticket.notification = 'PING_CHECK'
        ticket.messages.push({ id: messageId, role: 'doctor', kind: 'ping_check', text: pingText, at: nowIso })
        ticket.updatedAt = nowIso
        writeStore(store)
        writeAudit({ actor: 'pax_doctor_api', method: 'POST', path, ticket_id: ticket.id, status_code: 200, ip: clientIp })
        return sendJson(res, 200, { ok: true, message_id: messageId, pinged_at: nowIso })
      }

      const docHoldMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/hold$/)
      if (docHoldMatch && req.method === 'POST') {
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === docHoldMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        const slot = ticket.sideChair || findFreeSideChair(store)
        if (!slot) return sendJson(res, 409, { error: 'chairs_full', detail: 'All 3 in-room waiting chairs are occupied.' })
        const nowIso = new Date().toISOString()
        ticket.sideChair = slot
        ticket.sideChairReason = 'timeout_3m'
        clearTurnTimer(ticket)
        ticket.notification = 'MOVED_SIDE_CHAIR'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'side_chair', text: `No rush at all, ${ticket.nickname}. I've moved you to Side Chair #${slot} inside the room while I check on the next visitor. Reply whenever you're ready.`, at: nowIso })
        ticket.updatedAt = nowIso
        writeStore(store)
        writeAudit({ actor: 'pax_doctor_api', method: 'POST', path, ticket_id: ticket.id, status_code: 200, side_chair: slot, ip: clientIp })
        return sendJson(res, 200, { ok: true, side_chair: slot, side_chairs: getOccupiedSideChairs(store) })
      }

      const docResumeMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/resume$/)
      if (docResumeMatch && req.method === 'POST') {
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === docResumeMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        const nowIso = new Date().toISOString()
        ticket.sideChair = null
        ticket.sideChairReason = null
        store.nowServing = ticket.ticketCode
        startTurnTimer(ticket, TURN_DURATION_MS)
        ticket.notification = 'RESUMED_DESK'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'follow_up', text: `Welcome back to the main desk, ${ticket.nickname}. Let's continue where we left off.`, at: nowIso })
        ticket.updatedAt = nowIso
        writeStore(store)
        writeAudit({ actor: 'pax_doctor_api', method: 'POST', path, ticket_id: ticket.id, status_code: 200, ip: clientIp })
        return sendJson(res, 200, { ok: true, side_chair: null, ...computeTurnTimer(ticket) })
      }

      const docLobbyMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/send-to-lobby$/)
      if (docLobbyMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === docLobbyMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        const nowIso = new Date().toISOString()
        const reason = String(body.reason || 'Your symptoms note was unclear to analyze. Please step out to the lobby and update your symptoms clearly.').trim()
        ticket.status = 'waiting'
        ticket.sideChair = null
        ticket.sideChairReason = null
        clearTurnTimer(ticket)
        setDoctorActivity(ticket.id, 'idle')
        ticket.notification = 'SENT_TO_LOBBY'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'send_to_lobby', text: reason, at: nowIso })
        ticket.updatedAt = nowIso
        writeStore(store)
        writeAudit({ actor: 'pax_doctor_api', method: 'POST', path, ticket_id: ticket.id, status_code: 200, ip: clientIp })
        return sendJson(res, 200, { ok: true, status: 'waiting' })
      }

      const docRejectMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/reject$/)
      if (docRejectMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const result = rejectNonsenseTicket(store, docRejectMatch[1], body.reason, 'pax_doctor_api')
        return sendJson(res, result.status, result)
      }

      const docKickMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/kick$/)
      if (docKickMatch && req.method === 'POST') {
        const store = readStore()
        const idx = store.tickets.findIndex((t) => t.id === docKickMatch[1])
        if (idx < 0) return sendJson(res, 404, { error: 'not_found', detail: 'Ticket not found.' })
        const [removed] = store.tickets.splice(idx, 1)
        banPlayer(store, removed.playerId, '')
        if (store.nowServing === removed.ticketCode) store.nowServing = store.tickets[0]?.ticketCode || 'A000'
        writeStore(store)
        writeAudit({ actor: 'pax_doctor_api', method: 'POST', path, ticket_id: removed.id, status_code: 200, kicked: true, ip: clientIp })
        return sendJson(res, 200, { ok: true, kicked: true, id: removed.id })
      }

      const docActMatch = path.match(/^\/api\/doctor\/cases\/([a-zA-Z0-9-]+)\/activity$/)
      if (docActMatch && req.method === 'POST') {
        const body = await readBody(req)
        const state = ['thinking', 'typing', 'idle'].includes(body.state) ? body.state : 'idle'
        setDoctorActivity(docActMatch[1], state, state === 'typing' ? 12000 : 20000)
        return sendJson(res, 200, { ok: true, state })
      }

      return sendJson(res, 404, { error: 'not_found', detail: `Unknown doctor-api route: ${req.method} ${path}` })
    }

    // =========================================================================
    // DIRECTOR / ADMIN UI API (/api/muse/*)
    // =========================================================================
    if (path.startsWith('/api/muse/')) {
      const staffUser = getAuthorizedStaff(req, urlObj)
      if (!staffUser) return sendJson(res, 401, { error: 'unauthorized', detail: 'Vui lòng đăng nhập tài khoản Viện Trưởng / Bác Sĩ.' })


      // === V24 DIRECTOR GOD MODE: UNLIMITED GIFTING + EDIT HOSPITAL LAYOUT + NPC SPAWNER ===
      if (path === '/api/muse/staff-highfive' && req.method === 'POST') {
        const body = await readBody(req)
        const staffId = String(body.staffId || '').trim().slice(0, 64)
        const staffName = String(body.staffName || 'Staff').trim().slice(0, 40)
        const bossName = String(body.bossName || staffUser.displayName || '👑 Boss Sunny').trim().slice(0, 32)
        if (!staffId) return sendJson(res, 400, { error: 'staffId required' })
        const _hfNow = Date.now()
        recentEvents.push({
          id: `ev-${randomUUID().slice(0, 8)}`,
          type: 'staff_highfive',
          staffId,
          staffName,
          bossName,
          bossX: Number(body.bossX ?? 0),
          bossZ: Number(body.bossZ ?? 0),
          at: _hfNow,
          expiresAt: _hfNow + 10000,
        })
        if (recentEvents.length > 25) recentEvents.shift()
        return sendJson(res, 200, { ok: true, staffId, staffName })
      }

      if (path === '/api/muse/gift-player' && req.method === 'POST') {
        const body = await readBody(req)
        const targetId = String(body.targetPlayerId || '').trim()
        const giftType = String(body.giftType || 'random').trim()
        if (!targetId) return sendJson(res, 400, { error: 'Missing targetPlayerId' })
        const store = readStore()
        const p = ensurePlayerProfile(store, targetId, body.targetNickname)
        let giftLabel = ''
        let coinsAdd = 0, xpAdd = 0
        const pool = ['coins_150', 'xp_60', 'candy_5', 'pet_treats', 'cinema_pass', 'recovery_soup', 'sunflower']
        const pick = giftType === 'random' ? pool[Math.floor(Math.random() * pool.length)] : giftType
        if (pick === 'coins_100') { coinsAdd = 100; giftLabel = '+100 🪙 Sunny Coins' }
        else if (pick === 'coins_150') { coinsAdd = 150; giftLabel = '+150 🪙 Sunny Coins' }
        else if (pick === 'coins_500') { coinsAdd = 500; giftLabel = '+500 🪙 Sunny Coins' }
        else if (pick === 'xp_60') { xpAdd = 60; coinsAdd = 40; giftLabel = '+60 XP & +40 🪙' }
        else if (pick === 'candy_5') { p.inventory.candy_pack = Number(p.inventory.candy_pack || 0) + 5; giftLabel = '🍬 5x Fruit Candy' }
        else if (pick === 'pet_treats') { p.inventory.pet_pate = Number(p.inventory.pet_pate || 0) + 3; p.inventory.pet_bone = Number(p.inventory.pet_bone || 0) + 3; giftLabel = '🐟 3x Pate & 🦴 3x Bones' }
        else if (pick === 'cinema_pass') { p.inventory.cinema_pass = Number(p.inventory.cinema_pass || 0) + 2; giftLabel = '🎟️ 2x VIP Cinema Pass' }
        else if (pick === 'recovery_soup') { p.inventory.recovery_soup = Number(p.inventory.recovery_soup || 0) + 3; giftLabel = '🥣 3x Recovery Soup' }
        else if (pick === 'sunflower') { p.inventory.sunflower_bouquet = Number(p.inventory.sunflower_bouquet || 0) + 2; giftLabel = '🌻 2x Sunflower Bouquet' }
        else { coinsAdd = 200; xpAdd = 50; giftLabel = '🎁 Mystery Box (+50 XP & +200 🪙)' }
        if (xpAdd || coinsAdd) awardPlayerXp(store, targetId, xpAdd, p.nickname, coinsAdd)
        const giver = staffUser.displayName || '👑 Viện Trưởng'
        pushSocialNotif(p, {
          type: 'info',
          fromId: staffUser.id || 'dir-chief',
          fromNickname: giver,
          text: `🎁 ${giver} gifted you ${giftLabel}!`,
        })
        const nowTs = Date.now()
        publicShouts.push({
          id: `sh-${randomUUID().slice(0, 8)}`,
          playerId: staffUser.id || 'dir-chief',
          isDirector: true,
          nickname: giver,
          text: `🎁 Gifted ${p.nickname}: ${giftLabel}! ✨`,
          imageDataUrl: '',
          x: 0, z: 2, inRoom: false, at: nowTs, expiresAt: nowTs + 4500,
        })
        writeStore(store)
        return sendJson(res, 200, { ok: true, giftLabel, targetNickname: p.nickname, profile: summarizeProfile(p) })
      }

      if (path === '/api/muse/hospital-layout' && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        if (body.reset) {
          store.customLayout = { schemaVersion: 252, version: Number(store.customLayout?.version || 0) + 1, wingTransforms: {}, objectTransforms: {}, customBlocks: [], customDoors: [], customNpcs: [] }
        } else {
          const cur = store.customLayout && typeof store.customLayout === 'object' ? store.customLayout : { version: 0, wingTransforms: {}, objectTransforms: {}, customBlocks: [], customNpcs: [] }
          const wingTransforms = body.wingTransforms && typeof body.wingTransforms === 'object' ? body.wingTransforms : (cur.wingTransforms || {})
          const objectTransforms = body.objectTransforms && typeof body.objectTransforms === 'object' ? body.objectTransforms : (cur.objectTransforms || {})
          const customBlocks = Array.isArray(body.customBlocks) ? body.customBlocks.slice(0, 60) : (cur.customBlocks || [])
          const customDoors = Array.isArray(body.customDoors) ? body.customDoors.slice(0, 60) : (cur.customDoors || [])
          const customNpcs = Array.isArray(body.customNpcs) ? body.customNpcs.slice(0, 40) : (cur.customNpcs || [])
          store.customLayout = {
            schemaVersion: 252,
            version: Number(cur.version || 0) + 1,
            wingTransforms,
            objectTransforms,
            customBlocks,
            customDoors,
            customNpcs,
            updatedAt: new Date().toISOString(),
          }
        }
        writeStore(store)
        return sendJson(res, 200, { ok: true, layout: store.customLayout })
      }

      if (path === '/api/muse/queue' && req.method === 'GET') {
        pruneEphemeral()
        const store = readStore()
        const enriched = store.tickets.map((t) => {
          const isOnline = activePlayers.has(t.playerId)
          const effectiveStatus = getEffectiveStatus(t, isOnline)
          return {
            ...t,
            status: effectiveStatus,
            storedStatus: t.status,
            isOnline,
            leftHospital: effectiveStatus === 'left',
            hasLabUpload: Boolean(t.labSubmission && ((t.labSubmission.files || []).length > 0 || t.labSubmission.notes)),
            unreadCount: countUnreadPatientMsgs(t),
            sideChair: t.sideChair || null,
            sideChairReason: t.sideChairReason || null,
            pingedAt: t.pingedAt || null,
            aiPaused: Boolean(t.aiPaused),
            department: t.department || 'internal',
            bodySystem: t.bodySystem || 'general',
            bodySystemLabel: t.bodySystemLabel || '',
            selectedSymptoms: Array.isArray(t.selectedSymptoms) ? t.selectedSymptoms : [],
            searchHistory: Array.isArray(t.searchHistory) ? t.searchHistory : [],
            trollStrikes: Number(store.trollStrikes?.[t.playerId] || 0),
            inErWard: Boolean(t.inErWard),
            wardBed: t.wardBed || null,
            ...computeTurnTimer(t),
          }
        })
        const aiAct = getGlobalAiDoctorActivity()
        return sendJson(res, 200, {
          nowServing: getActiveNowServing(store),
          count: enriched.length,
          aiPausedGlobal: Boolean(store.aiPausedGlobal),
          aiDoctorActivity: aiAct,
          // [V26_1C_DESK_NO_AI_DOCTOR]
          desks: [{ id: 'desk-1', name: 'Bàn #1 · Bác Sĩ Trực', activity: aiAct, paused: Boolean(store.aiPausedGlobal) }],
          sideChairs: getOccupiedSideChairs(store),
          museWake: computeMuseWakeStatus(store),
          wardBeds: buildWardBedsState(store),
          analytics: buildAnalyticsSummary(store),
          staff: staffUser,
          tickets: enriched,
        })
      }

      if (path === '/api/muse/wake-config' && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        if (!store.museWakeConfig || typeof store.museWakeConfig !== 'object') {
          store.museWakeConfig = { autoWake: true, minRoomsToWake: 3, lastWakeAt: null, wakeCount: 0, lastTriggerReason: '' }
        }
        if (typeof body.autoWake === 'boolean') store.museWakeConfig.autoWake = body.autoWake
        if (body.minRoomsToWake !== undefined) {
          store.museWakeConfig.minRoomsToWake = Math.max(1, Math.min(5, Number(body.minRoomsToWake) || 3))
        }
        writeStore(store)
        return sendJson(res, 200, { ok: true, museWake: computeMuseWakeStatus(store) })
      }

      if (path === '/api/muse/wake-now' && req.method === 'POST') {
        const store = readStore()
        const out = triggerMuseWakeIfReady(store, 'manual_director_wake')
        writeStore(store)
        return sendJson(res, 200, { ok: true, ...out })
      }

      const museWardMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/transfer-ward$/)
      if (museWardMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === museWardMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        const enable = body.inWard !== false
        ticket.inErWard = enable
        ticket.wardBed = enable ? (ticket.wardBed || assignFreeWardBed(store)) : null
        if (enable && ticket.status !== 'awaiting_labs') ticket.status = 'awaiting_labs'
        const nowIso = new Date().toISOString()
        ticket.messages.push({
          id: `msg-${randomUUID().slice(0, 8)}`,
          role: 'system',
          kind: 'ward_transfer',
          text: enable
            ? `🏥 Viện Trưởng đã chuyển bạn sang Giường #${ticket.wardBed} · Phòng Cấp Cứu Theo Dõi cho đến khi bạn nộp kết quả xét nghiệm.`
            : `✅ Đã cho xuất giường Phòng Cấp Cứu.`,
          at: nowIso,
        })
        ticket.updatedAt = nowIso
        writeStore(store)
        return sendJson(res, 200, { ok: true, ticket, wardBed: ticket.wardBed })
      }

      if (path === '/api/muse/report' && req.method === 'GET') {
        const hrs = Math.max(1, Math.min(168, Number(urlObj.searchParams.get('hours') || 8)))
        const sinceMs = Date.now() - hrs * 3600 * 1000
        const store = readStore()
        const an = normalizeAnalytics(store.analytics)
        const visitsWindow = (an.visitLog || []).filter((v) => Date.parse(v.at || 0) >= sinceMs)
        const uniqueWindow = new Set(visitsWindow.map((v) => v.playerId)).size
        const ticketsWindow = (store.tickets || []).filter((t) => Date.parse(t.createdAt || 0) >= sinceMs).map((t) => ({
          code: t.ticketCode, nickname: t.nickname, status: t.status,
          aiReplied: (t.messages || []).some((m) => m.role === 'doctor'),
          createdAt: t.createdAt,
        }))
        return sendJson(res, 200, {
          ok: true, hours: hrs, uniquePlayersInWindow: uniqueWindow, sessionsInWindow: visitsWindow.length,
          ticketsInWindow: ticketsWindow, analytics: buildAnalyticsSummary(store), museWake: computeMuseWakeStatus(store),
        })
      }

      if (path === '/api/muse/stats' && req.method === 'GET') {
        const store = readStore()
        return sendJson(res, 200, { ok: true, analytics: buildAnalyticsSummary(store) })
      }

      if (path === '/api/muse/ai-pause' && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        store.aiPausedGlobal = Boolean(body.paused)
        writeStore(store)
        return sendJson(res, 200, { ok: true, aiPausedGlobal: store.aiPausedGlobal })
      }

      const pauseMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/ai-pause$/)
      if (pauseMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === pauseMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        ticket.aiPaused = Boolean(body.paused)
        ticket.updatedAt = new Date().toISOString()
        writeStore(store)
        return sendJson(res, 200, { ok: true, id: ticket.id, aiPaused: ticket.aiPaused })
      }

      if (path === '/api/muse/users' && req.method === 'GET') {
        if (staffUser.role !== 'admin') return sendJson(res, 403, { error: 'Chỉ Viện Trưởng (Admin) mới quản lý được tài khoản.' })
        return sendJson(res, 200, { ok: true, users: readUsers().map(sanitizeUser) })
      }

      if (path === '/api/muse/users' && req.method === 'POST') {
        if (staffUser.role !== 'admin') return sendJson(res, 403, { error: 'Chỉ Viện Trưởng (Admin) mới tạo được tài khoản.' })
        const body = await readBody(req)
        const username = String(body.username || '').trim().toLowerCase()
        const password = String(body.password || '')
        const role = body.role === 'admin' ? 'admin' : 'doctor'
        const displayName = String(body.displayName || (role === 'admin' ? 'Viện Trưởng' : 'Bác Sĩ')).trim().slice(0, 30)
        const deskId = String(body.deskId || 'desk-1').trim().slice(0, 20)
        if (!/^[a-z0-9._-]{3,24}$/.test(username)) {
          return sendJson(res, 400, { error: 'Tên đăng nhập gồm 3–24 ký tự (chữ thường, số, ., _, -).' })
        }
        if (password.length < 6) {
          return sendJson(res, 400, { error: 'Mật khẩu cần tối thiểu 6 ký tự.' })
        }
        const users = readUsers()
        if (users.some((x) => x.username === username)) {
          return sendJson(res, 409, { error: 'Tên đăng nhập đã tồn tại.' })
        }
        const { salt, hash } = hashPassword(password)
        const newUser = {
          id: 'usr-' + randomUUID().slice(0, 8),
          username,
          role,
          displayName,
          deskId,
          active: true,
          doctorXp: 0,
          passwordSalt: salt,
          passwordHash: hash,
          createdAt: new Date().toISOString(),
        }
        users.push(newUser)
        writeUsers(users)
        return sendJson(res, 201, { ok: true, user: sanitizeUser(newUser) })
      }

      const usrMatch = path.match(/^\/api\/muse\/users\/([a-zA-Z0-9-]+)$/)
      if (usrMatch && req.method === 'PATCH') {
        if (staffUser.role !== 'admin') return sendJson(res, 403, { error: 'Chỉ Viện Trưởng (Admin) mới chỉnh sửa được tài khoản.' })
        const body = await readBody(req)
        const users = readUsers()
        const target = users.find((x) => x.id === usrMatch[1])
        if (!target) return sendJson(res, 404, { error: 'Không tìm thấy tài khoản.' })
        if (typeof body.active === 'boolean') {
          if (!body.active && target.role === 'admin' && users.filter((x) => x.role === 'admin' && x.active !== false).length <= 1) {
            return sendJson(res, 400, { error: 'Không thể khóa tài khoản Admin duy nhất.' })
          }
          target.active = body.active
        }
        if (typeof body.displayName === 'string' && body.displayName.trim()) {
          target.displayName = body.displayName.trim().slice(0, 30)
        }
        if (typeof body.deskId === 'string' && body.deskId.trim()) {
          target.deskId = body.deskId.trim().slice(0, 20)
        }
        if (typeof body.password === 'string' && body.password.length >= 6) {
          const { salt, hash } = hashPassword(body.password)
          target.passwordSalt = salt
          target.passwordHash = hash
        }
        writeUsers(users)
        return sendJson(res, 200, { ok: true, user: sanitizeUser(target) })
      }

      if (usrMatch && req.method === 'DELETE') {
        if (staffUser.role !== 'admin') return sendJson(res, 403, { error: 'Chỉ Viện Trưởng (Admin) mới xóa được tài khoản.' })
        const users = readUsers()
        const idx = users.findIndex((x) => x.id === usrMatch[1])
        if (idx < 0) return sendJson(res, 404, { error: 'Không tìm thấy tài khoản.' })
        const target = users[idx]
        if (target.role === 'admin' && users.filter((x) => x.role === 'admin' && x.active !== false).length <= 1) {
          return sendJson(res, 400, { error: 'Không thể xóa tài khoản Admin duy nhất.' })
        }
        users.splice(idx, 1)
        writeUsers(users)
        return sendJson(res, 200, { ok: true, deleted: target.id })
      }

      const delMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)$/)
      if (delMatch && req.method === 'DELETE') {
        const store = readStore()
        const idx = store.tickets.findIndex((t) => t.id === delMatch[1])
        if (idx < 0) return sendJson(res, 404, { error: 'Ticket not found' })
        const [removed] = store.tickets.splice(idx, 1)
        if (store.nowServing === removed.ticketCode) store.nowServing = store.tickets[0]?.ticketCode || 'A000'
        writeStore(store)
        return sendJson(res, 200, { deleted: true, id: removed.id, nowServing: store.nowServing })
      }

      const termsMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/terms$/)
      if (termsMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === termsMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        const terms = Array.isArray(body.terms) ? body.terms.map((x) => String(x || '').trim()).filter(Boolean) : String(body.terms || '').split(',').map((x) => x.trim()).filter(Boolean)
        ticket.normalizedTerms = terms
        ticket.updatedAt = new Date().toISOString()
        writeStore(store)
        return sendJson(res, 200, { ok: true, normalizedTerms: terms })
      }

      if (path === '/api/muse/medsnack-symptoms' && req.method === 'GET') {
        return sendJson(res, 200, await queryMedSnackSymptoms(String(urlObj.searchParams.get('q') || '').trim()))
      }

      if (path === '/api/muse/medsnack-brief' && req.method === 'GET') {
        const rawQ = String(urlObj.searchParams.get('q') || '').trim()
        const tid = String(urlObj.searchParams.get('ticketId') || '').trim()
        const scan = await runFullScan(rawQ)
        if (tid && !scan.offline) {
          const stTmp = readStore()
          const tObj = stTmp.tickets.find((x) => x.id === tid)
          if (tObj) {
            recordTicketSearch(tObj, 'director', rawQ, scan, scan.keywords)
            writeStore(stTmp)
          }
        }
        return sendJson(res, 200, {
          offline: scan.offline,
          normalizedQuery: scan.normalizedQuery,
          slangNormalized: scan.slangNormalized,
          terms: scan.keywords,
          totalMatched: scan.breadth.total,
          systemsBreakdown: Object.entries(scan.breadth.by_specialty).sort((a, b) => b[1] - a[1]).map(([system, count]) => ({ system, count })),
          brief: scan.articles.map((a) => ({ id: a.id, title: a.title, system: a.specialty, matchRatio: a.score, digest: a.digest || a.excerpt, sections: a.sections, full_text_error: a.full_text_error })),
        })
      }

      const lessonMatch = path.match(/^\/api\/muse\/medsnack-lesson\/([^/]+)$/)
      if (lessonMatch && req.method === 'GET') {
        const resFull = await fetchMedSnackLessonFull(decodeURIComponent(lessonMatch[1]))
        if (!resFull.ok) return sendJson(res, 404, { error: 'full_text_unavailable', detail: resFull.error })
        return sendJson(res, 200, { lesson: resFull.lesson, sections: parseArticleSections(resFull.lesson.body) })
      }

      const uploadMatch = path.match(/^\/api\/muse\/uploads\/([^/]+)$/)
      if (uploadMatch && req.method === 'GET') {
        const safe = basename(uploadMatch[1])
        const full = join(uploadDir, safe)
        if (!existsSync(full)) return sendJson(res, 404, { error: 'File not found' })
        res.writeHead(200, { 'Content-Type': MIME[extname(safe).toLowerCase()] || 'application/octet-stream' })
        res.end(readFileSync(full))
        return
      }

      const invMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/invite$/)
      if (invMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === invMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        store.nowServing = ticket.ticketCode
        ticket.status = 'called'
        ticket.sideChair = null
        ticket.sideChairReason = null
        startTurnTimer(ticket, TURN_DURATION_MS)
        ticket.notification = 'DOOR_OPEN'
        const greeting = String(body.message || `Hi ${ticket.nickname}, please come on in. The exam room door is open for #${ticket.ticketCode}.`).trim()
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'follow_up', text: greeting, at: new Date().toISOString() })
        ticket.updatedAt = new Date().toISOString()
        writeStore(store)
        return sendJson(res, 200, { ticket, nowServing: store.nowServing })
      }

      const qMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/questions$/)
      if (qMatch && req.method === 'POST') {
        const body = await readBody(req)
        const text = String(body.text || '').trim()
        if (!text) return sendJson(res, 400, { error: 'Questions text required' })
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === qMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        if (ticket.status === 'waiting') { store.nowServing = ticket.ticketCode; ticket.status = 'called' }
        if (!ticket.sideChair) startTurnTimer(ticket, TURN_DURATION_MS)
        setDoctorActivity(ticket.id, 'idle')
        ticket.notification = 'NEW_QUESTIONS'
        const senderRole = body.asDirector ? 'director' : 'doctor'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: senderRole, senderName: body.asDirector ? (staffUser.displayName || 'Viện Trưởng') : undefined, kind: 'screening_questions', text, at: new Date().toISOString() })
        ticket.updatedAt = new Date().toISOString()
        writeStore(store)
        return sendJson(res, 200, { ticket })
      }

      const advMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/advise-clinic$/)
      if (advMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === advMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        const prelimDx = String(body.preliminaryDiagnosis || body.possibilities || '').trim()
        const testsArr = Array.isArray(body.suggestedTestsList)
          ? body.suggestedTestsList.map((x) => String(x || '').trim()).filter(Boolean)
          : String(body.suggestedTests || '').split(/[\n,]+/).map((x) => x.trim()).filter(Boolean)
        const suggestedTests = testsArr.join(', ') || 'Complete Blood Count (CBC), basic metabolic panel, and an in-person clinical exam'
        const urgency = ['routine', 'soon', 'urgent'].includes(body.urgency) ? body.urgency : 'routine'
        const explicitZone = String(body.bandageZone || '').trim().toLowerCase()
        const bandageZone = ALLOWED_BANDAGES.has(explicitZone) && explicitZone !== 'none'
          ? explicitZone
          : detectBandageZone(`${prelimDx} ${(ticket.normalizedTerms || []).join(' ')} ${ticket.symptoms}`)

        const closingMsg = String(body.message || [
          prelimDx ? `Preliminary Assessment (based on our conversation): ${prelimDx}.` : 'Thank you for answering carefully — symptoms alone are not enough for a definitive diagnosis.',
          `Recommended real-world tests to ask your clinic about: ${suggestedTests}.`,
          'Next step: Please visit a real doctor for an in-person checkup and get these tests done. When you have your lab sheet — or if you already have recent results — click "I already have recent lab results" right here so we can analyze every number for you.',
        ].join('\n\n')).trim()
        ticket.clinicAdvice = { possibilities: prelimDx, suggestedTests, suggestedTestsList: testsArr.length ? testsArr : [suggestedTests], urgency, advisedAt: new Date().toISOString() }
        ticket.bandageZone = bandageZone
        ticket.status = 'awaiting_labs'
        ticket.sideChair = null
        ticket.sideChairReason = null
        clearTurnTimer(ticket)
        setDoctorActivity(ticket.id, 'idle')
        ticket.notification = 'ADVISED_CLINIC'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'invite_labs', text: closingMsg, at: new Date().toISOString() })
        ticket.updatedAt = new Date().toISOString()
        store.hospitalXp = Number(store.hospitalXp || 0) + 20
        if (urgency === 'urgent' || body.transferToWard) {
          ticket.inErWard = true
          ticket.wardBed = ticket.wardBed || assignFreeWardBed(store)
        }
        awardPlayerXp(store, ticket.playerId, 30, ticket.nickname)
        queueEmailPing(store, ticket, 'invite_labs', closingMsg.slice(0, 200))
        writeStore(store)
        return sendJson(res, 200, { ticket })
      }

      const labDoneMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/lab-complete$/)
      if (labDoneMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === labDoneMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        const freeSummary = String(body.freeSummary || '').trim()
        if (!freeSummary) return sendJson(res, 400, { error: 'Free summary is required' })
        const emailDrafts = buildEmailSequences(ticket, freeSummary, String(body.fullBreakdown || '').trim(), String(body.paypalUrl || '').trim())
        ticket.labResult = { freeSummary, upsellPrice: '$1.99', emailSentTo: ticket.email, completedAt: new Date().toISOString(), emailDrafts }
        ticket.status = 'report_ready'
        ticket.sideChair = null
        ticket.sideChairReason = null
        clearTurnTimer(ticket)
        setDoctorActivity(ticket.id, 'idle')
        ticket.notification = 'LAB_DONE'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'explanation', text: `Your lab snapshot is ready. I've posted the free summary below and prepared a full line-by-line guide for your email (${ticket.email}).`, at: new Date().toISOString() })
        ticket.updatedAt = new Date().toISOString()
        store.hospitalXp = Number(store.hospitalXp || 0) + 25
        const archive = archiveCaseToMedSnack(ticket, freeSummary, String(body.fullBreakdown || '').trim())
        queueEmailPing(store, ticket, 'report_ready', freeSummary.slice(0, 200))
        writeStore(store)
        return sendJson(res, 200, { ticket, emailDrafts, archive })
      }

      const musePingMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/ping$/)
      if (musePingMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === musePingMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        const nowIso = new Date().toISOString()
        const pingText = String(body.text || `Hey ${ticket.nickname}, are you still there? Do you need a bit more time to answer?`).trim()
        ticket.pingedAt = nowIso
        ticket.notification = 'PING_CHECK'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'ping_check', text: pingText, at: nowIso })
        ticket.updatedAt = nowIso
        writeStore(store)
        return sendJson(res, 200, { ticket })
      }

      const museChairMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/side-chair$/)
      if (museChairMatch && req.method === 'POST') {
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === museChairMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        const slot = ticket.sideChair || findFreeSideChair(store)
        if (!slot) return sendJson(res, 409, { error: 'Cả 3 ghế chờ trong phòng đều đang có người ngồi.' })
        const nowIso = new Date().toISOString()
        ticket.sideChair = slot
        ticket.sideChairReason = 'timeout_3m'
        clearTurnTimer(ticket)
        ticket.notification = 'MOVED_SIDE_CHAIR'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'side_chair', text: `No rush at all, ${ticket.nickname}. I've moved you to Side Chair #${slot} inside the room while I check on the next visitor. Reply whenever you're ready.`, at: nowIso })
        ticket.updatedAt = nowIso
        writeStore(store)
        return sendJson(res, 200, { ticket, sideChair: slot, sideChairs: getOccupiedSideChairs(store) })
      }

      const museResumeMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/resume-chair$/)
      if (museResumeMatch && req.method === 'POST') {
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === museResumeMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        const nowIso = new Date().toISOString()
        ticket.sideChair = null
        ticket.sideChairReason = null
        store.nowServing = ticket.ticketCode
        startTurnTimer(ticket, TURN_DURATION_MS)
        ticket.notification = 'RESUMED_DESK'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'follow_up', text: `Welcome back to the main desk, ${ticket.nickname}. Ready to continue whenever you are.`, at: nowIso })
        ticket.updatedAt = nowIso
        writeStore(store)
        return sendJson(res, 200, { ticket, sideChairs: getOccupiedSideChairs(store) })
      }

      const museLobbyMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/send-to-lobby$/)
      if (museLobbyMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const ticket = store.tickets.find((t) => t.id === museLobbyMatch[1])
        if (!ticket) return sendJson(res, 404, { error: 'Ticket not found' })
        const nowIso = new Date().toISOString()
        const reason = String(body.reason || 'Your symptom description was not clear enough to analyze. Please step back to the lobby and check in again with clearer details.').trim()
        ticket.status = 'waiting'
        ticket.sideChair = null
        ticket.sideChairReason = null
        clearTurnTimer(ticket)
        setDoctorActivity(ticket.id, 'idle')
        ticket.notification = 'SENT_TO_LOBBY'
        ticket.messages.push({ id: `msg-${randomUUID().slice(0, 8)}`, role: 'doctor', kind: 'send_to_lobby', text: reason, at: nowIso })
        ticket.updatedAt = nowIso
        writeStore(store)
        return sendJson(res, 200, { ok: true, ticket })
      }

      const museRejectMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/reject$/)
      if (museRejectMatch && req.method === 'POST') {
        const body = await readBody(req)
        const store = readStore()
        const result = rejectNonsenseTicket(store, museRejectMatch[1], body.reason, staffUser.username || 'director')
        return sendJson(res, result.status, result)
      }

      const museKickMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/kick$/)
      if (museKickMatch && req.method === 'POST') {
        const store = readStore()
        const idx = store.tickets.findIndex((t) => t.id === museKickMatch[1])
        if (idx < 0) return sendJson(res, 404, { error: 'Ticket not found' })
        const [removed] = store.tickets.splice(idx, 1)
        banPlayer(store, removed.playerId, '')
        if (store.nowServing === removed.ticketCode) store.nowServing = store.tickets[0]?.ticketCode || 'A000'
        writeStore(store)
        return sendJson(res, 200, { ok: true, kicked: true, id: removed.id })
      }

      const museActMatch = path.match(/^\/api\/muse\/ticket\/([a-zA-Z0-9-]+)\/activity$/)
      if (museActMatch && req.method === 'POST') {
        const body = await readBody(req)
        const state = ['thinking', 'typing', 'idle'].includes(body.state) ? body.state : 'idle'
        setDoctorActivity(museActMatch[1], state, state === 'typing' ? 5000 : 18000)
        return sendJson(res, 200, { ok: true, state })
      }

      return sendJson(res, 404, { error: 'Unknown admin API route' })
    }

    let filePath = join(publicDir, 'index.html')
    if (path === '/doctor' || path === '/muse') filePath = join(publicDir, 'doctor.html')
    else if (path !== '/') {
      const candidate = join(publicDir, basename(path))
      if (existsSync(candidate)) filePath = candidate
    }
    const rawBuf = readFileSync(filePath)
    const ext = extname(filePath).toLowerCase()
    const ctype = MIME[ext] || 'application/octet-stream'
    const hasVer = Boolean(urlObj.searchParams.get('v'))
    const cacheHdr = 'no-store, no-cache, must-revalidate'
    const ae = String(req.headers['accept-encoding'] || '')
    const compressible = ['.js', '.html', '.css', '.json', '.svg'].includes(ext) && rawBuf.length > 1024
    if (compressible && ae.includes('gzip')) {
      const gz = gzipSync(rawBuf)
      res.writeHead(200, { 'Content-Type': ctype, 'Content-Encoding': 'gzip', 'Vary': 'Accept-Encoding', 'Cache-Control': cacheHdr })
      res.end(gz)
    } else {
      res.writeHead(200, { 'Content-Type': ctype, 'Cache-Control': cacheHdr })
      res.end(rawBuf)
    }
  } catch (err) {
    sendJson(res, 500, { error: 'internal_error', detail: err instanceof Error ? err.message : 'Server error' })
  }
})

// [V26_1A_START_SCANNER]
setInterval(runMeiSilenceScannerV261A, 15000).unref?.()
server.listen(PORT, '0.0.0.0', () => {
  console.log(`LobbyMed Player 3D Game:  http://localhost:${PORT}`)
  console.log(`LobbyMed Director 3D UI:  http://localhost:${PORT}/doctor`)
  console.log(`Pax Scoped Doctor API:    http://localhost:${PORT}/api/doctor/*`)
  console.log(`Med Snack SQLite Direct:  ${existsSync(MED_SNACK_DB_PATH) ? 'CONNECTED' : 'HTTP fallback'}`)
})
