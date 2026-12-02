import ProductGrid from './ProductGrid';
import SectionHead from './SectionHead';

// "You may also like" shelf — reuses the standard product card so it stays consistent with the rest of the shop.
export default function RecommendedProducts({ products, limit = 4 }) {
  return (
    <section className="section reco" aria-labelledby="reco-title">
      <SectionHead id="reco-title" title="You may also like" />
      {products.length === 0 ? (
        <p className="reco-empty">No other products to show right now. Please check back soon.</p>
      ) : (
        <ProductGrid products={products.slice(0, limit)} compact />
      )}
    </section>
  );
}
