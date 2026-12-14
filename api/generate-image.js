const {readSession}=require("./_lib/session");

module.exports=async(req,res)=>{
  if(req.method!=="POST")return res.status(405).json({error:"Méthode non autorisée."});
  try{
    const user=await readSession(req);
    if(!user)return res.status(401).json({error:"Connecte-toi avec Google pour créer une image."});
    const token=process.env.HF_TOKEN;
    if(!token)return res.status(503).json({error:"La variable HF_TOKEN est absente dans Vercel."});
    const prompt=String(req.body?.prompt||"").trim();
    if(!prompt||prompt.length>1200)return res.status(400).json({error:"Décris ton image (1 200 caractères maximum)."});
    const {InferenceClient}=await import("@huggingface/inference");
    const client=new InferenceClient(token);
    const image=await client.textToImage({
      model:"black-forest-labs/FLUX.1-schnell",
      provider:"auto",
      inputs:prompt
    });
    const buffer=Buffer.from(await image.arrayBuffer());
    res.setHeader("Content-Type","image/png");
    res.setHeader("Cache-Control","no-store");
    res.setHeader("Content-Length",String(buffer.length));
    return res.status(200).send(buffer);
  }catch(error){
    console.error("Hugging Face image error:",error?.message||error);
    return res.status(502).json({error:"La génération n’a pas abouti. Vérifie les autorisations et le quota Inference Providers de ton compte Hugging Face."});
  }
};
