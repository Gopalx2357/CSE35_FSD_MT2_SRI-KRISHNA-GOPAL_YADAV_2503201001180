import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sendSupportMessage } from '../api.js';

const DEFAULT_SUGGESTIONS = [
  'Check my cart',
  'Track my order',
  'Shipping & returns',
  'Recommend a phone',
];

const FAB_SIZE = 58;
const EDGE_MARGIN = 16;
const STORAGE_KEY = 'summitxshop_chat_fab_pos';

function clampPosition(x, y) {
  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - FAB_SIZE - EDGE_MARGIN);
  const maxY = Math.max(EDGE_MARGIN, window.innerHeight - FAB_SIZE - EDGE_MARGIN);
  return {
    x: Math.min(Math.max(EDGE_MARGIN, x), maxX),
    y: Math.min(Math.max(EDGE_MARGIN, y), maxY),
  };
}

function getInitialPosition() {
  const fallback = {
    x: window.innerWidth - FAB_SIZE - 20,
    y: window.innerHeight - FAB_SIZE - 20,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
      return clampPosition(saved.x, saved.y);
    }
  } catch {
    // Ignore storage errors
  }
  return clampPosition(fallback.x, fallback.y);
}

function createWelcomeMessage(userName) {
  const firstName = userName ? userName.trim().split(/\s+/)[0] : '';
  return {
    id: 'welcome',
    role: 'assistant',
    text: `Hi${firstName ? ` ${firstName}` : ''}! I'm SummitXShop AI Support. Tell me what you need help with — orders, cart, shipping, returns, payments, or finding products.`,
  };
}

function SupportChat({ isOpen, onToggle, onClose, userName }) {
  const [messages, setMessages] = useState(() => [createWelcomeMessage(userName)]);
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('smart-assistant');

  const [fabPos, setFabPos] = useState(getInitialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef({
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  const endRef = useRef(null);
  const inputRef = useRef(null);

  // Keep button inside viewport when window resizes
  useEffect(() => {
    const handleResize = () => {
      setFabPos((prev) => clampPosition(prev.x, prev.y));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Persist dragged position
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fabPos));
    } catch {
      // Ignore storage errors
    }
  }, [fabPos]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handlePointerDown = useCallback(
    (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragStateRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: fabPos.x,
        originY: fabPos.y,
        moved: false,
      };
      setIsDragging(true);
    },
    [fabPos.x, fabPos.y]
  );

  const handlePointerMove = useCallback((e) => {
    const drag = dragStateRef.current;
    if (drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 6) {
      drag.moved = true;
    }
    setFabPos(clampPosition(drag.originX + dx, drag.originY + dy));
  }, []);

  const handlePointerUp = useCallback(
    (e) => {
      const drag = dragStateRef.current;
      if (drag.pointerId !== e.pointerId) return;

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      const wasClick = !drag.moved;
      drag.pointerId = null;
      drag.moved = false;
      setIsDragging(false);

      if (wasClick) {
        onToggle();
      }
    },
    [onToggle]
  );

  const handleSend = async (rawText) => {
    const text = String(rawText ?? input).trim();
    if (!text || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    const nextHistory = [...messages, userMsg].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await sendSupportMessage(text, nextHistory);
      if (data.mode) setMode(data.mode);
      if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
        setSuggestions(data.suggestions);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Sorry, I could not generate a response right now.',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: `Support connection error: ${err.message}. Please make sure the Express backend is running.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSend(input);
  };

  const handleReset = () => {
    setMessages([createWelcomeMessage(userName)]);
    setSuggestions(DEFAULT_SUGGESTIONS);
  };

  const modeLabel =
    mode === 'gemini'
      ? 'Gemini AI'
      : mode === 'openai'
      ? 'OpenAI'
      : 'Smart Support';

  // Anchor the chat panel relative to where the circular button is dragged
  const isNearLeft = fabPos.x < window.innerWidth / 2;
  const isNearTop = fabPos.y < window.innerHeight / 2;
  const panelStyle = {
    ...(isNearLeft
      ? { left: `${Math.max(12, fabPos.x)}px`, right: 'auto' }
      : { right: `${Math.max(12, window.innerWidth - fabPos.x - FAB_SIZE)}px`, left: 'auto' }),
    ...(isNearTop
      ? { top: `${Math.min(window.innerHeight - 120, fabPos.y + FAB_SIZE + 12)}px`, bottom: 'auto' }
      : { bottom: `${Math.max(12, window.innerHeight - fabPos.y + 12)}px`, top: 'auto' }),
  };

  return (
    <>
      {isOpen && (
        <section
          className="support-chat-panel"
          style={panelStyle}
          role="dialog"
          aria-modal="false"
          aria-label="SummitXShop AI Chat and Support"
        >
          <header className="chat-header">
            <div className="chat-header-info">
              <div className="chat-avatar" aria-hidden="true">SX</div>
              <div>
                <h3>SummitXShop Support</h3>
                <span className="chat-status">
                  <span className="status-dot" aria-hidden="true" />
                  Online · {modeLabel}
                </span>
              </div>
            </div>

            <div className="chat-header-actions">
              <button
                type="button"
                className="chat-icon-btn"
                onClick={handleReset}
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                ↺
              </button>
              <button
                type="button"
                className="chat-icon-btn"
                onClick={onClose}
                title="Close chat"
                aria-label="Close support chat"
              >
                ×
              </button>
            </div>
          </header>

          <div className="chat-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble chat-${msg.role}`}>
                {msg.text}
              </div>
            ))}

            {loading && (
              <div className="chat-bubble chat-assistant chat-typing" aria-label="Typing">
                <span />
                <span />
                <span />
              </div>
            )}
            <div ref={endRef} />
          </div>

          {suggestions.length > 0 && !loading && (
            <div className="chat-suggestions" aria-label="Suggested questions">
              {suggestions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="chat-chip"
                  onClick={() => handleSend(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <form className="chat-input-bar" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about orders, returns, products..."
              aria-label="Type your support question"
              disabled={loading}
            />
            <button
              type="submit"
              className="chat-send-btn"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              Send
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`chat-fab ${isOpen ? 'open' : ''} ${isDragging ? 'dragging' : ''}`}
        style={{
          left: `${fabPos.x}px`,
          top: `${fabPos.y}px`,
          width: `${FAB_SIZE}px`,
          height: `${FAB_SIZE}px`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        title="AI Support (drag to move, click to open)"
        aria-label={isOpen ? 'Close AI support chat' : 'Open AI support chat (draggable)'}
      >
        {!isOpen && <span className="chat-fab-pulse" aria-hidden="true" />}
        {isOpen ? (
          <span className="chat-fab-close">×</span>
        ) : (
          <span className="chat-fab-inner" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="23"
              height="23"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="chat-fab-badge">AI</span>
          </span>
        )}
      </button>
    </>
  );
}

export default SupportChat;
