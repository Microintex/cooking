import { useState } from 'react';
import { assets } from '../../game/data/assets';
import type { EditorSession } from '../../editor/EditorSession';

const folderOf = (key: string) => key.split('/').slice(0, -1).join('/') || '.';
const categories = [...new Set(assets.map(asset => folderOf(asset.key)))];

export function AssetCatalog({ session }: { session: EditorSession }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const filtered = assets.filter(asset => asset.key.toLowerCase().includes(query.toLowerCase())
    && (!category || folderOf(asset.key) === category));

  return (
    <aside className="panel catalog" aria-label="Каталог ассетов">
      <h2>Ассеты <span className="count">{assets.length}</span></h2>
      <p className="hint">Нажмите на PNG, чтобы добавить копию в центр сцены.</p>
      <label>Поиск<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Название файла" /></label>
      <label>Папка<select value={category} onChange={event => setCategory(event.target.value)}>
        <option value="">Все папки</option>
        {categories.map(folder => <option key={folder} value={folder}>{folder === '.' ? 'Корень' : folder.replace(/^assets_codex\//, '')}</option>)}
      </select></label>
      <div className="asset-list">
        {filtered.map(asset => (
          <button type="button" className="asset-card" key={asset.key} onClick={() => session.add(asset.key)}
            aria-label={`Добавить ${asset.key}`} title={asset.key}>
            <img src={asset.path} alt="" loading="lazy" />
            <span>{asset.key.split('/').at(-1)}</span>
          </button>
        ))}
        {!filtered.length && <p className="hint">PNG не найдены.</p>}
      </div>
    </aside>
  );
}
