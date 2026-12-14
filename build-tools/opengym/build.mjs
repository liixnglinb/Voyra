// Keep this AGPL application independent of Voyra's React bundle and dependencies.
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, copyFileSync, rmSync, writeFileSync } from 'node:fs'
import { rename } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const root = fileURLToPath(new URL('../../', import.meta.url))
const rev = '30ae44c570373143a8c774d5ed0b056cc6c71c7b'
const digest = '2de42ad18944d8de6bd74b632b49fd6172f5f748781180d1b600263765b61931'
const cache = join(root, 'output', 'opengym')
const archive = join(cache, rev + '.tar.gz')
const target = join(root, 'public', 'opengym')
const fingerprint = createHash('sha256')
for (const f of ['build.mjs', 'voyra.patch', 'README.md']) {
  fingerprint.update(readFileSync(join(here, f), 'utf8').replaceAll('\r\n', '\n'))
}
const build = fingerprint.digest('hex')
const stamp = 'voyra-build.txt'

// File watchers can hold an extracted directory open briefly on Windows.
async function move(from, to) {
  for (let n = 1; ; n++) {
    try { return await rename(from, to) } catch (error) {
      if (n >= 8 || !['EPERM', 'EBUSY', 'EACCES'].includes(error.code)) throw error
      await wait(150 * n)
    }
  }
}

function run(command, args, cwd = root, env = process.env) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', env, windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(command + ' failed to prepare openGym (' + result.status + ')')
}

async function verified(file) {
  if (!existsSync(file)) return false
  const h = createHash('sha256')
  for await (const chunk of createReadStream(file)) h.update(chunk)
  return h.digest('hex') === digest
}

function complete(dir) {
  return ['index.html', 'sw.js', 'source.tar.gz', 'voyra-boot.js', 'NOTICE.txt', 'LICENSE.txt', 'exercise-media/NOTICE.md']
    .every(f => existsSync(join(dir, f))) &&
    ['clip', 'still'].every(f => existsSync(join(dir, 'exercise-media', f)) && readdirSync(join(dir, 'exercise-media', f)).length === 6554)
}

async function prepare() {
  mkdirSync(cache, { recursive: true })
  const current = join(target, stamp)
  if (existsSync(current) && readFileSync(current, 'utf8') === build && complete(target)) {
    console.log('openGym v1.4.7 is up to date')
    return
  }
  const stage = mkdtempSync(join(cache, 'stage-'))
  try {
    if (!await verified(archive)) {
      console.log('Fetching openGym v1.4.7 with its original exercise media…')
      const file = join(stage, 'release.tar.gz')
      run('curl', ['-fsSL', '--retry', '3', '--connect-timeout', '20', '--max-time', '480',
        'https://codeload.github.com/DuarteSantos8/openGym/tar.gz/' + rev, '-o', file])
      if (!await verified(file)) throw new Error('openGym release SHA-256 mismatch')
      await move(file, archive)
    }
    const source = ['LICENSE', 'NOTICE.md', 'api/coach/core', 'frontend/src', 'frontend/public',
      'frontend/scripts', 'frontend/package.json', 'frontend/package-lock.json', 'frontend/index.html',
      'frontend/tsconfig.json', 'frontend/vite.config.js']
    run('tar', ['-xzf', archive, '-C', stage, '--strip-components', '1',
      ...[...source, 'catalogue/media'].map(f => 'openGym-' + rev + '/' + f)])
    run('git', ['apply', '--no-index', '--directory=' + relative(root, stage).replaceAll('\\', '/'), join(here, 'voyra.patch')])
    const web = join(stage, 'frontend')
    const out = join(web, 'dist')
    // In particular, don't inherit any VITE_* configuration of the parent website.
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITE_|APP_BUILD|API_TARGET|MEDIA_TARGET)/i.test(k)))
    const npm = process.env.npm_execpath
    if (!npm) throw new Error('Run npm run build:opengym from the Voyra root')
    run(process.execPath, [npm, 'ci', '--ignore-scripts', '--include=dev', '--no-audit', '--no-fund'], web, env)
    run(process.execPath, [join(web, 'node_modules/vite/bin/vite.js'), 'build', '--logLevel', 'warn'], web, env)
    copyFileSync(join(here, 'README.md'), join(stage, 'README.md'))
    run('tar', ['-czf', join(out, 'source.tar.gz'), '-C', stage, 'README.md', ...source])
    const notice = ['README.md', 'NOTICE.md'].map(f => readFileSync(join(stage, f), 'utf8')).join('\n\n')
    writeFileSync(join(out, 'NOTICE.txt'), notice)
    copyFileSync(join(stage, 'LICENSE'), join(out, 'LICENSE.txt'))
    // Keep the original 180px media and its notice intact inside openGym only.
    await move(join(stage, 'catalogue/media'), join(out, 'exercise-media'))
    if (!complete(out)) throw new Error('Incomplete openGym build')
    writeFileSync(join(out, stamp), build)
    const previous = stage + '-previous'
    if (existsSync(target)) {
      if (!existsSync(current)) throw new Error('Refusing to replace an unrecognised public/opengym directory')
      await move(target, previous)
    }
    try {
      await move(out, target)
    } catch (error) {
      if (existsSync(previous)) await move(previous, target)
      throw error
    }
    if (existsSync(previous)) rmSync(previous, { recursive: true, maxRetries: 3 })
    console.log('Built openGym v1.4.7 with 5,632 exercises and a downloadable source archive')
  } finally {
    rmSync(stage, { recursive: true, force: true, maxRetries: 3 })
  }
}

await prepare()
