import { Toaster } from 'sonner'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './layouts/login'
import ClientLayout from './layouts/client'
import AdminLayout from './layouts/admin'
import Register from './layouts/register'
import ProtectedRoute from './layouts/protectedRoute'
import Dashboard from './pages/admin/Dashboard'
import ProductManager from './pages/admin/ProductManager'
import CategoryManager from './pages/admin/CategoryManager'
import BrandManager from './pages/admin/BrandManager'
import SupplierManager from './pages/admin/SupplierManager'
import OrderManager from './pages/admin/OrderManager'
import PostManager from './pages/admin/PostManager'
import CustomerManager from './pages/admin/CustomerManager'
import CreateCategory from './pages/admin/CreateCategory'
import WarehouseManager from './pages/admin/WarehouseManager'
import CreateSupplier from './pages/admin/CreateSupplier'
import CreateBrand from './pages/admin/CreateBrand'
import CreateProduct from './pages/admin/CreateProduct'
import EditProduct from './pages/admin/EditProduct'
import CreatePost from './pages/admin/CreatePost'
import EditPost from './pages/admin/EditPost'
import VoucherManager from './pages/admin/VoucherManager'
import CreateVoucher from './pages/admin/CreateVoucher'
import HomePage from './pages/client/HomePage'
import NotFound from './pages/client/NotFound'
import ProductDetail from './pages/client/ProductDetail'
import Cart from './pages/client/Cart'
import Checkout from './pages/client/Checkout'
import OrderSuccess from './pages/client/OrderSuccess'
import Profile from './pages/client/Profile'
import ProfileIndex from './pages/client/ProfileIndex'
import Orders from './pages/client/Orders'
import ChangePassword from './pages/client/ChangPassword'
import OrderDetail from './pages/client/OrderDetail'
import CategoryPage from './pages/client/CategoryPage'
import PostPage from './pages/client/PostPage'
import PostDetail from './pages/client/PostDetail'
import CollectionPage from './pages/client/CollectionPage'
import SlideManagerPage from './pages/admin/SlideManagerPage'
import ReservePage from './pages/client/ReservePage'
import ReservationManager from './pages/admin/ReservationManager'
import FavoritePage from './pages/client/FavoritePage'

function App() {

  return (
    <>
      <Toaster position='top-right' richColors/>
      <Routes>
        <Route element={<ProtectedRoute />}>
          {/* Client route */}
          <Route path='/' element={<ClientLayout />}>
          
            <Route path='/login' element={<Login />}/>
            <Route path='/register' element={<Register />}/>
            <Route index element={<HomePage/>}/>
            <Route path='products/:slug' element={<ProductDetail/>}/>
            <Route path='carts' element={<Cart/>}/>
            <Route path='checkout' element={<Checkout/>}/>
            <Route path='order-success' element={<OrderSuccess/>}/>
            <Route path='collections' element={<CollectionPage/>}/>
            <Route path='collections/:slug' element={<CategoryPage/>}/>
            <Route path='blog' element={<PostPage/>}/>
            <Route path='blog/:slug' element={<PostDetail/>}/>
            {/* Profile */}
            <Route path='account' element={<Profile/>}>
              <Route path='profile' element={<ProfileIndex/>}/>
              <Route path='orders' element={<Orders/>}/>
              <Route path='orders/order-detail/:id' element={<OrderDetail/>}/>
              <Route path='change-password' element={<ChangePassword/>}/>
              <Route path='favorites' element={<FavoritePage/>}/>
            </Route>

            <Route path='reserve' element={<ReservePage/>}/>

            {/* NotFound */}
            <Route path='/404' element={<NotFound />}/>
            <Route path='*' element={<Navigate to={'/404'} replace/>}/>
          </Route>
          {/* Admin route */}
          <Route path='/admin' element={<AdminLayout />}>
            <Route index element={<Dashboard />}/>
            <Route path='categories' element={<CategoryManager />}/>
            <Route path='categories/create' element={<CreateCategory />}/>
            <Route path='brands' element={<BrandManager />}/>
            <Route path='brands/create' element={<CreateBrand />}/>
            <Route path='suppliers' element={<SupplierManager />}/>
            <Route path='suppliers/create' element={<CreateSupplier />}/>
            <Route path='products' element={<ProductManager />}/>
            <Route path='products/create' element={<CreateProduct />}/>
            <Route path='products/:id/edit' element={<EditProduct />}/>
            <Route path='warehouses' element={<WarehouseManager />}/>
            <Route path='orders' element={<OrderManager />}/>
            <Route path='customers' element={<CustomerManager />}/>
            <Route path='posts' element={<PostManager />}/>
            <Route path='posts/create' element={<CreatePost />}/>
            <Route path='posts/:id/edit' element={<EditPost />}/>
            <Route path='vouchers' element={<VoucherManager />}/>
            <Route path='vouchers/create' element={<CreateVoucher />}/>
            <Route path='slides' element={<SlideManagerPage />}/>
            <Route path='reservations' element={<ReservationManager/>}/>
          </Route>
        </Route>

      </Routes>
    </>
  )
}

export default App
