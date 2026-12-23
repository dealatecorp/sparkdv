import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { money } from '../data.js';
import { productImageSrc } from './ui/product-image';

export function CartDrawer({ cart, qty, setCartOpen, update, remove }) {
  const navigate = useNavigate();
  return (
    <div
      className="drawer-backdrop"
      onMouseDown={(e) =>
        e.target === e.currentTarget && setCartOpen(false)
      }
    >
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
      >
        <div className="drawer-head">
          <div>
            <p className="eyebrow">Your selection</p>
            <h2 id="cart-title">
              Cart <span className="count-pill">{qty}</span>
            </h2>
          </div>
          <button
            className="icon-button"
            aria-label="Close cart"
            onClick={() => setCartOpen(false)}
          >
            <X />
          </button>
        </div>
        {cart.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={34} />
            <h3>Your cart is empty</h3>
            <p>Browse our products and add items to get started.</p>
            <Link
              className="button button-dark"
              to="/products"
              onClick={() => setCartOpen(false)}
            >
              Shop products <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.slug}>
                  <div className="cart-thumb">
                    <img src={productImageSrc(item)} alt="" />
                  </div>
                  <div className="cart-item-copy">
                    <div className="cart-line">
                      <h3>{item.name}</h3>
                      <button
                        className="remove"
                        onClick={() => remove(item.slug)}
                      >
                        Remove
                      </button>
                    </div>
                    <small>{item.variant || item.eyebrow}</small>
                    <strong>{money(item.price)}</strong>
                    <div className="quantity">
                      <button
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() => update(item.slug, -1)}
                      >
                        <Minus size={13} />
                      </button>
                      <span>{item.qty}</span>
                      <button
                        aria-label={`Increase ${item.name} quantity`}
                        onClick={() => update(item.slug, 1)}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-bottom">
              <div className="subtotal">
                <span>Subtotal</span>
                <strong>
                  {money(
                    cart.reduce((s, i) => s + (i.price || 0) * i.qty, 0),
                  )}
                </strong>
              </div>
              <small>
                Pricing, availability and delivery are confirmed by our team.
              </small>
              <button
                className="button button-dark checkout"
                onClick={() => { setCartOpen(false); navigate('/checkout'); }}
              >
                Continue to checkout <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function CartToast({ toast }) {
  return (
    <div className="toast" role="status">
      <Check size={17} />
      {toast}
    </div>
  );
}

export function FlyingCartItem({ item, onArrival }) {
  const elRef = useRef(null);

  useEffect(() => {
    if (!elRef.current) return;
    const { startX, startY, targetX, targetY } = item;

    const dx = targetX - startX;
    const dy = targetY - startY;
    const dist = Math.hypot(dx, dy);
    const arcHeight = Math.max(90, Math.min(260, dist * 0.32));
    const apexY = Math.min(startY, targetY) - arcHeight;
    const midX = startX + dx * 0.45;

    const keyframes = [
      {
        transform: `translate3d(${startX - 36}px, ${startY - 36}px, 0) scale(0.5) rotate(-6deg)`,
        opacity: 0.3,
        filter: "drop-shadow(0 4px 10px rgba(14, 165, 233, 0.3))",
      },
      {
        transform: `translate3d(${startX + dx * 0.18 - 36}px, ${apexY - 36}px, 0) scale(1.22) rotate(10deg)`,
        opacity: 1,
        filter: "drop-shadow(0 16px 32px rgba(7, 55, 99, 0.4)) drop-shadow(0 0 20px rgba(14, 165, 233, 0.6))",
        offset: 0.28,
      },
      {
        transform: `translate3d(${midX - 36}px, ${apexY + (targetY - apexY) * 0.25 - 36}px, 0) scale(1.05) rotate(-4deg)`,
        opacity: 1,
        filter: "drop-shadow(0 14px 26px rgba(7, 55, 99, 0.35)) drop-shadow(0 0 16px rgba(14, 165, 233, 0.5))",
        offset: 0.58,
      },
      {
        transform: `translate3d(${targetX - 22}px, ${targetY - 22}px, 0) scale(0.42) rotate(8deg)`,
        opacity: 0.95,
        filter: "drop-shadow(0 0 18px rgba(14, 165, 233, 0.8))",
        offset: 0.88,
      },
      {
        transform: `translate3d(${targetX - 14}px, ${targetY - 14}px, 0) scale(0.12) rotate(0deg)`,
        opacity: 0,
        filter: "drop-shadow(0 0 28px rgba(14, 165, 233, 1))",
      },
    ];

    const animation = elRef.current.animate(keyframes, {
      duration: 640,
      easing: "cubic-bezier(0.2, 0.85, 0.3, 1)",
      fill: "forwards",
    });

    animation.onfinish = () => {
      onArrival(item.id);
    };

    return () => {
      try {
        animation.cancel();
      } catch { }
    };
  }, [item, onArrival]);

  const imgSrc = item.imgSrc || productImageSrc(item.product);

  return (
    <div
      ref={elRef}
      className="flying-cart-pill"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "72px",
        height: "72px",
        borderRadius: "22px",
        background: "radial-gradient(circle at 35% 35%, #ffffff 45%, #f0f9ff 100%)",
        border: "1.5px solid rgba(14, 165, 233, 0.6)",
        boxShadow: "0 18px 40px -4px rgba(7, 55, 99, 0.35), 0 0 22px rgba(14, 165, 233, 0.5)",
        zIndex: 99999,
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "8px",
        willChange: "transform, opacity, filter",
      }}
    >
      <img
        src={imgSrc}
        alt=""
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          filter: "drop-shadow(0 4px 8px rgba(7, 55, 99, 0.18))",
        }}
      />
      <span
        style={{
          position: "absolute",
          top: "-6px",
          right: "-6px",
          minWidth: "24px",
          height: "24px",
          padding: "0 6px",
          borderRadius: "12px",
          background: "linear-gradient(135deg, #0284c7, #073763)",
          color: "#ffffff",
          fontSize: "11px",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 10px rgba(2, 132, 199, 0.7)",
          border: "1.5px solid #ffffff",
        }}
      >
        +{item.count || 1}
      </span>
    </div>
  );
}
