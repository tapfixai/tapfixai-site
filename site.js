/* TapFix site motion, v3: live phone demo, liquid glass, scroll story. No libraries. */
(function(){
"use strict";
var d=document, root=d.documentElement, $=function(s,c){return (c||d).querySelector(s);}, $$=function(s,c){return [].slice.call((c||d).querySelectorAll(s));};
root.classList.add("js");
var still=matchMedia("(prefers-reduced-motion: reduce)").matches;
var RTL=root.dir==="rtl";
function el(tag,cls,html){var e=d.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e;}
function esc(s){return String(s).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c];});}
function svg(p,o){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(o||2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}

/* run fn(true/false) when an element enters or leaves the screen */
function watch(e,fn,margin){
  var io=new IntersectionObserver(function(x){x.forEach(function(i){fn(i.isIntersecting);});},{rootMargin:margin||"0px"});
  io.observe(e); return io;
}
function buzz(ms){try{if(navigator.vibrate&&!still) navigator.vibrate(ms);}catch(e){}}
/* cancellable timeline */
function Clock(){this.dead=false;}
Clock.prototype.wait=function(ms){var t=this;return new Promise(function(ok,no){setTimeout(function(){t.dead?no(STOP):ok();},ms);});};
var STOP={stop:true};
function loop(e,fn){ // plays only while visible
  if(still){return;}
  var c=null, vis=false;
  function go(){ if(c||!vis||d.hidden) return; var k=c=new Clock();
    (async function(){try{for(;;) await fn(k);}catch(x){if(x!==STOP) console.warn(x);}})(); }
  function halt(){ if(c){c.dead=true;c=null;} }
  watch(e,function(v){vis=v; v?go():halt();},"-8% 0px");
  d.addEventListener("visibilitychange",function(){d.hidden?halt():go();});
}

/* ============ header ============ */
var nav=$(".nav"), nr=$(".navright");
if(nav&&nr){
  var mb=el("button","menu-btn","<i></i><i></i>"); mb.type="button"; mb.setAttribute("aria-label","Menu"); mb.setAttribute("aria-expanded","false"); nr.appendChild(mb);
  var setOpen=function(o){nav.classList.toggle("open",o); mb.setAttribute("aria-expanded",o);};
  mb.addEventListener("click",function(){setOpen(!nav.classList.contains("open"));});
  d.addEventListener("click",function(e){if(!nav.contains(e.target)) setOpen(false);});
  d.addEventListener("keydown",function(e){if(e.key==="Escape") setOpen(false);});
  var links=$(".links",nav), as=$$("a",links), here=location.pathname.replace(/\.html$/,"").replace(/\/$/,"").split("/").pop();
  var cur=as.filter(function(a){return !a.hash&&a.pathname.replace(/\.html$/,"").replace(/\/$/,"").split("/").pop()===here;})[0];
  if(cur) cur.setAttribute("aria-current","page");
  var blob=el("i","blob"); links.appendChild(blob);
  var move=function(a){ if(!a){blob.style.opacity=0;return;} blob.style.opacity=1; blob.style.width=a.offsetWidth+"px"; blob.style.transform="translateX("+a.offsetLeft+"px)"; };
  move(cur); as.forEach(function(a){a.addEventListener("pointerenter",function(){move(a);});});
  links.addEventListener("pointerleave",function(){move(cur);});
  addEventListener("resize",function(){requestAnimationFrame(function(){move(cur);});}); addEventListener("load",function(){move(cur);});
}

/* ============ back to top, with a ring that shows reading progress ============ */
var up=el("button","up g",'<svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" pathLength="1"/></svg>'+svg('<path d="M12 19V5M5.500 11.500L12 5l6.500 6.500"/>',2.3));
up.type="button"; up.setAttribute("aria-label",{ru:"Наверх",uk:"Нагору",es:"Volver arriba",de:"Nach oben",fr:"Haut de page",it:"Torna su",pt:"Voltar ao topo"}[root.lang]||"Back to top"); up.tabIndex=-1;
d.body.appendChild(up);
up.addEventListener("click",function(){scrollTo({top:0,behavior:still?"auto":"smooth"}); up.blur();});

/* ============ theme: auto by device, or picked by hand and remembered ============ */
var sysDark=matchMedia("(prefers-color-scheme: dark)"), metas=$$("meta[name=theme-color]"), pics=$$('source[media*="prefers-color-scheme"]'), picked=""; try{picked=localStorage.getItem("tf_theme")||"";}catch(e){}
var guessed=picked?"":(root.dataset.theme||"");           // browsers that hide a dark device from pages
function isDark(){var t=root.dataset.theme; return t?t==="dark":sysDark.matches;}
function paint(){var k=isDark(), t=root.dataset.theme; pics.forEach(function(s){s.media=t?(k?"all":"not all"):"(prefers-color-scheme: dark)";}); metas.forEach(function(m){m.removeAttribute("media"); m.content=k?"#050508":"#f3f4f9";}); (window.TFphones||[]).forEach(function(p){p.theme();});}
paint(); sysDark.addEventListener("change",paint);
if(nav){
  var names={ru:["Как на устройстве","Светлая","Тёмная"],uk:["Як на пристрої","Світла","Темна"],es:["Como el dispositivo","Claro","Oscuro"],de:["Wie das Gerät","Hell","Dunkel"],fr:["Comme l’appareil","Clair","Sombre"]}[root.lang]||["Match device","Light","Dark"];
  var th=el("div","thm",[["","<rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M8 20h8M12 16v4\"/>"],["light","<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400\"/>"],["dark","<path d=\"M20 14.500A8 8 0 119.500 4a6.500 6.500 0 0010.500 10.500z\"/>"]].map(function(x,i){return '<button type="button" data-t="'+x[0]+'" title="'+names[i]+'" aria-label="'+names[i]+'">'+svg(x[1])+"</button>";}).join(""));
  var markTheme=function(){$$("button",th).forEach(function(b){b.setAttribute("aria-pressed",b.dataset.t===picked);});}; markTheme();
  var home=function(){var small=matchMedia("(max-width: 1020px)").matches; (small?$(".links",nav):$(".navright",nav)).insertBefore(th,small?null:$(".navright",nav).firstChild);}; home(); addEventListener("resize",home);
  // while the new theme opens, the animation covers the page: a tap ends it and goes where it was aimed
  var swapping=null;
  d.addEventListener("click",function(e){
    if(!swapping||e.target!==root) return; var x=e.clientX,y=e.clientY,v=swapping; v.skipTransition();
    v.finished.finally(function(){var t=d.elementFromPoint(x,y); t=t&&t.closest("a,button"); if(t) t.click();});
  });
  th.addEventListener("click",function(e){
    var b=e.target.closest("button"); if(!b||b.dataset.t===picked) return; var was=isDark();
    var set=function(){picked=b.dataset.t; try{picked?localStorage.setItem("tf_theme",picked):localStorage.removeItem("tf_theme");}catch(x){} var t=picked||guessed; if(t) root.dataset.theme=t; else delete root.dataset.theme; paint(); markTheme();};
    var t2=b.dataset.t||guessed, will=t2?t2==="dark":sysDark.matches; buzz(8);
    if(d.startViewTransition&&!still&&will!==was){ // the new theme opens like a drop from the button
      var q=b.getBoundingClientRect(); root.style.setProperty("--ox",q.left+q.width/2+"px"); root.style.setProperty("--oy",q.top+q.height/2+"px"); root.dataset.swap=""; nav.style.viewTransitionName="none";
      var v=swapping=d.startViewTransition(set); v.ready.catch(function(){}); v.finished.finally(function(){if(swapping!==v) return; swapping=null; delete root.dataset.swap; nav.style.viewTransitionName="";});
    } else set();
  });
}

/* ============ words come into focus ============ */
$$("h1,h2,.stp h3").forEach(function(h){
  if(h.closest(".doc")) return;
  if(RTL){h.classList.add("rv"); return;}
  var i=0;
  (function split(n){
    [].slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){
        var f=d.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function(w){
          if(!w) return; if(/^\s+$/.test(w)){f.appendChild(d.createTextNode(" "));return;}
          var s=el("span","w"); s.textContent=w; s.style.setProperty("--i",i++); f.appendChild(s);
        }); n.replaceChild(f,c);
      } else if(c.nodeType===1 && c.tagName!=="BR"){
        if(c.classList.contains("grad")){c.classList.add("w");c.style.setProperty("--i",i++);} else split(c);
      }
    });
  })(h);
  h.classList.add("wd");
});

