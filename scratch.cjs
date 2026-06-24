const fs = require('fs');
const svg = fs.readFileSync('public/fish.svg', 'utf8');
const paths = svg.match(/<path[^>]*>/g) || [];
let results = [];
paths.forEach((p, i) => {
  let dMatch = p.match(/d="([^"]+)"/);
  if (!dMatch) return;
  let d = dMatch[1];
  let coords = d.match(/[-+]?[0-9]*\.?[0-9]+/g);
  if (coords && coords.length >= 2) {
    let xs = [], ys = [];
    for(let j=0; j<coords.length; j+=2) {
       let valX = parseFloat(coords[j]);
       let valY = parseFloat(coords[j+1]);
       if (!isNaN(valX) && !isNaN(valY)) {
           xs.push(valX);
           ys.push(valY);
       }
    }
    if (xs.length === 0) return;
    let minX = Math.min(...xs), maxX = Math.max(...xs);
    let minY = Math.min(...ys), maxY = Math.max(...ys);
    let idMatch = p.match(/id="([^"]+)"/);
    results.push({ index: i, id: idMatch ? idMatch[1] : '', minX, maxX, minY, maxY, raw: p.substring(0, 50) });
  }
});
results.sort((a,b) => a.minY - b.minY);

console.log('--- ALL PATHS SORTED BY Y ---');
results.forEach(r => {
    // Only care about paths that are distinctively on the left (< 70) or right (> 220)
    // and have a significant Y (e.g. lower half of the fish)
    if (r.minX < 70 || r.maxX > 220) {
        console.log(`Idx: ${r.index.toString().padStart(3)}, Y: ${Math.round(r.minY)}-${Math.round(r.maxY)}, X: ${Math.round(r.minX)}-${Math.round(r.maxX)}, id: ${r.id}`);
    }
});
