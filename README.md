Live URL:  https://campuseats-2413672.web.app

Vendors 2-3 from 2410376 and 2415896

## Offline behaviour

| Request | Handled by | Strategy | Why |
|---|---|---|---|
| App shell (HTML, JS, CSS) | Precache | Precache | Saves the app files so the layout can open offline. |
| Page URLs (/, /vendor/:id) | navigateFallback | index.html | Loads the app shell so React Router can display the requested page offline. |
| /__/auth/ (Google sign-in) | Denylist | Network only | Sign-in needs the network and must not receive the cached app page. |
| Menu photos (links) | menu-images | CacheFirst | Reuses saved photos to reduce downloads and allow them to appear offline. |
| Firestore and Auth | Not the worker | Firestore offline cache in Week 11 | Firebase handles its own data and authentication requests. |