/* ============ entrance ============ */
$$(".rv").forEach(function(e){var p=e.parentElement; var k=[].filter.call(p.children,function(x){return x.classList.contains("rv");}).indexOf(e); e.style.setProperty("--dl",Math.min(k%3,3)*0.09+"s");});
if(still){$$(".rv,.wd").forEach(function(e){e.classList.add("in");});}
else{
  var io=new IntersectionObserver(function(x){x.forEach(function(i){if(i.isIntersecting){i.target.classList.add("in");io.unobserve(i.target);}});},{rootMargin:"0px 0px -9% 0px"});
  $$(".rv,.wd").forEach(function(e){io.observe(e);});
}
$$("[data-run]").forEach(function(e){watch(e,function(v){e.classList.toggle("run",v);});});

/* ============ cursor light + rim that turns with scroll ============ */
d.addEventListener("pointermove",function(e){
  var c=e.target.closest&&e.target.closest(".lit"); if(!c) return; var r=c.getBoundingClientRect();
  c.style.setProperty("--mx",(e.clientX-r.left)+"px"); c.style.setProperty("--my",(e.clientY-r.top)+"px");
},{passive:true});
var last=scrollY, tick=false, read=$(".read");
function frame(){
  tick=false; var y=scrollY;
  if(!still){ root.style.setProperty("--ang",(120+y*0.09)%360+"deg"); root.style.setProperty("--sy",(-y*0.05).toFixed(1)); }
  if(nav&&!nav.classList.contains("open")) nav.classList.toggle("away",y>last+2&&y>420);
  var pr=y/Math.max(1,root.scrollHeight-innerHeight), sh=y>innerHeight*.8&&(innerWidth>600||(Math.abs(y-last)>2?y<last:!!up._on)); up.style.setProperty("--p",pr.toFixed(4)); if(sh!==up._on){up._on=sh; up.classList.toggle("on",sh); up.tabIndex=sh?0:-1;}
  if(read) read.style.setProperty("--p",y/Math.max(1,root.scrollHeight-innerHeight));
  if(Math.abs(y-last)>2) last=y;
}
addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(frame);}},{passive:true}); frame();

