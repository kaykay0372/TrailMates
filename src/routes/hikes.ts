import express from 'express'
import { HikeController } from '../controllers/HikeController'

export const hikesRoute = express.Router()
import { csrfSync } from 'csrf-sync'

const { csrfSynchronisedProtection } = csrfSync({
  getTokenFromRequest: (req) => {
    return req.body.CSRFToken //make sure our submitted csrf field is checked
  }
})

/**
 * list hikes page
 * User is able to filter hikes by keywords from name, descriptions or associated hike points locations
 */
hikesRoute.get('/', HikeController.myHikes)

/**
 * user submitted hikes filter
 */
hikesRoute.post('/', (req, res) => {
  // filter my hikes
  res.set('post filters on my hikes')
})

/**
 * list hikes page
 * User is able to filter hikes by keywords from name, descriptions or associated hike points locations
 */
hikesRoute.get('/new', HikeController.new)

/**
 * user submitted hikes filter
 */
hikesRoute.post('/new', csrfSynchronisedProtection, HikeController.create)

/**
 * Show selected hike's details
 * User is able to view more details and choose to request participation
 * if not authenticated, on participation request to join,
 * session will keep desired action, will redirect user to register/login,
 * then perform desired action and redirect user to the hike's page as participant
 */
hikesRoute.get('/:id', HikeController.one)

/**
 * As hike owner, submit the edited hike form
 */
hikesRoute.post('/:id', (req, res) => {
  req.session.siteTitle = 'TrailMates | Join us to plan your hikes'
  res.locals.session = req.session
  res.set('post id')
})

/**
 * As hike owner, submit the edited hike form
 */
hikesRoute.delete('/:id', (req, res) => {
  req.session.siteTitle = 'TrailMates | Join us to plan your hikes'
  res.locals.session = req.session
  res.set('delete id')
})
