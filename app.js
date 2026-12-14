const CLIENT_ID="861571698166-k8q95cdms8jtd1ihns6vm088l9fe5erj.apps.googleusercontent.com";
let current=null, chats=[], activeChatId=null, sending=false, googleInitialized=false;
const $=id=>document.getElementById(id);
function notify(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),3000)}
async function request(path,body){const r=await fetch(path,{method:body?"POST":"GET",headers:body?{"Content-Type":"application/json"}:{},credentials:"same-origin",body:body?JSON.stringify(body):undefined});const d=await r.json().catch(()=>({error:"Réponse serveur invalide"}));if(!r.ok)throw Error(d.error||"Erreur");return d}
function account(u){current=u;$("login").hidden=!!u;$("logout").hidden=!u;$("accountText").textContent=u?u.email:"Non connecté";const credits=(u?.credits||0)+" crédits";$("credits").textContent=credits;$("creditCount").textContent=credits;$("profileName").textContent=u?.name||"Visiteur";$("profileEmail").textContent=u?.email||"Connecte-toi avec Google pour afficher ton compte.";$("profileCredits").textContent=credits;$("admin").hidden=!u?.isAdmin;if(u?.isAdmin)$("adminEmail").textContent=u.email}
function saveChats(){try{localStorage.setItem("kingchat_history",JSON.stringify(chats.slice(0,30)))}catch(e){}}
function loadChats(){try{const x=JSON.parse(localStorage.getItem("kingchat_history")||"[]");chats=Array.isArray(x)?x:[]}catch(e){chats=[]}renderHistory()}
function renderHistory(){const box=$("chatHistory");box.innerHTML="";chats.forEach(c=>{const b=document.createElement("button");b.className="history-item"+(c.id===activeChatId?" active":"");b.textContent=c.title||"Nouvelle discussion";b.title=b.textContent;b.onclick=()=>openChat(c.id);box.append(b)})}
function newChat(){const c={id:String(Date.now())+Math.random().toString(16).slice(2),title:"Nouvelle discussion",messages:[]};chats.unshift(c);activeChatId=c.id;saveChats();renderHistory();renderMessages();$("prompt").focus()}
function activeChat(){return chats.find(c=>c.id===activeChatId)}
function openChat(id){activeChatId=id;renderHistory();renderMessages()}
function renderMessages(){const box=$("messages"),c=activeChat();box.innerHTML="";if(!c||!c.messages.length){box.innerHTML='<div class="welcome"><div class="welcome-mark">✦</div><h2>Que souhaites-tu créer aujourd’hui ?</h2><p>Pose une question, imagine une vidéo ou demande de l’aide pour ton projet.</p><div class="suggestions"><button type="button" data-prompt="Aide-moi à trouver une idée de vidéo drôle.">💡 Idée de vidéo</button><button type="button" data-prompt="Écris un scénario court pour TikTok.">🎬 Scénario TikTok</button><button type="button" data-prompt="Explique-moi comment créer un site web.">💻 Aide informatique</button></div></div>';return}c.messages.forEach(m=>{const d=document.createElement("div");d.className="bubble "+m.role;d.textContent=m.text;box.append(d)});box.scrollTop=box.scrollHeight}
function addMessage(text,role){let c=activeChat();if(!c){newChat();c=activeChat()}c.messages.push({role,text});if(c.title==="Nouvelle discussion"&&role==="user")c.title=text.slice(0,42)+(text.length>42?"…":"");saveChats();renderHistory();renderMessages()}
function initGoogle(){
  if(googleInitialized||!window.google?.accounts?.id)return;
  googleInitialized=true;
  google.accounts.id.initialize({client_id:CLIENT_ID,auto_select:false,callback:async x=>{
    try{
      const d=await request("/api/auth/google",{credential:x.credential});
      account(d.user);notify("Connexion réussie.");if(!chats.length)newChat();
    }catch(e){notify(e.message)}
  }});
  const googleButton=$("googleButton");
  if(googleButton){
    google.accounts.id.renderButton(googleButton,{type:"standard",theme:"filled_black",size:"large",text:"continue_with",shape:"pill",logo_alignment:"left",width:220});
    googleButton.hidden=false;
    $("login").hidden=true;
  }
}
function goTo(id){const target=$(id);if(target)target.scrollIntoView({behavior:"smooth",block:"start"})}
window.addEventListener("google-gsi-ready",initGoogle);window.addEventListener("load",()=>{loadChats();initGoogle();request("/api/auth/me").then(d=>account(d.user)).catch(()=>account(null));$("year").textContent=new Date().getFullYear()});
$("login").onclick=()=>{initGoogle();if(!window.google?.accounts?.id){notify("Google ne s'est pas encore chargé. Réessaie dans quelques secondes.");return}google.accounts.id.prompt()};
$("logout").onclick=async()=>{try{await request("/api/auth/logout",{});if(window.google?.accounts?.id)google.accounts.id.disableAutoSelect();account(null);notify("Déconnecté.")}catch(e){notify(e.message)}};
function goChat(){if(!current){notify("Connecte-toi avec Google pour utiliser King.Chat.");$("login").click();return}goTo("chat");$("prompt").focus()}
$("start").onclick=goChat;
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{const target=b.dataset.go;if(target==="chat")goChat();else goTo(target)}));
document.querySelectorAll('.topnav a[href^="#"]').forEach(a=>a.addEventListener("click",e=>{const id=a.getAttribute("href").slice(1);if(id==="chat"&&!current){e.preventDefault();$("login").click();return}}));
$("newChat").onclick=()=>{if(!current){notify("Connecte-toi pour démarrer une discussion.");$("login").click();return}newChat()};
$("messages").addEventListener("click",e=>{const b=e.target.closest("[data-prompt]");if(b){$("prompt").value=b.dataset.prompt;$("prompt").focus()}});
$("prompt").addEventListener("input",()=>{$("prompt").style.height="auto";$("prompt").style.height=Math.min($("prompt").scrollHeight,150)+"px"});
$("prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit()}});
$("chatForm").onsubmit=async e=>{e.preventDefault();if(sending)return;if(!current){notify("Connecte-toi avec Google pour discuter.");$("login").click();return}const v=$("prompt").value.trim();if(!v)return;if(!activeChat())newChat();$("prompt").value="";$("prompt").style.height="auto";addMessage(v,"user");sending=true;const btn=document.querySelector(".send-button");btn.disabled=true;const wait=document.createElement("div");wait.className="bubble bot thinking-bubble";const thinkingLogo=document.createElement("span");thinkingLogo.className="thinking-logo";thinkingLogo.textContent="✦";thinkingLogo.setAttribute("aria-hidden","true");const thinkingText=document.createElement("span");thinkingText.textContent="King.Chat réfléchit…";wait.append(thinkingLogo,thinkingText);$("messages").append(wait);$("messages").scrollTop=$("messages").scrollHeight;try{const c=activeChat();const history=(c?.messages||[]).slice(0,-1).slice(-12).filter(m=>m.role==="user"||m.role==="bot").map(m=>({role:m.role==="bot"?"model":"user",text:m.text}));const d=await request("/api/chat",{message:v,history,instructions:localStorage.getItem("kingchat_instructions")||""});wait.remove();addMessage(d.reply||"Je n’ai pas reçu de réponse.","bot");if(d.credits!==undefined){current.credits=d.credits;account(current)}}catch(err){wait.remove();addMessage("Une erreur est survenue : "+err.message,"bot")}finally{sending=false;btn.disabled=false;$("prompt").focus()}};

function loadVideoVotes(){
  let votes={};try{votes=JSON.parse(localStorage.getItem("king_video_votes")||"{}")||{}}catch(e){}
  document.querySelectorAll("[data-vote]").forEach(b=>{
    const key=b.dataset.vote,choice=votes[key];
    if(choice===b.dataset.value)b.classList.add("selected");
    const status=$("vote-"+key);
    if(status&&choice)status.textContent=choice==="like"?"Tu as aimé cet exemple.":"Tu n’as pas aimé cet exemple.";
  });
}
document.querySelectorAll("[data-vote]").forEach(b=>b.addEventListener("click",()=>{
  const key=b.dataset.vote,value=b.dataset.value;
  let votes={};try{votes=JSON.parse(localStorage.getItem("king_video_votes")||"{}")||{}}catch(e){}
  votes[key]=value;try{localStorage.setItem("king_video_votes",JSON.stringify(votes))}catch(e){}
  document.querySelectorAll('[data-vote="'+key+'"]').forEach(x=>x.classList.toggle("selected",x.dataset.value===value));
  const status=$("vote-"+key);if(status)status.textContent=value==="like"?"Tu as aimé cet exemple.":"Tu n’as pas aimé cet exemple.";
}));
loadVideoVotes();

const instructionsBox=$("chatInstructions");if(instructionsBox){instructionsBox.value=localStorage.getItem("kingchat_instructions")||"";$("saveInstructions").onclick=()=>{localStorage.setItem("kingchat_instructions",instructionsBox.value.trim());$("instructionsStatus").textContent="Préférences enregistrées sur cet appareil.";notify("Préférences King.Chat enregistrées.")}}
document.querySelectorAll("[data-copy-prompt]").forEach(b=>b.addEventListener("click",()=>{const p=b.dataset.copyPrompt;try{navigator.clipboard.writeText(p);notify("Prompt copié.")}catch{const t=document.createElement("textarea");t.value=p;document.body.append(t);t.select();document.execCommand("copy");t.remove();notify("Prompt copié.")}}));

let generatedImageUrl=null;
const imageForm=$("imageForm");
if(imageForm){
  imageForm.addEventListener("submit",async e=>{
    e.preventDefault();
    if(!current){notify("Connecte-toi avec Google pour créer une image.");$("login").click();return}
    const prompt=$("imagePrompt").value.trim();
    if(!prompt)return;
    const button=$("generateImage"),status=$("imageStatus");
    button.disabled=true;status.textContent="King Pro Shop prépare ton image…";
    try{
      const response=await fetch("/api/generate-image",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({prompt})});
      if(!response.ok){const data=await response.json().catch(()=>({}));throw Error(data.error||"La génération a échoué.")}
      const blob=await response.blob();
      if(generatedImageUrl)URL.revokeObjectURL(generatedImageUrl);
      generatedImageUrl=URL.createObjectURL(blob);
      $("generatedImage").src=generatedImageUrl;
      $("downloadImage").href=generatedImageUrl;
      $("imageResult").hidden=false;
      status.textContent="Image prête. Tu peux l’ouvrir ou la télécharger.";
    }catch(error){status.textContent=error.message;notify(error.message)}
    finally{button.disabled=false}
  });
}