/* ============ liquid glass: real refraction at the rim (Chromium), frosted glass elsewhere ============ */
(function(){
  var ch=navigator.userAgentData&&navigator.userAgentData.brands.some(function(b){return b.brand==="Chromium";});
  if(!ch||still||innerWidth<861) return;
  var defs=el("div"); defs.style.cssText="position:absolute;width:0;height:0;overflow:hidden"; d.body.appendChild(defs); var n=0;
  function lens(e){
    var w=e.offsetWidth,h=e.offsetHeight; if(!w||!h) return; var key=w+"x"+h; if(e._lg===key) return; e._lg=key;
    var r=Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius)||0,w/2,h/2), bez=Math.min(26,h/2.2), S=0.5;
    var cw=Math.max(2,Math.round(w*S)),cH=Math.max(2,Math.round(h*S)), c=d.createElement("canvas"); c.width=cw;c.height=cH;
    var x=c.getContext("2d"), im=x.createImageData(cw,cH), D=im.data;
    for(var j=0;j<cH;j++) for(var i=0;i<cw;i++){
      var px=(i+.5)/S-w/2, py=(j+.5)/S-h/2, qx=Math.abs(px)-(w/2-r), qy=Math.abs(py)-(h/2-r);
      var ox=Math.max(qx,0), oy=Math.max(qy,0), len=Math.hypot(ox,oy), dist=r-len-Math.min(Math.max(qx,qy),0)*(len?0:1);
      if(!len) dist=r-Math.max(qx,qy);
      var nx=0,ny=0; if(len){nx=ox/len*Math.sign(px);ny=oy/len*Math.sign(py);} else if(qx>qy) nx=Math.sign(px); else ny=Math.sign(py);
      var t=Math.max(0,Math.min(1,dist/bez)), k=t>=1?0:Math.pow(1-t,2.2), o=(j*cw+i)*4;
      D[o]=128-nx*k*127; D[o+1]=128-ny*k*127; D[o+2]=128; D[o+3]=255;
    }
    x.putImageData(im,0,0);
    var id=e._id||(e._id="lg"+(n++)), old=d.getElementById(id); if(old) old.closest("svg").remove();
    defs.insertAdjacentHTML("beforeend",'<svg width="0" height="0"><filter id="'+id+'" x="0" y="0" width="'+w+'" height="'+h+'" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">'+
      '<feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feImage href="'+c.toDataURL()+'" x="0" y="0" width="'+w+'" height="'+h+'" result="m" preserveAspectRatio="none"/>'+
      '<feDisplacementMap in="b" in2="m" scale="58" xChannelSelector="R" yChannelSelector="G" result="r"/><feColorMatrix in="r" type="saturate" values="1.7"/></filter></svg>');
    e.style.backdropFilter="url(#"+id+")";
  }
  var ro=new ResizeObserver(function(x){x.forEach(function(i){lens(i.target);});});
  $$(".lg").forEach(function(e){ro.observe(e);});
})();

/* ============ live phone ============ */
var box=$("#demo"), DEMO=null; try{DEMO=box&&JSON.parse(box.textContent);}catch(e){}
var ICON={send:svg('<path d="M4 12l16-8-6 16-3-7z"/>',2.2),ok:svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>',3.4),
  sb:'<svg viewBox="0 0 66 14" fill="currentColor" aria-hidden="true"><rect x="0" y="8" width="3" height="5" rx="1"/><rect x="5" y="5.5" width="3" height="7.5" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" y=".5" width="3" height="12.5" rx="1"/><path d="M31 3.2c2.6 0 5 1 6.7 2.6l1.2-1.3A11.500 11.500 0 0031 1.300 11.500 11.500 0 0023.100 4.500l1.200 1.300A9.700 9.700 0 0131 3.200zm0 4c1.500 0 2.900.6 3.900 1.500l1.200-1.300A7.500 7.500 0 0031 5.400a7.500 7.500 0 00-5.100 2l1.200 1.300c1-.9 2.400-1.500 3.900-1.500zm0 3.700l2-2.100a3 3 0 00-4 0z"/><rect x="43" y="1.500" width="19" height="11" rx="3.200" fill="none" stroke="currentColor" opacity=".5"/><rect x="44.800" y="3.300" width="15.400" height="7.400" rx="1.800"/><rect x="63.200" y="5" width="1.800" height="4" rx=".9" opacity=".5"/></svg>'};
