import Busboy from 'busboy'
import { RequestHandler } from 'express'
import BadRequestError from '../errors/bad-request-error'

const fileMiddleware: RequestHandler = (req, res, next) => {
    const invalid = new BadRequestError(
        'Нужен один файл PNG, JPEG или GIF размером от 2 КиБ до 5 МиБ'
    )
    if (!req.is('multipart/form-data')) return next(invalid)
    let parser: ReturnType<typeof Busboy>
    try {
        parser = Busboy({
            headers: req.headers,
            limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
        })
    } catch {
        return next(invalid)
    }
    const chunks: Buffer[] = []
    let name = ''
    let rejected = false
    parser.on('file', (field, stream, info) => {
        name = info.filename || ''
        if (
            field !== 'file' ||
            name.length > 120 ||
            !['image/png', 'image/jpeg', 'image/gif'].includes(info.mimeType)
        ) {
            rejected = true
            stream.resume()
            return
        }
        stream.on('limit', () => {
            rejected = true
        })
        stream.on('data', (chunk) => chunks.push(chunk))
        stream.on('error', () => {
            rejected = true
        })
    })
    parser.on('filesLimit', () => {
        rejected = true
    })
    parser.on('fieldsLimit', () => {
        rejected = true
    })
    parser.once('error', () => {
        rejected = true
    })
    parser.once('close', () => {
        if (rejected || !name) return next(invalid)
        const data = Buffer.concat(chunks)
        if (data.length < 2048) return next(invalid)
        res.locals.upload = { name, data }
        return next()
    })
    req.pipe(parser)
}
export default fileMiddleware
