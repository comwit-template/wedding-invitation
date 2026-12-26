import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-site'
import Page from '../../../src/services/app/page/home'
import { reply } from '../../mocks/api/app-reply'
import { site } from '../../mocks/api/app-site'

const { content } = sampleData
const meta = {
  id: 'app-home',
  title: '사용자/초대장',
  component: Page,
  parameters: { nextjs: { navigation: { pathname: '/' } } },
  // 스토리는 어느 날 열어도 답장을 받는 기간이다.
  beforeEach: () => {
    site.find.mockResolvedValue({ ...content, reply: { ...content.reply, until: '2099-12-31' } })
  },
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Replied: Story = {
  name: '답장 보내기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: '꼭 갈게요' }))
    await userEvent.click(await canvas.findByRole('button', { name: '3명' }))
    await userEvent.click(await canvas.findByRole('button', { name: '2명' }))
    await userEvent.type(await canvas.findByRole('textbox', { name: '이름' }), '김하객')
    await userEvent.click(canvas.getByRole('checkbox'))
    if (content.hosts.length > 1) {
      await userEvent.click(canvas.getByRole('button', { name: '답장 보내기' }))
      await expect(reply.send).not.toHaveBeenCalled()
      const sides = within(canvas.getByRole('group', { name: '어느 쪽 손님인가요?' }))
      await userEvent.click(sides.getAllByRole('button')[1])
    }
    await userEvent.click(canvas.getByRole('button', { name: '답장 보내기' }))
    await expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ attending: true, party: 3, meals: 2, name: '김하객' }),
      null,
    )
    await expect(await canvas.findByRole('button', { name: '답장 수정하기' })).toBeVisible()
  },
}
export const Closed: Story = {
  name: '답장 마감',
  beforeEach: () => {
    site.find.mockResolvedValue({ ...content, reply: { ...content.reply, until: '2020-01-01' } })
  },
}
export const Reordered: Story = {
  name: '구간을 끄고 순서를 바꿈',
  beforeEach: () => {
    site.find.mockResolvedValue({
      ...content,
      hosts: content.hosts.slice(0, 1),
      sections: content.sections
        .toReversed()
        .map((item) => ({ ...item, on: item.kind !== 'gift' && item.kind !== 'gallery' })),
    })
  },
}
