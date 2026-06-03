import compression from 'compression'
import express from 'express'
import Logger from './utils/logger'
import http from 'http'
import https from 'https'
import fs from 'fs'
// import helmet from 'helmet'
import { Application } from 'express'
import 'dotenv/config'
import path from 'path'
import session from 'express-session'
import passport from 'passport'
import passportConfig from './config/passport'

passportConfig(passport)
import fileUpload from 'express-fileupload'
import expressLayouts from 'express-ejs-layouts'
import { runSeeders } from 'typeorm-extension'
import bodyParser from 'body-parser'
import flash from 'connect-flash'
import { source } from './data-source'
import { routes } from './routes'

const app: Application = express()

//protect server requests with helmet
// app.use(
//   helmet.contentSecurityPolicy({
//     directives: {
//       'script-src': ['\'self\'', 'unpkg.com', 'api.mapbox.com']
//     }
//   })
// )
//compress app to reduce size
app.use(compression())
app.use(bodyParser.urlencoded({ extended: true }))

app.use(
  session({
    secret: process.env.SECRET,
    resave: true,
    saveUninitialized: true,
    cookie: { secure: true }
    /* {secure: true, maxAge: 1000 * 60 * 60 * 24 * 7 //1 week} in production*/
  })
)

app.use(passport.initialize())
app.use(passport.session())
app.use(flash())

app.set('trust proxy', 1) // Trust first proxy

// Set Templating Engine
app.set('view engine', 'ejs')
app.set('layout', 'layout.ejs') //set the default layout structure for every page
app.set('views', __dirname + '/views') //set templates location
app.enable('verbose errors') //to use errors in our templates
if (process.env.NODE_ENV === 'production') app.disable('verbose errors') //disable in production


/* setup styles & scripts from the installed node_modules */
app.use('/js', express.static(path.join(__dirname, '../node_modules/jquery/dist')))
app.use('/js', express.static(path.join(__dirname, '../node_modules/jquery-ui/dist')))
app.use('/css', express.static(path.join(__dirname, '../node_modules/bootstrap/dist/css')))
app.use('/css', express.static(path.join(__dirname, '../node_modules/select2/dist/css')))
app.use('/js', express.static(path.join(__dirname, '../node_modules/bootstrap/dist/js')))
app.use('/css', express.static(path.join(__dirname, '../node_modules/bootstrap-slider/dist/css')))
app.use('/js', express.static(path.join(__dirname, '../node_modules/bootstrap-slider/dist')))
app.use('/js', express.static(path.join(__dirname, '../node_modules/select2/dist/js')))
app.use('/js', express.static(path.join(__dirname, '../node_modules/apexcharts/dist')))
app.use('/flatpickr', express.static(path.join(__dirname, '../node_modules/flatpickr/dist')))
app.use('/js', express.static(path.join(__dirname, '../public/scripts')))
app.use('/css', express.static(path.join(__dirname, '../public/css')))
app.use('/images', express.static(path.join(__dirname, '../public/images')))
app.use('/images', express.static(path.join(__dirname, '../public/images/uploads')))
app.use('/images', express.static(path.join(__dirname, '/public/images')))
app.use('/images', express.static(path.join(__dirname, '/public/images/uploads')))


app.use(expressLayouts)
app.use(express.static(path.join(__dirname, 'public'))) // set static files location
app.use(
  fileUpload({
    limits: {
      //prevent users from uploading huge files in an attempt to DoS attack our server
      fileSize: 10 * 1024 * 1024 // 10MB
    },
    abortOnLimit: true
  })
)

/* seeders */
source
  .initialize()
  .then(async () => {
    if (source.options.logging) {
      await source.synchronize(true) /* sync database entities */
      /* if dev, basically */
      await runSeeders(source, {
        seeds: ['src/database/seeding/seeds/*{.ts,.js}']
      }) /* seed database with initial data */
    }
  })
  .catch((error) => console.log(error))

app.use(function(req, res, next) {
  if (req.method && !req.url.includes('.')) {
    res.locals.message = req.flash()
    const link = req.method + ' ' +
      (req.secure ? 'https' : 'http') + '://' +
      req.headers.host + req.originalUrl
    Logger.info(link)
  }
  // console.log(req.url, req.query, req.params);
  next()
})
app.use('/', routes)

/* social login requires https to test on localhost, so we will keep https in dev
while in production we use cerbot certificates that will renew periodically */
let server
if (process.env.NODE_ENV == 'development') {
// Read SSL certificate and key files
  const options = {
    key: fs.readFileSync(path.join(__dirname, process.env.SSL_KEY)),
    cert: fs.readFileSync(path.join(__dirname, process.env.SSL_CERT))
  }
  // Create HTTPS server for dev
  server = https.createServer(options, app)

} else {
// Create http server for prod, where different ssl certificates are renewed automatically
  server = http.createServer(app)
}
// Make the web application listen for HTTP/S requests
server.listen(process.env.PORT, () => {
  Logger.info(`Server is running on port ${process.env.PORT}`)
  console.log(`TrailMates app running on https on port ${process.env.PORT}`)
})
