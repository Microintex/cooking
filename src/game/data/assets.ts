export interface AssetDefinition {
  key: string;
  path: string;
  width: number;
  height: number;
}

// Каталог обновляется командой npm run assets и перед запуском dev/build.
export const assets: readonly AssetDefinition[] = catalog;
import catalog from './assetCatalog.json';

