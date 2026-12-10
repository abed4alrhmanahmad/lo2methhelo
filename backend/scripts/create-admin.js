// Bootstrap / create (or update) an admin user — securely.
//
// Most secure (recommended): run with NO --password. In an interactive terminal
// you will be prompted to type the password with hidden input (not echoed, not
// stored in shell history or the process list):
//   node scripts/create-admin.js --email you@example.com --name "Your Name"
//
// Non-interactive (CI/containers): set ADMIN_PASSWORD in the environment.
// If no password is given and there is no TTY, a strong one is generated and
// printed ONCE to stdout.
//
// --password "..." is accepted but DISCOURAGED: it is visible in shell history
// and the process list. A warning is shown if you use it.
//
// Passwords are argon2id-hashed; only the hash is stored. The plaintext is never
// written to disk, a log file, or the database.
import crypto from 'node:crypto'
import readline from 'node:readline'
import { pool } from '../src/db/pool.js'
import { hashPassword } from '../src/auth/password.js'

function arg(name) {
  const i = process.argv.indexOf(`--${name}`)
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : null
}

// Cryptographically secure password: 24 chars, guaranteed to contain at least
// one uppercase, lowercase, digit and symbol.
function genPassword() {
  const sets = {
    lower: 'abcdefghijkmnpqrstuvwxyz',
    upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
    digit: '23456789',
    symbol: '!@#$%^&*-_=+?',
  }
  const all = Object.values(sets).join('')
  const pick = (set) => set[crypto.randomInt(set.length)]
  const chars = [pick(sets.lower), pick(sets.upper), pick(sets.digit), pick(sets.symbol)]
  while (chars.length < 24) chars.push(pick(all))
  // Fisher–Yates shuffle with CSPRNG so the guaranteed chars aren't positionally predictable.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}

// Prompt for a password without echoing it to the terminal.
function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
    const onData = (char) => {
      const c = String(char)
      // Re-hide anything the terminal might echo while typing.
      if (c === '\n' || c === '\r' || c === '\u0004') process.stdin.removeListener('data', onData)
      else readline.clearLine(process.stdout, 0) && readline.cursorTo(process.stdout, 0) && process.stdout.write(question)
    }
    process.stdout.write(question)
    process.stdin.on('data', onData)
    rl.question('', (answer) => {
      rl.close()
      process.stdout.write('\n')
      resolve(answer)
    })
    // Mute echo.
    rl._writeToOutput = () => {}
  })
}

async function resolvePassword() {
  const fromArg = arg('password')
  if (fromArg) {
    console.warn('\n⚠  Passing --password on the command line is less secure (it can appear in shell history and the process list).')
    console.warn('   Prefer running without --password to be prompted securely.\n')
    return { password: fromArg, generated: false }
  }
  if (process.env.ADMIN_PASSWORD) {
    return { password: process.env.ADMIN_PASSWORD, generated: false }
  }
  if (process.stdin.isTTY) {
    const p1 = await promptHidden('New admin password: ')
    const p2 = await promptHidden('Confirm password:   ')
    if (p1 !== p2) {
      console.error('Passwords do not match.')
      process.exit(1)
    }
    return { password: p1, generated: false }
  }
  // No TTY and nothing provided — generate one.
  return { password: genPassword(), generated: true }
}

async function run() {
  const email = (arg('email') || process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const name = arg('name') || process.env.ADMIN_NAME || 'Administrator'

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Provide a valid email: --email you@example.com')
    process.exit(1)
  }

  const { password, generated } = await resolvePassword()
  if (!password || password.length < 8) {
    console.error('Password must be at least 8 characters.')
    process.exit(1)
  }

  const { rows: existing } = await pool.query('SELECT id FROM admin_users WHERE LOWER(email) = $1', [email])

  if (existing[0]) {
    // Never silently reset an existing admin's password. Require --force to change it.
    if (!process.argv.includes('--force')) {
      console.log(`\nℹ An admin with ${email} already exists — no changes made.`)
      console.log('  To reset this admin\'s password, re-run with --force.\n')
      return
    }
    const passwordHash = await hashPassword(password)
    await pool.query('UPDATE admin_users SET password_hash = $1, name = $2 WHERE id = $3', [passwordHash, name, existing[0].id])
    console.log(`\n✔ Reset existing admin: ${email}`)
  } else {
    const passwordHash = await hashPassword(password)
    await pool.query('INSERT INTO admin_users (email, password_hash, name) VALUES ($1,$2,$3)', [email, passwordHash, name])
    console.log(`\n✔ Created admin: ${email}`)
  }

  if (generated) {
    console.log('\n  Generated password (store it now — it will not be shown again):')
    console.log(`\n    ${password}\n`)
  } else {
    console.log('  Password set. You can now sign in at /admin/login.\n')
  }
}

run()
  .then(() => pool.end())
  .catch((err) => {
    console.error('[create-admin] FAILED:', err.message)
    pool.end().finally(() => process.exit(1))
  })
