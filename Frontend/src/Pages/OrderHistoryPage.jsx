import axios from "axios";
import { ArrowRight, CheckCircle2, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import API from "../apiBase";
import { auth, demoMode, demoOrders, money, session, shopError } from "../shop";

export default function OrderHistoryPage() {
  const { state } = useLocation();
  const [orders, setOrders] = useState(() => demoMode ? demoOrders() : null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (demoMode || !session()) return;
    const controller = new AbortController();
    axios.get(`${API}/order/user-order-data`, { ...auth(), signal: controller.signal })
      .then(({ data }) => setOrders(data.orders))
      .catch((failure) => { if (!controller.signal.aborted) setError(shopError(failure)); });
    return () => controller.abort();
  }, []);

  async function cancel(id) {
    setBusy(true);
    setError("");
    try {
      await axios.patch(`${API}/order/cancel-order`, null, { ...auth(), params: { orderId: id } });
      setOrders((current) => current.map((order) => order.id === id ? { ...order, status: "Cancelled" } : order));
    } catch (failure) {
      setError(shopError(failure));
    } finally {
      setBusy(false);
    }
  }

  if (!demoMode && !session()) return <Navigate to="/login" replace />;
  return <main className="shop-width shop-page">
    <h1>Your orders</h1>
    {state?.orderPlaced && <p className="shop-success" role="status"><CheckCircle2 size={20} /> {demoMode ? "Demo order placed." : "Order placed."}</p>}
    {error && <p className="shop-error" role="alert">{error}</p>}
    {!orders && !error && <p role="status">Loading orders…</p>}
    {orders?.length === 0 && <div className="shop-empty"><Package size={29} /><h2>No orders yet</h2><Link className="shop-button" to="/#collection">Explore the collection <ArrowRight size={17} /></Link></div>}
    <div className="order-list">{orders?.map((order) => <article key={order.id} className="purchase-summary order-card">
      <header><div><h2>Order #{order.id}</h2>{order.date && <time dateTime={order.date}>{new Date(order.date).toLocaleDateString("en-IN", { dateStyle: "medium" })}</time>}</div><span>{demoMode ? "Demo order" : order.status}</span></header>
      {order.items.map(({ productId, quantity }, index) => <p key={`${productId._id}-${index}`}><span>{productId.title} × {quantity}</span><b>{money(productId.discountedPrice * quantity)}</b></p>)}
      <p className="summary-total"><span>Total</span><strong>{money(order.total)}</strong></p>
      {!demoMode && order.status === "Processing" && <button className="text-link" disabled={busy} onClick={() => cancel(order.id)}>Cancel order</button>}
    </article>)}</div>
  </main>;
}
