'use client';

import { useState } from 'react';
import type { Metadata } from 'next';

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    question: 'How do voice commands work?',
    answer: 'ReDraw AI uses the Web Speech API built into modern browsers (Chrome, Edge, Safari) to capture your spoken words in real-time. Simply click "Start Mic" in the Studio, speak your command naturally (e.g., "make this cleaner" or "turn this into a castle"), and the system will interpret your intent alongside the canvas content.',
  },
  {
    question: 'How does AI interpret my sketches?',
    answer: 'The AI interpretation layer analyzes both your canvas drawing and your voice/text command. It classifies the command into categories (clean, detail, style changes, etc.) and returns structured refinement steps. Each step describes a specific transformation — like smoothing lines, adjusting colors, or adding architectural details — that can be applied individually or all at once.',
  },
  {
    question: 'Which browsers are supported?',
    answer: 'ReDraw AI works best in Google Chrome and Microsoft Edge, which have full support for the Web Speech API and MediaPipe. Safari has partial support (voice commands may not work). Firefox currently does not support the Web Speech API. The canvas drawing features work in all modern browsers.',
  },
  {
    question: 'What is gesture drawing mode?',
    answer: 'Gesture drawing mode uses MediaPipe Hands to track your hand through your webcam. When you hold up your index finger, it acts as a brush — move your finger to draw on the canvas. This creates a hands-free, touch-free drawing experience. Toggle it on in the left panel of the Studio.',
  },
  {
    question: 'Can I save my work?',
    answer: 'Yes! Click the "Save" button in the Studio toolbar to save your current sketch to browser local storage. Your saved sketches appear as thumbnails in the bottom history strip. You can reopen any previous sketch or delete ones you no longer need. Note: sketches are stored locally in your browser and are not synced across devices.',
  },
  {
    question: 'Does it really use AI to generate images?',
    answer: 'The current version uses a simulated AI pipeline that demonstrates how multimodal interpretation works. It categorizes voice commands and applies visual transformations (smoothing, color shifts, shadows) to the canvas. The architecture is designed to be easily connected to a real AI backend like Gemini 2.5 Flash for actual image generation in the future.',
  },
  {
    question: 'Can I export my drawings?',
    answer: 'Yes, click the "Export PNG" button in the Studio toolbar to download your current canvas as a high-resolution PNG file. The export includes all drawn strokes and applied refinements.',
  },
  {
    question: 'How do I compare before and after?',
    answer: 'After applying AI refinements, click the "Compare" button in the AI Refinement panel. This opens a slider comparison view where you can drag a divider left and right to see the original sketch versus the refined version.',
  },
  {
    question: 'Is my data stored anywhere?',
    answer: 'No. All data stays in your browser. Sketches are saved to local storage on your device. No data is sent to any server. Voice recognition is processed locally by your browser\'s built-in speech API (though some browsers may send audio to their cloud services for processing).',
  },
  {
    question: 'Can I use this on mobile?',
    answer: 'The application is designed primarily for desktop use where the full three-panel layout works best. However, the home page, gallery, about, and FAQ pages are fully responsive. Mobile studio support with touch drawing is on the roadmap.',
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h1>
          <p className="text-lg text-[var(--color-text-secondary)]">
            Everything you need to know about ReDraw AI
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-3">
          {faqData.map((item, index) => (
            <div
              key={index}
              className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-xl overflow-hidden transition-all hover:border-[var(--color-border-light)]"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between px-5 py-4 text-left"
              >
                <span className="font-medium text-sm sm:text-base pr-4">{item.question}</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className={`flex-shrink-0 text-[var(--color-text-tertiary)] transition-transform duration-200 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                >
                  <polyline points="6,9 12,15 18,9" />
                </svg>
              </button>
              {openIndex === index && (
                <div className="px-5 pb-4 text-sm text-[var(--color-text-secondary)] leading-relaxed animate-fade-in">
                  {item.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
