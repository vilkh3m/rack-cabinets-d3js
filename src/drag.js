// ─── Drag & Drop Module ──────────────────────────────────────────────────────

import { U_HEIGHT, RACK_WIDTH, MAX_U, RACK_LABEL_HEIGHT, U_LABEL_WIDTH } from './config.js';
import { dispatch, isEditMode, moveServer, getRack } from './state.js';
import { snapToU, uToY, canPlaceServer, clamp } from './utils.js';

/**
 * Create the drag behavior for server elements
 * @param {Function} getTransform - Function that returns current zoom transform
 */
export function createDragBehavior(getTransform) {
  let originalU = null;
  let originalRackId = null;
  let serverData = null;
  let rackGroup = null;
  let ghostLine = null;

  const drag = d3.drag()
    .filter((event) => {
      // Only allow drag in edit mode and with left mouse button
      return isEditMode() && event.button === 0;
    })
    .on('start', function (event, d) {
      if (!isEditMode()) return;

      serverData = d;
      originalU = d.startU;

      // Find the parent rack group and rack ID
      rackGroup = d3.select(this.closest('.rack-group'));
      originalRackId = rackGroup.attr('data-rack-id');

      // Visual feedback
      d3.select(this)
        .raise()
        .classed('dragging', true)
        .style('opacity', 0.75);

      // Create drop target ghost line
      ghostLine = rackGroup.select('.rack-content')
        .append('rect')
        .attr('class', 'drop-ghost')
        .attr('x', 0)
        .attr('y', uToY(d.startU))
        .attr('width', RACK_WIDTH)
        .attr('height', d.sizeU * U_HEIGHT)
        .attr('fill', 'rgba(52, 152, 219, 0.2)')
        .attr('stroke', '#3498db')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '4,3')
        .attr('rx', 3);
    })
    .on('drag', function (event, d) {
      if (!isEditMode() || !serverData) return;

      const transform = getTransform ? getTransform() : d3.zoomIdentity;

      // Calculate local Y coordinate within the rack content area
      // event.y is already in the local coordinate system of the parent element
      const localY = event.y;
      const targetU = clamp(snapToU(localY), 1, MAX_U - d.sizeU + 1);
      const targetY = uToY(targetU);

      // Move server element
      d3.select(this)
        .attr('transform', `translate(0, ${targetY})`);

      // Move ghost to targetU position and color-code validity
      const rackId = rackGroup.attr('data-rack-id');
      const rack = getRack(rackId);
      const valid = canPlaceServer(rack, d.id, targetU, d.sizeU);

      if (ghostLine) {
        ghostLine
          .attr('y', targetY)
          .attr('fill', valid ? 'rgba(46, 204, 113, 0.2)' : 'rgba(231, 76, 60, 0.2)')
          .attr('stroke', valid ? '#2ecc71' : '#e74c3c');
      }
    })
    .on('end', function (event, d) {
      if (!isEditMode() || !serverData) return;

      // Remove ghost
      if (ghostLine) {
        ghostLine.remove();
        ghostLine = null;
      }

      // Remove dragging styles
      d3.select(this)
        .classed('dragging', false)
        .style('opacity', null);

      // Calculate target U
      const localY = event.y;
      const targetU = clamp(snapToU(localY), 1, MAX_U - d.sizeU + 1);

      const rackId = rackGroup.attr('data-rack-id');
      const rack = getRack(rackId);
      const valid = canPlaceServer(rack, d.id, targetU, d.sizeU);

      if (valid && targetU !== originalU) {
        // Commit the move
        moveServer(d.id, rackId, targetU);
      } else {
        // Snap back to original position
        d3.select(this)
          .transition()
          .duration(300)
          .ease(d3.easeCubicOut)
          .attr('transform', `translate(0, ${uToY(originalU)})`);
      }

      serverData = null;
      originalU = null;
      originalRackId = null;
      rackGroup = null;
    });

  return drag;
}
