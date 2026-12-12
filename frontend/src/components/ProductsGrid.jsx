import React, { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Zap, Star, Check, Minus, Plus } from "lucide-react";
import gsap from "gsap";
import {
  addToCart,
  incrementQty,
  decrementQty,
} from "../redux/slices/cartSlice";
import "../styles/ProductsGrid.css";

const ITEMS_PER_PAGE = 20;
const API_BASE_URL = "https://greenkart-0vx4.onrender.com";
const PRODUCTS_CACHE_KEY = "greenkart_products_cache_v1";

const FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
      <rect width="300" height="200" rx="16" fill="#f1f5f9"/>
      <text x="150" y="106" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="14" font-weight="600">GreenKart Item</text>
    </svg>`
  );

const readCachedProducts = () => {
  try {
    const raw = localStorage.getItem(PRODUCTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeCachedProducts = (list) => {
  try {
    localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
};

const ProductGrid = ({
  products: propProducts,
  selectedCategory = "All",
  searchQuery = "",
  onAddToCart,
}) => {
  const hasNonEmptyPropProducts =
    Array.isArray(propProducts) && propProducts.length > 0;

  const [fetchedProducts, setFetchedProducts] = useState(() =>
    hasNonEmptyPropProducts ? [] : readCachedProducts()
  );
  const [loading, setLoading] = useState(() =>
    hasNonEmptyPropProducts ? false : readCachedProducts().length === 0
  );
  const [fetchError, setFetchError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [addedId, setAddedId] = useState(null);
  const [authNotice, setAuthNotice] = useState("");
  const gridRef = useRef(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

  useEffect(() => {
    if (hasNonEmptyPropProducts) {
      setLoading(false);
      setFetchError("");
      return;
    }

    let isActive = true;
    const cached = readCachedProducts();
    if (cached.length > 0) {
      setFetchedProducts(cached);
      setLoading(false);
    }

    const loadProductsFromBackend = async () => {
      if (cached.length === 0) {
        setLoading(true);
      }
      setFetchError("");

      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/products`, {
          timeout: 15000,
        });
        if (!isActive) return;

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
          ? data.products
          : Array.isArray(data?.data)
          ? data.data
          : [];

        setFetchedProducts(list);
        writeCachedProducts(list);
      } catch (err) {
        if (!isActive) return;
        if (cached.length === 0) {
          setFetchError(
            err?.code === "ECONNABORTED"
              ? "Server is waking up, please wait a moment and retry."
              : err?.response?.data?.message ||
                err?.message ||
                "Failed to load products"
          );
        }
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadProductsFromBackend();

    return () => {
      isActive = false;
    };
  }, [hasNonEmptyPropProducts]);

  const products = hasNonEmptyPropProducts ? propProducts : fetchedProducts;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = products.filter((item) => {
    const itemCat = String(item?.category || "").trim().toLowerCase();
    const activeCat = String(selectedCategory || "All").trim().toLowerCase();

    const matchesCategory =
      activeCat === "all" ||
      itemCat === activeCat ||
      itemCat.startsWith(activeCat) ||
      activeCat.startsWith(itemCat);

    const matchesSearch =
      !normalizedQuery ||
      String(item?.name || item?.title || "")
        .toLowerCase()
        .includes(normalizedQuery) ||
      itemCat.includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    if (addedId === null) return;
    const timer = setTimeout(() => setAddedId(null), 900);
    return () => clearTimeout(timer);
  }, [addedId]);

  useEffect(() => {
    if (!authNotice) return;
    const timer = setTimeout(() => setAuthNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [authNotice]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl || loading || paginatedProducts.length === 0) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".product-card",
        { opacity: 0.15, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: "power2.out",
          stagger: 0.02,
          clearProps: "transform,opacity",
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [loading, selectedCategory, searchQuery, safePage, paginatedProducts.length]);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  const handleAdd = (product, e) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setAuthNotice("Please Login Before Adding Anything To Cart");
      setTimeout(() => {
        navigate("/login", {
          state: { message: "pehle login kro" },
        });
      }, 1000);
      return;
    }

    setAuthNotice("");
    const productId = product._id || product.id;
    setAddedId(productId);

    if (e?.currentTarget) {
      gsap.fromTo(
        e.currentTarget,
        { scale: 0.92 },
        {
          scale: 1,
          duration: 0.24,
          ease: "back.out(2)",
          clearProps: "transform",
        }
      );
    }

    dispatch(addToCart({ ...product, _id: productId }));

    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  const handleIncrement = (productId, e) => {
    if (e?.currentTarget) {
      gsap.fromTo(
        e.currentTarget,
        { scale: 0.86 },
        {
          scale: 1,
          duration: 0.2,
          ease: "back.out(2.2)",
          clearProps: "transform",
        }
      );
    }
    dispatch(incrementQty(productId));
  };

  const handleDecrement = (productId, e) => {
    if (e?.currentTarget) {
      gsap.fromTo(
        e.currentTarget,
        { scale: 0.86 },
        {
          scale: 1,
          duration: 0.2,
          ease: "back.out(2.2)",
          clearProps: "transform",
        }
      );
    }
    dispatch(decrementQty(productId));
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <section className="product-section" aria-label="Products">
      <div className="product-section__inner">
        {authNotice && (
          <div className="product-section__auth-alert" role="alert">
            <span>{authNotice}</span>
            <button
              type="button"
              className="product-section__auth-btn"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          </div>
        )}

        <div className="product-section__meta">
          <div>
            <span className="product-section__eyebrow">EXPRESS DELIVERY</span>
            <h2 className="product-section__heading">
              {selectedCategory === "All"
                ? "Fresh & Daily Essentials"
                : selectedCategory}
            </h2>
            <p className="product-section__count">
              Showing{" "}
              <strong>
                {filteredProducts.length === 0 ? 0 : startIndex + 1}–
                {Math.min(endIndex, filteredProducts.length)}
              </strong>{" "}
              of <strong>{filteredProducts.length}</strong> products
              {normalizedQuery && (
                <>
                  {" "}
                  for <strong>"{searchQuery.trim()}"</strong>
                </>
              )}
            </p>
          </div>

          <span className="product-section__page-info">
            Page {safePage} of {totalPages}
          </span>
        </div>

        <div ref={gridRef} className="product-grid">
          {loading ? (
            <p className="product-grid__empty">
              Loading products from server...
            </p>
          ) : fetchError ? (
            <p className="product-grid__empty">{fetchError}</p>
          ) : paginatedProducts.length === 0 ? (
            <p className="product-grid__empty">
              No products found
              {normalizedQuery ? ` for "${searchQuery.trim()}"` : ""}.
            </p>
          ) : (
            paginatedProducts.map((product, index) => {
              const productId = product._id || product.id;
              const hasDiscount =
                product.oldPrice && product.oldPrice > product.price;
              const discount = hasDiscount
                ? Math.round(
                    ((product.oldPrice - product.price) / product.oldPrice) *
                      100
                  )
                : 0;
              const isAdded = addedId === productId;

              const cartItem = cartItems.find(
                (item) => (item._id || item.id) === productId
              );
              const quantity = cartItem ? cartItem.quantity : 0;

              return (
                <article key={productId} className="product-card">
                  <div className="product-card__img-wrap">
                    <img
                      src={product.image || FALLBACK_IMG}
                      alt={product.name}
                      loading={index < 4 ? "eager" : "lazy"}
                      decoding="async"
                      className="product-card__img"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                    />
                    {discount > 0 && (
                      <span className="product-card__badge">
                        {discount}% OFF
                      </span>
                    )}
                  </div>

                  <div className="product-card__body">
                    <div className="product-card__top">
                      <span className="product-card__eta">
                        <Zap
                          size={11}
                          strokeWidth={0}
                          fill="currentColor"
                          aria-hidden="true"
                        />
                        10 MINS
                      </span>
                      {product.rating && (
                        <span className="product-card__rating">
                          <Star
                            size={11}
                            strokeWidth={0}
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          {product.rating}
                        </span>
                      )}
                    </div>

                    <h3 className="product-card__title" title={product.name}>
                      {product.name}
                    </h3>

                    <span className="product-card__category">
                      {product.unit || product.category}
                    </span>

                    <div className="product-card__footer">
                      <div className="product-card__prices">
                        <span className="product-card__price">
                          ₹{product.price}
                        </span>
                        {hasDiscount && (
                          <span className="product-card__old-price">
                            ₹{product.oldPrice}
                          </span>
                        )}
                      </div>

                      {quantity === 0 ? (
                        <button
                          type="button"
                          className={`product-card__btn ${
                            isAdded ? "is-added" : ""
                          }`}
                          onClick={(e) => handleAdd(product, e)}
                        >
                          {isAdded ? (
                            <>
                              ADDED
                              <Check
                                size={14}
                                strokeWidth={3}
                                aria-hidden="true"
                              />
                            </>
                          ) : (
                            "ADD"
                          )}
                        </button>
                      ) : (
                        <div
                          className="product-card__qty-box"
                          role="group"
                          aria-label={`Quantity controls for ${product.name}`}
                        >
                          <button
                            type="button"
                            className="product-card__qty-btn"
                            aria-label="Decrease quantity"
                            onClick={(e) => handleDecrement(productId, e)}
                          >
                            <Minus
                              size={14}
                              strokeWidth={2.8}
                              aria-hidden="true"
                            />
                          </button>
                          <span className="product-card__qty-val">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            className="product-card__qty-btn"
                            aria-label="Increase quantity"
                            onClick={(e) => handleIncrement(productId, e)}
                          >
                            <Plus
                              size={14}
                              strokeWidth={2.8}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {totalPages > 1 && (
          <nav className="pagination" aria-label="Product pagination">
            <button
              type="button"
              className="pagination__btn pagination__nav"
              disabled={safePage === 1}
              onClick={() => handlePageChange(safePage - 1)}
            >
              Prev
            </button>

            <div className="pagination__pages">
              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  aria-current={safePage === page ? "page" : undefined}
                  className={`pagination__btn ${
                    safePage === page ? "is-active" : ""
                  }`}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="pagination__btn pagination__nav"
              disabled={safePage === totalPages}
              onClick={() => handlePageChange(safePage + 1)}
            >
              Next
            </button>
          </nav>
        )}
      </div>
    </section>
  );
};

export default ProductGrid;