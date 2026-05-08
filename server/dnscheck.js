const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

dns.resolveSrv('_mongodb._tcp.cluster0.pusemvg.mongodb.net', function(err, addrs) {
  if (err) {
    console.log('SRV FAIL:', err.message);
  } else {
    console.log('SRV OK:', JSON.stringify(addrs, null, 2));
  }
});

dns.resolve4('cluster0.pusemvg.mongodb.net', function(err, addrs) {
  if (err) {
    console.log('A FAIL:', err.message);
  } else {
    console.log('A OK:', addrs);
  }
});
