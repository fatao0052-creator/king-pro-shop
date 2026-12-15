const {readSession}=require("../_lib/session");
const {readProjectToken}=require("../_lib/magic-hour");

module.exports=async(req,res)=>{
  if(req.method!=="POST")return res.status(405).json({error:"Méthode non autorisée."});
  try{
    const user=await readSession(req);
    if(!user)return res.status(401).json({error:"Connecte-toi avec Google."});
    if(!user.isAdmin)return res.status(403).json({error:"Accès réservé à l'administrateur."});
    const apiKey=process.env.MAGIC_HOUR_API_KEY;
    if(!apiKey)return res.status(503).json({error:"MAGIC_HOUR_API_KEY est absente des variables Vercel."});
    const token=String(req.body?.projectToken||"");
    if(!token)return res.status(400).json({error:"Jeton de projet manquant."});
    const projectId=await readProjectToken(token,user);
    if(!projectId)return res.status(403).json({error:"Jeton de projet invalide."});

    const response=await fetch("https://api.magichour.ai/v1/video-projects/"+encodeURIComponent(projectId),{
      headers:{"Authorization":"Bearer "+apiKey,"Accept":"application/json"}
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok){
      console.error("Magic Hour status error",response.status,data?.code||"unknown");
      return res.status(502).json({error:"Impossible de vérifier le projet vidéo auprès de Magic Hour."});
    }
    const result={status:data.status||"unknown"};
    if(data.status==="complete"&&Array.isArray(data.downloads)&&data.downloads[0]?.url)result.videoUrl=data.downloads[0].url;
    if(data.status==="error")result.error="La génération a échoué. Magic Hour indique normalement que les crédits d'une génération échouée sont remboursés.";
    if(typeof data.credits_charged==="number")result.creditsCharged=data.credits_charged;
    return res.status(200).json(result);
  }catch(error){
    console.error("Magic Hour status failed",error);
    return res.status(500).json({error:"Erreur serveur pendant la vérification vidéo."});
  }
};
