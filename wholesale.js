(function(){
  var N=window.FN, T=window.T, $=N.$, form=$("wform"); if(!form) return;
  var rules=[
    N.F(0,"w-company",N.ne), N.F(0,"w-name",N.ne), N.F(0,"w-email",N.emailOk),
    N.F(0,"w-interest",function(v){return !!v;}), N.F(0,"w-msg",N.ne)
  ];
  form.addEventListener("submit",function(ev){
    ev.preventDefault();
    var errs=N.validate(form,rules,0); if(errs.length){ N.showErrors(form,errs); return; }
    var email=$("w-email").value.trim(), name=$("w-name").value.trim(), b=form.querySelector("button[type=submit]");
    N.busy(form,b,T.sending,true);
    setTimeout(function(){ N.confirmation(form,T.thanks(name.split(" ")[0]),[T.thanksMsg(email)],null); },900);
  });
})();
