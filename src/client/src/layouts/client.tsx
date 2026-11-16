import Footer from '@/components/client/Footer'
import Navbar from '@/components/client/Navbar'
import { Outlet } from 'react-router-dom'

const ClientLayout = () => {

  return (
    <div>
      <Navbar/>
      <main className='min-h-screen bg-slate-100 pb-8'>
        <Outlet />
      </main>
      <Footer/>
    </div>
  )
}

export default ClientLayout
