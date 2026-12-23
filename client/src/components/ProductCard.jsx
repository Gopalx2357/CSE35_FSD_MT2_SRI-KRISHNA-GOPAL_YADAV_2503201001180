import React from 'react';

function ProductCard({ product, onSelectProduct, onAddToCart, isAdding, cartQuantity }) {
  const hasDiscount = product.discountPercentage > 0;
  const discountedPrice = hasDiscount
    ? (product.price * (1 - product.discountPercentage / 100)).toFixed(2)
    : product.price.toFixed(2);

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-media"
        onClick={() => onSelectProduct(product.id)}
        aria-label={`View details for ${product.title}`}
      >
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
        {hasDiscount && (
          <span className="discount-badge">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
      </button>

      <div className="product-body">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          <span className="product-rating" aria-label={`Rating ${product.rating}`}>
            ★ {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <h3 className="product-title">
          <button
            type="button"
            className="title-link"
            onClick={() => onSelectProduct(product.id)}
          >
            {product.title}
          </button>
        </h3>

        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="price-group">
            <span className="price-current">${discountedPrice}</span>
            {hasDiscount && (
              <span className="price-original">${Number(product.price).toFixed(2)}</span>
            )}
          </div>

          <button
            type="button"
            className="btn-primary btn-add"
            disabled={isAdding || product.stock === 0}
            onClick={() => onAddToCart(product.id)}
          >
            {product.stock === 0
              ? 'Out of Stock'
              : isAdding
              ? 'Adding...'
              : cartQuantity > 0
              ? `Add (${cartQuantity} in cart)`
              : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
