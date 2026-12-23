// @ts-nocheck
// CROCO, variante cocodrilo de la mascota de DATAZO. Modelo low-poly procedural (three.js 0.170).
// Uso: const ig = buildCroco(THREE, {pose:'saludo', boca:0.5, cejas:0}); scene.add(ig);
// En Remotion (@react-three/fiber): <primitive object={useMemo(()=>buildCroco(THREE,pose),[...])} />
export const POSES = {
  //            brazo izq [alzar, adelante], brazo der [alzar, adelante], boca 0..1, cejas (-1 enojado, 0, 1 sorpresa), inclinación cabeza
  normal:   {L:[-0.95,0.15], R:[-0.95,0.15], boca:0.45, cejas:0,   cab:0},
  saludo:   {L:[1.15,0.25], R:[-0.95,0.2],  boca:0.6,  cejas:0.3, cab:0.12},
  senala:   {L:[-0.95,0.15], R:[0.15,1.2],  boca:0.5,  cejas:-0.4,cab:-0.1},
  sorpresa: {L:[1.5,0.6],  R:[1.5,0.6],   boca:1.0,  cejas:1,   cab:0},
  explica:  {L:[0.1,0.9],  R:[0.3,0.9],   boca:0.7,  cejas:0.4, cab:0.08},
  risa:     {L:[-0.1,0.7], R:[-0.1,0.7],  boca:1.0,  cejas:0.6, cab:0.25},
};
let _T=null;
export function armDir(sx,up,fwd){const T=_T;return new T.Vector3(sx*Math.cos(up)*Math.cos(fwd*0.9),Math.sin(up),Math.sin(fwd*0.9)*Math.cos(up)+0.12).normalize();}
export function buildCroco(THREE, opts = {}) {
  _T=THREE;
  const P = {lentes:2, gorra:2, gorraAtras:true, camisa:4, short:4, tenis:3, panza:3, pelo:1, peloColor:'#241a2e', peloPunta:'#FF3EA5', ...POSES.normal, ...(POSES[opts.pose] || {}), ...opts};
  const M=(c,e,ei=1,o={})=>new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:0.75,emissive:e||'#000',emissiveIntensity:e?ei:0,...o});
  const add=(par,geo,m,p=[0,0,0],rot=[0,0,0],sc=[1,1,1])=>{const o=new THREE.Mesh(geo,m);o.position.set(...p);o.rotation.set(...rot);o.scale.set(...sc);par.add(o);return o};
  const G=(par,p=[0,0,0],rot=[0,0,0])=>{const g=new THREE.Group();g.position.set(...p);g.rotation.set(...rot);if(par)par.add(g);return g};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const limb=(par,A,B,rad,m)=>{const o=add(par,new THREE.CylinderGeometry(rad,rad*0.85,A.distanceTo(B),7),m);o.position.copy(A.clone().add(B).multiplyScalar(0.5));o.quaternion.setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize());return o};
  const star=(par,p,sc)=>{const g=G(par,p,[0,0,0.3]);const m=M('#ffffff','#ffffff',2.5);add(g,new THREE.OctahedronGeometry(0.1,0),m,[0,0,0],[0,0,0],[0.35,1.6,0.2]);add(g,new THREE.OctahedronGeometry(0.1,0),m,[0,0,0],[0,0,0],[1.6,0.35,0.2]);g.scale.setScalar(sc);return g};

  const _sh=P.oro?{metalness:0.55,roughness:0.3}:{};const sk=M(P.piel||'#3FA06A',P.oro?'#7a4a00':P.brilla?P.piel:null,P.brilla?0.35:0.25,_sh),skD=M(P.pielD||'#2B7F52',null,0,_sh),skL=M(P.pielL||'#7FE3C3'),crest=M(P.cresta||'#1FD1C1'),belly=M(P.panzaC||'#F3E2B0'),black=M('#0a0a10',null,0,{roughness:0.3});
  const gold=P.cadenaPlata?M('#eef3fa','#9fd8ff',0.2,{metalness:0.8,roughness:0.18}):M('#FFC94A','#FF9A3C',0.3,{metalness:0.35,roughness:0.3});
  const tooth=M('#FFFDF7'), goldT=M('#FFB347','#FF9A3C',0.6,{metalness:0.6,roughness:0.25});
  const root=G(null); root.name='Croco';
  const LEG=0.22;const g=G(root,[0,LEG,0],[0,0.15,0]);

  // ---- cuerpo panzón tipo pera, con placas en la panza ----
  const BC=[0,1.4,0], BR=[1.15,1.15,1.0]; // aproximación para cadenas y escamas
  // cuerpo en forma de pera caída (más ancho abajo)
  const lp=(arr)=>arr.map(([r,y])=>new THREE.Vector2(r,y));
  const bodyProf=[[0.001,0.32],[0.75,0.38],[1.12,0.6],[1.27,0.92],[1.28,1.2],[1.18,1.55],[1.02,1.9],[0.82,2.22],[0.6,2.45],[0.001,2.6]];
  const body=add(g,new THREE.LatheGeometry(lp(bodyProf),12),sk,[0,0,0],[0,0,0],[1,1,0.86]);
  // panza con lonjas: cada lonja es un rollito, las de abajo más grandes y colgadas
  const baseR=(y)=>{for(let i=0;i<bodyProf.length-1;i++){const [r0,y0]=bodyProf[i],[r1,y1]=bodyProf[i+1];if(y>=y0&&y<=y1)return r0+(r1-r0)*(y-y0)/(y1-y0);}return 0.001;};
  const PZ={1:{bC:1.22,bR:0.98,BZ:0.4,cr:[0.3,0.88,1.48,2.12],bu:[0.08,0.07,0.04],sag:0.03,lines:0},
             2:{bC:1.15,bR:0.98,BZ:0.38,cr:[0.25,0.8,1.2,1.55,1.85,2.1],bu:[0.24,0.15,0.1,0.06,0.03],sag:0.09,lines:0},
             3:{bC:1.22,bR:0.98,BZ:0.4,cr:[0.3,2.14],bu:[0.02],sag:0,lines:6},
             4:{bC:1.08,bR:1.12,BZ:0.5,cr:[0.12,2.1],bu:[0.0],sag:0,lines:0}}[P.panza||3]||null;
  const bC=PZ.bC,bR=PZ.bR;const rc=(y)=>Math.sqrt(Math.max(0.0001,bR*bR-(y-bC)*(y-bC)));const creases=PZ.cr;const bulge=PZ.bu;
  const bp=[[0.001,creases[0]]];
  for(let k=0;k<creases.length-1;k++){const y0=creases[k],y1=creases[k+1];for(let s=0;s<=6;s++){const tt=s/6;
      // la lonja cuelga: el bulto se carga hacia abajo
      const sag=Math.pow(Math.sin(Math.PI*Math.pow(tt,0.8)),0.75);const y=y0+(y1-y0)*tt-(k===0?sag*PZ.sag:k===1?sag*PZ.sag*0.4:0);
      bp.push([rc(y)+bulge[k]*sag,y]);}}
  bp.push([0.001,creases[creases.length-1]+0.02]);
  const BZ=PZ.BZ;
  add(g,new THREE.LatheGeometry(lp(bp),16),belly,[0,0,BZ],[0,0,0],[0.95,1,0.84]);
  // pliegues más oscuros entre lonjas
  creases.slice(1,-1).forEach((y,i)=>{const r=rc(y)+0.02;const pg=G(g,[0,y,BZ],[0,0,0]);pg.scale.set(0.95*r,1,0.84*r);add(pg,new THREE.TorusGeometry(1,0.03,3,16,Math.PI*0.86),M('#B89A62'),[0,0,0],[Math.PI/2,0,Math.PI*0.07]);});
  if(PZ.lines){for(let i=0;i<PZ.lines;i++){const y=0.62+i*0.24;const r=rc(y)+0.015;const pg=G(g,[0,y,BZ],[0,0,0]);pg.scale.set(0.95*r,1,0.84*r);add(pg,new THREE.TorusGeometry(1,0.022,3,16,Math.PI*0.86),M('#C9B07A'),[0,0,0],[Math.PI/2,0,Math.PI*0.07]);}}
  // ombligo
  add(g,new THREE.SphereGeometry(0.05,5,4),M('#B89A62'),[0,1.26,BZ+0.84*(rc(1.26)+0.1)-0.01],[0,0,0],[1,0.6,0.4]);

  // ===== ROPA =====
  const texCache={};
  const patTex=(kind)=>{if(typeof document==='undefined')return null;if(texCache[kind])return texCache[kind];const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d');
    const rnd=(()=>{let s=7;return()=>{s=(s*9301+49297)%233280;return s/233280;};})();
    if(kind==='tropical'||kind==='tropical2'){c.fillStyle=kind==='tropical'?'#1FD1C1':'#FF9A3C';c.fillRect(0,0,512,256);
      for(let i=0;i<26;i++){const x=rnd()*512,y=rnd()*256,a=rnd()*6;c.save();c.translate(x,y);c.rotate(a);c.fillStyle=kind==='tropical'?'#13917f':'#d9741f';c.beginPath();c.ellipse(0,0,34,11,0,0,Math.PI*2);c.fill();c.restore();}
      for(let i=0;i<16;i++){const x=rnd()*512,y=rnd()*256;c.fillStyle=kind==='tropical'?'#FF3EA5':'#7a3cff';for(let k=0;k<5;k++){const a=k/5*Math.PI*2;c.beginPath();c.arc(x+Math.cos(a)*9,y+Math.sin(a)*9,8,0,Math.PI*2);c.fill();}c.fillStyle='#FFE36E';c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();}}
    if(kind==='denim'){c.fillStyle='#3b5fa8';c.fillRect(0,0,512,256);for(let i=0;i<3000;i++){c.fillStyle=rnd()<0.5?'rgba(255,255,255,0.08)':'rgba(0,0,40,0.12)';c.fillRect(rnd()*512,rnd()*256,3,1);}c.strokeStyle='#FF9A3C';c.setLineDash([6,5]);c.lineWidth=2;[[128,0,128,256],[384,0,384,256]].forEach(([a,b,cc,d])=>{c.beginPath();c.moveTo(a,b);c.lineTo(cc,d);c.stroke();});}
    if(kind==='raya'){c.fillStyle='#4a2a7a';c.fillRect(0,0,512,256);c.fillStyle='rgba(255,209,102,0.55)';for(let x=0;x<512;x+=32)c.fillRect(x,0,3,256);}
    if(kind==='jersey'){c.fillStyle='#FF3EA5';c.fillRect(0,0,512,256);c.fillStyle='#FFF4E6';c.font='bold 150px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('6',128,135);c.fillText('6',384,135);c.fillStyle='#1FD1C1';c.fillRect(0,0,512,14);}
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;texCache[kind]=tx;return tx;};
  const fab=(color,tex,rep=[1,1])=>{const m=new THREE.MeshStandardMaterial({color:tex?'#ffffff':color,flatShading:true,roughness:0.85,side:THREE.DoubleSide});if(tex){const t2=tex.clone();t2.needsUpdate=true;t2.repeat.set(...rep);m.map=t2;}return m;};
  // cascarón de ropa sobre el cuerpo entre y0 e y1; abierto al frente si open>0 (radianes que quedan abiertos)
  const shell=(y0,y1,mat,open=0,off=0.05,zs=0.86)=>{const pts=[];for(let i=0;i<=8;i++){const y=y0+(y1-y0)*i/8;pts.push(new THREE.Vector2(baseR(y)+off,y));}
    return add(g,new THREE.LatheGeometry(pts,16,open/2,Math.PI*2-open),mat,[0,0,0],[0,0,0],[1,1,zs]);};
  const sleeves=[]; // mangas: [material, largo]
  const CAMISAS={
    0:()=>{},
    1:()=>{ // hawaiana abierta
      const m=fab('#1FD1C1',patTex('tropical'),[3,1.5]);shell(1.05,2.42,m,1.5,0.06);
      [-1,1].forEach(sx=>{const a=sx*0.75;add(g,new THREE.BoxGeometry(0.16,1.25,0.06),m,[Math.sin(a)*1.12,1.72,Math.cos(a)*0.98],[0,a,sx*0.05]);}); // solapas
      add(g,new THREE.TorusGeometry(0.62,0.07,4,12,Math.PI*1.3),m,[0,2.4,0.02],[Math.PI/2-0.1,0,Math.PI*1.35]); // cuello
      for(let i=0;i<3;i++)add(g,new THREE.CylinderGeometry(0.035,0.035,0.02,6),M('#FFF4E6'),[0.62,1.95-i*0.3,0.86],[Math.PI/2,0,0]);
      sleeves.push([m,0.36,0.24]);},
    2:()=>{ // chamarra universitaria abierta
      const body=fab('#4a1c7a'),cream=fab('#FFF4E6'),rib=M('#FF3EA5');shell(1.0,2.42,body,1.3,0.07);
      [-1,1].forEach(sx=>{const a=sx*0.66;add(g,new THREE.BoxGeometry(0.1,1.3,0.07),rib,[Math.sin(a)*1.15,1.7,Math.cos(a)*1.0],[0,a,0]);});
      add(g,new THREE.TorusGeometry(0.62,0.08,4,12,Math.PI*1.4),rib,[0,2.4,0.02],[Math.PI/2-0.1,0,Math.PI*1.3]);
      const pg=G(g,[0,1.02,0]);pg.scale.set(1.08,1,0.95);add(pg,new THREE.TorusGeometry(1.2,0.06,4,16,Math.PI*1.25),rib,[0,0,0],[Math.PI/2,0,Math.PI*1.38]); // pretina
      // parche de rayo en el pecho
      const sp=new THREE.Shape();[[0.1,1],[-0.35,0.05],[0.02,0.05],[-0.15,-1],[0.4,0.15],[0.02,0.15],[0.25,1]].forEach(([x,y],i)=>i?sp.lineTo(x,y):sp.moveTo(x,y));
      const bg=new THREE.ExtrudeGeometry(sp,{depth:0.04,bevelEnabled:false});bg.center();add(g,bg,M('#FF9A3C','#FF9A3C',0.3),[-0.72,2.0,0.86],[0,-0.6,0],[0.17,0.17,1]);
      sleeves.push([cream,0.8,0.22,rib]);},
    3:()=>{ // jersey de básquet que le queda chico
      const m=fab('#FF3EA5',patTex('jersey'),[1,1]);shell(1.72,2.4,m,0,0.06,1.02);
      [-1,1].forEach(sx=>add(g,new THREE.TorusGeometry(0.3,0.05,4,10),M('#1FD1C1'),[sx*0.95,2.05,0.05],[0,Math.PI/2,0]));
      add(g,new THREE.TorusGeometry(0.5,0.05,4,12,Math.PI),M('#1FD1C1'),[0,2.36,0.15],[Math.PI/2-0.3,0,Math.PI]);
      const hem=G(g,[0,1.73,0]);hem.scale.set(baseR(1.73)+0.07,1,(baseR(1.73)+0.07)*1.02);add(hem,new THREE.TorusGeometry(1,0.03,3,16),M('#1FD1C1'),[0,0,0],[Math.PI/2,0,0]);},
    5:()=>{ // camiseta esqueleto blanca que no le alcanza
      const m=fab('#FFFFFF');shell(1.55,2.42,m,0,0.06,1.05);
      const hem=G(g,[0,1.56,0]);hem.scale.set(baseR(1.56)+0.07,1,(baseR(1.56)+0.07)*1.05);add(hem,new THREE.TorusGeometry(1,0.025,3,16),M('#e6e6e6'),[0,0,0],[Math.PI/2,0,0]);
      [-1,1].forEach(sx=>add(g,new THREE.TorusGeometry(0.32,0.045,4,10),M('#e6e6e6'),[sx*0.95,2.05,0.05],[0,Math.PI/2,0]));},
    4:()=>{ // sudadera abierta con capucha
      const m=fab('#2b2b3d'),acc=M('#FF9A3C');shell(0.95,2.42,m,1.2,0.08);
      [-1,1].forEach(sx=>{const a=sx*0.6;add(g,new THREE.BoxGeometry(0.05,1.35,0.06),M('#cfcfd8',null,0,{metalness:0.4}),[Math.sin(a)*1.17,1.68,Math.cos(a)*1.02],[0,a,0]);
        add(g,new THREE.CylinderGeometry(0.02,0.02,0.45,5),acc,[sx*0.3,2.15,0.85],[0.2,0,0]);add(g,new THREE.SphereGeometry(0.04,5,4),acc,[sx*0.3,1.92,0.9]);});
      add(g,new THREE.SphereGeometry(0.62,10,6,0,Math.PI*2,0,Math.PI/2),m,[0,2.4,-0.55],[-1.6,0,0],[1,0.6,1]); // capucha caída
      sleeves.push([m,0.8,0.22,acc]);},
  };
  const SHORTS={
    0:()=>{},
    1:()=>{ const m=fab('#3b5fa8',patTex('denim'),[3,1]);shell(0.12,0.95,m,0,0.06);legT(m,0.36,M('#5d7fc4'));},
    2:()=>{ const m=fab('#4a1c7a');shell(0.12,0.95,m,0,0.06);legT(m,0.5,M('#FFF4E6'));[-1,1].forEach(sx=>{const pts=[];for(let i=0;i<=8;i++){const y=0.14+0.78*i/8;pts.push(new THREE.Vector2(baseR(y)+0.075,y));}add(g,new THREE.LatheGeometry(pts,2,sx*Math.PI/2-0.12,0.24),M('#1FD1C1',null,0,{side:THREE.DoubleSide}),[0,0,0],[0,0,0],[1,1,0.86]);});
      const wb=G(g,[0,0.92,0]);wb.scale.set(baseR(0.92)+0.08,1,(baseR(0.92)+0.08)*0.86);add(wb,new THREE.TorusGeometry(1,0.05,3,16),M('#1FD1C1'),[0,0,0],[Math.PI/2,0,0]);},
    3:()=>{ const m=fab('#FF9A3C',patTex('tropical2'),[3,1]);shell(0.12,0.92,m,0,0.06);legT(m,0.3,null);
      [-1,1].forEach(sx=>add(g,new THREE.CylinderGeometry(0.015,0.015,0.25,4),M('#FFF4E6'),[sx*0.08,0.82,0.95],[0,0,sx*0.3]));},
    4:()=>{ const m=fab('#b9a06b'),d=M('#9a8452');shell(0.12,0.95,m,0,0.06);legT(m,0.42,null);
      [-1,1].forEach(sx=>{add(g,new THREE.BoxGeometry(0.06,0.3,0.32),d,[sx*(baseR(0.5)+0.1),0.45,0.05]);add(g,new THREE.BoxGeometry(0.07,0.06,0.33),d,[sx*(baseR(0.5)+0.11),0.62,0.05]);});},
  };
  // escamas del lomo (filas de pirámides)
  for(let r=-1;r<=1;r+=2)for(let i=0;i<6;i++){const a=Math.PI+r*0.28;const yy=2.15-i*0.3;const k=(yy-BC[1])/BR[1];const f=Math.sqrt(Math.max(0.05,1-k*k));
    add(g,new THREE.ConeGeometry(0.09,0.2,4),skD,[BR[0]*f*Math.sin(a),yy,BR[2]*f*Math.cos(a)],[-Math.PI/2*Math.cos(a)*0+(-0.9),0,r*0.3]);}
  // ---- cadenas gruesas sin dije ----
  const surf=(a,y,off)=>{const k=(y-BC[1])/BR[1];const f=Math.sqrt(Math.max(0.04,1-k*k));return V((BR[0]*f+off)*Math.sin(a),y,(BR[2]*f+off)*Math.cos(a)+0.03)};
  let chDst=null;
  const chain=(yTop,depth,amax,thick,off,n,linkScale=1)=>{const pts=[];for(let i=0;i<=n;i++){const a=-amax+2*amax*i/n;const u=a/amax;pts.push(surf(a,yTop-depth*(1-u*u),off));}
    for(let i=0;i<n;i++){const A=pts[i],B=pts[i+1];const mid=A.clone().add(B).multiplyScalar(0.5);const tan=B.clone().sub(A).normalize();const nor=mid.clone().setY(0).normalize();
      const zAx=i%2?nor:tan.clone().cross(nor).normalize();const yAx=zAx.clone().cross(tan).normalize();
      const m=new THREE.Mesh(new THREE.TorusGeometry(A.distanceTo(B)*0.55*linkScale,thick,5,8),gold);m.position.copy(mid);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tan,yAx,zAx));m.scale.set(1.25,0.8,1);(chDst||g).add(m);}};
  if(P.cadenas!==false){chDst=G(g,[0,0,0]);chDst.name='pecho';
  chain(2.35,0.12,1.55,0.08,0.06,18);       // collar pegado, eslabones gordos
  chain(2.32,0.42,1.3,0.06,0.1,18);          // media
  chain(2.32,0.8,1.15,0.05,0.15,20);        // larga
  star(chDst,[0.55,1.95,1.0],0.55);chDst=null;}

  // ---- cabeza de cocodrilo: hocico largo, ojos saltones arriba ----
  const h=G(g,[0,2.75,0.2],[0.12+P.cab*0.3,0,P.cab*0.25]); h.name='cabeza';h.scale.setScalar(1.12);
  add(h,new THREE.SphereGeometry(0.66,10,8),sk,[0,0,0],[0,0,0],[1,0.85,1]);
  const ab=P.boca;
  // mandíbula de arriba
  const up=G(h,[0,0.02,0.3],[-ab*0.12,0,0]);up.name='maxilar';
  add(up,new THREE.BoxGeometry(0.86,0.34,1.35),sk,[0,0.02,0.62]);
  add(up,new THREE.BoxGeometry(0.74,0.12,1.2),M('#3a0b2a'),[0,-0.16,0.6]); // paladar oscuro
  add(up,new THREE.BoxGeometry(0.9,0.2,0.3),sk,[0,0.06,1.2],[0,0,0],[1,1,1]); // punta ancha
  [-1,1].forEach(sx=>{add(up,new THREE.SphereGeometry(0.07,5,4),skD,[sx*0.17,0.2,1.25],[0,0,0],[1,0.8,1]);add(up,new THREE.SphereGeometry(0.03,4,3),M('#14052A'),[sx*0.17,0.25,1.28]);});
  for(let i=0;i<5;i++)add(up,new THREE.BoxGeometry(0.5,0.03,0.06),skD,[0,0.2,0.15+i*0.2]); // arruguitas del hocico
  // dientes de arriba: pirámides en los bordes y al frente
  const pyr=(par,x,y,z,s,down,m)=>add(par,new THREE.ConeGeometry(0.06*s,0.16*s,4),m,[x,y,z],[down?Math.PI:0,Math.PI/4,0]);
  for(let i=0;i<6;i++){[-1,1].forEach(sx=>pyr(up,sx*0.38,-0.22,0.2+i*0.2,i===4&&sx>0?1.15:1,true,i===4&&sx>0?goldT:tooth));}
  for(let i=0;i<4;i++)pyr(up,-0.27+i*0.18,-0.22,1.3,1.05,true,tooth);
  // mandíbula de abajo
  const lo=G(h,[0,-0.28,0.25],[ab*0.3,0,0]);lo.name='mandibula';
  add(lo,new THREE.BoxGeometry(0.8,0.2,1.3),sk,[0,-0.04,0.6]);
  add(lo,new THREE.BoxGeometry(0.62,0.06,1.1),M('#FF6FB0'),[0,0.08,0.55]); // lengua
  add(lo,new THREE.BoxGeometry(0.66,0.12,1.1),belly,[0,-0.16,0.55]); // barbilla clara
  for(let i=0;i<6;i++){[-1,1].forEach(sx=>pyr(lo,sx*0.34,0.13,0.25+i*0.19,0.85,false,tooth));}
  for(let i=0;i<3;i++)pyr(lo,-0.18+i*0.18,0.13,1.2,0.85,false,tooth);
  // ojos saltones arriba (debajo de los lentes)
  {const bo=G(h,[0,0,0]);bo.name='bolasOjos';const om=P.ojosColor?M(P.ojosColor):sk;[-1,1].forEach(sx=>add(bo,new THREE.SphereGeometry(P.ojosColor?0.235:0.22,7,5),om,[sx*0.27,0.48,0.3]));} // ojosColor: el gorro/máscara tapa los ojos
  const lensTex=(stops,streak=0.55)=>{if(typeof document==='undefined')return black;const cv=document.createElement('canvas');cv.width=256;cv.height=160;const c=cv.getContext('2d');const gr=c.createLinearGradient(0,0,0,160);stops.forEach(([o,col])=>gr.addColorStop(o,col));c.fillStyle=gr;c.fillRect(0,0,256,160);
    c.fillStyle=`rgba(255,255,255,${streak})`;c.beginPath();c.moveTo(40,0);c.lineTo(75,0);c.lineTo(35,160);c.lineTo(0,160);c.fill();c.fillStyle=`rgba(255,255,255,${streak*0.55})`;c.beginPath();c.moveTo(92,0);c.lineTo(104,0);c.lineTo(64,160);c.lineTo(52,160);c.fill();
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:'#ffffff',emissiveIntensity:0.35,roughness:0.1,metalness:0.4,side:THREE.DoubleSide});};
  const LENTES={
  1:()=>{
  const cv=(typeof document!=='undefined')?document.createElement('canvas'):null;let lensFront=black;
  if(cv){cv.width=256;cv.height=160;const c=cv.getContext('2d');const gr=c.createLinearGradient(0,0,0,160);gr.addColorStop(0,'#2a2a36');gr.addColorStop(0.5,'#0b0b10');gr.addColorStop(1,'#000');c.fillStyle=gr;c.fillRect(0,0,256,160);
    c.fillStyle='rgba(255,255,255,0.55)';c.beginPath();c.moveTo(40,0);c.lineTo(75,0);c.lineTo(35,160);c.lineTo(0,160);c.fill();c.fillStyle='rgba(255,255,255,0.3)';c.beginPath();c.moveTo(92,0);c.lineTo(104,0);c.lineTo(64,160);c.lineTo(52,160);c.fill();
    c.fillStyle='rgba(255,62,165,0.35)';c.fillRect(0,148,256,12);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
    lensFront=new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:'#ffffff',emissiveIntensity:0.35,roughness:0.1,metalness:0.4});}
  const sh=G(h,[0,0.5,0.56],[-0.1,0,-0.06]);sh.name='lentes';
  [-1,1].forEach(sx=>{const lg=G(sh,[sx*0.3,0,0],[0,sx*0.1,sx*0.05]);add(lg,new THREE.BoxGeometry(0.56,0.25,0.07),black,[0,0,-0.03]);lg.add(new THREE.Mesh(new THREE.BoxGeometry(0.5,0.19,0.08),[black,black,black,black,lensFront,black]));
    add(sh,new THREE.BoxGeometry(0.04,0.04,0.7),black,[sx*0.57,0.04,-0.35]);});
  add(sh,new THREE.BoxGeometry(0.12,0.04,0.05),black,[0,0.06,0]);
  star(sh,[-0.48,0.1,0.08],0.8);
  },
  2:()=>{ // aviador dorado en forma de gota (lentes de sol)
    const lm=lensTex([[0,'#6b3f22'],[0.45,'#2a140a'],[1,'#000']],0.6);lm.side=THREE.DoubleSide;
    const sh=G(h,[0,0.47,0.6],[-0.12,0,0]);sh.name='lentes';
    const drop=()=>{const s=new THREE.Shape();s.moveTo(-0.22,0.13);s.lineTo(0.2,0.15);s.quadraticCurveTo(0.33,0.13,0.31,-0.02);s.quadraticCurveTo(0.27,-0.2,0.06,-0.21);s.quadraticCurveTo(-0.16,-0.2,-0.22,-0.02);s.quadraticCurveTo(-0.25,0.08,-0.22,0.13);return s;};
    [-1,1].forEach(sx=>{const lg=G(sh,[sx*0.29,0,0],[0,sx*0.12,0]);lg.scale.set(sx,1,1);
      const geo=new THREE.ShapeGeometry(drop(),6);geo.computeBoundingBox();const bb=geo.boundingBox;const uv=geo.attributes.uv,pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-bb.min.x)/(bb.max.x-bb.min.x),(pos.getY(i)-bb.min.y)/(bb.max.y-bb.min.y));
      lg.add(new THREE.Mesh(geo,lm));
      const fr=new THREE.Shape();fr.curves=[];const o=drop();const pts=o.getPoints(10);
      // marco: tubo dorado alrededor de la gota
      const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(p.x,p.y,0.005)),true);
      add(lg,new THREE.TubeGeometry(curve,40,0.022,4,true),gold);
      add(sh,new THREE.BoxGeometry(0.03,0.03,0.7),gold,[sx*0.6,0.1,-0.35]);});
    add(sh,new THREE.BoxGeometry(0.16,0.028,0.028),gold,[0,0.14,0.01]);add(sh,new THREE.BoxGeometry(0.12,0.028,0.028),gold,[0,0.07,0.01]);
    star(sh,[-0.5,0.12,0.06],0.8);},
  3:()=>{ // redonditos con aro dorado
    const lm=lensTex([[0,'#1b1b2a'],[1,'#000']],0.45);const sh=G(h,[0,0.48,0.6],[-0.1,0,0]);
    [-1,1].forEach(sx=>{const lg=G(sh,[sx*0.25,0,0],[Math.PI/2,0,0]);lg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,0.04,12),[gold,lm,black]));add(lg,new THREE.TorusGeometry(0.165,0.025,4,14),gold,[0,0,0],[Math.PI/2,0,0]);
      add(sh,new THREE.BoxGeometry(0.03,0.03,0.7),gold,[sx*0.44,0.04,-0.35]);});
    add(sh,new THREE.TorusGeometry(0.06,0.018,3,8,Math.PI),gold,[0,0.03,0.02]);
    star(sh,[-0.36,0.1,0.06],0.7);},
  4:()=>{ // visor deportivo holográfico
    const lm=lensTex([[0,'#1FD1C1'],[0.45,'#7a3cff'],[0.75,'#FF3EA5'],[1,'#FF9A3C']],0.5);
    const sh=G(h,[0,0.5,-0.08],[-0.08,0,0]);
    add(sh,new THREE.CylinderGeometry(0.74,0.74,0.27,18,1,true,-1.0,2.0),lm);
    add(sh,new THREE.CylinderGeometry(0.75,0.75,0.04,18,1,true,-1.0,2.0),black,[0,0.15,0]);
    [-1,1].forEach(sx=>add(sh,new THREE.BoxGeometry(0.05,0.08,0.5),black,[sx*0.66,0.1,-0.25]));
    star(sh,[-0.35,0.08,0.7],0.8);},
  5:()=>{ // pixelados 8 bits
    const sh=G(h,[0,0.5,0.6],[-0.1,0,0]);const px=0.07;const pk=M('#050505',null,0,{roughness:0.4});const wh=M('#ffffff','#ffffff',1.2);
    for(let i=-8;i<=8;i++)add(sh,new THREE.BoxGeometry(px,px,px),pk,[i*px,px,0]);
    [-1,1].forEach(sx=>{const cx=sx*0.31;const rows=[[-3,3],[-3,3],[-2,2]];rows.forEach(([a,b],ri)=>{for(let i=a;i<=b;i++){const white=(ri===0&&(i===a+1||i===a+2))||(ri===1&&i===a+1);add(sh,new THREE.BoxGeometry(px,px,px),white?wh:pk,[cx+i*px,-ri*px,0]);}});
      add(sh,new THREE.BoxGeometry(0.04,0.04,0.7),pk,[sx*0.58,px,-0.35]);});},
  };
  if(P.lentes!==-1)(LENTES[P.lentes||1]||LENTES[1])();
  const pink=M('#FF3EA5'),pinkD=M('#D92E8A'),orange=M('#FF9A3C'),teal=M('#1FD1C1','#1FD1C1',0.3);
  const GORRAS={
  1:()=>{
  const cap=G(h,[0,0.3,-0.12],[-0.2,Math.PI,0]);
  add(cap,new THREE.SphereGeometry(0.66,12,6,0,Math.PI*2,0,Math.PI/2),pink,[0,0,0],[0,0,0],[1,0.75,1]);
  for(let i=0;i<6;i++){const seam=G(cap,[0,0,0],[0,i/6*Math.PI*2,0]);add(seam,new THREE.TorusGeometry(0.665,0.012,3,12,Math.PI/2),pinkD,[0,0,0],[0,0,0],[1,0.75,1]);}
  add(cap,new THREE.CylinderGeometry(0.675,0.68,0.08,12),pinkD,[0,0.03,0]);
  add(cap,new THREE.SphereGeometry(0.07,6,4),teal,[0,0.5,0]);
  for(let i=0;i<5;i++){const a=(i-2)*0.32;add(cap,new THREE.SphereGeometry(0.03,4,3),pinkD,[Math.sin(a)*0.52,0.34,Math.cos(a)*0.48]);}
  add(cap,new THREE.CylinderGeometry(0.68,0.68,0.05,14,1,false,-0.95,1.9),orange,[0,0.02,0],[0,0,0],[1,1,1.35]);
  add(cap,new THREE.CylinderGeometry(0.1,0.1,0.06,8),gold,[0,0.06,0.78]);
  add(cap,new THREE.BoxGeometry(0.38,0.18,0.04),M('#2A0A4A'),[0,0.11,-0.66],[0.25,0,0]);
  add(cap,new THREE.BoxGeometry(0.46,0.06,0.05),teal,[0,0.05,-0.68],[0.25,0,0]);
  },
  2:()=>{ // snapback de frente, visera plana hacia arriba
    const blk=M('#2a1d4a',null,0,{side:THREE.DoubleSide}),blkD=M('#3d2b66');const capO=G(h,[0,0.36,-0.12],[0,P.gorraAtras?Math.PI:0,0]);const cap=G(capO,[0,0,0],[P.gorraAtras?-0.12:-0.3,0,0]);
    add(cap,new THREE.BoxGeometry(0.38,0.18,0.04),M('#14052A'),[0,0.11,-0.68],[0.25,0,0]);add(cap,new THREE.BoxGeometry(0.46,0.06,0.05),M('#1FD1C1'),[0,0.05,-0.7],[0.25,0,0]);for(let i=0;i<4;i++)add(cap,new THREE.CylinderGeometry(0.018,0.018,0.03,5),M('#FFF4E6'),[-0.15+i*0.1,0.05,-0.73],[Math.PI/2-0.25,0,0]);
    add(cap,new THREE.SphereGeometry(0.7,12,6,0,Math.PI*2,0,Math.PI/2),blk,[0,0,0],[0,0,0],[1,0.8,1]);add(cap,new THREE.CylinderGeometry(0.705,0.71,0.08,12),M('#1FD1C1'),[0,0.03,0]);
    for(let i=0;i<6;i++){const seam=G(cap,[0,0,0],[0,i/6*Math.PI*2,0]);add(seam,new THREE.TorusGeometry(0.705,0.012,3,12,Math.PI/2),blkD,[0,0,0],[0,0,0],[1,0.8,1]);}
    add(cap,new THREE.BoxGeometry(0.5,0.36,0.05),blkD,[0,0.22,0.6],[-0.45,0,0]); // panel frontal
    add(cap,new THREE.CylinderGeometry(0.11,0.11,0.03,8),M('#FF3EA5','#FF3EA5',0.4),[0,0.24,0.63],[Math.PI/2-0.45,0,0]); // parche
    add(cap,new THREE.BoxGeometry(0.86,0.04,0.55),M('#1FD1C1'),[0,0.0,0.82]); // visera plana
    add(cap,new THREE.BoxGeometry(0.86,0.01,0.55),M('#FF3EA5'),[0,-0.025,0.82]);
    add(cap,new THREE.CylinderGeometry(0.1,0.1,0.02,8),gold,[0.22,0.03,0.9]); // calcomanía dorada
    add(cap,new THREE.SphereGeometry(0.07,6,4),M('#1FD1C1'),[0,0.53,0]);},
  3:()=>{ // gorro de pescador (bucket)
    const bk=M('#FF9A3C'),bkD=M('#E07F25');const cap=G(h,[0,0.62,-0.18],[-0.28,0,0]);
    add(cap,new THREE.CylinderGeometry(0.5,0.66,0.42,12),bk,[0,0.2,0]);
    add(cap,new THREE.CylinderGeometry(0.5,0.5,0.02,12),bkD,[0,0.42,0]);
    add(cap,new THREE.CylinderGeometry(0.665,0.67,0.1,12),M('#FF3EA5'),[0,0.06,0]); // banda
    const brim=add(cap,new THREE.CylinderGeometry(0.66,1.0,0.16,14,1,true),M('#FF9A3C',null,0,{side:THREE.DoubleSide}),[0,-0.06,0]);
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(cap,new THREE.BoxGeometry(0.06,0.06,0.02),M('#1FD1C1'),[Math.sin(a)*0.6,0.26,Math.cos(a)*0.6],[0,a,0]);}},
  4:()=>{ // gorro de lana con doblez y pompón
    const bn=M('#1FD1C1'),bnD=M('#14A396');const cap=G(h,[0,0.38,-0.14],[-0.3,0,0]);
    add(cap,new THREE.SphereGeometry(0.68,12,7,0,Math.PI*2,0,Math.PI/2),bn,[0,0.05,0],[0,0,0],[1,1.05,1]);
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(cap,new THREE.BoxGeometry(0.03,0.22,0.03),bnD,[Math.sin(a)*0.72,0.12,Math.cos(a)*0.72],[0,a,0]);}
    add(cap,new THREE.CylinderGeometry(0.71,0.72,0.24,16),M('#FF3EA5'),[0,0.12,0]);
    add(cap,new THREE.IcosahedronGeometry(0.17,0),M('#FFF4E6'),[0,0.78,0]);},
  };
  if(P.gorra!==-1)(GORRAS[P.gorra||1]||GORRAS[1])();
  // ===== CABELLO =====
  const hc=M(P.peloColor),ht=P.peloPunta?M(P.peloPunta,P.peloPunta,0.25):hc;
  const rim=(a,r=0.7,y=0.33)=>[Math.sin(a)*r,y,-0.12+Math.cos(a)*r];
  const PELO={
    0:()=>{},
    1:()=>{ // rastas que cuelgan por debajo de la gorra
      for(let i=0;i<13;i++){const a=Math.PI*0.45+i*(Math.PI*1.1/12);const [x,y,z]=rim(a,0.66,0.3);const len=0.5+((i*37)%5)*0.06;
        const top=V(x,y,z),bot=V(x*1.15,y-len,z*1.1-0.05);limb(h,top,bot,0.055,hc);add(h,new THREE.CylinderGeometry(0.065,0.065,0.08,6),gold,bot.clone().add(V(0,0.06,0)).toArray());add(h,new THREE.SphereGeometry(0.055,5,4),ht,bot.toArray());}},
    2:()=>{ // mohicano que sale por el broche de la gorra
      for(let i=0;i<5;i++){const s=(1-Math.abs(i-2)*0.15)*1.7;const cg=G(h,[0,0.56+i*0.03,0.55-i*0.09],[-0.25-i*0.12,0,0]);add(cg,new THREE.ConeGeometry(0.1*s,0.5*s,4),hc,[0,0.25*s,0]);add(cg,new THREE.ConeGeometry(0.055*s,0.18*s,4),ht,[0,0.5*s,0]);}},
    3:()=>{ // afro esponjado alrededor de la gorra
      for(let i=0;i<16;i++){const a=Math.PI*0.3+i*(Math.PI*1.4/15);const [x,y,z]=rim(a,0.72,0.3+((i*13)%3)*0.05);add(h,new THREE.IcosahedronGeometry(0.27+((i*7)%3)*0.04,0),i%4===0?ht:hc,[x*1.08,y,z*1.05-0.03]);}},
    4:()=>{ // chongo bajo con liga turquesa
      for(let i=0;i<7;i++){const a=Math.PI*0.7+i*(Math.PI*0.6/6);const [x,y,z]=rim(a,0.66,0.26);add(h,new THREE.BoxGeometry(0.1,0.12,0.1),hc,[x,y,z]);}
      add(h,new THREE.IcosahedronGeometry(0.24,0),ht,[0,0.12,-0.98]);add(h,new THREE.TorusGeometry(0.13,0.04,4,8),M('#1FD1C1'),[0,0.14,-0.84],[0,0,0]);},
    5:()=>{ // patillas y barba de candado
      [-1,1].forEach(sx=>add(h,new THREE.BoxGeometry(0.06,0.32,0.22),hc,[sx*0.66,0.15,0.05],[0,0,sx*0.08]));
      add(lo,new THREE.ConeGeometry(0.12,0.3,4),ht,[0,-0.32,1.05],[Math.PI,Math.PI/4,0]);add(lo,new THREE.BoxGeometry(0.5,0.06,0.08),hc,[0,-0.15,0.98]);
      add(up,new THREE.BoxGeometry(0.5,0.06,0.06),hc,[0,-0.1,1.37]);},
  };
  (PELO[P.pelo||0]||PELO[0])();


  // cola gruesa y larga, con picos
  const tail=G(g,[0,0.75,-0.75],[0,0.5,0]);
  for(let i=0;i<9;i++){const rr=0.5-i*0.05;const z=-i*0.32;const x=Math.sin(i*0.35)*0.35;add(tail,new THREE.SphereGeometry(rr,7,5),i%2?skD:sk,[x,-0.35+i*-0.02+Math.max(0,0.1-i*0.02),z],[0,0,0],[1,0.75,1.3]);
    add(tail,new THREE.ConeGeometry(0.07,0.18,4),skD,[x,-0.35+rr*0.75,z]);}
  // ---- ojos de susto (salen cuando Croco se impacta) ----
  {const og=G(h,[0,0.56,0.32]);og.name='ojosShock';og.visible=false;const pu=M('#0B0218',null,0,{roughness:0.25});
   [-1,1].forEach(sx=>{const e=G(og,[sx*0.27,0.0,0.24]);e.name='ojo'+(sx<0?'I':'D');add(e,new THREE.SphereGeometry(0.16,10,8),pu,[0,0,0],[0,0,0],[1,1.2,0.7]);add(e,new THREE.SphereGeometry(0.035,5,4),M('#FFFFFF','#FFFFFF',1),[0.04,0.05,0.07]);});}
  // ---- brazos (pose) ----
  const arm=(sx,[up,fwd],name)=>{const S=V(sx*1.08,1.95,0.1);const len=0.8;
    const ag=G(g,[S.x,S.y,S.z]);ag.name=sx<0?'brazoIzq':'brazoDer';
    const dir=armDir(sx,up,fwd);ag.userData.dir0=dir.clone();const O=V(0,0,0);const E=dir.clone().multiplyScalar(len);
    const Mid=E.clone().multiplyScalar(0.45);limb(ag,O,Mid,0.15,sk);add(ag,new THREE.SphereGeometry(0.17,7,5),sk,[0,0,0]);
    const cg=G(ag,[Mid.x,Mid.y,Mid.z]);cg.name=sx<0?'codoIzq':'codoDer';cg.userData.dir=dir.clone();const EL=E.clone().sub(Mid);limb(cg,V(0,0,0),EL,0.145,sk);add(cg,new THREE.SphereGeometry(0.15,7,5),sk,[0,0,0]);
    armsDone.push([O.clone(),E.clone(),ag,cg,Mid.clone()]);
    const hg=G(cg,[EL.x,EL.y,EL.z]);hg.name=name;add(hg,new THREE.SphereGeometry(0.19,7,5),sk);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),E.clone().sub(O).normalize());
    for(let i=-1;i<=1;i++){const c=add(hg,new THREE.ConeGeometry(0.045,0.17,4),M('#FFF4E6'),[0,0,0]);const off=V(i*0.1,0.2,0.04).applyQuaternion(q);c.position.copy(off);c.quaternion.copy(q);}
    add(hg,new THREE.TorusGeometry(0.1,0.035,4,8),gold,V(0,0.1,0).applyQuaternion(q).toArray(),[0,0,0]).quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2));};
  const armsDone=[];arm(-1,P.L,'manoIzq');arm(1,P.R,'manoDer');
  const doSleeves=()=>sleeves.forEach(([m,frac,rad,cuff])=>armsDone.forEach(([S,E,ag,cg,Mid])=>{const S0=S.clone().add(E.clone().sub(S).multiplyScalar(-0.15));const E2=S.clone().add(E.clone().sub(S).multiplyScalar(frac));const n=E.clone().sub(S).normalize();
    if(frac<=0.45){limb(ag,S0,E2,rad,m);}else{limb(ag,S0,Mid,rad,m);add(cg,new THREE.SphereGeometry(rad*1.02,7,5),m,[0,0,0]);limb(cg,V(0,0,0),E2.clone().sub(Mid),rad*0.97,m);}
    add(ag,new THREE.SphereGeometry(rad*1.05,7,5),m,S0.toArray());
    if(cuff){const par=frac<=0.45?ag:cg;const off=frac<=0.45?V(0,0,0):Mid;limb(par,E2.clone().add(n.clone().multiplyScalar(-0.06)).sub(off),E2.clone().add(n.clone().multiplyScalar(0.03)).sub(off),rad+0.02,cuff);}}));

  // ---- piernas cortitas + tenis ----
  const TENIS={
  1:(s)=>{add(s,new THREE.BoxGeometry(0.5,0.24,0.7),M('#FF3EA5'),[0,0.12,0.08]);add(s,new THREE.BoxGeometry(0.52,0.07,0.74),M('#FFF4E6'),[0,0.02,0.08]);add(s,new THREE.BoxGeometry(0.34,0.05,0.24),teal,[0,0.25,0.2]);add(s,new THREE.BoxGeometry(0.54,0.08,0.08),orange,[0,0.15,0.45]);},
  2:(s)=>{ // botas de básquet altas
    const w=M('#FFF4E6');add(s,new THREE.BoxGeometry(0.5,0.24,0.72),w,[0,0.14,0.1]);add(s,new THREE.BoxGeometry(0.46,0.42,0.46),w,[0,0.4,-0.02]);
    add(s,new THREE.BoxGeometry(0.54,0.1,0.76),M('#FF9A3C'),[0,0.04,0.1]);add(s,new THREE.BoxGeometry(0.5,0.12,0.5),M('#FF3EA5'),[0,0.62,-0.02]); // tobillera
    [-1,1].forEach(sx=>add(s,new THREE.BoxGeometry(0.03,0.08,0.5),M('#FF3EA5'),[sx*0.255,0.22,0.08],[0.5,0,0]));
    for(let i=0;i<4;i++)add(s,new THREE.BoxGeometry(0.22,0.025,0.03),M('#1FD1C1'),[0,0.28+i*0.09,0.24+(i===0?0.04:0)]);
    add(s,new THREE.BoxGeometry(0.3,0.04,0.18),M('#1FD1C1'),[0,0.27,0.34]);},
  3:(s)=>{ // botas de trabajo mostaza
    const ms=M('#D9A441'),msD=M('#B9862E');add(s,new THREE.BoxGeometry(0.52,0.28,0.74),ms,[0,0.17,0.1]);add(s,new THREE.BoxGeometry(0.48,0.44,0.46),ms,[0,0.44,-0.04]);
    add(s,new THREE.BoxGeometry(0.56,0.1,0.8),M('#5a3a1e'),[0,0.04,0.1]);add(s,new THREE.BoxGeometry(0.52,0.1,0.5),M('#6b4426'),[0,0.68,-0.04]); // collar acolchado
    for(let i=0;i<5;i++)add(s,new THREE.BoxGeometry(0.24,0.025,0.03),M('#3a2414'),[0,0.24+i*0.09,0.2+Math.max(0,(1-i))*0.12]);
    add(s,new THREE.BoxGeometry(0.5,0.02,0.3),msD,[0,0.31,0.32]);},
  4:(s)=>{ // chanclas con calcetas
    const wh=M('#FFFFFF');add(s,new THREE.BoxGeometry(0.54,0.08,0.8),M('#1FD1C1'),[0,0.04,0.1]);add(s,new THREE.BoxGeometry(0.44,0.18,0.66),wh,[0,0.17,0.08]);
    add(s,new THREE.BoxGeometry(0.56,0.14,0.32),M('#FF3EA5'),[0,0.2,0.18]);add(s,new THREE.BoxGeometry(0.57,0.03,0.33),M('#FFF4E6'),[0,0.2,0.18]);
    add(s,new THREE.CylinderGeometry(0.21,0.22,0.42,8),wh,[0,0.42,-0.02]);[0.5,0.58].forEach(y=>add(s,new THREE.CylinderGeometry(0.215,0.215,0.04,8),M('#FF3EA5'),[0,y,-0.02]));},
  };
  TENIS[5]=(s)=>{add(s,new THREE.SphereGeometry(0.3,8,5),sk,[0,0.1,0.12],[0,0,0],[1,0.45,1.3]);for(let i=-1;i<=1;i++)add(s,new THREE.ConeGeometry(0.05,0.16,4),M('#FFF4E6'),[i*0.12,0.06,0.5],[Math.PI/2,0,0]);};
  const shoe=(p)=>{const s=G(g,p);s.name='tenis';(TENIS[P.tenis||1]||TENIS[1])(s);};
  const legT=(m,len,cuff)=>{[-1,1].forEach(sx=>{add(g,new THREE.CylinderGeometry(0.3,0.33,len,8),m,[sx*0.48,0.5-len/2+0.05,0.03]);if(cuff)add(g,new THREE.CylinderGeometry(0.335,0.335,0.07,8),cuff,[sx*0.48,0.5-len+0.07,0.03]);});};
  [-1,1].forEach(sx=>{const pg=G(g,[sx*0.45,0.5,0]);pg.name=sx<0?'piernaIzq':'piernaDer';limb(pg,V(0,0,0),V(sx*0.05,0.0-LEG+0.2-0.5,0.05),0.2,sk);const s0=G(pg,[sx*0.05,-LEG-0.5,0.05]);s0.name='tenis';(TENIS[P.tenis||1]||TENIS[1])(s0);});
  // ===== EXTRAS de las skins chistosas =====
  const mano=(n)=>root.getObjectByName(n);
  // ---- utilidades para las skins ----
  const txTex=(lines,bg,fg,w=512,hh=256,size=120)=>{if(typeof document==='undefined')return null;const cv=document.createElement('canvas');cv.width=w;cv.height=hh;const c=cv.getContext('2d');if(bg){c.fillStyle=bg;c.fillRect(0,0,w,hh);}c.fillStyle=fg;c.font=`900 ${size}px "Arial Black", Impact, sans-serif`;c.textAlign='center';c.textBaseline='middle';const L=[].concat(lines);L.forEach((t,i)=>c.fillText(t,w/2,hh/2+(i-(L.length-1)/2)*size*1.02));const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;};
  const neon=(c,i=1.4)=>M(c,c,i);
  // capa de verdad: rodea la espalda, se abre hacia abajo y el juego la hace ondear (grupo 'capa')
  const capa=(cOut,cIn,trim,tex)=>{const cp=G(g,[0,2.45,0.02]);cp.name='capa';const H=2.1,A=2.25,T0=Math.PI-A/2,RB=1.5;
    const geo=new THREE.CylinderGeometry(0.8,RB,H,20,6,true,T0,A);const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);const k=(H/2-y)/H;pos.setXYZ(i,x,y,z-k*k*0.35+Math.sin(Math.atan2(x,z)*6)*0.05*k);}geo.computeVertexNormals();
    const mo=tex?new THREE.MeshStandardMaterial({color:'#ffffff',map:tex,side:THREE.FrontSide,roughness:0.6}):M(cOut,null,0,{side:THREE.FrontSide,roughness:0.6});
    add(cp,geo,mo,[0,-H/2,0]);add(cp,geo,M(cIn,null,0,{side:THREE.BackSide,roughness:0.5}),[0,-H/2,0]);
    add(cp,new THREE.TorusGeometry(RB,0.07,5,24,A),trim,[0,-H,0],[Math.PI/2,0,-(T0-Math.PI/2)+Math.PI],[1,1,1]);
    add(cp,new THREE.TorusGeometry(0.82,0.11,5,20,A+0.5),trim,[0,0,0],[Math.PI/2,0,-(T0-0.25-Math.PI/2)+Math.PI]);
    [-1,1].forEach(sx=>add(cp,new THREE.CylinderGeometry(0.16,0.16,0.08,12),gold,[sx*0.62,-0.05,0.5],[Math.PI/2,0,0]));return cp;};
  const EXTRAS={
    clasico:()=>{ // medallón DATAZO en la cadena larga
      const md=G(g,[0,1.5,1.2],[-0.1,0,0]);md.name='pecho';add(md,new THREE.CylinderGeometry(0.3,0.3,0.08,16),gold,[0,0,0],[Math.PI/2,0,0]);const t=txTex('D',null,'#7a3cff',256,256,200);if(t)add(md,new THREE.CircleGeometry(0.24,16),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ff3ea5',emissiveIntensity:0.2}),[0,0,0.05]);
      star(md,[0.22,0.22,0.08],0.6);},
    bebe:()=>{ // pañal con seguros, babero, gorrito con holán y moño, chupón, mamila y sonaja
      const pa=fab('#ffffff');shell(0.1,0.9,pa,0,0.11);const wb=G(g,[0,0.88,0]);wb.scale.set(baseR(0.88)+0.12,1,(baseR(0.88)+0.12)*0.86);add(wb,new THREE.TorusGeometry(1,0.06,4,18),M('#9fd8ff'),[0,0,0],[Math.PI/2,0,0]);
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(g,new THREE.SphereGeometry(0.06,5,4),M(i%2?'#ffd166':'#ff8fc8'),[Math.sin(a)*1.2,0.5,Math.cos(a)*1.04]);}
      [-1,1].forEach(sx=>{const sp=G(g,[sx*0.95,0.72,0.62],[0,sx*0.6,0]);add(sp,new THREE.TorusGeometry(0.12,0.025,4,10),M('#d7dde8',null,0,{metalness:0.7}),[0,0,0]);add(sp,new THREE.SphereGeometry(0.06,6,5),M('#ff8fc8'),[0.12,0,0]);});
      const bt=txTex(['BEBÉ'],'#ffffff','#ff6fae',512,256,140);add(g,new THREE.CircleGeometry(0.62,18,0,Math.PI),new THREE.MeshStandardMaterial({map:bt,side:THREE.DoubleSide}),[0,2.32,0.88],[0.25,0,Math.PI]);
      add(g,new THREE.TorusGeometry(0.62,0.05,4,16,Math.PI),M('#ff8fc8'),[0,2.32,0.89],[0.25,0,Math.PI]);
      const ch=G(mano('maxilar')||h,[0,-0.14,1.42]);add(ch,new THREE.CylinderGeometry(0.24,0.24,0.06,14),M('#ff8fc8'),[0,0,0],[Math.PI/2,0,0]);add(ch,new THREE.TorusGeometry(0.15,0.04,5,12),M('#ffd166'),[0,0,0.12]);add(ch,new THREE.SphereGeometry(0.09,6,5),M('#fff4e6'),[0,0,-0.08]);
      const gm=M('#9fd8ff');add(h,new THREE.SphereGeometry(0.74,12,8,0,Math.PI*2,0,Math.PI*0.5),gm,[0,0.05,-0.12],[-0.25,0,0],[1.02,1.05,1.0]);
      for(let i=0;i<14;i++){const a=-1.5+3.0*i/13;add(h,new THREE.SphereGeometry(0.1,6,4),M('#ffffff'),[Math.sin(a)*0.76,0.12+Math.cos(a)*0.32,0.02+Math.cos(a)*0.55]);}
      [-1,1].forEach(sx=>{add(h,new THREE.SphereGeometry(0.22,8,6),gm,[sx*0.42,0.8,-0.2]);add(h,new THREE.SphereGeometry(0.12,6,5),M('#ffc2e2'),[sx*0.42,0.82,-0.06]);});
      const mo=G(h,[0,0.3,-0.82],[0.3,0,0]);[-1,1].forEach(sx=>add(mo,new THREE.ConeGeometry(0.2,0.42,6),M('#ff6fae'),[sx*0.2,0,0],[0,0,sx*Math.PI/2]));add(mo,new THREE.SphereGeometry(0.11,7,5),M('#ff6fae'),[0,0,0]);
      [-1,1].forEach(sx=>add(mo,new THREE.BoxGeometry(0.1,0.42,0.04),M('#ff6fae'),[sx*0.1,-0.24,0],[0,0,sx*0.35]));
      const md=mano('manoDer');if(md){const b=G(md,[0,-0.15,0.15],[0.3,0,0]);add(b,new THREE.CylinderGeometry(0.15,0.15,0.55,10),M('#ffffff',null,0,{transparent:true,opacity:0.85}),[0,-0.25,0]);add(b,new THREE.CylinderGeometry(0.135,0.135,0.36,10),M('#fff4e0'),[0,-0.33,0]);add(b,new THREE.CylinderGeometry(0.16,0.16,0.1,10),M('#9fd8ff'),[0,0.05,0]);add(b,new THREE.ConeGeometry(0.08,0.2,8),M('#ffd8a8'),[0,0.2,0]);}
      const mi=mano('manoIzq');if(mi){const r=G(mi,[0,-0.1,0.1]);add(r,new THREE.CylinderGeometry(0.04,0.04,0.45,6),M('#ffd166'),[0,-0.25,0]);add(r,new THREE.SphereGeometry(0.2,9,7),M('#ff6fae'),[0,-0.55,0]);[-1,1].forEach(sx=>add(r,new THREE.SphereGeometry(0.07,6,5),M('#1fd1c1'),[sx*0.2,-0.55,0]));}},
    quemado:()=>{ // flotador de flamenco, cámara, bloqueador y piel pelada
      const cam=G(g,[0,1.65,1.1],[-0.15,0,0]);cam.name='pecho';add(cam,new THREE.BoxGeometry(0.55,0.36,0.22),M('#22202c'),[0,0,0]);add(cam,new THREE.CylinderGeometry(0.13,0.13,0.18,10),M('#4b4f5a'),[0,0,0.18],[Math.PI/2,0,0]);add(cam,new THREE.CylinderGeometry(0.09,0.09,0.02,10),M('#9fe6ff',null,0,{metalness:0.4,roughness:0.2}),[0,0,0.28],[Math.PI/2,0,0]);add(cam,new THREE.BoxGeometry(0.12,0.06,0.06),neon('#ff4d4d',1),[0.18,0.2,0]);
      add(g,new THREE.TorusGeometry(0.85,0.025,3,16,Math.PI*1.1),M('#22202c'),[0,2.05,0.35],[Math.PI/2+0.5,0,Math.PI*0.95]);
      add(h,new THREE.BoxGeometry(0.45,0.05,0.6),M('#ffffff'),[0,0.2,0.95],[0.12,0,0]);[-1,1].forEach(sx=>add(h,new THREE.BoxGeometry(0.22,0.05,0.12),M('#ffffff'),[sx*0.45,-0.05,0.4],[0,0,sx*0.6]));
      const fl=G(g,[0,1.05,0]);fl.scale.set(1,1,0.9);const rosa=M('#ff7fb8',null,0,{roughness:0.35}),rosaC=M('#ffb3d4',null,0,{roughness:0.35});
      add(fl,new THREE.TorusGeometry(1.55,0.32,10,24),rosa,[0,0,0],[Math.PI/2,0,0]);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(fl,new THREE.TorusGeometry(0.33,0.03,4,10),rosaC,[Math.sin(a)*1.55,0,Math.cos(a)*1.55],[0,a,0]);}
      const cu=G(fl,[1.15,0.15,1.15],[0,0.8,0]);cu.scale.setScalar(0.8);for(let i=0;i<6;i++)add(cu,new THREE.SphereGeometry(0.2-i*0.012,8,6),rosa,[0,0.15+i*0.22,Math.sin(i*0.7)*0.18]);add(cu,new THREE.SphereGeometry(0.26,8,6),rosa,[0,1.45,0.25]);add(cu,new THREE.ConeGeometry(0.11,0.35,6),M('#22202c'),[0,1.33,0.58],[Math.PI/2+0.6,0,0]);add(cu,new THREE.BoxGeometry(0.1,0.06,0.12),M('#ffd166'),[0,1.45,0.48]);[-1,1].forEach(sx=>add(cu,new THREE.SphereGeometry(0.05,5,4),M('#22202c'),[sx*0.18,1.55,0.38]));
      const cola=G(fl,[0,0.25,-1.6]);add(cola,new THREE.ConeGeometry(0.3,0.6,6),rosa,[0,0.2,0],[-0.7,0,0]);
      },
    mama:()=>{ // la mamá de Croco (solo sale en la cinemática): bata rosa de bolitas, rulos, pantuflas y LA CHANCLA
      const ba=fab('#ff8fc8');shell(0.35,2.42,ba,0.35,0.09);sleeves.push([ba,0.8,0.23,M('#ff6fb4')]);
      const pts=[];for(let i=0;i<=8;i++){const y=1.0-0.75*i/8;pts.push(new THREE.Vector2(baseR(Math.max(0.33,y))+0.12+(1.0-y)*0.3,y));}add(g,new THREE.LatheGeometry(pts,18),ba,[0,0,0],[0,0,0],[1,1,0.9]);
      for(let i=0;i<26;i++){const a=i*2.39,y=0.45+(i%9)*0.21;const r=(baseR(y)+0.12)+0.01;add(g,new THREE.SphereGeometry(0.06,5,4),M('#ffffff'),[Math.sin(a)*r,y,Math.cos(a)*r*0.88]);}
      add(g,new THREE.TorusGeometry(0.95,0.06,4,18),M('#ff6fb4'),[0,1.35,0],[Math.PI/2,0,0],[1.18,1,1.0]);
      const cols=['#ffd166','#1fd1c1','#ff3ea5','#9be15d','#b892ff'];
      for(let r=0;r<3;r++)for(let i=-2;i<=2;i++){if(r===2&&Math.abs(i)>1)continue;add(h,new THREE.CylinderGeometry(0.1,0.1,0.3,8),M(cols[(i+2+r)%5]),[i*0.2,0.6+r*0.08-Math.abs(i)*0.04,0.15-r*0.3],[0,0,Math.PI/2]);}
      const mh=mano('manoDer');if(mh){const ch=G(mh,[0,-0.45,0.05]);ch.name='chancla';add(ch,new THREE.BoxGeometry(0.42,0.08,0.95),M('#1fa3ff'),[0,0,0]);add(ch,new THREE.BoxGeometry(0.44,0.04,0.97),M('#ffd166'),[0,-0.05,0]);
        add(ch,new THREE.TorusGeometry(0.17,0.04,4,10,Math.PI),M('#ff3ea5'),[0,0.03,0.2],[0,Math.PI/2,0]);}
    },
    abuela:()=>{ // suéter tejido, falda, chongo con tubos, lentes de fondo de botella, perlas y bolsa del mandado
      const su=fab('#c8a2d8');shell(1.05,2.42,su,0.5,0.08);sleeves.push([su,0.8,0.23,M('#a77fc0')]);
      for(let i=0;i<4;i++)add(g,new THREE.CylinderGeometry(0.05,0.05,0.03,8),M('#fff4e6'),[0,2.15-i*0.3,1.04-i*0.02],[Math.PI/2,0,0]);
      const pts=[];for(let i=0;i<=8;i++){const y=1.12-1.0*i/8;pts.push(new THREE.Vector2(baseR(Math.max(0.3,y))+0.1+(1.12-y)*0.38,y));}add(g,new THREE.LatheGeometry(pts,18),fab('#4f6fae'),[0,0,0],[0,0,0],[1,1,0.9]);
      for(let i=0;i<14;i++){const a=i/14*Math.PI*2;add(g,new THREE.SphereGeometry(0.05,5,4),M('#ffffff'),[Math.sin(a)*(1.27),0.45,Math.cos(a)*1.14]);}
      const ca=M('#d9d9e0');add(h,new THREE.SphereGeometry(0.7,12,8,0,Math.PI*2,0,Math.PI*0.42),ca,[0,0.1,-0.15],[-0.3,0,0]);add(h,new THREE.SphereGeometry(0.33,9,7),ca,[0,0.72,-0.42]);
      [[-0.3,0.62,0.05],[0,0.7,0.05],[0.3,0.62,0.05]].forEach(([x,y,z])=>add(h,new THREE.CylinderGeometry(0.11,0.11,0.32,10),M('#ff8fc8'),[x,y,z],[0,0,Math.PI/2]));
      [-1,1].forEach(sx=>{add(h,new THREE.CylinderGeometry(0.21,0.21,0.14,14),M('#cfefff',null,0,{transparent:true,opacity:0.55,roughness:0.1}),[sx*0.25,0.48,0.66],[Math.PI/2,0,0]);add(h,new THREE.TorusGeometry(0.21,0.035,4,14),M('#5a3a22'),[sx*0.25,0.48,0.72]);});
      add(h,new THREE.BoxGeometry(0.16,0.03,0.03),M('#5a3a22'),[0,0.5,0.72]);
      for(let i=0;i<18;i++){const a=-1.4+2.8*i/17;add(g,new THREE.SphereGeometry(0.075,6,5),M('#fffaf0',null,0,{roughness:0.25,metalness:0.2}),[Math.sin(a)*0.92,2.25-0.18*(1-Math.pow(a/1.4,2)),Math.cos(a)*0.82+0.1]);}
      const mh=mano('manoDer');if(mh){const b=G(mh,[0,-0.45,0.05]);add(b,new THREE.BoxGeometry(0.55,0.5,0.35),M('#d6423a'),[0,0,0]);for(let i=0;i<3;i++)add(b,new THREE.BoxGeometry(0.57,0.03,0.37),M('#8a2a24'),[0,-0.15+i*0.15,0]);
        add(b,new THREE.TorusGeometry(0.2,0.03,4,10,Math.PI),M('#8a2a24'),[0,0.25,0]);add(b,new THREE.CylinderGeometry(0.05,0.05,0.7,6),M('#7fbf4a'),[0.12,0.35,0],[0,0,0.3]);add(b,new THREE.CylinderGeometry(0.09,0.06,0.5,6),M('#f0d9a0'),[-0.12,0.3,0.05],[0,0,-0.25]);}},
    luchador:()=>{ // máscara con flamas y cordones, capa con su nombre, cinturón de campeón, muñequeras
      const ro=M('#c8102e'),au=M('#ffc94a','#ff9a3c',0.3,{metalness:0.55,roughness:0.28}),bl=M('#ffffff');
      add(h,new THREE.SphereGeometry(0.71,12,9,0,Math.PI*2,0,Math.PI*0.62),ro,[0,0.02,0],[-0.15,0,0],[1,0.9,1.02]);
      [-1,1].forEach(sx=>{add(h,new THREE.TorusGeometry(0.26,0.07,5,14),bl,[sx*0.27,0.5,0.32],[-0.4,0,0]);
        for(let k=0;k<3;k++)add(h,new THREE.ConeGeometry(0.1-k*0.02,0.5-k*0.1,5),k%2?au:M('#ff9a3c','#ff6a00',0.6),[sx*(0.62-k*0.04),0.2+k*0.16,-0.05-k*0.1],[0,0,sx*(1.1+k*0.2)]);});
      for(let i=0;i<7;i++)add(h,new THREE.BoxGeometry(0.1,0.12,0.16),au,[0,0.66-i*0.05,0.25-i*0.18]);
      for(let i=0;i<4;i++)add(h,new THREE.BoxGeometry(0.5,0.03,0.03),bl,[0,0.25-i*0.12,-0.7+i*0.03],[0,0,i%2?0.5:-0.5]);
      const ct=txTex(['EL CROCO'],'#c8102e','#ffc94a',1024,512,150);capa('#c8102e','#ffc94a',au,ct);
      shell(0.12,0.74,fab('#c8102e'),0,0.07);[-1,1].forEach(sx=>add(g,new THREE.BoxGeometry(0.08,0.62,0.05),au,[sx*0.3,0.45,(baseR(0.45)+0.09)*0.86]));
      const bt=G(g,[0,1.0,0]);bt.scale.set(baseR(1.0)+0.13,1,(baseR(1.0)+0.13)*0.86);add(bt,new THREE.TorusGeometry(1,0.14,4,20),au,[0,0,0],[Math.PI/2,0,0]);
      add(g,new THREE.CylinderGeometry(0.42,0.42,0.1,16),au,[0,1.0,1.2],[Math.PI/2,0,0]);add(g,new THREE.CylinderGeometry(0.24,0.24,0.12,12),neon('#ff3ea5',0.6),[0,1.0,1.26],[Math.PI/2,0,0]);star(g,[0.3,1.25,1.3],0.8);
      ['manoIzq','manoDer'].forEach(n=>{const mm=mano(n);if(mm)add(mm,new THREE.CylinderGeometry(0.21,0.21,0.18,10),au,[0,-0.02,0]);});},
    bachatero:()=>{ // sombrero con banda dominicana y flor, camisa abierta, guitarra a la espalda
      const pj=M('#e6c77a');add(h,new THREE.CylinderGeometry(1.05,1.05,0.05,18),pj,[0,0.55,-0.05],[-0.12,0,0]);add(h,new THREE.CylinderGeometry(0.42,0.5,0.4,12),pj,[0,0.76,-0.08],[-0.12,0,0]);
      [['#002d62',0.6],['#ffffff',0.66],['#ce1126',0.72]].forEach(([c,y])=>add(h,new THREE.CylinderGeometry(0.51,0.51,0.06,12),M(c),[0,y,-0.07],[-0.12,0,0]));
      const fl=G(h,[0.45,0.68,0.1]);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(fl,new THREE.SphereGeometry(0.09,6,5),M('#ff3ea5'),[Math.cos(a)*0.1,Math.sin(a)*0.1,0.02]);}add(fl,new THREE.SphereGeometry(0.06,6,5),M('#ffd166'),[0,0,0.07]);
      const cb=fab('#ffffff');shell(1.0,2.42,cb,1.9,0.06);[-1,1].forEach(sx=>{const a=sx*0.95;add(g,new THREE.BoxGeometry(0.2,1.3,0.06),cb,[Math.sin(a)*1.12,1.72,Math.cos(a)*0.98],[0,a,sx*0.05]);});
      add(g,new THREE.TorusGeometry(0.62,0.07,4,12,Math.PI*1.3),cb,[0,2.4,0.02],[Math.PI/2-0.1,0,Math.PI*1.35]);sleeves.push([cb,0.4,0.24]);
      add(g,new THREE.TorusGeometry(0.2,0.06,6,14),M('#ffc94a','#ff9a3c',0.4,{metalness:0.6,roughness:0.25}),[0,1.15,1.15]);
      const gt=G(g,[0.1,1.55,-1.15],[0,Math.PI,0.55]);gt.name='espalda';const mad=M('#b5652b'),madO=M('#6b3a1a');
      add(gt,new THREE.CylinderGeometry(0.55,0.55,0.25,16),mad,[0,-0.45,0],[Math.PI/2,0,0]);add(gt,new THREE.CylinderGeometry(0.43,0.43,0.25,16),mad,[0,0.15,0],[Math.PI/2,0,0]);
      add(gt,new THREE.CylinderGeometry(0.15,0.15,0.27,12),M('#22202c'),[0,-0.12,0],[Math.PI/2,0,0]);add(gt,new THREE.BoxGeometry(0.16,1.3,0.1),madO,[0,0.95,0]);add(gt,new THREE.BoxGeometry(0.26,0.32,0.12),madO,[0,1.72,0]);
      for(let i=0;i<4;i++)add(gt,new THREE.BoxGeometry(0.012,2.0,0.012),M('#e8eef6',null,0,{metalness:0.8}),[-0.045+i*0.03,0.55,0.14]);
      {const bd=G(g,[0,0,0]);bd.name='pecho';add(bd,new THREE.TorusGeometry(1.25,0.05,4,20,Math.PI*1.2),M('#ce1126'),[0,1.75,0],[0.15,Math.PI/2,0.9]);}},
    ejecutivo:()=>{ // traje morado a rayas, corbata, reloj de oro, maletín con billetes... y chanclas
      const tr=fab('#ffffff',patTex('raya'),[4,1]);shell(0.95,2.42,tr,0.95,0.09);sleeves.push([tr,0.8,0.23,M('#ffffff')]);
      [-1,1].forEach(sx=>{const a=sx*0.5;add(g,new THREE.BoxGeometry(0.28,1.0,0.07),M('#3a1f66'),[Math.sin(a)*1.13,1.95,Math.cos(a)*1.0],[0,a,sx*-0.25]);});
      add(g,new THREE.BoxGeometry(0.55,1.2,0.04),M('#ffffff'),[0,1.85,1.02],[-0.25,0,0]);add(g,new THREE.BoxGeometry(0.2,0.2,0.07),M('#ffd166'),[0,2.38,0.93]);add(g,new THREE.BoxGeometry(0.24,1.05,0.05),M('#ffd166'),[0,1.78,1.07],[-0.25,0,0]);
      add(g,new THREE.BoxGeometry(0.28,0.12,0.05),M('#ff3ea5'),[0.7,2.0,0.88],[0,0.6,0]);
      shell(0.12,0.95,tr,0,0.06);legT(tr,0.55,null);
      add(g,new THREE.BoxGeometry(0.6,0.5,0.04),M('#3a1f66'),[0,1.05,-1.12],[0,0,0]);add(g,new THREE.BoxGeometry(0.05,0.9,0.05),M('#3a1f66'),[0,0.55,-1.1]);
      const mi=mano('manoIzq');if(mi)add(mi,new THREE.CylinderGeometry(0.21,0.21,0.14,10),M('#ffc94a','#ff9a3c',0.4,{metalness:0.6,roughness:0.25}),[0,0.02,0]);
      const md=mano('manoDer');if(md){const b=G(md,[0,-0.4,0.05]);add(b,new THREE.BoxGeometry(0.75,0.55,0.2),M('#5a3a22'),[0,0,0]);add(b,new THREE.TorusGeometry(0.12,0.03,4,8,Math.PI),M('#22202c'),[0,0.3,0]);
        [-0.2,0.2].forEach(x=>add(b,new THREE.BoxGeometry(0.08,0.06,0.22),M('#ffc94a'),[x,0.18,0]));for(let i=0;i<3;i++)add(b,new THREE.BoxGeometry(0.3,0.04,0.14),M('#4fd17a'),[-0.2+i*0.2,-0.29,0],[0,0,(i-1)*0.4]);}},
    marciano:()=>{ // antenitas, traje plateado con luces, pistola de rayos y su mini ovni
      [-1,1].forEach(sx=>{add(h,new THREE.CylinderGeometry(0.03,0.03,0.7,5),M('#2a2838'),[sx*0.22,0.85,-0.1],[0,0,-sx*0.3]);add(h,new THREE.SphereGeometry(0.13,8,6),neon('#b6ff6a',2.2),[sx*0.32,1.18,-0.1]);});
      const pl=fab('#c9d3dc');shell(0.95,2.42,pl,0,0.07);sleeves.push([pl,0.8,0.22,neon('#b6ff6a',1)]);shell(0.12,0.95,pl,0,0.07);
      const bt=G(g,[0,1.0,0]);bt.scale.set(baseR(1.0)+0.1,1,(baseR(1.0)+0.1)*0.86);add(bt,new THREE.TorusGeometry(1,0.06,4,18),neon('#b6ff6a',1.5),[0,0,0],[Math.PI/2,0,0]);
      for(let y=1.3;y<=2.2;y+=0.3)[-1,1].forEach(sx=>add(g,new THREE.BoxGeometry(0.06,0.18,0.06),neon(y>1.8?'#7df9c4':'#b6ff6a',1.6),[sx*0.45,y,-(baseR(y)+0.08)*0.86]));
      const tk=G(g,[0,1.75,-1.05]);tk.name='espalda';add(tk,new THREE.CylinderGeometry(0.28,0.28,0.95,12),M('#9aa6b2',null,0,{metalness:0.6,roughness:0.3}),[0,0,0]);add(tk,new THREE.SphereGeometry(0.28,12,8,0,Math.PI*2,0,Math.PI/2),M('#9fffd6',null,0,{transparent:true,opacity:0.6}),[0,0.47,0]);add(tk,new THREE.SphereGeometry(0.1,6,5),neon('#b6ff6a',2),[0,0.5,0]);
      const uf=G(h,[0,1.3,-0.2]);uf.name='miniOvni';add(uf,new THREE.CylinderGeometry(0.45,0.55,0.12,16),M('#c9d3dc',null,0,{metalness:0.7,roughness:0.25}),[0,0,0]);add(uf,new THREE.SphereGeometry(0.24,10,6,0,Math.PI*2,0,Math.PI/2),M('#9fffd6',null,0,{transparent:true,opacity:0.7}),[0,0.05,0]);
      for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(uf,new THREE.SphereGeometry(0.05,5,4),neon(i%2?'#ffd166':'#b6ff6a',2),[Math.cos(a)*0.5,-0.02,Math.sin(a)*0.5]);}
      const md=mano('manoDer');if(md){const r=G(md,[0,-0.15,0.2],[0.6,0,0]);add(r,new THREE.BoxGeometry(0.16,0.3,0.5),M('#c9d3dc',null,0,{metalness:0.6}),[0,0,0]);add(r,new THREE.CylinderGeometry(0.06,0.1,0.35,8),M('#c9d3dc'),[0,0.05,0.4],[Math.PI/2,0,0]);for(let k=0;k<3;k++)add(r,new THREE.TorusGeometry(0.1,0.025,4,10),neon('#b6ff6a',2),[0,0.05,0.3+k*0.1]);}},
    albino:()=>{ // cadenas de plata con diamante y aretito
      const d=G(g,[0,1.45,1.22]);add(d,new THREE.OctahedronGeometry(0.22,0),M('#dff6ff','#9fd8ff',0.6,{metalness:0.3,roughness:0.05}),[0,0,0],[0,0.4,0],[1,1.3,0.6]);star(d,[0.18,0.2,0.1],0.8);star(d,[-0.15,-0.1,0.1],0.5);
      add(h,new THREE.TorusGeometry(0.08,0.025,4,10),gold,[0.6,0.05,-0.15],[0,Math.PI/2,0]);},
    rey:()=>{ // corona y capa real con armiño
      const au=M('#ffd166','#ff9a3c',0.45,{metalness:0.75,roughness:0.2});const co=G(h,[0,0.68,-0.12],[-0.12,0,0]);
      add(co,new THREE.CylinderGeometry(0.5,0.48,0.32,16,1,true),M('#ffd166','#ff9a3c',0.45,{metalness:0.75,roughness:0.2,side:THREE.DoubleSide}),[0,0,0]);
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(co,new THREE.ConeGeometry(0.1,0.3,4),au,[Math.sin(a)*0.49,0.3,Math.cos(a)*0.49]);add(co,new THREE.SphereGeometry(0.05,5,4),neon(['#ff3ea5','#1fd1c1','#7a3cff','#4fd17a'][i%4],0.8),[Math.sin(a)*0.5,0.0,Math.cos(a)*0.5]);}
      add(co,new THREE.SphereGeometry(0.42,10,6,0,Math.PI*2,0,Math.PI/2),M('#8b0f3a'),[0,0.12,0],[0,0,0],[1,0.6,1]);
      const arm=M('#ffffff',null,0,{roughness:0.95});capa('#8b0f3a','#ffd166',arm,null);
      const cp=root.getObjectByName('capa');if(cp)for(let i=0;i<9;i++){const a=Math.PI-1.0+2.0*i/8;add(cp,new THREE.BoxGeometry(0.06,0.18,0.04),M('#111111'),[Math.sin(a)*1.53,-1.92,Math.cos(a)*1.53-0.3]);}},
  };
  (CAMISAS[P.camisa??0]||CAMISAS[0])();if(P.extra&&EXTRAS[P.extra])EXTRAS[P.extra]();doSleeves();(SHORTS[P.short??0]||SHORTS[0])();
  // ===== POWER-UPS QUE CROCO TRAE PUESTOS (ocultos; el juego los prende) =====
  if(P.accesorios!==false){
    { // lentes de oro: los mismos que se agarran en la pista (lentesOro de mundo.js)
      const a=G(h,[0,0.5,0.68],[-0.1,0,0]);a.name='acc_iman';a.visible=false;a.scale.setScalar(0.86);
      const oro=new THREE.MeshStandardMaterial({color:'#ffd166',emissive:'#ff9a3c',emissiveIntensity:0.8,metalness:0.6,roughness:0.25});
      const vid=new THREE.MeshStandardMaterial({color:'#2a0a4a',emissive:'#ff3ea5',emissiveIntensity:0.5,roughness:0.1});
      [-0.36,0.36].forEach(x=>{add(a,new THREE.BoxGeometry(0.6,0.38,0.08),vid,[x,0,0.03]);add(a,new THREE.BoxGeometry(0.68,0.46,0.05),oro,[x,0,0]);add(a,new THREE.BoxGeometry(0.05,0.05,0.8),oro,[Math.sign(x)*0.69,0.08,-0.4]);});
      add(a,new THREE.BoxGeometry(0.2,0.08,0.08),oro,[0,0.1,0]); }
    { const tns=[];root.traverse(o=>{if(o.name==='tenis')tns.push(o);});const tq=neon('#1fd1c1',1.6),bl=M('#ffffff','#bff8ff',0.5);
      tns.forEach((t,i)=>{const a=G(t,[0,0,0]);a.name='acc_tenis'+i;a.visible=false;add(a,new THREE.BoxGeometry(0.66,0.1,0.95),tq,[0,0.02,0.1]);
        [-1,1].forEach(sx=>{const w=G(a,[sx*0.34,0.4,-0.1],[0,0,sx*0.55]);for(let k=0;k<4;k++)add(w,new THREE.BoxGeometry(0.06,0.85-k*0.15,0.2),k%2?tq:bl,[sx*0.03,0.3,-0.05-k*0.16],[-0.55-k*0.18,0,0]);}); }); }
    { const mi=mano('manoIzq');if(mi){const a=G(mi,[0,-0.65,0.05]);a.scale.setScalar(1.45);a.name='acc_x2';a.visible=false;const met=M('#d7dde8',null,0,{metalness:0.75,roughness:0.25});
      add(a,new THREE.BoxGeometry(1.0,0.72,0.3),M('#1f8a4a'),[0,0,0]);add(a,new THREE.BoxGeometry(1.02,0.07,0.32),met,[0,0.16,0]);add(a,new THREE.TorusGeometry(0.16,0.04,4,10,Math.PI),met,[0,0.38,0]);
      const t=txTex('x2',null,'#ffd166',256,128,110);if(t)[0.16,-0.16].forEach(z=>add(a,new THREE.PlaneGeometry(0.6,0.3),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide}),[0,-0.12,z],[0,z<0?Math.PI:0,0]));
      for(let i=0;i<4;i++)add(a,new THREE.BoxGeometry(0.36,0.05,0.2),M('#7dff9a','#4fd17a',0.4),[-0.3+i*0.2,0.42+Math.abs(i-1.5)*0.05,0],[0,0,(i-1.5)*0.35]);} }
    { // chaleco antibalas: va POR FUERA de la ropa de cada skin (holgado) y sin tiras sueltas
      const a=G(g,[0,0,0]);a.name='acc_chaleco';a.visible=false;const az=M('#2f4f7a'),azO=M('#1d3354'),ne=neon('#6aa8ff',1.6);
      const OF=0.3,ZS=0.9,R=(y)=>baseR(y)+OF,y0=1.0,y1=2.42;
      const pts=[];for(let i=0;i<=10;i++){const y=y0+(y1-y0)*i/10;pts.push(new THREE.Vector2(R(y),y));}add(a,new THREE.LatheGeometry(pts,20),az,[0,0,0],[0,0,0],[1,1,ZS]);
      [y0+0.02,y1-0.02].forEach(y=>{const r=G(a,[0,y,0]);r.scale.set(R(y)+0.01,1,(R(y)+0.01)*ZS);add(r,new THREE.TorusGeometry(1,0.05,4,24),ne,[0,0,0],[Math.PI/2,0,0]);});
      const pegado=(y,lado)=>R(y)*ZS*lado; // z de la superficie del chaleco al frente (1) o atrás (-1)
      [-1,1].forEach(sx=>[1.35,1.7].forEach(y=>add(a,new THREE.BoxGeometry(0.4,0.28,0.08),azO,[sx*0.5,y,pegado(y,1)-0.02],[-0.25,sx*0.35,0])));
      const t=txTex(['CROCO'],'#1d3354','#ffffff',512,160,110);if(t)add(a,new THREE.PlaneGeometry(1.15,0.36),new THREE.MeshStandardMaterial({map:t}),[0,1.95,pegado(1.95,-1)-0.03],[0.35,Math.PI,0]);
      const es=G(a,[0,2.0,pegado(2.0,1)+0.02],[-0.45,0,0]);add(es,new THREE.CylinderGeometry(0.2,0.2,0.05,6),ne,[0,0,0],[Math.PI/2,0,0]); }
  }
  return root;
}
