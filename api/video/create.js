const {readSession}=require("../_lib/session");
const {createProjectToken}=require("../_lib/magic-hour");
const {randomUUID}=require("crypto");

module.exports=async(req,res)=>{
  if(req.method!=="POST")return res.status(405).json({error:"Méthode non autorisée."});
  try{
    const user=await readSession(req);
    if(!user)return res.status(401).json({error:"Connecte-toi avec Google."});
    if(!user.isAdmin)return res.status(403).json({error:"La génération vidéo est réservée au compte administrateur pendant les essais."});
    const apiKey=process.env.MAGIC_HOUR_API_KEY;
    if(!apiKey)return res.status(503).json({error:"MAGIC_HOUR_API_KEY est absente des variables Vercel."});
    const prompt=String(req.body?.prompt||"").trim();
    if(prompt.length<5||prompt.length>1800)return res.status(400).json({error:"Le prompt doit contenir entre 5 et 1 800 caractères."});

    const response=await fetch("https://api.magichour.ai/v1/text-to-video",{
      method:"POST",
      headers:{
        "Authorization":"Bearer "+apiKey,
        "Content-Type":"application/json",
        "Accept":"application/json",
        "Idempotency-Key":randomUUID()
      },
      body:JSON.stringify({
        end_seconds:5,
        aspect_ratio:"9:16",
        model:"ltx-2.5",
        resolution:"480p",
        audio:false,
        style:{prompt}
      })
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok){
      console.error("Magic Hour create error",response.status,data?.code||"unknown");
      if(response.status===401)return res.status(502).json({error:"Magic Hour refuse la clé API. Vérifie la variable Vercel."});
      if(response.status===402)return res.status(402).json({error:"Le compte Magic Hour n'a pas assez de crédits ou l'offre ne permet pas ce modèle."});
      return res.status(502).json({error:data?.message||"Magic Hour n'a pas accepté la demande."});
    }
    if(!data.id)return res.status(502).json({error:"Magic Hour n'a pas renvoyé d'identifiant de projet."});
    const projectToken=await createProjectToken(user,data.id);
    return res.status(202).json({projectToken,creditsCharged:data.credits_charged??null,status:"queued"});
  }catch(error){
    console.error("Magic Hour create failed",error);
    return res.status(500).json({error:"Erreur serveur pendant la demande vidéo."});
  }
};
