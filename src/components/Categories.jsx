import './Categories.css'
import { useContent } from '../context/ContentContext'
import CategoryCard from './CategoryCard'

export default function Categories() {
  const { categories, section } = useContent()
  if (section('categories').is_visible === false) return null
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
