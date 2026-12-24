'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { reply } from './model'
import type { ReplyActions, ReplyState } from './types'

export const useAdminReply = create<ReplyState, ReplyActions>(reply, { actions: [manageActions] })
