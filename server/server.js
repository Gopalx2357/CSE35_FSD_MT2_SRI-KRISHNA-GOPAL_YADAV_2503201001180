const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5001;
const DUMMY_JSON_BASE = 'https://dummyjson.com/products';

// Middleware
app.use(cors());
app.use(express.json());

// In-memory shopping cart store (maps productId -> cart item)
let cart = [];

// In-memory user profile & order history for account drawer / checkout
let userProfile = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  pincode: '',
};

let orders = [];

// Helper: fetch JSON from DummyJSON
async function fetchFromDummyJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(`DummyJSON responded with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// Helper: calculate cart summary metrics
function buildCartSummary() {
  const totalUniqueItems = cart.length;
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const discount = Number(
    cart
      .reduce((sum, item) => {
        const itemTotal = item.price * item.quantity;
        const pct = item.discountPercentage || 0;
        return sum + itemTotal * (pct / 100);
      }, 0)
      .toFixed(2)
  );
  const discountedSubtotal = Number((subtotal - discount).toFixed(2));
  const shipping = discountedSubtotal === 0 || discountedSubtotal >= 100 ? 0 : 9.99;
  const tax = Number((discountedSubtotal * 0.08).toFixed(2));
  const total = Number((discountedSubtotal + shipping + tax).toFixed(2));

  return {
    totalUniqueItems,
    totalQuantity,
    subtotal,
    discount,
    discountedSubtotal,
    shipping,
    tax,
    total,
    freeShippingThreshold: 100,
    amountForFreeShipping:
      discountedSubtotal >= 100 || discountedSubtotal === 0
        ? 0
        : Number((100 - discountedSubtotal).toFixed(2)),
  };
}

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'SummitXShop Express API is running' });
});

// ==========================================
// PRODUCT ROUTES (Data source: DummyJSON)
// ==========================================

// GET /products - Get all products
app.get('/products', async (req, res) => {
  try {
    const { limit = 30, skip = 0 } = req.query;
    const url = `${DUMMY_JSON_BASE}?limit=${encodeURIComponent(limit)}&skip=${encodeURIComponent(skip)}`;
    const data = await fetchFromDummyJson(url);
    res.json(data);
  } catch (err) {
    console.error('Error fetching products:', err.message);
    res.status(err.status || 502).json({
      error: 'Failed to fetch products from data source',
      details: err.message,
    });
  }
});

// GET /products/search?q=phone - Search products
// IMPORTANT: Must be defined BEFORE /products/:id
app.get('/products/search', async (req, res) => {
  try {
    const query = (req.query.q || '').trim();
    if (!query) {
      const data = await fetchFromDummyJson(`${DUMMY_JSON_BASE}?limit=30&skip=0`);
      return res.json(data);
    }
    const url = `${DUMMY_JSON_BASE}/search?q=${encodeURIComponent(query)}`;
    const data = await fetchFromDummyJson(url);
    res.json(data);
  } catch (err) {
    console.error('Error searching products:', err.message);
    res.status(err.status || 502).json({
      error: 'Failed to search products',
      details: err.message,
    });
  }
});

// GET /products/:id - Get product by id
app.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ error: 'Invalid product ID. Expected a numeric ID.' });
  }

  try {
    const data = await fetchFromDummyJson(`${DUMMY_JSON_BASE}/${encodeURIComponent(id)}`);
    res.json(data);
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: `Product with ID ${id} not found` });
    }
    console.error(`Error fetching product ${id}:`, err.message);
    res.status(err.status || 502).json({
      error: 'Failed to fetch product details',
      details: err.message,
    });
  }
});

// ==========================================
// CART ROUTES
// ==========================================

// GET /cart/summary - Cart summary
// IMPORTANT: Must be defined BEFORE any /cart/:id wildcard route
app.get('/cart/summary', (req, res) => {
  res.json(buildCartSummary());
});

// GET /cart - Show cart
app.get('/cart', (req, res) => {
  res.json({
    items: cart,
    summary: buildCartSummary(),
  });
});

// POST /cart - Add item to cart
app.post('/cart', async (req, res) => {
  const rawId = req.body.productId ?? req.body.id;
  const productId = Number(rawId);
  const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'A valid positive numeric productId is required.' });
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be a positive integer.' });
  }

  try {
    const existingItem = cart.find((item) => item.id === productId);

    if (existingItem) {
      const nextQty = existingItem.quantity + quantity;
      if (existingItem.stock && nextQty > existingItem.stock) {
        return res.status(400).json({
          error: `Only ${existingItem.stock} unit(s) available in stock for ${existingItem.title}.`,
        });
      }
      existingItem.quantity = nextQty;
      return res.status(200).json({
        message: 'Cart item quantity updated',
        item: existingItem,
        items: cart,
        summary: buildCartSummary(),
      });
    }

    // Fetch authoritative product details from DummyJSON via the backend
    const product = await fetchFromDummyJson(`${DUMMY_JSON_BASE}/${productId}`);

    if (product.stock && quantity > product.stock) {
      return res.status(400).json({
        error: `Only ${product.stock} unit(s) available in stock for ${product.title}.`,
      });
    }

    const newItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      discountPercentage: product.discountPercentage || 0,
      thumbnail: product.thumbnail,
      brand: product.brand || '',
      category: product.category || '',
      stock: product.stock,
      quantity,
    };

    cart.push(newItem);

    res.status(201).json({
      message: 'Item added to cart',
      item: newItem,
      items: cart,
      summary: buildCartSummary(),
    });
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: `Product with ID ${productId} not found` });
    }
    console.error('Error adding to cart:', err.message);
    res.status(err.status || 502).json({
      error: 'Failed to add item to cart',
      details: err.message,
    });
  }
});

// PUT /cart/:id - Update item quantity
app.put('/cart/:id', (req, res) => {
  const productId = Number(req.params.id);
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'Invalid cart item ID.' });
  }
  if (!Number.isInteger(quantity)) {
    return res.status(400).json({ error: 'Quantity must be an integer.' });
  }

  const index = cart.findIndex((item) => item.id === productId);
  if (index === -1) {
    return res.status(404).json({ error: `Item with ID ${productId} not found in cart.` });
  }

  // If quantity is 0 or negative, remove the item
  if (quantity <= 0) {
    const [removed] = cart.splice(index, 1);
    return res.json({
      message: 'Item removed from cart',
      removedItem: removed,
      items: cart,
      summary: buildCartSummary(),
    });
  }

  const item = cart[index];
  if (item.stock && quantity > item.stock) {
    return res.status(400).json({
      error: `Only ${item.stock} unit(s) available in stock for ${item.title}.`,
    });
  }

  item.quantity = quantity;

  res.json({
    message: 'Cart item updated',
    item,
    items: cart,
    summary: buildCartSummary(),
  });
});

// DELETE /cart/:id - Delete a single item from cart
app.delete('/cart/:id', (req, res) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'Invalid cart item ID.' });
  }

  const index = cart.findIndex((item) => item.id === productId);
  if (index === -1) {
    return res.status(404).json({ error: `Item with ID ${productId} not found in cart.` });
  }

  const [removed] = cart.splice(index, 1);
  res.json({
    message: 'Item deleted from cart',
    removedItem: removed,
    items: cart,
    summary: buildCartSummary(),
  });
});

// DELETE /cart/ - Delete entire cart (matches both /cart and /cart/)
app.delete('/cart', (req, res) => {
  cart = [];
  res.json({
    message: 'Cart cleared',
    items: cart,
    summary: buildCartSummary(),
  });
});

// ==========================================
// USER PROFILE & ORDERS ROUTES
// ==========================================

// GET /profile - Fetch current user details
app.get('/profile', (req, res) => {
  res.json(userProfile);
});

// PUT /profile - Save or update user details
app.put('/profile', (req, res) => {
  const {
    name = '',
    email = '',
    phone = '',
    address = '',
    city = '',
    pincode = '',
  } = req.body || {};

  const trimmedName = String(name).trim();
  const trimmedEmail = String(email).trim();
  const trimmedPhone = String(phone).trim();

  if (!trimmedName) {
    return res.status(400).json({ error: 'Full name is required.' });
  }
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  userProfile = {
    name: trimmedName,
    email: trimmedEmail,
    phone: trimmedPhone,
    address: String(address).trim(),
    city: String(city).trim(),
    pincode: String(pincode).trim(),
  };

  res.json({
    message: 'Profile saved successfully',
    profile: userProfile,
  });
});

// GET /orders - List placed orders
app.get('/orders', (req, res) => {
  res.json({ orders });
});

// POST /orders - Place order from current cart & user details
app.post('/orders', (req, res) => {
  if (cart.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  const customer = req.body?.customer || userProfile;
  const customerName = String(customer.name || '').trim();
  if (!customerName) {
    return res.status(400).json({
      error: 'Please add your name in My Account before placing an order.',
    });
  }

  const summary = buildCartSummary();
  const order = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    status: 'Confirmed',
    customer: {
      name: customerName,
      email: String(customer.email || '').trim(),
      phone: String(customer.phone || '').trim(),
      address: String(customer.address || '').trim(),
      city: String(customer.city || '').trim(),
      pincode: String(customer.pincode || '').trim(),
    },
    items: cart.map((item) => ({ ...item })),
    summary,
  };

  orders.unshift(order);
  cart = [];

  res.status(201).json({
    message: 'Order placed successfully',
    order,
    items: cart,
    summary: buildCartSummary(),
  });
});

// ==========================================
// AI CHAT & SUPPORT ROUTE
// ==========================================

// Build live store context from Express state so AI responses are grounded
function buildSupportContext() {
  const summary = buildCartSummary();
  const cartText =
    cart.length > 0
      ? cart
          .map((i) => `${i.title} (x${i.quantity}, $${i.price})`)
          .join(', ')
      : 'empty';
  const latestOrder = orders[0]
    ? `${orders[0].id} (${orders[0].status}, $${orders[0].summary?.total})`
    : 'none';

  return [
    `Store: SummitXShop — "Shop Beyond Limits." (fashion, electronics, accessories, lifestyle & more).`,
    `Shipping: Free on orders over $100; otherwise $9.99 flat rate.`,
    `Tax: 8% estimated tax applied after product discounts.`,
    `Returns: 7-day hassle-free return and refund policy.`,
    `Payments: UPI, VISA, Mastercard, and Cash on Delivery (COD).`,
    `Support Contact: support@summitxshop.com, +91 98765 43210 (Mon-Sat 9 AM-8 PM).`,
    `Customer Name: ${userProfile.name || 'Guest'}.`,
    `Current Cart: ${cartText}. Total: $${summary.total}.`,
    `Latest Order: ${latestOrder}.`,
  ].join('\n');
}

// Optional live Gemini call when GEMINI_API_KEY is set
async function callGeminiSupport(message, history, context) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: String(m.text || '') }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [
          {
            text: `You are SummitXShop's helpful, concise AI customer support assistant. Answer user questions and solve shopping problems accurately using this live store context:\n${context}`,
          },
        ],
      },
      contents,
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API responded with status ${response.status}`);
  }

  const data = await response.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) {
    throw new Error('Gemini returned an empty reply');
  }
  return reply.trim();
}

// Optional live OpenAI call when OPENAI_API_KEY is set
async function callOpenAISupport(message, history, context) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const messages = [
    {
      role: 'system',
      content: `You are SummitXShop's helpful, concise AI customer support assistant. Answer user questions and solve shopping problems accurately using this live store context:\n${context}`,
    },
    ...history.slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: String(m.text || ''),
    })),
    { role: 'user', content: message },
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API responded with status ${response.status}`);
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) {
    throw new Error('OpenAI returned an empty reply');
  }
  return reply.trim();
}

// Built-in context-aware support assistant when no external LLM API key is configured
async function buildSmartSupportReply(message) {
  const lower = message.toLowerCase();
  const summary = buildCartSummary();
  const greetingName = userProfile.name ? userProfile.name.split(/\s+/)[0] : '';

  if (/^(hi|hello|hey|namaste|good morning|good evening)\b/.test(lower.trim())) {
    return {
      reply: `Hi${greetingName ? ` ${greetingName}` : ''}! I'm SummitXShop Support — Shop Beyond Limits. Ask me about your cart, order tracking, shipping, returns, payments, or finding products.`,
      suggestions: ['Check my cart', 'Shipping & returns', 'Recommend a phone', 'Payment options'],
    };
  }

  if (lower.includes('order') || lower.includes('track') || lower.includes('status')) {
    if (orders.length === 0) {
      return {
        reply: `You don't have any placed orders yet. Add items to your cart, save your details in Account, and click "Proceed to Checkout" to place an order.`,
        suggestions: ['Check my cart', 'Shipping & returns', 'Payment options'],
      };
    }
    const latest = orders[0];
    return {
      reply: `Your latest order is ${latest.id} (${latest.status}) placed on ${new Date(latest.createdAt).toLocaleString()} for ${latest.summary?.totalQuantity || 0} item(s), total $${Number(latest.summary?.total || 0).toFixed(2)}. You can view all orders inside Account → Orders.`,
      suggestions: ['Shipping & returns', 'Need refund help', 'Check my cart'],
    };
  }

  if (lower.includes('cart') || lower.includes('subtotal') || lower.includes('total') || lower.includes('discount')) {
    if (cart.length === 0) {
      return {
        reply: `Your cart is currently empty. Browse products or ask me to find something (for example: "search perfume" or "recommend a phone").`,
        suggestions: ['Recommend a phone', 'Search beauty products', 'Free shipping threshold'],
      };
    }
    const itemList = cart.map((i) => `• ${i.title} (x${i.quantity})`).join('\n');
    const shipMsg =
      summary.amountForFreeShipping > 0
        ? `Add $${summary.amountForFreeShipping.toFixed(2)} more for free shipping.`
        : `You have unlocked free shipping!`;
    return {
      reply: `Here's your current cart (${summary.totalQuantity} item(s)):\n${itemList}\nSubtotal: $${summary.subtotal.toFixed(2)} | Discount: -$${summary.discount.toFixed(2)} | Shipping: ${summary.shipping === 0 ? 'Free' : `$${summary.shipping.toFixed(2)}`} | Tax: $${summary.tax.toFixed(2)}\nTotal: $${summary.total.toFixed(2)}\n${shipMsg}`,
      suggestions: ['Payment options', 'How to checkout?', 'Shipping & returns'],
    };
  }

  if (lower.includes('ship') || lower.includes('deliver') || lower.includes('free shipping')) {
    return {
      reply: `Shipping Policy:\n• Free shipping on orders of $100 or more (after discounts).\n• Flat $9.99 shipping on orders under $100.\n• Standard delivery takes 3–5 business days after order confirmation.\n${summary.amountForFreeShipping > 0 && cart.length > 0 ? `Right now you need $${summary.amountForFreeShipping.toFixed(2)} more to unlock free shipping.` : ''}`.trim(),
      suggestions: ['Return & refund policy', 'Check my cart', 'Track my order'],
    };
  }

  if (lower.includes('return') || lower.includes('refund') || lower.includes('cancel') || lower.includes('damage') || lower.includes('broken') || lower.includes('wrong')) {
    return {
      reply: `Returns & Issue Resolution:\n• 7-day hassle-free return or replacement for damaged, defective, or wrong items.\n• Keep the product in its original packaging and share your Order ID.\n• Refunds are processed within 3–5 business days to your original payment method.\n• For urgent issues, email support@summitxshop.com or call +91 98765 43210.`,
      suggestions: ['Track my order', 'Payment options', 'Contact support'],
    };
  }

  if (lower.includes('pay') || lower.includes('upi') || lower.includes('card') || lower.includes('cod') || lower.includes('cash')) {
    return {
      reply: `Accepted Payment Methods:\n• UPI (instant payment)\n• VISA & Mastercard debit/credit cards\n• Cash on Delivery (COD)\nAll totals include product discounts, shipping, and 8% estimated tax calculated on the Express server.`,
      suggestions: ['How to checkout?', 'Shipping & returns', 'Check my cart'],
    };
  }

  if (lower.includes('checkout') || lower.includes('account') || lower.includes('address') || lower.includes('profile') || lower.includes('login')) {
    return {
      reply: `To check out smoothly:\n1. Click the "Account" button in the top header.\n2. Save your Full Name, Email, Phone, and Delivery Address.\n3. Open your Cart and click "Proceed to Checkout".\nYour order will immediately appear in Account → Orders.`,
      suggestions: ['Check my cart', 'Track my order', 'Payment options'],
    };
  }

  if (/\b(contact|call|helpline|phone number|support number|email|human|agent|hours|reach)\b/.test(lower)) {
    return {
      reply: `You can reach the SummitXShop support team here:\n• Email: support@summitxshop.com\n• Phone: +91 98765 43210\n• Address: SummitXShop HQ, Connaught Place, New Delhi 110001\n• Hours: Mon – Sat, 9:00 AM – 8:00 PM`,
      suggestions: ['Return & refund policy', 'Track my order', 'Shipping & returns'],
    };
  }

  // Try searching live products from DummyJSON when user asks about a product/recommendation
  const cleanedKeyword = lower
    .replace(/\b(recommend|suggest|find|search|show|me|a|an|the|for|buy|want|need|looking|product|products|best|good|under|price|do|you|have)\b/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 3)[0];

  if (cleanedKeyword) {
    try {
      const data = await fetchFromDummyJson(
        `${DUMMY_JSON_BASE}/search?q=${encodeURIComponent(cleanedKeyword)}`
      );
      if (Array.isArray(data.products) && data.products.length > 0) {
        const top = data.products.slice(0, 3);
        const lines = top.map(
          (p) => `• ${p.title} — $${Number(p.price).toFixed(2)} (★ ${Number(p.rating).toFixed(1)}, ${p.stock} in stock)`
        );
        return {
          reply: `Here are top matches for "${cleanedKeyword}":\n${lines.join('\n')}\nYou can use the search bar at the top to view full details and add them to your cart!`,
          suggestions: ['Check my cart', 'Shipping & returns', 'Payment options'],
        };
      }
    } catch {
      // Ignore upstream search errors and return general fallback
    }
  }

  return {
    reply: `I understand you're asking about "${message}". Here's how I can help right away:\n• Order & Cart help (status, totals, checkout)\n• Policies (free shipping $100+, 7-day returns/refunds, payments)\n• Product search (try "find phone" or "recommend perfume")\n• Direct support: support@summitxshop.com | +91 98765 43210`,
    suggestions: ['Check my cart', 'Track my order', 'Return & refund policy', 'Contact support'],
  };
}

