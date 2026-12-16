import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { root } from './root.ts'
import { cp } from 'node:fs/promises'
import { useBundledE2eExtensions } from './useBundledE2eExtensions.ts'

const sharedProcessPath = join(root, 'node_modules', '@lvce-editor', 'shared-process', 'index.js')

const sharedProcessUrl = pathToFileURL(sharedProcessPath).toString()

const sharedProcess = await import(sharedProcessUrl)

process.env.PATH_PREFIX = '/completion-worker'
const { commitHash } = await sharedProcess.exportStatic({
  root,
  extensionPath: '',
  testPath: 'packages/e2e',
})

// the static renderer worker loads the completion worker from config workerUrls (develop.completionWorkerPath)
await cp(
  join(root, '.tmp', 'dist', 'dist', 'completionWorkerMain.js'),
  join(root, 'dist', commitHash, 'packages', 'completion-worker', 'dist', 'completionWorkerMain.js'),
)

await useBundledE2eExtensions(join(root, 'dist', commitHash, 'packages', 'extension-host-worker-tests', 'fixtures'))

await cp(join(root, 'dist'), join(root, '.tmp', 'static'), { recursive: true })
