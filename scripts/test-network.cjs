// Some isolated CI runners cannot enumerate interfaces. Tests only need loopback.
const os = require("node:os");
const networkInterfaces = os.networkInterfaces;
os.networkInterfaces = () => {
  try {
    return networkInterfaces();
  } catch {
    return {
      lo: [
        {
          address: "127.0.0.1",
          family: "IPv4",
          internal: true,
          netmask: "255.0.0.0",
          mac: "00:00:00:00:00:00",
          cidr: "127.0.0.1/8",
        },
      ],
    };
  }
};
