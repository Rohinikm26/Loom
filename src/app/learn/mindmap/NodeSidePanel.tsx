/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { X, Plus, Edit2, Check } from 'lucide-react';

interface NodeSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  selectedNode: any | null;
  topic: string;
  onUpdateLabel: (id: string, newLabel: string) => void;
  onAddChild: (parentId: string, label: string) => void;
}

export function NodeSidePanel({ isOpen, onClose, selectedNode, topic, onUpdateLabel, onAddChild }: NodeSidePanelProps) {
  const [explanation, setExplanation] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editLabel, setEditLabel] = useState('');
  const [newChildLabel, setNewChildLabel] = useState('');

  useEffect(() => {
    if (isOpen && selectedNode) {
      setExplanation('');
      setLoading(true);
      setIsEditing(false);
      setEditLabel(selectedNode.data.label);

      fetch('/api/mindmap/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, concept: selectedNode.data.label })
      })
      .then(res => res.json())
      .then(data => {
        setExplanation(data.explanation || 'Failed to load explanation.');
        setLoading(false);
      })
      .catch(() => {
        setExplanation('Error loading explanation.');
        setLoading(false);
      });
    }
  }, [isOpen, selectedNode, topic]);

  if (!isOpen || !selectedNode) return null;

  const handleSaveEdit = () => {
    onUpdateLabel(selectedNode.id, editLabel);
    setIsEditing(false);
  };

  const handleAddChild = () => {
    if (newChildLabel.trim()) {
      onAddChild(selectedNode.id, newChildLabel.trim());
      setNewChildLabel('');
    }
  };

  return (
    <div className={`side-panel absolute top-0 right-0 h-full w-80 bg-white shadow-2xl border-l border-gray-200 z-50 flex flex-col transition-transform duration-300 transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      <div className="flex justify-between items-center p-4 border-b">
        <h3 className="font-bold text-lg text-gray-800">Node Details</h3>
        <button onClick={onClose} aria-label="Close panel" className="p-1 hover:bg-gray-100 rounded-full text-gray-500">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <div className="mb-6">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Concept</div>
          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                aria-label="Edit node label"
                className="flex-1 border rounded p-1 text-sm text-gray-900"
                autoFocus
              />
              <button onClick={handleSaveEdit} aria-label="Save label" className="p-1 text-green-600 hover:bg-green-50 rounded">
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between group">
              <div className="font-medium text-lg text-gray-900">{selectedNode.data.label}</div>
              <button onClick={() => setIsEditing(true)} aria-label="Edit label" className="p-1 text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="mb-6">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Explanation</div>
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-sm text-blue-900 leading-relaxed min-h-[80px]">
            {loading ? (
              <div className="flex items-center justify-center h-full space-x-2 py-4">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-150"></div>
              </div>
            ) : (
              explanation
            )}
          </div>
        </div>

        <div className="mt-8 border-t pt-6">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Add Connection</div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newChildLabel}
              onChange={(e) => setNewChildLabel(e.target.value)}
              placeholder="Child node name..."
              aria-label="New child node name"
              className="flex-1 border rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyDown={(e) => e.key === 'Enter' && handleAddChild()}
            />
            <button
              onClick={handleAddChild}
              disabled={!newChildLabel.trim()}
              aria-label="Add child node"
              className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
