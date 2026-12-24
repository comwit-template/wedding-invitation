import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import Page from '../../../src/services/admin/page/replies'
import { reply, resetReplies } from '../../mocks/api/admin-reply'

const meta = {
  id: 'admin-replies',
  title: '어드민/참석 답장',
  component: Page,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.dashboard } } },
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Declined: Story = {
  name: '불참만 보기',
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole('radio', { name: /불참/ }))
    await expect(reply.findAll).toHaveBeenLastCalledWith({ attending: false }, expect.anything())
  },
}
export const Empty: Story = { name: '답장 없음', beforeEach: () => resetReplies([]) }
