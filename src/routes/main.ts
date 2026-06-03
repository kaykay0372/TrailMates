/* main routes */
import express from 'express'
import moment from 'moment'
import { TrailTypeController } from '../controllers/TrailTypeController'
import { ContinentController } from '../controllers/ContinentController'
import { CountryController } from '../controllers/CountryController'
import { MountainController } from '../controllers/MountainController'
import { HikeController } from '../controllers/HikeController'
import { MountainRangeController } from '../controllers/MountainRangeController'
import Logger from '../utils/logger'

export const homeRoute = express.Router()

/**
 * Display home page with default settings data
 * User is able to filter hikes by keywords from name, descriptions or associated hike points locations
 */
homeRoute.get('/', async (req, res) => {
  /* redirect to user setup if no firstname saved */
  if (req.isAuthenticated() && !('first_name' in req.user)) {
    console.log(req.user)
    req.flash('danger', 'Update your profile to enjoy TrailMates features')
    res.redirect('/me/set')
  }

  req.session.siteTitle = 'TrailMates | Browse available hikes | Join us to plan your own'
  res.locals.session = req.session
  res.locals.user = req.user
  res.locals.authenticated = req.isAuthenticated()

  /* fetch trail types */
  const types = await TrailTypeController.serialize()
  /* fetch continents */
  const continents = await ContinentController.serialize()
  /* fetch countries */
  const countries = await CountryController.serialize()
  /* fetch ranges */
  const ranges = await MountainRangeController.serialize()
  /* fetch mountains */
  const mountains = await MountainController.serialize()

  await HikeController.serialize(req).then(function(hikes) {
    /* get the hikes according to priorly prepared sql data using the helper's queryAll method */
    /* render page with all data */
    res.render('pages/home', {
      hikes: hikes,
      query: req.body,
      title: 'home',
      back: 'dark',
      hikeLevels: req.hikeLevels,
      hikeTypes: types,
      continents: continents,
      countries: countries,
      ranges: ranges,
      user: req.user,
      mountains: mountains,
      page: 'home',
      moment: moment
    })
  })
})

/**
 * user submitted home page filter form
 */
homeRoute.post('/', async (req, res) => {
  req.session.siteTitle = 'TrailMates | Filtered hikes | Join us to plan your own'
  res.locals.session = req.session

  /* fetch trail types */
  const types = await TrailTypeController.serialize()
  /* fetch continents */
  const continents = await ContinentController.serialize()
  /* fetch countries */
  const countries = await CountryController.serialize()
  /* fetch ranges */
  const ranges = await MountainRangeController.serialize()
  /* fetch mountains */
  const mountains = await MountainController.serialize()
  /* fetch db data then render page */
  await HikeController.serialize(req).then(function(hikes) {
    /* get the hikes according to priorly prepared sql data using the helper's queryAll method */
    /* render page with all data */
    res.render('pages/home', {
      hikes: hikes,
      query: req.body,
      title: 'home',
      back: 'dark',
      hikeLevels: req.hikeLevels,
      hikeTypes: types,
      continents: continents,
      countries: countries,
      ranges: ranges,
      user: req.user,
      mountains: mountains,
      page: 'home',
      moment: moment
    })
  })
})
