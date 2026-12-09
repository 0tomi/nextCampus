import type { MapaActions, useMapaState } from '@/hooks/useMapaState';

export type MapaProgressState = ReturnType<typeof useMapaState>['progress'];

export type DesktopMapaActions = MapaActions & {
  onAskReset: () => void;
};
