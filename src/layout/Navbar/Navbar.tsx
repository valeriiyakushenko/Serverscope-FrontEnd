import { Link } from 'react-router-dom'
import styles from './Navbar.module.scss'

function Navbar() {
  return (
    <nav className={styles.navbar}>
        <div className={styles.navbar_container}>
            <div className={styles.navbar_logo}>
                <p>ServerScope</p>
            </div>

            <div className={styles.navigation}>
                <ul className={styles.navbar_menu}>
                    <li><Link to='/'>Home</Link></li>
                    <li><Link to='/games'>Games</Link></li>
                    <li><Link to='/charts'>Charts</Link></li>
                </ul>
            </div>
        </div>
    </nav>
  )
}

export default Navbar