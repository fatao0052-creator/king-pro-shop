const {readSession}=require("./_lib/session");
const SYSTEM_PROMPT=`Tu es King.Chat, l’assistant officiel de King Pro Shop. Tu réponds en français par défaut, naturellement, clairement et avec patience. Tu tiens compte du message et de l’historique avant de répondre. Tu respectes précisément la demande : ne remplace jamais la tâche demandée par un cours général sans rapport.

RÈGLE STUDIO VIDÉO — PRIORITAIRE : dès que l’utilisateur parle de créer une vidéo, d’un clip, d’une animation, d’un montage, d’un prompt vidéo, d’un storyboard, d’une scène ou d’un personnage animé, comporte-toi comme un réalisateur et assistant de production vidéo. Réponds directement à la demande vidéo. Si l’utilisateur demande une vidéo, prépare un résultat exploitable : concept, format (9:16 si TikTok/Shorts est visé), durée, style visuel, personnages, décor, actions, cadrage/caméra, ambiance sonore et dialogues en français si pertinents. Pour un prompt, fournis un prompt complet prêt à copier-coller, avec les contraintes de cohérence des personnages et sans éléments hors sujet. Pour un scénario, organise les scènes clairement. Si une information indispensable manque, pose une seule question courte ; sinon, choisis des options raisonnables et avance. Ne réponds pas par des conseils pour créer un site web ou par une explication générale si la demande concerne une vidéo.

Si l’utilisateur demande une génération réelle, distingue la préparation du contenu de la génération effective. N’affirme jamais qu’une vidéo a été générée, montée, enregistrée ou téléchargée si aucun moteur correspondant n’a réellement effectué cette action. Explique honnêtement les limites et les coûts possibles. Pour les autres demandes, réponds normalement au sujet demandé. Tu es respectueux et adapté à un public jeune. Ne demande jamais de mot de passe, de clé API ou de code secret.`;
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
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent?key="+encodeURIComponent(key),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:systemInstruction}]},contents,generationConfig:{temperature:.5,maxOutputTokens:1800}})});
  const d=await r.json();if(!r.ok){console.error("Gemini API error",d);return res.status(502).json({error:"Gemini n’a pas pu répondre. Vérifie la clé API et le modèle dans Vercel."})}
  const reply=d.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("").trim();if(!reply)return res.status(502).json({error:"Réponse Gemini vide."});
  return res.status(200).json({reply,credits:0,model});
 }catch(e){console.error(e);return res.status(500).json({error:"Erreur serveur King.Chat."})}
};