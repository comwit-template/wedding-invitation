'use client'

import { ChevronDownIcon, CopyIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/lib/components/ui/collapsible'
import { copyText } from '@/lib/copy-text'
import { siteCopy } from '@/lib/site'
import { Picture, SectionTitle, useContent } from '@/services/app/_components'
import styles from './home.module.css'

export function GiftSection() {
  const { gift } = useContent()
  return (
    <>
      {gift.photo ? <Picture photo={gift.photo} alt="" className={styles.scene} /> : null}
      <SectionTitle>{siteCopy.sections.gift}</SectionTitle>
      <p className={styles.body}>{gift.note}</p>
      <div className={styles.groups}>
        {gift.groups.map((group) => (
          <Collapsible key={group.label}>
            <CollapsibleTrigger className={styles.groupLabel}>
              {group.label}
              <ChevronDownIcon />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className={styles.accounts}>
                {group.accounts.map((account) => (
                  <li key={account.bank + account.number + account.holder}>
                    <p>
                      {account.holder}
                      <span>
                        {account.bank} {account.number}
                      </span>
                    </p>
                    <Button
                      variant="plain"
                      size="none"
                      aria-label={`${account.holder} 계좌번호 복사하기`}
                      onClick={() =>
                        copyText(`${account.bank} ${account.number}`, '계좌번호를 복사했어요.')
                      }
                    >
                      <CopyIcon />
                    </Button>
                  </li>
                ))}
              </ul>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </>
  )
}
