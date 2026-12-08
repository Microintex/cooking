import type { EditorSession, EditorState } from '../../editor/EditorSession';
import { editorConfig } from '../../editor/editorConfig';
import { sceneConfig } from '../../game/config/sceneConfig';
import type { SceneObjectConfig } from '../../game/config/sceneConfig';
import { assets } from '../../game/data/assets';
import { NumberField } from './NumberField';

export function ObjectInspector({ session, state }: { session: EditorSession; state: EditorState }) {
  const object = state.level.objects.find(object => object.id === state.selectedId);
  const asset = assets.find(asset => asset.key === object?.assetKey);
  const change = (patch: Partial<SceneObjectConfig>) => {
    if (object) session.changeObject(object.id, patch);
  };
  const resize = (axis: 'width' | 'height', value: number) => {
    if (!object) return;
    const ratio = asset ? asset.width / asset.height : object.width / object.height;
    const width = axis === 'width' ? value : Math.round(value * ratio);
    const height = axis === 'height' ? value : Math.round(value / ratio);
    change({ width: Math.max(1, Math.min(editorConfig.maxDimension, width)), height: Math.max(1, Math.min(editorConfig.maxDimension, height)) });
  };

  return (
    <aside className="panel inspector" aria-label="Свойства и объекты">
      <section className="properties">
        <h2>Свойства</h2>
        {object ? <div key={object.id}>
          <p className="object-name" title={object.assetKey}>{object.assetKey.split('/').at(-1)}</p>
          {!asset && <p className="warning">PNG отсутствует в каталоге. Объект сохранён в уровне, но не отображается.</p>}
          <div className="field-pair">
            <NumberField label="X" value={object.x} min={-editorConfig.maxDimension} max={editorConfig.maxDimension} onCommit={x => change({ x })} />
            <NumberField label="Y" value={object.y} min={-editorConfig.maxDimension} max={editorConfig.maxDimension} onCommit={y => change({ y })} />
            <NumberField label="Ширина" value={object.width} min={1} max={editorConfig.maxDimension} onCommit={value => resize('width', value)} />
            <NumberField label="Высота" value={object.height} min={1} max={editorConfig.maxDimension} onCommit={value => resize('height', value)} />
            <NumberField label="Поворот, °" value={object.rotation ?? 0} min={-360} max={360} onCommit={rotation => change({ rotation })} />
            <NumberField label="Слой" value={object.depth} min={-editorConfig.maxDepth} max={editorConfig.maxDepth} onCommit={depth => change({ depth })} />
          </div>
          <p className="hint">Размер меняется с сохранением пропорций. Чем больше слой, тем ближе объект.</p>
          <button type="button" onClick={() => change({
            x: sceneConfig.width / 2, y: sceneConfig.height / 2,
            width: sceneConfig.width, height: sceneConfig.height, rotation: 0,
          })}>Вписать в сцену</button>
          <label className="check"><input type="checkbox" checked={object.locked ?? false} onChange={event => change({ locked: event.target.checked })} />Заблокировать перемещение</label>
          <details>
            <summary>Взаимодействия в игре</summary>
            <label className="check"><input type="checkbox" checked={object.interactive} onChange={event => change({ interactive: event.target.checked })} />Реагирует на нажатие</label>
            <label className="check"><input type="checkbox" checked={object.draggable} onChange={event => change({ draggable: event.target.checked })} />Можно перетаскивать</label>
            <p className="hint">Эти флаги действуют в игровом режиме. В редакторе перемещаются все незаблокированные объекты.</p>
          </details>
          <button type="button" className="danger" onClick={() => session.removeSelected()}>Удалить объект</button>
        </div> : <p className="hint">Выберите объект на сцене или в списке ниже.</p>}
      </section>
      <section className="layers">
        <h2>Объекты <span className="count">{state.level.objects.length}</span></h2>
        <p className="hint">Сверху — передний слой. Заблокированный фон можно выбрать здесь.</p>
        <div className="layer-list">
          {[...state.level.objects].map((object, index) => ({ object, index }))
            .sort((a, b) => b.object.depth - a.object.depth || b.index - a.index)
            .map(({ object }) => <button type="button" key={object.id} className={object.id === state.selectedId ? 'layer selected' : 'layer'}
              onClick={() => session.select(object.id)} aria-pressed={object.id === state.selectedId} title={object.assetKey}>
              <span>{object.assetKey.split('/').at(-1)}</span>
              <small>{object.locked ? '🔒 ' : ''}{object.depth}</small>
            </button>)}
        {!state.level.objects.length && <p className="hint">Расстановка пока пустая.</p>}
        </div>
      </section>
    </aside>
  );
}
