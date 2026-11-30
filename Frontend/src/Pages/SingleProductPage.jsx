import PropTypes from "prop-types";
import { ArrowLeft, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AddToBag } from "../Components/ProductCard/Card";
import { categories, getProduct, money, shopError } from "../shop";

function ProductDetails({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [image, setImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    getProduct(id, controller.signal).then(setProduct).catch((failure) => {
      if (!controller.signal.aborted) setError(shopError(failure));
    });
    return () => controller.abort();
  }, [id]);

  if (error) return <p role="alert" className="shop-empty">{error}</p>;
  if (!product) return <p role="status" className="shop-empty">Loading product…</p>;
  return (
    <article className="detail-grid">
      <div>
        <div className="detail-photo">{product.images?.[image] ? <img src={product.images[image]} alt={product.title} /> : "Image unavailable"}</div>
        {product.images?.length > 1 && <div className="thumbnails">{product.images.map((url, index) =>
          <button key={`${index}-${url}`} aria-pressed={index === image} aria-label={`Show image ${index + 1}`} onClick={() => setImage(index)}><img src={url} alt="" /></button>)}</div>}
      </div>
      <div className="detail-info">
        <p className="eyebrow"><span /> {categories[product.category] || product.category}</p>
        <h1>{product.title}</h1>
        {product.rating > 0 && <p className="detail-rating"><Star size={16} fill="currentColor" /> {product.rating} / 5</p>}
        <p className="detail-price">{money(product.discountedPrice)} {product.originalPrice > product.discountedPrice && <del>{money(product.originalPrice)}</del>}</p>
        <p className="detail-description">{product.description}</p>
        {product.quantity > 0 && <label className="quantity-label">Quantity <select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>
          {Array.from({ length: Math.min(product.quantity, 10) }, (_, index) => <option key={index + 1}>{index + 1}</option>)}
        </select></label>}
        <AddToBag product={product} quantity={quantity} />
        <Link className="text-link" to="/cart">View bag</Link>
      </div>
    </article>
  );
}

export default function SingleProductPage() {
  const [params] = useSearchParams();
  const id = params.get("id");
  return <main className="shop-width shop-page">
    <Link className="back-link" to="/#collection"><ArrowLeft size={17} /> Back to collection</Link>
    {id ? <ProductDetails key={id} id={id} /> : <p className="shop-empty">Choose a product from the collection.</p>}
  </main>;
}

ProductDetails.propTypes = { id: PropTypes.string.isRequired };
