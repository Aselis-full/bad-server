import { Router } from 'express'
import listLimit from '../middlewares/list-limit'
import {
    deleteCustomer,
    getCustomerById,
    getCustomers,
    updateCustomer,
} from '../controllers/customers'
import {
    validateCustomerList,
    validateId,
    validateProfile,
} from '../middlewares/validations'

const customerRouter = Router()

customerRouter.get('/', listLimit, validateCustomerList, getCustomers)
customerRouter.get('/:id', validateId, getCustomerById)
customerRouter.patch('/:id', validateId, validateProfile, updateCustomer)
customerRouter.delete('/:id', validateId, deleteCustomer)

export default customerRouter
