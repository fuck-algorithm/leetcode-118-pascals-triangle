import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { AlgorithmStep, CanvasTransform } from '../types';
import '../styles/Canvas.css';

interface CanvasProps {
  currentStep: AlgorithmStep | null;
  numRows: number;
}

export function Canvas({ currentStep, numRows }: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<CanvasTransform>({ x: 0, y: 0, scale: 1 });

  const handleZoomIn = useCallback(() => {
    setTransform(prev => ({ ...prev, scale: Math.min(prev.scale * 1.2, 3) }));
  }, []);

  const handleZoomOut = useCallback(() => {
    setTransform(prev => ({ ...prev, scale: Math.max(prev.scale / 1.2, 0.3) }));
  }, []);

  const handleReset = useCallback(() => {
    setTransform({ x: 0, y: 0, scale: 1 });
  }, []);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !currentStep) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container.clientWidth;

    // 清除之前的内容
    svg.selectAll('*').remove();

    // 创建箭头标记
    const defs = svg.append('defs');
    defs.append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 8)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#f59e0b');

    // 计算画布高度
    const height = container.clientHeight;
    
    // 预计算三角形的总高度，用于垂直居中
    const tempNodeRadius = Math.max(20, Math.min(30, 300 / numRows));
    const tempVerticalSpacing = tempNodeRadius * 2.2;
    const triangleHeight = (numRows - 1) * tempVerticalSpacing + tempNodeRadius * 2;
    const verticalOffset = Math.max(40, (height - triangleHeight) / 2);

    // 创建主容器 - 水平居中已有，添加垂直居中
    const mainGroup = svg.append('g')
      .attr('transform', `translate(${width / 2 + transform.x}, ${verticalOffset + transform.y}) scale(${transform.scale})`);

    const triangleState = currentStep.triangleState;
    const nodeRadius = Math.max(20, Math.min(30, 300 / numRows));
    const horizontalSpacing = nodeRadius * 2.5;
    const verticalSpacing = nodeRadius * 2.2;

    // 计算节点位置
    const getNodePosition = (row: number, col: number): [number, number] => {
      const rowWidth = row * horizontalSpacing;
      const x = -rowWidth / 2 + col * horizontalSpacing;
      const y = row * verticalSpacing;
      return [x, y];
    };

    // 绘制连接线
    const linesGroup = mainGroup.append('g').attr('class', 'lines-group');
    
    for (let i = 1; i < triangleState.length; i++) {
      for (let j = 0; j < triangleState[i].length; j++) {
        const [x, y] = getNodePosition(i, j);
        
        // 连接到左上方
        if (j > 0 && i > 0) {
          const [px, py] = getNodePosition(i - 1, j - 1);
          linesGroup.append('line')
            .attr('x1', px)
            .attr('y1', py + nodeRadius)
            .attr('x2', x)
            .attr('y2', y - nodeRadius)
            .attr('stroke', '#e2e8f0')
            .attr('stroke-width', 1.5);
        }
        
        // 连接到右上方
        if (j < i && i > 0 && j < triangleState[i - 1].length) {
          const [px, py] = getNodePosition(i - 1, j);
          linesGroup.append('line')
            .attr('x1', px)
            .attr('y1', py + nodeRadius)
            .attr('x2', x)
            .attr('y2', y - nodeRadius)
            .attr('stroke', '#e2e8f0')
            .attr('stroke-width', 1.5);
        }
      }
    }

    // 绘制数据流箭头
    if (currentStep.dataFlow) {
      const { from, to, label } = currentStep.dataFlow;
      const [fx, fy] = getNodePosition(from[0], from[1]);
      const [tx, ty] = getNodePosition(to[0], to[1]);
      
      // 计算箭头路径（曲线）
      const midX = (fx + tx) / 2;
      const midY = (fy + ty) / 2 - 20;
      
      mainGroup.append('path')
        .attr('class', 'arrow-line')
        .attr('d', `M${fx},${fy + nodeRadius} Q${midX},${midY} ${tx},${ty - nodeRadius}`)
        .attr('marker-end', 'url(#arrowhead)');
      
      mainGroup.append('text')
        .attr('class', 'arrow-label')
        .attr('x', midX)
        .attr('y', midY - 5)
        .attr('text-anchor', 'middle')
        .text(label);
    }

    // 绘制节点
    const nodesGroup = mainGroup.append('g').attr('class', 'nodes-group');
    
    for (let i = 0; i < triangleState.length; i++) {
      // 行标签
      const [firstX] = getNodePosition(i, 0);
      nodesGroup.append('text')
        .attr('class', 'row-label')
        .attr('x', firstX - nodeRadius - 30)
        .attr('y', i * verticalSpacing + 5)
        .attr('text-anchor', 'end')
        .text(`第${i + 1}行`);

      for (let j = 0; j < triangleState[i].length; j++) {
        const [x, y] = getNodePosition(i, j);
        const value = triangleState[i][j];
        
        // 判断节点状态
        const isActive = currentStep.activeNode?.[0] === i && currentStep.activeNode?.[1] === j;
        const isComputing = currentStep.computingNodes?.some(n => n[0] === i && n[1] === j);
        const isCompleted = currentStep.completedNodes?.some(n => n[0] === i && n[1] === j);
        
        let nodeClass = 'triangle-node';
        let fillColor = '#ffffff';
        let strokeColor = '#3b82f6';
        
        if (isActive) {
          nodeClass += ' active';
          fillColor = '#dcfce7';
          strokeColor = '#10b981';
        } else if (isComputing) {
          nodeClass += ' computing';
          fillColor = '#fef3c7';
          strokeColor = '#f59e0b';
        } else if (isCompleted) {
          nodeClass += ' completed';
          fillColor = '#dbeafe';
          strokeColor = '#3b82f6';
        }
        
        const nodeGroup = nodesGroup.append('g')
          .attr('class', nodeClass)
          .attr('transform', `translate(${x}, ${y})`);
        
        nodeGroup.append('circle')
          .attr('r', nodeRadius)
          .attr('fill', fillColor)
          .attr('stroke', strokeColor);
        
        nodeGroup.append('text')
          .attr('text-anchor', 'middle')
          .attr('dy', '0.35em')
          .attr('font-size', nodeRadius * 0.7)
          .attr('fill', '#1e293b')
          .text(value);
        
        // 索引标签
        nodeGroup.append('text')
          .attr('class', 'annotation-text')
          .attr('text-anchor', 'middle')
          .attr('y', nodeRadius + 12)
          .attr('font-size', 10)
          .text(`[${i}][${j}]`);
      }
    }

    // 绘制注释
    if (currentStep.annotation) {
      const { position, text } = currentStep.annotation;
      const [x, y] = getNodePosition(position[0], position[1]);
      
      mainGroup.append('text')
        .attr('class', 'formula-text')
        .attr('x', x)
        .attr('y', y - nodeRadius - 15)
        .attr('text-anchor', 'middle')
        .text(text);
    }

    // 设置拖拽
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => {
        setTransform({
          x: event.transform.x - width / 2,
          y: event.transform.y - verticalOffset,
          scale: event.transform.k,
        });
      });

    svg.call(zoom);

  }, [currentStep, numRows, transform.x, transform.y, transform.scale]);

  return (
    <div className="canvas-container" ref={containerRef}>
      <svg ref={svgRef} className="canvas-svg" />
      
      <div className="step-info">
        <div className="step-info-title">
          步骤 {currentStep?.id !== undefined ? currentStep.id + 1 : 0}
        </div>
        <div className="step-info-desc">
          {currentStep?.description || '准备开始'}
        </div>
      </div>

      <div className="canvas-controls">
        <button className="canvas-control-btn" onClick={handleZoomIn} title="放大">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="11" y1="8" x2="11" y2="14" />
            <line x1="8" y1="11" x2="14" y2="11" />
          </svg>
        </button>
        <button className="canvas-control-btn" onClick={handleZoomOut} title="缩小">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="8" y1="11" x2="14" y2="11" />
          </svg>
        </button>
        <button className="canvas-control-btn" onClick={handleReset} title="重置视图">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
