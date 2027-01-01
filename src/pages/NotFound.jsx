import { Link } from 'react-router-dom'
export default function NotFoundPage() {
  return <main className="page-wrap"><h1>Page not found</h1><Link className="text-link-dark" to="/">Return home</Link></main>
}