/* where a finger lands, in fractions of the real keyboard picture */
var AT={android:{fix:[.07,.08],style:[.51,.08],reply:[.51,.08],tr:[.617,.08],clip:[.717,.08],inStyle:[.75,.875],inReply:[.75,.89],inTr:[.175,.41],inClip:[.4,.26]},
        ios:{fix:[.095,.07],style:[.64,.07],reply:[.64,.07],tr:[.765,.07],clip:[.9,.07],inStyle:[.74,.36],inReply:[.74,.36],inTr:[.17,.1],inClip:[.4,.18]}};
var RATIO={android:{kb:552/760,style:844/760,reply:955/760,tr:552/760,clip:754/760},ios:{kb:629/760,style:996/760,reply:996/760,tr:1064/760,clip:1064/760}};
// Thai has one more row of keys, so its panels are taller: [height now, height the tap points were measured on]
var PANEL={}; if(DEMO&&DEMO.lang==="th") PANEL={android:{kb:612,style:903,reply:1014,tr:612},ios:{kb:730,tr:1166,clip:1166}};
var BASE=JSON.parse(JSON.stringify(RATIO)); for(var po in PANEL) for(var pn in PANEL[po]) RATIO[po][pn]=PANEL[po][pn]/760;
var AV={fix:"#ff8a3d",style:"#6b6cf6",reply:"#f0559a",tr:"#22b573",clip:"#f2a516"};

function Phone(os){
  this.os=os; this.box=el("div","ph "+os);
  this.box.setAttribute("aria-hidden","true");
  this.box.innerHTML='<div class="scr"><i class="wl"></i><div class="sb"><span>9:41</span>'+ICON.sb+'</div><div class="who"><i></i><div><b></b><small></small></div></div><div class="msgs"></div><div class="fld"><div class="txt hint"></div><span class="send">'+ICON.send+'</span></div><div class="kb"></div></div>';
  this.kb=$(".kb",this.box); this.txt=$(".txt",this.box); this.msgs=$(".msgs",this.box); this.im={}; this.now=null;
  this.show("kb"); this.head("fix"); this.clear();
}
Phone.prototype={
  src:function(n){var k=isDark(); return this.os==="ios"?"/kb/"+DEMO.ios+"/i-"+n+(k?"":"-light")+".webp?v=2":"/kb/"+DEMO.lang+"/a-"+n+"-"+(k?"dark":"light")+".webp?v=1";},
  load:function(n){var t=this; if(!this.im[n]){var i=this.im[n]=new Image(); i.alt=""; i.decoding="async"; i.src=this.src(n); this.kb.appendChild(i);} return this.im[n];},
  theme:function(){for(var n in this.im) this.im[n].src=this.src(n);},
  show:function(n){var i=this.load(n); for(var k in this.im) this.im[k].classList.toggle("on",k===n); this.kb.style.height="calc(var(--w)*.948*"+RATIO[this.os][n].toFixed(4)+")"; this.now=n; return i;},
  head:function(s){var n=DEMO[s][0]; $(".who i",this.box).style.backgroundImage="url(/images/people/"+DEMO.pic[s]+".webp?v=1)"; this.box.style.setProperty("--av",AV[s]); $(".who b",this.box).textContent=n; $(".who small",this.box).textContent=DEMO.on;},
  say:function(t,me){var b=el("div","bub"+(me?" me":"")); b.dir="auto"; b.textContent=t; this.msgs.appendChild(b); while(this.msgs.children.length>4) this.msgs.firstChild.remove(); return b;},
  clear:function(){this.txt.className="txt hint"; this.txt.dir="auto"; this.txt.textContent=DEMO.hint;},
  put:function(t,morph){this.txt.className="txt"; this.txt.dir="auto"; if(!morph||RTL){this.txt.textContent=t;return;}
    this.txt.innerHTML=t.split(/(\s+)/).map(function(w,i){return /^\s+$/.test(w)?" ":'<span class="f" style="--i:'+i/2+'">'+esc(w)+'</span>';}).join("");},
  type:async function(c,t){this.txt.className="txt typing"; this.txt.textContent=""; var a=Array.from(t); for(var i=0;i<a.length;i++){this.txt.textContent+=a[i]; await c.wait(a[i]===" "?85:34+Math.random()*46);} this.txt.classList.remove("typing");},
  tap:async function(c,p){var a=AT[this.os][p], r=el("i","tapd"); r.style.left=a[0]*100+"%"; r.style.top="calc(var(--w)*.948*"+(a[1]*BASE[this.os][this.now]+(a[1]>.5?RATIO[this.os][this.now]-BASE[this.os][this.now]:0)).toFixed(4)+")"; this.kb.appendChild(r); setTimeout(function(){r.remove();},720); await c.wait(380);},
  post:async function(c,t){var s=$(".send",this.box); s.classList.add("hit"); await c.wait(170); s.classList.remove("hit"); this.clear(); this.say(t,true);},
  /* a finished frame, for people who prefer no motion and for the phone at the back */
  freeze:function(s){this.head(s); this.msgs.innerHTML=""; var D=DEMO[s]; D[1].forEach(function(m){this.say(m);},this); this.put(s==="fix"?D[3]:s==="tr"||s==="style"?D[2]:""); if(!this.txt.textContent) this.clear(); this.show(s==="fix"?"kb":s);},
  play:async function(c,s){
    var D=DEMO[s], t=this; this.head(s); this.msgs.innerHTML=""; this.clear(); this.show("kb"); if(s!=="fix") this.load(s);
    for(var i=0;i<D[1].length;i++){await c.wait(i?520:260); this.say(D[1][i]);}
    await c.wait(650);
    if(s==="fix"){
      await this.type(c,D[2]); await c.wait(520); await this.tap(c,"fix"); this.txt.classList.add("scan"); await c.wait(820);
      this.put(D[3],true); this.txt.appendChild(el("span","okk",ICON.ok)); await c.wait(1900); await this.post(c,D[3]); await c.wait(1700); return;
    }
    if(D[2]){await this.type(c,D[2]); await c.wait(420);}
    await this.tap(c,s); this.show(s); await c.wait(s==="tr"?1300:2300);
    await this.tap(c,{style:"inStyle",reply:"inReply",tr:"inTr",clip:"inClip"}[s]);
    if(s==="tr"){this.txt.classList.add("scan"); await c.wait(650);}
    this.show("kb"); this.put(D[3],true); await c.wait(2000); await this.post(c,D[3]); await c.wait(1700);
  }
};
var phones=window.TFphones=[]; function mk(os){var p=new Phone(os); phones.push(p); return p;}

