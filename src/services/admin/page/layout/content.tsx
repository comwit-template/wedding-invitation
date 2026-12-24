'use client'

import { MailIcon, PencilIcon, UserRoundCogIcon } from '@comwit/ui/icons'

import { adminRoutes } from '@/lib/admin-routes'
import { useAdminUser } from '@/services/admin/state/user'
import { AdminShell, type AdminNavGroup } from '@/services/admin/_components'

const navGroups: AdminNavGroup[] = [
  {
    label: '초대장',
    items: [
      { label: '참석 답장', href: adminRoutes.dashboard, icon: MailIcon },
      { label: '내용 고치기', href: adminRoutes.site, icon: PencilIcon },
    ],
  },
  {
    label: '설정',
    items: [{ label: '내 계정', href: adminRoutes.account, icon: UserRoundCogIcon }],
  },
]

const adminBrand = (
  <span className="flex items-center gap-2 text-title-md leading-none font-bold text-foreground">
    <span className="font-caslon text-[24px] font-normal text-petal italic" aria-hidden="true">
      &amp;
    </span>
    초대장 관리
  </span>
)

/** Keep user subscriptions and UI in children of the hydration adapter. */
export function AdminLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const adminUser = useAdminUser((state) => ({
    me: state.me.data,
    actions: state.actions,
  }))

  async function handleSignOut() {
    await adminUser.actions.signOut()
  }

  if (!adminUser.me) return null

  return (
    <AdminShell
      brand={adminBrand}
      navGroups={navGroups}
      homeHref={adminRoutes.dashboard}
      onSignOut={handleSignOut}
    >
      {children}
    </AdminShell>
  )
}
