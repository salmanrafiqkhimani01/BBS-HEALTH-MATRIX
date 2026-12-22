import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import logo from '../../assets/bbs-logo.png'
import styles from './Sidebar.module.css'
import { BRAND, MENU_TITLE, MENU_STATE, API, USER_KEY, MENU, USER, BUTTONS, ICONS } from './SidebarData'

const findOpen = (pathname) => {
  for (const item of MENU) {
    for (const child of item.children || []) {
      if (child.path === pathname) return { menu: item.label, sub: null }
      if ((child.links || []).some((l) => l.path === pathname)) return { menu: item.label, sub: child.label }
    }
  }
  return { menu: null, sub: null }
}

/* menu = the pages this user may see (App.jsx filters it), status = 'loading' | 'failed' | 'ready',
   user = the logged-in user from the backend */
const Sidebar = ({ menu, status, user }) => {
  const { pathname } = useLocation()
  const [openMenu, setOpenMenu] = useState(() => findOpen(pathname).menu)
  const [openSub, setOpenSub] = useState(() => findOpen(pathname).sub)
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()

  /* The logged-in user's name (the default text until it loads) */
  const userName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || USER.name : USER.name
  const userInitial = userName.charAt(0).toUpperCase() || USER.initial

  /* Logout: end the session on the backend, forget the user, go back to the Login page */
  const handleLogout = async () => {
    try {
      await fetch(API.logout, { method: 'POST' })
    } catch {
      /* backend offline: still leave the app */
    }
    try {
      sessionStorage.removeItem(USER_KEY)
    } catch {
      /* storage blocked: nothing to remove */
    }
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    const found = findOpen(pathname)
    if (found.menu) {
      setOpenMenu(found.menu)
      setOpenSub(found.sub)
    }
  }, [pathname])

  const toggleMenu = (label) => {
    setOpenMenu((prev) => (prev === label ? null : label))
    setOpenSub(null)
  }

  const toggleSub = (label) => {
    setOpenSub((prev) => (prev === label ? null : label))
  }

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`} aria-label="Main menu">
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setCollapsed((prev) => !prev)}
        aria-label={collapsed ? BUTTONS.open : BUTTONS.close}
        title={collapsed ? BUTTONS.open : BUTTONS.close}
        aria-expanded={!collapsed}
      >
        <svg className={styles.toggleIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d={ICONS.chevRight} />
        </svg>
      </button>

      <div className={styles.panel}>
        <div className={styles.brand}>
          <div className={styles.logoBox}>
            <img src={logo} alt={BRAND.alt} className={styles.logo} />
          </div>
        </div>

        <nav className={styles.nav}>
          <span className={styles.navTitle}>{MENU_TITLE}</span>

          {status === 'loading' && <p className={styles.navState}>{MENU_STATE.loading}</p>}
          {status === 'failed' && <p className={styles.navState}>{MENU_STATE.failed}</p>}
          {status === 'ready' && menu.length === 0 && <p className={styles.navState}>{MENU_STATE.empty}</p>}

          {menu.map((item) => {
            const isOpen = openMenu === item.label
            const icon = (
              <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d={item.icon} />
              </svg>
            )

            if (!item.children) {
              return (
                <NavLink
                  key={item.label}
                  to={item.path}
                  end
                  className={({ isActive }) => `${styles.item} ${isActive ? styles.itemActive : ''}`}
                >
                  {icon}
                  <span className={styles.label}>{item.label}</span>
                  {item.chev && (
                    <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d={ICONS.chevDown} />
                    </svg>
                  )}
                </NavLink>
              )
            }

            return (
              <div key={item.label} className={styles.group}>
                <button
                  type="button"
                  className={`${styles.item} ${isOpen ? styles.itemOpen : ''}`}
                  onClick={() => toggleMenu(item.label)}
                  aria-expanded={isOpen}
                >
                  {icon}
                  <span className={styles.label}>{item.label}</span>
                  <svg className={styles.chev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d={isOpen ? ICONS.chevUp : ICONS.chevDown} />
                  </svg>
                </button>

                {isOpen && (
                  <div className={styles.subList}>
                    {item.children.map((child) => {
                      if (!child.links) {
                        return (
                          <NavLink
                            key={child.label}
                            to={child.path}
                            className={({ isActive }) => `${styles.subItem} ${isActive ? styles.subItemActive : ''}`}
                          >
                            <span className={styles.label}>{child.label}</span>
                            <svg className={styles.subChev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path d={ICONS.chevRight} />
                            </svg>
                          </NavLink>
                        )
                      }

                      const subOpen = openSub === child.label

                      return (
                        <div key={child.label} className={styles.subGroup}>
                          <button
                            type="button"
                            className={`${styles.subItem} ${subOpen ? styles.subItemOpen : ''}`}
                            onClick={() => toggleSub(child.label)}
                            aria-expanded={subOpen}
                          >
                            <span className={styles.label}>{child.label}</span>
                            <svg className={styles.subChev} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path d={subOpen ? ICONS.chevDown : ICONS.chevRight} />
                            </svg>
                          </button>

                          {subOpen && (
                            <div className={styles.linkList}>
                              {child.links.map((link) => (
                                <NavLink
                                  key={link.label}
                                  to={link.path}
                                  className={({ isActive }) => `${styles.link} ${isActive ? styles.linkActive : ''}`}
                                >
                                  <span className={styles.dot} />
                                  {link.label}
                                </NavLink>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        <div className={styles.user}>
          <div className={styles.userInfo}>
            <span className={styles.avatar} aria-hidden="true">{userInitial}</span>
            <div className={styles.userText}>
              <span className={styles.userLabel}>{USER.label}</span>
              <span className={styles.userName}>{userName}</span>
            </div>
          </div>
          <div className={styles.userActions}>
            <button type="button" className={`${styles.btn} ${styles.profile}`}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {ICONS.profile.map((d) => <path key={d} d={d} />)}
              </svg>
              {BUTTONS.profile}
            </button>
            <button type="button" className={`${styles.btn} ${styles.logout}`} onClick={handleLogout}>
              <svg className={styles.btnIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {ICONS.logout.map((d) => <path key={d} d={d} />)}
              </svg>
              {BUTTONS.logout}
            </button>
          </div>

          <div className={styles.footLogo}>
            <div className={styles.logoBoxSmall}>
              <img src={logo} alt="" className={styles.logoSmall} />
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar