import PropTypes from "prop-types";
import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../apiBase";
import { shopError } from "../../shop";

export default function AccountForm({ signup = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setBusy(true);
    try {
      const { data } = await axios.post(`${API}/user/${signup ? "signup" : "login"}`, input);
      if (signup) navigate("/login", { replace: true });
      else {
        localStorage.setItem("token", data.token);
        navigate("/", { replace: true });
      }
    } catch (failure) {
      setError(shopError(failure));
      setBusy(false);
    }
  }

  return <main className="shop-width shop-page">
    <h1>{signup ? "Create an account" : "Sign in"}</h1>
    <form className="purchase-summary address-form" onSubmit={submit}>
      {signup && <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      <label>Password<input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : undefined} required /></label>
      {error && <p className="shop-error" role="alert">{error}</p>}
      <button className="shop-button" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}</button>
      <Link className="text-link" to={signup ? "/login" : "/signup"}>{signup ? "Already have an account? Sign in" : "Create an account"}</Link>
    </form>
  </main>;
}

AccountForm.propTypes = { signup: PropTypes.bool };
