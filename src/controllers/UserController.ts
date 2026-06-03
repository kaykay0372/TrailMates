import { NextFunction, Request, Response } from 'express'
import { source } from '../data-source'
import { User } from '../database/entities/User'
import { check, validationResult } from 'express-validator'
import passport from 'passport'
import { ImageHandlerController } from './ImageHandlerController'
import { MountainRangeController } from './MountainRangeController'
import { CountryController } from './CountryController'
import { HikeController } from './HikeController'
import moment from 'moment/moment'
import { City } from '../database/entities/City'
import { Country } from '../database/entities/Country'
import { MountainRange } from '../database/entities/MountainRange'
import { Mailer } from '../utils/email'
import { csrfSync } from 'csrf-sync'
import { Profile } from 'passport-facebook'
import Logger from '../utils/logger'

const rep = source.getRepository(User)

const { generateToken, revokeToken } = csrfSync()

export class UserController {
  static async findOrCreate(body: Profile) {
    console.log(body, '--social profile data')
    let existing = await rep.findOneBy({
      social_user_id: body.id,
      registration_type: body.provider
    })
    if (existing) return existing

    /* check if social email exists */
    if ('email' in body) {
      existing = await rep.findOneBy({
        email: <string>body.email
      })
      if (existing) {
        existing.social_user_id = body.id
        existing.registration_type = body.provider
        await rep.save(existing)
        return existing
      }
    }

    /* create new user from the body object received */
    const user = new User()
    user.registration_type = body.provider
    user.social_user_id = body.id
    user.verified = true
    if ('email' in body) {
      /* test if email already exists */
      const existing = await rep.findOneBy({
        email: <string>body.email
      })
      if (!existing) user.email = <string>body.email
    }
    if ('given_name' in body) user.first_name = <string>body.given_name || body.name?.givenName
    if ('family_name' in body) user.last_name = <string>body.family_name || body.name?.familyName
    if ('picture' in body) {
      await ImageHandlerController.imageFromUrl(<string>body.picture).then((res) => {
        console.log(res)
        if (res) user.avatar = res.toString()
      })
    }
    rep.create(user)
    await rep.save(user)

    /* send welcome email with few tips */
    if (user.email)
      Mailer.sendEmail({
        to: user,
        subject: `Activate your TrailMates, ${user.first_name}`,
        template: 'welcome-social.ejs'
      })

    return user
  }

  /* render the registration page if no user is logged in */
  static async register(req: Request, res: Response) {
    if (req.user) res.redirect('/')

    req.session.siteTitle = 'TrailMates | Join us to plan your hikes'
    res.locals.session = req.session
    /* render filtered hikes in the default 'home' setup */
    res.render('pages/register', {
      title: 'Register',
      back: 'light',
      userData: [],
      page: 'register',
      csrfToken: generateToken(req)
    })
  }

  /* parse the registration form details to create a new user */
  static async signup(req: Request, res: Response, next: NextFunction) {
    revokeToken(req)

    const link = req.method + ' ' +
      (req.secure ? 'https' : 'http') + '://' +
      req.headers.host + req.originalUrl
    Logger.info(link)
    Logger.warn(req.body)


    const errors = validationResult(req)
    console.log(errors, '---errors', errors.isEmpty())
    if (!errors.isEmpty()) {
      Logger.info('registration with errors')
      Logger.warn(errors)
      req.session.siteTitle = 'TrailMates | Join us to plan your hikes'
      res.locals.session = req.session
      req.flash('danger', errors.array())
      console.log(errors.array(), 'errors')
      return res.render('pages/register', {
        title: 'Register',
        back: 'light',
        page: 'register',
        user: req.user,
        userData: req.body,
        csrfToken: generateToken(req)
      })
    }

    const { first_name, last_name, email, password } = req.body
    const user = new User()
    user.first_name = first_name
    user.last_name = last_name
    user.email = email
    user.registration_type = 'email'
    user.password = password // user entity hashes this before inserting

    rep.create(user)
    await rep.insert(user)

    Logger.info('created user ' + user?.id)
    /* send welcome email link with factor code */
    await Mailer.sendEmail({
      to: user,
      subject: `Activate your TrailMates, ${first_name}`,
      template: 'welcome.ejs',
      actions: {
        main: req.protocol + '://' + req.get('host') + '/me/email-validation/' + user.factor
      }
    })

    req.flash('success', 'Almost there! Check your email and complete your account using your magic email link.')

    const success = req.session.originalUrl || '/me/set'
    passport.authenticate('local', function(err: any, user: Express.User) {
      if (err) {
        console.log(err)
        return next(err)
      }
      if (!user) {
        return res.redirect('/login')
      }
      req.logIn(user, function(err) {
        if (err) {
          return next(err)
        }
        console.log(success, '-- success login after signup originalurl')
        return res.redirect(success)
      })
    })(req, res, next)
  }

  /*
    return all items
    considering filters
    */
  static async all(req: Request, res: Response) {
    try {
      const filters = req.params
      let data = []

      if (typeof filters.id != 'undefined') data = await rep.findBy({ id: parseInt(filters.id) })
      else data = await rep.find()

      return res.status(200).json({
        success: true,
        count: data.length,
        data: data
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error
      })
    }
  }

