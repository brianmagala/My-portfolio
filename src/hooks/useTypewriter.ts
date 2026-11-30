import { useState, useEffect } from 'react';

interface UseTypewriterOptions {
  words: readonly string[];
  typeSpeed?: number;
  deleteSpeed?: number;
  pauseDuration?: number;
  nextWordDelay?: number;
}

type TypewriterPhase = 'typing' | 'pausing' | 'deleting' | 'waiting';

export function useTypewriter({
  words,
  typeSpeed = 80,
  deleteSpeed = 40,
  pauseDuration = 2000,
  nextWordDelay = 280,
}: UseTypewriterOptions) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<TypewriterPhase>('typing');

  useEffect(() => {
    if (!words.length) return;

    const currentWord = words[wordIndex % words.length];
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (phase === 'typing') {
      if (text.length < currentWord.length) {
        timeoutId = setTimeout(() => {
          setText(currentWord.slice(0, text.length + 1));
        }, typeSpeed);
      } else {
        setPhase('pausing');
      }
    } else if (phase === 'pausing') {
      timeoutId = setTimeout(() => {
        setPhase('deleting');
      }, pauseDuration);
    } else if (phase === 'deleting') {
      if (text.length > 0) {
        timeoutId = setTimeout(() => {
          setText(currentWord.slice(0, text.length - 1));
        }, deleteSpeed);
      } else {
        setPhase('waiting');
      }
    } else if (phase === 'waiting') {
      timeoutId = setTimeout(() => {
        setWordIndex((prev) => (prev + 1) % words.length);
        setPhase('typing');
      }, nextWordDelay);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [words, wordIndex, text, phase, typeSpeed, deleteSpeed, pauseDuration, nextWordDelay]);

  return {
    text,
    wordIndex: words.length ? wordIndex % words.length : 0,
    isPaused: phase === 'pausing' || phase === 'waiting',
    isTyping: phase === 'typing',
    isDeleting: phase === 'deleting',
  };
}
