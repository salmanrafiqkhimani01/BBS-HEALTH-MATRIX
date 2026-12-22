import styles from './TopBar.module.css'
import { SOCIALS, USER, BUTTONS, ICONS } from './TopBarData'

const TopBar = () => (
  <div className={styles.bar}>
    <div className={styles.socials}>
      {SOCIALS.map((s) => (
        <a key={s.name} href={s.url} aria-label={s.name} className={styles.social} target="_blank" rel="noreferrer">
          {s.short}
        </a>
      ))}
    </div>

    <div className={styles.user}>
      <span className={styles.userLabel}>
        {USER.label} <strong className={styles.userName}>{USER.name}</strong>
      </span>
      <button type="button" className={`${styles.btn} ${styles.profile}`}>
        <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          {ICONS.profile.map((d) => <path key={d} d={d} />)}
        </svg>
        {BUTTONS.profile}
      </button>
      <button type="button" className={`${styles.btn} ${styles.logout}`}>
        <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          {ICONS.logout.map((d) => <path key={d} d={d} />)}
        </svg>
        {BUTTONS.logout}
      </button>
    </div>
  </div>
)

export default TopBar