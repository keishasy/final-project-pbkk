import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";

import Navbar from "./components/navbar";
import AdminLayout from "./components/layouts/admin-layout";

import { AddressModalProvider } from "./context/AddressModalContext";
import Home from "./pages/home";
import Shop from "./pages/shop";
import ProductDetail from "./pages/product-detail";
import Login from "./components/auth/login-form";
import Register from "./components/auth/register-form";
import AccountPage from "./pages/account-page";
import AdminDashboard from "./pages/admin/dashboard";
import AdminProducts from "./pages/admin/products";
import AddProduct from "./pages/admin/add-product";
import AdminOrders from "./pages/admin/orders";
import CartPage from "./pages/cart-page";
import OrderSuccess from "./pages/order-success";
import EditProduct from "./pages/admin/edit-products";
import ScrollToTop from "./components/scroll-to-top";
import { AuthModalProvider } from "./context/AuthModalContext";

// layout for all customer pages
const CustomerLayout = () => {
  return (
    <>
      <Navbar /> {/* shared navbar */}
      <Outlet /> {/* render child page here */}
    </>
  );
};

function App() {
  return (
    <Router>
      <ScrollToTop /> {/* auto scroll on route change */}
      <AuthModalProvider>
        <AddressModalProvider>
          <Routes>
            {/* public + customer pages */}
            <Route element={<CustomerLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/order-success" element={<OrderSuccess />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/orders" element={<AccountPage />} />
              <Route path="/address" element={<AccountPage />} />
            </Route>

            {/* standalone pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* admin-only layout */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="products/new" element={<AddProduct />} />
              <Route path="products/edit/:id" element={<EditProduct />} />
              <Route path="orders" element={<AdminOrders />} />
            </Route>
          </Routes>
        </AddressModalProvider>
      </AuthModalProvider>
    </Router>
  );
}

export default App;
