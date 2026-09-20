# GLA University — Mobile Application (Android / iOS)

> Native React Native (Expo) mobile application with complete feature parity to the GLA University Academic & Student Intelligence Portal.

---

## 🚀 Key Features

- 🔐 **Secure Portal Sign In**: Persistent institutional authentication (`maakabhosdaaag` / `maakabhosdaaag`).
- 🧭 **Native Bottom Navigation**: 5 dedicated tabs (`Home`, `Timetable`, `3rd Year`, `Faculty`, `Rooms`).
- ⚡ **Real-Time Timetables**: Interactive class schedule with day picker, course tracks, and slot cards.
- 🎓 **3rd Year Hub**: Instant search, research guide info, CPI color ratings, and 1-tap WhatsApp/Call actions.
- 👨‍🏫 **Faculty Directory & Free Slot Finder**: Direct contact buttons and computed free mentoring slots.
- 🚪 **Classroom Radar**: Live 45-room occupancy status indicator with time selector.
- 🌓 **Adaptive Theme**: Native Dark & Light theme switching.

---

## 📲 How to Run Locally

1. Open a terminal and navigate to the mobile app folder:
   ```bash
   cd mobile-app
   ```
2. Start the Expo development server:
   ```bash
   npx expo start
   ```
3. **Run on Android Device / Emulator**:
   - Install **Expo Go** from Google Play Store on your Android phone.
   - Scan the QR code shown in the terminal.
   - Press `a` in the terminal to launch on a connected Android Emulator.

---

## 📦 How to Build Standalone Android APK

To generate a standalone `.apk` for direct installation on Android phones:

1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```
2. Configure EAS build:
   ```bash
   eas build -p android --profile preview
   ```
   Download the generated `.apk` file and install it directly on any Android device!
