import { useState, useEffect } from 'react';

/**
 * Returns whether the order window is currently open.
 * Window: 09:30 – 19:30 (9:30 AM – 7:30 PM).
 */
export function useOrderWindow() {
  const check = () => {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const mins = h * 60 + m;
    return mins >= 9 * 60 + 30 && mins < 19 * 60 + 30;
  };

  const [isOpen, setIsOpen] = useState(check);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const tick = () => {
      setIsOpen(check());
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const cur = h * 60 + m;
      if (cur < 9 * 60 + 30) {
        const diff = 9 * 60 + 30 - cur;
        setTimeLeft(`Opens in ${Math.floor(diff / 60)}h ${diff % 60}m`);
      } else if (cur < 19 * 60 + 30) {
        const diff = 19 * 60 + 30 - cur;
        setTimeLeft(`Closes in ${Math.floor(diff / 60)}h ${diff % 60}m`);
      } else {
        setTimeLeft('Opens tomorrow at 9:30 AM');
      }
    };
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);

  return { isOpen, timeLeft };
}
