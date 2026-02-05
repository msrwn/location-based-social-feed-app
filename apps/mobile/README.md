# @lsf/mobile

The mobile client for the Location-Based Social Feed, built with React Native.

## 📱 Features
- **Nearby Feed**: Infinite scrolling list of posts sorted by proximity.
- **Interactive Map**: Visualize posts geographically using Google Maps.
- **Location Auto-Capture**: Seamlessly attaches GPS coordinates to new posts.
- **Optimistic UI**: Zero-latency posting with instant feedback.
- **Secure Auth**: Token storage via Keychain.

## 🚀 Tech Stack
- **Framework**: React Native (Bare Workflow)
- **State Management**: Zustand
- **Navigation**: React Navigation (Stack + Tabs)
- **Maps**: React Native Maps
- **Networking**: Axios
- **Icons**: Vector Icons

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- Android Studio (for Android) or Xcode (for iOS)
- CocoaPods (iOS only)

### Setup
1. Install dependencies:
   ```bash
   pnpm install
   ```
2. (iOS Only) Install pods:
   ```bash
   cd ios && pod install && cd ..
   ```

### Running the App
- **Android**:
  ```bash
  pnpm android
  ```
- **iOS**:
  ```bash
  pnpm ios
  ```

## 🧪 Testing
```bash
pnpm test
```

## 🏗️ Architecture
The app follows a service-store-component architecture:
- **Services**: Abstract API calls and native modules (Location, Storage).
- **Stores**: Manage global state using Zustand with optimistic update logic.
- **Screens/Components**: Pure UI layer reacting to store changes.
