import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import styles from './Navbar.module.css'
import { NAV, ICONS } from './NavbarData'

const Navbar = () => {
  const [openMenu, setOpenMenu] = useState(null)
  const [openSub, setOpenSub] = useState(null)
  const navRef = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpenMenu(null)
    setOpenSub(null)
  }, [pathname])

  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null)
        setOpenSub(null)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const toggleMenu = (item) => {
    const isOpen = openMenu === item.label
    setOpenMenu(isOpen ? null : item.label)
    setOpenSub(isOpen ? null : item.menu.find((m) => m.children)?.label ?? null)
  }

  return (
    <nav ref={navRef} className={styles.nav} aria-label="Main">
      {NAV.map((item) => {
        const isOpen = openMenu === item.label
        const icon = (
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d={item.icon} />
          </svg>
        )
        const chevron = item.chev && (
          <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d={isOpen ? ICONS.chevUp : ICONS.chevDown} />
          </svg>
        )

        if (!item.menu) {
          return (
            <NavLink key={item.label} to={item.path} end className={styles.navItem}>
              {icon}
              {item.label}
              {chevron}
            </NavLink>
          )
        }

        const sub = item.menu.find((m) => m.label === openSub && m.children)

        return (
          <div key={item.label} className={styles.wrap}>
            <button
              type="button"
              className={`${styles.navItem} ${isOpen ? styles.navOpen : ''}`}
              onClick={() => toggleMenu(item)}
              aria-expanded={isOpen}
            >
              {icon}
              {item.label}
              {chevron}
            </button>

            {isOpen && (
              <div className={styles.dropdown}>
                <div className={styles.panel}>
                  {item.menu.map((m) => {
                    const content = (
                      <>
                        <svg className={styles.menuIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d={m.icon} />
                        </svg>
                        <span className={styles.menuLabel}>{m.label}</span>
                        <svg className={styles.menuChev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d={ICONS.chevRight} />
                        </svg>
                      </>
                    )

                    return m.children ? (
                      <button
                        key={m.label}
                        type="button"
                        className={`${styles.menuItem} ${openSub === m.label ? styles.menuActive : ''}`}
                        onMouseEnter={() => setOpenSub(m.label)}
                        onClick={() => setOpenSub(m.label)}
                      >
                        {content}
                      </button>
                    ) : (
                      <NavLink
                        key={m.label}
                        to={m.path}
                        className={styles.menuItem}
                        onMouseEnter={() => setOpenSub(null)}
                      >
                        {content}
                      </NavLink>
                    )
                  })}
                </div>

                {sub && (
                  <div className={styles.panel}>
                    <span className={styles.flyoutTitle}>{sub.label}</span>
                    {sub.children.map((c) => (
                      <NavLink
                        key={c.label}
                        to={c.path}
                        className={({ isActive }) => `${styles.flyItem} ${isActive ? styles.flyActive : ''}`}
                      >
                        <span className={styles.dot} />
                        {c.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )
}

export default Navbar