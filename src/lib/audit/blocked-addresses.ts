import { BlockList, isIP } from "node:net";

/**
 * Address ranges the audit must never connect to: this machine, private and
 * shared networks, link-local (including the 169.254.169.254 cloud metadata
 * address), documentation, multicast and reserved space. Sources: IANA special
 * purpose registries for IPv4 and IPv6, and the OWASP SSRF Prevention Cheat Sheet.
 */
const IPV4_RANGES: [string, number][] = [
  ["0.0.0.0", 8], // "this network"
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // carrier-grade NAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local, cloud metadata
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // IETF protocol assignments
  ["192.0.2.0", 24], // documentation
  ["192.88.99.0", 24], // old 6to4 relay
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // documentation
  ["203.0.113.0", 24], // documentation
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved, including 255.255.255.255
];

const IPV6_RANGES: [string, number][] = [
  ["::", 128], // unspecified
  ["::1", 128], // loopback
  ["64:ff9b::", 96], // NAT64, can wrap any IPv4 address
  ["64:ff9b:1::", 48], // local NAT64
  ["100::", 64], // discard
  ["2001::", 32], // Teredo, wraps IPv4
  ["2001:db8::", 32], // documentation
  ["2002::", 16], // 6to4, wraps IPv4
  ["fc00::", 7], // unique local (private)
  ["fe80::", 10], // link-local
  ["ff00::", 8], // multicast
];

const blocked = new BlockList();
for (const [net, prefix] of IPV4_RANGES) blocked.addSubnet(net, prefix, "ipv4");
for (const [net, prefix] of IPV6_RANGES) blocked.addSubnet(net, prefix, "ipv6");

/**
 * True when the audit must not connect to this IP address. Anything that
 * isn't a valid IP counts as blocked (fail closed). IPv4 written inside IPv6
 * (e.g. `::ffff:127.0.0.1`) is checked against the IPv4 ranges by `BlockList`.
 */
export function isBlockedAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 0) return true;
  return blocked.check(address, family === 6 ? "ipv6" : "ipv4");
}
