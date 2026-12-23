import React, { useEffect, useState } from 'react';

function AccountDrawer({
  isOpen,
  onClose,
  profile,
  orders,
  cartCount,
  saving,
  onSaveProfile,
  onOpenCart,
  initialTab = 'profile',
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [form, setForm] = useState(profile);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(profile);
      setActiveTab(initialTab);
      setFormError('');
    }
  }, [isOpen, profile, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const initials = profile?.name
    ? profile.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('')
    : 'GU';

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    const ok = await onSaveProfile(form);
    if (!ok) {
      setFormError('Could not save profile. Please check your details.');
    }
  };

  return (
    <div className="drawer-overlay" onClick={onClose} role="presentation">
      <aside
        className="cart-drawer account-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="User account drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header account-header">
          <div className="account-identity">
            <div className="account-avatar" aria-hidden="true">
              {initials}
            </div>
            <div>
              <h2>{profile?.name ? profile.name : 'Welcome, Guest'}</h2>
              <span className="drawer-subtitle">
                {profile?.email || 'Save your details for faster checkout'}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="icon-close"
            onClick={onClose}
            aria-label="Close account drawer"
          >
            ×
          </button>
        </div>

        <div className="drawer-tabs" role="tablist" aria-label="Account sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            className={`drawer-tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            My Details
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            className={`drawer-tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Orders ({orders.length})
          </button>
        </div>

        <div className="drawer-body">
          {activeTab === 'profile' ? (
            <form className="account-form" onSubmit={handleSubmit} noValidate>
              {formError && (
                <div className="inline-alert" role="alert">
                  {formError}
                </div>
              )}

              <div className="form-field">
                <label htmlFor="acc-name">Full Name *</label>
                <input
                  id="acc-name"
                  type="text"
                  value={form.name || ''}
                  onChange={handleChange('name')}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="acc-email">Email Address</label>
                <input
                  id="acc-email"
                  type="email"
                  value={form.email || ''}
                  onChange={handleChange('email')}
                  placeholder="you@example.com"
                />
              </div>

              <div className="form-field">
                <label htmlFor="acc-phone">Phone Number</label>
                <input
                  id="acc-phone"
                  type="tel"
                  value={form.phone || ''}
                  onChange={handleChange('phone')}
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="form-field">
                <label htmlFor="acc-address">Delivery Address</label>
                <textarea
                  id="acc-address"
                  rows="2"
                  value={form.address || ''}
                  onChange={handleChange('address')}
                  placeholder="House no., Street, Landmark"
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="acc-city">City</label>
                  <input
                    id="acc-city"
                    type="text"
                    value={form.city || ''}
                    onChange={handleChange('city')}
                    placeholder="City"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="acc-pin">PIN / ZIP Code</label>
                  <input
                    id="acc-pin"
                    type="text"
                    value={form.pincode || ''}
                    onChange={handleChange('pincode')}
                    placeholder="110001"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary save-profile-btn"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save My Details'}
              </button>

              {profile?.name && (
                <div className="saved-summary-card">
                  <h4>Saved Customer Card</h4>
                  <p>
                    <strong>{profile.name}</strong>
                  </p>
                  {profile.email && <p>{profile.email}</p>}
                  {profile.phone && <p>{profile.phone}</p>}
                  {(profile.address || profile.city || profile.pincode) && (
                    <p>
                      {[profile.address, profile.city, profile.pincode]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  )}
                </div>
              )}
            </form>
          ) : (
            <div className="orders-list-wrap">
              {orders.length === 0 ? (
                <div className="empty-cart">
                  <span className="empty-cart-icon" aria-hidden="true">📦</span>
                  <h3>No orders yet</h3>
                  <p>Your confirmed orders will show up here after checkout.</p>
                </div>
              ) : (
                <ul className="orders-list">
                  {orders.map((order) => (
                    <li key={order.id} className="order-card">
                      <div className="order-card-top">
                        <strong>{order.id}</strong>
                        <span className="order-status">{order.status}</span>
                      </div>
                      <p className="order-meta">
                        {new Date(order.createdAt).toLocaleString()} ·{' '}
                        {order.summary?.totalQuantity || 0} item(s)
                      </p>
                      <p className="order-customer">
                        {order.customer?.name}
                        {order.customer?.city ? ` — ${order.customer.city}` : ''}
                      </p>
                      <div className="order-card-bottom">
                        <span>Total Paid</span>
                        <strong>${Number(order.summary?.total || 0).toFixed(2)}</strong>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="account-footer">
          <button
            type="button"
            className="btn-secondary account-cart-btn"
            onClick={() => {
              onClose();
              onOpenCart();
            }}
          >
            Go to Cart ({cartCount})
          </button>
        </div>
      </aside>
    </div>
  );
}

export default AccountDrawer;
