// ─── Datacenter Floor View ───────────────────────────────────────────────────

import {
  RACK_TOTAL_WIDTH, RACK_TOTAL_HEIGHT, RACK_GAP_X, RACK_GAP_Y,
  FLOOR_PADDING, ZOOM_MIN, ZOOM_MAX, SEMANTIC_ZOOM_THRESHOLD
} from './config.js';
import { dispatch, getRacks, getRack, setSelectedRack } from './state.js';
import { renderRack, updateRackServers } from './rack.js';
import { createDragBehavior } from './drag.js';
import { hideTooltip } from './tooltip.js';
import { hideContextMenu } from './history.js';

let svg = null;
let floorGroup = null;
let zoomBehavior = null;
let currentTransform = d3.zoomIdentity;
let dragBehavior = null;

export function getZoomTransform() {
  return currentTransform;
}

export function initDatacenter(containerId) {
  const container = d3.select(containerId);
  const bounds = container.node().getBoundingClientRect();

  // Create SVG
  svg = container.append('svg')
    .attr('id', 'datacenter-svg')
    .attr('width', '100%')
    .attr('height', '100%')
    .attr('viewBox', `0 0 ${bounds.width} ${bounds.height}`)
    .style('background', '#0d1117');

  // Datacenter floor background pattern
  const defs = svg.append('defs');

  // Grid pattern
  const pattern = defs.append('pattern')
    .attr('id', 'grid-pattern')
    .attr('width', 40)
    .attr('height', 40)
    .attr('patternUnits', 'userSpaceOnUse');

  pattern.append('rect')
    .attr('width', 40)
    .attr('height', 40)
    .attr('fill', 'none');

  pattern.append('path')
    .attr('d', 'M 40 0 L 0 0 0 40')
    .attr('fill', 'none')
    .attr('stroke', '#161b22')
    .attr('stroke-width', 0.5);

  // Drop shadow filter
  const shadow = defs.append('filter')
    .attr('id', 'rack-shadow')
    .attr('x', '-5%')
    .attr('y', '-5%')
    .attr('width', '110%')
    .attr('height', '110%');

  shadow.append('feDropShadow')
    .attr('dx', 0)
    .attr('dy', 4)
    .attr('stdDeviation', 8)
    .attr('flood-color', 'rgba(0,0,0,0.5)');

  // Floor group (receives zoom transform)
  floorGroup = svg.append('g')
    .attr('class', 'floor-group');

  // Background grid (rendered inside floor group so it zooms/pans)
  floorGroup.append('rect')
    .attr('class', 'floor-bg')
    .attr('x', -5000)
    .attr('y', -5000)
    .attr('width', 10000)
    .attr('height', 10000)
    .attr('fill', 'url(#grid-pattern)');

  // ─── Zoom behavior ────────────────────────────────────────────────────
  zoomBehavior = d3.zoom()
    .scaleExtent([ZOOM_MIN, ZOOM_MAX])
    .on('zoom', (event) => {
      currentTransform = event.transform;
      floorGroup.attr('transform', event.transform);

      // Semantic zoom: toggle detail level
      const detailed = event.transform.k >= SEMANTIC_ZOOM_THRESHOLD;
      updateDetailLevel(detailed);

      // Hide tooltip/context menu during zoom
      hideTooltip();
      hideContextMenu();
    });

  svg.call(zoomBehavior);

  // Click on background to deselect
  svg.on('click', () => {
    hideContextMenu();
  });

  // Create drag behavior
  dragBehavior = createDragBehavior(getZoomTransform);

  // Listen for data changes
  dispatch.on('dataChange.datacenter', () => {
    renderFloor();
  });

  dispatch.on('editModeChange.datacenter', (editMode) => {
    svg.classed('edit-mode', editMode);
    renderFloor();
  });

  // Initial render
  renderFloor();

  // Fit to view after initial render
  setTimeout(() => zoomToFit(false), 100);
}

