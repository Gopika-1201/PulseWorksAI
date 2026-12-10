import jwt from "jsonwebtoken"

const requireAuth=(req,res,next)=>{
    const header=req.headers.authorization;

    if(!header||!header.startsWith("Bearer ")){
        return res.status(401).json({message:"Authentication required"});
    }
    
    try{
        const payload=jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
        req.user=payload;
        next(); 
    }catch(err){
        return res.status(401).json({message:"Invalid or expired token"});
    }
};

export default requireAuth;