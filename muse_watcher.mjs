// Zero-Credit SunnyCare Muse Wake-Up Watcher!
// Watches data/muse_wake_signal.json (0 AI tokens used while waiting!)
// Only runs your MUSE_COMMAND when 5 diagnostic rooms are filled (or Director clicks "Gọi Muse Ngay").
//
// Usage:
//   MUSE_COMMAND="openclaw run muse-doctor" node muse_watcher.mjs
//
import { existsSync, readFileSync } from 'node:fs'
import { exec } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = dirname(fileURLToPath(import.meta.url))
const signalFile = join(rootDir, 'data', 'muse_wake_signal.json')
const cmd = process.env.MUSE_COMMAND || ''
let lastWakeId = ''

console.log('=== SunnyCare 0-Credit Muse Watcher Started ===')
console.log('Watching:', signalFile)
console.log('Command :', cmd || '(No MUSE_COMMAND set — will print wake alerts only)')

setInterval(() => {
  if (!existsSync(signalFile)) return
  try {
    const data = JSON.parse(readFileSync(signalFile, 'utf8'))
    if (!data?.wake_id || data.wake_id === lastWakeId) return
    lastWakeId = data.wake_id
    console.log(`\n[WAKE TRIGGERED ${data.ts}] reason=${data.reason} pending=${data.pending_count}/${data.min_rooms}`)
    if (cmd) {
      exec(cmd, (err, stdout, stderr) => {
        if (err) console.error('[MUSE_COMMAND error]', err.message)
        if (stdout) console.log(stdout)
        if (stderr) console.error(stderr)
      })
    }
  } catch {}
}, 3000)
