import { useCallback, useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { AlgorithmStep } from '../types';
import { motionDuration } from '../animation/motion';
import '../styles/Canvas.css';

interface CanvasProps {
  currentStep: AlgorithmStep | null;
  numRows: number;
  speed: number;
}

interface TriangleNode {
  id: string;
  row: number;
  col: number;
  value: number;
  x: number;
  y: number;
  status: 'current' | 'compare' | 'visited' | 'done' | 'idle';
}

export function Canvas({ currentStep, numRows, speed }: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const groupRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  const zoom = useCallback((factor: number) => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current).call(zoomRef.current.scaleBy, factor);
    }
  }, []);

  const resetView = useCallback(() => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current).call(zoomRef.current.transform, d3.zoomIdentity);
    }
  }, []);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const defs = svg.append('defs');
    defs.append('marker').attr('id', 'triangle-arrowhead').attr('viewBox', '0 -5 10 10')
      .attr('refX', 8).attr('refY', 0).attr('markerWidth', 6).attr('markerHeight', 6)
      .attr('orient', 'auto').append('path').attr('d', 'M0,-5L10,0L0,5').attr('fill', 'var(--warning-color)');

    const group = svg.append('g').attr('class', 'triangle-world');
    group.append('g').attr('class', 'layer-edges');
    group.append('g').attr('class', 'layer-arrows');
    group.append('g').attr('class', 'layer-nodes');
    group.append('g').attr('class', 'layer-labels');
    groupRef.current = group;

    const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.35, 3])
      .on('zoom', (event) => group.attr('transform', event.transform.toString()));
    zoomRef.current = zoomBehavior;
    svg.call(zoomBehavior).on('dblclick.zoom', null);

    const observer = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = containerRef.current!;
      svg.attr('viewBox', `0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`);
      const transform = d3.zoomIdentity.translate(width / 2, Math.max(52, height * 0.12));
      svg.call(zoomBehavior.transform, transform);
    });
    if (containerRef.current) observer.observe(containerRef.current);
    const readyFrame = window.requestAnimationFrame(() => setCanvasReady(true));
    return () => {
      window.cancelAnimationFrame(readyFrame);
      observer.disconnect();
      svg.on('.zoom', null);
      group.remove();
      defs.remove();
      groupRef.current = null;
      zoomRef.current = null;
      setCanvasReady(false);
    };
  }, []);

  useEffect(() => {
    if (!currentStep || !groupRef.current || !containerRef.current) return;
    const group = groupRef.current;
    const { clientWidth: width } = containerRef.current;
    const compact = numRows > 10;
    const radius = Math.max(12, Math.min(25, (width - 64) / (numRows * 2.6)));
    const horizontalSpacing = radius * 2.45;
    const verticalSpacing = radius * 2.25;
    const originY = 0;
    const triangle = currentStep.triangleState;
    const active = currentStep.activeNode;
    const comparing = new Set((currentStep.computingNodes ?? []).map(([row, col]) => `${row}:${col}`));
    const completed = new Set((currentStep.completedNodes ?? []).map(([row, col]) => `${row}:${col}`));
    const finalStep = currentStep.operation === 'done';
    const nodes: TriangleNode[] = triangle.flatMap((values, row) => values.map((value, col) => {
      const key = `${row}:${col}`;
      const status = finalStep ? 'done'
        : active?.[0] === row && active[1] === col ? 'current'
          : comparing.has(key) ? 'compare' : completed.has(key) ? 'visited' : 'idle';
      return { id: `cell-${row}-${col}`, row, col, value,
        x: -(row * horizontalSpacing) / 2 + col * horizontalSpacing,
        y: originY + row * verticalSpacing, status };
    }));
    const nodeById = new Map(nodes.map(node => [node.id, node]));
    const edges = nodes.flatMap(node => node.row === 0 ? [] : [node.col > 0 ? {
      id: `edge-${node.row - 1}-${node.col - 1}-${node.row}-${node.col}`, from: nodeById.get(`cell-${node.row - 1}-${node.col - 1}`)!, to: node,
    } : null, node.col < node.row ? {
      id: `edge-${node.row - 1}-${node.col}-${node.row}-${node.col}`, from: nodeById.get(`cell-${node.row - 1}-${node.col}`)!, to: node,
    } : null].filter((edge): edge is { id: string; from: TriangleNode; to: TriangleNode } => edge !== null));
    const duration = motionDuration('position', speed, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    group.attr('data-motion-duration', duration);

    const edgeLayer = group.select<SVGGElement>('.layer-edges');
    const edgeJoin = edgeLayer.selectAll<SVGLineElement, typeof edges[number]>('line.triangle-edge')
      .data(edges, edge => edge.id);
    edgeJoin.exit().interrupt().remove();
    edgeJoin.enter().append('line').attr('class', 'triangle-edge')
      .merge(edgeJoin)
      .interrupt('position').transition('position').duration(duration)
      .attr('x1', edge => edge.from.x).attr('y1', edge => edge.from.y + radius)
      .attr('x2', edge => edge.to.x).attr('y2', edge => edge.to.y - radius);

    const nodeLayer = group.select<SVGGElement>('.layer-nodes');
    const nodeJoin = nodeLayer.selectAll<SVGGElement, TriangleNode>('g.triangle-node')
      .data(nodes, node => node.id);
    nodeJoin.exit().interrupt().remove();
    const entered = nodeJoin.enter().append('g').attr('class', 'triangle-node').attr('data-node-id', node => node.id)
      .attr('transform', node => `translate(${node.x},${node.y})`);
    entered.append('circle');
    entered.append('text').attr('class', 'value-label').attr('text-anchor', 'middle').attr('dy', '0.35em');
    entered.append('text').attr('class', 'annotation-text').attr('text-anchor', 'middle');
    entered.append('text').attr('class', 'node-index').attr('text-anchor', 'middle');
    const merged = entered.merge(nodeJoin).attr('data-status', node => node.status)
      .classed('active', node => node.status === 'current')
      .classed('computing', node => node.status === 'compare')
      .classed('completed', node => node.status === 'visited');
    merged.interrupt('position').transition('position').duration(duration).attr('transform', node => `translate(${node.x},${node.y})`);
    merged.select('circle').attr('r', radius);
    merged.select('.value-label').attr('font-size', compact ? 11 : radius * 0.72).text(node => node.value);
    merged.select('.annotation-text').attr('y', radius + 13).text(node => node.status === 'compare' ? '依赖' : '');
    merged.select('.node-index').attr('y', radius + 26).attr('font-size', 9).text(node => `[${node.row}][${node.col}]`);

    const arrows = currentStep.dataFlows ?? (currentStep.dataFlow ? [currentStep.dataFlow] : []);
    const arrowLayer = group.select<SVGGElement>('.layer-arrows');
    const arrowJoin = arrowLayer.selectAll<SVGGElement, NonNullable<AlgorithmStep['dataFlow']>>('g.data-flow')
      .data(arrows, (_, index) => `current-flow-${index}`);
    arrowJoin.exit().interrupt().remove();
    const arrowEnter = arrowJoin.enter().append('g').attr('class', 'data-flow');
    arrowEnter.append('path').attr('class', 'arrow-line').attr('marker-end', 'url(#triangle-arrowhead)');
    arrowEnter.append('text').attr('class', 'arrow-label').attr('text-anchor', 'middle');
    const arrowMerged = arrowEnter.merge(arrowJoin).interrupt();
    arrowMerged.select('path').attr('d', (flow, index) => {
      const from = nodes.find(node => node.row === flow.from[0] && node.col === flow.from[1]);
      const to = nodes.find(node => node.row === flow.to[0] && node.col === flow.to[1]);
      const separation = arrows.length > 1 ? (index === 0 ? -10 : 10) : 0;
      return from && to ? `M${from.x},${from.y + radius} Q${(from.x + to.x) / 2 + separation},${(from.y + to.y) / 2 - radius} ${to.x},${to.y - radius}` : '';
    });
    arrowMerged.select('text').attr('x', flow => ((nodes.find(node => node.row === flow.from[0] && node.col === flow.from[1])?.x ?? 0) + (nodes.find(node => node.row === flow.to[0] && node.col === flow.to[1])?.x ?? 0)) / 2)
      .attr('y', flow => ((nodes.find(node => node.row === flow.from[0] && node.col === flow.from[1])?.y ?? 0) + (nodes.find(node => node.row === flow.to[0] && node.col === flow.to[1])?.y ?? 0)) / 2 - radius)
      .text((flow, index) => arrows.length > 1 && index > 0 ? '' : flow.label);

    const rowLabels = triangle.map((_, row) => ({ id: `row-${row}`, row, x: -(row * horizontalSpacing) / 2 - radius - 12, y: originY + row * verticalSpacing + 4 }));
    const labelLayer = group.select<SVGGElement>('.layer-labels');
    const labelJoin = labelLayer.selectAll<SVGTextElement, typeof rowLabels[number]>('text.row-label')
      .data(rowLabels, label => label.id);
    labelJoin.exit().remove();
    labelJoin.enter().append('text').attr('class', 'row-label').attr('text-anchor', 'end')
      .merge(labelJoin).attr('x', label => label.x).attr('y', label => label.y).text(label => `第${label.row + 1}行`);
    const annotation = currentStep.annotation;
    const annotationData = annotation ? [{ id: 'formula', x: -(annotation.position[0] * horizontalSpacing) / 2 + annotation.position[1] * horizontalSpacing,
      y: originY + annotation.position[0] * verticalSpacing - radius - 13, text: annotation.text }] : [];
    const annotationJoin = labelLayer.selectAll<SVGTextElement, typeof annotationData[number]>('text.formula-text')
      .data(annotationData, label => label.id);
    annotationJoin.exit().remove();
    annotationJoin.enter().append('text').attr('class', 'formula-text').attr('text-anchor', 'middle')
      .merge(annotationJoin).attr('x', label => label.x).attr('y', label => label.y).text(label => label.text);
  }, [canvasReady, currentStep, numRows, speed]);

  const currentIndex = currentStep?.id ?? 0;
  const total = currentStep ? currentStep.triangleState.flat().length : 0;
  const rowCount = currentStep?.triangleState.length ?? 0;
  const operationLabel: Record<AlgorithmStep['operation'], string> = {
    init: '初始化', visit: '逐行构造', insert: '设置边界', compare: '比较求和', done: '构造完成',
  };

  return (
    <div className="canvas-container" ref={containerRef}>
      <svg ref={svgRef} className="canvas-svg" role="img" aria-label="杨辉三角算法动画" />
      <section className="step-info" aria-live="polite">
        <div className="step-info-heading"><span className="step-info-title">步骤 {currentStep ? currentIndex + 1 : 0}</span>
          <span className="operation-badge" data-operation={currentStep?.operation ?? 'init'}>{currentStep ? operationLabel[currentStep.operation] : '准备开始'}</span></div>
        <div className="step-info-desc">{currentStep?.narration ?? '准备开始生成杨辉三角。'}</div>
        <div className="canvas-legend" aria-label="节点状态图例"><span><i className="legend-current" />当前</span><span><i className="legend-compare" />依赖</span><span><i className="legend-visited" />已访问</span><span><i className="legend-done" />最终结果</span></div>
        <div className="canvas-metrics"><span>行数 <b>{rowCount}/{numRows}</b></span><span>已生成 <b>{total}</b> 项</span></div>
      </section>
      <div className="canvas-controls">
        <button className="canvas-control-btn" onClick={() => zoom(1.2)} title="放大" aria-label="放大">+</button>
        <button className="canvas-control-btn" onClick={() => zoom(1 / 1.2)} title="缩小" aria-label="缩小">−</button>
        <button className="canvas-control-btn" onClick={resetView} title="重置视图" aria-label="重置视图">↺</button>
      </div>
    </div>
  );
}
