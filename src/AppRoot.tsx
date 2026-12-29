import { StrictMode, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import App from './App';

/**
 * The single React tree shared by the browser entry (src/main.tsx) and the
 * build-time server entry (src/entry-server.tsx). Hydration requires both to
 * render exactly the same tree — change it here, never in one entry only.
 */
export function AppRoot() {
  // Passive effects run after the hydration commit, when every handler is
  // attached. On server-rendered routes the inline bootstrap (scripts/prerender-
  // route-metadata.mjs) waits for this to replay button taps made before hydration.
  useEffect(() => {
    window.dispatchEvent(new Event('je:hydrated'));
  }, []);

  return (
    <StrictMode>
      {/* Menus and pop-ups keep a plain fade, without movement, for visitors who ask for reduced motion. */}
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </StrictMode>
  );
}
