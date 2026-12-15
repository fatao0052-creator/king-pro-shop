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

// Wan2.2 video studio
document.querySelector('[data-open="video"]')?.addEventListener("click",()=>document.getElementById("videoStudio")?.scrollIntoView({behavior:"smooth"}));

function readImageAsDataUrl(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result));
    reader.onerror=()=>reject(new Error("Impossible de lire cette image."));
    reader.readAsDataURL(file);
  });
}

function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms));}

async function followVideoJob(eventId){
  for(let attempt=0;attempt<15;attempt++){
    await wait(12000);
    const result=await request("/api/video?eventId="+encodeURIComponent(eventId));
    if(result.status==="complete"){
      const player=$("generatedVideo");
      player.src=result.url;
      player.hidden=false;
      player.load();
      $("videoStatus").textContent=result.message||"Vidéo prête. Tu peux la regarder.";
      $("generateVideo").disabled=false;
      $("generateVideo").textContent="Générer une autre vidéo →";
      return;
    }
    $("videoStatus").textContent="Génération en cours… ("+(attempt+1)+"/15). Cela peut prendre plusieurs minutes.";
  }
  $("videoStatus").textContent="La génération prend plus de temps que prévu. Réessaie de vérifier dans quelques instants.";
  $("generateVideo").disabled=false;
  $("generateVideo").textContent="Réessayer";
}

$("videoForm")?.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!current){notify("Connecte-toi avec Google pour générer une vidéo.");$("login").click();return;}
  const prompt=$("videoPrompt").value.trim();
  const file=$("videoImage").files?.[0];
  if(!prompt){notify("Écris une description de ta vidéo.");return;}
  if(file&&file.size>3*1024*1024){notify("Choisis une image de moins de 3 Mo.");return;}
  const button=$("generateVideo");
  button.disabled=true;
  button.textContent="Envoi de la demande…";
  $("videoStatus").textContent="Connexion au générateur Wan2.2…";
  $("generatedVideo").hidden=true;
  $("generatedVideo").removeAttribute("src");
  try{
    const image=file?await readImageAsDataUrl(file):null;
    const started=await request("/api/video",{prompt,image});
    $("videoStatus").textContent="Demande acceptée. Le générateur prépare ta vidéo…";
    button.textContent="Génération en cours…";
    await followVideoJob(started.eventId);
  }catch(error){
    $("videoStatus").textContent=error.message||"La génération a échoué.";
    button.disabled=false;
    button.textContent="Réessayer";
  }
});
