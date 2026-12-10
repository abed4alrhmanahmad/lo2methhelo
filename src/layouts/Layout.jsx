import { Outlet } from 'react-router-dom'
import Header from '../components/Header'
import Newsletter from '../components/Newsletter'
import Footer from '../components/Footer'
import { Loader, LoadError } from '../components/Loader'
import { useContent } from '../context/ContentContext'

export default function Layout() {
  const { loading, error, reload } = useContent()

  return (
    <>
      <Header />
      <main>
        {loading ? (
          <Loader />
        ) : error ? (
          <LoadError message={error} onRetry={reload} />
        ) : (
          <Outlet />
        )}
      </main>
      <Newsletter />
      <Footer />
    </>
  )
}
