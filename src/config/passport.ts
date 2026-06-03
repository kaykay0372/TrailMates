import { UserController } from '../controllers/UserController'
import bcrypt from 'bcrypt'
import * as LocalStrategy from 'passport-local'
import * as FacebookStrategy from 'passport-facebook'
import * as GoogleStrategy from 'passport-google-oauth2'
import { PassportStatic } from 'passport'
import { User } from '../database/entities/User'
/*
  passport configuration
*/

const passportConfig = (passport: PassportStatic) => {
  passport.serializeUser(function(user, done) {
    done(null, user)
  })

  passport.deserializeUser((user:User, done) => {
    if (user) UserController.findById(user.id)
      .then(user => done(null, user))
      .catch(err => done(err))
    else done(null, user)
  })

  /* traditional email - password authentication */
  passport.use(
    new LocalStrategy.Strategy(
      {
        usernameField: 'email',
        passwordField: 'password',
        session: true
      },
      async function(username, password, done) {
        console.log(`trying to log in as ${username}`)
        const user = await UserController.findByEmail(username)
        if (!user) {
          return done(null, false)
        }

        bcrypt.compare(password, user.password, function(err, isMatch) {
          if (isMatch) {
            console.log('successful login')
            return done(null, user)
          } else {
            return done(null, false)
          }
        })
      }
    )
  )

  /* Facebook authentication */
  passport.use(
    new FacebookStrategy.Strategy(
      {
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: process.env.FACEBOOK_APP_CALLBACK_URL,
        proxy: true
      },
      async function(accessToken, refreshToken, profile, cb) {
        const user = await UserController.findOrCreate(profile)
        cb(null, user)
      }
    )
  )

  /* Google authentication */
  passport.use(
    new GoogleStrategy.Strategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_APP_CALLBACK_URL
      },
      async function(accessToken, refreshToken, profile, cb) {
        const user = await UserController.findOrCreate(profile)
        cb(null, user)
      }
    )
  )
}

export default passportConfig
