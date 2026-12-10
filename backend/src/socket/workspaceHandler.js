import mongoose from "mongoose";
import Workspace from "../models/Workspace.js";
import wsUserMap, { addUser } from "../models/wsUserMap.js";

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

const workspaceHandler = (io) => {
    const joinRoom = async (socket, userId, workspaceId) => {
        const isValid = await canAccessWorkspace(workspaceId, userId);
        if (!isValid) {
            return new Error("User is not mapped to the workspace");
        }

        addUser(userId, socket.id, workspaceId);
        socket.join(`workspace:${workspaceId}`);

        io.to(`workspace:${workspaceId}`).emit("workspace:active-users", {
            workspaceId: String(workspaceId),
            activeUsers: getUsersByWorkspace(workspaceId),
        });
    };

    const leaveRoom = async (socket, userId, workspaceId) => {
        const isValid = await canAccessWorkspace(workspaceId, userId);
        if (!isValid) {
            return new Error("User is not mapped to the workspace");
        }

        socket.leave(`workspace:${workspaceId}`);
        addUser(userId, socket.id, null);

        io.to(`workspace:${workspaceId}`).emit("workspace:active-users", {
            workspaceId: String(workspaceId),
            activeUsers: getUsersByWorkspace(workspaceId),
        });
    };

    const broadcast = (workspaceId, event, payload) => {
        io.to(`workspace:${workspaceId}`).emit(event, payload);
    };

    return { joinRoom, leaveRoom, broadcast };
};

export default workspaceHandler;



