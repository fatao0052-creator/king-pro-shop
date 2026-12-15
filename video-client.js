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
      <div class="flow-topline">
        <div class="flow-brand"><span class="flow-mark">✦</span><div><strong>KING PRO SHOP</strong><small>STUDIO VIDÉO</small></div></div>
        <span class="flow-private">ESPACE PRIVÉ · BÊTA</span>
      </div>
      <div class="flow-layout">
        <aside class="flow-tools">
          <div class="flow-side-title">CRÉATION</div>
          <div class="flow-tool active"><span>▣</span><div><b>Texte vers vidéo</b><small>Créer depuis une idée</small></div></div>
          <div class="flow-tool muted-tool"><span>▧</span><div><b>Image vers vidéo</b><small>Bientôt disponible</small></div></div>
          <div class="flow-side-title flow-settings-title">PARAMÈTRES</div>
          <div class="flow-setting"><small>MOTEUR VIDÉO</small><b>Connecté</b></div>
          <div class="flow-setting"><small>FORMAT</small><b>Portrait · 9:16</b></div>
          <div class="flow-setting"><small>DURÉE</small><b>5 secondes</b></div>
          <div class="flow-setting"><small>QUALITÉ</small><b>480p · Aperçu</b></div>
          <p class="flow-note">Les réglages sont fixés pour ce premier essai.</p>
        </aside>
        <div class="flow-workspace">
          <div class="flow-canvas">
            <div class="flow-canvas-glow"></div>
            <div class="flow-placeholder"><div class="flow-play">✦</div><b>Ton idée prend vie ici</b><p>Écris une description en bas pour créer ta première vidéo.</p><span>APERÇU VIDÉO · 9:16</span></div>
          </div>
          <div class="flow-composer">
            <div class="flow-composer-head"><div><small>TON PROMPT</small><b>Décris la scène que tu imagines</b></div><span>FRANÇAIS ACCEPTÉ</span></div>
            <textarea id="magicVideoPrompt" maxlength="1800" rows="4" placeholder="Ex. Un petit robot bleu marche dans une ville futuriste au coucher du soleil, caméra fluide, lumière cinématographique…"></textarea>
            <div class="flow-composer-foot"><span>5 s · 9:16 · 480p · sans audio</span><button id="magicVideoCreate" type="button"><span>✦</span> Générer la vidéo</button></div>
          </div>
          <div class="flow-status-row"><p id="magicVideoStatus" class="magic-video-status" role="status">Prêt à créer. La génération peut utiliser les crédits disponibles de ton espace vidéo.</p></div>
          <div id="magicVideoResult" class="magic-video-result"></div>
        </div>
      </div>
    `;
    grid.insertAdjacentElement("beforebegin",panel);
    const btn=$("magicVideoCreate"),status=$("magicVideoStatus"),result=$("magicVideoResult");
    const showError=message=>{status.textContent=message;status.className="magic-video-status error"};
    btn.addEventListener("click",async()=>{
      const prompt=$("magicVideoPrompt").value.trim();
      if(prompt.length<5){showError("Écris une description d'au moins 5 caractères.");return}
      if(!window.confirm("La génération peut utiliser les crédits disponibles de ton espace vidéo. Continuer ?"))return;
      btn.disabled=true;status.className="magic-video-status";status.textContent="Préparation de ta vidéo…";result.replaceChildren();
      try{
        const create=await fetch("/api/video/create",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({prompt})});
        const created=await create.json().catch(()=>({}));
        if(!create.ok)throw new Error(created.error||"La demande vidéo a échoué.");
        status.textContent="Demande acceptée. Ton studio prépare la vidéo…";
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
            const placeholder=panel.querySelector(".flow-placeholder");if(placeholder)placeholder.hidden=true;
          }else if(data.status==="error"||data.status==="canceled"){
            throw new Error(data.error||"La génération a échoué ou a été annulée.");
          }else{status.textContent="Génération en cours : "+data.status+"…";}
        }
        if(!finished)status.textContent="La génération prend plus de temps que prévu. Vérifie plus tard depuis Magic Hour.";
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