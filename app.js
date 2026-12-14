const CLIENT_ID="861571698166-k8q95cdms8jtd1ihns6vm088l9fe5erj.apps.googleusercontent.com";
const TERMS_VERSION="2026-12-14";
let current=null, googleButtonReady=false;
const $=id=>document.getElementById(id);
function notify(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),3000)}
async function request(path,body){const r=await fetch(path,{method:body?"POST":"GET",headers:body?{"Content-Type":"application/json"}:{},credentials:"same-origin",body:body?JSON.stringify(body):undefined});const d=await r.json().catch(()=>({error:"Réponse serveur invalide"}));if(!r.ok)throw Error(d.error||"Erreur");return d}
function account(u){current=u;$("login").hidden=!!u;$("logout").hidden=!u;$("accountText").textContent=u?u.email:"Non connecté";$("credits").textContent=(u?.credits||0)+" crédits";$("creditCount").textContent=u?String(u.credits||0):"—";$("admin").hidden=!u?.isAdmin;if(u?.isAdmin)$("adminEmail").textContent=u.email;$("signupPanel").hidden=!!u}
function message(t,who){const d=document.createElement("div");d.className="bubble "+who;d.textContent=t;$("messages").append(d);$("messages").scrollTop=$("messages").scrollHeight}
function initGoogle(){if(!window.google?.accounts?.id)return;google.accounts.id.initialize({client_id:CLIENT_ID,callback:async x=>{try{if(!$("acceptTerms").checked)throw Error("Accepte d'abord les conditions.");const d=await request("/api/auth/google",{credential:x.credential,acceptedTerms:true,termsVersion:TERMS_VERSION});account(d.user);$("messages").innerHTML="";message("Bonjour ! Je suis King.Chat. Que souhaites-tu créer ?","bot");notify("Compte connecté avec succès.")}catch(e){notify(e.message)}}});google.accounts.id.renderButton($("googleButton"),{type:"standard",theme:"filled_black",size:"large",shape:"pill",text:"continue_with",width:260,locale:"fr"});googleButtonReady=true}
window.addEventListener("load",()=>{initGoogle();request("/api/auth/me").then(d=>account(d.user)).catch(()=>account(null))});
$("login").onclick=()=>{$("signupPanel").hidden=false;$("signupPanel").scrollIntoView({behavior:"smooth",block:"center"})};
$("acceptTerms").onchange=e=>{$("googleButtonWrap").hidden=!e.target.checked;if(e.target.checked&&!googleButtonReady)initGoogle()};
$("logout").onclick=async()=>{try{await request("/api/auth/logout",{});account(null);notify("Déconnecté.")}catch(e){notify(e.message)}};
$("start").onclick=()=>{if(!current){$("login").click();return}$("chat").scrollIntoView({behavior:"smooth"})};
document.querySelector('[data-open="chat"]').onclick=()=>$("chat").scrollIntoView({behavior:"smooth"});
$("chatForm").onsubmit=async e=>{e.preventDefault();if(!current){notify("Connecte-toi avec Google.");$("login").click();return}const v=$("prompt").value.trim();if(!v)return;$("prompt").value="";message(v,"user");try{const d=await request("/api/chat",{message:v});message(d.reply,"bot");if(d.credits!==undefined){current.credits=d.credits;account(current)}}catch(err){message(err.message,"bot")}};
$("year").textContent=new Date().getFullYear();