# 🪔 Hanuman Chalisa Daily

> **A sacred digital notebook for daily Hanuman Chalisa practice, reflection, courage, and mental strength.**

Hanuman Chalisa Daily is a premium, mobile-first devotional web application designed to turn the daily reading of the **40 chaupais of Hanuman Chalisa** into a peaceful and meaningful digital experience.

The application combines a traditional sacred notebook aesthetic with modern React animations, daily progress tracking, devotional imagery, and mental-strength reflection.

---

## ✨ Features

### 🕉️ Daily Hanuman Experience

* Daily Hanuman devotional image
* Deterministic image selection based on the day
* Daily mental-strength message
* Today's challenge/reflection
* Peaceful devotional interface
* Premium dark brown, maroon, black, and golden visual theme

### 📖 40-Chaupai Reading Experience

* Read all **40 Hanuman Chalisa chaupais one by one**
* Individual notebook-style page for each chaupai
* Hindi text
* Transliteration
* Meaning
* Previous/Next navigation
* Progress indicator such as `7 / 40`
* Smooth page-turn animations

### 🔥 Progressive Hanuman Reveal

One of the core features of the application.

As the user progresses through the 40 chaupais, the Hanuman artwork is progressively revealed.

```text
1 / 40   →   2.5%
10 / 40  →   25%
20 / 40  →   50%
30 / 40  →   75%
39 / 40  →   97.5%
40 / 40  →   100%
```

The reveal uses visual effects such as:

* Image masking
* Radial reveal
* Golden glow
* Particles
* Light effects
* Smooth transitions

After completing all 40 chaupais, the complete Hanuman artwork is revealed.

---

## 🪔 Completion Experience

After completing all 40 chaupais, the application presents a dedicated completion experience.

The final screen includes:

* Full Hanuman artwork
* Golden light effects
* Floating particles
* Diya animation
* Completion message
* Daily practice completion state

Example:

> **40 / 40**
>
> You completed today's Hanuman Chalisa.
>
> Remember Hanuman's strength.
> Carry it into your day.
>
> **Be courageous. Be disciplined. Keep moving.**
>
> 🙏 **JAI HANUMAN** 🙏

---

## 🔥 Streak & Progress Tracking

The application uses `localStorage` to maintain the user's daily practice.

It tracks:

* Current streak
* Total completed days
* Last completion date
* Current chaupai progress
* Completion history
* Daily challenge
* Daily image selection

Example:

```text
🔥 7 Day Streak

Keep the practice alive.
```

Progress is preserved even when the user closes and reopens the browser.

---

## 📅 Devotional Calendar

A simple devotional calendar displays completed practice days.

Completed days are represented using subtle devotional indicators such as:

```text
🪔
```

The calendar is designed to feel like part of a spiritual journal rather than a conventional productivity dashboard.

---

## 💪 Daily Strength Messages

Each day provides a short message inspired by qualities traditionally associated with Lord Hanuman:

* Courage
* Strength
* Discipline
* Focus
* Devotion
* Humility
* Perseverance
* Faith
* Patience
* Self-control
* Confidence
* Service

Example:

> "A focused mind does not chase every distraction."

---

## 🧘 Daily Mental Challenge

The application encourages users to connect Hanuman's qualities with their own daily life.

Example:

```text
Today's Challenge

What will you face today with courage?

[ Write your answer... ]

[ SAVE ]
```

The response is saved locally using `localStorage`.

---

## 🎵 Audio Player

An optional Hanuman Chalisa audio player provides:

* Play
* Pause
* Seek
* Volume control
* Replay
* Audio progress

Audio does **not autoplay**. The user explicitly chooses when to play it.

---

## 📱 Mobile-First Design

The application is primarily designed for mobile browsers.

Target screen sizes include:

```text
360px
390px
412px
```

The interface uses:

* Touch-friendly controls
* Responsive layouts
* `100dvh`
* Mobile-first typography
* Large interactive buttons
* Smooth animations

On desktop, the experience is centered within a mobile-style sacred notebook layout.

---

## 🎨 Design Philosophy

The application intentionally avoids the appearance of a normal website or dashboard.

The visual language combines:

**Ancient Indian devotional notebook + modern meditation application**

### Visual elements

* Dark brown
* Deep maroon
* Black
* Warm golden tones
* Parchment textures
* Gold borders
* Diya glow
* Temple-inspired elements
* Soft particles
* Cinematic Hanuman imagery
* Subtle animations
* Elegant typography

The goal is to create a feeling of:

