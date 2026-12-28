import { Link } from 'react-router-dom'
import styles from './Footer.module.scss'

function Footer() {
  return (
    <footer className={styles.footer}>
        <div className={styles.info}>
            <p>© <a href="https://github.com/valeriiyakushenko/Serverscope-FrontEnd" target="_blank" rel="noreferrer">Serverscope</a>. All trademarks are property of their respective owners.</p>
            <p>Powered by Steam. <a href="https://db-ip.com" target="_blank" rel="noreferrer">IP Geolocation by DB-IP</a></p>
            <Link to="/privacy" className={styles.privacy}>Privacy</Link>
        </div>
    </footer>
  )
}

export default Footer
