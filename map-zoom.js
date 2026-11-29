'use strict';

function setupMapZoom(svg, repaint) {
  const zoomIn = document.getElementById('zoom-in');
  const zoomOut = document.getElementById('zoom-out');
  const fit = document.getElementById('zoom-fit');
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  const pointers = new Map();
  const maxLevel = 256;
  let level = 1, offsetX = 0, offsetY = 0, frame = 0;
  let context, dragged = false, origin;

  function update(nextLevel, from, to) {
    const previous = level;
    level = clamp(nextLevel, 1, maxLevel);
    const ratio = level / previous;
    // Coordinates are fractions of the viewport. Keep the geographical point
    // under the gesture anchored as its midpoint moves and its span changes.
    offsetX = clamp(to.x - (from.x - offsetX) * ratio, 1 - level, 0);
    offsetY = clamp(to.y - (from.y - offsetY) * ratio, 1 - level, 0);
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; repaint(); });
  }

  function viewport(key) {
    if (key !== context) {
      level = 1; offsetX = 0; offsetY = 0; context = key;
    }
    zoomIn.disabled = level >= maxLevel;
    zoomOut.disabled = fit.disabled = level <= 1;
    svg.classList.toggle('zoomed', level > 1);
    document.getElementById('zoom-level').textContent = Math.round(level * 100) + '%';
    return {level, offsetX, offsetY, remainingZoom:maxLevel / level};
  }

  const center = {x:.5, y:.5};
  zoomIn.onclick = () => update(level * 2, center, center);
  zoomOut.onclick = () => update(level / 2, center, center);
  fit.onclick = () => update(1, center, center);

  function position(point) {
    const rect = svg.getBoundingClientRect();
    return {x:(point.x - rect.left) / rect.width, y:(point.y - rect.top) / rect.height};
  }
  function gesture() {
    const [a, b] = pointers.values();
    if (!b) return {at:position(a), span:0};
    return {at:position({x:(a.x+b.x)/2, y:(a.y+b.y)/2}), span:Math.hypot(a.x-b.x, a.y-b.y)};
  }

  svg.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointers.size >= 2) return;
    const point = {x:event.clientX, y:event.clientY};
    if (!pointers.size) { dragged = false; origin = point; }
    pointers.set(event.pointerId, point);
    if (pointers.size === 2) {
      dragged = true;
      for (const id of pointers.keys()) svg.setPointerCapture(id);
    }
  });
  window.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    const previous = gesture();
    const point = {x:event.clientX, y:event.clientY};
    if (!dragged && (level === 1 || Math.hypot(point.x-origin.x, point.y-origin.y) < 4)) return;
    if (!dragged) svg.setPointerCapture(event.pointerId);
    dragged = true;
    pointers.set(event.pointerId, point);
    const next = gesture();
    const ratio = previous.span && next.span ? next.span / previous.span : 1;
    update(level * ratio, previous.at, next.at);
  });
  for (const type of ['pointerup','pointercancel']) {
    window.addEventListener(type, event => pointers.delete(event.pointerId));
  }
  window.addEventListener('blur', () => pointers.clear());
  svg.addEventListener('click', event => {
    if (dragged && event.detail > 0) event.stopImmediatePropagation();
  }, true);
  svg.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const at = position({x:event.clientX,y:event.clientY});
    update(level * Math.exp(-event.deltaY * .01), at, at);
  }, {passive:false});
  svg.addEventListener('keydown', event => {
    const shifts = {ArrowLeft:[.15,0], ArrowRight:[-.15,0], ArrowUp:[0,.15], ArrowDown:[0,-.15]};
    if (level > 1 && Object.hasOwn(shifts, event.key)) {
      event.preventDefault();
      svg.focus({preventScroll:true});
      const [x,y] = shifts[event.key];
      update(level, center, {x:center.x+x,y:center.y+y});
    }
  });
  return {
    viewport,
    zoomTo(at, factor) { update(level * factor, at, center); }
  };
}

// When even maximum zoom cannot separate a group, keep the road in its
// geographical position and give each stop its own touch target nearby.
function separateCloseStops(markers,xy,width,height,remainingZoom){
 const crowded=markers.filter(({ids,x,y})=>{
   if(ids.length<2 || x<0 || x>width || y<0 || y>height)return false;
   const coords=ids.map(xy);
   const span=axis=>Math.max(...coords.map(p=>p[axis]))-Math.min(...coords.map(p=>p[axis]));
   return remainingZoom<=1 || Math.hypot(span(0),span(1))*remainingZoom<44;
 });
 if(!crowded.length)return markers;
 const placed=markers.filter(m=>!crowded.includes(m));
 const slots=[];
 for(let y=24;y<=height-24;y+=48){
   for(let x=24;x<=width-24;x+=48)slots.push({x,y});
 }
 for(const group of crowded){
   const available=slots.filter(s=>placed.every(m=>Math.hypot(s.x-m.x,s.y-m.y)>=Math.max(44,24+m.radius)));
   if(available.length<group.ids.length){placed.push(group);continue;}
   group.ids.forEach((id,i)=>{
     const [anchorX,anchorY]=xy(id);
     const angle=i*2*Math.PI/group.ids.length;
     const idealX=group.x+27*Math.cos(angle),idealY=group.y+27*Math.sin(angle);
     const distance=s=>Math.hypot(s.x-idealX,s.y-idealY);
     const slot=available.reduce((a,b)=>distance(a)<distance(b)?a:b);
     available.splice(available.indexOf(slot),1);
     placed.push({...slot,ids:[id],radius:22,anchorX,anchorY});
   });
 }
 return placed;
}
