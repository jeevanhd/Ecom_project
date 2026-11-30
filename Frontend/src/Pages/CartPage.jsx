import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { cartTotal, changeCart, demoMode, getCart, money, session, shopError } from "../shop";

export default function CartPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const allowed = demoMode || Boolean(session());

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    getCart().then((data) => { if (active) setItems(data); })
      .catch((failure) => { if (active) setError(shopError(failure)); });
    return () => { active = false; };
  }, [allowed]);

  async function update(id, quantity) {
    setBusy(true);
    setError("");
    try {
      await changeCart(id, quantity);
      setItems(await getCart());
    } catch (failure) {
      setError(shopError(failure));
    } finally {
      setBusy(false);
    }
  }

  if (!allowed) return <Navigate to="/login" replace />;
  return <main className="shop-width shop-page">
    <Link className="back-link" to="/#collection"><ArrowLeft size={17} /> Continue shopping</Link>
    <h1>Your bag</h1>
    {error && <p className="shop-error" role="alert">{error}</p>}
    {!items && !error && <p role="status">Loading bag…</p>}
    {items?.length === 0 && <div className="shop-empty"><ShoppingBag size={29} /><h2>Your bag is empty</h2><Link className="shop-button" to="/#collection">Shop the collection <ArrowRight size={17} /></Link></div>}
    {items?.length > 0 && <div className="purchase-grid">
      <ul className="line-items">
        {items.map(({ productId: item, quantity }) => <li key={item._id} className="line-item">
          {item.images?.[0] ? <img src={item.images[0]} alt="" /> : <span />}
          <div>
            <Link to={`/product-details?id=${encodeURIComponent(item._id)}`}>{item.title}</Link>
            <p>{money(item.discountedPrice)} each</p>
            <div className="line-actions">
              <div className="stepper">
                <button disabled={busy || quantity <= 1} onClick={() => update(item._id, quantity - 1)} aria-label={`Decrease ${item.title} quantity`}><Minus size={15} /></button>
                <span aria-label="Quantity">{quantity}</span>
                <button disabled={busy || quantity >= item.quantity} onClick={() => update(item._id, quantity + 1)} aria-label={`Increase ${item.title} quantity`}><Plus size={15} /></button>
              </div>
              <button className="text-link" disabled={busy} onClick={() => update(item._id, 0)}>Remove</button>
            </div>
          </div>
          <b>{money(item.discountedPrice * quantity)}</b>
        </li>)}
      </ul>
      <aside className="purchase-summary">
        <h2>Order summary</h2>
        <p><span>Subtotal</span><strong>{money(cartTotal(items))}</strong></p>
        <Link className="shop-button" to={demoMode ? "/order-confirmation" : "/select-address"}>Checkout <ArrowRight size={17} /></Link>
      </aside>
    </div>}
  </main>;
}
