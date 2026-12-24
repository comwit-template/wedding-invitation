'use client'

export * from './types'

import { create } from '@comwit/state'
import { writeActions } from './actions/write'
import { reply } from './model'
import type { ReplyActions, ReplyState } from './types'

export const useReply = create<ReplyState, ReplyActions>(reply, { actions: [writeActions] })
