// Pictures for the game cards on the home page: one small drawing per game,
// so a first-time visitor can see what each game is like. Drawn as SVG in code
// (no image files). The style for each card was picked by Melissa on 2026-12-08.
//   CardPictures.svg("word-guess") returns the picture, or "" for a game without one.
(function () {
  const INK='#1f2328',SOFT='#6b7280',LINE='#c9ced6',PAPER='#eceff3';
  const A={1:'#1b7a3a',2:'#7a3fc4',3:'#c2410c',4:'#0e7490'};
  const PALE={1:'#d7f0dc',2:'#e6dbf7',3:'#fde3d2',4:'#d3eef4'};
  const GN='#2e9e4f',YL='#e3b341',GY='#9aa1ab',G=['#f7d65c','#9bd88f','#9cc4f5','#cdb2f2'];
  const BL='#9cc4f5',OR='#ffb27a',GR='#9bd88f';
  const CUBE=['#9cc4f5','#d4e6fb','#6fa0e0'],BOX=['#ffd1ad','#ffe6d1','#f4ae7a'];
  
  const R=(x,y,w,h,f,s,rx,sw,dash)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx??3}" fill="${f||'none'}" stroke="${s||'none'}" stroke-width="${sw||1.5}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
  const T=(x,y,t,sz,f,a,w)=>`<text x="${x}" y="${y}" font-size="${sz||13}" fill="${f||INK}" text-anchor="${a||'middle'}" font-weight="${w||700}" dominant-baseline="central" font-family="system-ui,Arial,sans-serif">${t}</text>`;
  const C=(x,y,r,f,s,sw)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||'none'}" stroke="${s||'none'}" stroke-width="${sw||1.5}"/>`;
  const E=(x,y,rx,ry,f,s)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s||INK}" stroke-width="1.5"/>`;
  const L=(x1,y1,x2,y2,s,sw,dash)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s||INK}" stroke-width="${sw||1.5}" stroke-linecap="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
  const P=(pts,f,s,sw)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${f||'none'}" stroke="${s||'none'}" stroke-width="${sw||1.5}" stroke-linejoin="round"/>`;
  const PA=(d,f,s,sw)=>`<path d="${d}" fill="${f||'none'}" stroke="${s||'none'}" stroke-width="${sw||1.5}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const arrow=(x1,x2,y,c)=>L(x1,y,x2-7,y,c||SOFT,3)+P([[x2,y],[x2-9,y-6],[x2-9,y+6]],c||SOFT);
  const check=(x,y,r)=>{r=r||12;return C(x,y,r,GN)+PA(`M${x-r*.45} ${y} L${x-r*.1} ${y+r*.38} L${x+r*.5} ${y-r*.35}`,'none','#fff',3)};
  const hand=(x,y,c)=>C(x,y,15,'none',c||'#e3b341',3)+P([[0,0],[0,22],[5,17],[9,26],[13,24],[9,15],[16,15]].map(p=>[x+9+p[0],y+9+p[1]]),'#fff',INK,1.5);
  const cap=t=>T(120,121,t,11,SOFT,'middle',600);
  const tiles=(x,y,s,sz,gap,fills)=>[...s].map((ch,i)=>{const f=fills[i]||'W',X=x+i*(sz+gap);return f==='W'?R(X,y,sz,sz,'#fff',LINE)+(ch.trim()?T(X+sz/2,y+sz/2,ch,sz*.55):''):R(X,y,sz,sz,f,'none')+T(X+sz/2,y+sz/2,ch,sz*.55,'#fff')}).join('');
  const grid=(x,y,cols,rows,sz,fn)=>{let o='';for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const d=(fn&&fn(c,r))||{};const X=x+c*sz,Y=y+r*sz;o+=R(X,Y,sz,sz,d.f||'#fff',LINE,0,1);if(d.t!==undefined&&d.t!=='')o+=T(X+sz/2,Y+sz/2,d.t,d.s||sz*.55,d.c||INK,'middle',d.w||700);if(d.n)o+=T(X+3,Y+5,d.n,7,INK,'start',600)}return o};
  const frac=(x,y,n,d,sz,c)=>{sz=sz||18;return T(x,y-sz*.62,n,sz,c)+L(x-sz*.5,y,x+sz*.5,y,c||INK,2)+T(x,y+sz*.62,d,sz,c)};
  function box(x,y,w,h,d,c){c=c||CUBE;const dx=d*.6,dy=-d*.45;return P([[x,y],[x+dx,y+dy],[x+w+dx,y+dy],[x+w,y]],c[1],INK)+P([[x+w,y],[x+w+dx,y+dy],[x+w+dx,y+h+dy],[x+w,y+h]],c[2],INK)+R(x,y,w,h,c[0],INK,0)}
  const cube=(x,y,s,c)=>box(x,y,s,s,s,c);
  function pyr(cx,by,w,h){const ox=w*.35,oy=-w*.28,A=[cx-w/2,by],B=[cx+w/2,by],Cb=[B[0]+ox,by+oy],D=[A[0]+ox,by+oy],ap=[cx+ox/2,by+oy/2-h];return L(D[0],D[1],A[0],A[1],SOFT,1,'3 3')+L(D[0],D[1],Cb[0],Cb[1],SOFT,1,'3 3')+L(D[0],D[1],ap[0],ap[1],SOFT,1,'3 3')+P([B,Cb,ap],'#f29b5c',INK)+P([A,B,ap],'#ffc79e',INK)}
  function tri(x,by,w,h,len){const o=[len*.6,-len*.4],p1=[x,by],p2=[x+w,by],p3=[x+w/2,by-h];const m=p=>[p[0]+o[0],p[1]+o[1]];return P([p2,p3,m(p3),m(p2)],'#8ccc7f',INK)+P([p1,p2,p3],'#b9e3b0',INK)}
  const CROSS=[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]];
  const net=(x,y,sz,f,cells)=>(cells||CROSS).map(([c,r])=>R(x+c*sz,y+r*sz,sz,sz,f,INK,0)).join('');
  const plus=(x,y,sz,c)=>R(x+2,y+2,sz-4,sz-4,'#fff',c,3,1.5,'4 3')+T(x+sz/2,y+sz/2,'+',sz*.6,c);
  function shp(t,x,y,r,col,lab){let o='';if(t==='c')o=C(x,y,r,col,INK);else if(t==='s')o=R(x-r,y-r,2*r,2*r,col,INK,2);else if(t==='t')o=P([[x,y-r],[x+r*1.1,y+r*.85],[x-r*1.1,y+r*.85]],col,INK);else o=R(x-19,y-12,38,24,col,INK,6);return o+(lab?T(x,t==='t'?y+4:y,lab,t==='f'?11:12):'')}
  function hang(x,y,items){let o='',yy=y;items.forEach(it=>{const half=it[0]==='f'?12:14;o+=L(x,yy,x,yy+8);const cy=yy+8+half;o+=shp(it[0],x,cy,14,it[1],it[2]);yy=cy+half});return o}
  const mob=(cx,top,bw,l,r)=>L(cx,top,cx,top+10)+L(cx-bw/2,top+10,cx+bw/2,top+10,INK,3)+hang(cx-bw/2,top+10,l)+hang(cx+bw/2,top+10,r);
  const ball=(x,y)=>C(x,y,9,'#ef6b5b',INK);
  const ramp=(x,y)=>P([[x-15,y+11],[x+15,y+11],[x-15,y-11]],'#f7d65c',INK);
  const domino=(x,y)=>R(x-5,y-14,10,28,INK,'none',2)+C(x,y-6,1.6,'#fff')+C(x,y+6,1.6,'#fff');
  const bell=(x,y,s)=>{s=s||1;return PA(`M${x-13*s} ${y+10*s} Q${x-13*s} ${y-13*s} ${x} ${y-13*s} Q${x+13*s} ${y-13*s} ${x+13*s} ${y+10*s} Z`,'#f7d65c',INK)+C(x,y+12*s,3*s,INK)+R(x-2*s,y-17*s,4*s,4*s,INK,'none',1)};
  const sub=(x,y,c)=>R(x-4,y-17,12,9,c,INK,2)+E(x,y,26,11,c)+C(x+12,y-1,3,'#fff',INK,1)+L(x-26,y,x-33,y-6)+L(x-26,y,x-33,y+6);
  const flag=x=>L(x,30,x,92,INK,2)+P([[x,30],[x+18,36],[x,42]],'#ef6b5b',INK);
  const wheel=(x,y)=>{let o=C(x,y,48,'#e6dbf7',INK)+C(x,y,30,'#fff',INK);'ABCDEFGH'.split('').forEach((ch,i)=>{const a=i*Math.PI/4-Math.PI/2;o+=T(x+39*Math.cos(a),y+39*Math.sin(a),ch,11);o+=T(x+20*Math.cos(a),y+20*Math.sin(a),'DEFGHIJK'[i],9,'#7a3fc4')});return o};
  const lens=(x,y,r)=>C(x,y,r,'rgba(14,116,144,.12)',INK,4)+L(x+r*.7,y+r*.7,x+r*1.55,y+r*1.55,INK,7);
  const svg=b=>`<svg viewBox="0 0 240 130" role="img">${b}</svg>`;
  
  const WS=['QSTARBLKP','ZWEMOONTF','HSUNXRAVC','PLANETGJD','KYCOMETRW'];
  const wsGrid=(x,y,sz)=>grid(x,y,9,5,sz,(c,r)=>({t:WS[r][c],s:10,w:600}));
  const pill=(x,y,sz,r,c0,n,col)=>R(x+c0*sz+1,y+r*sz+1,n*sz-2,sz-2,col||'rgba(14,116,144,.25)','#0e7490',8,1.5);
  const CM=['red','oak','May','cat','pine','blue','fox','June','elm','gold','March','owl','dog','maple','green','April'];
  const NL=[[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]];
  const XW=['1....#2','.##.#..','3...4..','.#.#.##','5....##'];
  const XN=['1.#2.','..#..','#3...','4..#.'];
  const bar=(x,y,w,h,n,k,f)=>{let o='';for(let i=0;i<n;i++)o+=R(x+i*w/n,y,w/n,h,i<k?f:'#fff',INK,0);return o};
  const keyRow=(y,n,x0)=>{let o='';for(let i=0;i<n;i++)o+=R(x0+i*17,y,14,10,'#e5e7eb','none',2);return o};
  const slot=(x,y,dash)=>R(x,y,44,44,'#fff',dash?SOFT:LINE,6,1.5,dash?'4 3':0);
  const SA_NET=(x,y,k,sz)=>{const ws=[4,8,4,8],ar=['20','40','20','40'];let o='',xx=x;ws.forEach((w,i)=>{o+=R(xx,y+4*k,w*k,5*k,'#ffd1ad',INK,0)+T(xx+w*k/2,y+6.5*k,ar[i],sz);xx+=w*k});o+=R(x+4*k,y,8*k,4*k,'#ffe6d1',INK,0)+T(x+8*k,y+2*k,'32',sz)+R(x+4*k,y+9*k,8*k,4*k,'#ffe6d1',INK,0)+T(x+8*k,y+11*k,'32',sz);return o};

  var PICS = {
      "word-guess": ()=>tiles(62,6,'STARE',20,4,[GY,YL,GY,GY,GN])+tiles(62,30,'SHINE',20,4,[GN,GY,GY,GY,GN])+tiles(62,54,'     ',20,4,[])+keyRow(84,10,36)+keyRow(97,9,45)+keyRow(110,7,60),
      "category-match": ()=>[['COLORS','red, blue, green, gold'],['TREES','oak, pine, elm, maple'],['MONTHS','May, June, March, April'],['ANIMALS','cat, fox, owl, dog']].map((g,i)=>R(10,8+i*29,220,25,G[i],'none',5)+T(120,15+i*29,g[0],9)+T(120,26+i*29,g[1],10,INK,'middle',600)).join(''),
      "number-logic": ()=>grid(30,10,4,4,24,(c,r)=>({t:[[1,0,0,4],[0,4,1,0],[2,0,0,3],[0,3,0,0]][r][c]||''}))+[1,2,3,4].map((n,i)=>R(146+(i%2)*36,30+Math.floor(i/2)*36,30,30,PAPER,'none',5)+T(161+(i%2)*36,45+Math.floor(i/2)*36,n,14)).join(''),
      "fraction-lab": ()=>C(120,62,44,'#fff',INK,2)+PA('M120 62 L120 18 A44 44 0 1 1 76 62 Z','#5fb3c6',INK,2)+L(120,18,120,106,INK,2)+L(76,62,164,62,INK,2),
      "crossword": ()=>grid(8,14,7,5,17,(c,r)=>{const ch=XW[r][c];return ch==='#'?{f:INK}:{n:/\d/.test(ch)?ch:''}})+T(138,22,'Across',11,INK,'start')+[90,70,80].map((w,i)=>R(138,32+i*12,w,6,LINE,'none',2)).join('')+T(138,76,'Down',11,INK,'start')+[86,64].map((w,i)=>R(138,86+i*12,w,6,LINE,'none',2)).join(''),
      "word-search": ()=>wsGrid(39,14,18)+pill(39,14,18,1,3,4)+pill(39,14,18,3,0,6)+check(222,104),
      "cross-number": ()=>grid(12,14,5,4,20,(c,r)=>{const ch=XN[r][c];if(ch==='#')return{f:INK};const dg={'0,0':'4','1,0':'2','0,1':'8'}[c+','+r];return{n:/\d/.test(ch)?ch:'',t:dg||''}})+T(130,22,'Across',11,INK,'start')+T(130,38,'1.  6 × 7',11,INK,'start',600)+T(130,54,'3.  9 × 9',11,INK,'start',600)+T(130,76,'Down',11,INK,'start')+T(130,92,'1.  6 × 8',11,INK,'start',600),
      "factor-drop": ()=>R(70,6,100,112,PAPER,INK,4)+[0,1,2,4,5,6,7,8,9].map(c=>R(70+c*10,108,10,10,'#cdb2f2',INK,0,1)).join('')+[0,1,6,7,8].map(c=>R(70+c*10,98,10,10,'#cdb2f2',INK,0,1)).join('')+R(104,24,32,20,A[2],'none',4)+T(120,34,'12',12,'#fff'),
      "balance-mobiles": ()=>mob(120,6,130,[['c',BL,'?'],['s',OR,'?']],[['t',GR,'6']])+T(205,100,'Total 12',11,SOFT,'middle',600),
      "fraction-mobiles": ()=>mob(120,6,140,[['f',GR,'1/2']],[['f',GR,'1/4'],['f',GR,'?']]),
      "cipher-lab": ()=>wheel(96,60)+PA('M156 34 A62 62 0 0 1 156 88','none',A[2],3)+P([[150,84],[162,84],[156,95]],A[2])+hand(160,28)+cap('Turn the wheel to decode'),
      "energy-motion": ()=>R(10,30,220,62,'#cfe8f5','none',4)+L(10,61,230,61,'#fff',2,'6 5')+sub(60,48,'#f7d65c')+sub(100,78,'#ffb27a')+flag(212)+R(10,102,220,12,'#fff',INK,6)+R(10,102,150,12,'#f29b5c','none',6),
      "shape-guide": ()=>cube(24,48,50)+T(124,40,'6 faces',14,INK,'start')+T(124,64,'12 edges',14,INK,'start')+T(124,88,'8 vertices',14,INK,'start'),
      "chain-reaction": ()=>[0,1,2,3].map(i=>slot(14+i*56,26)).join('')+ball(36,48)+ramp(92,48)+domino(148,48)+bell(204,48)+[58,114,170].map(x=>arrow(x,x+12,48,A[4])).join('')+R(14,92,212,10,'#fff',INK,5)+R(14,92,120,10,'#5fb3c6','none',5),
      "surface-area": ()=>box(44,48,80,50,40,BOX)+T(84,108,'8 cm',11)+T(40,73,'5 cm',11,INK,'end')+T(152,40,'4 cm',11,INK,'start')+T(150,86,'SA =',14,INK,'start')+R(186,74,44,24,'#fff',INK,4),
      "net-or-not": ()=>net(20,24,20,'#d3eef4')+R(130,28,90,28,A[4],'none',6)+T(175,42,'Net',13,'#fff')+R(130,66,90,28,'#fff',A[4],6,2)+T(175,80,'Not a net',13,A[4]),
      "build-the-net": ()=>net(60,16,24,'#d7f0dc',[[1,0],[0,1],[1,1]])+plus(108,40,24,A[1])+plus(84,64,24,A[1])+plus(108,16,24,A[1]),
      "silly-stories": ()=>R(14,8,212,112,'#fff',LINE,6)+T(120,22,'The Big Game',12)+L(26,40,64,40,SOFT,5)+R(70,32,58,16,PALE[2],A[2],4)+T(99,40,'fuzzy',10,A[2])+L(134,40,214,40,SOFT,5)+L(26,62,96,62,SOFT,5)+R(102,54,62,16,PALE[3],A[3],4)+T(133,62,'pickles',10,A[3])+L(170,62,214,62,SOFT,5)+L(26,84,50,84,SOFT,5)+R(56,76,52,16,PALE[4],A[4],4)+T(82,84,'wiggle',10,A[4])+L(114,84,214,84,SOFT,5)+L(26,104,150,104,SOFT,5),
      "shape-detective": ()=>R(10,6,220,40,PAPER,'none',6)+T(120,18,'Clue 1: I have 5 faces.',11)+T(120,34,'Clue 2: One face is a square.',11,SOFT,'middle',600)+cube(22,76,30)+pyr(112,112,44,44)+tri(166,112,36,32,26),
      "area-model": ()=>T(52,14,'200',11,SOFT)+T(150,14,'30',11,SOFT)+T(211,14,'4',11,SOFT)+T(14,52,'20',11,SOFT)+T(14,104,'6',11,SOFT)+R(26,24,120,58,PALE[4],A[4],2)+R(150,24,54,58,PALE[4],A[4],2)+R(208,24,26,58,'#fff',A[4],2,1.5,'4 3')+R(26,86,120,32,PALE[4],A[4],2)+R(150,86,54,32,'#fff',A[4],2,1.5,'4 3')+R(208,86,26,32,'#fff',A[4],2,1.5,'4 3')+T(86,53,'4,000',13,A[4])+T(177,53,'600',12,A[4])+T(86,102,'1,200',12,A[4])+T(221,53,'?',12,SOFT)+T(177,102,'?',12,SOFT)+T(221,102,'?',12,SOFT),
      "rect-cutter": ()=>R(24,20,150,66,PALE[1],INK,0)+R(174,20,40,66,'#d4e6fb',INK,0)+R(24,86,150,30,'#d4e6fb',INK,0)+R(174,86,40,30,'#ffd1ad',INK,0)+L(174,12,174,124,A[1],2.5,'6 4')+L(16,86,222,86,A[1],2.5,'6 4')+C(174,124,6,'#fff',A[1],2)+C(222,86,6,'#fff',A[1],2)+T(99,10,'30',11,SOFT)+T(194,10,'4',11,SOFT)+T(12,53,'20',11,SOFT)+T(12,101,'6',11,SOFT)+T(99,53,'A',14,A[1])+T(194,53,'B',13,INK)+T(99,101,'C',13,INK)+T(194,101,'D',12,INK),
      "missing-digit": ()=>T(150,28,'2',22,INK)+R(160,15,22,26,'#fff',A[2],4,2)+T(194,28,'4',22,INK)+T(110,60,'×',22,SOFT)+T(172,60,'1',22,INK)+R(182,47,22,26,'#fff',A[2],4,2)+L(100,78,214,78,INK,2)+T(128,96,'3,',22,INK)+R(140,83,22,26,'#fff',A[2],4,2)+T(176,96,'4',22,INK)+T(196,96,'4',22,INK)+R(14,20,70,26,PALE[2],'none',6)+T(49,33,'?',16,A[2]),
      "estimate-check": ()=>T(120,22,'47 × 23',20,INK)+R(14,46,64,30,'#fff',LINE,15)+T(46,61,'about 100',10,SOFT,'middle',600)+R(88,46,64,30,PALE[3],A[3],15,2)+T(120,61,'about 1,000',10,A[3])+R(162,46,64,30,'#fff',LINE,15)+T(194,61,'about 10,000',9,SOFT,'middle',600)+cap('Estimate, then check'),
      "fraction-lineup": ()=>L(20,84,220,84,INK,2.5)+L(20,74,20,94,INK,2)+L(220,74,220,94,INK,2)+L(120,77,120,91,INK,1.5)+T(20,106,'0',12)+T(120,106,'1/2',11,SOFT)+T(220,106,'1',12)+L(70,58,70,84,A[1],1.5)+R(52,36,36,24,PALE[1],A[1],5)+T(70,48,'1/4',12,A[1])+L(145,58,145,84,A[1],1.5)+R(127,36,36,24,PALE[1],A[1],5)+T(145,48,'5/8',12,A[1])+R(176,8,36,24,'#fff',INK,5)+T(194,20,'7/8',12),
      "place-value-vault": ()=>[3,'?',0,4,2,6].map((d,i)=>R(18+i*34,40,28,36,d==='?'?'#fff':PAPER,d==='?'?A[4]:LINE,5,d==='?'?2:1.5,d==='?'?'4 3':null)+T(32+i*34,58,String(d),16,d==='?'?A[4]:INK)).join('')+T(117,70,',',16)+R(98,10,44,22,PALE[4],'none',6)+T(120,21,'Vault',11,A[4])+cap('Use the clues, open the lock'),
      "sentence-builder": ()=>R(12,12,216,40,'#fff',SOFT,10,1.5,'5 4')+R(20,20,56,24,PALE[1],A[1],8)+T(48,32,'The dog',11,A[1])+R(82,20,44,24,PALE[1],A[1],8)+T(104,32,'plays',11,A[1])+R(46,72,48,26,'#fff',LINE,8)+T(70,85,'with',11)+R(102,72,40,26,'#fff',LINE,8)+T(122,85,'a',11)+R(150,72,48,26,'#fff',LINE,8)+T(174,85,'ball.',11)+cap('Tap the words in order'),
      "listen-tap": ()=>P([[16,44],[28,44],[42,32],[42,72],[28,60],[16,60]],A[2],'none')+PA('M50 42 Q58 52 50 62','none',A[2],3)+PA('M58 36 Q70 52 58 68','none',A[2],3)+[['cat',0],['cap',1],['car',0],['cup',0]].map(([w,g],i)=>R(84+(i%2)*74,10+Math.floor(i/2)*50,66,42,g?PALE[1]:'#fff',g?A[1]:LINE,8,g?2.5:1.5)+T(117+(i%2)*74,31+Math.floor(i/2)*50,w,14,g?A[1]:INK)).join('')+cap('Hear it, tap it'),
      "fix-mistake": ()=>T(30,34,'She',16,INK,'start')+R(70,20,34,28,'#fde8e6','#b42318',6,2)+T(87,34,'go',15,'#b42318')+T(112,34,'to school.',16,INK,'start')+L(87,52,87,66,SOFT,3)+P([[87,74],[81,65],[93,65]],SOFT)+R(64,78,46,28,PALE[1],A[1],6,2)+T(87,92,'goes',15,A[1])+R(124,80,96,24,PAPER,'none',6)+T(172,92,'Reason:',11,SOFT),
      "verb-tense": ()=>T(120,24,'Yesterday I',14,INK,'end')+R(126,10,70,28,'#fff','none',0)+L(128,36,194,36,INK,2)+T(161,24,'went',14,A[3])+T(197,24,'.',14,INK,'start')+R(18,58,60,28,'#fff',LINE,14)+T(48,72,'go',13)+R(90,58,60,28,PALE[3],A[3],14,2)+T(120,72,'went',13,A[3])+R(162,58,60,28,'#fff',LINE,14)+T(192,72,'will go',12)+cap('Past, present or future?'),
      "sudoku": ()=>grid(70,8,4,4,28,(c,r)=>{const g={'0,0':1,'1,0':3,'3,1':2,'2,2':3,'0,3':4,'3,3':1,'1,2':4}[c+','+r];return g?{t:g}:(c===2&&r===0?{t:'4',c:A[2],f:PALE[2]}:{})})+L(126,8,126,120,INK,3)+L(70,64,182,64,INK,3)+R(70,8,112,112,'none',INK,0,3),
      "odd-one-out": ()=>[['red',0],['blue',0],['dog',1],['green',0]].map(([w,o],i)=>R(14+i*54,30,48,40,o?'#fde8e6':'#fff',o?'#b42318':LINE,8,o?2.5:1.5)+T(38+i*54,50,w,13,o?'#b42318':INK)).join('')+R(60,84,120,22,PALE[4],'none',6)+T(120,95,'3 are colors',11,A[4])+cap('Which one does not belong?')
  };

  window.CardPictures = {
    svg: function (id) {
      var draw = PICS[id];
      if (!draw) return "";
      return '<svg class="card-pic" viewBox="0 0 240 130" aria-hidden="true" focusable="false">' + draw() + "</svg>";
    }
  };
})();
