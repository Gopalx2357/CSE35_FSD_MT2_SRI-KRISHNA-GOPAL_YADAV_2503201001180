import React, { useEffect, useState } from 'react';

function ProductModal({ product, loading, error, onClose, onAddToCart, isAdding }) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const discountedPrice =
    product && product.discountPercentage > 0
      ? (product.price * (1 - product.discountPercentage / 100)).toFixed(2)
      : product?.price?.toFixed(2);

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-product-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="icon-close modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          ×
        </button>

        {loading && (
          <div className="modal-state">
            <div className="spinner" aria-hidden="true" />
            <p>Loading product details...</p>
          </div>
        )}

        {!loading && error && (
          <div className="modal-state">
            <p className="error-text">{error}</p>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {!loading && !error && product && (
          <div className="modal-content-grid">
            <div className="modal-image-wrap">
              <img
                src={product.images?.[0] || product.thumbnail}
                alt={product.title}
              />
            </div>

            <div className="modal-details">
              <div className="product-meta">
                <span className="product-category">{product.category}</span>
                {product.brand && <span className="product-brand">{product.brand}</span>}
              </div>

              <h2 id="modal-product-title">{product.title}</h2>

              <div className="modal-rating">
                <span className="stars">★ {Number(product.rating).toFixed(1)}</span>
                <span className="stock-pill">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <p className="modal-description">{product.description}</p>

              <div className="price-group large">
                <span className="price-current">${discountedPrice}</span>
                {product.discountPercentage > 0 && (
                  <>
                    <span className="price-original">
                      ${Number(product.price).toFixed(2)}
                    </span>
                    <span className="discount-inline">
                      Save {Math.round(product.discountPercentage)}%
                    </span>
                  </>
                )}
              </div>

              <div className="modal-actions">
                <div className="qty-control" aria-label="Select quantity">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        product.stock ? Math.min(product.stock, q + 1) : q + 1
                      )
                    }
                    disabled={Boolean(product.stock && quantity >= product.stock)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-primary modal-add-btn"
                  disabled={isAdding || product.stock === 0}
                  onClick={() => onAddToCart(product.id, quantity)}
                >
                  {isAdding ? 'Adding...' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductModal;
