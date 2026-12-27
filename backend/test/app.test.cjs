const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const app = require('../dist/app').default

let server
let url
before(async () => {
    server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    url = 'http://127.0.0.1:' + server.address().port
})
after(() => server.close())

test('выдаёт CSRF-токен и проверяет его до обработки формы', async () => {
    const response = await fetch(url + '/auth/csrf-token')
    const { csrfToken } = await response.json()
    const cookie = response.headers.get('set-cookie').split(';')[0]
    assert.ok(csrfToken)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    const request = {
        method: 'POST',
        headers: { cookie, 'Content-Type': 'application/json' },
        body: '{}',
    }
    assert.equal((await fetch(url + '/auth/login', request)).status, 403)
    request.headers['X-CSRF-Token'] = csrfToken
    assert.equal((await fetch(url + '/auth/login', request)).status, 400)
})

test('каталог проверяет размер страницы, изображения кэшируются', async () => {
    assert.equal((await fetch(url + '/product?limit=101')).status, 400)
    const image = await fetch(url + '/images/5_Dots.png')
    assert.equal(image.status, 200)
    assert.match(image.headers.get('cache-control'), /max-age=86400/)
    await image.arrayBuffer()
})

test('гостям недоступны данные клиентов и заказы', async () => {
    for (const route of ['/customers', '/order/all', '/auth/user']) {
        assert.equal((await fetch(url + route)).status, 401)
    }
})
