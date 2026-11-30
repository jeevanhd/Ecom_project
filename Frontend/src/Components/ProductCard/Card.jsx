import PropTypes from "prop-types";
import { ArrowUpRight, Plus, Star } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addProduct, categories, demoMode, money, session, shopError } from "../../shop";

export function AddToBag({ product, quantity = 1, compact = false }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function add() {
    if (!demoMode && !session()) {
      navigate("/login");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      await addProduct(product, quantity);
      setStatus("Added to bag");
    } catch (error) {
      setStatus(shopError(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={compact ? "quick-add" : "detail-add"}>
      <button type="button" className={compact ? "quick-button" : "shop-button"}
        onClick={add} disabled={busy || product.quantity < 1} aria-label={`Add ${product.title} to bag`}>
        <Plus size={18} />{!compact && (busy ? "Adding…" : product.quantity < 1 ? "Sold out" : "Add to bag")}
      </button>
      <span role="status">{status}</span>
    </div>
  );
}

export default function Card({ product }) {
  const details = `/product-details?id=${encodeURIComponent(product._id)}`;
  const discount = product.originalPrice > product.discountedPrice
    ? Math.round(100 * (1 - product.discountedPrice / product.originalPrice)) : 0;

  return (
    <article className="product-card">
      <Link to={details} className="product-image" aria-label={`View ${product.title}`}>
        {product.images?.[0] ? <img src={product.images[0]} alt={product.title} loading="lazy" /> : <span>Image unavailable</span>}
        {discount > 0 && <span className="discount">{discount}% off</span>}
        <span className="view-product"><ArrowUpRight size={18} /></span>
      </Link>
      <div className="product-meta"><span>{categories[product.category] || product.category}</span>{product.rating > 0 && <span><Star size={13} fill="currentColor" /> {product.rating}</span>}</div>
      <Link className="product-title" to={details}>{product.title}</Link>
      <div className="product-bottom">
        <p>{money(product.discountedPrice)} {discount > 0 && <del>{money(product.originalPrice)}</del>}</p>
        <AddToBag product={product} compact />
      </div>
    </article>
  );
}

const productType = PropTypes.shape({
  _id: PropTypes.string.isRequired, title: PropTypes.string.isRequired, quantity: PropTypes.number,
  category: PropTypes.string, rating: PropTypes.number, images: PropTypes.arrayOf(PropTypes.string),
  discountedPrice: PropTypes.number.isRequired, originalPrice: PropTypes.number,
});

Card.propTypes = { product: productType.isRequired };
AddToBag.propTypes = { product: productType.isRequired, quantity: PropTypes.number, compact: PropTypes.bool };
