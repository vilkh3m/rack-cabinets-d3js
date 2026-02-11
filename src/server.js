// ─── Server Renderer ─────────────────────────────────────────────────────────

import { U_HEIGHT, RACK_WIDTH, STATUS_COLORS, SERVER_PADDING } from './config.js';
import { dispatch, setSelectedServer, isEditMode } from './state.js';
import { uToY } from './utils.js';
import { showTooltip, moveTooltip, hideTooltip } from './tooltip.js';
import { showContextMenu } from './history.js';

/**
 * Render servers inside a rack content group
 * @param {d3.Selection} contentGroup - The rack content <g> element
 * @param {Object} rack - Rack data
 * @param {d3.drag} dragBehavior - D3 drag behavior instance
 */
export function renderServers(contentGroup, rack, dragBehavior) {
  const servers = contentGroup.selectAll('.server-group')
    .data(rack.servers, d => d.id);

  // EXIT
  servers.exit()
    .transition()
    .duration(200)
    .style('opacity', 0)
    .remove();

  // ENTER
  const enter = servers.enter()
    .append('g')
    .attr('class', 'server-group')
    .attr('transform', d => `translate(0, ${uToY(d.startU)})`)
    .style('cursor', d => isEditMode() ? 'grab' : 'pointer');

  // Server background rectangle
  enter.append('rect')
    .attr('class', 'server-bg')
    .attr('x', SERVER_PADDING)
    .attr('y', SERVER_PADDING)
    .attr('width', RACK_WIDTH - SERVER_PADDING * 2)
    .attr('height', d => d.sizeU * U_HEIGHT - SERVER_PADDING * 2)
    .attr('rx', 3)
    .attr('ry', 3)
    .attr('fill', d => STATUS_COLORS[d.status] || '#666');

  // Server inner panel (slightly inset, darker)
  enter.append('rect')
    .attr('class', 'server-panel')
    .attr('x', SERVER_PADDING + 3)
    .attr('y', SERVER_PADDING + 2)
    .attr('width', RACK_WIDTH - SERVER_PADDING * 2 - 6)
    .attr('height', d => d.sizeU * U_HEIGHT - SERVER_PADDING * 2 - 4)
    .attr('rx', 2)
    .attr('ry', 2)
    .attr('fill', 'rgba(0,0,0,0.25)');

  // Status indicator light
  enter.append('circle')
    .attr('class', 'server-status-light')
    .attr('cx', SERVER_PADDING + 14)
    .attr('cy', d => (d.sizeU * U_HEIGHT) / 2)
    .attr('r', 4)
    .attr('fill', d => {
      if (d.status === 'online') return '#5dfc6e';
      if (d.status === 'offline') return '#888';
      if (d.status === 'warning') return '#ffe066';
      return '#7ec8e3';
    });

  // Blinking animation for warnings
  enter.filter(d => d.status === 'warning')
    .select('.server-status-light')
    .classed('blink', true);

  // Server name label
  enter.append('text')
    .attr('class', 'server-name')
    .attr('x', SERVER_PADDING + 28)
    .attr('y', d => Math.min(U_HEIGHT, d.sizeU * U_HEIGHT / 2) + 4)
    .attr('fill', '#fff')
    .attr('font-size', '11px')
    .attr('font-weight', '600')
    .attr('font-family', 'monospace')
    .text(d => d.name);

  // Size label (for multi-U servers)
  enter.filter(d => d.sizeU > 1)
    .append('text')
    .attr('class', 'server-size-label')
    .attr('x', RACK_WIDTH - SERVER_PADDING - 10)
    .attr('y', d => d.sizeU * U_HEIGHT / 2 + 4)
    .attr('text-anchor', 'end')
    .attr('fill', 'rgba(255,255,255,0.6)')
    .attr('font-size', '10px')
    .attr('font-family', 'monospace')
    .text(d => `${d.sizeU}U`);

  // ─── Event Handlers ──────────────────────────────────────────────────
  enter
    .on('mouseenter', function (event, d) {
      if (d3.select(this).classed('dragging')) return;
      d3.select(this).select('.server-bg')
        .transition()
        .duration(100)
        .attr('stroke', '#fff')
        .attr('stroke-width', 2);
      showTooltip(event, d);
    })
    .on('mousemove', function (event, d) {
      if (d3.select(this).classed('dragging')) return;
      moveTooltip(event);
    })
    .on('mouseleave', function (event, d) {
      d3.select(this).select('.server-bg')
        .transition()
        .duration(100)
        .attr('stroke', 'none');
      hideTooltip();
    })
    .on('click', function (event, d) {
      event.stopPropagation();
      setSelectedServer(d.id);
    })
    .on('contextmenu', function (event, d) {
      showContextMenu(event, d);
    });

  // Apply drag behavior
  if (dragBehavior) {
    enter.call(dragBehavior);
  }

  // UPDATE (merge enter + update)
  const merged = enter.merge(servers);

  merged
    .style('cursor', isEditMode() ? 'grab' : 'pointer')
    .transition()
    .duration(300)
    .attr('transform', d => `translate(0, ${uToY(d.startU)})`);

  merged.select('.server-bg')
    .transition()
    .duration(300)
    .attr('fill', d => STATUS_COLORS[d.status] || '#666')
    .attr('height', d => d.sizeU * U_HEIGHT - SERVER_PADDING * 2);

  merged.select('.server-panel')
    .attr('height', d => d.sizeU * U_HEIGHT - SERVER_PADDING * 2 - 4);

  merged.select('.server-status-light')
    .attr('cy', d => (d.sizeU * U_HEIGHT) / 2)
    .attr('fill', d => {
      if (d.status === 'online') return '#5dfc6e';
      if (d.status === 'offline') return '#888';
      if (d.status === 'warning') return '#ffe066';
      return '#7ec8e3';
    });

  merged.select('.server-name')
    .text(d => d.name);

  return merged;
}
