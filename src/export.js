// ─── Export Module (PNG & PDF) ────────────────────────────────────────────────

import { getSvgElement } from './datacenter.js';

/**
 * Export the datacenter SVG as a PNG image
 */
export async function exportPNG() {
  const svgEl = getSvgElement();
  if (!svgEl) {
    console.error('No SVG element found');
    return;
  }

  // Show loading indicator
  showExportLoading('Generating PNG...');

  try {
    // Clone SVG and inline styles
    const clone = svgEl.cloneNode(true);
    const bounds = svgEl.getBoundingClientRect();

    // Set explicit dimensions
    clone.setAttribute('width', bounds.width * 2);
    clone.setAttribute('height', bounds.height * 2);
    clone.setAttribute('viewBox', svgEl.getAttribute('viewBox') || `0 0 ${bounds.width} ${bounds.height}`);

    // Inline computed styles
    inlineStyles(svgEl, clone);

    // Add background
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', '100%');
    bg.setAttribute('height', '100%');
    bg.setAttribute('fill', '#0d1117');
    clone.insertBefore(bg, clone.firstChild);

    // Serialize SVG
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clone);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    // Draw to canvas
    const canvas = document.createElement('canvas');
    canvas.width = bounds.width * 2;
    canvas.height = bounds.height * 2;
    const ctx = canvas.getContext('2d');

    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#0d1117';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);

      // Trigger download
      canvas.toBlob((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `datacenter-${new Date().toISOString().slice(0, 10)}.png`;
        a.click();
        URL.revokeObjectURL(a.href);
        hideExportLoading();
      }, 'image/png');
    };
    img.onerror = () => {
      console.error('Failed to load SVG image');
      URL.revokeObjectURL(url);
      hideExportLoading();
    };
    img.src = url;
  } catch (err) {
    console.error('PNG export failed:', err);
    hideExportLoading();
  }
}

/**
 * Export the datacenter SVG as a PDF
 * Uses jsPDF + svg2pdf.js (loaded from CDN)
 */
export async function exportPDF() {
  const svgEl = getSvgElement();
  if (!svgEl) {
    console.error('No SVG element found');
    return;
  }

  showExportLoading('Generating PDF...');

  try {
    // Check if jsPDF is available
    if (typeof window.jspdf === 'undefined') {
      // Dynamically load jsPDF
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/svg2pdf.js/2.2.3/svg2pdf.umd.min.js');
    }

    const { jsPDF } = window.jspdf;
    const bounds = svgEl.getBoundingClientRect();

    const pdf = new jsPDF({
      orientation: bounds.width > bounds.height ? 'landscape' : 'portrait',
      unit: 'px',
      format: [bounds.width, bounds.height],
      compress: true
    });

    // Clone SVG and prepare
    const clone = svgEl.cloneNode(true);
    clone.setAttribute('width', bounds.width);
    clone.setAttribute('height', bounds.height);
    inlineStyles(svgEl, clone);

    // Temporarily add to DOM (required by svg2pdf)
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    document.body.appendChild(clone);

    await pdf.svg(clone, {
      x: 0,
      y: 0,
      width: bounds.width,
      height: bounds.height
    });

    document.body.removeChild(clone);

    pdf.save(`datacenter-${new Date().toISOString().slice(0, 10)}.pdf`);
    hideExportLoading();
  } catch (err) {
    console.error('PDF export failed:', err);
    hideExportLoading();

    // Fallback: offer PNG instead
    if (confirm('PDF export failed. Would you like to export as PNG instead?')) {
      exportPNG();
    }
  }
}

/**
 * Inline computed styles from source SVG into cloned SVG
 */
function inlineStyles(source, target) {
  const sourceChildren = source.querySelectorAll('*');
  const targetChildren = target.querySelectorAll('*');

  const stylesOfInterest = [
    'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity',
    'font-family', 'font-size', 'font-weight', 'text-anchor',
    'dominant-baseline', 'transform', 'filter', 'visibility', 'display'
  ];

  for (let i = 0; i < sourceChildren.length && i < targetChildren.length; i++) {
    const computed = window.getComputedStyle(sourceChildren[i]);
    for (const prop of stylesOfInterest) {
      const val = computed.getPropertyValue(prop);
      if (val) {
        targetChildren[i].style.setProperty(prop, val);
      }
    }
  }
}

/**
 * Dynamically load a script
 */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function showExportLoading(message) {
  let overlay = document.getElementById('export-loading');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'export-loading';
    overlay.innerHTML = `
      <div class="export-loading-content">
        <div class="export-spinner"></div>
        <div class="export-loading-text">${message}</div>
      </div>
    `;
    document.body.appendChild(overlay);
  } else {
    overlay.querySelector('.export-loading-text').textContent = message;
    overlay.style.display = 'flex';
  }
}

function hideExportLoading() {
  const overlay = document.getElementById('export-loading');
  if (overlay) {
    overlay.style.display = 'none';
  }
}
