/*
 * Segmentação local. Ajusta uma mistura de gaussianas de covariância diagonal
 * a cada foto pelo algoritmo EM. Entradas: luminância, crominância,
 * textura e posição vertical. A geometria e as bordas ajudam a classificar
 * as regiões. O usuário pode corrigir as duas máscaras antes de exportar.
 */
'use strict';
const Studio=(()=>{
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const frac=x=>x-Math.floor(x);
 function fit(f,w,h){
   const n=w*h, D=5, K=12, stats=new Float64Array(K*(D*2+1)),avg=new Float64Array(K*D), v=new Float64Array(K*D);
   const prior=new Float64Array(K).fill(1/K),bias=new Float64Array(K), weight=new Float64Array(K);
   const minV=[100,20,20,9,100];
   for(let k=0;k<K;k++)for(let j=0;j<D;j++){
     avg[k*D+j]=f[j][Math.floor(h*(Math.floor(k/3)+.53)/4)*w+Math.floor(w*((k%3)+.5)/3)];
     v[k*D+j]=[1600,160,160,130,520][j];
   }
   function prepare(){
     for(let k=0;k<K;k++){
       bias[k]=Math.log(Math.max(.0001,prior[k]));
       for(let j=0;j<D;j++)bias[k]-=.5*Math.log(v[k*D+j]);
     }
   }
   function predict(i){
     let max=-Infinity,total=0;
     for(let k=0;k<K;k++){
       let z=bias[k];
       for(let j=0;j<D;j++){const d=k*D+j,x=f[j][i]-avg[d];z-=.5*x*x/v[d]}
       weight[k]=z;if(z>max)max=z;
     }
     for(let k=0;k<K;k++){weight[k]=Math.exp(weight[k]-max);total+=weight[k]}
     for(let k=0;k<K;k++)weight[k]/=total;
     return weight;
   }
   const stride=Math.max(1,Math.floor(n/12500));
   for(let pass=0;pass<9;pass++){
     prepare();stats.fill(0);
     for(let i=pass%stride;i<n;i+=stride){
       predict(i);
       for(let k=0;k<K;k++){
         const b=(1+D*2)*k, p=weight[k];if(p<.00003)continue;
         stats[b]+=p;
         for(let j=0;j<D;j++){
           const x=f[j][i];stats[b+j+1]+=x*p;stats[b+D+1+j]+=x*x*p;
         }
       }
     }
     for(let k=0;k<K;k++){
       const b=(D*2+1)*k, count=stats[b];prior[k]=count*stride/n;if(count<1)continue;
       for(let j=0;j<D;j++){
         const d=k*D+j;avg[d]=stats[b+j+1]/count;v[d]=Math.max(minV[j],stats[b+D+j+1]/count-avg[d]**2);
       }
     }
   }
   prepare();
   const surface=new Float32Array(K);
   for(let k=0;k<K;k++){
     const i=k*D;const chroma=Math.hypot(avg[i+1],avg[i+2]);
     surface[k]=clamp((avg[i]-24)/48)*clamp((262-avg[i])/21)*clamp(1.3-avg[i+3]/24)*clamp((104-chroma)/51);
   }
   const result=new Float32Array(n);
   for(let i=0;i<n;i++){predict(i);for(let k=0;k<K;k++)result[i]+=weight[k]*surface[k]}
   return result;
 }
 function boundaries(L,w,h,floor){
   // Dynamic programming along contours of the ceiling and floor.
   const low=floor?.53:.035,high=floor?.92:.36;
   const a=Math.max(2,Math.floor(h*low)),b=Math.min(h-3,Math.floor(h*high));
   const diff=new Int8Array(w*h);let prev=new Float32Array(h),next=new Float32Array(h);
   for(let x=0;x<w;x++){
     for(let y=a;y<=b;y++){
       let top=-1e12, offset=0;const i=x+y*w;
       for(let j=-2;j<=2;j++)if(y+j>=a&&y+j<=b){
         const t=prev[y+j]-Math.abs(j)*4.3;
         if(t>top){top=t;offset=j}
       }
       const edge=Math.max(Math.abs(L[i+w]-L[i-w]),Math.abs(L[i]-L[i-w]));
       const delta=y/h-(floor?.709:.207);
       next[y]=top+Math.min(22,edge)-delta*delta*175;
       diff[i]=offset;
     }
     const swap=prev;prev=next;next=swap;
   }
   let y=a;for(let j=a+1;j<=b;j++)if(prev[j]>prev[y])y=j;
   const path=new Int32Array(w);
   for(let x=w-1;x>=0;x--){path[x]=y;y+=diff[x+y*w]}
   return path;
 }
 function segment(data,w,h){
   const n=w*h,f=Array.from({length:5},()=>new Float32Array(n)),[L,U,V,T,Y]=f;
   for(let i=0;i<n;i++){
     const r=data[i*4],g=data[i*4+1],b=data[i*4+2];
     L[i]=r*.299+g*.587+b*.114;U[i]=r-L[i];V[i]=b-L[i];Y[i]=Math.floor(i/w)*140/h;
   }
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const i=y*w+x;let sum=0,num=0;
     for(let r=Math.max(y-2,0);r<=Math.min(y+2,h-1);r++)for(let c=Math.max(x-2,0);c<=Math.min(x+2,w-1);c++){
       sum+=Math.abs(L[r*w+c]-L[i]);num++;
     }
     T[i]=Math.min(sum/num,40);
   }
   const probs=fit(f,w,h),top=boundaries(L,w,h,false),bottom=boundaries(L,w,h,true);
   const masks=[new Float32Array(n),new Float32Array(n)];
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     let i=y*w+x;
     const p=probs[i]*clamp((134-Math.abs(U[i])-Math.abs(V[i]))/47)*clamp((L[i]-20)/35);
     if(y>top[x]&&y<bottom[x])masks[0][i]=clamp((p-.27)*1.8)*clamp((22-T[i])/14);
     if(y>bottom[x])masks[1][i]=clamp((p-.08)*1.75)*clamp((37-T[i])/17);
   }
   for(const mask of masks){
     for(let iteration=0;iteration<3;iteration++){
       const tmp=mask.slice();
       for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
         const i=y*w+x;let s=0;
         for(let j=-1;j<=1;j++)s+=tmp[i+w*j-1]+tmp[i+w*j]+tmp[i+w*j+1];
         mask[i]=clamp((s/9-.1)/.8);
       }
     }
   }
   // Suprimir pequenos trechos isolados junto de janelas e móveis quando
   // houver uma superfície contínua bem identificada em outra parte da foto.
   const continuity=new Float32Array(w);
   let reliable=0;
   for(let x=0;x<w;x++){
     const n=Math.max(1,bottom[x]-top[x]-1);
     for(let y=top[x]+1;y<bottom[x];y++)continuity[x]+=masks[0][y*w+x]/n;
     if(continuity[x]>.8)reliable++;
   }
   if(reliable>w*.19){
     for(let x=0;x<w;x++){
       let count=0,density=0;
       for(let u=Math.max(x-3,0);u<=Math.min(w-1,x+3);u++){density+=continuity[u];count++}
       const confidence=clamp((density/count-.43)/.21);
       for(let y=top[x]+1;y<bottom[x];y++)masks[0][y*w+x]*=confidence;
     }
   }
   return masks;
 }
 const schemes=[
   {name:'Madeira',wall:[160,107,66],floor:[222,210,191],wood:true,tile:true},
   {name:'Sálvia',wall:[135,151,124],floor:[196,154,109]},
   {name:'Argila',wall:[181,105,77],floor:[178,174,165],tile:true},
   {name:'Azul névoa',wall:[105,134,145],floor:[207,183,146]}
 ];
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function analyse(src){
   const w=src.width,h=src.height,scale=Math.min(1,300/Math.max(w,h)),a=Math.max(1,Math.round(w*scale)),b=Math.max(1,Math.round(h*scale));
   const sample=canvas(a,b).getContext('2d',{willReadFrequently:true});sample.drawImage(src,0,0,a,b);
   const orig=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h);
   const small=segment(sample.getImageData(0,0,a,b).data,a,b);
   const layers=small.map(arr=>{
     const p=sample.createImageData(a,b);
     for(let i=0;i<a*b;i++){p.data[4*i]=255*arr[i];p.data[4*i+3]=255}
     sample.putImageData(p,0,0);
     const res=canvas(w,h).getContext('2d',{willReadFrequently:true});
     res.drawImage(sample.canvas,0,0,w,h);const d=res.getImageData(0,0,w,h).data;
     return Uint8Array.from({length:w*h},(_,i)=>d[i*4]);
   });
   const backup=layers.map(l=>l.slice());
   const coverage=()=>layers.map(l=>{let hits=0;for(let i=0;i<l.length;i+=7)if(l[i]>120)hits++;return hits*7/l.length});
   const targets=layers.map(l=>{
     let y=0,n=0;
     for(let i=0;i<l.length;i+=4)if(l[i]>140){
       y+=.299*orig.data[i*4]+.587*orig.data[i*4+1]+.114*orig.data[i*4+2];n++;
     }
     return n?y/n:150;
   });
   function render(out,index,area,box){
     const scheme=schemes[index],px=orig.data,ctx=out.getContext('2d');
     if(out.width!==w||out.height!==h){out.width=w;out.height=h}
     const [x1,y1,x2,y2]=box||[0,0,w,h],part=ctx.createImageData(x2-x1,y2-y1),d=part.data;
     for(let y=y1;y<y2;y++){
       const v=y/h,depth=Math.max(.07,v-.38),q=1.66/depth;
       for(let x=x1;x<x2;x++){
         const i=y*w+x,k=i*4,off=((y-y1)*(x2-x1)+x-x1)*4;
         d[off+3]=255;
         const layer=layers[0][i]>layers[1][i]?0:1;
         const m=area===2||layer===area?layers[layer][i]/255:0;
         if(!m){d[off]=px[k];d[off+1]=px[k+1];d[off+2]=px[k+2];continue}
         const u=x/w, shade=.299*px[k]+.587*px[k+1]+.114*px[k+2];
         const base=layer?scheme.floor:scheme.wall;
         const gain=clamp(1+(shade-targets[layer])/180,.25,1.52);
         let t=0;const noise=((i*23417)%7283)/7283-.5;
         if(!layer&&scheme.wood){
            const a=u*42,b=frac(a);
            t=Math.sin(a*79+Math.sin(v*8))*.018+noise*.06+.068*Math.sin(Math.floor(a)*94);
            if(b<.13)t-=.57;else if(b<.2)t-=.13;else if(b>.94)t+=.095;
         }else if(layer){
            const a=(u-.48)*q*(scheme.tile?1.25:2.85);
            if(scheme.tile){
              t=Math.cos(Math.floor(q*2)*7+Math.floor(a)*26)*.019+noise*.025;
              if(frac(a)<.009||frac(q*2)<.011)t-=.25;
            }else{
              const b=frac(q+.44*Math.floor(a));t=.063*Math.sin(Math.floor(a)*73+Math.floor(q+.44*Math.floor(a))*54)+noise*.07+.017*Math.sin(57*a+Math.sin(q*7));
              if(frac(a)<.018||b<.006)t-=.25;
            }
         }else t=.02*noise;
         const alpha=m*(layer?.89:.94);
         for(let j=0;j<3;j++)d[off+j]=(1-alpha)*px[k+j]+alpha*base[j]*(gain+t);
       }
     }
     ctx.putImageData(part,x1,y1);
   }
   const history=[];
   function save(){if(history.length>=4)history.shift();history.push(layers.map(l=>l.slice()))}
   function undo(){const last=history.pop();if(last)layers.forEach((l,i)=>l.set(last[i]))}
   function reset(){save();layers.forEach((l,i)=>l.set(backup[i]))}
   function brush(x,y,r,mode){
     const x1=Math.max(0,Math.floor(x-r)),x2=Math.min(w,Math.ceil(x+r)),y1=Math.max(0,Math.floor(y-r)),y2=Math.min(h,Math.ceil(y+r));
     if(x1>=x2||y1>=y2)return null;
     for(let j=y1;j<y2;j++)for(let i=x1;i<x2;i++){
       const a=clamp((r-Math.hypot(x-i,y-j))*.5);
       const k=j*w+i;
       layers[0][k]=layers[0][k]*(1-a)+(mode===0?255*a:0);
       layers[1][k]=layers[1][k]*(1-a)+(mode===1?255*a:0);
     }
     return [x1,y1,x2,y2];
   }
   return {render,save,reset,undo,brush,src,coverage};
 }
 return {analyse,canvas,schemes,segment};
})();
