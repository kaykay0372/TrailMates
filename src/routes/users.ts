import express from 'express'
export const usersRoute = express.Router()

/**
 * @desc Display all the users for admins alone if wish to ban somebody
 */
usersRoute.get('/', (req, res) => {
  res.locals.session = req.session
  res.send(1)
})

/**
 * @desc Display selected user's profile by hike owner and members
 */
usersRoute.get('/:id', (req, res) => {
  res.locals.session = req.session
  res.send(2)
})
