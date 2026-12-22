import styles from './Footer.module.css'
import { FOOTER, SOCIALS } from './FooterData'

const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.copy}>
      <svg className={styles.ecg} width="44" height="18" viewBox="0 0 44 18" fill="none" aria-hidden="true">
        <path d={FOOTER.ecg} />
      </svg>
      <span>
        {FOOTER.text} <strong>{FOOTER.brand}</strong>
      </span>
    </div>

    <div className={styles.socials}>
      {SOCIALS.map((s) => (
        <a key={s.name} href={s.url} aria-label={s.name} className={styles.social} target="_blank" rel="noreferrer">
          {s.short}
        </a>
      ))}
    </div>
  </footer>
)

export default Footer