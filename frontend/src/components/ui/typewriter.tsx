'use client';

import { useState, useEffect, useRef } from 'react';

const PHRASES = [
  'Generate stunning images.',
  'Write compelling text.',
  'Enhance your prompts.',
  'Build anything.',
];

const TYPE_SPEED = 50;
const DELETE_SPEED = 30;
const PAUSE_AFTER = 2000;

export function Typewriter() {
  const [displayed, setDisplayed] = useState('');
  const phraseIdxRef = useRef(0);
  const deletingRef = useRef(false);
  // Keep displayed in a ref so setTimeout callbacks always read fresh value
  const displayedRef = useRef('');

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    function step() {
      const phraseIdx = phraseIdxRef.current;
      const deleting = deletingRef.current;
      const phrase = PHRASES[phraseIdx];
      const current = displayedRef.current;

      if (!deleting && current === phrase) {
        // Fully typed — pause then start deleting
        timer = setTimeout(() => {
          deletingRef.current = true;
          step();
        }, PAUSE_AFTER);
        return;
      }

      let next: string;
      let delay: number;

      if (deleting) {
        if (current.length <= 1) {
          // Done deleting — advance to next phrase
          next = '';
          phraseIdxRef.current = (phraseIdx + 1) % PHRASES.length;
          deletingRef.current = false;
          delay = TYPE_SPEED;
        } else {
          next = current.slice(0, -1);
          delay = DELETE_SPEED;
        }
      } else {
        next = phrase.slice(0, current.length + 1);
        delay = TYPE_SPEED;
      }

      displayedRef.current = next;
      setDisplayed(next);
      timer = setTimeout(step, delay);
    }

    timer = setTimeout(step, TYPE_SPEED);
    return () => clearTimeout(timer);
  }, []); // Runs once — all mutable state lives in refs

  return (
    <span>
      {displayed}
      <span className="animate-pulse">|</span>
    </span>
  );
}
