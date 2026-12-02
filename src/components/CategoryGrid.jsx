import { getCategories } from '../services/catalog';
import CategoryCard from './CategoryCard';
import Carousel from './Carousel';

export default function CategoryGrid({ categories = getCategories() }) {
  if (!categories.length) return null;
  return (
    <Carousel label="categories" className="category-rail">
      {categories.map((category) => <CategoryCard key={category.slug} category={category} />)}
    </Carousel>
  );
}
