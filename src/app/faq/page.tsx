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
    answer: 'ReDraw AI uses the Web Speech API (best in Chrome and Edge). In Studio, open the Audio panel and choose Dictate & Draw or AI Refine. Dictate & Draw turns speech into shapes and text on the canvas (“draw a red circle”, “write hello”, “undo”). AI Refine sends your sketch plus a spoken instruction to Gemini for cleanup suggestions. You can also type the same commands if the mic is unavailable.',
  },
  {
    question: 'Can I draw with my voice?',
    answer: 'Yes. Switch the Audio panel to Dictate & Draw, click Start Mic, and say things like “draw a blue square”, “draw a house on the left”, “write hello”, “use red”, or “clear”. Quick example chips in the panel run the same commands without speaking.',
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
    answer: 'Gesture drawing mode uses MediaPipe Hands to track your hand through your camera (phones and laptops). Point with your index finger while keeping your other fingers curled — that fingertip becomes the brush. Lower your finger to end a stroke. A live camera preview in the Studio helps you stay in frame. Camera access requires HTTPS (or localhost) and permission in your browser.',
  },
  {
    question: 'Can I save my work?',
    answer: 'Yes! Click the "Save" button in the Studio toolbar to save your current sketch to browser local storage. Your saved sketches appear as thumbnails in the bottom history strip. You can reopen any previous sketch or delete ones you no longer need. Note: sketches are stored locally in your browser and are not synced across devices.',
  },
  {
    question: 'Does it really use AI to generate images?',
    answer: 'The current version uses a powerful AI pipeline powered by Gemini 2.5 Flash. It analyzes the visual structure of your sketch and your voice commands to generate precise refinement instructions.',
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
    answer: 'Your sketches are saved locally on your device. When you use AI refinement, the sketch is sent to our secure backend API for processing by the AI model. No data is stored or used for training.',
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