/* iPhone / Android switch shared by every phone on the page */
var OS="ios", osSubs=[]; try{OS=localStorage.getItem("tf_os")||(/android/i.test(navigator.userAgent)?"android":"ios");}catch(e){}
function setOS(o){OS=o; try{localStorage.setItem("tf_os",o);}catch(e){} osSubs.forEach(function(f){f(o);});}
var APPLE='<svg viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M318.700 268.700c-.2-36.700 16.400-64.400 50-84.800-18.800-26.900-47.200-41.700-84.700-44.600-35.500-2.800-74.300 20.700-88.500 20.700-15 0-49.400-19.700-76.400-19.700C63.300 141.200 4 184.800 4 273.500c0 26.200 4.800 53.300 14.400 81.200 12.800 36.700 59 126.700 107.200 125.200 25.200-.6 43-17.900 75.800-17.900 31.800 0 48.300 17.900 76.400 17.900 48.600-.7 90.400-82.500 102.600-119.300-65.200-30.700-61.700-90-61.700-91.900zm-56.600-164.200c27.300-32.400 24.800-61.900 24-72.500-24.100 1.400-52 16.400-67.900 34.900-17.500 19.800-27.800 44.300-25.600 71.900 26.100 2 49.900-11.400 69.500-34.300z"/></svg>';
var DROID='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.600 9.480l1.840-3.180a.4.4 0 00-.7-.4l-1.870 3.230a11.400 11.400 0 00-9.740 0L5.260 5.900a.4.4 0 10-.7.4L6.400 9.480A10.800 10.800 0 001 18h22a10.800 10.800 0 00-5.400-8.520zM7 15.250a1.250 1.250 0 110-2.500 1.250 1.250 0 010 2.500zm10 0a1.250 1.250 0 110-2.500 1.250 1.250 0 010 2.500z"/></svg>';
function segment(){
  var s=el("div","seg g lg",'<i class="pill"></i><button type="button" data-o="ios">'+APPLE+'iPhone</button><button type="button" data-o="android">'+DROID+'Android</button>');
  s.dir="ltr";
  function sync(o){$$("button",s).forEach(function(b){var on=b.dataset.o===o; b.setAttribute("aria-pressed",on); if(on){var p=$(".pill",s); p.style.width=b.offsetWidth+"px"; p.style.transform="translateX("+b.offsetLeft+"px)";}});}
  s.addEventListener("click",function(e){var b=e.target.closest("button"); if(b){buzz(8); setOS(b.dataset.o);}});
  osSubs.push(sync); requestAnimationFrame(function(){sync(OS);}); addEventListener("resize",function(){sync(OS);}); return s;
}