  static async findByEmail(email: string): Promise<User> {
    return await rep.findOneBy({ email: email })
  }

  static async findById(id: number): Promise<User> {
    return await rep.findOne({
      where: { id },
      relations: {
        favorite_countries: {
          continent: false
        },
        favorite_ranges: {
          mountains: false
        },
        city: {
          region: {
            country: true
          }
        }
      }
    })
  }

  static async one(req: Request, res: Response) {
    if (!req.user) {
      req.flash('danger', 'Permission denied')
      res.redirect('/login')
    }
    res.locals.session = req.session
    const user =
      req.user && 'id' in req.user
        ? await rep.findOne({
          where: { id: <number>req.user?.id },
          relations: {
            favorite_countries: {
              continent: false
            },
            favorite_ranges: {
              mountains: false
            }
          }
        })
        : null

    // todo filter hikingTypes to match our selected user's countries of interest, ranges, mountains if defined; else show most relevant 3 items
    /* get the mountain ranges */
    MountainRangeController.serialize().then(function(ranges) {
      HikeController.serialize().then(function(hikes) {
        res.render('pages/me.ejs', {
          title: 'My profile',
          query: req.query,
          ranges: ranges,
          favRanges: user?.favorite_ranges /* user favorite ranges ids in a simple array [not associative] */,
          favCountries: user?.favorite_countries /* user favorite countries */,
          hikes: hikes,
          user: req.user,
          back: 'dark',
          moment: moment,
          page: 'profile-view'
        })
      })
    })
  }

  static async set(req: Request, res: Response) {
    if (!req.isAuthenticated()) {
      req.flash('danger', 'Permission denied')
      res.redirect('/login')
    }
    res.locals.session = req.session
    const user =
      req.user && 'id' in req.user
        ? await rep.findOne({
          where: { id: <number>req.user?.id },
          relations: {
            favorite_countries: {
              continent: false
            },
            favorite_ranges: {
              mountains: false
            }
          }
        })
        : null
    /* fetch ranges */
    const ranges = await MountainRangeController.all()
    /* fetch countries */
    const countries = await CountryController.serialize(req)

    /* get the mountain ranges */
    res.render('pages/set', {
      title: 'My profile setup',
      query: req.query,
      ranges: ranges,
      favRanges: user?.favorite_ranges,
      countries: countries,
      favCountries: user?.favorite_countries,
      hikes: await HikeController.serialize(), //todo filter my activities only
      user: req.user,
      back: 'dark',
      backTo: '/me',
      moment: moment,
      page: 'profile'
    })
  }

