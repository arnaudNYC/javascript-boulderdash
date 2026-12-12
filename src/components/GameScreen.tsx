import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { createEngine, type Engine, type LevelInfo } from '../game/engine.ts';
import { loadImage } from '../game/loadImage.ts';
import { TouchControls } from './TouchControls.tsx';
import spritesUrl from '../assets/images/sprites.png';
import upUrl from '../assets/images/up.png';
import downUrl from '../assets/images/down.png';

export function GameScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [level, setLevel] = useState<LevelInfo | null>(null);
  const [fps, setFps] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;

    loadImage(spritesUrl)
      .then((sprites) => {
        if (disposed) return;
        engineRef.current = createEngine({
          canvas,
          sprites,
          storage: window.localStorage,
          onLevel: setLevel,
          onFps: setFps,
        });
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));

    return () => {
      disposed = true;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const isFirst = !level || level.index === 0;
  const isLast = !level || level.index === level.count - 1;

  return (
    <div id="boulderdash">
      <div id="header">
        <button type="button" className="level-nav" disabled={isFirst} onClick={() => engineRef.current?.prev()} title="previous level">
          <img src={upUrl} alt="previous level" />
        </button>
        <button type="button" className="level-nav" disabled={isLast} onClick={() => engineRef.current?.next()} title="next level">
          <img src={downUrl} alt="next level" />
        </button>
        <span id="description">{level?.description ?? 'Boulderdash'}</span>
        <Link id="help" to="/help">instructions</Link>
      </div>
      <canvas id="canvas" ref={canvasRef}>
        Sorry, this game needs a browser that supports the &lt;canvas&gt; element
      </canvas>
      <TouchControls engine={engineRef} />
      <div id="keys">
        {error ? `Could not load the game: ${error}` : <>Use the <b>arrow</b> keys to control Rockford.</>}
      </div>
      {fps !== null && <div id="stats">{fps} FPS</div>}
    </div>
  );
}
