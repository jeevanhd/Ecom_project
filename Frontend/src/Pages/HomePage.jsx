import { ArrowDown, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import Card from "../Components/ProductCard/Card";
import { categories, getProducts } from "../shop";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    const controller = new AbortController();
    getProducts(controller.signal).then((items) => {
      if (controller.signal.aborted) return;
      setProducts(items);
      setStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("error");
    });
    return () => controller.abort();
  }, [attempt]);

  const search = query.trim().toLowerCase();
  const visible = products.filter((item) => (
    (category === "all" || item.category === category)
    && `${item.title} ${item.description || ""}`.toLowerCase().includes(search)
  ));
  if (sort === "price-low") visible.sort((a, b) => a.discountedPrice - b.discountedPrice);
  if (sort === "price-high") visible.sort((a, b) => b.discountedPrice - a.discountedPrice);
  if (sort === "rating") visible.sort((a, b) => b.rating - a.rating);

  function reset() {
    setCategory("all");
    setQuery("");
    setSort("featured");
  }

  return (
    <main className="shop-width">
      <section className="shop-hero">
        <div className="hero-copy">
          <p className="eyebrow"><span /> The everyday edit</p>
          <h1>Get dressed.<br /><em>Go anywhere.</em></h1>
          <p className="hero-description">Easy layers, everyday essentials, and pieces you’ll reach for on repeat.</p>
          <a className="shop-button" href="#collection">Explore the collection <ArrowDown size={17} /></a>
        </div>
        <img src="/photos/hero.jpg" alt="Streetwear editorial with layered everyday outfits" fetchPriority="high" />
      </section>
      <section id="collection" className="collection">
        <div className="collection-heading">
          <div><p className="eyebrow"><span /> The shop</p><h2>Find your favourites</h2></div>
          <label className="catalog-search"><Search size={18} /><input type="search" aria-label="Search products" placeholder="Search the collection" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        </div>
        <div className="catalog-toolbar">
          <div className="category-list" role="group" aria-label="Product category">
            {Object.entries(categories).map(([value, label]) => <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>{label}</button>)}
          </div>
          <label className="catalog-sort"><SlidersHorizontal size={16} /><select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="featured">Featured</option><option value="price-low">Price low to high</option><option value="price-high">Price high to low</option><option value="rating">Top rated</option>
          </select></label>
        </div>
        {status === "loading" && <p className="shop-empty" role="status">Loading products…</p>}
        {status === "error" && <div className="shop-empty" role="alert"><p>The collection couldn’t load.</p><button className="shop-button" onClick={() => { setStatus("loading"); setAttempt(attempt + 1); }}>Try again</button></div>}
        {status === "ready" && <>
          <p className="result-count" role="status">{visible.length} {visible.length === 1 ? "product" : "products"}</p>
          {visible.length ? <div className="product-grid">{visible.map((product) => <Card key={product._id} product={product} />)}</div>
            : <div className="shop-empty"><p>{search || category !== "all" ? "No products match your filters." : "The collection is empty."}</p>{(search || category !== "all") && <button className="shop-button" onClick={reset}>Clear filters</button>}</div>}
        </>}
      </section>
    </main>
  );
}
