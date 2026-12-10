import jwt from "jsonwebtoken";


export const socketAuth = (socket, next) => {
    
    const authHeader = socket.handshake.headers?.authorization;

    const rawToken =
        socket.handshake.auth?.token ||
        socket.handshake.query?.token ||
        (authHeader?.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : null);

    if (!rawToken) {
        console.log("Socket error: Token missing");
        return next(new Error("Authentication error"));
    }

    try {
        socket.user = jwt.verify(rawToken, process.env.JWT_SECRET);
        console.log("Socket authentication successful:", socket.user.userId);
        next();
    } catch (err) {
        console.log("Socket authentication failed:", err.message);
        next(new Error("Invalid or expired token"));
    }
};