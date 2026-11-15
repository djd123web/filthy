(function(){
  var N=window.FN, T=window.T, $=N.$, rform=$("rform"); if(!rform) return;
  var money=N.money, digits=N.digits, checked=N.checked, F=N.F, G=N.G, C=N.C, ne=N.ne, emailOk=N.emailOk;
  var DEPOSIT_RATE=0.25;
  var PRICES={immersion:{"2":{shared:3500,private:4700},"5":{shared:7000,private:9500}},muaythai:{"2":{shared:3900,private:5200},"5":{shared:8000,private:10800}}};
  N.radioIds(rform); N.fillCountries(["b-country","r-country"]);
  var dt=new Date(); dt.setMinutes(dt.getMinutes()-dt.getTimezoneOffset()); $("r-date").min=dt.toISOString().slice(0,10);

  function totals(){
    var c=checked(rform,"camp"), l=checked(rform,"length"), lo=checked(rform,"lodging"), a=checked(rform,"payamt"); if(!c||!l||!lo) return null;
    var total=PRICES[c.value][l.value][lo.value];
    return {total:total,due:a?(a.value==="full"?total:Math.round(total*DEPOSIT_RATE)):null,camp:c.value,length:l.value,lodging:lo.value};
  }
  function longDate(v){ return new Date(v+"T00:00:00").toLocaleDateString(T.locale,{dateStyle:"long"}); }
  function updateSummary(){
    var t=totals(), c=checked(rform,"camp"), l=checked(rform,"length"), f=checked(rform,"focus"), lo=checked(rform,"lodging"), d=$("r-date").value, mt=!!c&&c.value==="muaythai";
    $("s-camp").textContent=c?T.camp[c.value]:T.none; $("s-prog").textContent=l?T.len[l.value]:T.none; $("s-focus").textContent=mt?T.mtFocus:(f?T.focus[f.value]:T.none);
    $("s-lod").textContent=lo?T.lod[lo.value]:T.none; $("s-date").textContent=d?longDate(d):T.none;
    $("s-total").textContent=t?money(t.total):T.dash; $("s-due").textContent=(t&&t.due!==null)?money(t.due):T.dash;
  }
  function updateMethod(){ var m=checked(rform,"method"); $("pay-card").hidden=!(m&&m.value==="card"); $("pay-ach").hidden=!(m&&m.value==="ach"); }
  function updateCamp(){ var c=checked(rform,"camp"); $("focus-fs").hidden=!!c&&c.value==="muaythai"; }
  rform.addEventListener("change",function(){ updateCamp(); updateSummary(); updateMethod(); });
  rform.addEventListener("input",function(e){ if(e.target.id==="r-date") updateSummary(); });
  var hs=location.hash.replace("#",""), pre={"muay-thai":"muaythai","immersion":"immersion"}[hs];
  if(pre){ var pr=rform.querySelector('[name="camp"][value="'+pre+'"]'); if(pr) pr.checked=true; }
  updateCamp(); updateSummary(); updateMethod();

  function brandOf(n){ if(/^4/.test(n))return "Visa"; if(/^3[47]/.test(n))return "American Express"; if(/^(5[1-5]|2[2-7])/.test(n))return "Mastercard"; if(/^(6011|65|64[4-9])/.test(n))return "Discover"; return ""; }
  $("c-num").addEventListener("input",function(e){
    var n=digits(e.target.value).slice(0,19), b=brandOf(n), g;
    g=b==="American Express"?[n.slice(0,4),n.slice(4,10),n.slice(10,15)]:(n.match(/.{1,4}/g)||[]);
    e.target.value=g.filter(Boolean).join(" ");
  });
  $("c-exp").addEventListener("input",function(e){ var n=digits(e.target.value).slice(0,4); e.target.value=n.length>2?n.slice(0,2)+"/"+n.slice(2):n; });
  ["c-cvc","k-route","k-acct","k-acct2"].forEach(function(id){ $(id).addEventListener("input",function(e){ e.target.value=digits(e.target.value); }); });
  function luhn(n){ var s=0,alt=false; for(var i=n.length-1;i>=0;i--){ var d=+n[i]; if(alt){d*=2; if(d>9)d-=9;} s+=d; alt=!alt; } return n.length>0&&s%10===0; }
  function routingOk(r){ if(!/^\d{9}$/.test(r)) return false; var d=r.split("").map(Number); return (3*(d[0]+d[3]+d[6])+7*(d[1]+d[4]+d[7])+(d[2]+d[5]+d[8]))%10===0; }
  function expOk(v){ var m=/^(\d{2})\/(\d{2})$/.exec(v); if(!m) return false; var mo=+m[1], yr=2000+ +m[2], now=new Date(); return mo>=1&&mo<=12&&(yr>now.getFullYear()||(yr===now.getFullYear()&&mo>=now.getMonth()+1)); }
  function isM(x){return function(){var m=checked(rform,"method");return !!m&&m.value===x;};}
  function isImm(){var c=checked(rform,"camp");return !!c&&c.value==="immersion";}
  var card=isM("card"), ach=isM("ach"), ph=function(v){return digits(v).length>=7;}, sel=function(v){return !!v;};
  var rules=[
    G(1,"camp"), G(1,"length"), G(1,"focus",isImm), G(1,"lodging"),
    F(1,"r-date",function(v){return !!v&&v>=$("r-date").min;}),
    F(2,"r-name",ne), F(2,"r-email",emailOk), F(2,"r-phone",ph), F(2,"r-ec",ne), F(2,"r-ecp",ph),
    G(3,"payamt"), G(3,"method"),
    F(3,"c-name",ne,card),
    F(3,"c-num",function(v){var n=digits(v);return n.length>=13&&luhn(n);},card),
    F(3,"c-exp",expOk,card),
    F(3,"c-cvc",function(v){return /^\d{3,4}$/.test(v);},card),
    F(3,"b-addr",ne,card), F(3,"b-city",ne,card), F(3,"b-zip",ne,card), F(3,"b-country",sel,card),
    F(3,"k-name",ne,ach), F(3,"k-route",routingOk,ach),
    F(3,"k-acct",function(v){return /^\d{4,17}$/.test(v);},ach),
    F(3,"k-acct2",function(v){return v.length>0&&v===$("k-acct").value;},ach),
    F(3,"k-type",sel,ach), C(3,"k-auth",ach),
    C(3,"a-age"), C(3,"a-phone"), C(3,"a-med")];

  var cur=1, steps=rform.querySelectorAll(".step"), dots=rform.querySelectorAll(".steps li"), back=$("back"), next=$("next");
  dots.forEach(function(li){ var v=document.createElement("span"); v.className="vh"; li.appendChild(v); });
  function go(n,focusHeading){
    cur=n;
    steps.forEach(function(s){ s.hidden=+s.getAttribute("data-s")!==n; });
    dots.forEach(function(li){ var i=+li.getAttribute("data-s"), v=li.querySelector(".vh");
      li.classList.toggle("done",i<n); if(i===n){ li.setAttribute("aria-current","step"); } else { li.removeAttribute("aria-current"); }
      v.textContent=i<n?T.done:(i===n?T.current:""); });
    back.hidden=n===1; next.textContent=n===3?T.pay:T.cont;
    if(focusHeading){ steps[n-1].querySelector(".step-h").focus(); rform.scrollIntoView({block:"start"}); }
  }
  function ref(){ var a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",s="FN-"; for(var i=0;i<6;i++) s+=a[Math.floor(Math.random()*a.length)]; return s; }
  back.addEventListener("click",function(){ N.clearErrors(rform); go(cur-1,true); });
  rform.addEventListener("submit",function(ev){
    ev.preventDefault();
    if(cur<3){ var e1=N.validate(rform,rules,cur); if(e1.length){ N.showErrors(rform,e1); return; } go(cur+1,true); return; }
    var errs=N.validate(rform,rules,0);
    if(errs.length){ var first=Math.min.apply(null,errs.map(function(e){return e.step;})); if(first!==cur) go(first,false); N.showErrors(rform,errs); return; }
    var t=totals(), m=checked(rform,"method").value, name=$("r-name").value.trim(), email=$("r-email").value.trim(), wantsMed=$("r-medopt").checked;
    var focus=t.camp==="muaythai"?T.mtFocus:T.focus[checked(rform,"focus").value], start=longDate($("r-date").value), payLabel, msgPay;
    if(m==="card"){ var n=digits($("c-num").value); payLabel=(brandOf(n)||T.card)+T.cardEnding+n.slice(-4); msgPay=T.payRecv(money(t.due)); }
    else { payLabel=T.achLabel+$("k-acct").value.slice(-4); msgPay=T.achMsg(money(t.due)); }
    var refno=ref(); N.busy(rform,next,T.processing,true);
    setTimeout(function(){
      ["c-name","c-num","c-exp","c-cvc","k-name","k-route","k-acct","k-acct2"].forEach(function(id){ $(id).value=""; });
      var bal=t.total-t.due, R=T.rows; $("res-aside").hidden=true; rform.parentElement.style.gridTemplateColumns="1fr";
      var rows=[[R.ref,refno],[R.camp,T.camp[t.camp]+", "+T.len[t.length]],[R.focus,focus],[R.lodging,T.lod[t.lodging]],[R.start,start+R.startNote],[R.total,money(t.total)+T.usd],[R.paid,money(t.due)+T.usd],[R.method,payLabel],[R.balance,bal>0?T.balDue(money(bal)):T.balNone]];
      if(wantsMed) rows.push([R.med,R.medYes]);
      var paras=[msgPay+T.follow(email),T.keepRef]; if(wantsMed) paras.push(T.medNote);
      N.confirmation(rform,T.booked(name.split(" ")[0]),paras,rows);
    },1800);
  });
})();
