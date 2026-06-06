# DriveSense 🚗

A production-ready driving safety monitor built with **Expo SDK 51** (compatible with Expo 55 module API). Monitors your driving in real-time using the phone's built-in sensors and scores your safety.

---

## Features

- **Live Drive Monitoring** — Real-time score starting at 100, drops on unsafe events
- **6 Event Types** — Harsh braking, hard acceleration, sharp turns, aggressive steering, phone handling, excessive device movement
- **Sensor Pipeline** — Accelerometer + Gyroscope + DeviceMotion at 10Hz
- **Cooldown System** — Per-event cooldown prevents duplicate detections
- **Drive History** — All sessions saved locally with AsyncStorage
- **Animated Score Ring** — Smooth arc transitions showing current score
- **Live Sensor Gauges** — Toggle raw sensor values during a drive
- **Session Detail** — Score timeline, event breakdown, full event log
- **Zero Backend** — 100% local, no account needed

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add fonts

**Option A — Download manually:**

Place in `assets/fonts/`:
- `SpaceMono-Regular.ttf`
- `SpaceMono-Bold.ttf`

Download from: https://fonts.google.com/specimen/Space+Mono

**Option B — Use Expo Google Fonts:**

```bash
npx expo install @expo-google-fonts/space-mono
```

Then update `app/_layout.tsx`:

```ts
import { useFonts, SpaceMono_400Regular, SpaceMono_700Bold } from '@expo-google-fonts/space-mono';

// Replace the useFonts call with:
const [fontsLoaded] = useFonts({
  SpaceMono: SpaceMono_400Regular,
  'SpaceMono-Bold': SpaceMono_700Bold,
});
```

### 3. Add placeholder images

Create simple placeholder files (or use any image):
```bash
cp any-icon.png assets/icon.png
cp any-icon.png assets/splash.png
cp any-icon.png assets/adaptive-icon.png
```

Or generate them:
```bash
npx expo install expo-asset
# expo will generate defaults on first run
```

### 4. Run

```bash
npx expo start
```

Scan the QR code with **Expo Go** on a physical device.

> ⚠️ **Must use a real device.** Sensors don't work in simulators.

---

## Architecture

```
drivesense/
├── app/
│   ├── _layout.tsx          # Root layout, fonts, splash
│   ├── index.tsx            # Splash/entry redirect
│   ├── permissions.tsx      # Sensor permission flow
│   ├── drive.tsx            # Live drive screen
│   ├── summary.tsx          # Post-drive summary
│   ├── session/[id].tsx     # Session detail (history)
│   └── (tabs)/
│       ├── _layout.tsx      # Tab bar
│       ├── index.tsx        # Home dashboard
│       └── history.tsx      # Drive history list
│
├── components/
│   ├── ScoreRing.tsx        # Animated SVG score arc
│   ├── EventChip.tsx        # Animated event badge
│   ├── SensorGauges.tsx     # Live sensor bar chart
│   ├── SessionCard.tsx      # History list item
│   └── StatCard.tsx         # Dashboard stat tile
│
├── store/
│   └── driveStore.ts        # Zustand global state
│
├── hooks/
│   └── useSensors.ts        # Sensor subscriptions
│
├── utils/
│   ├── eventDetection.ts    # Detection engine + cooldowns
│   └── formatters.ts        # Duration/date formatters
│
└── constants/
    ├── theme.ts             # Colors, typography, event config
    └── types.ts             # TypeScript interfaces
```

---

## Event Detection Engine

| Event | Sensor | Threshold | Penalty | Cooldown |
|-------|--------|-----------|---------|---------|
| Harsh Brake | Accel Y | < -3 | -5 | 3s |
| Hard Acceleration | Accel Y | > +3 | -5 | 3s |
| Sharp Turn | Accel X | > ±2.5 | -3 | 2s |
| Aggressive Steering | Gyro Z | > ±1.5 rad/s | -4 | 2s |
| Phone Handling | DeviceMotion orientation | > 45° | -10 | 5s |
| Excessive Movement | Accel magnitude | > 3.5 | -2 | 1.5s |

---

## Score Formula

```
score = 100
      - (harsh_brakes × 5)
      - (hard_accels × 5)
      - (sharp_turns × 3)
      - (aggressive_steers × 4)
      - (phone_handling × 10)
      - (excess_movement × 2)

min = 0, max = 100
```

---

## Sensor Update Rate

Sensors run at **10Hz (100ms interval)** — good balance between detection accuracy and battery life.

For more sensitivity: reduce `SENSOR_INTERVAL` in `hooks/useSensors.ts` to `50` (20Hz).

---

## Dependencies

| Package | Purpose |
|---------|---------|
| `expo-sensors` | Accelerometer, Gyroscope, DeviceMotion |
| `expo-router` | File-based navigation |
| `expo-haptics` | Vibration feedback on events |
| `expo-linear-gradient` | UI gradients |
| `expo-blur` | Modal blur backgrounds |
| `zustand` | State management |
| `react-native-svg` | Score ring arc |
| `@react-native-async-storage/async-storage` | Local data persistence |
| `@expo/vector-icons` | MaterialCommunityIcons |

---

## Stretch Goals (Future)

- [ ] GPS route recording + map replay
- [ ] Score trend charts (recharts)
- [ ] Fleet dashboard (multi-driver)
- [ ] AI coaching tips (Claude API)
- [ ] Insurance export report
- [ ] Background drive detection
- [ ] Speed from GPS correlated with events
