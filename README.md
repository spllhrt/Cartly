# Cartly - Shopping List App

Cartly is a simple shopping list application built with Flutter, NestJS, and Cloud Firestore.

## Features & User Stories

| User Story | Description | Status |
|---|---|---|
| **US-1** | See my list (sorted, loading/error states, empty state) | Done |
| **US-2** | Add an item (validation on backend) | Done |
| **US-3** | Mark an item bought or unbought | Done |
| **US-4** | Delete an item | Done |
| **US-5** | Clear all bought items (single DB roundtrip) | Done |
| **US-6** | Only see my own items (via `User-Id` header) | Done |

## Setup Instructions

### 1. Prerequisites
- Node.js & npm (for the backend)
- Flutter SDK (for the mobile app)
- A Firebase project with Cloud Firestore enabled

### 2. Firebase Configuration
1. Go to the Firebase Console and create a new project.
2. Enable Firestore Database.
3. Generate a new private key from **Project Settings > Service Accounts**.
4. Download the JSON key file.

### 3. Backend Setup (NestJS)
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Base64 encode your downloaded Firebase service account JSON and set it in the `.env` file (or provide the direct JSON string, depending on the parsing logic):
   ```
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=your-service-account-email
   FIREBASE_PRIVATE_KEY="your-private-key"
   ```
5. Start the backend server:
   ```bash
   npm run start:dev
   ```
   The API will run on `http://localhost:3000`.

### 4. Mobile App Setup (Flutter)
1. Open a new terminal and navigate to the `mobile` directory:
   ```bash
   cd mobile
   ```
2. Get Flutter dependencies:
   ```bash
   flutter pub get
   ```
3. Ensure you have an emulator running or a device connected.
4. If your backend is running locally, the Android emulator can access it via `10.0.2.2:3000`. If you are using a physical device, update the `baseUrl` in `lib/providers/shopping_list_provider.dart` to your machine's local IP address.
5. Run the app:
   ```bash
   flutter run
   ```

## Running Tests

To run the NestJS tests (unit and e2e):
```bash
cd backend
npm run test
```