/* Bibliothèque de vidéos ouvertes : les crédits et licences restent visibles. */
const libraryCategory=$("libraryCategory");
const libraryGrid=$("libraryGrid");
const libraryStatus=$("libraryStatus");
async function loadVideoLibrary(){
  if(!libraryGrid||!libraryCategory||!libraryStatus)return;
  const button=$("loadLibrary");
  if(button)button.disabled=true;
  libraryStatus.textContent="Recherche des vidéos et vérification des licences…";
  libraryGrid.replaceChildren();
  try{
    const data=await request("/api/video-library?category="+encodeURIComponent(libraryCategory.value));
    if(!data.items?.length){
      libraryStatus.textContent="Aucune vidéo correspondant à cette catégorie et aux licences acceptées pour le moment. Essaie une autre catégorie.";
      return;
    }
    libraryStatus.textContent=data.items.length+" extrait(s) trouvé(s). Les fichiers restent hébergés par leur source.";
    data.items.forEach(item=>{
      const card=document.createElement("article");card.className="library-card";
      const player=document.createElement("video");player.controls=true;player.playsInline=true;player.preload="none";player.src=item.url;
      player.setAttribute("aria-label","Aperçu vidéo : "+item.title);
      const body=document.createElement("div");body.className="library-card-info";
      const title=document.createElement("h3");title.textContent=item.title;
      const author=document.createElement("p");author.textContent="Auteur : "+item.author;
      const license=document.createElement("p");license.textContent="Licence : "+item.license;
      const links=document.createElement("div");links.className="library-links";
      const source=document.createElement("a");source.href=item.source;source.target="_blank";source.rel="noopener noreferrer";source.textContent="Voir la source et les conditions";
      const licenseLink=document.createElement("a");licenseLink.href=item.licenseUrl;licenseLink.target="_blank";licenseLink.rel="noopener noreferrer";licenseLink.textContent="Lire la licence";
      const use=document.createElement("button");use.type="button";use.textContent="Préparer un projet avec cet extrait";
      use.addEventListener("click",()=>{
        const promptBox=$("prompt");
        const message="Aide-moi à préparer un montage vidéo à partir de cet extrait libre, en respectant sa licence. Titre : "+item.title+". Auteur : "+item.author+". Licence : "+item.license+". Source : "+item.source+". Propose un scénario et un plan de montage, sans prétendre avoir monté ou exporté la vidéo.";
        if(!current){notify("Connecte-toi pour préparer ton projet.");$("login").click();return}
        goTo("chat");if(!activeChat())newChat();promptBox.value=message;promptBox.focus();
      });
      links.append(source,licenseLink);
      body.append(title,author,license,links,use);
      card.append(player,body);libraryGrid.append(card);
    });
  }catch(error){libraryStatus.textContent=error.message||"Impossible de charger la bibliothèque."}
  finally{if(button)button.disabled=false}
}
if($("loadLibrary"))$("loadLibrary").addEventListener("click",loadVideoLibrary);
if(libraryCategory)libraryCategory.addEventListener("change",loadVideoLibrary);
if(libraryGrid)loadVideoLibrary();
