const fs = require('fs');

function parsePathToAbs(d) {
    const commands = d.match(/[a-zA-Z][^a-zA-Z]*/g);
    if (!commands) return null;
    
    let x = 0, y = 0;
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    
    for (let cmd of commands) {
        let type = cmd[0];
        let args = cmd.slice(1).trim().split(/[\s,]+/).map(parseFloat).filter(n => !isNaN(n));
        
        for (let i = 0; i < args.length; i += 2) {
            let nx = args[i];
            let ny = args[i+1];
            if (nx === undefined || ny === undefined) continue;
            
            if (type === type.toLowerCase() && type !== 'z') {
                // relative
                x += nx;
                y += ny;
            } else if (type !== 'Z' && type !== 'z') {
                // absolute
                x = nx;
                y = ny;
            }
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
        }
    }
    return { minX, maxX, minY, maxY };
}

const svg = fs.readFileSync('public/fish.svg', 'utf8');
const paths = svg.match(/<path[^>]*>/g) || [];
let results = [];

paths.forEach((p, i) => {
    let dMatch = p.match(/d="([^"]+)"/);
    if (!dMatch) return;
    let box = parsePathToAbs(dMatch[1]);
    if (!box || box.minX === Infinity) return;
    
    let width = box.maxX - box.minX;
    let height = box.maxY - box.minY;
    let cx = box.minX + width/2;
    let cy = box.minY + height/2;
    
    results.push({ i, ...box, width, height, cx, cy });
});

results.sort((a,b) => a.cy - b.cy);
console.log('--- PATHS BY CY ---');
results.forEach(r => {
    // Only log paths that are distinctly left or right
    if (r.cx < 120 || r.cx > 180) {
        console.log(`Idx: ${r.i.toString().padStart(3)}, cy: ${Math.round(r.cy)}, cx: ${Math.round(r.cx)}, w: ${Math.round(r.width)}, h: ${Math.round(r.height)}`);
    }
});