/* hero: two devices, the front one is alive */
if(DEMO) $$(".stage[data-scenes]").forEach(function(st){
  var order=(st.dataset.scenes||"fix").split(","), duo=el("div","duo"), P={ios:mk("ios"),android:mk("android")}, chips=$$(".chip",st), idx=0, clock=null, vis=false;
  if(st.dataset.os) OS=st.dataset.os;
  duo.appendChild(P.android.box); duo.appendChild(P.ios.box); st.insertBefore(duo,$(".chips",st)||chips[0]||null); st.appendChild(segment());
  function arrange(){["ios","android"].forEach(function(o){P[o].box.classList.toggle("front",o===OS);P[o].box.classList.toggle("back",o!==OS);});}
  function start(){
    if(clock) clock.dead=true; clock=null; P[OS==="ios"?"android":"ios"].freeze(order[0]);
    if(still||!vis||d.hidden){P[OS].freeze(order[0]);return;}
    var c=clock=new Clock();
    (async function(){try{for(;;){var s=order[idx%order.length]; chips.forEach(function(k){k.classList.toggle("hot",k.dataset.s===s);}); await P[OS].play(c,s); idx++;}}catch(x){if(x!==STOP)console.warn(x);}})();
  }
  arrange(); P[OS].freeze(order[0]);
  /* the pair leans towards the cursor, or follows the tilt of an Android phone */
  if(!still){
    var lean=function(x,y){duo.style.setProperty("--ty",(x*9).toFixed(2)+"deg"); duo.style.setProperty("--tx",(-y*7).toFixed(2)+"deg");};
    st.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse") return; var r=st.getBoundingClientRect(); lean((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);},{passive:true});
    st.addEventListener("pointerleave",function(){lean(0,0);});
    if(matchMedia("(pointer: coarse)").matches) addEventListener("deviceorientation",function(e){if(!vis||e.gamma==null) return; lean(Math.max(-.5,Math.min(.5,e.gamma/50)),Math.max(-.5,Math.min(.5,(e.beta-50)/70)));},{passive:true});
  }
  osSubs.push(function(){arrange(); start();});
  chips.forEach(function(k){k.style.cursor="pointer"; k.addEventListener("click",function(){var i=order.indexOf(k.dataset.s); if(i>-1){idx=i; buzz(10); start();}});});
  watch(st,function(v){vis=v; st.classList.toggle("on",v); start();});
  d.addEventListener("visibilitychange",start);
});

/* story: the pinned phone plays the step you are reading */
if(DEMO) $$(".story").forEach(function(s){
  var steps=$$(".stp",s), wide=matchMedia("(min-width: 861px)").matches, TINT={fix:"#3f97fa",style:"#7a6cf6",reply:"#e0559f",tr:"#1fae7a",clip:"#e79a1b"};
  if(wide){
    var pin=$(".pin",s), hold=el("div"), clock=null, on=-1, vis=false, P={}; pin.appendChild(hold); pin.appendChild(segment());
    var start=function(){
      if(clock) clock.dead=true; clock=null; var p=P[OS]||(P[OS]=mk(OS)); if(hold.firstChild!==p.box){hold.innerHTML=""; hold.appendChild(p.box);}
      if(on<0) return; var sc=steps[on].dataset.s; pin.style.setProperty("--sc",TINT[sc]);
      if(still||!vis||d.hidden){p.freeze(sc);return;}
      var c=clock=new Clock(); (async function(){try{for(;;) await p.play(c,sc);}catch(x){if(x!==STOP)console.warn(x);}})();
    };
    var pick=function(i){if(i===on)return; on=i; steps.forEach(function(e,j){e.classList.toggle("on",j===i);}); start();};
    var o2=new IntersectionObserver(function(x){x.forEach(function(i){if(i.isIntersecting) pick(steps.indexOf(i.target));});},{rootMargin:"-46% 0px -46% 0px"});
    steps.forEach(function(e){o2.observe(e);}); pick(0); osSubs.push(start); watch(pin,function(v){if(v!==vis){vis=v; start();}}); d.addEventListener("visibilitychange",start);
  } else steps.forEach(function(e){
    var m=$(".mini",e), sc=e.dataset.s, p=null, clock=null, vis=false;
    var start=function(){
      if(clock) clock.dead=true; clock=null; if(!vis) return;
      if(!p||p.os!==OS){m.innerHTML=""; p=mk(OS); m.appendChild(p.box);}
      if(still){p.freeze(sc);return;}
      var c=clock=new Clock(); (async function(){try{for(;;) await p.play(c,sc);}catch(x){if(x!==STOP)console.warn(x);}})();
    };
    watch(m,function(v){vis=v; start();},"60px"); osSubs.push(start);
  });
});

