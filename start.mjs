/**
 * start.mjs — boots Vite (port 5173) + Express (port 3001) together.
 * Used by .claude/launch.json so Claude Preview can start both with one command.
 *
 * The preview tool injects PORT=5173 into the environment — we explicitly
 * override PORT for each subprocess so they never collide.
 */
import { spawn } from 'child_process'
import { dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const NODE      = process.execPath   // absolute path to node.exe

function run(args, label, extraEnv = {}) {
  const p = spawn(NODE, args, {
    cwd: __dirname, stdio: 'inherit', shell: false,
    env: { ...process.env, ...extraEnv },
  })
  p.on('error', e => console.error(`[${label}] ${e.message}`))
  p.on('exit',  c => c && console.error(`[${label}] exited with code ${c}`))
  return p
}

const vite   = run(['node_modules/vite/bin/vite.js', '--host', '0.0.0.0', '--port', '5173'], 'vite',   { PORT: '5173' })
const server = run(['server/index.js'], 'express', { PORT: '3001' })

function shutdown() { vite.kill(); server.kill(); process.exit(0) }
process.on('SIGINT',  shutdown)
process.on('SIGTERM', shutdown)
