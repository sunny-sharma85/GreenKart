import { LayoutGrid, Headphones, Shirt, Apple, ShoppingBag } from "lucide-react";
import "../styles/CategoryFilter.css";

const DEFAULT_CATEGORIES = ["All", "Electronics", "Clothes", "Grocery"];

// Category name -> lucide icon (unknown category ke liye ShoppingBag fallback)
const CATEGORY_ICONS = {
  All: LayoutGrid,
  Electronics: Headphones,
  Clothes: Shirt,
  Grocery: Apple,
};

const CategoryFilter = ({
  categories = DEFAULT_CATEGORIES,
  selectedCategory = "All",
  onSelectCategory,
}) => {
  return (
    <section className="category-filter" aria-label="Search by category">
      <div className="category-filter__inner">
        <div className="category-filter__header">
          <span className="category-filter__eyebrow">CATEGORIES</span>
          <h2 className="category-filter__title">Search by Category</h2>
        </div>

        <div className="category-filter__buttons" role="group" aria-label="Product categories">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            const Icon = CATEGORY_ICONS[category] || ShoppingBag;

            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                className={`category-btn ${isActive ? "is-active" : ""}`}
                onClick={() => onSelectCategory && onSelectCategory(category)}
              >
                <span className="category-btn__icon">
                  <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span>{category}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryFilter;