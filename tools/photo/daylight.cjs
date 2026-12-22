const s=require(process.cwd()+'/node_modules/sharp');const T=process.argv[2];
(async()=>{const {data:d,info:{width:W,height:H}}=await s(T+'/hc-src/rotherlea-ai.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
// denoised copy for masks
const b=await s(d,{raw:{width:W,height:H,channels:3}}).blur(2).raw().toBuffer();
const lum=(a,i)=>.3*a[i]+.59*a[i+1]+.11*a[i+2];
// sky: flood from top through pixels brighter than the tree silhouettes
const sky=new Uint8Array(W*H);const q=[];const ok=i=>{const y=i/W|0;return y<H*.47&&lum(b,i*3)>30+22*(y/(H*.47))&&!(b[i*3]>200&&b[i*3+1]>150)};for(let x=0;x<W;x++)if(ok(x)){sky[x]=1;q.push(x)}while(q.length){const i=q.pop(),x=i%W;for(const j of[x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<W*H&&!sky[j]&&ok(j)){sky[j]=1;q.push(j)}}
const m=await s(Buffer.from(sky.map(v=>v*255)),{raw:{width:W,height:H,channels:1}}).blur(1).toColourspace('b-w').raw().toBuffer();

const mc=m.length/W/H;
// real sky from the same garden, stretched over the sky area
const meta=await s('public/img/2023-06-after-2-rotherlea.webp').metadata();
const skyImg=await s('public/img/2023-06-after-2-rotherlea.webp').extract({left:0,top:0,width:meta.width,height:Math.round(meta.height*.24)}).resize(W,Math.round(H*.46),{fit:'fill',kernel:'lanczos3'}).removeAlpha().blur(1.2).raw().toBuffer();
const sH=Math.round(H*.46);
const wide=await s(d,{raw:{width:W,height:H,channels:3}}).blur(45).raw().toBuffer();
const med=await s(d,{raw:{width:W,height:H,channels:3}}).median(3).raw().toBuffer();
const o=Buffer.alloc(W*H*3);const cl=v=>Math.max(0,Math.min(255,v));const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
for(let i=0;i<W*H;i++){const x=i%W,y=i/W|0,k=i*3;let r=med[k],g=med[k+1],bl=med[k+2];const L=lum(med,k);const lawn=x<768?650-x/760*142:x<1180?0:530;const roof=405-(x-780)/395*20;const inH=x>796&&x<1166&&y>roof-6&&y<516;const isV=!inH&&(x<768||x>=1180?y<lawn:x<=796||x>=1166?y<500:y<roof-6);const Lw=lum(wide,k);
 // pool: strongly blue and bright, below the house
 const lamp=(x>788&&x<836&&y>532&&y<672)||(x>962&&x<1008&&y>536&&y<684);if(lamp){const c=x<900?812:985,w=1-ss(14,24,Math.abs(x-c)),q=(y*W+x-52)*3;r+=(med[q]-r)*w;g+=(med[q+1]-g)*w;bl+=(med[q+2]-bl)*w}const L2=lum([r,g,bl],0);const pool=y>520?ss(70,115,bl-r)*ss(50,90,L2):0;
 // even out the light: dark areas lifted most
 const t=Math.pow(L/255,.5)*255; const base=Math.pow(Math.max(Lw,6)/255,-.17); let n=cl(t*base*.92);
 // colour: keep hue, tame orange lamps and blue cast
 const mx=Math.max(L,3);let cr=r/mx,cg=g/mx,cb=bl/mx;const sat=y>520&&bl>r?.16:inH?.3:.42;cr=1+(cr-1)*sat;cg=1+(cg-1)*sat;cb=1+(cb-1)*sat;
 const veg=isV?1:0; // trees, hedge and lawn
 
 let v=veg;const grass=isV&&y>(x<768?545-x/760*42:526);if(inH)n=70+n*.62;
 cr=cr*(1-v)+v*(.93);cg=cg*(1-v)+v*1.13;cb=cb*(1-v)+v*.52;
 if(v>0){n=grass?58+n*.42:26+150*Math.pow(n/255,1.2);if(!grass){cr*=.96;cb*=1.12}}
 r=n*cr*1.02;g=n*cg;bl=n*cb*(.97);
 if(pool>0){const p=.35+.65*Math.pow(L/255,.8);const pr=112*p+30,pg=212*p+18,pb=220*p+22;r+= (pr-r)*pool;g+=(pg-g)*pool;bl+=(pb-bl)*pool}
 let a=m[i*mc]/255;if(y<400&&isV)a=Math.max(a,ss(44,62,lum(b,k))); if(a>0&&y<sH){const q=(y*W+x)*3;r+=(skyImg[q]-r)*a;g+=(skyImg[q+1]-g)*a;bl+=(skyImg[q+2]-bl)*a}
 o[k]=cl(r);o[k+1]=cl(g);o[k+2]=cl(bl)}
await s(o,{raw:{width:W,height:H,channels:3}}).modulate({brightness:1.04}).sharpen({sigma:.8}).png().toFile(T+'/shots/day.png');
})()
