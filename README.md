# ReDraw AI

**A multimodal creative whiteboard combining drawing, voice commands, and AI refinement.**

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)
![Fabric.js](https://img.shields.io/badge/Fabric.js-7-orange)

---

## Overview

ReDraw AI is an interactive creative workspace where users sketch ideas on a canvas while speaking natural instructions like *"make this cleaner"*, *"turn this into a castle"*, or *"add futuristic style"*.

The system interprets both the drawing and the spoken command to refine the sketch, combining visual, voice, and gesture inputs into one seamless creative experience.

## Why It Was Built

Traditional creative tools treat drawing and commands as separate workflows. ReDraw AI demonstrates how multimodal interaction — combining drawing, voice, and gestures in real-time — can create a more intuitive and expressive creative process.

## Features

### Interactive Drawing Canvas
- Full drawing environment powered by **Fabric.js**
- Brush, eraser, adjustable size, color picker
- Undo/redo, confirmed clear canvas, export as PNG or SVG
- Zoom and pan controls
- Responsive canvas scaling

### Voice Commands
- Real-time speech recognition via the **Web Speech API**
- **Dictate & Draw** mode: speak to place shapes and text on the canvas (“draw a red circle”, “write hello”)
- **AI Refine** mode: speak refinement prompts for Gemini (“make this cleaner”)
- Live transcript display while speaking
- Includes a fallback text input and example chips for browsers without speech support

### AI Refinement
- Powered by **Gemini** for intelligent visual interpretation
- Interprets canvas content alongside a voice or text command
- Returns structured, step-by-step refinement suggestions
- Steps can be applied individually or all at once
- Each result includes a confidence score

### Gesture Drawing
- Uses **MediaPipe Hands** to track hand position through a webcam
- Maps the index finger tip to the brush cursor
- Allows toggling between mouse drawing and gesture drawing
- Shows a real-time visual indicator for tracked finger position

### Before and After Comparison
- Interactive slider to compare the original sketch with the refined version
- Side-by-side view of what changed after AI refinement

### Session History
- Drafts autosave to browser `localStorage`
- **Save** pins a thumbnail snapshot to History
- Reopening or deleting previous sketches is straightforward
- Canvas exports are available as PNG and SVG

### Gallery
- A collection of before-and-after example transformations
- Each example includes an interactive comparison slider
- Pre-built samples include a house-to-castle conversion, wireframe cleanup, and more

## Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 16** | React framework with App Router |
| **TypeScript** | Type-safe development |
| **Tailwind CSS 4** | Utility-first styling |
| **Fabric.js 7** | Canvas drawing engine |
| **Web Speech API** | Voice recognition |
| **MediaPipe Hands** | Gesture tracking |

## Architecture

```
src/
├── app/                    # Pages (Home, Studio, Gallery, About, FAQ)
│   ├── page.tsx            # Home page
│   ├── layout.tsx          # Root layout with Navbar/Footer
│   ├── studio/             # Main creative workspace
│   ├── gallery/            # Before/after examples
│   ├── about/              # About multimodal creativity
│   └── faq/                # FAQ accordion
├── components/
│   └── layout/             # Navbar, Footer
├── hooks/                  # useCanvas, useVoice, useGesture, useHistory
├── services/               # AI interpretation service
├── lib/                    # Utilities (cn, debounce, etc.)
├── types/                  # TypeScript interfaces
└── globals.css             # Design system
```

## Setup

```bash
# Clone the repository
git clone https://github.com/your-username/redraw-ai.git
cd redraw-ai

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Screenshots

> Screenshots coming soon. Open the app locally to see the full experience.

## Browser Support

| Browser | Canvas | Voice | Gestures |
|---|---|---|---|
| Chrome | Supported | Supported | Supported |
| Edge | Supported | Supported | Supported |
| Safari | Supported | Partial | Supported |
| Firefox | Supported | Not supported | Supported |

## Roadmap

See [docs/roadmap.md](docs/roadmap.md) for the full roadmap.

**Next up:**
- Touch and mobile drawing support
- Layer system
- Real-time collaboration

## License

MIT
