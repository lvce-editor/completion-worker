/* eslint-disable jest/no-restricted-jest-methods */
import { expect, jest, test } from '@jest/globals'
import * as Rpc from '@lvce-editor/rpc'

const create = jest.fn(async (_options: { readonly commandMap: Readonly<Record<string, unknown>> }) => Rpc.createMockRpc({}))

jest.unstable_mockModule('@lvce-editor/rpc', () => ({
  ...Rpc,
  WebWorkerRpcClient: { create },
}))

const { main } = await import('../src/parts/Main/Main.ts')

test('main', async () => {
  await expect(main()).resolves.toBeUndefined()
})
