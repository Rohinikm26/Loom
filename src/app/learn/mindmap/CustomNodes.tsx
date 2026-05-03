import { Handle, Position } from '@xyflow/react';

export function RootNode({ data }: { data: { label: string } }) {
  return (
    <div className="px-6 py-4 rounded-xl shadow-lg bg-purple-600 text-white border-2 border-purple-800 font-bold text-lg text-center min-w-[150px]">
      <Handle type="target" position={Position.Top} className="!bg-purple-800" />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} className="!bg-purple-800" />
    </div>
  );
}

export function BranchNode({ data }: { data: { label: string } }) {
  return (
    <div className="px-4 py-2 rounded-lg shadow-md bg-teal-500 text-white border border-teal-700 font-semibold text-center min-w-[120px]">
      <Handle type="target" position={Position.Top} className="!bg-teal-700" />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} className="!bg-teal-700" />
    </div>
  );
}

export function LeafNode({ data }: { data: { label: string } }) {
  return (
    <div className="px-3 py-1 rounded shadow-sm bg-gray-200 text-gray-800 border border-gray-400 text-sm text-center min-w-[100px]">
      <Handle type="target" position={Position.Top} className="!bg-gray-500" />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} className="!bg-gray-500" />
    </div>
  );
}
