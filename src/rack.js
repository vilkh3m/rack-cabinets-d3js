// ─── Rack Renderer ───────────────────────────────────────────────────────────

import {
  U_HEIGHT, RACK_WIDTH, RACK_LABEL_HEIGHT, U_LABEL_WIDTH,
  RACK_TOTAL_HEIGHT, RACK_TOTAL_WIDTH, MAX_U, STATUS_COLORS
} from './config.js';
import { rackUtilization, worstStatus } from './utils.js';
import { renderServers } from './server.js';

/**
 * Render a single rack as a <g> group
 * @param {d3.Selection} parent - Parent <g> element
 * @param {Object} rack - Rack data object
 * @param {d3.drag} dragBehavior - Drag behavior
 * @param {boolean} detailed - Whether to render full details (vs simplified floor view)
 * @returns {d3.Selection} The rack <g>
 */
export function renderRack(parent, rack, dragBehavior, detailed = true) {
  let rackGroup = parent.select(`.rack-group[data-rack-id="${rack.id}"]`);

  if (rackGroup.empty()) {
    rackGroup = parent.append('g')
      .attr('class', 'rack-group')
      .attr('data-rack-id', rack.id);
  }

  rackGroup.selectAll('*').remove();

  if (!detailed) {
    return renderSimplifiedRack(rackGroup, rack);
  }

  // ─── Rack Frame ────────────────────────────────────────────────────────

  // Rack outer frame
  rackGroup.append('rect')
    .attr('class', 'rack-frame')
    .attr('x', 0)
    .attr('y', 0)
    .attr('width', RACK_TOTAL_WIDTH)
    .attr('height', RACK_TOTAL_HEIGHT)
    .attr('rx', 5)
    .attr('ry', 5)
    .attr('fill', '#1a1d23')
    .attr('stroke', '#3a3f4b')
    .attr('stroke-width', 2);

  // Rack label background
  rackGroup.append('rect')
    .attr('class', 'rack-label-bg')
    .attr('x', 0)
    .attr('y', 0)
    .attr('width', RACK_TOTAL_WIDTH)
    .attr('height', RACK_LABEL_HEIGHT)
    .attr('rx', 5)
    .attr('ry', 0)
    .attr('fill', '#2c3e50');

  // Rack label text
  rackGroup.append('text')
    .attr('class', 'rack-label-text')
    .attr('x', RACK_TOTAL_WIDTH / 2)
    .attr('y', RACK_LABEL_HEIGHT / 2 + 1)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'middle')
    .attr('fill', '#ecf0f1')
    .attr('font-size', '13px')
    .attr('font-weight', '700')
    .attr('font-family', 'system-ui, sans-serif')
    .text(rack.label);

  // Utilization text
  const util = rackUtilization(rack);
  rackGroup.append('text')
    .attr('class', 'rack-util-text')
    .attr('x', RACK_TOTAL_WIDTH - 8)
    .attr('y', RACK_LABEL_HEIGHT / 2 + 1)
    .attr('text-anchor', 'end')
    .attr('dominant-baseline', 'middle')
    .attr('fill', util > 80 ? '#e74c3c' : util > 60 ? '#f39c12' : '#7f8c8d')
    .attr('font-size', '10px')
    .attr('font-family', 'monospace')
    .text(`${util}%`);

  // ─── U Slot Labels ─────────────────────────────────────────────────────

  const uLabelGroup = rackGroup.append('g')
    .attr('class', 'u-labels')
    .attr('transform', `translate(0, ${RACK_LABEL_HEIGHT})`);

  for (let u = 1; u <= MAX_U; u++) {
    const y = (u - 1) * U_HEIGHT;

    // U number label
    uLabelGroup.append('text')
      .attr('x', U_LABEL_WIDTH / 2)
      .attr('y', y + U_HEIGHT / 2 + 1)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', '#555')
      .attr('font-size', '8px')
      .attr('font-family', 'monospace')
      .text(u);

    // Guideline
    uLabelGroup.append('line')
      .attr('x1', U_LABEL_WIDTH)
      .attr('y1', y)
      .attr('x2', U_LABEL_WIDTH + RACK_WIDTH)
      .attr('y2', y)
      .attr('stroke', '#2a2d35')
      .attr('stroke-width', 0.5);
  }

  // Bottom guideline
  uLabelGroup.append('line')
    .attr('x1', U_LABEL_WIDTH)
    .attr('y1', MAX_U * U_HEIGHT)
    .attr('x2', U_LABEL_WIDTH + RACK_WIDTH)
    .attr('y2', MAX_U * U_HEIGHT)
    .attr('stroke', '#2a2d35')
    .attr('stroke-width', 0.5);

  // Vertical separator line between U labels and content
  uLabelGroup.append('line')
    .attr('x1', U_LABEL_WIDTH)
    .attr('y1', 0)
    .attr('x2', U_LABEL_WIDTH)
    .attr('y2', MAX_U * U_HEIGHT)
    .attr('stroke', '#3a3f4b')
    .attr('stroke-width', 1);

  // ─── Server Content Area ───────────────────────────────────────────────

  const contentGroup = rackGroup.append('g')
    .attr('class', 'rack-content')
    .attr('transform', `translate(${U_LABEL_WIDTH}, ${RACK_LABEL_HEIGHT})`);

  // Render servers
  renderServers(contentGroup, rack, dragBehavior);

  return rackGroup;
}

/**
 * Render a simplified rack (for zoomed-out floor view)
 */
function renderSimplifiedRack(rackGroup, rack) {
  const status = worstStatus(rack);
  const util = rackUtilization(rack);
  const statusColor = STATUS_COLORS[status] || '#666';

  // Simplified box
  rackGroup.append('rect')
    .attr('class', 'rack-simplified')
    .attr('x', 0)
    .attr('y', 0)
    .attr('width', RACK_TOTAL_WIDTH)
    .attr('height', RACK_TOTAL_HEIGHT)
    .attr('rx', 5)
    .attr('ry', 5)
    .attr('fill', '#1a1d23')
    .attr('stroke', statusColor)
    .attr('stroke-width', 3);

  // Label
  rackGroup.append('text')
    .attr('x', RACK_TOTAL_WIDTH / 2)
    .attr('y', RACK_TOTAL_HEIGHT / 2 - 12)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'middle')
    .attr('fill', '#ecf0f1')
    .attr('font-size', '16px')
    .attr('font-weight', '700')
    .attr('font-family', 'system-ui, sans-serif')
    .text(rack.label);

  // Status badge
  rackGroup.append('text')
    .attr('x', RACK_TOTAL_WIDTH / 2)
    .attr('y', RACK_TOTAL_HEIGHT / 2 + 10)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'middle')
    .attr('fill', statusColor)
    .attr('font-size', '12px')
    .attr('font-weight', '600')
    .text(status.toUpperCase());

  // Utilization
  rackGroup.append('text')
    .attr('x', RACK_TOTAL_WIDTH / 2)
    .attr('y', RACK_TOTAL_HEIGHT / 2 + 28)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'middle')
    .attr('fill', '#7f8c8d')
    .attr('font-size', '11px')
    .text(`${util}% used • ${rack.servers.length} servers`);

  return rackGroup;
}

/**
 * Update servers in an existing rack (for data changes without full re-render)
 */
export function updateRackServers(rackGroup, rack, dragBehavior) {
  const contentGroup = rackGroup.select('.rack-content');
  if (!contentGroup.empty()) {
    renderServers(contentGroup, rack, dragBehavior);
  }
}
