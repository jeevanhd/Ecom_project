import PropTypes from "prop-types";
import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API from "../apiBase";
import { auth, categories, getProduct, shopError } from "../shop";

const fields = [
  ["title", "Product name"], ["description", "Description"],
  ["originalPrice", "Original price (₹)", "0.01", "0.01"],
  ["discountedPrice", "Selling price (₹)", "0.01", "0.01"],
  ["quantity", "Stock quantity", "0", "1"],
  ["rating", "Rating", "0", "0.1", "5"],
];

function ProductForm({ id }) {
  const [product, setProduct] = useState(id ? null : {});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    getProduct(id, controller.signal).then(setProduct)
      .catch((failure) => { if (!controller.signal.aborted) setError(shopError(failure)); });
    return () => controller.abort();
  }, [id]);

  async function save(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.get("files")?.size) data.delete("files");
    setBusy(true);
    setError("");
    try {
      const { data: response } = id
        ? await axios.put(`${API}/product/update-product`, data, { ...auth(), params: { id } })
        : await axios.post(`${API}/product/create-product`, data, auth());
      navigate(`/product-details?id=${response.id}`);
    } catch (failure) {
      setError(shopError(failure));
      setBusy(false);
    }
  }

  return <main className="shop-width shop-page">
    <h1>{id ? "Edit product" : "Add a product"}</h1>
    {error && <p className="shop-error" role="alert">{error}</p>}
    {product ? <form className="purchase-summary address-form" onSubmit={save}>
      {fields.map(([name, label, min, step, max]) => <label key={name}>{label}
        {name === "description" ? <textarea name={name} required maxLength={3000} defaultValue={product[name]} />
          : <input name={name} required type={min ? "number" : "text"} min={min} max={max} step={step} maxLength={min ? undefined : 120} defaultValue={product[name] ?? (name === "rating" ? 0 : undefined)} />}
      </label>)}
      <label>Category<select name="category" defaultValue={product.category || "male"}>
        {Object.entries(categories).filter(([value]) => value !== "all").map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label>{id ? "Replace images (optional)" : "Product images (optional)"}<input type="file" name="files" multiple accept="image/jpeg,image/png,image/webp" /></label>
      <button className="shop-button" disabled={busy}>{busy ? "Saving…" : "Save product"}</button>
      <Link className="text-link" to="/profile">Back to account</Link>
    </form> : !error && <p role="status">Loading product…</p>}
  </main>;
}

export default function ProductEntryPage() {
  const { id } = useParams();
  return <ProductForm key={id || "new"} id={id} />;
}

ProductForm.propTypes = { id: PropTypes.string };
