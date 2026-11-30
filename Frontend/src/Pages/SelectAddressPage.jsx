import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AddressList from "../Components/Profile/AddressList";
import { auth, shopError } from "../shop";
import API from "../apiBase";

export default function SelectAddressPage() {
  const [addresses, setAddresses] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    axios.get(`${API}/user/get-address`, { ...auth(), signal: controller.signal })
      .then(({ data }) => setAddresses(data.userInfo.address))
      .catch((failure) => { if (!controller.signal.aborted) setError(shopError(failure)); });
    return () => controller.abort();
  }, []);

  return <main className="shop-width shop-page">
    <h1>Choose a delivery address</h1>
    {error && <p className="shop-error" role="alert">{error}</p>}
    {!addresses && !error && <p role="status">Loading addresses…</p>}
    {addresses && <AddressList addresses={addresses} />}
    <Link className="text-link" to="/add-address" state={{ checkout: true }}>Add an address</Link>
  </main>;
}
