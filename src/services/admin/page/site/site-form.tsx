'use client'

import { useState, type FormEvent } from 'react'
import { Trash2Icon } from '@comwit/ui/icons'
import { Alert } from '@/lib/components/ui/alert'
import { Button } from '@/lib/components/ui/button'
import { Switch } from '@/lib/components/ui/switch'
import { TextField } from '@/lib/components/ui/text-field'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { toast } from '@/lib/components/ui/toast'
import { siteContentSchema, siteCopy, type Host, type SiteContent } from '@/lib/site'
import { AdminPageHeader, AdminSection, PhotoField } from '@/services/admin/_components'
import { useAdminSite } from '@/services/admin/state/site'
import { LongText, TextInput } from './fields'
import { GiftGroups } from './gift-groups'
import { PhotoList } from './photo-list'
import { SectionOrder } from './section-order'

type Group = Exclude<keyof SiteContent, 'hosts' | 'sections'>
const { sections: names } = siteCopy
const newHost: Host = { role: '', name: '', title: '', family: '', relation: '', phone: '' }

export function SiteForm({ content }: { content: SiteContent }) {
  const [draft, setDraft] = useState(content)
  const [error, setError] = useState<string | null>(null)
  const site = useAdminSite((state) => ({ isSaving: state.isSaving, actions: state.actions }))
  const { hosts, event, cover, greeting, gallery, place, gift, reply, closing, share } = draft

  /** 한 묶음에서 바뀐 칸만 갈아 끼운다. */
  function patch<K extends Group>(key: K, change: Partial<SiteContent[K]>) {
    setDraft((current) => ({ ...current, [key]: { ...current[key], ...change } }))
  }
  const patchHost = (index: number, change: Partial<Host>) =>
    setDraft((current) => ({
      ...current,
      hosts: current.hosts.map((host, i) => (i === index ? { ...host, ...change } : host)),
    }))

  async function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault()
    const parsed = siteContentSchema.safeParse(draft)
    setError(parsed.success ? null : parsed.error.issues[0].message)
    if (!parsed.success) toast.error(parsed.error.issues[0].message)
    else await site.actions.save(parsed.data)
  }

  const saveButton = (
    <Button type="submit" size="lg" disabled={site.isSaving}>
      {site.isSaving ? '저장 중…' : '저장'}
    </Button>
  )
  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <AdminPageHeader title="내용 고치기" action={saveButton} />

      <AdminSection title="첫 장">
        <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
          <PhotoField
            label="첫 사진"
            image={cover.photo}
            shape="tall"
            onChange={(photo) => patch('cover', { photo })}
          />
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="날짜"
                type="date"
                value={event.date}
                required
                onChange={(date) => patch('event', { date })}
              />
              <TextField label="시간" required>
                <TimePicker value={event.time} onChange={(time) => patch('event', { time })} />
              </TextField>
            </div>
            <TextInput
              label="위아래에 작게 찍는 이름"
              value={cover.mark}
              max={24}
              hint="비우면 나오지 않아요."
              onChange={(mark) => patch('cover', { mark })}
            />
          </div>
        </div>
      </AdminSection>

      <AdminSection title="구간 순서">
        <SectionOrder
          sections={draft.sections}
          onChange={(sections) => setDraft((current) => ({ ...current, sections }))}
        />
      </AdminSection>

      <AdminSection title="초대하는 사람">
        <div className="divide-y divide-border">
          {hosts.map((host, index) => (
            <div key={index} className="grid gap-4 py-6 first:pt-0 sm:grid-cols-2">
              <TextInput label="이름" value={host.name} max={20} required onChange={(name) => patchHost(index, { name })} />
              <TextInput label="첫 장에 크게 쓰는 이름" value={host.title} max={16} required onChange={(title) => patchHost(index, { title })} />
              <TextInput label="부르는 말" value={host.role} max={8} hint="예: 신랑" onChange={(role) => patchHost(index, { role })} />
              <TextInput label="전화번호" type="tel" value={host.phone} max={20} hint="비우면 전화와 문자 단추가 빠져요." onChange={(phone) => patchHost(index, { phone })} />
              <TextInput label="부모님" value={host.family} max={60} onChange={(family) => patchHost(index, { family })} />
              <TextInput label="사이" value={host.relation} max={8} hint="예: 아들" onChange={(relation) => patchHost(index, { relation })} />
              {hosts.length > 1 ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="justify-self-start text-destructive-strong"
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      hosts: current.hosts.filter((_, i) => i !== index),
                    }))
                  }
                >
                  <Trash2Icon />
                  {host.name || '이 사람'} 빼기
                </Button>
              ) : null}
            </div>
          ))}
        </div>
        {hosts.length < 2 ? (
          <Button
            variant="outline"
            onClick={() => setDraft((current) => ({ ...current, hosts: [...current.hosts, newHost] }))}
          >
            한 사람 더 넣기
          </Button>
        ) : null}
      </AdminSection>

      <AdminSection title={names.greeting}>
        <TextInput label="제목" value={greeting.title} max={40} required onChange={(title) => patch('greeting', { title })} />
        <LongText label="글" value={greeting.body} max={600} rows={8} required onChange={(body) => patch('greeting', { body })} />
        <PhotoField
          label="인사말 사진"
          image={greeting.photo}
          className="max-w-60"
          onChange={(photo) => patch('greeting', { photo })}
          onClear={() => patch('greeting', { photo: null })}
        />
      </AdminSection>

      <AdminSection title={names.date}>
        <LongText label="달력 아래 글" value={draft.date.note} max={120} rows={2} onChange={(note) => patch('date', { note })} />
      </AdminSection>

      <AdminSection title={names.gallery}>
        <PhotoList photos={gallery.photos} max={30} onChange={(photos) => patch('gallery', { photos })} />
      </AdminSection>

      <AdminSection title={names.place}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="장소 이름" value={place.name} max={30} required onChange={(name) => patch('place', { name })} />
          <TextInput label="홀이나 층" value={place.hall} max={30} onChange={(hall) => patch('place', { hall })} />
          <TextInput label="주소" value={place.address} max={100} required onChange={(address) => patch('place', { address })} />
          <TextInput label="장소 전화번호" type="tel" value={place.phone} max={20} onChange={(phone) => patch('place', { phone })} />
        </div>
        <LongText
          label="교통 안내"
          value={place.guides.map((guide) => `${guide.label}: ${guide.body}`).join('\n')}
          hint="한 줄에 하나씩 ‘지하철: 설명’처럼 적어 주세요. 6줄까지 나와요."
          rows={4}
          onChange={(text) =>
            patch('place', {
              guides: text
                .split('\n')
                .slice(0, 6)
                .map((row) => {
                  const [label, ...body] = row.split(':')
                  return { label: label.trim(), body: body.join(':').replace(/^ /, '') }
                }),
            })
          }
        />
        <div className="grid grid-cols-2 gap-4 sm:max-w-[420px]">
          <PhotoField
            label="장소 사진(세로)"
            image={place.photo}
            shape="tall"
            onChange={(photo) => patch('place', { photo })}
            onClear={() => patch('place', { photo: null })}
          />
          <PhotoField
            label="들어오는 길(가로)"
            image={place.road}
            onChange={(road) => patch('place', { road })}
            onClear={() => patch('place', { road: null })}
          />
        </div>
      </AdminSection>

      <AdminSection title={names.gift}>
        <LongText label="안내 글" value={gift.note} max={200} rows={2} required onChange={(note) => patch('gift', { note })} />
        <GiftGroups groups={gift.groups} onChange={(groups) => patch('gift', { groups })} />
        <PhotoField
          label="마음 전하실 곳 사진(세로)"
          image={gift.photo}
          shape="tall"
          className="max-w-[200px]"
          onChange={(photo) => patch('gift', { photo })}
          onClear={() => patch('gift', { photo: null })}
        />
      </AdminSection>

      <AdminSection title={names.reply}>
        <TextInput label="제목" value={reply.title} max={40} required onChange={(title) => patch('reply', { title })} />
        <LongText label="안내 글" value={reply.note} max={160} rows={2} onChange={(note) => patch('reply', { note })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="답장 받는 마지막 날" type="date" value={reply.until} required onChange={(until) => patch('reply', { until })} />
          <TextInput
            label="답장을 모두 지우는 날"
            type="date"
            value={reply.deleteAfter}
            required
            hint="이날이 지나면 하객 이름과 답장이 모두 지워져요."
            onChange={(deleteAfter) => patch('reply', { deleteAfter })}
          />
        </div>
        <label className="flex min-h-11 items-center gap-3 text-body-sm font-semibold">
          <Switch checked={reply.askMeals} onCheckedChange={(askMeals) => patch('reply', { askMeals })} />
          식사 인원 묻기
        </label>
        <PhotoField
          label="답장 사진(세로)"
          image={reply.photo}
          shape="tall"
          className="max-w-[200px]"
          onChange={(photo) => patch('reply', { photo })}
          onClear={() => patch('reply', { photo: null })}
        />
      </AdminSection>

      <AdminSection title="맺음말">
        <LongText label="글" value={closing.body} max={200} rows={2} required onChange={(body) => patch('closing', { body })} />
        <PhotoField
          label="맺음말 사진"
          image={closing.photo}
          shape="tall"
          className="max-w-[200px]"
          onChange={(photo) => patch('closing', { photo })}
          onClear={() => patch('closing', { photo: null })}
        />
      </AdminSection>

      <AdminSection title="메신저에 보낼 때">
        <TextInput label="제목" value={share.title} max={40} required onChange={(title) => patch('share', { title })} />
        <TextInput label="설명" value={share.description} max={80} required onChange={(description) => patch('share', { description })} />
        <PhotoField
          label="공유 사진(가로 1200×630)"
          image={share.image}
          shape="share"
          className="max-w-80"
          onChange={(image) => patch('share', { image })}
        />
      </AdminSection>

      {error ? <Alert tone="destructive">{error}</Alert> : null}
      <div className="flex justify-end">{saveButton}</div>
    </form>
  )
}
