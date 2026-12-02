import { join } from 'node:path'
import { root } from './root.ts'

export const threshold = 485_000

export const workerPath = join(root, '.tmp/dist/dist/completionWorkerMain.js')

export const playwrightPath = import.meta.resolve('playwright')

export const instantiations = 350_000

export const instantiationsPath = join(root, 'packages', 'completion-worker')
