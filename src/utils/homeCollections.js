// Splits the catalogue into the "Trending" and "Favourites" shelves shown on the home page.
// Shelves are driven by the product `tag` set in the CRM; if nothing is tagged we fall back to a sensible split
// so the page never looks empty.
const TRENDING_TAGS = ['bestseller', 'best seller', 'viral', 'trending', 'new arrival'];
const FAVOURITE_TAGS = ['favourite', 'favorite', 'featured'];

const hasTag = (product, tags) => Boolean(product.tag) && tags.includes(String(product.tag).trim().toLowerCase());

export function getHomeCollections(products, { favouriteLimit = 8 } = {}) {
  let trending = products.filter((p) => hasTag(p, TRENDING_TAGS));
  let favourites = products.filter((p) => hasTag(p, FAVOURITE_TAGS));

  const without = (list, taken) => {
    const ids = new Set(taken.map((p) => p.id));
    return list.filter((p) => !ids.has(p.id));
  };

  if (!trending.length && !favourites.length) {
    favourites = products.slice(0, 4);
    trending = without(products, favourites);
  } else if (!favourites.length) {
    favourites = without(products, trending);
  } else if (!trending.length) {
    trending = without(products, favourites);
  }

  // Trim to whole rows of four so the grid never ends on an orphaned card.
  const limit = Math.min(favouriteLimit, favourites.length);
  const rows = limit >= 4 ? limit - (limit % 4) : limit;
  return { trending, favourites: favourites.slice(0, rows) };
}
