import 'dotenv/config'
import { errors } from 'celebrate'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import mongoose from 'mongoose'
import path from 'path'
import { DB_ADDRESS, PORT, REFRESH_TOKEN } from './config'
import { checkCsrf } from './middlewares/csrf'
import errorHandler from './middlewares/error-handler'
import routes from './routes'

const app = express()
app.disable('x-powered-by')
app.set('query parser', 'simple')
app.set('trust proxy', 'loopback, linklocal, uniquelocal')
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }))
app.use(
    cors({
        origin: process.env.ORIGIN_ALLOW || 'http://localhost:5173',
        credentials: true,
    })
)
app.use(
    rateLimit({
        windowMs: Number(process.env.RATE_LIMIT_DURATION || 60) * 1000,
        limit: Number(process.env.RATE_LIMIT_POINTS || 120),
        standardHeaders: true,
        legacyHeaders: false,
        message: { message: 'Слишком много запросов' },
    })
)
app.use(
    '/images',
    express.static(path.resolve('src/public/images'), {
        dotfiles: 'deny',
        index: false,
        redirect: false,
        maxAge: '1d',
    })
)
app.use(cookieParser(REFRESH_TOKEN.secret))
app.use(checkCsrf)
app.use(express.json({ limit: '32kb' }))
app.use(
    express.urlencoded({ extended: false, limit: '32kb', parameterLimit: 50 })
)
app.use(routes)
app.use(errors())
app.use(errorHandler)

if (require.main === module) {
    mongoose
        .connect(DB_ADDRESS)
        .then(() => app.listen(Number(PORT)))
        .catch(() => {
            console.error('Ошибка подключения к базе данных')
            process.exitCode = 1
        })
}

export default app
