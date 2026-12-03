import "../styles/CategoryFilter.css";

const DEFAULT_CATEGORIES = ["All", "Electronics", "Clothes", "Grocery"];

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
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                className={`category-btn ${isActive ? "is-active" : ""}`}
                onClick={() => onSelectCategory && onSelectCategory(category)}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryFilter;