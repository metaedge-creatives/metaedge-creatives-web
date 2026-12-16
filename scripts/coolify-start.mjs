// Production launcher for the Node (Coolify/Docker) build.
// Health checks inside the container call "localhost", which can resolve to
// IPv6 (::1) first. Listening on "::" accepts both IPv6 and IPv4; when the
// container has no IPv6 we fall back to IPv4 only.
import net from "node:net";

function canListen(host) {
  return new Promise((resolve) => {
    const probe = net.createServer();
    probe.once("error", () => resolve(false));
    probe.listen({ host, port: 0 }, () => probe.close(() => resolve(true)));
  });
}

const host = (await canListen("::")) ? "::" : "0.0.0.0";
process.env.NITRO_HOST = host;
process.env.HOST = host;
if (!process.env.NITRO_PORT) process.env.NITRO_PORT = process.env.PORT || "3000";
console.log(`[start] listening on ${host}:${process.env.NITRO_PORT}`);

await import(new URL("../.output/server/index.mjs", import.meta.url).href);
