require("dotenv").config();

const http = require("http");

const app = require("./app");
const pool = require("./config/db");

const { Server } = require("socket.io");

const { setSocketIO } = require("./config/socket");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

setSocketIO(io);

io.on("connection", (socket) => {
    console.log("Admin connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("Admin disconnected:", socket.id);
    });
});

// Socket.IO connection
io.on("connection", (socket) => {
    console.log("Admin connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("Admin disconnected:", socket.id);
    });
});

// Test database connection
pool.query("SELECT NOW()", (error, result) => {
    if (error) {
        console.error("Database connection failed:", error.message);
    } else {
        console.log("Database connected successfully");
        console.log("Database time:", result.rows[0].now);
    }
});

// Start server
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = {
    io
};