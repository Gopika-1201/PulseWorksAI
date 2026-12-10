import { createContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        let mounted = true; 
        let s;

        try {
            s = io(API_BASE, {
                auth: { token },
                transports: ["websocket", "polling"],
            });

            s.on("connect", () => {
                console.log("Frontend connected:", s.id);
                if (mounted) setSocket(s);
            });

            s.on("connect_error", (err) => {
                console.error("Socket connection error:", err.message);
            });

            s.on("disconnect", () => {
                if (mounted) setSocket(null);
            });

            s.on("workspace:active-users", (payload) => {
                console.log("Active users:", payload);
            });

            s.on("workspace:error", (payload) => {
                console.error("Workspace error:", payload);
            });

            return () => {
                mounted = false;
                s.disconnect();
            };
        } catch (err) {
            console.error("Failed to initialize socket:", err.message);
        }
    }, []);

    const joinWorkspace = (workspaceId) => {
        if (socket && workspaceId) {
            socket.emit("workspace:join", workspaceId);
        }
    };

    const leaveWorkspace = (workspaceId) => {
        if (socket && workspaceId) {
            socket.emit("workspace:leave", workspaceId);
        }
    };

    const value = { socket, joinWorkspace, leaveWorkspace };

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketContext;
