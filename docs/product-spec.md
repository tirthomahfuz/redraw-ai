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
- Continuous recognition with interim results
- Supported languages: en-US
- Fallback: manual text input field
- Automatic command dispatch on final transcript

### AI Refinement (Simulated)
- 7 command categories: clean, detail, castle, futuristic, color, building, character
- Keyword-based classification with fallback to "clean"
- Returns 4–5 structured steps per command
- Each step: action, description, icon, applied status
- Confidence scoring (75–95% simulated)
- Visual transformations: stroke adjustment, opacity, shadow, color tint

### Gesture (MediaPipe Hands)
- Single hand tracking (index finger tip)
- Camera resolution: 640×480
- Detection confidence: 0.6, tracking confidence: 0.5
- Index finger extension detection for draw/stop
- Line segment rendering between position updates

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
