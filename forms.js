window.FN=(function(){
  var T=window.T;
  function $(id){return document.getElementById(id);}
  var EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var COUNTRIES=T.countries||["Argentina","Australia","Austria","Bahamas","Belgium","Brazil","Canada","Chile","China","Colombia","Costa Rica","Czechia","Denmark","Dominican Republic","Ecuador","Egypt","El Salvador","Finland","France","Germany","Ghana","Greece","Guatemala","Honduras","Hong Kong","Hungary","India","Indonesia","Ireland","Israel","Italy","Jamaica","Japan","Kenya","Malaysia","Mexico","Netherlands","New Zealand","Nigeria","Norway","Panama","Paraguay","Peru","Philippines","Poland","Portugal","Puerto Rico","Qatar","Romania","Saudi Arabia","Singapore","South Africa","South Korea","Spain","Sweden","Switzerland","Taiwan","Thailand","Trinidad and Tobago","Turkey","United Arab Emirates","United Kingdom","United States","Uruguay","Venezuela","Vietnam","Other"];
  function money(n){return "$"+n.toLocaleString("en-US");}
  function digits(s){return s.replace(/\D/g,"");}
  function checked(f,n){return f.querySelector('[name="'+n+'"]:checked');}
  function ne(v){return v.trim().length>0;}
  function emailOk(v){return EMAIL.test(v.trim());}
  // rule builders: messages come from T.err by field id / group name
  function F(step,id,test,when){return {kind:"field",step:step,id:id,msg:T.err[id],test:test,when:when};}
  function G(step,name,when){return {kind:"group",step:step,name:name,msg:T.err[name],when:when};}
  function C(step,id,when){return {kind:"check",step:step,id:id,msg:T.err[id],when:when};}
  function radioIds(form){ var c={}; form.querySelectorAll("input[type=radio]").forEach(function(r){ c[r.name]=c[r.name]||0; r.id=r.name+"-"+c[r.name]++; }); }
  function fillCountries(ids){ ids.forEach(function(id){ var s=$(id); if(!s) return; var o=document.createElement("option"); o.value=""; o.textContent=T.selCountry; s.appendChild(o); COUNTRIES.forEach(function(c){ var x=document.createElement("option"); x.textContent=c; s.appendChild(x); }); }); }
  function clearErrors(form){
    form.querySelectorAll(".invalid").forEach(function(n){n.classList.remove("invalid");});
    form.querySelectorAll("[data-orig]").forEach(function(el){ var o=el.getAttribute("data-orig"); if(o) el.setAttribute("aria-describedby",o); else el.removeAttribute("aria-describedby"); el.removeAttribute("data-orig"); el.removeAttribute("aria-invalid"); });
    form.querySelectorAll(".err").forEach(function(n){n.textContent="";});
    var s=form.querySelector(".errsummary"); s.classList.remove("show"); s.querySelector("ul").innerHTML="";
  }
  function mark(els,errId,holder){
    els.forEach(function(el){ if(!el.hasAttribute("data-orig")) el.setAttribute("data-orig",el.getAttribute("aria-describedby")||""); var o=el.getAttribute("data-orig"); el.setAttribute("aria-invalid","true"); el.setAttribute("aria-describedby",(o?o+" ":"")+errId); });
    if(holder) holder.classList.add("invalid");
  }
  function validate(form,rules,step){
    clearErrors(form); var errs=[];
    rules.forEach(function(r){
      if(step&&r.step!==step) return; if(r.when&&!r.when()) return;
      var ok,els,holder,anchor,errId;
      if(r.kind==="group"){ els=[].slice.call(form.querySelectorAll('[name="'+r.name+'"]')); ok=!!checked(form,r.name); holder=els[0].closest(".choices"); anchor=els[0].id; errId=r.name+"-err"; }
      else if(r.kind==="check"){ var c=$(r.id); els=[c]; ok=c.checked; holder=c.closest(".agree"); anchor=r.id; errId=r.id+"-err"; }
      else { var f=$(r.id); els=[f]; ok=!!r.test(f.value); holder=f.parentElement; anchor=r.id; errId=r.id+"-err"; }
      if(!ok){ $(errId).textContent=r.msg; mark(els,errId,holder); errs.push({id:anchor,msg:r.msg,step:r.step}); }
    });
    return errs;
  }
  function showErrors(form,errs){
    var s=form.querySelector(".errsummary"), ul=s.querySelector("ul");
    errs.forEach(function(e){ var li=document.createElement("li"), a=document.createElement("a"); a.href="#"+e.id; a.textContent=e.msg;
      a.addEventListener("click",function(ev){ ev.preventDefault(); var t=$(e.id); t.focus(); t.scrollIntoView({block:"center"}); });
      li.appendChild(a); ul.appendChild(li); });
    s.classList.add("show"); s.focus(); s.scrollIntoView({block:"center"});
  }
  function confirmation(form,title,paras,rows){
    var box=form.querySelector(".success"); box.innerHTML="";
    var h=document.createElement("h3"); h.textContent=title; box.appendChild(h);
    paras.forEach(function(t){ var p=document.createElement("p"); p.textContent=t; box.appendChild(p); });
    if(rows){ var dl=document.createElement("dl"); dl.className="dl"; rows.forEach(function(r){ var a=document.createElement("dt"), b=document.createElement("dd"); a.textContent=r[0]; b.textContent=r[1]; dl.appendChild(a); dl.appendChild(b); }); box.appendChild(dl); }
    var a=document.createElement("a"); a.className="btn ghost"; a.href=T.homeHref; a.textContent=T.backHome; box.appendChild(a);
    [].slice.call(form.children).forEach(function(c){ if(c!==box) c.hidden=true; });
    box.classList.add("show"); box.setAttribute("role","status"); form.scrollIntoView({block:"start"}); box.setAttribute("tabindex","-1"); box.focus();
  }
  function busy(form,btn,msg,on){ var s=form.querySelector(".busy"); btn.disabled=on; s.textContent=on?msg:""; if(on){btn.dataset.t=btn.textContent; btn.textContent=msg;} else if(btn.dataset.t){btn.textContent=btn.dataset.t;} }
  return {$:$,money:money,digits:digits,checked:checked,ne:ne,emailOk:emailOk,F:F,G:G,C:C,radioIds:radioIds,fillCountries:fillCountries,clearErrors:clearErrors,validate:validate,showErrors:showErrors,confirmation:confirmation,busy:busy};
})();
