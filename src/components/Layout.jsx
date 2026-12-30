//defines page structure
import { Outlet } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { Suspense } from 'react'
import { Loading } from './Status.jsx'
import ReloadPrompt from './ReloadPrompt.jsx'

function Layout() {
  return (
    <>
      <Header />

      <main className="container">
        <Suspense fallback={<Loading />}>   {/* shown while a lazy page downloads */}
          <Outlet />
        </Suspense>
      </main>

      <Footer />
      <ReloadPrompt />
    </>
  )
}

export default Layout