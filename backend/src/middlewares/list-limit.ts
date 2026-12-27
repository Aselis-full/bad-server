import { rateLimit } from 'express-rate-limit'

export default rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_DURATION || 60) * 1000,
    limit: Number(process.env.RATE_LIMIT_POINTS || 30),
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Слишком много запросов' },
})
