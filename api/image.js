const {readSession}=require("./_lib/session");

module.exports=async(req,res)=>{
  if(req.method!=="POST")return res.status(405).json({error:"Méthode non autorisée."});
  try{
    const user=await readSession(req);
    if(!user)return res.status(401).json({error:"Connecte-toi avec Google pour créer une image."});
    const prompt=String(req.body?.prompt||"").trim();
    if(!prompt||prompt.length>1200)return res.status(400).json({error:"Décris ton image en 1 200 caractères maximum."});
    const token=process.env.HF_TOKEN;
    if(!token)return res.status(503).json({error:"Le serveur d’images n’est pas encore configuré : ajoute un jeton Hugging Face valide dans Vercel sous HF_TOKEN."});
    const model=process.env.HF_IMAGE_MODEL||"black-forest-labs/FLUX.1-schnell";
    const response=await fetch("https://router.huggingface.co/hf-inference/models/"+model,{
      method:"POST",
      headers:{Authorization:"Bearer "+token,"Content-Type":"application/json",Accept:"image/*"},
      body:JSON.stringify({inputs:prompt})
    });
    const type=response.headers.get("content-type")||"";
    if(!response.ok||!type.startsWith("image/")){
      const message=await response.text().catch(()=>"");
      console.error("Hugging Face image error",response.status,message.slice(0,500));
      if(response.status===401||response.status===403)return res.status(502).json({error:"Hugging Face a refusé le jeton. Vérifie ses permissions."});
      if(response.status===402)return res.status(503).json({error:"Ce modèle demande des crédits Hugging Face. Aucun crédit King Pro Shop n’a été débité."});
      if(response.status===429)return res.status(503).json({error:"Le serveur est occupé ou son quota est atteint. Réessaie plus tard."});
      return res.status(502).json({error:"Le générateur d’images n’a pas répondu correctement. Réessaie plus tard."});
    }
    const bytes=Buffer.from(await response.arrayBuffer());
    if(bytes.length>8*1024*1024)return res.status(502).json({error:"L’image générée dépasse la taille autorisée."});
    return res.status(200).json({image:"data:"+type+";base64,"+bytes.toString("base64"),model,credits:0});
  }catch(error){
    console.error("Image generation error",error);
    return res.status(500).json({error:"Erreur serveur pendant la génération de l’image."});
  }
};
