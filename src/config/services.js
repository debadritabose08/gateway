module.exports = {
    content: {
        baseUrl: 'http://localhost:4001',
        routes: ['/articles']
    },
    auth: {
        baseUrl: 'http://localhost:4002',
        routes: ['/auth']
    },
    // users: {
    //     baseUrl: 'http://localhost:4002',
    //     routes: ['/users']
    // }
};
