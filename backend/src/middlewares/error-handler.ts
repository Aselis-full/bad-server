import { ErrorRequestHandler } from 'express'
import { Error as MongooseError } from 'mongoose'

const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) return next(err)
    if (
        err instanceof MongooseError.ValidationError ||
        err instanceof MongooseError.CastError
    ) {
        return res.status(400).json({ message: 'Некорректные данные' })
    }
    if (err.code === 11000)
        return res.status(409).json({ message: 'Запись уже существует' })
    const status = err.statusCode || err.status
    if (status === 413)
        return res.status(413).json({ message: 'Превышен допустимый размер' })
    if (
        status === 400 ||
        status === 401 ||
        status === 403 ||
        status === 404 ||
        status === 409
    ) {
        return res
            .status(status)
            .json({ message: err.type ? 'Некорректный запрос' : err.message })
    }
    return res.status(500).json({ message: 'На сервере произошла ошибка' })
}
export default errorHandler
