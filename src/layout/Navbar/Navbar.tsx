import { Link, useLocation } from 'react-router-dom'
import { useGetMeQuery } from '../../services/accountApi'
import logo from '../../img/svg/logo.svg'
import { UserMenu } from './UserMenu/UserMenu'
import styles from './Navbar.module.scss'

const AUTH_PAGE = /^\/(login|signup|forgot-password|reset-password|confirm-email)\/?$/

function Navbar() {
  const { pathname, search } = useLocation()
  const { data: me, isLoading } = useGetMeQuery()
  // back to this page after login; the pages of the forms only pass on what they have
  const next = AUTH_PAGE.test(pathname) ? search : `?next=${encodeURIComponent(pathname + search)}`

  return (
    <nav className={styles.navbar}>
        <div className={styles.navbar_container}>
            <Link to='/' className={styles.navbar_logo}>
                <img src={logo} alt='' width={28} height={28} />
                Serverscope
            </Link>

            <div className={styles.navigation}>
                <ul className={styles.navbar_menu}>
                    <li><Link to='/'>Home</Link></li>
                    <li><Link to='/games'>Games</Link></li>
                    <li><Link to='/charts'>Charts</Link></li>
                </ul>
            </div>

            <div className={styles.account}>
                {me && <UserMenu me={me} />}
                {!me && !isLoading && (
                    <>
                        <Link to={`/login${next}`} className={styles.login}>Log in</Link>
                        <Link to={`/signup${next}`} className={styles.signup}>Sign up</Link>
                    </>
                )}
            </div>
        </div>
    </nav>
  )
}

export default Navbar