import { Router } from 'express'
import {
    getCurrentUser,
    getCurrentUserRoles,
    login,
    logout,
    refreshAccessToken,
    register,
    updateCurrentUser,
} from '../controllers/auth'
import auth from '../middlewares/auth'

import {
    validateAuthentication,
    validateProfile,
    validateUserBody,
} from '../middlewares/validations'
import { issueCsrf } from '../middlewares/csrf'

const authRouter = Router()

authRouter.get('/csrf-token', issueCsrf)
authRouter.get('/user', auth, getCurrentUser)
authRouter.patch('/me', auth, validateProfile, updateCurrentUser)
authRouter.get('/user/roles', auth, getCurrentUserRoles)
authRouter.post('/login', validateAuthentication, login)
authRouter.post('/token', refreshAccessToken)
authRouter.post('/logout', logout)
authRouter.post('/register', validateUserBody, register)

export default authRouter
