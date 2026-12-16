import { existsSync } from 'node:fs'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const bundledEntry = 'dist/main.js'

const readJson = async (path: string): Promise<any> => {
  const content = await readFile(path, 'utf8')
  return JSON.parse(content)
}

/**
 * Isolated e2e fixture extensions declare their TypeScript source as browser entry.
 * The development server compiles it on the fly, but a static deployment (e.g. GitHub Pages)
 * serves files as they are, so point the exported manifests at the esbuild bundle instead.
 */
export const useBundledE2eExtensions = async (fixturesPath: string): Promise<void> => {
  if (!existsSync(fixturesPath)) {
    return
  }
  const fixtures = await readdir(fixturesPath, { withFileTypes: true })
  for (const fixture of fixtures) {
    if (!fixture.isDirectory()) {
      continue
    }
    const fixturePath = join(fixturesPath, fixture.name)
    const manifestPath = join(fixturePath, 'extension.json')
    if (!existsSync(manifestPath)) {
      continue
    }
    const manifest = await readJson(manifestPath)
    if (manifest.isolated !== true || typeof manifest.browser !== 'string' || !manifest.browser.endsWith('.ts')) {
      continue
    }
    if (!existsSync(join(fixturePath, bundledEntry))) {
      throw new Error(`missing bundled e2e extension ${fixture.name}/${bundledEntry}, run npm run build first`)
    }
    manifest.browser = bundledEntry
    const manifestContent = JSON.stringify(manifest, null, 2) + '\n'
    await writeFile(manifestPath, manifestContent)
    const fileMapPath = join(fixturePath, 'fileMap.json')
    if (existsSync(fileMapPath)) {
      const fileMap = await readJson(fileMapPath)
      fileMap['extension.json'] = manifestContent
      await writeFile(fileMapPath, JSON.stringify(fileMap, null, 2))
    }
  }
}
