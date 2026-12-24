import { fn } from 'storybook/test'
import type { ReplyAPI } from '../../../src/services/app/api/reply'

export const reply = {
  send: fn<ReplyAPI['send']>(async () => ({ token: 'story'.padEnd(32, '-') })),
  find: fn<ReplyAPI['find']>(async () => null),
  withdraw: fn<ReplyAPI['withdraw']>(async () => {}),
} satisfies ReplyAPI
