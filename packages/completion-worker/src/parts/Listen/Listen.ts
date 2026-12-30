import { initializeEditorWorker } from '../InitializeEditorWorker/InitializeEditorWorker.ts'
import { initializeExtensionManagementWorker } from '../InitializeExtensionManagementWorker/InitializeExtensionManagementWorker.ts'
import { initializeIconThemeWorker } from '../InitializeIconThemeWorker/InitializeIconThemeWorker.ts'
import { initializeRendererWorker } from '../InitializeRendererWorker/InitializeRendererWorker.ts'

export const listen = async (): Promise<void> => {
  // Each WebWorkerRpcClient waits for its own initialize message, so the renderer rpc is created first.
  await initializeRendererWorker()
  await Promise.all([initializeEditorWorker(), initializeExtensionManagementWorker(), initializeIconThemeWorker()])
}
