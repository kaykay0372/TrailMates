import express from 'express'
import { CountryController } from '../controllers/CountryController'
import { RegionController } from '../controllers/RegionController'
import { CityController } from '../controllers/CityController'
import { MountainRangeController } from '../controllers/MountainRangeController'
import { MountainController } from '../controllers/MountainController'

export const selectRoute = express.Router()
/**
 * API endpoints to collect database info
 * fetch ranges
 */
selectRoute.get('/ranges', (req, res) => {
  MountainRangeController.selectNames(req.query).then((items) => {
    res.json({ results: items, pagination: { more: false } })
  })
})

selectRoute.get('/mountains', (req, res) => {
  MountainController.selectNames(req.query).then((items) => {
    res.json({ results: items, pagination: { more: false } })
  })
})

selectRoute.get('/countries', (req, res) => {
  CountryController.selectNames(req.query).then((items) => {
    res.json({ results: items, pagination: { more: false } })
  })
})

/**
 * fetch regions
 */
selectRoute.get('/regions', (req, res) => {
  RegionController.selectNames(req).then((items) => {
    res.json({ results: items, pagination: { more: false } })
  })
})

/**
 * fetch regions with country param
 */
selectRoute.get('/regions/:country', (req, res) => {
  RegionController.selectNames(req).then((items) => {
    res.json({ results: items, pagination: { more: false } })
  })
})

/**
 * fetch cities
 */
selectRoute.get('/cities', (req, res) => {
  CityController.selectNames(req).then((items) => {
    res.json({ results: items, pagination: { more: false } })
  })
})

/**
 * fetch cities with region param
 */
selectRoute.get('/cities/:region', (req, res) => {
  CityController.selectNames(req).then((items) => {
    res.json({ results: items, pagination: { more: false } })
  })
})
