import React, { useEffect } from 'react';
import { cyberAudio } from '../utils/cyberAudio';

const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], input[type="submit"], summary';

function isDisabledElement(el: Element): boolean {
  return (
    el.hasAttribute('disabled') ||
    el.getAttribute('aria-disabled') === 'true'
  );
}

export const CyberSoundSystem: React.FC = () => {
  useEffect(() => {
    const handleUnlock = () => {
      cyberAudio.unlock();
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const target = event.target as Element | null;
      if (!target) return;

      const interactive = target.closest(INTERACTIVE_SELECTOR);
      if (!interactive || isDisabledElement(interactive)) return;

      const related = event.relatedTarget as Element | null;
      if (related && interactive.contains(related)) return;

      cyberAudio.hover();
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target) return;

      const interactive = target.closest(INTERACTIVE_SELECTOR);
      if (!interactive || isDisabledElement(interactive)) return;
      if (interactive.getAttribute('data-sfx-silent') === 'true') return;

      cyberAudio.click();
    };

    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    document.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('click', handleClick);
    };
  }, []);

  return null;
};
