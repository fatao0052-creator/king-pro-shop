const {SignJWT,jwtVerify}=require("jose");

function secret(){
  const value=process.env.SESSION_SECRET;
  if(!value||value.length<32)throw new Error("SESSION_SECRET indisponible.");
  return new TextEncoder().encode(value);
}

async function createProjectToken(user,projectId){
  return new SignJWT({email:user.email,sub:user.sub,projectId})
    .setProtectedHeader({alg:"HS256"})
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secret());
}

async function readProjectToken(token,user){
  const {payload}=await jwtVerify(token,secret());
  if(payload.email!==user.email||payload.sub!==user.sub||typeof payload.projectId!=="string")return null;
  return payload.projectId;
}

module.exports={createProjectToken,readProjectToken};
