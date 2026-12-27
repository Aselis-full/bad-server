import { mkdir, rename, unlink } from 'fs/promises'
import { basename, join, resolve } from 'path'
import BadRequestError from '../errors/bad-request-error'

const directory = resolve('src/public/images')
const generatedImage = /^\/images\/[a-f0-9-]{36}\.png$/

export default async function movingFile(imagePath: string) {
    if (!generatedImage.test(imagePath))
        throw new BadRequestError('Неверное имя изображения')
    const name = basename(imagePath)
    await mkdir(directory, { recursive: true })
    try {
        await rename(resolve('src/public/temp', name), join(directory, name))
    } catch {
        throw new BadRequestError('Изображение не найдено')
    }
}

export async function removeImage(imagePath: string) {
    if (generatedImage.test(imagePath)) {
        await unlink(join(directory, basename(imagePath))).catch(
            () => undefined
        )
    }
}
