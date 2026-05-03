/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useState, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { RootNode, BranchNode, LeafNode } from './CustomNodes';
import { NodeSidePanel } from './NodeSidePanel';

const nodeTypes = {
  root: RootNode,
  branch: BranchNode,
  leaf: LeafNode,
};

interface MindMapCanvasProps {
  initialNodes: any[];
  initialEdges: any[];
  topic: string;
  onSaveMap?: (nodes: Node[], edges: Edge[]) => void;
  onExport?: (nodes: Node[], edges: Edge[]) => void;
}

// Simple layout function since Gemini doesn't give X/Y coordinates
const generateLayout = (nodes: any[], edges: any[]) => {
  const rootNodes = nodes.filter(n => n.type === 'root');
  if (rootNodes.length === 0) return nodes;

  const root = rootNodes[0];
  root.position = { x: 400, y: 300 };

  const branches = nodes.filter(n => n.type === 'branch');
  const leaves = nodes.filter(n => n.type === 'leaf');

  branches.forEach((branch, i) => {
    const angle = (i / branches.length) * 2 * Math.PI;
    const radius = 250;
    branch.position = {
      x: root.position.x + radius * Math.cos(angle),
      y: root.position.y + radius * Math.sin(angle),
    };
  });

  leaves.forEach((leaf, i) => {
    // Find its parent branch via edges
    const edge = edges.find(e => e.target === leaf.id);
    const parent = edge ? branches.find(b => b.id === edge.source) : root;
    if (parent) {
      const angle = (i / leaves.length) * 2 * Math.PI;
      const radius = 150;
      leaf.position = {
        x: parent.position.x + radius * Math.cos(angle) + (Math.random() * 50 - 25),
        y: parent.position.y + radius * Math.sin(angle) + (Math.random() * 50 - 25),
      };
    } else {
      leaf.position = { x: 400 + Math.random() * 400 - 200, y: 300 + Math.random() * 400 - 200 };
    }
  });

  return nodes.map(n => ({
    ...n,
    data: { label: n.label, ...n.data }
  }));
};

export function MindMapCanvas({ initialNodes, initialEdges, topic, onSaveMap, onExport }: MindMapCanvasProps) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  useEffect(() => {
    const layoutedNodes = generateLayout(initialNodes, initialEdges);
    setNodes(layoutedNodes);
    setEdges(initialEdges.map((e, i) => ({ ...e, id: `e-${e.source}-${e.target}-${i}` })));
  }, [initialNodes, initialEdges]);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node);
  }, []);

  const handleUpdateLabel = (id: string, newLabel: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          node.data = { ...node.data, label: newLabel };
        }
        return node;
      })
    );
    if (selectedNode && selectedNode.id === id) {
      setSelectedNode({ ...selectedNode, data: { ...selectedNode.data, label: newLabel } });
    }
  };

  const handleAddChild = (parentId: string, label: string) => {
    const parentNode = nodes.find(n => n.id === parentId);
    if (!parentNode) return;

    const newId = `node-${Date.now()}`;
    const newNode: Node = {
      id: newId,
      type: 'leaf',
      position: {
        x: parentNode.position.x + 100 + Math.random() * 100,
        y: parentNode.position.y + 100 + Math.random() * 100,
      },
      data: { label },
    };

    const newEdge: Edge = {
      id: `e-${parentId}-${newId}`,
      source: parentId,
      target: newId,
    };

    setNodes((nds) => [...nds, newNode]);
    setEdges((eds) => [...eds, newEdge]);
  };

  return (
    <div className="w-full h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={() => setSelectedNode(null)}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background color="#ccc" gap={16} id="mindmap-bg" />
        <Controls />
        <MiniMap />
        <Panel position="top-right" className="flex gap-2">
          {onSaveMap && (
            <button
              onClick={() => onSaveMap(nodes, edges)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium shadow hover:bg-green-700 transition"
            >
              Share / Save
            </button>
          )}
          {onExport && (
            <button
              onClick={() => onExport(nodes, edges)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium shadow hover:bg-blue-700 transition"
            >
              Export to Drive
            </button>
          )}
        </Panel>
      </ReactFlow>

      <NodeSidePanel
        isOpen={selectedNode !== null}
        onClose={() => setSelectedNode(null)}
        selectedNode={selectedNode}
        topic={topic}
        onUpdateLabel={handleUpdateLabel}
        onAddChild={handleAddChild}
      />
    </div>
  );
}
