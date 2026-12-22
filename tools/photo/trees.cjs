// Puts real daylight trees and sky behind the pool house. Run after daylight.cjs. Usage: node trees.cjs <work folder>
// Trees: Sergej, Unsplash (see src/data/stock-photos.json). Sky: Hydrocare's own photo of the Rotherlea garden.
const s=require(process.cwd()+'/node_modules/sharp');const T=process.argv[2];
(async()=>{const {data:d,info:{width:W,height:H}}=await s(T+'/shots/day.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
const B=480, sh=196;                                   // band height, how far the tree photo moves up
const t=await s(T+'/trees/t2.jpg').resize(W).extract({left:0,top:sh,width:W,height:B}).removeAlpha().raw().toBuffer();
const sm='public/img/2023-06-after-2-rotherlea.webp',m=await s(sm).metadata();
const sky=await s(sm).extract({left:0,top:0,width:m.width,height:Math.round(m.height*.27)}).resize(W,B,{fit:'cover',kernel:'lanczos3'}).removeAlpha().blur(.8).raw().toBuffer();
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},cl=v=>Math.max(0,Math.min(255,v));
const o=Buffer.from(d);
for(let y=0;y<B;y++)for(let x=0;x<W;x++){const k=(y*W+x)*3;
 const r=t[k],g=t[k+1],b=t[k+2],L=.3*r+.59*g+.11*b;
 // sky shows wherever the photo is as bright and blue as its own sky
 const a=ss(95,165,Math.min(b*1.02,L*1.08))*(y<330?1:1-ss(330,380,y));
 const lift=v=>255*Math.pow(v/255,.72); let R=lift(r)*1.02,G=lift(g)*1.05,Bl=lift(b)*.8;
 if(a>0){R=0*a+R*(1-a);G=G*(1-a);Bl=Bl*(1-a);R+=sky[k]*a;G+=sky[k+1]*a;Bl+=sky[k+2]*a}
 // keep the pool house, and let the hedge grow out of the trees with a leafy edge
 const roof=406-(x-782)/392*21; let w;
 if(x>780&&x<1174)w=1-ss(roof-3,roof-1,y); else{const n=Math.max(-14,Math.min(14,((d[k]+d[k+1])/2-60)*.35)); w=1-ss(424,462,y+n)}
 o[k]=cl(d[k]*(1-w)+R*w);o[k+1]=cl(d[k+1]*(1-w)+G*w);o[k+2]=cl(d[k+2]*(1-w)+Bl*w)}
// daytime: lamps, hedge lights and their reflections off
const w2=await s(o,{raw:{width:W,height:H,channels:3}}).blur(26).raw().toBuffer();
for(let y=380;y<790;y++)for(let x=0;x<W;x++){const k=(y*W+x)*3,L=.3*o[k]+.59*o[k+1]+.11*o[k+2],Lw=.3*w2[k]+.59*w2[k+1]+.11*w2[k+2];
 const house=x>790&&x<1170&&y>388&&y<514,hedge=!house&&y<(x<784?541-x/760*42:504)&&y>430&&(x<784||x>1172),water=y>528&&o[k+2]>o[k]+26&&o[k+1]>o[k]+20;
 if(house&&L>110){const g=(110+(L-110)*.62)/L;o[k]=cl(o[k]*g*.95);o[k+1]=cl(o[k+1]*g*1.01);o[k+2]=cl(o[k+2]*g*1.04)}
 else if(hedge&&o[k+1]>o[k]&&L>74){const g=(74+(L-74)*.3)/L;o[k]*=g;o[k+1]*=g;o[k+2]*=g}
 else if(water||(y>528&&w2[k+2]>w2[k]+48)){const a=ss(3,20,L-Lw)*.88;for(let c=0;c<3;c++)o[k+c]=cl(o[k+c]+(w2[k+c]-o[k+c])*a)}}
await s(o,{raw:{width:W,height:H,channels:3}}).png().toFile(T+'/shots/day2.png');await s(T+'/shots/day2.png').webp({quality:84}).toFile('public/hero/day.webp');})()
