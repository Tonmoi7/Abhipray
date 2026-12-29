import { ArrowRight } from 'lucide-react'
import { localImages } from '../lib/images'
import './CategorySection.css'

const categories = [
  {
    name: 'Mekhela Sador',
    description: 'Traditional two-piece drapes',
    image: localImages.mekhelaSador,
  },
  {
    name: 'Assamese Silk Sarees',
    description: 'Handwoven heirloom weaves',
    image: localImages.assameseSilkSarees,
  },
  {
    name: 'Pat Silk Collection',
    description: 'Lustrous ivory mulberry silk',
    image: localImages.patCollection,
  },
  {
    name: 'Muga Silk Collection',
    description: "Assam's GI-tagged golden silk",
    image: localImages.mugaCollection,
  },
  {
    name: 'Eri Silk Collection',
    description: 'Warm, breathable Ahimsa silk',
    image: localImages.eriSilk,
  },
  {
    name: 'Traditional Blouses',
    description: 'Tailored silk & motif borders',
    image: localImages.blouse,
  },
  {
    name: 'Ethnic Kurtis',
    description: 'Contemporary Assamese everyday wear',
    image: localImages.kurti,
  },
  {
    name: 'Traditional Accessories',
    description: 'Jonbiri, Dholbiri & woven stoles',
    image: localImages.accessory,
  },
]

function CategorySection() {
  return (
    <section className="category-section" id="categories">

      <div className="category-heading">
        <div>
          <span className="category-eyebrow">
            Curated Silks & Silhouettes
          </span>

          <h2>Shop by Category</h2>
        </div>

        <a href="#collections" className="view-collections">
          View All Collections
          <ArrowRight size={17} />
        </a>
      </div>

      <div className="category-grid">
        {categories.map((category) => (
          <a
            href="#collections"
            className="stitch-category-card"
            key={category.name}
          >
            <div className="stitch-category-image-wrapper">
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
              />
            </div>

            <div className="stitch-category-title">
              <h3>{category.name}</h3>
              <ArrowRight size={18} />
            </div>

            <p>{category.description}</p>
          </a>
        ))}
      </div>

    </section>
  )
}

export default CategorySection