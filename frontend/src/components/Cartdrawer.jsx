import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  closeCart,
  incrementQty,
  decrementQty,
  removeFromCart,
} from "../redux/slices/cartSlice";
import "../styles/CartDrawer.css";

const FREE_DELIVERY_THRESHOLD = 499;

const CartDrawer = () => {
  const { items = [], isOpen = false } = useSelector((state) => state.cart || {});
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const totalItems = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * (Number(item.quantity) || 1),
    0
  );
  const amountLeftForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        dispatch(closeCart());
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, dispatch]);

  const handleCheckout = () => {
    dispatch(closeCart());
    navigate("/checkout");
  };

  return (
    <>
      <div
        className={`cart-backdrop ${isOpen ? "is-open" : ""}`}
        onClick={() => dispatch(closeCart())}
        aria-hidden="true"
      />

      <aside
        className={`cart-drawer ${isOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-label="Shopping Cart"
      >
        <div className="cart-drawer__header">
          <div className="cart-drawer__title-group">
            <h3>Your Cart</h3>
            <span className="cart-drawer__count">{totalItems} items</span>
          </div>
          <button
            type="button"
            className="cart-drawer__close"
            onClick={() => dispatch(closeCart())}
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>

        {subtotal > 0 && (
          <div className="cart-drawer__banner">
            {amountLeftForFreeDelivery === 0 ? (
              <span>
                You unlocked <strong>Free Delivery</strong>!
              </span>
            ) : (
              <span>
                Add <strong>₹{amountLeftForFreeDelivery}</strong> more for{" "}
                <strong>Free Delivery</strong>
              </span>
            )}
          </div>
        )}

        <div className="cart-drawer__body">
          {items.length === 0 ? (
            <div className="cart-drawer__empty">
              <p>Your cart is empty</p>
              <span>Add some fresh products to get started!</span>
              <button
                type="button"
                className="cart-drawer__browse-btn"
                onClick={() => {
                  dispatch(closeCart());
                  navigate("/");
                }}
              >
                Browse Products
              </button>
            </div>
          ) : (
            items.map((item) => {
              const id = item._id || item.id;
              const qty = Number(item.quantity) || 1;
              const unitPrice = Number(item.price || 0);

              return (
                <div key={id} className="cart-item">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="cart-item__img"
                      loading="lazy"
                    />
                  )}

                  <div className="cart-item__info">
                    <div className="cart-item__top">
                      <h4 className="cart-item__name">{item.name}</h4>
                      <button
                        type="button"
                        className="cart-item__remove"
                        onClick={() => dispatch(removeFromCart(id))}
                        aria-label={`Remove ${item.name}`}
                      >
                        Remove
                      </button>
                    </div>

                    <p className="cart-item__unit">₹{unitPrice} each</p>

                    <div className="cart-item__bottom">
                      <div className="cart-item__controls">
                        <button
                          type="button"
                          onClick={() => dispatch(decrementQty(id))}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          −
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          onClick={() => dispatch(incrementQty(id))}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                      <strong className="cart-item__price">
                        ₹{unitPrice * qty}
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer__footer">
            <div className="cart-drawer__total">
              <span>Subtotal</span>
              <strong>₹{subtotal}</strong>
            </div>
            <p className="cart-drawer__note">
              Delivery charges calculated at checkout.
            </p>
            <button
              type="button"
              className="cart-drawer__checkout-btn"
              onClick={handleCheckout}
            >
              Proceed to Checkout — ₹{subtotal}
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;