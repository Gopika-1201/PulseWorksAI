// wsUserMap: { userId -> { socketId, workspaceId } }
const wsUserMap = new Map();

const toKey = (id) => (id !== undefined && id !== null ? String(id) : null);

export const addUser = (userId, socketId, workspaceId = null) => {
    const key = toKey(userId);
    if (!key) return;
    wsUserMap.set(key, { socketId, workspaceId: toKey(workspaceId) });
};

export const removeUser = (socketId) => {
    for (const [userId, data] of wsUserMap.entries()) {
        if (data.socketId === socketId) {
            wsUserMap.delete(userId);
            return userId;
        }
    }
    return null;
};

export const getUser = (userId) => wsUserMap.get(toKey(userId));

export const getUsersByWorkspace = (workspaceId) => {
    const targetId = toKey(workspaceId);
    const users = [];
    if (!targetId) return users;
    for (const [userId, data] of wsUserMap.entries()) {
        if (data.workspaceId === targetId) {
            users.push({ userId, ...data });
        }
    }
    return users;
};

export default wsUserMap;
