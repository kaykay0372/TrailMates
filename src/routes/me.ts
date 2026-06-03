import express from 'express'
import { UserController } from '../controllers/UserController'

export const meRoutes = express.Router()
/**
 * @desc Display selected user's profile
 */
meRoutes.get('/', UserController.one)

/**
 * @desc edit selected user's profile
 */
meRoutes.get('/set', UserController.set)

/**
 * @desc update edited user's profile
 */
meRoutes.post('/set', UserController.update)

/**
 * @desc update edited user's profile
 */
meRoutes.post('/set/avatar', UserController.updateAvatar)

/**
 * @desc verify email address
 */
meRoutes.get('/email-validation/:code', UserController.validateEmail)
