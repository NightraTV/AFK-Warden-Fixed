// Familiar timer: reads the familiar window (hourglass, m:ss) or the wolf buff icon (110m)
(function(){
const img={};
for(const[k,u]of Object.entries(window.nwFamImg)){const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=i.width;c.height=i.height;const g=c.getContext("2d");g.drawImage(i,0,0);img[k]=g.getImageData(0,0,i.width,i.height)};i.src=u}
// where the time sits, relative to each icon
const spots=[{k:"hour",x:16,y:0,w:52,h:16},{k:"wolf",x:-3,y:12,w:29,h:13}];
function digits(d){const a=document.createElement("canvas");a.width=d.width;a.height=d.height;const g=a.getContext("2d"),o=g.createImageData(d.width,d.height);
 for(let i=0;i<d.data.length;i+=4){const v=Math.min(d.data[i],d.data[i+1],d.data[i+2]),w=Math.max(0,Math.min(255,255-(v-100)*2.1));o.data[i]=o.data[i+1]=o.data[i+2]=w;o.data[i+3]=255}
 g.putImageData(o,0,0);const b=document.createElement("canvas");b.width=d.width*8+40;b.height=d.height*8+40;const h=b.getContext("2d");h.fillStyle="#fff";h.fillRect(0,0,b.width,b.height);h.imageSmoothingQuality="high";h.drawImage(a,20,20,d.width*8,d.height*8);return b}
function parse(t){t=t.replace(/\s/g,"");let m=t.match(/(\d{1,3})[:.;](\d\d)/);if(m)return +m[1]*60+ +m[2];
 m=t.match(/(\d{1,3})(m|rn|r|n)/i);if(m)return +m[1]*60+59;m=t.match(/^(\d{1,2})s?$/);return m?+m[1]:null}
async function readFrom(ref,crop){for(const s of spots){if(!img[s.k])continue;const p=ref.findSubimage(img[s.k])[0];if(!p)continue;
  const t=await nwChat.raw(digits(crop(p.x+s.x,p.y+s.y,s.w,s.h))),v=parse(t);if(v!==null)return{secs:v,from:s.k}}
 return null}
let busy=false,last=0,got=null,at=0;
async function scan(){busy=true;try{const ref=A1lib.captureHoldFullRs();if(!ref)return;
  // crop from the held capture before any await
  const found=spots.map(s=>img[s.k]&&ref.findSubimage(img[s.k])[0]);
  for(let n=0;n<spots.length;n++){const p=found[n],s=spots[n];if(!p)continue;const d=A1lib.capture(p.x+s.x,p.y+s.y,s.w,s.h);
   const v=parse(await nwChat.raw(digits(d)));if(v!==null){got=v;at=Date.now();return}}
 }catch(e){console.log("familiar read failed",e)}finally{busy=false}}
window.nwFamiliar=function(a){if(!busy&&Date.now()-last>2000){last=Date.now();scan()}
 a.functional=got!==null;if(got===null)return a.setTriggered(false);
 // not seen for 8 s means the familiar has gone
 const left=Date.now()-at>8000?0:Math.max(0,got-(Date.now()-at)/1000);
 a.bar=Math.max(0,Math.min(1,1-left/a.vars.starttime));a.setTriggered(left<=a.vars.endtime)};
window.nwFamiliarTest=readFrom;
})();
