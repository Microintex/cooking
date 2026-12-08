import { useRef } from 'react';
import type { EditorSession, EditorState } from '../../editor/EditorSession';
import { editorConfig } from '../../editor/editorConfig';

export function EditorToolbar({ session, state }: { session: EditorSession; state: EditorState }) {
  const fileInput = useRef<HTMLInputElement>(null);

  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state.level, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'cooking-level.json';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    session.notify('JSON подготовлен к скачиванию. Сохраните его как резервную копию уровня.');
  };

  return <div className="editor-toolbar" aria-label="Настройки редактора">
    <button type="button" onClick={download}>Скачать JSON</button>
    <button type="button" onClick={() => fileInput.current?.click()} title="Заменяет текущую расстановку содержимым файла">Загрузить JSON</button>
    <input ref={fileInput} className="file-input" type="file" accept=".json,application/json" aria-label="Файл уровня"
      onChange={async event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        try {
          if (file.size > editorConfig.maxFileBytes) throw new Error('Файл слишком большой. Максимум — 2 МБ.');
          session.importLevel(await file.text());
        } catch (error) {
          session.notify(`Уровень не загружен. ${error instanceof SyntaxError ? 'Файл не является корректным JSON.' : error instanceof Error ? error.message : 'Проверьте файл.'}`);
        }
      }} />
    <label className="check"><input type="checkbox" checked={state.showGrid} onChange={event => session.setGrid({ showGrid: event.target.checked })} />Сетка</label>
    <label className="check"><input type="checkbox" checked={state.snapToGrid} onChange={event => session.setGrid({ snapToGrid: event.target.checked })} />Привязка</label>
    <label className="grid-step">Шаг<select value={state.gridSize} onChange={event => session.setGrid({ gridSize: Number(event.target.value) })}>
      {editorConfig.gridSizes.map(size => <option key={size} value={size}>{size} px</option>)}
    </select></label>
    <span className="storage-notice">{state.storageNotice}</span>
  </div>;
}
