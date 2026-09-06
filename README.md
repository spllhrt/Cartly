# Cartly

Cartly is a modern, full-stack shopping list application consisting of a Flutter mobile frontend and a NestJS backend powered by Firebase Firestore. 

## Features
- View shopping items (sorted by unbought status and creation date)
- Add items with name and quantity
- Toggle items between bought and unbought
- Swipe to delete items
- Clear all bought items with a single action
- User-specific lists (data isolation)
- Optimistic updates and comprehensive error handling

## Architecture
- **Frontend**: Flutter (Material 3) with `provider` for state management
- **Backend**: NestJS (REST API)
- **Database**: Firebase Firestore

## Getting Started

### Prerequisites
- Node.js (v18+)
- Flutter SDK (stable)
- Android Studio / Xcode (for emulation/build)
- A Firebase Project

### Backend Setup
1. Navigate to the `backend` directory.
2. Run `npm install`.
3. Create a `.env` file based on `.env.example`.
4. Copy your Firebase Service Account JSON values into the `.env` file.
5. Ensure you have created a **Firestore Database** in your Firebase console.
6. Run `npm run start:dev` to start the backend on port 3000.

### Frontend Setup
1. Navigate to the `mobile` directory.
2. Run `flutter pub get`.
3. Open `lib/providers/shopping_list_provider.dart` and ensure `baseUrl` matches your local backend IP (e.g., `http://192.168.1.5:3000/items` or `10.0.2.2` for Android Emulator).
4. Run the app using `flutter run` on your preferred device.

## Testing
- Backend unit tests can be run via `npm run test`
- Frontend widget tests can be run via `flutter test`
