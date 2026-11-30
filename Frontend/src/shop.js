import axios from "axios";
import API from "./apiBase";

export const demoMode = import.meta.env.VITE_STORE_MODE !== "api";
export const money = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0,
}).format;

const catalog = [
  ["jacket", "The Weekend Jacket", "male", 2499, 3299, 4.8, "An easy layer for cooler mornings and late evenings."],
  ["knit", "The Graphic Tee", "female", 1499, 1899, 4.7, "A relaxed graphic tee made for easy layering."],
  ["shoes", "Daybreak Sneakers", "male", 3199, 3999, 4.9, "A low-top pair with a cushioned sole, made for everyday wear."],
  ["bag", "The City Carryall", "female", 2199, 2799, 4.7, "A structured carryall for your everyday essentials."],
  ["tee", "The Classic Tee", "male", 849, 1099, 4.6, "A soft crew neck with an easy, straight fit."],
  ["kids", "Little Explorer Edit", "kids", 1199, 1499, 4.8, "An easy everyday pick for little explorers."],
].map(([id, title, category, discountedPrice, originalPrice, rating, description]) => ({
  _id: id, title, category, discountedPrice, originalPrice, rating, description,
  images: [`/photos/${id}.jpg`], quantity: 12,
}));

export const categories = { all: "Shop all", female: "Women", male: "Men", kids: "Kids" };

export const session = () => localStorage.getItem("token");
export const auth = () => ({ headers: { Authorization: `Bearer ${session()}` } });
export const shopError = (error) => error.response?.data?.message || error.message;

const storageKey = "ecomart-demo";
function readDemo() {
  try {
    const state = JSON.parse(localStorage.getItem(storageKey));
    if (state?.cart && typeof state.cart === "object" && !Array.isArray(state.cart)
      && Array.isArray(state.orders)) return state;
  } catch {
    // A corrupt or outdated demo session can start over.
  }
  return { cart: {}, orders: [] };
}

function saveDemo(state) {
  localStorage.setItem(storageKey, JSON.stringify(state));
  window.dispatchEvent(new Event("shop:cart"));
}

export async function getProducts(signal) {
  if (demoMode) return catalog;
  return (await axios.get(`${API}/product/get-products`, { signal })).data.data;
}

export async function getProduct(id, signal) {
  if (demoMode) {
    const product = catalog.find((item) => item._id === id);
    if (!product) throw new Error("This product could not be found.");
    return product;
  }
  return (await axios.get(`${API}/product/get-single`, { params: { id }, signal })).data.data;
}

export async function addProduct(product, quantity = 1) {
  if (demoMode) {
    const state = readDemo();
    const nextQuantity = (state.cart[product._id] || 0) + quantity;
    if (nextQuantity > product.quantity) throw new Error("You’ve reached the available quantity.");
    state.cart[product._id] = nextQuantity;
    saveDemo(state);
    return;
  }
  await axios.post(`${API}/cart/add-to-cart`, { productId: product._id, quantity }, auth());
}

function demoCart(cart) {
  return catalog.filter((product) => cart[product._id] > 0)
    .map((product) => ({ _id: product._id, productId: product, quantity: cart[product._id] }));
}

export async function getCart() {
  if (demoMode) return demoCart(readDemo().cart);
  const { data } = await axios.get(`${API}/cart/get-user-cart-data`, auth());
  return data.cartData.filter((item) => item.productId);
}

export async function changeCart(id, quantity) {
  if (demoMode) {
    const state = readDemo();
    if (quantity === 0) delete state.cart[id];
    else state.cart[id] = quantity;
    saveDemo(state);
    return;
  }
  if (quantity === 0) {
    await axios.delete(`${API}/cart/delete-from-cart`, { ...auth(), params: { id } });
    return;
  }
  await axios.patch(`${API}/cart/quantity`, { productId: id, quantity }, auth());
}

export const cartTotal = (items) => items.reduce(
  (total, item) => total + item.quantity * item.productId.discountedPrice, 0
);

export function placeDemoOrder() {
  if (!demoMode) throw new Error("Demo checkout is unavailable.");
  const state = readDemo();
  const items = demoCart(state.cart);
  if (!items.length) throw new Error("Your bag is empty.");
  const order = { id: Date.now().toString(36).toUpperCase(), date: new Date().toISOString(), items, total: cartTotal(items) };
  saveDemo({ cart: {}, orders: [order, ...state.orders] });
  return order;
}

export const demoOrders = () => readDemo().orders;
export const demoCartCount = () => demoCart(readDemo().cart).reduce((count, item) => count + item.quantity, 0);
