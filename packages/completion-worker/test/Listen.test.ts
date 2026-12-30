/* eslint-disable jest/no-restricted-jest-methods */
import { expect, jest, test } from '@jest/globals'
import * as Rpc from '@lvce-editor/rpc'

const create = jest.fn(async (_options: { readonly commandMap: Readonly<Record<string, unknown>> }) => Rpc.createMockRpc({}))

jest.unstable_mockModule('@lvce-editor/rpc', () => ({
  ...Rpc,
  WebWorkerRpcClient: { create },
}))

const { listen } = await import('../src/parts/Listen/Listen.ts')

test('listen creates the renderer and editor rpc clients', async () => {
  await expect(listen()).resolves.toBeUndefined()
  expect(create).toHaveBeenCalledTimes(2)
})
