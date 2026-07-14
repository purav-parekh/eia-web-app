import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { saveApiKey } from '../../utils/localStorage';

export default function ApiKeyInput() {
  const { state, dispatch } = useApp();
  const [show, setShow] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    dispatch({ type: 'SET_CONSTANTS', payload: { apiKey: val } });
    saveApiKey(val);
  }

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">EIA API Key</label>
      <div className="relative flex">
        <input
          type={show ? 'text' : 'password'}
          value={state.constants.apiKey}
          onChange={handleChange}
          placeholder="Enter your EIA API key..."
          className="flex-1 rounded-l border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => setShow(s => !s)}
          className="rounded-r border border-l-0 border-gray-300 px-3 text-xs text-gray-600 hover:bg-gray-50"
        >
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      <p className="text-xs text-gray-500">
        Stored locally in your browser. Get one free at{' '}
        <a href="https://www.eia.gov/opendata/" target="_blank" rel="noreferrer" className="text-blue-600 underline">
          eia.gov/opendata
        </a>
      </p>
    </div>
  );
}
