import express from 'express'
export const legalRoutes = express.Router()

/**
 * Display terms page
 */
legalRoutes.get('/terms', (req, res, next) => {
  res.locals.session = req.session
  // console.log(q + " where " + conditions.join(' and ')); //send the error on to the error handler
  res.render('pages/hikes', {
    title: 'terms',
    query: req.query,
    back: 'light',
    page: 'terms'
  })
  next()
})
/**
 * Display privacy page
 */
legalRoutes.get('/privacy', (req, res, next) => {
  res.locals.session = req.session
  // console.log(q + " where " + conditions.join(' and ')); //send the error on to the error handler
  res.render('pages/hikes', {
    title: 'privacy',
    query: req.query,
    back: 'light',
    page: 'privacy'
  })
  next()
})
