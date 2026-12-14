# FoodGram

FoodGram is a React and Vite frontend for the existing Express API. It supports
diner accounts, food-partner accounts, a vertical food-video feed, and a partner
studio for publishing and managing posts.

## Run locally

1. Start MongoDB. The backend connects to `mongodb://localhost:27017/foodgram`.
2. Configure `JWT_SECRET`, `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, and
   `IMAGEKIT_URL_ENDPOINT` in `backend/.env`. Keep ImageKit credentials on the
   backend only.
3. Start the API:

   ```sh
   cd backend
   npm install
   node server.js
   ```

4. In another terminal, start the frontend:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

Vite proxies `/api` requests to `http://localhost:3000`, so the API cookie is
available to the frontend without exposing a token to JavaScript.

## API usage

- `POST /api/auth/user/register` accepts `fullname`, `email`, and `password`.
- `POST /api/auth/foodpartner/register` accepts `name`, `email`, and `password`.
- Each account type has matching `/login`, `/logout`, and `/session` routes.
- `GET /api/food` returns the authenticated diner's feed with partner names.
- Food partners use `POST /api/food` with multipart fields `name`,
  `description`, and `video`.
- Food partners use `GET /api/food/mine` and `DELETE /api/food/:id` to manage
  their own posts.

For production, serve the frontend and API on the same origin or configure a
reverse proxy to forward `/api` to the backend.
