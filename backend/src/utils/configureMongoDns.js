import dns from "node:dns";

const FALLBACK_DNS_SERVERS = ["8.8.8.8", "8.8.4.4"];

export function configureMongoDns() {
  const configuredServers = process.env.MONGO_DNS_SERVERS
    ?.split(",")
    .map((server) => server.trim())
    .filter(Boolean);

  if (configuredServers?.length) {
    dns.setServers(configuredServers);
    return;
  }

  const servers = dns.getServers();
  if (
    servers.length > 0 &&
    servers.every((server) => server === "127.0.0.1" || server === "::1")
  ) {
    dns.setServers(FALLBACK_DNS_SERVERS);
  }
}
