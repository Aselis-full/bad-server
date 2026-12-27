import { randomBytes, timingSafeEqual } from 'crypto'
import { Request, Response, NextFunction } from 'express'
import { REFRESH_TOKEN } from '../config'
import ForbiddenError from '../errors/forbidden-error'

const cookie = '_csrf'
export const issueCsrf = (req: Request, res: Response) => {
    const token = req.signedCookies[cookie] || randomBytes(32).toString('hex')
    res.cookie(cookie, token, { ...REFRESH_TOKEN.cookie.options, signed: true })
    res.set('Cache-Control', 'no-store').json({ csrfToken: token })
}

export const checkCsrf = (req: Request, _res: Response, next: NextFunction) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
    const token = req.get('X-CSRF-Token')
    const expected = req.signedCookies[cookie]
    if (
        typeof expected !== 'string' ||
        !token ||
        Buffer.byteLength(token) !== expected.length ||
        !timingSafeEqual(Buffer.from(token), Buffer.from(expected))
    ) {
        return next(new ForbiddenError('Неверный CSRF-токен'))
    }
    return next()
}
