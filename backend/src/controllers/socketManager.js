import { Server } from "socket.io";

let connections = {};
let messages = {};
let timeOnline = {};

export const connectToSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
            allowedHeaders: ["*"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        socket.on("join-call", (path) => {
            if (typeof path !== "string" || path.trim().length === 0) {
                return;
            }

            if (connections[path] === undefined) {
                connections[path] = [];
            }

            if (!connections[path].includes(socket.id)) {
                connections[path].push(socket.id);
            }

            timeOnline[socket.id] = new Date();

            for (let a = 0; a < connections[path].length; a++) {
                io.to(connections[path][a]).emit("user-joined", socket.id, connections[path]);
            }

            if (messages[path] !== undefined) {
                for (let a = 0; a < messages[path].length; ++a) {
                    io.to(socket.id).emit(
                        "chat-message",
                        messages[path][a]["data"],
                        messages[path][a]["sender"],
                        messages[path][a]["socket-id-sender"]
                    );
                }
            }
        });

        socket.on("signal", (toId, message) => {
            if (typeof toId !== "string" || toId.trim().length === 0) {
                return;
            }
            io.to(toId).emit("signal", socket.id, message);
        });

        socket.on("chat-message", (data, sender) => {
            if (typeof data !== "string" || data.trim().length === 0) {
                return;
            }

            const [matchingRoom, found] = Object.entries(connections).reduce(
                ([room, isFound], [roomKey, roomValue]) => {
                    if (!isFound && roomValue.includes(socket.id)) {
                        return [roomKey, true];
                    }
                    return [room, isFound];
                },
                ["", false]
            );

            if (found === true) {
                if (messages[matchingRoom] === undefined) {
                    messages[matchingRoom] = [];
                }

                const safeSender = typeof sender === "string" && sender.trim() ? sender.trim() : "Guest";
                messages[matchingRoom].push({
                    sender: safeSender,
                    data: data,
                    "socket-id-sender": socket.id
                });

                connections[matchingRoom].forEach((elem) => {
                    io.to(elem).emit("chat-message", data, safeSender, socket.id);
                });
            }
        });

        socket.on("disconnect", () => {
            delete timeOnline[socket.id];

            for (const [roomKey, roomMembers] of Object.entries(connections)) {
                const index = roomMembers.indexOf(socket.id);
                if (index === -1) {
                    continue;
                }

                roomMembers.splice(index, 1);

                for (let i = 0; i < roomMembers.length; ++i) {
                    io.to(roomMembers[i]).emit("user-left", socket.id);
                }

                if (roomMembers.length === 0) {
                    delete connections[roomKey];
                    delete messages[roomKey];
                }
            }
        });
    });

    return io;
};

