const rawServer = process.env.REACT_APP_API_URL?.trim() || "http://localhost:8000";
const server = rawServer.replace(/\/+$/, "");

export default server;
