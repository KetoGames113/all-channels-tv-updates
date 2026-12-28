function buildData(d) {
    var R = typeof module !== 'undefined'
        ? require('./restrictions.js')
        : RESTRICT;

    var st = {};
    var lg = {};

    var ok = R.channels(d[4] || []);

    // Collect available streams
    (d[1] || []).forEach(function(s) {
        if (s.channel && R.stream(s)) {
            (st[s.channel] = st[s.channel] || []).push([
                s.url,
                parseInt(s.quality) || 0
            ]);
        }
    });

    // Collect channel logos
    (d[2] || []).forEach(function(l) {
        if (!lg[l.channel]) {
            lg[l.channel] = l.url;
        }
    });

    return {
        co: (d[3] || []).map(function(c) {
            return [c.code, c.name];
        }),

        // Include channels even when they have no streams
        ch: (d[0] || [])
            .filter(function(c) {
                return ok(c);
            })
            .map(function(c) {
                var channelStreams = st[c.id] || [];

                return [
                    c.id,
                    c.name,
                    (c.alt_names || []).join(' '),
                    c.country,
                    c.categories || [],
                    lg[c.id] || '',
                    channelStreams.sort(function(a, b) {
                        return b[1] - a[1];
                    })
                ];
            })
    };
}

if (typeof module !== 'undefined') {
    module.exports = buildData;
}