function renderFloor() {
  const racks = getRacks();

  // Calculate floor dimensions
  const maxCol = Math.max(...racks.map(r => r.col)) + 1;
  const maxRow = Math.max(...racks.map(r => r.row)) + 1;

  const detailed = currentTransform.k >= SEMANTIC_ZOOM_THRESHOLD;

  // Row labels
  floorGroup.selectAll('.row-label').remove();
  for (let r = 0; r < maxRow; r++) {
    const y = FLOOR_PADDING + r * (RACK_TOTAL_HEIGHT + RACK_GAP_Y) + RACK_TOTAL_HEIGHT / 2;
    floorGroup.append('text')
      .attr('class', 'row-label')
      .attr('x', FLOOR_PADDING - 20)
      .attr('y', y)
      .attr('text-anchor', 'end')
      .attr('dominant-baseline', 'middle')
      .attr('fill', '#4a5568')
      .attr('font-size', '14px')
      .attr('font-weight', '600')
      .attr('font-family', 'system-ui, sans-serif')
      .text(`Row ${String.fromCharCode(65 + r)}`);
  }

  // Render each rack
  racks.forEach(rack => {
    const x = FLOOR_PADDING + rack.col * (RACK_TOTAL_WIDTH + RACK_GAP_X);
    const y = FLOOR_PADDING + rack.row * (RACK_TOTAL_HEIGHT + RACK_GAP_Y);

    // Remove old rack group
    floorGroup.select(`.rack-group[data-rack-id="${rack.id}"]`).remove();

    const rackGroup = renderRack(floorGroup, rack, dragBehavior, detailed);
    rackGroup
      .attr('transform', `translate(${x}, ${y})`)
      .style('filter', 'url(#rack-shadow)')
      .style('cursor', detailed ? 'default' : 'pointer');

    // Click on simplified rack to zoom in
    if (!detailed) {
      rackGroup.on('click', function (event) {
        event.stopPropagation();
        setSelectedRack(rack.id);
        zoomToRack(rack);
      });
    } else {
      rackGroup.on('click', null);
    }
  });
}

function updateDetailLevel(detailed) {
  const racks = getRacks();

  racks.forEach(rack => {
    const rackGroup = floorGroup.select(`.rack-group[data-rack-id="${rack.id}"]`);
    if (rackGroup.empty()) return;

    // Check if current detail level differs
    const hasContent = !rackGroup.select('.rack-content').empty();
    if (hasContent === detailed) return;

    // Re-render at new detail level
    const x = FLOOR_PADDING + rack.col * (RACK_TOTAL_WIDTH + RACK_GAP_X);
    const y = FLOOR_PADDING + rack.row * (RACK_TOTAL_HEIGHT + RACK_GAP_Y);

    rackGroup.remove();
    const newGroup = renderRack(floorGroup, rack, dragBehavior, detailed);
    newGroup
      .attr('transform', `translate(${x}, ${y})`)
      .style('filter', 'url(#rack-shadow)')
      .style('cursor', detailed ? 'default' : 'pointer');

    if (!detailed) {
      newGroup.on('click', function (event) {
        event.stopPropagation();
        setSelectedRack(rack.id);
        zoomToRack(rack);
      });
    }
  });
}

export function zoomToFit(animate = true) {
  const racks = getRacks();
  if (racks.length === 0) return;

  const maxCol = Math.max(...racks.map(r => r.col)) + 1;
  const maxRow = Math.max(...racks.map(r => r.row)) + 1;

  const floorWidth = FLOOR_PADDING * 2 + maxCol * RACK_TOTAL_WIDTH + (maxCol - 1) * RACK_GAP_X;
  const floorHeight = FLOOR_PADDING * 2 + maxRow * RACK_TOTAL_HEIGHT + (maxRow - 1) * RACK_GAP_Y;

  const svgNode = svg.node();
  const bounds = svgNode.getBoundingClientRect();

  const scaleX = bounds.width / floorWidth;
  const scaleY = bounds.height / floorHeight;
  const scale = Math.min(scaleX, scaleY) * 0.9;

  const translateX = (bounds.width - floorWidth * scale) / 2;
  const translateY = (bounds.height - floorHeight * scale) / 2;

  const transform = d3.zoomIdentity.translate(translateX, translateY).scale(scale);

  if (animate) {
    svg.transition().duration(750).call(zoomBehavior.transform, transform);
  } else {
    svg.call(zoomBehavior.transform, transform);
  }
}

export function zoomToRack(rack) {
  const x = FLOOR_PADDING + rack.col * (RACK_TOTAL_WIDTH + RACK_GAP_X);
  const y = FLOOR_PADDING + rack.row * (RACK_TOTAL_HEIGHT + RACK_GAP_Y);

  const svgNode = svg.node();
  const bounds = svgNode.getBoundingClientRect();

  const scale = Math.min(
    bounds.width / (RACK_TOTAL_WIDTH + RACK_GAP_X),
    bounds.height / (RACK_TOTAL_HEIGHT + RACK_GAP_Y)
  ) * 0.85;

  const centerX = x + RACK_TOTAL_WIDTH / 2;
  const centerY = y + RACK_TOTAL_HEIGHT / 2;

  const translateX = bounds.width / 2 - centerX * scale;
  const translateY = bounds.height / 2 - centerY * scale;

  const transform = d3.zoomIdentity.translate(translateX, translateY).scale(scale);
  svg.transition().duration(750).call(zoomBehavior.transform, transform);
}

export function resetZoom() {
  svg.transition().duration(500).call(zoomBehavior.transform, d3.zoomIdentity);
}

export function getSvgElement() {
  return svg ? svg.node() : null;
}
