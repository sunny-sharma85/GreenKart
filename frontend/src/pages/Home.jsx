import { useEffect, useState } from "react";
import CategoryFilter from "../components/CategoryFilter";
import HeroSlider from "../components/Hero";
import ProductGrid from "../components/ProductsGrid";
import StatsBar from "../components/StatsBar";

const Home = ({
  searchQuery = "",
  selectedCategory: externalCategory = "All",
  onSelectCategory = () => {},
}) => {
  const [selectedCategory, setSelectedCategory] = useState(externalCategory || "All");

  useEffect(() => {
    setSelectedCategory(externalCategory || "All");
  }, [externalCategory]);

  useEffect(() => {
    if (searchQuery.trim() !== "") {
      setSelectedCategory("All");
      onSelectCategory("All");
    }
  }, [searchQuery, onSelectCategory]);

  const handleCategoryChange = (category) => {
    const nextCategory = category || "All";
    setSelectedCategory(nextCategory);
    onSelectCategory(nextCategory);
  };

  return (
    <main className="home-main">
      <HeroSlider />
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategoryChange}
      />
      <ProductGrid
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
      />
      <StatsBar />
    </main>
  );
};

export default Home;