/* ============ small live tiles ============ */
$$(".wave").forEach(function(w){for(var i=0;i<34;i++){var b=el("b"), x=Math.abs(i-16.5)/16.5; b.style.cssText="--i:"+i+";--d:"+(i*7%5/5)+";--h:"+(.25+(1-x)*.55*((i*13%7)/7+.35)).toFixed(2); w.appendChild(b);}});
$$(".said").forEach(function(s){ var t=(DEMO&&DEMO.fix[3])||s.textContent; s.dir="auto";
  loop(s,async function(c){s.innerHTML=""; var a=t.split(/(\s+)/); if(a.length<3) a=Array.from(t); for(var i=0;i<a.length;i++){s.insertAdjacentHTML("beforeend",/^\s+$/.test(a[i])?" ":'<span class="w" style="--i:0">'+esc(a[i])+"</span>"); var l=s.lastElementChild; await c.wait(30); if(l) l.classList.add("in"); await c.wait(170);} await c.wait(2600);}); });
$$(".emj").forEach(function(e){"😂 ❤️ 🔥 😍 🎉 👍 ✨ 🥰 🙏".split(" ").forEach(function(x,i){var b=el("b","",x); b.style.cssText="--i:"+i+";--x:"+(8+i*10)+"%;--dx:"+((i*37%60)-30)+"px;--r:"+((i*53%50)-25)+"deg"; e.appendChild(b);});});
$$(".expr").forEach(function(e){ var t=(DEMO&&DEMO.calc[0])||e.textContent, k=t.lastIndexOf("="), L=t.slice(0,k), R=t.slice(k);
  e.innerHTML=esc(L)+"<em>"+esc(R)+"</em>";
  loop(e,async function(c){e.innerHTML=""; for(var i=0;i<L.length;i++){e.textContent=L.slice(0,i+1); await c.wait(90);} await c.wait(420); e.insertAdjacentHTML("beforeend",'<em class="w">'+esc(R)+"</em>"); await c.wait(30); e.lastChild.classList.add("in"); await c.wait(3000);}); });
/* keyboard looks: they shuffle on their own until you pick one */
$$(".looks").forEach(function(s){
  var all=[].slice.call(s.children), a=all.slice(), sw=$$("button",s.parentElement), glow=$(".glow",s.parentElement), mine=false, C=["#6f6ff6","#58b7e8","#9a5cf4","#7d8597"];
  function lay(){a.forEach(function(x,i){x.style.setProperty("--k",Math.min(i,3));}); var n=all.indexOf(a[0]); sw.forEach(function(b,i){b.setAttribute("aria-pressed",i===n);}); if(glow) glow.style.setProperty("--c",C[n]);}
  sw.forEach(function(b,i){b.addEventListener("click",function(){mine=true; while(a[0]!==all[i]) a.push(a.shift()); lay(); buzz(8);});});
  lay(); loop(s,async function(c){await c.wait(2300); if(!mine){a.push(a.shift()); lay();}});
});
/* glide for real: draw a word on the keyboard and it is recognised by the shape of the trail */
$$(".glide").forEach(function(g){
  var D; try{D=JSON.parse(g.dataset.g);}catch(e){return;}
  var path=$(".mine",g), out=$(".gw",g), pts=null, back=0, N=28;
  function even(p){var L=0,i,s=[0]; for(i=1;i<p.length;i++){L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]); s.push(L);} var r=[],k=1; for(i=0;i<N;i++){var t=L*i/(N-1); while(k<p.length-1&&s[k]<t) k++; var d0=s[k]-s[k-1]||1,f=Math.max(0,Math.min(1,(t-s[k-1])/d0)); r.push([p[k-1][0]+(p[k][0]-p[k-1][0])*f,p[k-1][1]+(p[k][1]-p[k-1][1])*f]);} return r;}
  var dict=D.w.map(function(w){var q=[]; w.split("").forEach(function(c){var k=D.k[c]; if(k&&q[q.length-1]!==k) q.push(k);}); return q.length>1?{w:w,p:even(q),a:q[0],z:q[q.length-1]}:null;}).filter(Boolean);
  function guess(p){var e=even(p), best=null; dict.forEach(function(d){var a=Math.hypot(e[0][0]-d.a[0],e[0][1]-d.a[1]), z=Math.hypot(e[N-1][0]-d.z[0],e[N-1][1]-d.z[1]); if(a>95||z>105) return; var s=0; for(var i=0;i<N;i++) s+=Math.hypot(e[i][0]-d.p[i][0],e[i][1]-d.p[i][1]); s=s/N+(a+z)*.12; if(!best||s<best.s) best={s:s,w:d.w};}); return best&&best.s<96?best.w:null;}
  function at(e){var r=g.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*760,(e.clientY-r.top)/r.height*552];}
  function draw(){path.setAttribute("d",pts.length<2?"":"M"+pts.map(function(p){return p[0].toFixed(0)+" "+p[1].toFixed(0);}).join("L"));}
  g.addEventListener("pointerdown",function(e){if(e.button>0) return; clearTimeout(back); g.classList.add("live"); g.classList.remove("said-it","miss"); pts=[at(e)]; path.style.transition="none"; path.style.opacity=1; draw(); try{g.setPointerCapture(e.pointerId);}catch(x){}});
  g.addEventListener("pointermove",function(e){if(!pts) return; (e.getCoalescedEvents?e.getCoalescedEvents():[e]).concat().forEach(function(x){pts.push(at(x));}); draw();});
  function end(ok){
    if(!pts) return; var p=pts, L=0; pts=null; for(var i=1;i<p.length;i++) L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    path.style.transition="opacity .7s"; path.style.opacity=0;
    if(ok&&L>60){var w=guess(p); if(w){out.textContent=w; g.classList.add("said-it"); buzz(12); g.style.touchAction="none";} else g.classList.add("miss");}
    back=setTimeout(function(){g.classList.remove("live","said-it","miss"); out.textContent=out.dataset.w; g.style.touchAction="";},ok&&L>60?4200:900);
  }
  out.dataset.w=out.textContent;
  g.addEventListener("pointerup",function(){end(true);}); g.addEventListener("pointercancel",function(){end(false);});
  g.addEventListener("dragstart",function(e){e.preventDefault();});
});
$$(".stack").forEach(function(s){var a=[].slice.call(s.children); function lay(){a.forEach(function(x,i){x.style.setProperty("--k",Math.min(i,3)); x.style.opacity=i>2?0:""; x.classList.toggle("top",!i);});} lay(); loop(s,async function(c){await c.wait(2100); a.push(a.shift()); lay();});});
$$("[data-cycle]").forEach(function(s){var a=[].slice.call(s.children), i=0; a[0]&&a[0].classList.add("on"); loop(s,async function(c){await c.wait(+s.dataset.cycle); a[i].classList.remove("on"); i=(i+1)%a.length; a[i].classList.add("on");});});
$$(".hello").forEach(function(h){var a=h.dataset.t.split("|"), i=0; h.innerHTML="<span>"+a[0]+"</span>"; loop(h,async function(c){await c.wait(1300); i=(i+1)%a.length; h.innerHTML='<span class="'+(i%2?"grad":"")+'" dir="auto">'+a[i]+"</span>";});});
$$(".flip").forEach(function(f){var a=f.dataset.a.split(""), b=f.dataset.b.split(""), on=false; f.innerHTML=a.map(function(x){return '<span class="key g">'+x+"</span>";}).join(""); var k=$$(".key",f);
  loop(f,async function(c){await c.wait(1700); on=!on; for(var i=0;i<k.length;i++){(function(e,ch){e.classList.add("turn"); setTimeout(function(){e.textContent=ch;},300); setTimeout(function(){e.classList.remove("turn");},620);})(k[i],(on?b:a)[i]); await c.wait(90);} await c.wait(700);});});
