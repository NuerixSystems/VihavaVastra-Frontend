
import { useMemo } from 'react';

import Carousel from '../components/Carousel';
import CategoryGrid from '../components/CategoryGrid';
import Hero from '../components/Hero';
import OfferBar from '../components/OfferBar';

import {
  FeaturedProducts,
  OurStory,
  WhyChooseUs,
} from '../components/HomeSections';

import ProductCard from '../components/ProductCard';
import SectionHead from '../components/SectionHead';

import { getProducts } from '../services/catalog';
import { getHomeCollections } from '../utils/homeCollections';

import './Home.css';

export default function Home() {
  const products = useMemo(() => getProducts(), []);

  const { trending, favourites } = useMemo(
    () => getHomeCollections(products),
    [products]
  );

  return (
    <>
      {/* Scrolling offer bar below navbar */}
      <OfferBar />

      {/* Hero section */}
      <Hero products={products} />

      {/* Categories */}
      <section
        id="categories"
        className="section home-section"
        aria-labelledby="categories-title"
      >
        <div className="container">
          <SectionHead
            id="categories-title"
            eyebrow="Collections"
            title="Shop by category"
            centered
          />

          <CategoryGrid />
        </div>
      </section>

      {/* Trending products */}
      {trending.length > 0 && (
        <section
          className="section home-section home-section--tint"
          aria-labelledby="trending-title"
        >
          <div className="container">
            <SectionHead
              id="trending-title"
              eyebrow="Most loved"
              title="Trending now"
              sub="Handpicked sarees our customers keep coming back to."
              to="/shop"
            />

            <Carousel
              label="trending sarees"
              className="rail"
            >
              {trending.map((product) => (
                <div className="rail-item" key={product.id}>
                  <ProductCard
                    product={product}
                    compact
                    linkImageToProduct
                  />
                </div>
              ))}
            </Carousel>
          </div>
        </section>
      )}

      <OurStory />

      <FeaturedProducts products={favourites} />

      <WhyChooseUs />
    </>
  );
}
