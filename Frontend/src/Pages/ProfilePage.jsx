import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../apiBase";
import { auth, getProducts, shopError } from "../shop";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    axios.get(`${API}/user/user-data`, { ...auth(), signal: controller.signal })
      .then(async ({ data }) => {
        setProfile(data.data);
        if (data.data.role === "admin") setProducts(await getProducts(controller.signal));
      })
      .catch((failure) => { if (!controller.signal.aborted) setError(shopError(failure)); });
    return () => controller.abort();
  }, []);

  async function remove(url, onRemoved, params) {
    setBusy(true);
    setError("");
    try {
      await axios.delete(url, { ...auth(), params });
      onRemoved();
    } catch (failure) {
      setError(shopError(failure));
    } finally {
      setBusy(false);
    }
  }

  return <main className="shop-width shop-page">
    <h1>Your account</h1>
    <button className="text-link" onClick={() => { localStorage.removeItem("token"); navigate("/login"); }}>Sign out</button>
    {error && <p role="alert" className="shop-error">{error}</p>}
    {!profile && !error && <p role="status">Loading account…</p>}
    {profile && <div className="order-list">
      <section className="purchase-summary"><h2>{profile.Name}</h2><p>{profile.email}</p></section>
      <section className="purchase-summary">
        <h2>Saved addresses</h2>
        {profile.address.map((address) => <p key={address._id}>
          <span>{address.addressType} · {address.address1}, {address.city} {address.zipCode}</span>
          <button className="text-link" disabled={busy} onClick={() => remove(`${API}/user/user-data/${address._id}`,
            () => setProfile((current) => ({ ...current, address: current.address.filter((item) => item._id !== address._id) })))}>Remove</button>
        </p>)}
        <Link to="/add-address" className="shop-button">Add an address</Link>
      </section>
      {profile.role === "admin" && <section className="purchase-summary">
        <h2>Manage catalogue</h2>
        {products.map((product) => <p key={product._id}><span>{product.title}</span><span>
          <Link className="text-link mr-3" to={`/update-form/${product._id}`}>Edit</Link>
          <button className="text-link" disabled={busy} onClick={() => {
            if (window.confirm(`Remove ${product.title} from the catalogue?`)) {
              remove(`${API}/product/`, () => setProducts((current) => current.filter((item) => item._id !== product._id)), { id: product._id });
            }
          }}>Delete</button>
        </span></p>)}
        <Link to="/product-entry-page" className="shop-button">Add a product</Link>
      </section>}
    </div>}
  </main>;
}
