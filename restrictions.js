/* Channel restrictions configuration */

var RESTRICT = {
    pay: /$^/,

    stream: function(s) {
        return true;
    },

    channels: function(blocklist) {
        return function(c) {
            return true;
        };
    }
};

if (typeof module !== 'undefined') {
    module.exports = RESTRICT;
}