import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import type { AppConstants, DataSourceMode, PipelineResult, FetchProgress, EIARecord, CacheInfo } from '../types';
import { DEFAULT_CONSTANTS } from '../constants/defaults';
import { getCacheKey, loadCachedData } from '../utils/localStorage';
import { derivedConstants } from '../utils/formatters';

export type AppStatus = 'idle' | 'fetching' | 'processing' | 'complete' | 'error';

interface AppState {
  constants:         AppConstants;
  dataSourceMode:    DataSourceMode;
  status:            AppStatus;
  fetchProgress:     FetchProgress | null;
  error:             string | null;
  rawSectorData:     Record<string, EIARecord[]> | null;
  pipelineResult:    PipelineResult | null;
  selectedChart:     string;
  selectedSectors:   string[];
  selectedDivisions: string[];
  selectedFuels:     string[];
  cacheInfo:         CacheInfo | null;
}

type Action =
  | { type: 'SET_CONSTANTS'; payload: Partial<AppConstants> }
  | { type: 'SET_MODE'; payload: DataSourceMode }
  | { type: 'FETCH_START' }
  | { type: 'FETCH_PROGRESS'; payload: FetchProgress }
  | { type: 'FETCH_DONE'; payload: Record<string, EIARecord[]> }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'SET_RAW_DATA'; payload: Record<string, EIARecord[]> }
  | { type: 'SET_RESULT'; payload: PipelineResult }
  | { type: 'SET_STATUS'; payload: AppStatus }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'SET_CHART'; payload: string }
  | { type: 'SET_SELECTED_SECTORS'; payload: string[] }
  | { type: 'SET_SELECTED_DIVISIONS'; payload: string[] }
  | { type: 'SET_SELECTED_FUELS'; payload: string[] }
  | { type: 'SET_CACHE_INFO'; payload: CacheInfo | null }
  | { type: 'RESET' };

const initialState: AppState = {
  constants:         { ...DEFAULT_CONSTANTS },
  dataSourceMode:    'api',
  status:            'idle',
  fetchProgress:     null,
  error:             null,
  rawSectorData:     null,
  pipelineResult:    null,
  selectedChart:     'Energy Price Indices',
  selectedSectors:   ['Residential'],
  selectedDivisions: ['United States'],
  selectedFuels:     ['Electricity'],
  cacheInfo:         null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_CONSTANTS':
      return { ...state, constants: { ...state.constants, ...action.payload } };
    case 'SET_MODE':
      return { ...state, dataSourceMode: action.payload };
    case 'FETCH_START':
      return { ...state, status: 'fetching', fetchProgress: null, error: null, cacheInfo: null };
    case 'FETCH_PROGRESS':
      return { ...state, fetchProgress: action.payload };
    case 'FETCH_DONE':
      return { ...state, rawSectorData: action.payload };
    case 'FETCH_ERROR':
      return { ...state, status: 'error', error: action.payload };
    case 'SET_RAW_DATA':
      return { ...state, rawSectorData: action.payload };
    case 'SET_RESULT':
      return { ...state, pipelineResult: action.payload, status: 'complete', fetchProgress: null };
    case 'SET_STATUS':
      return { ...state, status: action.payload };
    case 'SET_ERROR':
      return { ...state, status: 'error', error: action.payload };
    case 'SET_CHART':
      return { ...state, selectedChart: action.payload };
    case 'SET_SELECTED_SECTORS':
      return { ...state, selectedSectors: action.payload };
    case 'SET_SELECTED_DIVISIONS':
      return { ...state, selectedDivisions: action.payload };
    case 'SET_SELECTED_FUELS':
      return { ...state, selectedFuels: action.payload };
    case 'SET_CACHE_INFO':
      return { ...state, cacheInfo: action.payload };
    case 'RESET':
      return { ...state, status: 'idle', rawSectorData: null, pipelineResult: null, error: null, fetchProgress: null, cacheInfo: null };
    default:
      return state;
  }
}

interface AppContextValue {
  state:    AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Auto-load from cache on mount
  useEffect(() => {
    const { scenario, benchmarkYear } = derivedConstants(initialState.constants.aeoYear);
    const cacheKey = getCacheKey(initialState.constants.aeoYear, scenario, benchmarkYear);
    const cached = loadCachedData(cacheKey);
    if (cached) {
      dispatch({ type: 'SET_CACHE_INFO', payload: { timestamp: cached.timestamp, fromCache: true } });
      dispatch({ type: 'FETCH_DONE', payload: cached.data });
    }
  }, []);

  // Run pipeline when rawSectorData changes
  const constantsRef = useRef(state.constants);
  constantsRef.current = state.constants;

  useEffect(() => {
    if (!state.rawSectorData) return;
    dispatch({ type: 'SET_STATUS', payload: 'processing' });
    // Defer to next tick to let UI update
    const timer = setTimeout(async () => {
      try {
        const { runPipeline } = await import('../engine/pipeline');
        const result = runPipeline(state.rawSectorData!, constantsRef.current);
        dispatch({ type: 'SET_RESULT', payload: result });

        // Auto-set default filters from result
        const sectors   = [...new Set(result.energyIndicesRows.map(r => String(r[4])))].sort();
        const divisions = [...new Set(result.energyIndicesRows.map(r => String(r[3])))].sort();
        const fuels     = [...new Set(result.energyIndicesRows.map(r => String(r[5])))].sort();
        if (!state.selectedSectors.length)   dispatch({ type: 'SET_SELECTED_SECTORS',   payload: sectors.slice(0, 1) });
        if (!state.selectedDivisions.length) dispatch({ type: 'SET_SELECTED_DIVISIONS', payload: divisions.filter(d => d === 'United States').slice(0, 1) });
        if (!state.selectedFuels.length)     dispatch({ type: 'SET_SELECTED_FUELS',     payload: fuels.filter(f => f === 'Electricity').slice(0, 1) });
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: String(err) });
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [state.rawSectorData]);

  // Re-run pipeline when constants change (if data already loaded)
  useEffect(() => {
    if (!state.rawSectorData || state.status === 'fetching') return;
    dispatch({ type: 'SET_STATUS', payload: 'processing' });
    const timer = setTimeout(async () => {
      try {
        const { runPipeline } = await import('../engine/pipeline');
        const result = runPipeline(state.rawSectorData!, state.constants);
        dispatch({ type: 'SET_RESULT', payload: result });
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: String(err) });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [state.constants]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
