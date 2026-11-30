export const gravity = 590;
export const rim = {x: 718, y: 181, width: 58};
export const shotCount = 6;
export const positions = [180, 215, 145, 245, 165, 205];
export const startY = 361;

export function point(x, vx, vy, t) {
  return {x: x + vx*t, y: startY + vy*t + gravity*t*t/2};
}

export function basket(x, vx, vy) {
  const discriminant = vy*vy - 2*gravity*(startY-rim.y);
  if (discriminant <= 0) return null;
  const t = (-vy + Math.sqrt(discriminant))/gravity;
  const crossing = point(x,vx,vy,t).x;
  return Math.abs(crossing-rim.x) <= rim.width/2-8 ? t : null;
}

export function aim(angle, power) {
  const radians = angle * Math.PI / 180;
  return {vx: Math.cos(radians)*power, vy: -Math.sin(radians)*power};
}

export function rivalShot(x, round, random = Math.random) {
  const duration = 1.46 + random() * .23;
  const spread = 75 - round * 5;
  const offset = (random() - .5) * 2 * spread;
  return {
    vx: (rim.x + offset - x)/duration,
    vy: (rim.y - startY - gravity*duration*duration/2)/duration,
  };
}
