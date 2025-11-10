import { useEffect, useRef, useMemo } from 'react';
import type { MindMap, Node } from '../../types/index';
import './MindMapCanvas.css';

interface MindMapCanvasProps {
  mindmap: MindMap;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

export default function MindMapCanvas({
  mindmap,
  selectedNodeId,
  onSelectNode,
}: MindMapCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const nodePositions = useMemo(() => {
    const positions = new Map<string, { x: number; y: number }>();
    const root = mindmap.nodes.get(mindmap.rootNodeId);

    if (!root) return positions;

    const calculatePositions = (nodeId: string, x: number, y: number, angleStart: number) => {
      positions.set(nodeId, { x, y });

      const node = mindmap.nodes.get(nodeId);
      if (!node || !node.children.length) return;

      const childCount = node.children.length;
      const angleSpan = Math.PI * 1.5;
      const radius = 150;

      node.children.forEach((childId, index) => {
        const angle = angleStart - angleSpan / 2 + (angleSpan / (childCount - 1 || 1)) * index;
        const childX = x + Math.cos(angle) * radius;
        const childY = y + Math.sin(angle) * radius;
        calculatePositions(childId, childX, childY, angle);
      });
    };

    calculatePositions(mindmap.rootNodeId, 400, 300, 0);
    return positions;
  }, [mindmap]);

  useEffect(() => {
    renderCanvas();
  }, [mindmap, selectedNodeId, nodePositions]);

  const renderCanvas = () => {
    const svg = svgRef.current;
    if (!svg) return;

    // Clear SVG
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    // Draw connections
    const root = mindmap.nodes.get(mindmap.rootNodeId);
    if (root) {
      drawConnections(root);
    }

    // Draw nodes
    mindmap.nodes.forEach((node) => {
      drawNode(node);
    });
  };

  const drawConnections = (node: Node) => {
    const nodePos = nodePositions.get(node.id);
    if (!nodePos) return;

    node.children.forEach((childId) => {
      const childPos = nodePositions.get(childId);
      if (!childPos) return;

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', String(nodePos.x));
      line.setAttribute('y1', String(nodePos.y));
      line.setAttribute('x2', String(childPos.x));
      line.setAttribute('y2', String(childPos.y));
      line.setAttribute('stroke', '#bdc3c7');
      line.setAttribute('stroke-width', '2');
      line.setAttribute('class', 'connection-line');

      svgRef.current?.appendChild(line);

      const childNode = mindmap.nodes.get(childId);
      if (childNode) {
        drawConnections(childNode);
      }
    });
  };

  const drawNode = (node: Node) => {
    const pos = nodePositions.get(node.id);
    if (!pos) return;

    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.setAttribute('class', `node ${selectedNodeId === node.id ? 'selected' : ''}`);
    group.style.cursor = 'pointer';

    // Draw node background
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    const isRoot = node.id === mindmap.rootNodeId;
    const width = isRoot ? 140 : 100;
    const height = 50;

    rect.setAttribute('x', String(pos.x - width / 2));
    rect.setAttribute('y', String(pos.y - height / 2));
    rect.setAttribute('width', String(width));
    rect.setAttribute('height', String(height));
    rect.setAttribute('rx', '8');
    rect.setAttribute('fill', node.style.backgroundColor || '#4A90E2');
    rect.setAttribute('stroke', selectedNodeId === node.id ? '#ff6b6b' : 'transparent');
    rect.setAttribute('stroke-width', '2');

    // Add hover effect
    rect.addEventListener('mouseenter', () => {
      if (selectedNodeId !== node.id) {
        rect.setAttribute('stroke', '#333');
        rect.setAttribute('stroke-width', '1');
        rect.setAttribute('opacity', '0.8');
      }
    });

    rect.addEventListener('mouseleave', () => {
      if (selectedNodeId !== node.id) {
        rect.setAttribute('stroke', 'transparent');
        rect.setAttribute('opacity', '1');
      }
    });

    // Draw text
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', String(pos.x));
    text.setAttribute('y', String(pos.y + 5));
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('fill', node.style.textColor || '#ffffff');
    text.setAttribute('font-size', String(node.style.fontSize || 14));
    text.setAttribute('font-weight', node.style.fontWeight || 'normal');
    text.setAttribute('pointer-events', 'none');
    text.textContent = node.label.length > 10 ? node.label.substring(0, 10) + '...' : node.label;

    group.appendChild(rect);
    group.appendChild(text);

    group.addEventListener('click', (e) => {
      e.stopPropagation();
      onSelectNode(node.id);
    });

    svgRef.current?.appendChild(group);
  };

  return (
    <div className="mindmap-canvas" ref={canvasRef}>
      <svg ref={svgRef} className="mindmap-svg"></svg>
      <div className="canvas-controls">
        <p className="canvas-hint">Click nodes to select • Tab to add child • Delete to remove • Ctrl+S to save</p>
      </div>
    </div>
  );
}
