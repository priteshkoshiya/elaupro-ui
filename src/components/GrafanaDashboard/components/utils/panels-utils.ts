import { PanelData } from "../../types/api";

// Check collision for a panel in a given panels array
export function checkPanelsCollision(
  panels: PanelData[],
  x: number,
  y: number,
  w: number,
  h: number,
  excludeId?: string
): boolean {
  for (const panel of panels) {
    if (excludeId && panel._id === excludeId) continue;

    const px = panel.grid.x;
    const py = panel.grid.y;
    const pw = panel.grid.w;
    const ph = panel.grid.h;

    const overlap =
      x < px + pw &&
      x + w > px &&
      y < py + ph &&
      y + h > py;

    if (overlap) return true;
  }
  return false;
}

// Find the highest available Y position for a panel in a given panels array
export function findHighestPanelsPosition(panels: PanelData[], x: number, w: number, h: number, totalRows: number, excludePanelId?: string): number {
  // Check if panel fits within grid bounds
  if (x + w > 24) { // GRID_COLS is 24
    return -1;
  }
  let highestY = 0;
  let foundValidPosition = false;
  while (!foundValidPosition) {
    if (highestY + h > totalRows) {
      return -1;
    }
    let canFit = true;
    for (let checkY = highestY; checkY < highestY + h; checkY++) {
      for (let checkX = x; checkX < x + w; checkX++) {
        if (checkPanelsCollision(panels, checkX, checkY, 1, 1, excludePanelId)) {
          canFit = false;
          break;
        }
      }
      if (!canFit) break;
    }
    if (canFit) {
      foundValidPosition = true;
    } else {
      highestY++;
    }
    if (highestY > 100) break;
  }
  return foundValidPosition ? highestY : -1;
}

// Returns a new panels array with the specified panel moved to a new position/size
export function calculateVirtualPanels(panels, panelId, x, y, w, h) {
  return panels.map(p =>
    p._id === panelId
      ? { ...p, grid: { ...p.grid, x, y, w, h } }
      : { ...p, grid: { ...p.grid } }
  );
}

// Returns the batch of updates for all affected panels after moving the dragged panel
export function calculatePanelsPoss(panels, draggedPanelId, newX, newY, newW, newH, totalRows) {
  let virtualPanels = calculateVirtualPanels(panels, draggedPanelId, newX, newY, newW, newH);
  const updates = [
    { panelId: draggedPanelId, x: newX, y: newY, w: newW, h: newH }
  ];
  const sortedPanels = panels
    .filter(p => p._id !== draggedPanelId)
    .sort((a, b) => (a.grid.y) - (b.grid.y));
  sortedPanels.forEach(panel => {
    const panelW = panel.grid.w;
    const panelH = panel.grid.h;
    const panelX = panel.grid.x;
    const newPanelY = findHighestPanelsPosition(
      virtualPanels,
      panelX,
      panelW,
      panelH,
      totalRows,
      panel._id
    );
    if (newPanelY >= 0 && newPanelY < (panel.grid.y)) {
      updates.push({ panelId: panel._id, x: panelX, y: newPanelY, w: panelW, h: panelH });
      // Update the virtualPanels to reflect this move
      const idx = virtualPanels.findIndex(p => p._id === panel._id);
      if (idx !== -1) {
        virtualPanels[idx].grid.y = newPanelY;
        virtualPanels[idx].grid.x = panelX;
        virtualPanels[idx].grid.w = panelW;
        virtualPanels[idx].grid.h = panelH;
      }
    }
  });
  return updates;
}

// Trims the number of rows to just fit the panels, with an optional buffer.
export function trimRows(panels: any[], setTotalRows: (n: number) => void, totalRows: number, buffer: number = 1) {
  if (!panels) return;
  // Find the bottom-most panel
  const maxBottom = panels.reduce((max, p) => {
    const y = p.grid?.y || 0;
    const h = p.grid?.h || 1;
    return Math.max(max, y + h);
  }, 0);

  const newTotalRows = Math.max(maxBottom + buffer, 1);

  if (newTotalRows < totalRows) {
    setTotalRows(newTotalRows);
  }
}

// Helper function to check if two panels overlap horizontally
function overlapsHorizontally(panel1: PanelData, panel2: PanelData): boolean {
  return panel1.grid.x < panel2.grid.x + panel2.grid.w &&
         panel1.grid.x + panel1.grid.w > panel2.grid.x;
}

