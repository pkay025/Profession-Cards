# Family Network

Family Network is a cross-platform Expo and React Native MVP for discovering and connecting with family members. Each profile includes a photo, personality type, ambition, hobbies, and a family-connection action.

## Features

- Search by name, personality, ambition, or hobby
- Filter the family directory by personality type
- Profile details modal
- In-app "wave" connection action
- Responsive family card grid
- Platform-specific card shadows
- Runs on Android, iOS, and web

## Tech Stack

- [Expo](https://expo.dev/) 52
- [React](https://react.dev/) 18
- [React Native](https://reactnative.dev/) 0.76
- React Native Web

## Prerequisites

- Node.js 18 or newer
- npm
- For mobile testing:
  - Android Studio and an Android emulator, or
  - Xcode and an iOS simulator on macOS, or
  - Expo Go on a physical device

## Getting Started

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/pkay025/Profession-Cards.git
   cd Profession-Cards
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the Expo development server:

   ```bash
   npm start
   ```

4. Open the app using one of these options:

   - Press `a` for Android
   - Press `i` for iOS
   - Press `w` for web
   - Scan the QR code with Expo Go

## Platform Commands

```bash
npm run android  # Start the Android app
npm run ios      # Start the iOS app
npm run web      # Start the web app
```

## Project Structure

```text
.
├── App.js                 # Profile data and card list
├── components/
│   └── ProCard.js         # Reusable profile card component
├── assets/                # Profile photos and app icons
├── app.json               # Expo app configuration
├── index.js               # Expo entry point
└── package.json           # Dependencies and scripts
```

## Adding or Editing Profiles

Profiles are configured in `App.js`. Add a data object and render another `ProCard` instance:

```jsx
const ProfileData = {
  name: "Profile Name",
  image: require("./assets/profile.jpeg"),
  type: "Friendly",
  likes: 600,
  ambition: ["To become a professional"],
  hobbies: ["Reading", "Listening to music"]
};

<ProCard {...ProfileData} />
```

Place new images in `assets/` and update the matching `require(...)` path. `ambition` and `hobbies` accept arrays and are displayed as comma-separated lists.

## Personality Types

Each personality type has a badge border color and emoji:

| Type | Badge |
| --- | --- |
| Caring | Pink with a heart |
| Friendly | Gold with a smile |
| Optimistic | Green with a rainbow |
| Passionate | Red with fire |
| Generous | Cyan with a gift |
| Kind | Orange with a hug |
| Hopeful | Blue with a star |

Unknown types use a black border and question-mark emoji.
