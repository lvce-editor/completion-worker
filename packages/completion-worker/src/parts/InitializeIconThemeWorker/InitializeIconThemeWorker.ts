import { LazyTransferMessagePortRpcParent } from '@lvce-editor/rpc'
import { IconThemeWorker, RendererWorker } from '@lvce-editor/rpc-registry'

export const initializeIconThemeWorker = async (): Promise<void> => {
  const rpc = LazyTransferMessagePortRpcParent.create({
    commandMap: {},
    async send(port) {
      await RendererWorker.sendMessagePortToIconThemeWorker(port, 0)
    },
  })
  IconThemeWorker.set(rpc)
}
