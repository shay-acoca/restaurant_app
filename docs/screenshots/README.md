# Screenshots

Generated with Playwright, never edited:

```bash
npm --prefix frontend run build
npx --prefix frontend vite preview --port 4173 &
SCREENSHOT_URL=http://localhost:4173 npm run screenshots   # or the deployed URL
```

Output: `home`, `restaurants`, `restaurant`, `dish`, `login-demo`, `home-hebrew`, each as `-desktop.png` (1440×900) and `-mobile.png` (390×844 @2x).

Not captured yet for this version: the environment used for this round of work blocks the photo CDN (images.unsplash.com), and screenshots without photos would misrepresent the product.
