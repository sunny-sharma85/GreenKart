import { useEffect, useState } from "react";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Home from "./pages/Home";
import ContactPage from "./pages/Contact";
import AuthPage from "./pages/AuthPage";
import AboutPage from "./pages/About";
import PrivacyPolicyPage from "./pages/PrivacyPolicy";
import CategoryPage from "./pages/Category";
import CartDrawer from "./components/Cartdrawer";
import TermsPage from "./pages/Terms";
import CheckoutPage from "./pages/CheckoutPage";
import ProfilePage from "./pages/ProfilePage";
import AdminPage from "./pages/AdminPage";
import ScrollToTop from "./components/ScrollToTop";
import ChatBot from "./components/Chatbot"

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) {
    return (
      <Navigate to="/login" state={{ message: "pehle login kro" }} replace />
    );
  }
  return children;
};

const AppContent = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setSearchQuery("");
  }, [location.pathname]);

  const handleNavbarCategorySelect = (category) => {
    setSelectedCategory(category || "All");
    setSearchQuery("");
    if (location.pathname !== "/") {
      navigate("/");
    }
  };

  return (
    <>
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={handleNavbarCategorySelect}
      />
      <CartDrawer />
<ScrollToTop/>
      <Routes>
        <Route
          path="/"
          element={
            <Home
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          }
        />
        <Route
          path="/grocery"
          element={
            <CategoryPage
              title="Fresh Grocery"
              category="Grocery"
              searchQuery={searchQuery}
            />
          }
        />
        <Route
          path="/electronics"
          element={
            <CategoryPage
              title="Electronics"
              category="Electronics"
              searchQuery={searchQuery}
            />
          }
        />
        <Route
          path="/clothes"
          element={
            <CategoryPage
              title="Clothing & Fashion"
              category="Clothes"
              searchQuery={searchQuery}
            />
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
      </Routes>

      <Footer />
      <ChatBot/>
    </>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;