  static async update(req: Request, res: Response) {
    if (!req.isAuthenticated()) {
      req.flash('danger', 'Permission denied')
      res.redirect('/login')
    }

    check('first_name').isLength({ min: 2 }).withMessage('First name must be at least 2 chars long.')
    check('last_name').isLength({ min: 2 }).withMessage('Last name must be at least 2 chars long.')
    check('email').isEmail().withMessage('Email must contain valid address.')

    console.log(req.user, '--authenticated info')
    const user =
      req.user && 'id' in req.user
        ? await rep.findOne({
          where: { id: <number>req.user?.id },
          relations: {
            favorite_countries: {
              continent: false
            },
            favorite_ranges: {
              mountains: false
            }
          }
        })
        : null

    const userData = req.body
    console.log(userData, '^userData')

    const errors = validationResult(req)
    /* redirect back to settings form if errors found */
    if (!errors.isEmpty()) {
      req.flash('danger', errors.array())
      /* fetch ranges */
      const ranges = await MountainRangeController.all()
      /* fetch countries */
      const countries = await CountryController.serialize(req)

      /* get the mountain ranges */
      res.render('pages/set', {
        title: 'My profile setup',
        query: req.query,
        ranges: ranges,
        favRanges: user?.favorite_ranges /* user favorite ranges ids in a simple array [not associative] */,
        favCountries: user?.favorite_countries /* user favorite countries */,
        countries: countries /* user favorite countries */,
        hikes: await HikeController.serialize(), //todo filter my activities only
        user: req.user,
        errors: errors,
        back: 'dark',
        backTo: '/me',
        moment: moment,
        page: 'profile'
      })
    }

    /* continue since no errors*/
    let validateEmail = false //needed if user is changing email address

    /* update user fields */
    if (userData.first_name) {
      user.first_name = userData.first_name
    }
    if (userData.last_name) {
      user.last_name = userData.last_name
    }
    if (userData.email) {
      const existing = await rep.findOneBy({ email: userData.email })
      if (!existing || (existing && existing.id == user.id)) {
        validateEmail = true
        user.email = userData.email
        user.verified = false
      }
    }
    if (userData.birth_date) {
      user.birth_date = userData.birth_date
    }
    if (userData.phone_number) {
      user.phone_number = userData.phone_number
    }
    if (userData.city) {
      //integer id to be converted to city obj
      console.log(userData.city, '---userData.city')
      const city = await source.manager.findOne(City, {
        where: { id: parseInt(userData.city) },
        relations: {
          region: {
            country: {
              continent: true
            }
          }
        }
      })
      console.log(city)
      if (city instanceof City) {
        user.city = city
      }
    }
    if (userData.favorite_countries instanceof Array) {
      //integer id to be converted to obj
      console.log(user.favorite_countries, '---initial user.favorite_countries')
      userData.favorite_countries.forEach((countryId: string) => {
        source.manager
          .findOne(Country, {
            where: { id: parseInt(countryId) }
          })
          .then((country) => {
            console.log(country, '--fav-country')
            /* add new country to fav if not already there */
            if (country instanceof Country && !user.favorite_countries.includes(country)) {
              if (!user.favorite_countries.includes(country)) {
                user.favorite_countries.push(country)
              }
              console.log(user.favorite_countries, '--countries array')
            }
          })
      })
      /* remove countries that are not in our array */
      user.favorite_countries = user.favorite_countries.filter((r) => {
        userData.favorite_countries.includes(r.id)
      })
      console.log(user.favorite_countries, '---user.favorite_countries filtered')
    }
    if (userData.favorite_ranges instanceof Array) {
      //integer id to be converted to obj
      console.log(user.favorite_ranges, '---initial user.favorite_ranges')
      userData.favorite_ranges.forEach((rangeId: string) => {
        source.manager
          .findOne(MountainRange, {
            where: { id: parseInt(rangeId) }
          })
          .then((range) => {
            console.log(range, '--fav-range')
            /* add new range to fav if not already there */
            if (range instanceof MountainRange && !user.favorite_ranges.includes(range)) {
              if (!user.favorite_ranges.includes(range)) {
                user.favorite_ranges.push(range)
              }
              console.log(user.favorite_ranges, '--ranges array')
            }
          })
      })
      /* remove ranges that are not in our array */
      user.favorite_ranges = user.favorite_ranges.filter((r) => {
        userData.favorite_ranges.includes(r.id)
      })
      console.log(user.favorite_ranges, '---user.favorite_ranges filtered')
    }
    if (userData.hiking_level) {
      user.hiking_level = userData.hiking_level
    }
    rep.save(user).then(() => {
      console.log(user, '--updated-user')

      req.logIn(user, function(err) {
        if (err) {
          console.log(err)
        }
      })

      if (validateEmail) {
        //todo resend email validation on every email change
      }

      req.session.save(function(err) {
        console.log(err)
      })
      req.flash('success', 'User successfully updated successfully')
      res.redirect('/me')
    })
  }

  static async updateAvatar(req: Request, res: Response) {
    if (!req.isAuthenticated()) {
      req.flash('danger', 'Permission denied')
      res.redirect('/login')
    }
    console.log(req.user, '--authenticated info')

    /* if no file uploaded, skip */
    if (!req.files || Object.keys(req.files).length === 0) {
      req.flash('danger', 'File missing')
      res.redirect('/me/set')
    }

    const { avatar } = req.files
    console.log(avatar, '--avatar')
    /* if file type not matched, skip */
    if (!avatar) {
      req.flash('danger', 'File missing')
      res.redirect('/me/set')
    }
    /* user to set avatar to */
    console.log(req.user, '--found user')
    const user =
      req.user && 'id' in req.user
        ? await rep.findOne({
          where: { id: <number>req.user?.id },
          relations: {
            favorite_countries: {
              continent: false
            },
            favorite_ranges: {
              mountains: false
            }
          }
        })
        : null

    /* store file on server and then update user.avatar field */
    const av = await ImageHandlerController.create(avatar)
    console.log(av, '--av')
    if (av) {
      user.avatar = av
      req.logIn(user, function(err) {
        if (err) {
          console.log(err)
        }
      })
      req.session.save(function(err) {
        console.log(err)
      })
      rep.save(user).then(() => {
        req.flash('success', 'Avatar updated successfully')
        res.redirect('/me/set')
      })
    }
  }

  static async validateEmail(req: Request, res: Response) {
    /* if no file uploaded, skip */
    if (!req.params.code) {
      req.flash('danger', 'Wrong url. Please check before trying again.')
      res.redirect('/')
    }

    /* user to set avatar to */
    const user = await rep.findOneBy({ factor: req.params.code })
    /* if no file uploaded, skip */
    if (!user) {
      req.flash('danger', 'Something is missing. Please check email link before trying again.')
      res.redirect('/')
    }
    console.log(user, '--found user')
    user.verified = true
    user.setFactor()

    req.logIn(user, function(err) {
      if (err) {
        console.log(err)
      }
    })
    req.session.save(function(err) {
      console.log(err)
    })
    rep.save(user).then((r) => {
      console.log(r, '--user rep save response')
      req.flash('success', 'Account activated successfully!')
      res.redirect('/me')
    })
  }

  static async remove(req: Request, res: Response) {
    const { id } = req.params
    const user = await rep.findOne({
      where: { id: parseInt(id) }
    })
    await rep.remove(user)
    res.status(200).json({ message: 'ok' })
  }
}
