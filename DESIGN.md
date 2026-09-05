# DESIGN

## Request Flow

1. **User Action:** The user taps a button in the Flutter app (e.g., "Add Item").
2. **HTTP Request:** The Flutter app sends an HTTP request to the NestJS API. Crucially, every request includes a `User-Id` header to identify the owner of the list.
3. **API Middleware:** The NestJS `AuthMiddleware` intercepts the request, checks for the presence of the `User-Id` header, and attaches the user ID to the request object. If missing, it rejects the request (401 Unauthorized).
4. **API Controller & Service:** The request reaches the relevant controller endpoint (e.g., POST `/items`). The controller delegates to the `ItemsService`. The service applies business rules (e.g., validating quantity, stripping spaces).
5. **Database Interaction (Firestore):** The service uses the Firebase Admin SDK to perform actions against the Cloud Firestore `items` collection.
6. **Response:** Firestore returns a result (or throws an error). The service processes it, and the controller responds to the Flutter app with JSON.
7. **UI Update:** The Flutter app receives the JSON, updates its state (using `Provider`), and rebuilds the UI.

## Firestore Schema

We use a single top-level collection named `items`.

**Document fields:**
- `id` (String): The Firestore auto-generated document ID (also kept inside the document for convenience).
- `userId` (String): Identifies the user who owns this item. Used for isolation.
- `name` (String): The name of the item.
- `quantity` (Number): How many to buy (must be >= 1).
- `bought` (Boolean): Whether the item has been acquired.
- `createdAt` (Timestamp/Number): Used to sort newer items first.

**Why this shape?**
- **Single Collection vs Sub-collections:** Given the simple requirements, a single `items` collection with a `userId` field is flat, flexible, and extremely easy to query (`where('userId', '==', req.userId)`). While `users/{userId}/items` is also an option, a top-level collection makes future data portability or cross-user analytics (if ever needed) easier.
- **Sorting:** The requirements state the sorting must be done by the database: unbought first, then bought, and inside each group, newest first. Storing `bought` (boolean) and `createdAt` (timestamp) allows a compound query: `orderBy('bought', 'asc')` (since false comes before true) and `orderBy('createdAt', 'desc')`.

## API Endpoints

| Method | Endpoint | User Story | Description |
|---|---|---|---|
| `GET` | `/items` | US-1 | Retrieves the user's items, sorted correctly by the database. |
| `POST` | `/items` | US-2 | Creates a new unbought item. Validates name and quantity. |
| `PATCH`| `/items/:id/toggle`| US-3 | Toggles the `bought` state of a specific item. |
| `DELETE`| `/items/:id` | US-4 | Deletes a specific item. Returns 404 if not found. |
| `DELETE`| `/items/bought` | US-5 | Deletes all bought items for the user in a single Firestore `WriteBatch`. |

*Note: All endpoints require a `User-Id` header (US-6). Returning a list from `GET /items` handles the empty state scenario nicely as the app receives `[]`.*

## Design Choices & Trade-offs

1. **Batch Deletion for Bought Items (US-5):**
   Firestore does not have a native SQL-like `DELETE FROM items WHERE bought=true`. To achieve this in "one round trip" as required, the backend fetches the matching documents and bundles their deletion operations into a single Firestore `WriteBatch`. While this involves reading before deleting, the final commit to the database is a single round trip, ensuring atomicity and meeting the constraint.

2. **No Real-time Sync via Firestore Listeners:**
   Since the constraints specify that the Flutter app must only communicate with the NestJS API (and not directly read/write Firestore), we had to give up Firestore's native real-time websocket synchronization in the app. The app relies on traditional HTTP REST calls. This simplifies the architecture but means the app won't auto-update if the database changes from another source unless it polls or uses webhooks (which are out of scope).
