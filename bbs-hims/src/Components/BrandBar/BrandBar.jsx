import logo from '../../assets/bbs-logo.png'
import styles from './BrandBar.module.css'
import { BRAND } from './BrandBarData'

const BrandBar = () => (
  <div className={styles.bar}>
    <div className={styles.logoBox}>
      <img src={logo} alt={BRAND.alt} className={styles.logo} />
    </div>
    <div className={styles.logoBoxSmall}>
      <img src={logo} alt="" className={styles.logoSmall} />
    </div>
  </div>
)

export default BrandBar