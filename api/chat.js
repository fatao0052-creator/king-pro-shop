const {readSession}=require("./_lib/session");
const SYSTEM_PROMPT="Tu es King.Chat, l’assistant officiel de King Pro Shop. Tu réponds naturellement en français par défaut, tu aides à écrire des prompts, préparer des scénarios, apprendre et utiliser les outils créatifs. Tu tiens compte de l’historique fourni. Tu es clair, patient, respectueux et adapté à un public jeune. Tu ne prétends jamais avoir créé ou téléchargé une vidéo si aucun moteur vidéo n’est connecté. Tu expliques honnêtement les limites, les coûts possibles et les étapes nécessaires. Tu ne demandes jamais de mot de passe, de clé API ou de code secret.";
module.exports=async(req,res)=>{
 if(req.method!=="POST")return res.status(405).json({error:"Méthode non autorisée."});
 try{
  const u=await readSession(req);if(!u)return res.status(401).json({error:"Connecte-toi pour utiliser King.Chat."});
  const message=String(req.body?.message||"").trim();if(!message||message.length>4000)return res.status(400).json({error:"Message vide ou trop long."});
  const key=process.env.GEMINI_API_KEY;if(!key)return res.status(503).json({error:"La clé GEMINI_API_KEY doit être ajoutée dans Vercel."});
  const model=process.env.GEMINI_MODEL||"gemini-3.5-flash-lite";
  const history=Array.isArray(req.body?.history)?req.body.history.slice(-12):[];
  const contents=history.map(m=>({role:m?.role==="model"?"model":"user",parts:[{text:String(m?.text||"").slice(0,4000)}]})).filter(m=>m.parts[0].text);
  contents.push({role:"user",parts:[{text:message}]});
  const personal=String(req.body?.instructions||"").trim().slice(0,1200);
  const systemInstruction=SYSTEM_PROMPT+(personal?"\nPréférences personnelles de cet utilisateur : "+personal:"");
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent?key="+encodeURIComponent(key),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:systemInstruction}]},contents,generationConfig:{temperature:.7,maxOutputTokens:1400}})});
  const d=await r.json();if(!r.ok){console.error("Gemini API error",d);return res.status(502).json({error:"Gemini n’a pas pu répondre. Vérifie la clé API et le modèle dans Vercel."})}
  const reply=d.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("").trim();if(!reply)return res.status(502).json({error:"Réponse Gemini vide."});
  return res.status(200).json({reply,credits:0,model});
 }catch(e){console.error(e);return res.status(500).json({error:"Erreur serveur King.Chat."})}
};