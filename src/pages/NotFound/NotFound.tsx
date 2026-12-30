import { Link } from 'react-router-dom'
import { usePageMeta } from '../../hooks/usePageMeta'
import styles from './NotFound.module.scss'

export function NotFound() {
  usePageMeta({ title: 'Page not found', noindex: true })

  return (
    <div className={styles.notFound}>
      <h1>Page not found</h1>
      <p>There is nothing at this address</p>
      <Link to='/'>Back to home</Link>
    </div>
  )
}
