import { randomUUID } from 'crypto'
import { NextFunction, Request, Response } from 'express'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import BadRequestError from '../errors/bad-request-error'

export const uploadFile = async (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    const { name, data } = res.locals.upload
    const invalid = new BadRequestError('Изображение не удалось прочитать')
    let png: Buffer
    try {
        const image = sharp(data, { limitInputPixels: 4096 * 4096 })
        const { format } = await image.metadata()
        if (!format || !['png', 'jpeg', 'gif'].includes(format))
            return next(invalid)
        png = await image
            .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
            .png()
            .toBuffer()
    } catch {
        return next(invalid)
    }
    try {
        const file = `${randomUUID()}.png`
        const directory = path.resolve('src/public/temp')
        await mkdir(directory, { recursive: true })
        await writeFile(path.join(directory, file), png, { flag: 'wx' })
        return res
            .status(201)
            .json({ fileName: `/images/${file}`, originalName: name })
    } catch (error) {
        return next(error)
    }
}
