import { Joi, celebrate } from 'celebrate'

export const phoneRegExp = /^\+?[0-9 ()-]{6,30}$/

export enum PaymentType {
    Card = 'card',
    Online = 'online',
}

const id = Joi.string().hex().length(24)
const email = Joi.string().trim().lowercase().max(254).email()
const name = Joi.string().trim().min(2).max(30)
const phone = Joi.string().trim().pattern(phoneRegExp).pattern(/\d/)
const password = Joi.string()
    .min(6)
    .max(72)
    .custom((value, helpers) =>
        Buffer.byteLength(value) <= 72
            ? value
            : helpers.error('string.max', { limit: 72 })
    )
const status = Joi.string().valid('cancelled', 'completed', 'new', 'delivering')
const money = Joi.number().min(0).max(1000000000)
const date = Joi.string().max(30).isoDate()
const pagination = {
    page: Joi.number().integer().min(1).max(10000),
    limit: Joi.number().integer().min(1).max(100),
}
const filters = {
    ...pagination,
    limit: Joi.number()
        .integer()
        .min(1)
        .custom((value: number) => Math.min(value, 10)),
    search: Joi.string().trim().max(100).allow(''),
    sortOrder: Joi.string().valid('asc', 'desc'),
    totalAmountFrom: money,
    totalAmountTo: money,
}
export const validateProductList = celebrate({ query: Joi.object(pagination) })
export const validateOrderList = celebrate({
    query: Joi.object({
        ...filters,
        sortField: Joi.string().valid(
            'createdAt',
            'orderNumber',
            'totalAmount',
            'status'
        ),
        status: status.allow(''),
        orderDateFrom: date,
        orderDateTo: date,
    }),
})
export const validateCustomerList = celebrate({
    query: Joi.object({
        ...filters,
        sortField: Joi.string().valid(
            'createdAt',
            'name',
            'totalAmount',
            'orderCount',
            'lastOrderDate'
        ),
        registrationDateFrom: date,
        registrationDateTo: date,
        lastOrderDateFrom: date,
        lastOrderDateTo: date,
        orderCountFrom: Joi.number().integer().min(0),
        orderCountTo: Joi.number().integer().min(0),
    }),
})
export const validateId = celebrate({
    params: Joi.object({ id: id.required() }),
})
export const validateObjId = celebrate({
    params: Joi.object({ productId: id.required() }),
})
export const validateOrderNumber = celebrate({
    params: Joi.object({
        orderNumber: Joi.number().integer().positive().required(),
    }),
})
export const validateOrderStatus = celebrate({
    body: Joi.object({ status: status.required() }),
})
export const validateOrderBody = celebrate({
    body: Joi.object({
        items: Joi.array().items(id).min(1).max(50).required(),
        payment: Joi.string()
            .valid(...Object.values(PaymentType))
            .required(),
        email: email.required(),
        phone: phone.required(),
        address: Joi.string().trim().max(300).required(),
        total: money.required(),
        comment: Joi.string().max(3000).allow(''),
    }),
})
const product = {
    title: name,
    image: Joi.object({
        fileName: Joi.string()
            .max(80)
            .pattern(/^\/images\/[a-f0-9-]{36}\.png$/)
            .required(),
        originalName: Joi.string().max(120).required(),
    }),
    category: Joi.string().trim().max(40),
    description: Joi.string().trim().max(1500),
    price: money.allow(null),
}
export const validateProductBody = celebrate({
    body: Joi.object(product).fork(
        ['title', 'image', 'category', 'description'],
        (field) => field.required()
    ),
})
export const validateProductUpdateBody = celebrate({
    body: Joi.object(product).min(1),
})
export const validateUserBody = celebrate({
    body: Joi.object({
        name,
        email: email.required(),
        password: password.required(),
    }),
})
export const validateAuthentication = celebrate({
    body: Joi.object({
        email: email.required(),
        password: password.required(),
    }),
})
export const validateProfile = celebrate({
    body: Joi.object({ name, email, phone }).min(1),
})
