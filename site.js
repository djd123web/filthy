(function(){
  document.documentElement.classList.add("js");
  var y=document.getElementById("yr"); if(y) y.textContent=new Date().getFullYear();
  var tg=document.querySelector(".navtoggle"), nav=document.getElementById("primary-nav");
  if(!tg||!nav) return;
  var mq=window.matchMedia("(max-width: 75rem)");
  function sync(){ nav.hidden = mq.matches ? tg.getAttribute("aria-expanded")!=="true" : false; }
  tg.addEventListener("click",function(){ tg.setAttribute("aria-expanded",String(tg.getAttribute("aria-expanded")!=="true")); sync(); });
  nav.addEventListener("keydown",function(e){ if(e.key==="Escape"&&mq.matches&&tg.getAttribute("aria-expanded")==="true"){ tg.setAttribute("aria-expanded","false"); sync(); tg.focus(); }});
  if(mq.addEventListener){mq.addEventListener("change",sync);} else {mq.addListener(sync);} sync();
})();
