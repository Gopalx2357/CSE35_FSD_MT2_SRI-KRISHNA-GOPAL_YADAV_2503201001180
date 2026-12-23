import React from 'react';

function CartSummary({ summary, onCheckout, disabled }) {
  if (!summary || summary.totalQuantity === 0) {
    return null;
  }

  return (
    <div className="cart-summary">
      {summary.amountForFreeShipping > 0 ? (
        <p className="shipping-note">
          Add <strong>${summary.amountForFreeShipping.toFixed(2)}</strong> more for
          free shipping!
        </p>
      ) : (
        <p className="shipping-note unlocked">
          You have unlocked <strong>free shipping</strong>.
        </p>
      )}

      <dl className="summary-rows">
        <div className="summary-row">
          <dt>Items ({summary.totalQuantity})</dt>
          <dd>${summary.subtotal.toFixed(2)}</dd>
        </div>

        {summary.discount > 0 && (
          <div className="summary-row discount">
            <dt>Discount</dt>
            <dd>−${summary.discount.toFixed(2)}</dd>
          </div>
        )}

        <div className="summary-row">
          <dt>Shipping</dt>
          <dd>{summary.shipping === 0 ? 'Free' : `$${summary.shipping.toFixed(2)}`}</dd>
        </div>

        <div className="summary-row">
          <dt>Estimated Tax (8%)</dt>
          <dd>${summary.tax.toFixed(2)}</dd>
        </div>

        <div className="summary-row total">
          <dt>Total</dt>
          <dd>${summary.total.toFixed(2)}</dd>
        </div>
      </dl>

      <button
        type="button"
        className="btn-primary checkout-btn"
        disabled={disabled}
        onClick={onCheckout}
      >
        Proceed to Checkout
      </button>
    </div>
  );
}

export default CartSummary;
