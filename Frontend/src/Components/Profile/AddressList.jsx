import PropTypes from "prop-types";
import { Link, useNavigate } from "react-router-dom";

export default function AddressList({ addresses }) {
  const navigate = useNavigate();
  if (!addresses.length) return <p>No saved addresses. Add one to continue.</p>;
  return <div className="order-list">
    {addresses.map((address) => <div className="purchase-summary" key={address._id}>
      <h2>{address.addressType || "Address"}</h2>
      <div>{address.address1}{address.address2 && `, ${address.address2}`}<br />{address.city}, {address.country} {address.zipCode}</div>
      <button className="shop-button" onClick={() => navigate("/order-confirmation", { state: { address } })}>Deliver here</button>
    </div>)}
    <Link className="text-link" to="/cart">Back to bag</Link>
  </div>;
}

AddressList.propTypes = { addresses: PropTypes.arrayOf(PropTypes.shape({
  _id: PropTypes.string.isRequired, address1: PropTypes.string, address2: PropTypes.string,
  city: PropTypes.string, country: PropTypes.string, zipCode: PropTypes.string, addressType: PropTypes.string,
})).isRequired };
