# Worldwide Top 10 Leaderboard Setup (Free Tier)

Because **Rickshaw Racer BD** is hosted as a static site (GitHub Pages / `sakib.bond`), browser `LocalStorage` is strictly per-device. To share **one real Worldwide Top 10 leaderboard across ALL players and devices**, connect a free **Firebase Realtime Database** (zero backend server needed!).

## Quick 2-Minute Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a free project.
2. Open **Build → Realtime Database → Create Database** (pick **Singapore `asia-southeast1`** for fastest speed in Bangladesh).
3. In the **Rules** tab, paste these validation rules (keeps scores honest and bounded):

```json
{
  "rules": {
    "leaderboard": {
      ".indexOn": ["score"],
      ".read": true,
      ".write": true,
      "$entry": {
        ".validate": "newData.hasChildren(['name','district','score']) && newData.child('name').isString() && newData.child('name').val().length <= 22 && newData.child('district').isString() && newData.child('score').isNumber() && newData.child('score').val() > 0 && newData.child('score').val() < 500000"
      }
    }
  }
}
```

4. Copy your database URL (e.g. `https://rickshaw-racer-bd-default-rtdb.asia-southeast1.firebasedatabase.app`).
5. Open [`js/leaderboard.js`](js/leaderboard.js) and update `GLOBAL_API_CONFIG`:

```js
export const GLOBAL_API_CONFIG = {
  provider: 'firebase',
  firebaseUrl: 'https://YOUR-PROJECT-default-rtdb.asia-southeast1.firebasedatabase.app'
};
```

6. Save & push to GitHub Pages! The game automatically:
   - Fetches only the **Worldwide Top 10**.
   - Only writes new scores that beat the current **#10** ranker, and **deletes displaced `#11+` entries** so the database itself always holds only the exact 10 top rankers worldwide!
   - Displays **Driver Name + Bangladesh District (64 districts)** to every player worldwide.
   - Falls back gracefully to **Local Top 10** if a player is offline.

> **Note:** Until `GLOBAL_API_CONFIG.firebaseUrl` is set, the leaderboard stays honestly labeled as **Local Top 10** on each player's own device (never showing fake worldwide entries).
