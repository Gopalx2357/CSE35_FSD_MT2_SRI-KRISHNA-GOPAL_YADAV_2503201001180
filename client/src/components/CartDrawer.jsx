import React, { useEffect } from 'react';
import CartItem from './CartItem.jsx';
import CartSummary from './CartSummary.jsx';

function CartDrawer({
  isOpen,
  onClose,
  items,
  summary,
  loading,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="drawer-overlay" onClick={onClose} role="presentation">
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <h2>Your Cart</h2>
            <span className="drawer-subtitle">
              {summary?.totalQuantity || 0}{' '}
              {summary?.totalQuantity === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="drawer-header-actions">
            {items.length > 0 && (
              <button
                type="button"
                className="btn-text-danger"
                onClick={onClearCart}
                disabled={loading}
              >
                Clear Cart
              </button>
            )}
            <button
              type="button"
              className="icon-close"
              onClick={onClose}
              aria-label="Close cart"
            >
              ×
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-cart">
              <span className="empty-cart-icon" aria-hidden="true">🛒</span>
              <h3>Your cart is empty</h3>
              <p>Browse our catalog and add items to get started.</p>
              <button type="button" className="btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="cart-item-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                  disabled={loading}
                />
              ))}
            </ul>
          )}
        </div>

        <CartSummary
          summary={summary}
          onCheckout={onCheckout}
          disabled={loading}
        />
      </aside>
    </div>
  );
}

export default CartDrawer;
