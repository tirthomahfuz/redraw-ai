# ReDraw AI — Product Specification

## Product Vision

ReDraw AI is a multimodal creative whiteboard that demonstrates how combining drawing, voice commands, and AI-assisted refinement can create a more intuitive creative workflow.

## Target Users

- **Designers** wanting to quickly iterate on visual ideas
- **Developers** exploring multimodal web interactions
- **Students** learning about AI-assisted creative tools
- **Portfolio reviewers** evaluating modern web development skills

## Core User Flow

1. User opens the Studio workspace
2. User draws a rough sketch on the canvas
3. User speaks (or types) a refinement command
4. AI interprets the sketch + command and returns structured steps
5. User applies refinement steps individually or all at once
6. User compares before/after and iterates

## Feature Specifications

### Canvas (Fabric.js)
- Drawing modes: brush, eraser, select
- Adjustable brush size (1–30px) and color (14 presets + custom picker)
- Undo/redo stack (max 50 states)
- Clear canvas, export PNG (2x resolution), zoom (0.2x–5x)
- JSON serialization for save/load

### Voice (Web Speech API)
- Continuous recognition with interim results and auto-restart after pauses
- Two modes in Studio:
  - **Dictate & Draw** — spoken commands create shapes/text on the canvas offline
  - **AI Refine** — spoken/typed prompts refine the current sketch via Gemini
- Supported languages: en-US
- Fallback: manual text input field + example dictation chips
- Drawing vocabulary: circle, square, rectangle, triangle, line, arrow, star, heart, sun, cloud, tree, house, smiley, write/text, colors, brush size, undo/redo/clear

### AI Refinement (Gemini)
- Multimodal analysis of both sketch and voice/text command
- Intelligent intent classification via LLM (`gemini-3.5-flash`)
- Returns structured refinement steps adapted to the specific drawing
- Visual transformations: stroke adjustment, opacity, shadow, color tint
- Secure server-side processing with environment variable key management

### Gesture (MediaPipe Hands)
- Single hand tracking (index finger tip) via front camera (`getUserMedia`)
- Works on laptop webcams and iPhone/Android browsers (requires HTTPS + permission)
- Live mirrored camera preview in Studio for framing
- Smoothed fingertip mapping; pointing gesture (index extended, others curled) to draw
- Strokes drawn through Fabric.js PencilBrush (proper paths + undo support)
- Mobile uses lite model complexity for steadier frame rates

### History (localStorage)
- Max 20 entries, FIFO eviction
- Stores: JSON canvas state + PNG thumbnail (30% scale)
- Operations: save, load, delete, clear all

## Pages

| Page | Purpose | SEO Title |
|---|---|---|
| Home `/` | Landing with hero, features, CTA | ReDraw AI — Multimodal Creative Whiteboard |
| Studio `/studio` | Main workspace | Studio — ReDraw AI |
| Gallery `/gallery` | Before/after examples | Gallery — ReDraw AI |
| About `/about` | Concept explanation | About — ReDraw AI |
| FAQ `/faq` | Common questions | FAQ — ReDraw AI |

## Non-Goals

- User authentication
- Cloud storage / sync
- Real-time collaboration
- Payment processing
- Mobile-first optimization (desktop primary)
