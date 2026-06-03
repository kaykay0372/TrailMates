import express from 'express'
import passport from 'passport'
import { homeRoute } from './main'
import { UserController } from '../controllers/UserController'
import { body, check } from 'express-validator'
import { source } from '../data-source'
import { User } from '../database/entities/User'
import { csrfSync } from 'csrf-sync'

const { csrfSynchronisedProtection } = csrfSync({
  getTokenFromRequest: (req) => {
    return req.body.CSRFToken //make sure our submitted csrf field is checked
  }
})
const { generateToken } = csrfSync()

export const authRoutes = express.Router()
/**
 * @desc facebook auth request
 */
authRoutes.get('/facebook', passport.authenticate('facebook'))

/**
 * @desc facebook auth request
 */
authRoutes.get('/facebook/callback', function (req, res, next) {
  const success = req.session.originalUrl || '/'
  return passport.authenticate('facebook', {
    successRedirect: success,
    failureRedirect: '/login?login_failed'
  })(req, res, next)
})

/**
 * @desc facebook auth request
 */
authRoutes.get('/google', passport.authenticate('google', { scope: ['profile', 'email', 'openid'] }))

/**
 * @desc facebook auth request
 */
authRoutes.get('/google/callback', function (req, res, next) {
  const success = req.session.originalUrl || '/'
  return passport.authenticate('google', {
    successRedirect: success,
    failureRedirect: '/login?login_failed'
  })(req, res, next)
})

/**
 * @desc Submitted email & password combination are examined using the passport authenticate method
 *  app.get('/api/resource', passport.authenticate('bearer', { session: false }));
 * secure form submission with csrf protection that validates the submitted req.body.csrfToken token
 */
homeRoute.post('/login', csrfSynchronisedProtection, function (req, res, next) {
  const success = req.session.originalUrl || '/'
  return passport.authenticate('local', {
    successRedirect: success,
    failureRedirect: 'login?login_failed'
  })(req, res, next)
})

/**
 * @desc Display the login page if user is a guest
 * else [authenticated] redirect to homepage
 */
homeRoute.get('/login', (req, res) => {
  if (req.isAuthenticated()) {
    console.log('authenticated user sent to login ')
    return res.redirect('/')
  }
  console.log(req.session.originalUrl, '---req.session.originalUrl')

  req.session.siteTitle = 'TrailMates | Hike more'
  res.locals.session = req.session
  const isLoginFailed = typeof req.query.login_failed !== 'undefined'
  if (isLoginFailed) {
    req.flash('danger', 'Login has failed.')
  }
  // console.log(req.user, 'check user')
  return res.render('pages/login', {
    title: 'Login',
    user: req.user,
    back: 'light',
    page: 'login',
    csrfToken: generateToken(req, true) //regenerate csrf token
  })
})

/**
 * @desc logout the authenticated user
 */
homeRoute.get('/logout', (req, res, next) => {
  req.logout(function (err) {
    if (err) {
      next(err)
    }
    console.log('logged out')

    req.session.destroy((err) => {
      res.clearCookie('connect.sid')
      res.clearCookie('REMEMBERME')
      res.clearCookie('_auth_verification')
      res.clearCookie('auth_verification')
      console.log('cleared Cookies', err)
      // Don't redirect, just print text
      res.redirect('/login')
    })
  })
})

/**
 * @desc Display the registration page where user can signup using email & pass
 */
homeRoute.get('/register', UserController.register)

/**
 * @desc user submitted the registration details
 * secure form submission with csrf protection that validates the submitted req.body.csrfToken token
 */
homeRoute.post(
  '/register',
  csrfSynchronisedProtection,
  [
    check('first_name').isLength({ min: 2 }).withMessage('Username must be at least 2 chars long.'),
    check('last_name').isLength({ min: 2 }).withMessage('Username must be at least 2 chars long.'),
    check('email').isEmail().withMessage('Email must contain valid address.'),
    body('email').custom(async (value) => {
      const existingUser = await source.getRepository(User).findOneBy({ email: value })
      if (existingUser) {
        console.log(existingUser)
        return Promise.reject('E-mail is already in use.')
      }
    }),
    check('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars long.')
  ],
  UserController.signup
)
