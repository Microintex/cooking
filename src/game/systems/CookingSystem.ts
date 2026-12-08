export interface PlacementAction {
  type: 'placed';
  objectId: string;
  zoneId: string;
  x: number;
  y: number;
}

export class CookingSystem {
  private readonly history: PlacementAction[] = [];

  recordPlacement(action: PlacementAction): void {
    this.history.push({ ...action });
  }

  get actions(): readonly PlacementAction[] {
    return this.history.map((action) => ({ ...action }));
  }
}
