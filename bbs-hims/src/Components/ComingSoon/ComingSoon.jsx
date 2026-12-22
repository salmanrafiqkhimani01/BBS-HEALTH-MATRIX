import { useLocation } from 'react-router-dom'
import styles from './ComingSoon.module.css'
import { TEXT, TITLES, ICONS } from './ComingSoonData'

const ComingSoon = () => {
  const { pathname } = useLocation()
  const lastPart = pathname.split('/').filter(Boolean).pop() || ''
  const title =
    TITLES[pathname] ||
    lastPart
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')

  return (
    <section className={styles.card}>
      <svg className={styles.ecg} width="200" height="48" viewBox="0 0 200 48" fill="none" aria-hidden="true">
        <path d={ICONS.ecg} />
      </svg>
      <span className={styles.eyebrow}>{TEXT.eyebrow}</span>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.text}>{TEXT.message}</p>
    </section>
  )
}

export default ComingSoon