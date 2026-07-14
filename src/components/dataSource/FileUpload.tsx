import { useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { parseUploadedJson, parseUploadedExcel } from '../../engine/excelIO';
import { runPipelineFromExcel } from '../../engine/pipeline';

export default function FileUpload() {
  const { state, dispatch } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  async function handleFile(file: File) {
    const ext = file.name.split('.').pop()?.toLowerCase();
    dispatch({ type: 'SET_STATUS', payload: 'processing' });
    dispatch({ type: 'SET_ERROR', payload: '' });
    try {
      if (ext === 'json') {
        const raw = await parseUploadedJson(file);
        dispatch({ type: 'FETCH_DONE', payload: raw });
      } else if (ext === 'xlsx' || ext === 'xls') {
        const nested = await parseUploadedExcel(file);
        const result = runPipelineFromExcel(nested, state.constants);
        dispatch({ type: 'SET_RESULT', payload: result });
      } else {
        throw new Error('Unsupported file type. Upload a .json or .xlsx file.');
      }
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: String(err) });
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  }

  return (
    <div>
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors
          ${dragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}
      >
        <div className="text-3xl mb-2">📁</div>
        <p className="text-sm font-medium text-gray-700">Drop file here or click to browse</p>
        <p className="text-xs text-gray-500 mt-1">Accepts .json (raw EIA data) or .xlsx (previously generated output)</p>
        <input
          ref={inputRef}
          type="file"
          accept=".json,.xlsx,.xls"
          className="hidden"
          onChange={onInputChange}
        />
      </div>
    </div>
  );
}
