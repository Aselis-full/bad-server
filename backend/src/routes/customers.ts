import { Router } from 'express'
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

customerRouter.get('/', validateCustomerList, getCustomers)
customerRouter.get('/:id', validateId, getCustomerById)
customerRouter.patch('/:id', validateId, validateProfile, updateCustomer)
customerRouter.delete('/:id', validateId, deleteCustomer)

export default customerRouter
