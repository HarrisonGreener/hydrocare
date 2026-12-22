// Daylight for the garden's own trees: same outlines as the night photo, so nothing changes shape in the fade.
// Run after daylight.cjs. Usage: node trees.cjs <work folder>
// Leaf texture: Wolfgang Vrede, Unsplash (see src/data/stock-photos.json). Sky: Hydrocare's own photo of the garden.
const s=require(process.cwd()+'/node_modules/sharp');const T=process.argv[2];
(async()=>{const {data:d,info:{width:W,height:H}}=await s(T+'/shots/day.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
const nt=await s('public/hero/night.webp').removeAlpha().raw().toBuffer();const B=490,N=W*B;
const raw=(b,c)=>({raw:{width:W,height:B,channels:c}}),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},cl=v=>Math.max(0,Math.min(255,v));
const L=(a,k)=>.3*a[k]+.59*a[k+1]+.11*a[k+2];
// 1. how bright the night sky is behind the trees, from the sky that shows, spread sideways
let num=new Float32Array(N),den=new Float32Array(N);for(let i=0;i<N;i++){const l=Math.max(L(nt,i*3),nt[i*3+2]);const w=l>46?1:0;num[i]=l*w;den[i]=w}
const box=(a,rx,ry)=>{const o=new Float32Array(N),t=new Float32Array(N);for(let y=0;y<B;y++){let q=0;for(let x=-rx;x<W;x++){if(x+rx<W)q+=a[y*W+x+rx];if(x-rx-1>=0)q-=a[y*W+x-rx-1];if(x>=0)t[y*W+x]=q}}for(let x=0;x<W;x++){let q=0;for(let y=-ry;y<B;y++){if(y+ry<B)q+=t[(y+ry)*W+x];if(y-ry-1>=0)q-=t[(y-ry-1)*W+x];if(y>=0)o[y*W+x]=q/((2*rx+1)*(2*ry+1))}}return o};
const nb=box(num,60,10),db=box(den,60,10);
// 2. tree cover, 0 to 1, keeping the soft edges and the real gaps between leaves
const tree=new Float32Array(N);for(let i=0;i<N;i++){const y=i/W|0,sk=db[i]>.004?nb[i]/db[i]:70,l=Math.max(L(nt,i*3),nt[i*3+2]);tree[i]=1-ss(.36,.8,l/Math.max(sk,52));if(y>395)tree[i]=Math.max(tree[i],ss(395,440,y))}
// 3. leaves, shaded so crowns catch the light on top and fall into shade below
const leaf=await s(T+'/trees/t18.jpg').extract({left:1150,top:60,width:1330,height:900}).resize(W,B,{fit:'cover'}).removeAlpha().raw().toBuffer();
const lb=await s(leaf,raw(0,3)).blur(22).raw().toBuffer();
const near=box(tree,9,9),wide=box(tree,30,26);
const sm='public/img/2023-06-after-2-rotherlea.webp',m=await s(sm).metadata();
const sky=await s(sm).extract({left:0,top:0,width:m.width,height:Math.round(m.height*.27)}).resize(W,B,{fit:'cover',kernel:'lanczos3'}).removeAlpha().blur(.8).raw().toBuffer();
const nb3=await s(nt.subarray(0,N*3),raw(0,3)).blur(5).raw().toBuffer();
const o=Buffer.from(d);
for(let y=0;y<B;y++)for(let x=0;x<W;x++){const i=y*W+x,k=i*3;
 const up=y>26?wide[i-26*W]:0,left=x>14?near[i-14]:near[i];
 const light=.58+.5*(1-up)+.16*(1-left);                    // sun from above and the left
 const det=Math.max(.45,Math.min(1.9,(L(leaf,k)+14)/(L(lb,k)+14)));   // leaf by leaf contrast
 const own=Math.max(.8,Math.min(1.35,(L(nt,k)+9)/(L(nb3,k)+9)));      // the garden's own detail
 const v=92*light*Math.pow(det,.85)*own; let R=v*.80,G=v*1.0,Bl=v*.42;
 if(det>1.25){R*=1.06;G*=1.03}
 const far=ss(300,420,y); // through the gaps low down you see hedges and fields, not sky
 let r=sky[k]*(1-far)+far*104,g=sky[k+1]*(1-far)+far*128,b=sky[k+2]*(1-far)+far*92;
 const t=tree[i]; r=r*(1-t)+R*t;g=g*(1-t)+G*t;b=b*(1-t)+Bl*t;
 const roof=406-(x-782)/392*21; let w; if(x>780&&x<1174)w=1-ss(roof-3,roof-1,y); else{const n=Math.max(-14,Math.min(14,((d[k]+d[k+1])/2-60)*.35));w=1-ss(424,462,y+n)}
 o[k]=cl(d[k]*(1-w)+r*w);o[k+1]=cl(d[k+1]*(1-w)+g*w);o[k+2]=cl(d[k+2]*(1-w)+b*w)}
// 4. daytime: lamps, hedge lights and their reflections off
const w2=await s(o,{raw:{width:W,height:H,channels:3}}).blur(26).raw().toBuffer();
for(let y=380;y<790;y++)for(let x=0;x<W;x++){const k=(y*W+x)*3,l=L(o,k),lw=L(w2,k);
 const house=x>790&&x<1170&&y>388&&y<514,hedge=!house&&y<(x<784?541-x/760*42:504)&&y>430,water=y>528&&o[k+2]>o[k]+26&&o[k+1]>o[k]+20;
 if(house&&l>110){const g=(110+(l-110)*.62)/l;o[k]=cl(o[k]*g*.95);o[k+1]=cl(o[k+1]*g*1.01);o[k+2]=cl(o[k+2]*g*1.04)}
 else if(hedge&&o[k+1]>o[k]&&l>74){const g=(74+(l-74)*.3)/l;o[k]*=g;o[k+1]*=g;o[k+2]*=g}
 else if(water||(y>528&&w2[k+2]>w2[k]+48)){const a=ss(3,20,l-lw)*.88;for(let c=0;c<3;c++)o[k+c]=cl(o[k+c]+(w2[k+c]-o[k+c])*a)}}
await s(o,{raw:{width:W,height:H,channels:3}}).png().toFile(T+'/shots/day2.png');await s(T+'/shots/day2.png').webp({quality:86}).toFile(process.argv[3]||T+'/shots/day-new.webp');})()
