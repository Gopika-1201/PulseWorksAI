import mongoose from "mongoose";
import Workspace from "../models/Workspace.js";
import { socketAuth } from "./socketAuth.js";
import wsUserMap, { addUser, removeUser, getUser } from "../models/wsUserMap.js";
import workspaceHandler from "./workspaceHandler.js";

const canAccessWorkspace = async (workspaceId, userId) => {
    if (!workspaceId || !mongoose.Types.ObjectId.isValid(workspaceId)) {
        return false;
    }
    const exists = await Workspace.exists({
        _id: workspaceId,
        $or: [{ ownerId: userId }, { members: userId }],
    });
    return Boolean(exists);
};

const getUsersByWorkspace = (workspaceId) => {
    const targetId = String(workspaceId);
    const users = [];
    if (!targetId) return users;
    for (const [userId, data] of wsUserMap.entries()) {
        if (data.workspaceId === targetId) {
            users.push({ userId, ...data });
        }
    }
    return users;
};

export const setupSocketHandlers = (io) => {
    const { joinRoom, leaveRoom, broadcast } = workspaceHandler(io);

    io.use(socketAuth);

    io.on("connection", async (socket) => {
        const userId = socket.user.userId;
        const requestedWsId = socket.handshake.auth?.workspaceId || socket.handshake.query?.workspaceId || null;
        const initialWorkspaceId = (await canAccessWorkspace(requestedWsId, userId))
            ? String(requestedWsId)
            : null;

        await joinRoom(socket, userId, initialWorkspaceId);

        socket.on("workspace:join", async (workspaceId) => {
            if (!(await canAccessWorkspace(workspaceId, userId))) {
                socket.emit("workspace:error", { message: "Access denied to workspace" });
                return;
            }

            const previous = getUser(userId);
            const prevWorkspaceId = previous?.workspaceId;
            const nextWorkspaceId = String(workspaceId);

            if (prevWorkspaceId && prevWorkspaceId !== nextWorkspaceId) {
                await leaveRoom(socket, userId, prevWorkspaceId);
            }

            await joinRoom(socket, userId, nextWorkspaceId);
        });

        socket.on("workspace:leave", () => {
            const previous = getUser(userId);
            const prevWorkspaceId = previous?.workspaceId;
            if (!prevWorkspaceId) return;

            leaveRoom(socket, userId, prevWorkspaceId);
        });

        socket.on("disconnect", () => {
            const previous = getUser(userId);
            const prevWorkspaceId = previous?.workspaceId;
            removeUser(socket.id);
            if (prevWorkspaceId) {
                broadcast(prevWorkspaceId, "workspace:active-users", {
                    workspaceId: String(prevWorkspaceId),
                    activeUsers: getUsersByWorkspace(prevWorkspaceId),
                });
            }
        });
    });
};
