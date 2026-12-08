import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createGame } from '../game/createGame';
import { EditorSession } from '../editor/EditorSession';
import { AssetCatalog } from './editor/AssetCatalog';
import { EditorToolbar } from './editor/EditorToolbar';
import { ObjectInspector } from './editor/ObjectInspector';

export function Game() {
  const host = useRef<HTMLDivElement>(null);
  const [session] = useState(() => new EditorSession());
  const state = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const editing = state.mode === 'editor';

  useEffect(() => {
    if (!host.current) return;
    const game = createGame(host.current, session);
    const observer = new ResizeObserver(() => {
      if (game.isBooted) game.scale.refresh();
    });
    observer.observe(host.current);
    return () => { observer.disconnect(); game.destroy(true); };
  }, [session]);

  return (
    <main className="app">
      <header className="app-header">
        <div><h1>Cooking · {editing ? 'Редактор уровня' : 'Игровой режим'}</h1>
          <p>{editing ? 'Размещайте PNG на сцене 1280 × 720.' : 'Проверьте расстановку и перетащите тестовый квадрат в рабочую зону.'}</p></div>
        <nav aria-label="Режим приложения">
          <button type="button" aria-pressed={editing} onClick={() => session.setMode('editor')}>Редактор</button>
          <button type="button" aria-pressed={!editing} onClick={() => session.setMode('play')}>Проверить в игре</button>
        </nav>
      </header>
      {editing && <EditorToolbar session={session} state={state} />}
      <div className={editing ? 'workspace' : 'workspace play'}>
        {editing && <AssetCatalog session={session} />}
        <div className="viewport">
          <div className="game-host" ref={host} aria-label="Игровая сцена. Управление мышью." />
          {editing && <p className="scene-notice" role="status">{state.notice}</p>}
        </div>
        {editing && <ObjectInspector session={session} state={state} />}
      </div>
    </main>
  );
}
