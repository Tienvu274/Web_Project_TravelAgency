# Data model and interfaces (T05)

Proposal by Simo — to be validated by the team before coding (Tony: storage + seed data + stores).
All data is stored in `localStorage` as JSON arrays. Ids are strings (`crypto.randomUUID()` or a short prefix + timestamp). Dates are ISO strings (`"2026-12-20"`, `"2026-11-24T10:00:00Z"`). Amounts are in euros, rounded to 2 decimals.

## localStorage keys

| Key | Content | Owner |
|---|---|---|
| `ta_packages` | `Package[]` | Mathurin (CRUD), Kirolos (display) |
| `ta_bookings` | `Booking[]` | Simo (create, cancel), Mathurin (status) |
| `ta_users` | `User[]` | Tony (auth), Simo (profile), Mathurin (management) |
| `ta_reviews` | `Review[]` | Kirolos |
| `ta_promos` | `PromoCode[]` | Simo |
| `ta_session` | `{ userId }` or absent | Tony |

## Package

```js
{
  id: "pkg_001",
  title: "Discover Lisbon",
  destination: "Lisbon",
  country: "Portugal",
  category: "city",            // "city" | "beach" | "mountain" | "adventure" | "culture"
  description: "…",
  images: ["https://…"],       // first image = cover
  durationDays: 5,
  pricePerAdult: 690,          // €
  childDiscount: 0.3,          // children pay 70 % of the adult price
  departures: [                // available departure dates
    { date: "2026-12-20", seats: 20 }
  ],
  options: [                   // extras chosen during the booking
    { id: "opt_insurance", label: "Travel insurance", price: 35, perPerson: true },
    { id: "opt_transfer", label: "Airport transfer", price: 50, perPerson: false }
  ],
  featured: true,
  active: true,                // false = hidden from customers (admin "delete" = deactivate)
  createdAt: "2026-11-24T10:00:00Z"
}
```

## Booking

```js
{
  id: "bkg_001",
  reference: "TA-2026-0001",    // shown to the customer and on the invoice
  userId: "usr_002",
  packageId: "pkg_001",
  departureDate: "2026-12-20",
  travelers: { adults: 2, children: 1 },
  travelerNames: ["Alice Martin", "Bob Martin", "Léo Martin"],
  optionIds: ["opt_insurance"],
  promoCode: "WINTER10",        // or null
  price: {                      // computed by pricing.js, frozen at booking time
    base: 1863,                 // adults + children
    options: 105,
    discount: 196.8,
    total: 1771.2
  },
  status: "confirmed",          // "pending" | "confirmed" | "cancelled" | "completed"
  payment: { method: "card", last4: "4242", paidAt: "2026-11-24T10:05:00Z" },   // simulated, never the full card number
  refund: null,                 // { amount, rate, date } when cancelled
  createdAt: "2026-11-24T10:05:00Z",
  cancelledAt: null
}
```

## User

```js
{
  id: "usr_002",
  role: "customer",             // "customer" | "admin"
  firstName: "Alice",
  lastName: "Martin",
  email: "alice@example.com",   // unique, used to log in
  password: "…",                // demo only (localStorage), hashed by Tony's auth service
  phone: "+33 6 00 00 00 00",
  wishlist: ["pkg_003"],        // package ids (Kirolos)
  active: true,                 // false = blocked by the admin
  createdAt: "2026-11-24T09:00:00Z"
}
```

## Review

```js
{
  id: "rev_001",
  packageId: "pkg_001",
  userId: "usr_002",
  bookingId: "bkg_001",         // only customers with a completed booking can review
  rating: 4,                    // 1..5
  comment: "Great trip",
  createdAt: "2026-12-26T18:00:00Z"
}
```

## PromoCode

```js
{
  code: "WINTER10",             // stored in upper case
  type: "percent",              // "percent" | "fixed"
  value: 10,                    // 10 % or 10 €
  minTotal: 500,                // minimum amount before discount
  validUntil: "2027-01-31",
  active: true
}
```

## Business rules (Simo)

- **Price** = adults × pricePerAdult + children × pricePerAdult × (1 − childDiscount) + options (× number of travelers when `perPerson`) − promo discount. Rounded to 2 decimals, never negative.
- **Seats**: a booking is refused if `adults + children` > seats left on that departure (seats − travelers of non-cancelled bookings).
- **Booking limits**: 1 to 9 travelers, at least 1 adult, departure date in the future.
- **Cancellation** by the customer (status `confirmed` or `pending` only):
  - more than 30 days before departure: 100 % refund;
  - 7 to 30 days: 50 % refund;
  - less than 7 days: no refund (cancellation still possible).
- **Completed**: a booking whose departure date + duration is in the past is displayed as `completed`.

## Interfaces between parts

