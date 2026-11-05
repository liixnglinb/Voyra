// An illustrative display envelope, not a surveyed property boundary.
// Pixel coordinates share the original plan's origin; no buildings are moved.
const envelope = [[-25,510],[170,350],[395,225],[590,140],[760,105],[805,0],[1120,-25],[1510,-15],[1590,10],[1580,115],[1540,205],[1630,265],[1905,290],[1945,365],[1940,600],[1900,660],[1590,685],[1510,708],[1540,752],[1620,795],[1700,890],[1700,1015],[1650,1065],[1570,1070],[1555,1190],[1510,1230],[1040,1250],[950,1190],[700,1160],[540,1070],[510,1010],[510,820],[460,765],[280,750],[150,770],[-25,765],[-45,695],[-45,560]];

export function roundedPolygon(points, radius=42, steps=10) {
  const result=[];
  for(let i=0;i<points.length;i++) {
    const a=points[(i+points.length-1)%points.length],b=points[i],c=points[(i+1)%points.length];
    const ab=Math.hypot(a[0]-b[0],a[1]-b[1]),bc=Math.hypot(c[0]-b[0],c[1]-b[1]);
    const r=Math.min(radius,ab*.38,bc*.38);
    const start=b.map((v,j)=>v+(a[j]-v)*r/ab),end=b.map((v,j)=>v+(c[j]-v)*r/bc);
    for(let j=0;j<=steps;j++) {const t=j/steps;result.push(b.map((v,k)=>(1-t)**2*start[k]+2*(1-t)*t*v+t*t*end[k]));}
  }
  return result;
}

export const displayBoundary=roundedPolygon(envelope,58,12);
export const terrainPadding=112;
export const terrainSize={width:(1920+terrainPadding*2)*.2,depth:(1266+terrainPadding*2)*.2};
