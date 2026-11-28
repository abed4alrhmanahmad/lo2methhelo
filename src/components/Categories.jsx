import './Categories.css'
import { categories } from '../data/content'
import CategoryCard from './CategoryCard'

export default function Categories() {
  return (
    <section className="categories-section" id="categories">
      <div className="container">
        <div className="categories-panel">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </div>
    </section>
  )
}