> **Peace + Devotion + Courage + Strength + Discipline**

---

## 🛠️ Technology Stack

### Frontend

* React.js
* JavaScript
* Vite
* CSS
* Framer Motion
* Lucide React

### Browser APIs

* HTML5 Audio API
* localStorage
* Web Storage API

### Development Tools

* npm
* Git
* GitHub

---

## 📂 Project Structure

```text
src/
│
├── components/
│   ├── HomeScreen.jsx
│   ├── DailyStrength.jsx
│   ├── Notebook.jsx
│   ├── ChaupaiPage.jsx
│   ├── PageTurn.jsx
│   ├── HanumanReveal.jsx
│   ├── ProgressBar.jsx
│   ├── AudioPlayer.jsx
│   ├── CompletionScreen.jsx
│   ├── Streak.jsx
│   ├── Calendar.jsx
│   ├── DailyChallenge.jsx
│   └── Navigation.jsx
│
├── data/
│   ├── chalisa.js
│   ├── strengthMessages.js
│   └── hanumanImages.js
│
├── hooks/
│   ├── useDailyProgress.js
│   ├── useStreak.js
│   └── useAudio.js
│
├── utils/
│   ├── dateUtils.js
│   └── storage.js
│
├── App.jsx
├── main.jsx
└── index.css
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/sivasri9833/Hanuman_Chalisa_App.git
```

### 2. Navigate to the project

```bash
cd Hanuman_Chalisa_App
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

The application will be available at the local development URL provided by Vite.

---

## 🏗️ Build for Production

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

---

## 🔄 Application Flow

```text
              🪔
        Open Hanuman Chalisa Daily
                 ↓
          Daily Hanuman Image
                 ↓
        Daily Strength Message
                 ↓
          Today's Challenge
                 ↓
        Start Today's Chalisa
                 ↓
             Chaupai 1
                 ↓
              Next
                 ↓
             Chaupai 2
                 ↓
                ...
                 ↓
             Chaupai 40
                 ↓
       Complete Hanuman Reveal
                 ↓
         Completion Screen
                 ↓
            🔥 Streak
```

---

## 🧠 Progressive Reveal Concept

The Hanuman image is treated as a visual representation of the user's spiritual and mental progress.

Each completed chaupai contributes to the reveal:

```text
                HANUMAN
                   ↑
                   │
          Progressive Reveal
                   │
       ┌───────────┴───────────┐
       │                       │
   Chaupai 1               Chaupai 40
    2.5%                      100%
       │                       │
       └──── Daily Practice ───┘
```

This creates a visual sense of accomplishment instead of relying only on numbers or progress bars.

---

## ♿ Accessibility

The application aims to provide an accessible experience through:

* Semantic HTML
* Accessible buttons
* Keyboard navigation
* Image alternative text
* Sufficient color contrast
* Touch-friendly controls
* Reduced-motion support

When the user's device has reduced-motion preferences enabled, heavy animations can be reduced or disabled.

---

## 🔒 Data & Privacy

The application is designed with local-first progress tracking.

Daily practice information such as:

* Streak
* Progress
* Challenge responses
* Completion history

is stored locally using browser `localStorage`.

No account is required for basic usage.

---

## 🎯 Future Improvements

Possible future enhancements include:

* 🌅 More devotional themes
* 🪔 Additional daily spiritual practices
* 📿 Mala/Japa counter
* 🔔 Optional daily reminders
* 🌍 Multiple language support
* 🎙️ Multiple audio recordings
* 📊 Long-term practice insights
* ☁️ Optional cloud synchronization
* 📱 PWA / installable mobile application
* 🌙 Additional meditation modes

---

## 📌 Project Status

**Completed / Actively Improving**

The core experience focuses on:

* Daily Hanuman image
* 40-chaupai reading
* Progressive Hanuman reveal
* Daily strength message
* Daily challenge
* Completion experience
* Streak tracking
* Responsive mobile-first design

---

## 🙏 Purpose

This project was created to make daily Hanuman Chalisa practice feel more intentional and engaging.

Rather than simply reading verses on a webpage, the application encourages the user to:

**Pause → Read → Reflect → Continue**

The goal is to begin each day with:

> **Courage in the mind.
> Discipline in action.
> Strength in character.**

---

## 🪔 Jai Hanuman

**May every day's practice bring courage, discipline, strength, and devotion.**

🙏 **JAI HANUMAN** 🙏

---

## 👩‍💻 Author

**Siva Manga Sri Chinni Nalla**

Built with ❤️ using React.js.