// POST /support/chat - AI Support endpoint (Gemini / OpenAI if key configured, else smart assistant)
app.post('/support/chat', async (req, res) => {
  const message = String(req.body?.message || '').trim();
  const history = Array.isArray(req.body?.history) ? req.body.history : [];

  if (!message) {
    return res.status(400).json({ error: 'Please type a message.' });
  }

  const context = buildSupportContext();

  // Prefer live Gemini or OpenAI when environment API keys are provided
  if (process.env.GEMINI_API_KEY) {
    try {
      const reply = await callGeminiSupport(message, history, context);
      return res.json({
        reply,
        mode: 'gemini',
        suggestions: ['Check my cart', 'Track my order', 'Return & refund policy'],
      });
    } catch (err) {
      console.error('Gemini support call failed, falling back:', err.message);
    }
  } else if (process.env.OPENAI_API_KEY) {
    try {
      const reply = await callOpenAISupport(message, history, context);
      return res.json({
        reply,
        mode: 'openai',
        suggestions: ['Check my cart', 'Track my order', 'Return & refund policy'],
      });
    } catch (err) {
      console.error('OpenAI support call failed, falling back:', err.message);
    }
  }

  const fallback = await buildSmartSupportReply(message);
  res.json({
    ...fallback,
    mode: 'smart-assistant',
  });
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Start server only when executed directly (allows importing app for testing)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Express server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
