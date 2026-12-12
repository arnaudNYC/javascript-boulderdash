import { useRef, useState, type PointerEvent, type RefObject } from 'react';
import { DIR, type Dir } from '../game/constants.ts';
import type { Engine } from '../game/engine.ts';
import { dpadDirection } from './dpad.ts';

const ARROWS: { dir: Dir; label: string; className: string }[] = [ // label is the React key
  { dir: DIR.UP, label: 'up', className: 'up' },
  { dir: DIR.LEFT, label: 'left', className: 'left' },
  { dir: DIR.RIGHT, label: 'right', className: 'right' },
  { dir: DIR.DOWN, label: 'down', className: 'down' },
];

const preventMenu = (ev: { preventDefault(): void }) => ev.preventDefault(); // no long-press menu

/** On-screen controls for touch screens: a D-pad you can hold and slide across, plus grab and restart. */
export function TouchControls({ engine }: { engine: RefObject<Engine | null> }) {
  const current = useRef<Dir | null>(null);
  const [active, setActive] = useState<Dir | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  const steer = (dir: Dir | null) => {
    if (dir === current.current) return;
    if (current.current !== null) engine.current?.release(current.current);
    if (dir !== null) engine.current?.press(dir);
    current.current = dir;
    setActive(dir);
  };

  const fromPointer = (ev: PointerEvent<HTMLDivElement>) => {
    const box = ev.currentTarget.getBoundingClientRect();
    steer(dpadDirection(ev.clientX - (box.left + box.width / 2), ev.clientY - (box.top + box.height / 2), box.width / 2));
  };

  const grab = (on: boolean) => {
    engine.current?.setGrab(on);
    setGrabbing(on);
  };

  return (
    <>
      <div
        className="touch-dpad"
        role="group"
        aria-label="Move Rockford"
        onPointerDown={(ev) => {
          ev.currentTarget.setPointerCapture(ev.pointerId); // keep tracking the finger if it slides off
          fromPointer(ev);
        }}
        onPointerMove={(ev) => {
          if (ev.currentTarget.hasPointerCapture(ev.pointerId)) fromPointer(ev);
        }}
        onPointerUp={() => steer(null)}
        onPointerCancel={() => steer(null)}
        onContextMenu={preventMenu}
      >
        {ARROWS.map(({ dir, label, className }) => (
          <span key={label} className={`touch-arrow ${className}`} data-active={active === dir} aria-hidden="true" />
        ))}
      </div>
      <div className="touch-actions">
        <button
          type="button"
          className="touch-button"
          data-active={grabbing}
          onPointerDown={() => grab(true)}
          onPointerUp={() => grab(false)}
          onPointerCancel={() => grab(false)}
          onPointerLeave={() => grab(false)}
          onContextMenu={preventMenu}
        >
          Grab
        </button>
        <button type="button" className="touch-button" onClick={() => engine.current?.restart()} onContextMenu={preventMenu}>
          Restart
        </button>
      </div>
    </>
  );
}
