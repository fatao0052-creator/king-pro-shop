(()=>{
  const $=id=>document.getElementById(id);
  const mount=()=>{
    const section=$("video");
    if(!section||$("magicVideoPanel"))return;
    const grid=section.querySelector(".model-grid");
    if(!grid)return;
    const panel=document.createElement("section");
    panel.id="magicVideoPanel";
    panel.className="magic-video-panel";
    panel.innerHTML=`
      <div class="magic-video-heading"><div><small class="eyebrow">GÉNÉRATION CONNECTÉE</small><h3>Créer une vidéo avec Magic Hour</h3><p>Essai administrateur · portrait 9:16 · 5 secondes · 480p · sans audio.</p></div><span class="magic-video-tag">BÊTA PRIVÉE</span></div>
      <label for="magicVideoPrompt">Décris la vidéo que tu souhaites créer</label>
      <textarea id="magicVideoPrompt" maxlength="1800" rows="4" placeholder="Ex. Un petit robot bleu marche dans une ville futuriste au coucher du soleil…"></textarea>
      <div class="magic-video-actions"><button id="magicVideoCreate" type="button">Générer une vidéo</button><span id="magicVideoCost">La demande peut consommer les crédits de ton compte Magic Hour.</span></div>
      <p id="magicVideoStatus" class="magic-video-status" role="status">Aucune génération lancée.</p>
      <div id="magicVideoResult" class="magic-video-result"></div>
    `;
    grid.insertAdjacentElement("beforebegin",panel);
    const btn=$("magicVideoCreate"),status=$("magicVideoStatus"),result=$("magicVideoResult");
    const showError=message=>{status.textContent=message;status.className="magic-video-status error"};
    btn.addEventListener("click",async()=>{
      const prompt=$("magicVideoPrompt").value.trim();
      if(prompt.length<5){showError("Écris une description d'au moins 5 caractères.");return}
      if(!window.confirm("La génération peut consommer les crédits Magic Hour de ton compte. Continuer ?"))return;
      btn.disabled=true;status.className="magic-video-status";status.textContent="Envoi de la demande à Magic Hour…";result.replaceChildren();
      try{
        const create=await fetch("/api/video/create",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({prompt})});
        const created=await create.json().catch(()=>({}));
        if(!create.ok)throw new Error(created.error||"La demande vidéo a échoué.");
        status.textContent="Demande acceptée. Magic Hour prépare la vidéo…";
        if(created.creditsCharged!==null&&created.creditsCharged!==undefined)status.textContent+=" Crédits estimés : "+created.creditsCharged+".";
        let finished=false;
        for(let attempt=0;attempt<90&&!finished;attempt++){
          await new Promise(resolve=>setTimeout(resolve,10000));
          const check=await fetch("/api/video/status",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({projectToken:created.projectToken})});
          const data=await check.json().catch(()=>({}));
          if(!check.ok)throw new Error(data.error||"Impossible de vérifier la génération.");
          if(data.status==="complete"&&data.videoUrl){
            const video=document.createElement("video");video.controls=true;video.playsInline=true;video.src=data.videoUrl;
            const link=document.createElement("a");link.href=data.videoUrl;link.target="_blank";link.rel="noopener";link.textContent="Ouvrir la vidéo";
            result.append(video,link);status.textContent="Vidéo terminée ! Le lien de lecture peut expirer : enregistre ton résultat.";finished=true;
          }else if(data.status==="error"||data.status==="canceled"){
            throw new Error(data.error||"La génération a échoué ou a été annulée.");
          }else{
            status.textContent="Génération en cours : "+data.status+"…";
          }
        }
        if(!finished)status.textContent="La génération prend plus de temps que prévu. Réessaie de vérifier plus tard depuis Magic Hour.";
      }catch(error){showError(error.message)}
      finally{btn.disabled=false}
    });
    const syncAccess=()=>{
      const isAdmin=!!$("admin")&&!$("admin").hidden;
      panel.hidden=!isAdmin;
      if(!isAdmin)status.textContent="Connecte-toi avec le compte administrateur pour accéder à cet essai privé.";
      else if(status.textContent.startsWith("Connecte-toi"))status.textContent="Accès administrateur confirmé. Aucune vidéo n'a encore été générée.";
    };
    const adminPanel=$("admin");
    if(adminPanel&&window.MutationObserver)new MutationObserver(syncAccess).observe(adminPanel,{attributes:true,attributeFilter:["hidden"]});
    syncAccess();
  };
  window.addEventListener("load",mount);
})();