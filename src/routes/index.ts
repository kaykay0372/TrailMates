import express from 'express'
// Import all the routes
import { homeRoute } from './main'
import { selectRoute } from './select'
import { hikesRoute } from './hikes'
import { authRoutes } from './auth'
import { legalRoutes } from './legal'
import { meRoutes } from './me'
import { usersRoute } from './users'
import path from 'path'

export const routes = express.Router()

/* use defined routes */
routes
  .use(homeRoute)
  .use('/auth', authRoutes)
  .use('/me', meRoutes)
  .use('/users', usersRoute)
  .use('/select', selectRoute)
  .use('/hikes', hikesRoute)
  .use('/legal', legalRoutes)
  .use('/select', selectRoute)
// Route not found (404)
routes.use(function(req, res, next) {
  req.session.siteTitle = 'TrailMates | 404'
  res.locals.session = req.session
  return res.status(404)
    .render('pages/404', { url: req.url, layout: 'layout-err', back: 'light' })
    // .send({ message: 'Route'+req.url+' Not found.' });
});

// Any error
routes.use(function(err, req, res, next) {
  req.session.siteTitle = 'TrailMates | 500'
  res.locals.session = req.session
  return res.status(500)
    .render('pages/500', {
      error: err, layout: 'layout-err', back: 'light'
    })
    // .send({ error: err });
});