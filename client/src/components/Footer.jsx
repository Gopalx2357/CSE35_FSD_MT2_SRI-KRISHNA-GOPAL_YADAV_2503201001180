import React, { useState } from 'react';
import Logo from './Logo.jsx';

function Footer({
  onQuickSearch,
  onOpenAccount,
  onOpenCart,
  onOpenSupport,
  onNewsletterSubscribe,
}) {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      onNewsletterSubscribe('Please enter a valid email address.', 'error');
      return;
    }
    setEmail('');
    onNewsletterSubscribe('Subscribed! Welcome to SummitXShop updates.', 'success');
  };

  return (
    <footer className="site-footer">
      <div className="trust-strip">
        <div className="container trust-grid">
          <div className="trust-item">
            <span className="trust-icon" aria-hidden="true">🚚</span>
            <div>
              <strong>Free Shipping</strong>
              <p>On orders over $100</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon" aria-hidden="true">🔒</span>
            <div>
              <strong>Secure Checkout</strong>
              <p>Protected backend API flow</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon" aria-hidden="true">↩️</span>
            <div>
              <strong>Easy Returns</strong>
              <p>7-day hassle-free policy</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon" aria-hidden="true">💬</span>
            <div>
              <strong>24/7 Support</strong>
              <p>Always here to help</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container footer-main-grid">
        <div className="footer-col">
          <div className="footer-brand">
            <Logo dark showTagline />
          </div>
          <p className="footer-about">
            Everything you want, one destination. Premium fashion, electronics,
            accessories, and lifestyle essentials built for modern shoppers.
          </p>
          <div className="footer-socials" aria-label="Social links">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="social-btn social-instagram"
              aria-label="Instagram"
              title="Instagram"
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="social-btn social-x"
              aria-label="X (Twitter)"
              title="X (Twitter)"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="social-btn social-linkedin"
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="social-btn social-youtube"
              aria-label="YouTube"
              title="YouTube"
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Shop</h4>
          <ul>
            <li>
              <button type="button" onClick={() => onQuickSearch('')}>
                All Products
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onQuickSearch('phone')}>
                Phones &amp; Tech
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onQuickSearch('perfume')}>
                Fragrances
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onQuickSearch('beauty')}>
                Beauty &amp; Care
              </button>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Customer Care</h4>
          <ul>
            <li>
              <button type="button" onClick={() => onOpenAccount('profile')}>
                My Account &amp; Details
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onOpenAccount('orders')}>
                Order History
              </button>
            </li>
            <li>
              <button type="button" onClick={onOpenCart}>
                Shopping Cart
              </button>
            </li>
            <li>
              <button type="button" onClick={onOpenSupport}>
                AI Chat &amp; Support
              </button>
            </li>
            <li>
              <span className="footer-static-link">Returns &amp; Refunds (7 Days)</span>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Store Details &amp; Contact</h4>
          <ul className="contact-list">
            <li>📍 SummitXShop HQ, Connaught Place, New Delhi 110001</li>
            <li>📞 +91 98765 43210</li>
            <li>✉️ support@summitxshop.com</li>
            <li>🕒 Mon – Sat: 9:00 AM – 8:00 PM</li>
          </ul>

          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email for deals"
              aria-label="Email address for newsletter"
            />
            <button type="submit">Join</button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {new Date().getFullYear()} SummitXShop. Shop Beyond Limits.</p>
          <p className="footer-note">
            Privacy Policy · Terms of Service · Shipping Policy
          </p>
          <div className="payment-badges" aria-label="Accepted payment methods">
            <span>UPI</span>
            <span>VISA</span>
            <span>Mastercard</span>
            <span>COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