| Function / store | File | Owner | Used by |
|---|---|---|---|
| `load(key)`, `save(key, data)` | `src/services/storage.js` | Tony | everybody |
| `useAuthStore()` → `currentUser`, `isAdmin`, `login()`, `logout()` | `src/stores/auth.js` | Tony | everybody |
| `usePackageStore()` → `packages`, `getById(id)`, CRUD | `src/stores/packages.js` | Tony (skeleton), Mathurin | Kirolos, Simo |
| `useBookingStore()` → `bookings`, `myBookings`, `create(booking)`, `cancel(id)`, `setStatus(id, status)` | `src/stores/bookings.js` | Tony (skeleton), Simo | Mathurin (admin) |
| `computePrice(pkg, travelers, optionIds, promo)` → `{ base, options, discount, total }` | `src/utils/pricing.js` | Simo | booking, invoice, admin |
| `validatePromo(code, total, promos, today)` → `{ ok, promo, error }` | `src/utils/pricing.js` | Simo | booking |
| `refundFor(booking, pkg, today)` → `{ rate, amount }` | `src/utils/pricing.js` | Simo | my bookings, admin |
| `validateTravelers()`, `validateCard()`, `validateEmail()` | `src/utils/validators.js` | Simo | booking, profile, auth |

## Routes (proposal)

| Path | Page | Guard | Owner |
|---|---|---|---|
| `/` | Home | – | Kirolos |
| `/packages`, `/packages/:id` | Catalogue, detail | – | Kirolos |
| `/book/:packageId` | Booking steps | requiresAuth | Simo |
| `/booking/:id/confirmation` | Confirmation | requiresAuth | Simo |
| `/my-bookings`, `/my-bookings/:id` | My bookings, detail + invoice | requiresAuth | Simo |
| `/profile` | Profile | requiresAuth | Simo |
| `/login`, `/register` | Auth | – | Tony |
| `/admin/...` | Admin portal | requiresAdmin | Mathurin |

## Current seed data

### Packages

- `pkg_001`: Lisbon, Portugal; `city`; 5 days; EUR 690/adult.
- `pkg_002`: Bali, Indonesia; `beach`; 8 days; EUR 1290/adult.
- `pkg_003`: Chamonix, France; `mountain`; 6 days; EUR 890/adult.
- `pkg_004`: Marrakech, Morocco; `adventure`; 7 days; EUR 990/adult.
- `pkg_005`: Kyoto, Japan; `culture`; 9 days; EUR 1890/adult.
- `pkg_006`: Paris, France; `culture`; 4 days; EUR 790/adult.
- `pkg_007`: Phuket, Thailand; `beach`; 7 days; EUR 1190/adult.
- `pkg_008`: Interlaken, Switzerland; `mountain`; 6 days; EUR 1490/adult.
- `pkg_009`: Cappadocia, Turkey; `adventure`; 5 days; EUR 950/adult.

All packages are active. `pkg_001`, `pkg_002` and `pkg_003` are featured.
Each package has `childDiscount: 0.3` and these options:

- `opt_insurance`: Travel insurance; EUR 35/person.
- `opt_transfer`: Airport transfer; EUR 50/booking.

For package index `i` starting at 0, departures are 45 + 3i days after seed creation
(20 seats) and 75 + 3i days after seed creation (16 seats).
Lisbon also has a departure 20 days before seed creation (20 seats).

### Users

- `usr_001`: Demo Admin; `admin`; `admin@travelagency.demo`; demo password `Admin123!`; active; wishlist `[]`.
- `usr_002`: Alice Martin; `customer`; `alice@example.com`; demo password `Travel123!`; active; wishlist `["pkg_003"]`.

Stored passwords are precomputed PBKDF2-SHA-256 hashes.

### Bookings

- `bkg_001`: user `usr_002`; package `pkg_001`; `completed`; departure 20 days before seed creation; created 40 days before seed creation.
- `bkg_002`: user `usr_002`; package `pkg_001`; `confirmed`; departure 45 days after seed creation; created at seed creation.

Both bookings contain:

- Travelers: 2 adults, 1 child; Alice Martin, Bob Martin, Leo Martin.
- Options: `["opt_insurance"]`; promo code: `null`.
- Price: `{ base: 1863, options: 105, discount: 0, total: 1968 }` EUR.
- Simulated payment: `card`, last4 `4242`; paid at booking creation.
- Refund: `null`; cancelledAt: `null`.
- Reference: `TA-<booking creation year>-0001` for `bkg_001`, `TA-<booking creation year>-0002` for `bkg_002`.

### Reviews

- `rev_001`: user `usr_002`; package `pkg_001`; booking `bkg_001`; rating 4/5; comment "Great trip, especially the local food tour!"; created 14 days before seed creation.

### Promo codes

- `WINTER10`: `percent`; value 10; minimum EUR 500; expires 120 days after seed creation; active.
- `WELCOME50`: `fixed`; value EUR 50; minimum EUR 800; expires 180 days after seed creation; active.
- `SUMMER15`: `percent`; value 15; minimum EUR 1000; expires 240 days after seed creation; active.
- `GROUP100`: `fixed`; value EUR 100; minimum EUR 2000; expires 180 days after seed creation; active.
