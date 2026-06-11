import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'

const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx'])
const EXEMPT_PATHS = [
  /^components\/ui\//,
  /^workers\//,
  /\.test\.[jt]sx?$/,
  /\.d\.ts$/,
]
const LEGACY_OVERSIZED = new Set([
  'contexts/ChatRunContext.tsx',
  'components/ChatInterface/TravelHotelArtifact.tsx',
  'lib/api/chat.ts',
  'components/DialogButton/HotelsDialogHost.tsx',
  'components/SearchWidget/FullScreenSearchDialog.tsx',
  'contexts/SearchContext.tsx',
])

function git(args) {
  const result = spawnSync('git', args, { encoding: 'utf8' })
  if (result.status !== 0 && !result.stdout) {
    throw result.error ?? new Error(result.stderr)
  }
  return result.stdout.trim()
}

function lines(value) {
  return value === '' ? 0 : value.split(/\r?\n/).length
}

const changed = new Set(
  [
    ...git(['diff', '--name-only', '--diff-filter=ACMR', 'HEAD']).split('\n'),
    ...git(['diff', '--cached', '--name-only', '--diff-filter=ACMR', 'HEAD']).split('\n'),
    ...git(['ls-files', '--others', '--exclude-standard']).split('\n'),
  ].filter(Boolean)
)

const failures = []
const warnings = []
for (const file of changed) {
  if (!SOURCE_EXTENSIONS.has(extname(file)) || EXEMPT_PATHS.some(pattern => pattern.test(file))) {
    continue
  }
  let current
  try {
    current = lines(readFileSync(file, 'utf8'))
  } catch {
    continue
  }

  const target = file.endsWith('.tsx') ? 350 : 500
  if (current > target) warnings.push(`${file}: ${current} lines (target ${target})`)
  if (current <= 800) continue

  let previous = 0
  try {
    previous = lines(git(['show', `HEAD:${file}`]))
  } catch {
    // New files have no baseline.
  }
  if (!LEGACY_OVERSIZED.has(file) || current > previous) {
    failures.push(`${file}: ${current} lines exceeds the 800-line changed-file limit`)
  }
}

const libraryFiles = git(['ls-files', 'lib/**/*.ts', 'lib/**/*.tsx']).split('\n').filter(Boolean)
for (const file of libraryFiles) {
  let content
  try {
    content = readFileSync(file, 'utf8')
  } catch {
    continue
  }
  if (/from ['"]@\/(components|contexts)\//.test(content)) {
    failures.push(`${file}: library modules cannot depend on React components or contexts`)
  }
}

warnings.forEach(warning => console.warn(`architecture warning: ${warning}`))
if (failures.length > 0) {
  failures.forEach(failure => console.error(`architecture error: ${failure}`))
  process.exit(1)
}
