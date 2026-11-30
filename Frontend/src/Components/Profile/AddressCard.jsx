import axios from "axios";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../../apiBase";
import { auth, shopError } from "../../shop";

const fields = [
  ["address1", "Address line 1", "address-line1"],
  ["address2", "Address line 2", "address-line2"],
  ["city", "City", "address-level2"],
  ["country", "Country", "country-name"],
  ["zipCode", "Postal code", "postal-code"],
];

export default function AddressCard() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const back = useLocation().state?.checkout ? "/select-address" : "/profile";

  async function submit(event) {
    event.preventDefault();
    const address = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setBusy(true);
    try {
      await axios.post(`${API}/user/add-address`, address, auth());
      navigate(back);
    } catch (failure) {
      setError(shopError(failure));
      setBusy(false);
    }
  }

  return <main className="shop-width shop-page">
    <h1>Add an address</h1>
    <form className="purchase-summary address-form" onSubmit={submit}>
      {fields.map(([name, label, autoComplete]) => <label key={name}>{label}<input name={name} autoComplete={autoComplete} required={name !== "address2"} inputMode={name === "zipCode" ? "numeric" : undefined} pattern={name === "zipCode" ? "[0-9]{4,10}" : undefined} /></label>)}
      <label>Address type<select name="addressType"><option>Home</option><option>Work</option></select></label>
      {error && <p className="shop-error" role="alert">{error}</p>}
      <button className="shop-button" disabled={busy}>Save address</button>
      <Link className="text-link" to={back}>Cancel</Link>
    </form>
  </main>;
}
