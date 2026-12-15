(()=>{
  const $=id=>document.getElementById(id);
  const templates=[
    ["Sketch comique 3D","Une scène comique en animation 3D avec deux personnages expressifs, dialogues naturels en français et une chute surprenante."],
    ["Chat aventurier","Un chat courageux explore une ville miniature, animation 3D détaillée, caméra cinématographique."],
    ["Fruit parlant","Un fruit anthropomorphe raconte une blague dans un marché coloré, animation 3D amusante."],
    ["Publicité produit","Une publicité dynamique et élégante pour présenter [PRODUIT], gros plans, lumière studio et texte visuel soigné."],
    ["Robot futuriste","Un petit robot sympathique découvre une ville futuriste au coucher du soleil."],
    ["Conte africain","Une courte scène inspirée d'un conte africain, village chaleureux, couleurs riches et personnages attachants."],
    ["École rigolote","Une scène humoristique dans une salle de classe, personnages animés, dialogue français et fin inattendue."],
    ["Cuisine magique","Un chef prépare un plat dans une cuisine magique, ingrédients qui dansent, animation 3D."],
    ["Voyage spatial","Un astronaute observe une planète colorée depuis une station spatiale, ambiance épique."],
    ["Nature paisible","Un paysage de montagne paisible au lever du soleil, brume légère et mouvement de caméra lent."],
    ["Danse cartoon","Deux personnages cartoon exécutent une danse joyeuse dans un décor lumineux."],
    ["Mini documentaire","Une présentation visuelle captivante de [SUJET], plans variés et narration visuelle claire."],
    ["Voiture futuriste","Une voiture futuriste traverse une ville illuminée la nuit, reflets et caméra fluide."],
    ["Animal mignon","Un bébé animal découvre un jardin fleuri, mouvements doux et ambiance chaleureuse."],
    ["Héros miniature","Un minuscule héros aide ses amis dans un monde géant, aventure familiale en 3D."],
    ["Magie et étoiles","Un personnage lance un sort lumineux sous un ciel étoilé, particules scintillantes."],
    ["Sport cartoon","Un match sportif amusant entre personnages cartoon, mouvements dynamiques et public enthousiaste."],
    ["Mode créative","Une présentation mode élégante avec transitions douces, éclairage professionnel et décor moderne."],
    ["Présentation boutique","Une vidéo de présentation de [BOUTIQUE], produits bien visibles, ambiance accueillante."],
    ["Leçon rapide","Une explication visuelle simple de [SUJET], étapes illustrées et rythme clair."],
    ["Monde sous-marin","Des poissons colorés nagent dans un récif corallien lumineux, caméra flottante."],
    ["Jungle mystérieuse","Un explorateur traverse une jungle luxuriante, rayons de soleil et ambiance d'aventure."],
    ["Ville miniature","Une ville miniature animée s'éveille au petit matin, véhicules et habitants en mouvement."],
    ["Anniversaire","Une fête d'anniversaire joyeuse avec décorations colorées, gâteau et confettis."],
    ["Avant / après","Une transformation visuelle de [OBJET OU LIEU], transition fluide entre les deux états."],
    ["Personnage héroïque","Un personnage original se tient face à un vaste paysage, cape au vent, ton inspirant."],
    ["Bande-annonce","Une bande-annonce courte pour [HISTOIRE], plans cinématographiques et suspense léger."],
    ["Animation papier","Une animation en papier découpé raconte une petite histoire poétique."],
    ["Stop motion","Une séquence stop motion de petits objets qui s'assemblent pour former [OBJET]."],
    ["Publicité restaurant","Une vidéo appétissante pour [RESTAURANT], plats présentés en gros plans et ambiance conviviale."],
    ["Conseil motivation","Une scène inspirante illustrant la persévérance, lumière du matin et ton positif."],
    ["Paysage tropical","Une plage tropicale avec palmiers, vagues douces et lumière dorée."],
    ["Météo animée","Une présentation animée et claire de la météo de [VILLE], icônes visuelles et transitions."],
    ["Mascotte de marque","Une mascotte originale présente [MARQUE] dans un décor moderne et coloré."],
    ["Histoire drôle","Un personnage comprend une consigne de travers et provoque une situation comique sans danger."],
    ["Chambre futuriste","Une chambre moderne se transforme en espace futuriste grâce à une transition magique."],
    ["Fleurs en croissance","Des fleurs s'épanouissent en accéléré dans un jardin lumineux, style poétique."],
    ["Marché animé","Un marché animé et coloré, vendeurs souriants et vie quotidienne chaleureuse."],
    ["Petit détective","Un jeune détective résout une énigme amusante en observant des indices dans une pièce."],
    ["Voyage en train","Un train traverse de beaux paysages, vue cinématographique depuis la fenêtre."],
    ["Création artistique","Des couleurs et formes abstraites se mélangent pour former une œuvre visuelle élégante."],
    ["Tutoriel bricolage","Une démonstration visuelle simple pour fabriquer [OBJET] avec des étapes clairement montrées."],
    ["Espace gaming","Un décor de jeu vidéo fantastique avec portail lumineux et environnement imaginaire."],
    ["Histoire de l'amitié","Deux amis s'entraident pour réussir une petite mission, ambiance positive."],
    ["Noël féerique","Un village festif illuminé, neige légère et décor chaleureux."],
    ["Fête culturelle","Une célébration culturelle joyeuse avec costumes colorés, danse et ambiance respectueuse."],
    ["Produit en rotation","[PRODUIT] présenté en rotation lente sur un fond studio propre et lumineux."],
    ["Personnage en argile","Un personnage en pâte à modeler vit une aventure amusante en stop motion."],
    ["Voyage dans le temps","Une horloge fantastique ouvre une fenêtre sur une époque imaginaire, transition cinématographique."],
    ["Final spectaculaire","Une conclusion visuelle spectaculaire avec lumière, mouvement de caméra et fondu élégant."]
  ];
  const mount=()=>{
    const section=$("video");
    if(!section||$("magicVideoPanel"))return;
    const grid=section.querySelector(".model-grid");
    if(!grid)return;
    const panel=document.createElement("section");
    panel.id="magicVideoPanel";panel.className="magic-video-panel";
    panel.innerHTML=`
      <div class="flow-topline"><div class="flow-brand"><span class="flow-mark">✦</span><div><strong>KING PRO SHOP</strong><small>STUDIO VIDÉO</small></div></div><span class="flow-private">BIBLIOTHÈQUE · 50 MODÈLES</span></div>
      <div class="flow-layout">
        <aside class="flow-tools">
          <div class="flow-side-title">CRÉATION</div>
          <div class="flow-tool active"><span>▣</span><div><b>Texte vers vidéo</b><small>Créer depuis une idée</small></div></div>
          <div class="flow-tool muted-tool"><span>▧</span><div><b>Image vers vidéo</b><small>À connecter</small></div></div>
          <div class="flow-side-title flow-settings-title">PARAMÈTRES</div>
          <label class="flow-select-label" for="videoFormat">FORMAT</label><select id="videoFormat"><option value="9:16">Vertical · 9:16</option><option value="1:1">Carré · 1:1</option><option value="16:9">Paysage · 16:9</option></select>
          <div class="flow-setting"><small>DURÉE ACTUELLE</small><b>5 secondes</b></div>
          <div class="flow-setting"><small>QUALITÉ ACTUELLE</small><b>480p · Aperçu</b></div>
          <p class="flow-note">Les options visibles seront transmises au moteur quand son API les prendra en charge.</p>
        </aside>
        <div class="flow-workspace">
          <div class="flow-canvas"><div class="flow-canvas-glow"></div><div class="flow-placeholder"><div class="flow-play">✦</div><b>Ton idée prend vie ici</b><p>Choisis un modèle ou écris ton propre prompt.</p><span>APERÇU VIDÉO</span></div></div>
          <div class="flow-composer"><div class="flow-composer-head"><div><small>TON PROMPT</small><b>Décris la scène que tu imagines</b></div><span>FRANÇAIS ACCEPTÉ</span></div>
          <textarea id="magicVideoPrompt" maxlength="1800" rows="4" placeholder="Écris ton prompt ou choisis un modèle ci-dessous…"></textarea>
          <div class="flow-composer-foot"><span id="videoSettingsSummary">5 s · 9:16 · 480p</span><button id="magicVideoCreate" type="button">✦ Générer la vidéo</button></div></div>
          <div class="flow-progress" id="magicVideoProgress" hidden><div class="flow-progress-head"><b>Génération en cours</b><strong id="magicVideoPercent">0 %</strong></div><div class="flow-progress-track"><span id="magicVideoProgressBar"></span></div><small>Progression indicative : le moteur ne fournit pas encore de pourcentage réel.</small></div>
          <p id="magicVideoStatus" class="magic-video-status" role="status">Prêt à créer. Choisis un modèle ou écris ton prompt.</p><div id="magicVideoResult" class="magic-video-result"></div>
        </div>
      </div>
      <div class="flow-library"><div class="flow-library-heading"><div><small>À TOI DE CRÉER</small><h3>50 styles de vidéos animées</h3><p>Choisis un style animé : son scénario sera préparé automatiquement dans le studio.</p></div><span>50 IDÉES</span></div><div class="flow-template-grid" id="flowTemplateGrid"></div></div>
    `;
    grid.insertAdjacentElement("beforebegin",panel);
    const promptBox=$("magicVideoPrompt"),status=$("magicVideoStatus"),result=$("magicVideoResult"),btn=$("magicVideoCreate");
    const templateGrid=$("flowTemplateGrid");
    templates.forEach(([title,prompt],i)=>{
      const card=document.createElement("article");card.className="flow-template-card";
      const number=document.createElement("span");number.className="flow-template-number";number.textContent=String(i+1).padStart(2,"0");
      const scene=document.createElement("div");scene.className="flow-scene flow-scene-"+(i%10);
      const visualSets=[
        ["🎭","😂","✨"],["🐈","🏙️","⭐"],["🍉","🍋","💬"],["📦","💎","✨"],["🤖","🌆","⚡"],
        ["🌍","🥁","🌅"],["🏫","📚","😄"],["🍲","🥕","🔥"],["🚀","🪐","🌟"],["🏔️","🌤️","🌲"]
      ];
      visualSets[i%visualSets.length].forEach((symbol,j)=>{const item=document.createElement("span");item.className="flow-scene-object object-"+j;item.textContent=symbol;scene.append(item)});
      const heading=document.createElement("h4");heading.textContent=title;
      const kind=document.createElement("span");kind.className="flow-scene-kind";kind.textContent="APERÇU ANIMÉ · STYLE "+(i%3===0?"3D":i%3===1?"CARTOON":"CINÉMA");
      const use=document.createElement("button");use.type="button";use.textContent="Choisir ce style";use.addEventListener("click",()=>{
        promptBox.value=prompt;promptBox.focus();promptBox.scrollIntoView({behavior:"smooth",block:"center"});
        status.textContent="Style « "+title+" » sélectionné. Tu peux lancer la création vidéo.";
        templateGrid.querySelectorAll("button").forEach(b=>b.classList.remove("chosen"));use.classList.add("chosen");
      });
      card.append(number,scene,heading,kind,use);templateGrid.append(card);
    });
    const showError=message=>{status.textContent=message;status.className="magic-video-status error"};
    $("videoFormat").addEventListener("change",()=>{$("videoSettingsSummary").textContent="5 s · "+$("videoFormat").value+" · 480p";});
    btn.addEventListener("click",async()=>{
      const prompt=promptBox.value.trim();
      if(prompt.length<5){showError("Écris une description d'au moins 5 caractères.");return}
      if(!window.confirm("La génération peut utiliser des crédits du service vidéo. Demande l'autorisation du responsable du compte avant de continuer. Lancer cet essai ?"))return;
      btn.disabled=true;status.className="magic-video-status";status.textContent="Préparation de ta vidéo…";result.replaceChildren();
      const progress=$("magicVideoProgress"),percent=$("magicVideoPercent"),bar=$("magicVideoProgressBar");
      progress.hidden=false;let shown=0;percent.textContent="0 %";bar.style.width="0%";
      const started=Date.now();
      const ticker=setInterval(()=>{const elapsed=(Date.now()-started)/1000;const next=Math.min(95,Math.max(shown,Math.floor(elapsed/9)+1));if(next>shown){shown=next;percent.textContent=shown+" %";bar.style.width=shown+"%"}},1000);
      try{
        const create=await fetch("/api/video/create",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({prompt,aspectRatio:$("videoFormat").value})});
        const created=await create.json().catch(()=>({}));
        if(!create.ok)throw new Error(created.error||"La demande vidéo a échoué.");
        status.textContent="Demande acceptée. Le moteur prépare la vidéo…";
        let finished=false;
        for(let attempt=0;attempt<90&&!finished;attempt++){
          await new Promise(resolve=>setTimeout(resolve,10000));
          const check=await fetch("/api/video/status",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({projectToken:created.projectToken})});
          const data=await check.json().catch(()=>({}));
          if(!check.ok)throw new Error(data.error||"Impossible de vérifier la génération.");
          if(data.status==="complete"&&data.videoUrl){
            clearInterval(ticker);shown=100;percent.textContent="100 %";bar.style.width="100%";
            const video=document.createElement("video");video.controls=true;video.playsInline=true;video.src=data.videoUrl;
            const link=document.createElement("a");link.href=data.videoUrl;link.target="_blank";link.rel="noopener";link.textContent="Ouvrir la vidéo";
            result.append(video,link);status.textContent="Vidéo terminée !";finished=true;
            const placeholder=panel.querySelector(".flow-placeholder");if(placeholder)placeholder.hidden=true;
          }else if(data.status==="error"||data.status==="canceled"){throw new Error(data.error||"La génération a échoué ou a été annulée.");}
          else{status.textContent="Génération en cours : "+data.status+"…";}
        }
        if(!finished)status.textContent="La génération prend plus de temps que prévu. Vérifie son état plus tard.";
      }catch(error){showError(error.message)}
      finally{clearInterval(ticker);btn.disabled=false}
    });
    // Le panneau et les modèles restent visibles. L'API protège encore la génération en mode essai.
    panel.hidden=false;
  };
  window.addEventListener("load",mount);
})();