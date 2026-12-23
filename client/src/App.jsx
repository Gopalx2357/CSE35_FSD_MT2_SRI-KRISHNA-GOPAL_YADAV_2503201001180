import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addToCart,
  clearCart,
  fetchCart,
  fetchCartSummary,
  fetchOrders,
  fetchProductById,
  fetchProducts,
  fetchProfile,
  placeOrder,
  removeCartItem,
  saveProfile,
  searchProducts,
  updateCartItem,
} from './api.js';
import Header from './components/Header.jsx';
import HeroSlider from './components/HeroSlider.jsx';
import ProductList from './components/ProductList.jsx';
import ProductModal from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import AccountDrawer from './components/AccountDrawer.jsx';
import Footer from './components/Footer.jsx';
import SupportChat from './components/SupportChat.jsx';

const EMPTY_PROFILE = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  pincode: '',
};

const THEME_STORAGE_KEY = 'summitxshop_theme';

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [cartLoading, setCartLoading] = useState(false);
  const [addingProductId, setAddingProductId] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [orders, setOrders] = useState([]);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState('profile');
  const [profileSaving, setProfileSaving] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Sync cart items & summary explicitly from Express backend
  const syncCartAndSummary = useCallback(async () => {
    const [cartData, summaryData] = await Promise.all([
      fetchCart(),
      fetchCartSummary(),
    ]);
    setCartItems(cartData.items || []);
    setCartSummary(summaryData);
  }, []);

  const syncAccountData = useCallback(async () => {
    const [profileData, ordersData] = await Promise.all([
      fetchProfile(),
      fetchOrders(),
    ]);
    setProfile({ ...EMPTY_PROFILE, ...(profileData || {}) });
    setOrders(ordersData?.orders || []);
  }, []);

  const loadAllProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');
    setSelectedCategory('all');
    try {
      const data = await fetchProducts(30, 0);
      setProducts(data.products || []);
      setActiveSearch('');
    } catch (err) {
      setProductsError(err.message);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  // Initial load: fetch products + cart + cart summary + profile/orders from Express
  useEffect(() => {
    loadAllProducts();
    syncCartAndSummary().catch((err) => {
      console.error('Failed to initialize cart:', err.message);
    });
    syncAccountData().catch((err) => {
      console.error('Failed to initialize account:', err.message);
    });
  }, [loadAllProducts, syncCartAndSummary, syncAccountData]);

  // Handle product search via GET /products/search?q=...
  const handleSearchSubmit = async (rawQuery) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setSearchQuery('');
      await loadAllProducts();
      return;
    }

    setSearchQuery(trimmed);
    setProductsLoading(true);
    setProductsError('');
    setSelectedCategory('all');
    try {
      const data = await searchProducts(trimmed);
      setProducts(data.products || []);
      setActiveSearch(trimmed);
    } catch (err) {
      setProductsError(err.message);
    } finally {
      setProductsLoading(false);
    }
  };

  const handleQuickJump = (query) => {
    handleSearchSubmit(query);
    const catalog = document.getElementById('catalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchClear = () => {
    setSearchQuery('');
    loadAllProducts();
  };

  // Load single product details via GET /products/:id
  const handleSelectProduct = async (productId) => {
    setSelectedProductId(productId);
    setSelectedProduct(null);
    setModalError('');
    setModalLoading(true);
    try {
      const data = await fetchProductById(productId);
      setSelectedProduct(data);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setModalLoading(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedProductId(null);
    setSelectedProduct(null);
    setModalError('');
  };

  // Add item via POST /cart, then refresh summary via GET /cart/summary
  const handleAddToCart = async (productId, quantity = 1) => {
    setAddingProductId(productId);
    try {
      const data = await addToCart(productId, quantity);
      setCartItems(data.items || []);
      const summary = await fetchCartSummary();
      setCartSummary(summary);
      showToast(`Added ${data.item.title} to cart`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAddingProductId(null);
    }
  };

  // Update quantity via PUT /cart/:id, then refresh summary via GET /cart/summary
  const handleUpdateQuantity = async (productId, nextQuantity) => {
    setCartLoading(true);
    try {
      const data = await updateCartItem(productId, nextQuantity);
      setCartItems(data.items || []);
      const summary = await fetchCartSummary();
      setCartSummary(summary);
      if (nextQuantity <= 0) {
        showToast('Item removed from cart');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCartLoading(false);
    }
  };

  // Remove item via DELETE /cart/:id, then refresh summary via GET /cart/summary
  const handleRemoveItem = async (productId) => {
    setCartLoading(true);
    try {
      const data = await removeCartItem(productId);
      setCartItems(data.items || []);
      const summary = await fetchCartSummary();
      setCartSummary(summary);
      showToast('Item removed from cart');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCartLoading(false);
    }
  };

  // Clear entire cart via DELETE /cart/, then refresh summary via GET /cart/summary
  const handleClearCart = async () => {
    setCartLoading(true);
    try {
      const data = await clearCart();
      setCartItems(data.items || []);
      const summary = await fetchCartSummary();
      setCartSummary(summary);
      showToast('Cart cleared');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCartLoading(false);
    }
  };

  const handleOpenAccount = (tab = 'profile') => {
    setAccountTab(tab);
    syncAccountData().catch(() => {});
    setIsAccountOpen(true);
  };

  const handleSaveProfile = async (nextProfile) => {
    setProfileSaving(true);
    try {
      const data = await saveProfile(nextProfile);
      setProfile({ ...EMPTY_PROFILE, ...data.profile });
      showToast('Account details saved!');
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCheckout = async () => {
    if (!profile?.name?.trim()) {
      setIsCartOpen(false);
      handleOpenAccount('profile');
      showToast('Please enter your name & details to complete checkout.', 'error');
      return;
    }

    setCartLoading(true);
    try {
      const data = await placeOrder(profile);
      setCartItems(data.items || []);
      setCartSummary(data.summary);
      setOrders((prev) => [data.order, ...prev]);
      setIsCartOpen(false);
      handleOpenAccount('orders');
      showToast(`Order ${data.order.id} placed successfully!`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCartLoading(false);
    }
  };

  // Quick client-side category tabs derived from the Express response
  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return ['all', ...Array.from(unique)];
  }, [products]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === 'all') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const cartMap = useMemo(() => {
    const map = {};
    for (const item of cartItems) {
      map[item.id] = item.quantity;
    }
    return map;
  }, [cartItems]);

  return (
    <div id="top" className="app-shell">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onSearchClear={handleSearchClear}
        onResetHome={handleSearchClear}
        cartCount={cartSummary?.totalQuantity || 0}
        onOpenCart={() => {
          fetchCartSummary()
            .then(setCartSummary)
            .catch(() => {});
          setIsCartOpen(true);
        }}
        userName={profile?.name}
        onOpenAccount={() => handleOpenAccount('profile')}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="container main-content">
        <HeroSlider onAction={handleQuickJump} />

        <section id="catalog" className="toolbar">
          <div>
            <h1>
              {activeSearch ? `Search results for "${activeSearch}"` : 'Featured Products'}
            </h1>
            <p className="subtitle">
              {productsLoading
                ? 'Fetching catalog from Express API...'
                : `${visibleProducts.length} product${visibleProducts.length === 1 ? '' : 's'} shown`}
            </p>
          </div>

          {!productsLoading && categories.length > 1 && (
            <div className="category-pills" role="tablist" aria-label="Filter by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat === 'all' ? 'All' : cat.replace(/-/g, ' ')}
                </button>
              ))}
            </div>
          )}
        </section>

        <ProductList
          products={visibleProducts}
          loading={productsLoading}
          error={productsError}
          activeSearch={activeSearch}
          onClearSearch={handleSearchClear}
          onRetry={() =>
            activeSearch ? handleSearchSubmit(activeSearch) : loadAllProducts()
          }
          onSelectProduct={handleSelectProduct}
          onAddToCart={(id) => handleAddToCart(id, 1)}
          addingProductId={addingProductId}
          cartMap={cartMap}
        />
      </main>

      <Footer
        onQuickSearch={handleQuickJump}
        onOpenAccount={handleOpenAccount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSupport={() => setIsChatOpen(true)}
        onNewsletterSubscribe={showToast}
      />

      {selectedProductId !== null && (
        <ProductModal
          product={selectedProduct}
          loading={modalLoading}
          error={modalError}
          onClose={handleCloseModal}
          onAddToCart={handleAddToCart}
          isAdding={addingProductId === selectedProductId}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        summary={cartSummary}
        loading={cartLoading}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      <AccountDrawer
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        profile={profile}
        orders={orders}
        cartCount={cartSummary?.totalQuantity || 0}
        saving={profileSaving}
        onSaveProfile={handleSaveProfile}
        onOpenCart={() => setIsCartOpen(true)}
        initialTab={accountTab}
      />

      <SupportChat
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen((prev) => !prev)}
        onClose={() => setIsChatOpen(false)}
        userName={profile?.name}
      />

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
