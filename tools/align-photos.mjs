// Crops before and after photos so the slider lines up. Run: node tools/align-photos.mjs
import s from 'sharp';
// crops line the pairs up on fixed points: palms and pool edge (Cooden), shed and pool edge (mosaic), pool edge (liner)
const J={cooden:[['2024-10-20240409-165324',[0,.088,1,.912]],['2024-10-cooden-beach-4',[.125,0,.736,.67]]],mosaic:[['2021-11-pool-1',[0,.02,1,.89]],['2021-11-pool-2',[0,0,1,.89]]],liner:[['2024-06-20230316-145519-edited',[0,0,1,.667]],['2024-06-20230321-135645-edited',[.018,.125,.92,.613]]]};
for(const [k,v] of Object.entries(J)){const o=[];for(const [i,[f,[x,y,w,h]]] of v.entries()){const m=await s(`public/img/${f}.webp`).metadata();const W=k=='cooden'?1200:k=='liner'?615:512,H=k=='cooden'?820:k=='liner'?410:342;const out=`public/img/ba-${k}-${i+1}.webp`;await s(`public/img/${f}.webp`).extract({left:Math.round(x*m.width),top:Math.round(y*m.height),width:Math.min(m.width-Math.round(x*m.width),Math.round(w*m.width)),height:Math.min(m.height-Math.round(y*m.height),Math.round(h*m.height))}).resize(W,H,{fit:'cover',position:'top'}).webp({quality:84}).toFile(out);o.push(out)}
}
