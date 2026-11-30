# EcoMart

EcoMart is a fashion storefront that demonstrates the path from browsing a collection to placing and reviewing an order. The React storefront runs as a standalone portfolio demo or connects to an Express and MongoDB API for account-based shopping.

![EcoMart storefront with the collection and product filters](docs/storefront.jpg)

## Try the portfolio demo

Use Node.js 22 or newer.

```bash
cd Frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Explore the collection, search or filter it, open a product, choose a quantity, and place a demo order. The sample catalogue ships with the app. Your bag and sample orders are saved in your browser. Demo checkout uses a sample address and collects no payment or personal details.

To host the demo, build from `Frontend` with `npm run build` and publish `dist`. Configure the host to serve `index.html` for client-side routes such as `/cart`. Serve the app at the root of its own domain or subdomain.

## Run the API-backed store

1. Use a MongoDB replica set or an Atlas cluster. Checkout uses transactions for inventory, order creation and bag updates.
2. Copy `Backend/.env.example` to `Backend/.env`. Set `DB_URL` and generate a fresh `SECRET_KEY` with `openssl rand -hex 32`. Set `FRONTEND_ORIGIN` if you use a different browser origin.
3. In a terminal, start the API from `Backend`.

   ```bash
   npm ci
   npm run add-products
   npm start
   ```

4. In another terminal, start the storefront from `Frontend`.

   ```bash
   npm ci
   VITE_STORE_MODE=api npm run dev
   ```

   The storefront defaults to an API at `http://localhost:8080`. Set `VITE_API_URL` to use a different API origin.

For a disposable local replica set, run:

```bash
docker run -d --name ecomart-mongo -p 127.0.0.1:27017:27017 mongo:7 --replSet rs0 --bind_ip_all
docker exec ecomart-mongo mongosh --quiet --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"localhost:27017"}]})'
```

Wait for the replica set to elect a primary before starting the API. The example `DB_URL` targets this replica set. With an externally reachable MongoDB replica set, the root Compose file can build both services using `DB_URL` and `SECRET_KEY` from the environment or a root `.env`. For the demo alone, use `docker compose -f docker-compose.frontend.yml up --build`.

### API behavior

- Customers can register, sign in, manage addresses, change bag quantities, and place or cancel cash-on-delivery orders.
- Checkout uses server-side catalogue prices and verifies the reviewed quantities, stock and saved address. A transaction records the order, decrements stock and removes the purchased lines. Cancelling a processing order restores stock.
- Catalogue management appears under **Account** for users with `role: "admin"`. Set that role directly in your own database after registering an administrator. Set the optional Cloudinary values in `Backend/.env` to enable product image uploads.
- `GET /health` reports database readiness. API authorization uses time-limited JWTs.
- Online payments are disabled. The API-backed checkout uses cash on delivery.

### Verify locally

Run `npm run lint` and `npm run build` from `Frontend`. In the demo, confirm that an order survives a reload and clears the bag. In API mode, create an account, save an address, place an order, then cancel it and confirm inventory returns to its previous value.

## Résumé bullet

> Built EcoMart, a responsive React and Express e-commerce storefront with searchable product listings, persistent shopping bags, and MongoDB transactions for inventory and order management. Added a standalone demo so reviewers can complete checkout without credentials.

Sample photography from [Unsplash](https://unsplash.com/). Product listings and rating values in demo mode are illustrative.
