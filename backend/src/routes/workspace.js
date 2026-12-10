import { Router } from "express";
import mongoose from "mongoose";
import Workspace from "../models/Workspace.js";
import User from "../models/User.js";
import wsUserMap, {
    addUser,
    getUser,
    getUsersByWorkspace,
} from "../models/wsUserMap.js";

const router = Router();

const isMember = (workspace, userId) => {
    const uid = String(userId);
    if (String(workspace.ownerId?._id ?? workspace.ownerId) === uid) return true;
    return workspace.members.some((m) => String(m?._id ?? m) === uid);
};

const findAccessibleWorkspace = async (workspaceId, userId, { populate = false } = {}) => {
    if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
        return { error: { status: 400, message: "Invalid workspace ID" } };
    }

    let query = Workspace.findById(workspaceId);
    if (populate) {
        query = query.populate("ownerId", "name email").populate("members", "name email");
    }

    const workspace = await query;
    if (!workspace) {
        return { error: { status: 404, message: "Workspace not found" } };
    }

    if (!isMember(workspace, userId)) {
        return { error: { status: 403, message: "Access denied to this workspace" } };
    }

    return { workspace };
};

const notifyWorkspaceUsers = (io, workspaceId, event, payload) => {
    if (!io) return;
    const activeUsers = getUsersByWorkspace(workspaceId);
    for (const { socketId } of activeUsers) {
        if (socketId) {
            io.to(socketId).emit(event, payload);
        }
    }
};

router.get("/", async (req, res) => {
    try {
        const userId = req.user.userId;
        const workspaces = await Workspace.find({
            $or: [{ ownerId: userId }, { members: userId }],
        })
            .populate("ownerId", "name email")
            .populate("members", "name email")
            .sort({ updatedAt: -1 });

        const enriched = workspaces.map((ws) => ({
            ...ws.toObject(),
            activeUsers: getUsersByWorkspace(ws._id),
        }));

        res.json({ workspaces: enriched, onlineCount: wsUserMap.size });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

router.post("/", async (req, res) => {
    const { name, description } = req.body;

    if (!name) {
        return res.status(400).json({ message: "Workspace name is required" });
    }

    try {
        const workspace = await Workspace.create({
            name,
            description,
            ownerId: req.user.userId,
            members: [req.user.userId],
        });

        const existingSocket = getUser(req.user.userId);
        if (existingSocket) {
            addUser(req.user.userId, existingSocket.socketId, workspace._id);
            const io = req.app.get("io");
            notifyWorkspaceUsers(io, workspace._id, "workspace:active-users", {
                workspaceId: String(workspace._id),
                activeUsers: getUsersByWorkspace(workspace._id),
            });
        }

        res.status(201).json({
            message: "Workspace created successfully",
            workspace,
            activeUsers: getUsersByWorkspace(workspace._id),
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const { workspace, error } = await findAccessibleWorkspace(req.params.id, req.user.userId, {
            populate: true,
        });
        if (error) return res.status(error.status).json({ message: error.message });

        res.json({
            workspace,
            activeUsers: getUsersByWorkspace(workspace._id),
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

router.get("/:id/active-users", async (req, res) => {
    try {
        const { workspace, error } = await findAccessibleWorkspace(req.params.id, req.user.userId);
        if (error) return res.status(error.status).json({ message: error.message });

        res.json({
            workspaceId: String(workspace._id),
            activeUsers: getUsersByWorkspace(workspace._id),
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

router.post("/:id/join", async (req, res) => {
    try {
        const { workspace, error } = await findAccessibleWorkspace(req.params.id, req.user.userId);
        if (error) return res.status(error.status).json({ message: error.message });

        const existing = getUser(req.user.userId);
        const socketId = req.body?.socketId ?? existing?.socketId ?? null;
        addUser(req.user.userId, socketId, workspace._id);

        const activeUsers = getUsersByWorkspace(workspace._id);
        notifyWorkspaceUsers(req.app.get("io"), workspace._id, "workspace:active-users", {
            workspaceId: String(workspace._id),
            activeUsers,
        });

        res.json({
            message: "Joined workspace",
            workspaceId: String(workspace._id),
            activeUsers,
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

router.post("/:id/members", async (req, res) => {
    const { userId: memberId, email } = req.body;

    if (!memberId && !email) {
        return res.status(400).json({ message: "userId or email is required" });
    }

    try {
        const { workspace, error } = await findAccessibleWorkspace(req.params.id, req.user.userId);
        if (error) return res.status(error.status).json({ message: error.message });

        if (String(workspace.ownerId) !== String(req.user.userId)) {
            return res.status(403).json({ message: "Only the workspace owner can add members" });
        }

        let targetUser = null;
        if (memberId) {
            if (!mongoose.Types.ObjectId.isValid(memberId)) {
                return res.status(400).json({ message: "Invalid userId" });
            }
            targetUser = await User.findById(memberId).select("_id name email");
        } else {
            targetUser = await User.findOne({ email: email.trim().toLowerCase() }).select("_id name email");
        }

        if (!targetUser) {
            return res.status(404).json({ message: "User not found" });
        }

        const updatedWorkspace = await Workspace.findByIdAndUpdate(
            workspace._id,
            { $addToSet: { members: targetUser._id } },
            { new: true }
        )
            .populate("ownerId", "name email")
            .populate("members", "name email");

        const io = req.app.get("io");
        const memberSocket = getUser(targetUser._id);
        if (io && memberSocket?.socketId) {
            io.to(memberSocket.socketId).emit("workspace:member-added", {
                workspaceId: String(workspace._id),
                workspace: updatedWorkspace,
            });
        }

        notifyWorkspaceUsers(io, workspace._id, "workspace:updated", {
            workspaceId: String(workspace._id),
            workspace: updatedWorkspace,
        });

        res.json({
            message: "Member added successfully",
            workspace: updatedWorkspace,
            activeUsers: getUsersByWorkspace(workspace._id),
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

router.delete("/:id/members/:memberId", async (req, res) => {
    try {
        const { workspace, error } = await findAccessibleWorkspace(req.params.id, req.user.userId);
        if (error) return res.status(error.status).json({ message: error.message });

        if (String(workspace.ownerId) !== String(req.user.userId)) {
            return res.status(403).json({ message: "Only the workspace owner can remove members" });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.memberId)) {
            return res.status(400).json({ message: "Invalid member ID" });
        }

        if (String(workspace.ownerId) === String(req.params.memberId)) {
            return res.status(400).json({ message: "Workspace owner cannot be removed" });
        }

        const updatedWorkspace = await Workspace.findByIdAndUpdate(
            workspace._id,
            { $pull: { members: req.params.memberId } },
            { new: true }
        )
            .populate("ownerId", "name email")
            .populate("members", "name email");

        const io = req.app.get("io");
        const removedSocket = getUser(req.params.memberId);
        if (removedSocket && removedSocket.workspaceId === String(workspace._id)) {
            addUser(req.params.memberId, removedSocket.socketId, null);
            if (io && removedSocket.socketId) {
                io.to(removedSocket.socketId).emit("workspace:member-removed", {
                    workspaceId: String(workspace._id),
                });
            }
        }

        notifyWorkspaceUsers(io, workspace._id, "workspace:active-users", {
            workspaceId: String(workspace._id),
            activeUsers: getUsersByWorkspace(workspace._id),
        });

        res.json({
            message: "Member removed successfully",
            workspace: updatedWorkspace,
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

export default router;
