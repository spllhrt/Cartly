# Cartly Design & Architecture

## Overview
Cartly is a full-stack shopping list application designed with clear separation of concerns, ensuring scalability and maintainability.

## Architecture Diagram

```mermaid
graph TD
    subgraph Flutter Mobile App
        UI[Shopping List Screen]
        Provider[ShoppingListProvider]
        Models[Item Model]
        
        UI -->|Reads state| Provider
        UI -->|Triggers actions| Provider
        Provider -->|Holds| Models
    end

    subgraph NestJS Backend
        Controller[ItemsController]
        Service[ItemsService]
        Middleware[AuthMiddleware]
        
        Provider -.->|REST API / HTTP| Controller
        Controller -->|Validates| Middleware
        Controller -->|Delegates| Service
    end

    subgraph Firebase
        Firestore[(Firestore Database)]
        Service -->|Admin SDK| Firestore
    end
```

## Frontend Tradeoffs
- **Provider over Riverpod/Bloc**: Provider was chosen for state management because the application scope is relatively small. Provider requires less boilerplate than Bloc and is simpler to integrate for a single global shopping list state compared to Riverpod, while still offering excellent performance and separation of UI from business logic.
- **REST over WebSockets**: The app relies on traditional HTTP REST calls rather than real-time sockets (like direct Firestore listeners on the client). This ensures the NestJS backend maintains full authority over the database, allowing us to enforce strict validation and ownership rules centrally.

## Backend Tradeoffs
- **In-Memory Sorting**: Firestore requires explicit Composite Indexes for queries that order by multiple distinct fields (e.g., `bought` and `createdAt`). To simplify deployment and prevent index-related crashes (`FAILED_PRECONDITION`), the backend fetches the user's items and sorts them in memory. Since typical shopping lists are small (under 100 items), this approach is highly performant and significantly reduces database setup friction.
- **REST Controllers**: Endpoints are strictly mapped to standard HTTP verbs (`GET`, `POST`, `PATCH`, `DELETE`). The `PATCH /items/:id/toggle` endpoint was chosen specifically because the client does not need to send the entire updated object; it simply instructs the server to flip the current boolean state, ensuring atomic toggles and reducing payload size.

## Database Schema (Firestore)
**Collection**: `items`
**Document Structure**:
```json
{
  "name": "string",
  "quantity": "number",
  "bought": "boolean",
  "userId": "string",
  "createdAt": "timestamp"
}
```