// Helper function to check if two panels overlap vertically
function overlapsVertically(panel1: PanelData, panel2: PanelData): boolean {
  return panel1.grid.y < panel2.grid.y + panel2.grid.h &&
         panel1.grid.y + panel1.grid.h > panel2.grid.y;
}

export function adjustPanelsOnResize(
  panels: PanelData[],
  resized: PanelData
): PanelData[] {
  const original = panels.find(p => p._id === resized._id);
  if (!original) return panels;

  const deltaH = resized.grid.h - original.grid.h;
  if (deltaH === 0) return panels;

  const panelMap = new Map(panels.map(p => [p._id, { ...p }]));
  panelMap.set(resized._id, resized);

  const updatedPanels: PanelData[] = [resized];
  const processedPanels = new Set<string>([resized._id]);

  if (deltaH > 0) {
    handleHeightIncrease(panelMap, resized, original, deltaH, updatedPanels, processedPanels);
  } else {
    handleHeightDecrease(panelMap, resized, original, Math.abs(deltaH), updatedPanels, processedPanels);
  }

  return updatedPanels;
}

function handleHeightIncrease(
  panelMap: Map<string, PanelData>,
  resized: PanelData,
  original: PanelData,
  deltaH: number,
  updatedPanels: PanelData[],
  processedPanels: Set<string>
): void {
  const collisionQueue: Array<{ panel: PanelData; shiftAmount: number }> = [];
  
  // Find all panels that collide with the new size of the resized panel
  for (const [panelId, panel] of panelMap) {
    if (processedPanels.has(panelId)) continue;
    
    if (overlapsHorizontally(panel, resized) && overlapsVertically(panel, resized)) {
      collisionQueue.push({ panel, shiftAmount: deltaH });
    }
  }

  // Process collisions in breadth-first manner
  while (collisionQueue.length > 0) {
    const { panel, shiftAmount } = collisionQueue.shift()!;
    
    if (processedPanels.has(panel._id)) continue;
    
    const newY = panel.grid.y + shiftAmount;
    const updatedPanel = {
      ...panel,
      grid: { ...panel.grid, y: newY }
    };
    
    panelMap.set(panel._id, updatedPanel);
    updatedPanels.push(updatedPanel);
    processedPanels.add(panel._id);
    
    // Check if this movement causes new collisions
    for (const [otherPanelId, otherPanel] of panelMap) {
      if (processedPanels.has(otherPanelId)) continue;
      
      // Check if the moved panel now collides with this other panel
      if (overlapsHorizontally(updatedPanel, otherPanel) && overlapsVertically(updatedPanel, otherPanel)) {
        collisionQueue.push({ panel: otherPanel, shiftAmount });
      }
    }
  }
}

function handleHeightDecrease(
  panelMap: Map<string, PanelData>,
  resized: PanelData,
  original: PanelData,
  deltaH: number,
  updatedPanels: PanelData[],
  processedPanels: Set<string>
): void {
  const originalBottom = original.grid.y + original.grid.h;
  const newBottom = resized.grid.y + resized.grid.h;
  
  // Find panels that were below the original bottom edge and horizontally overlap
  const candidatePanels: PanelData[] = [];
  
  for (const [panelId, panel] of panelMap) {
    if (processedPanels.has(panelId)) continue;
    
    // Panel must be below the original bottom edge and overlap horizontally
    if (panel.grid.y >= originalBottom && overlapsHorizontally(panel, resized)) {
      candidatePanels.push(panel);
    }
  }
  
  // Sort by Y position to maintain order
  candidatePanels.sort((a, b) => a.grid.y - b.grid.y);
  
  for (const panel of candidatePanels) {
    const newY = Math.max(newBottom, panel.grid.y - deltaH);
    
    if (newY < panel.grid.y) {
      // Create a temporary panel with the new position
      const tempPanel = {
        ...panel,
        grid: { ...panel.grid, y: newY }
      };
      
      // Check if this position would cause collisions
      const currentPanels = Array.from(panelMap.values());
      if (!checkPanelsCollision(currentPanels, tempPanel.grid.x, tempPanel.grid.y, 
                                tempPanel.grid.w, tempPanel.grid.h, tempPanel._id)) {
        panelMap.set(panel._id, tempPanel);
        updatedPanels.push(tempPanel);
        processedPanels.add(panel._id);
      }
    }
  }
}