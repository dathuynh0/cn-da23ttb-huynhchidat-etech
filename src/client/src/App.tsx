import { Toaster } from 'sonner'
import { Routes, Route } from 'react-router-dom'
import Login from './layouts/login'
import ClientLayout from './layouts/client'
import AdminLayout from './layouts/admin'
import Register from './layouts/register'

function App() {

  return (
    <>
      <Toaster position='top-right' richColors/>
      <Routes>
        <Route path='/*' element={<ClientLayout />}/>
        <Route path='/admin/*' element={<AdminLayout />}/>

        <Route path='/login' element={<Login />}/>
        <Route path='/register' element={<Register />}/>
      </Routes>
    </>
  )
}

export default App
