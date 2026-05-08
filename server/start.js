// Override DNS to use Google's DNS (8.8.8.8) before anything else loads
// This bypasses ISP-level SRV record blocks
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

// Now load the main app
require('./index.js');
