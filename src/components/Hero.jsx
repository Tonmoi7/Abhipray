import './Hero.css'
import { localImages } from '../lib/images'

function Hero() {
  return (
    <section className="stitch-hero" id="home">
      <img
        className="stitch-hero-image"
        src={localImages.hero}
        alt="Assamese woman wearing a traditional golden Muga silk Mekhela Sador"
      />

      <div className="stitch-hero-overlay"></div>

      <div className="stitch-hero-content">
        <span className="stitch-hero-label">
          The Elegance of Assam, Woven with Love
        </span>

        <h1>Tradition Woven Into Elegance.</h1>

        <p>
          Discover the timeless beauty of Assamese handloom and ethnic fashion.
        </p>

        <div className="stitch-hero-buttons">
          <a href="#collections" className="hero-primary-btn">
            Explore Collection
          </a>

          <a href="#categories" className="hero-secondary-btn">
            Shop Now
          </a>
        </div>
      </div>
    </section>
  )
}

export default Hero
