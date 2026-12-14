import { Link } from 'react-router-dom';
import SafeImage from './SafeImage';
import './CategoryCard.css';

// Arch-framed category tile (a nod to temple doorways, echoed in the hero).
export default function CategoryCard({ category }) {
  return (
    <Link to={`/category/${category.slug}`} className="category-card">
      <span className="category-card-frame">
        <SafeImage src={category.image} alt="" label={category.name} className="category-card-img" loading="lazy" />
      </span>
      <span className="category-card-name">{category.name}</span>
    </Link>
  );
}
