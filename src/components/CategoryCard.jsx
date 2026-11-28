import { Link } from 'react-router-dom'
import { ChevronLeft } from './Icons'

export default function CategoryCard({ category }) {
  return (
    <Link to={`/products?category=${category.id}`} className="category-card">
      <div className="category-img">
        <img src={category.image} alt={category.name} loading="lazy" />
      </div>
      <div className="category-foot">
        <span className="category-arrow" aria-hidden="true">
          <ChevronLeft size={16} />
        </span>
        <span className="category-name">{category.name}</span>
      </div>
    </Link>
  )
}
