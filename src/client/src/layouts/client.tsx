import Footer from '@/components/client/Footer'
import Navbar from '@/components/client/Navbar'
import { Outlet } from 'react-router-dom'

const ClientLayout = () => {
  document.title = 'E-Tech'

  return (
    <div>
      <Navbar/>
      <main className='min-h-screen'>
        <Outlet />
      </main>
      <Footer/>
    </div>
  )
}

export default ClientLayout
