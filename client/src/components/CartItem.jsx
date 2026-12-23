import React from 'react';

function CartItem({ item, onUpdateQuantity, onRemove, disabled }) {
  const unitDiscounted =
    item.discountPercentage > 0
      ? item.price * (1 - item.discountPercentage / 100)
      : item.price;
  const lineTotal = (unitDiscounted * item.quantity).toFixed(2);

  return (
    <li className="cart-item">
      <img
        className="cart-item-img"
        src={item.thumbnail}
        alt={item.title}
      />

      <div className="cart-item-info">
        <div className="cart-item-header">
          <h4 className="cart-item-title">{item.title}</h4>
          <button
            type="button"
            className="btn-remove"
            onClick={() => onRemove(item.id)}
            disabled={disabled}
            aria-label={`Remove ${item.title} from cart`}
          >
            Remove
          </button>
        </div>

        <p className="cart-item-unit">
          ${unitDiscounted.toFixed(2)} each
          {item.discountPercentage > 0 && (
            <span className="price-original small">
              ${Number(item.price).toFixed(2)}
            </span>
          )}
        </p>

        <div className="cart-item-footer">
          <div className="qty-control compact">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              −
            </button>
            <span>{item.quantity}</span>
            <button
              type="button"
              disabled={disabled || Boolean(item.stock && item.quantity >= item.stock)}
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>
          <span className="cart-item-total">${lineTotal}</span>
        </div>
      </div>
    </li>
  );
}

export default CartItem;
