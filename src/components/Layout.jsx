import { Suspense } from 'react'
import { Outlet } from 'react-router'
import Footer from './Footer.jsx'
import Header from './Header.jsx'
import { Loading } from './Status.jsx'

function Layout() {
  return (
    <>
      <Header />
      <main className="container">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}

export default Layout
