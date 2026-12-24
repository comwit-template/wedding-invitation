'use client'

import Link from 'next/link'
import { MessageCircleIcon, PhoneIcon } from '@comwit/ui/icons'
import { Picture, SectionTitle, useContent } from '@/services/app/_components'
import styles from './home.module.css'

export function GreetingSection() {
  const { greeting, hosts } = useContent()
  return (
    <>
      <SectionTitle>{greeting.title}</SectionTitle>
      <p className={styles.body}>{greeting.body}</p>
      {greeting.photo ? (
        <Picture photo={greeting.photo} alt="" className={styles.bleed} />
      ) : null}
      <ul className={styles.hosts}>
        {hosts.map((host) => (
          <li key={host.role + host.name}>
            {host.family ? (
              <p>
                {host.family}
                {host.relation ? `의 ${host.relation}` : ''}
              </p>
            ) : null}
            <strong>
              {host.role ? <small>{host.role}</small> : null}
              {host.name}
            </strong>
            {host.phone ? (
              <span className={styles.contact}>
                <a href={`tel:${host.phone}`} aria-label={`${host.name}에게 전화하기`}>
                  <PhoneIcon />
                </a>
                <Link
                  href={`sms:${host.phone}`}
                  prefetch={false}
                  aria-label={`${host.name}에게 문자 보내기`}
                >
                  <MessageCircleIcon />
                </Link>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  )
}