$$(".line-in").forEach(function(e){var a=e.dataset.t.split("|"), i=0; e.textContent=a[0]; loop(e,async function(c){var t=a[i++%a.length]; for(var j=0;j<=t.length;j++){e.textContent=t.slice(0,j); await c.wait(75);} await c.wait(1700);});});

/* mac window: select, shortcut, fixed text */
$$(".mac").forEach(function(m){
  var s=$(".sel",m); if(!s||!s.dataset.fix) return; var bad=s.textContent, good=s.dataset.fix, keys=$$(".key",m); m.classList.add("idle");
  if(still){s.classList.add("done"); s.textContent=good; m.classList.remove("idle"); return;}
  loop(m,async function(c){
    s.className="sel"; s.textContent=bad; m.classList.add("idle"); await c.wait(1100); s.classList.add("pick"); await c.wait(700);
    keys.forEach(function(k){k.classList.add("hit");}); await c.wait(260); m.classList.remove("idle"); await c.wait(240); keys.forEach(function(k){k.classList.remove("hit");});
    await c.wait(1500); s.className="sel done"; if(RTL) s.textContent=good; else s.innerHTML=good.split(/(\s+)/).map(function(w,i){return /^\s+$/.test(w)?" ":'<span class="f" style="--i:'+i/2+'">'+esc(w)+"</span>";}).join("");
    await c.wait(900); m.classList.add("idle"); await c.wait(2600);
  });
});

/* running strip: double the content for a seamless loop */
$$(".strip div").forEach(function(x){x.innerHTML+=x.innerHTML; x.style.animationDuration=x.scrollWidth/2/46+"s"; [].slice.call(x.children,x.children.length/2).forEach(function(s){s.setAttribute("aria-hidden","true");});});

/* documents: contents list that follows you */
var doc=$(".doc"), toc=$(".toc");
if(doc&&toc){
  var hs=$$("h2",doc), map=hs.map(function(h,i){if(!h.id) h.id="s"+(i+1); var a=el("a"); a.href="#"+h.id; a.textContent=h.textContent; toc.appendChild(a); return a;});
  if(hs.length<3) toc.remove(); else {
    var mark=function(){var k=0; hs.forEach(function(h,i){if(h.getBoundingClientRect().top<180) k=i;}); map.forEach(function(a,i){a.classList.toggle("on",i===k);});};
    addEventListener("scroll",mark,{passive:true}); mark();
  }
}
})();
