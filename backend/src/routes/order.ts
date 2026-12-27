import { Router } from 'express'
import {
    createOrder,
    deleteOrder,
    getOrderByNumber,
    getOrderCurrentUserByNumber,
    getOrders,
    getOrdersCurrentUser,
    updateOrder,
} from '../controllers/order'
import { roleGuardMiddleware } from '../middlewares/auth'
import listLimit from '../middlewares/list-limit'
import {
    validateOrderBody,
    validateOrderNumber,
    validateOrderList,
    validateOrderStatus,
    validateId,
} from '../middlewares/validations'
import { Role } from '../models/user'

const orderRouter = Router()

orderRouter.post('/', validateOrderBody, createOrder)
orderRouter.get(
    '/all',
    roleGuardMiddleware(Role.Admin),
    listLimit,
    validateOrderList,
    getOrders
)
orderRouter.get('/all/me', listLimit, validateOrderList, getOrdersCurrentUser)
orderRouter.get(
    '/:orderNumber',
    roleGuardMiddleware(Role.Admin),
    validateOrderNumber,
    getOrderByNumber
)
orderRouter.get(
    '/me/:orderNumber',
    validateOrderNumber,
    getOrderCurrentUserByNumber
)
orderRouter.patch(
    '/:orderNumber',
    roleGuardMiddleware(Role.Admin),
    validateOrderNumber,
    validateOrderStatus,
    updateOrder
)

orderRouter.delete(
    '/:id',
    roleGuardMiddleware(Role.Admin),
    validateId,
    deleteOrder
)

export default orderRouter
