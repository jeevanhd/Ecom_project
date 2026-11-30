import { ArrowUpRight, Leaf, ShoppingBag, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { demoCartCount, demoMode, session } from "../../shop";

export default function Navbar() {
  const location = useLocation();
  const [count, setCount] = useState(demoCartCount);
  const signedIn = !demoMode && Boolean(session());
  useEffect(() => {
    const update = () => setCount(demoCartCount());
    window.addEventListener("shop:cart", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("shop:cart", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  useEffect(() => {
    if (location.hash === "#collection") document.getElementById("collection")?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location]);

  return (
    <header className="shop-header">
      <div className="shop-width nav-inner">
        <Link to="/" className="wordmark"><span><Leaf size={19} /></span>EcoMart</Link>
        <nav aria-label="Store navigation" className="shop-nav">
          <Link to="/#collection">Collection</Link>
          <NavLink to="/order-history">Orders</NavLink>
        </nav>
        <div className="nav-actions">
          {!demoMode && <Link to={signedIn ? "/profile" : "/login"} className="nav-account" aria-label={signedIn ? "Account" : "Sign in"}><UserRound size={18} /><span>{signedIn ? "Account" : "Sign in"}</span></Link>}
          <Link to="/cart" className="nav-bag" aria-label={demoMode ? `Bag, ${count} items` : "Bag"}><ShoppingBag size={17} /><span>Bag</span>{demoMode && <b>{count}</b>}</Link>
        </div>
      </div>
      {demoMode && <div className="demo-strip">Portfolio demo <span aria-hidden="true">·</span> Sample orders only <a href="https://github.com/jeevanhd/Ecom_project" aria-label="View project on GitHub"><ArrowUpRight size={14} /></a></div>}
    </header>
  );
}
