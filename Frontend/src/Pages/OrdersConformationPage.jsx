import axios from "axios";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import API from "../apiBase";
import { auth, cartTotal, demoMode, getCart, money, placeDemoOrder, session, shopError } from "../shop";

export default function OrderConfirmation() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const address = useLocation().state?.address;
  const allowed = demoMode || Boolean(session() && address?._id);

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    getCart().then((data) => { if (active) setItems(data); })
      .catch((failure) => { if (active) setError(shopError(failure)); });
    return () => { active = false; };
  }, [allowed]);

  async function placeOrder() {
    setBusy(true);
    setError("");
    try {
      if (demoMode) placeDemoOrder();
      else await axios.post(`${API}/order/confirm-order`, {
        addressId: address._id,
        items: items.map(({ _id, quantity, productId }) => ({ id: _id, quantity, price: productId.discountedPrice })),
      }, auth());
      navigate("/order-history", { replace: true, state: { orderPlaced: true } });
    } catch (failure) {
      setError(shopError(failure));
      setBusy(false);
    }
  }

  if (!allowed) return <Navigate to={session() ? "/select-address" : "/login"} replace />;
  return <main className="shop-width shop-page">
    <Link className="back-link" to="/cart"><ArrowLeft size={17} /> Back to bag</Link>
    <h1>Review your order</h1>
    {error && <p className="shop-error" role="alert">{error}</p>}
    {!items && !error && <p role="status">Loading order summary…</p>}
    {items?.length === 0 && <div className="shop-empty">Your bag is empty. <Link className="text-link" to="/#collection">Explore the collection</Link></div>}
    {items?.length > 0 && <div className="purchase-grid">
      <section className="purchase-summary">
        <h2>{demoMode ? "Sample delivery" : "Shipping address"}</h2>
        {demoMode ? <div>Demo Customer<br />12 Market Lane<br />Bengaluru, India 560001</div>
          : <div>{address.address1}<br />{address.address2 && <>{address.address2}<br /></>}{address.city}, {address.country} {address.zipCode}</div>}
        <div className="checkout-note">{demoMode ? "This is a sample order. No payment or personal information is required." : "Payment method: cash on delivery."}</div>
      </section>
      <aside className="purchase-summary">
        <h2>Order summary</h2>
        {items.map(({ _id, productId, quantity }) => <p key={_id}><span>{productId.title} × {quantity}</span><b>{money(productId.discountedPrice * quantity)}</b></p>)}
        <p className="summary-total"><span>Total</span><strong>{money(cartTotal(items))}</strong></p>
        <button className="shop-button" disabled={busy} onClick={placeOrder}>{busy ? "Placing order…" : demoMode ? "Place demo order" : "Place order"}<ArrowRight size={17} /></button>
      </aside>
    </div>}
  </main>;
}
