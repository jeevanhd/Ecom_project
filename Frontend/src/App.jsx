import PropTypes from "prop-types";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar.jsx";
import AddressCard from "./Components/Profile/AddressCard.jsx";
import CartPage from "./Pages/CartPage.jsx";
import HomePage from "./Pages/HomePage.jsx";
import AccountForm from "./Components/auth/AccountForm.jsx";
import OrderHistoryPage from "./Pages/OrderHistoryPage.jsx";
import OrdersConformation from "./Pages/OrdersConformationPage.jsx";
import ProductEntryPage from "./Pages/ProductEntryPage.jsx";
import ProfilePage from "./Pages/ProfilePage.jsx";
import SelectAddressPage from "./Pages/SelectAddressPage.jsx";
import SinglePageProduct from "./Pages/SingleProductPage.jsx";

import { demoMode, session } from "./shop";
import "./storefront.css";

function AccountRoute({ children, publicRoute = false }) {
  if (demoMode) return <Navigate to="/" replace />;
  if (!publicRoute && !session()) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<AccountRoute publicRoute><AccountForm key="signup" signup /></AccountRoute>} />
        <Route path="/login" element={<AccountRoute publicRoute><AccountForm key="login" /></AccountRoute>} />
        <Route path="/product-entry-page" element={<AccountRoute><ProductEntryPage /></AccountRoute>} />
        <Route path="/update-form/:id" element={<AccountRoute><ProductEntryPage /></AccountRoute>} />
        <Route path="/product-details" element={<SinglePageProduct />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/profile" element={<AccountRoute><ProfilePage /></AccountRoute>} />
        <Route path="/add-address" element={<AccountRoute><AddressCard /></AccountRoute>} />
        <Route path="/select-address" element={<AccountRoute><SelectAddressPage /></AccountRoute>} />
        <Route path="/order-confirmation" element={<OrdersConformation />} />
        <Route path="/order-history" element={<OrderHistoryPage />} />
        <Route path="*" element={<main className="shop-width shop-page"><h1>Page not found</h1><Link className="text-link" to="/">Back to EcoMart</Link></main>} />
      </Routes>
      <footer className="shop-footer"><div className="shop-width"><Link to="/" className="wordmark">EcoMart</Link><a href="https://github.com/jeevanhd/Ecom_project">Source on GitHub</a></div></footer>
    </>
  );
}

export default App;

AccountRoute.propTypes = { children: PropTypes.node.isRequired, publicRoute: PropTypes.bool };
