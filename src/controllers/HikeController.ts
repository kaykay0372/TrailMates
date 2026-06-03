import { Request, Response } from 'express'
import { source } from '../data-source'
import { Hike } from '../database/entities/Hike'
import moment from 'moment'
import { TrailTypeController } from './TrailTypeController'
import { ContinentController } from './ContinentController'
import { CountryController } from './CountryController'
import { MountainRangeController } from './MountainRangeController'
import { MountainController } from './MountainController'
import { csrfSync } from 'csrf-sync'
import { User } from '../database/entities/User'
import { TrailType } from '../database/entities/TrailType'
import { Mountain } from '../database/entities/Mountain'
import { HikePoint } from '../database/entities/HikePoint'
import { HikePointController } from './HikePointController'
import { ObjectLiteral } from 'typeorm'

const { generateToken } = csrfSync()

const Rep = source.getRepository(Hike)

export class HikeController {
  static async all() {
    return await Rep.createQueryBuilder('hike')
      .leftJoin('hike.created_by', 'creator')
      .leftJoin('hike.trail_type', 'type')
      .leftJoin('hike.start_location', 'start_location')
      .leftJoin('hike.end_location', 'end_location')
      .leftJoin('hike.points', 'points')
      .orderBy('hike.start_date', 'ASC')
      .addOrderBy('hike.distance', 'ASC')
      .addOrderBy('hike.name', 'ASC')
      .select(['hike', 'creator', 'type', 'start_location', 'points'])
      .getMany()
  }

  static async serialize(req: any | null = [], extra: any | null = []) {
    /* hikes query builder */
    const qb = Rep.createQueryBuilder('hike')
      .leftJoin('hike.created_by', 'creator')
      .leftJoin('hike.trail_type', 'type')
      .leftJoin('hike.start_location', 'start_location')
      .leftJoin('start_location.mountain', 'mountain')
      .leftJoin('mountain.country', 'country')
      .leftJoin('mountain.range', 'range')
      .leftJoin('country.continent', 'continent')
      .leftJoin('hike.end_location', 'end_location')
      .select('hike.id', 'id')
      .addSelect('hike.name', 'name')
      .addSelect('hike.image', 'image')
      .addSelect('hike.description', 'description')
      .addSelect('hike.created_at', 'created_at')
      .addSelect('hike.updated_at', 'updated_at')
      .addSelect('hike.start_date', 'start_date')
      .addSelect('hike.end_date', 'end_date')
      .addSelect('hike.started_on', 'started_on')
      .addSelect('hike.completed_on', 'completed_on')
      .addSelect('hike.hiking_level', 'hiking_level')
      .addSelect('hike.avg_duration', 'avg_duration')
      .addSelect('hike.elevation', 'elevation')
      .addSelect('hike.distance', 'distance')
      .addSelect('hike.max_altitude', 'max_altitude')
      .addSelect('hike.privacy_type', 'privacy_type')
      .addSelect('hike.status', 'status')
      .addSelect('start_location.name', 'startFrom')

    /* get query parameters filter */
    if (req) {
      if (req.query) if (req.query.q) qb.where('hike.name like :q', { q: '%' + req.query.q + '%' })

      /* route parameters filter */
      if (req.params?.creator) qb.andWhere('creator.id = :cr', { cr: req.params.creator })

      /* post filters submitted */
      if (req.body) {
        /* hike duration filter */
        if (req.body?.durationFilter) {
          const durationLimits = req.body.durationFilter.split(',')
          qb.andWhere('hike.avg_duration >= :admin', { admin: parseInt(durationLimits[0]) * 60 })
          qb.andWhere('hike.avg_duration <= :admax', { admax: parseInt(durationLimits[1]) * 60 })
        }

        /* hike distance filter */
        if (req.body?.distanceFilter) {
          const distanceLimits = req.body.distanceFilter.split(',')
          qb.andWhere('hike.distance >= :dmin', { dmin: parseInt(distanceLimits[0]) * 1000 })
          qb.andWhere('hike.distance <= :dmax', { dmax: parseInt(distanceLimits[1]) * 1000 })
        }

        /* hike elevation filter */
        if (req.body?.elevationFilter) {
          const elevationLimits = req.body.elevationFilter.split(',')
          qb.andWhere('hike.elevation >= :emin', { emin: parseInt(elevationLimits[0]) })
          qb.andWhere('hike.elevation <= :emax', { emax: parseInt(elevationLimits[1]) })
        }
        /* hike level filter */
        const hikeLevel = req.body.hikeLevel
        if (hikeLevel instanceof Array) {
          const levelConditions: string[] = [],
            levelPars: ObjectLiteral = {}
          hikeLevel.forEach(function (l, index) {
            levelConditions.push('hike.hiking_level = :l' + index)
            levelPars['l' + index] = l
          })
          qb.andWhere('(' + levelConditions.join(' or ') + ')', levelPars)
        } else if (hikeLevel) qb.andWhere('hike.hiking_level = :level', { level: hikeLevel })

        /* hike type filter [circular, out & back...] */
        const hikeType = req.body.hikeType
        if (hikeType instanceof Array) {
          const typeConditions: ObjectLiteral = [],
            typePars: ObjectLiteral = {}
          hikeType.forEach(function (l, index) {
            typeConditions.push('type.id = :t' + index)
            typePars['t' + index] = parseInt(l)
          })
          qb.andWhere('(' + typeConditions.join(' or ') + ')', typePars)
        } else if (hikeType) qb.andWhere('type.id = :type', { type: parseInt(hikeType) })

        /* hike in chosen mountains continents */
        const continentsFilter = req.body.continentsFilter
        if (continentsFilter instanceof Array) {
          const continConditions: ObjectLiteral = [],
            continPars: ObjectLiteral = {}
          continentsFilter.forEach(function (l, index) {
            continConditions.push('continent.id = :co' + index)
            continPars['co' + index] = parseInt(l)
          })
          qb.andWhere('(' + continConditions.join(' or ') + ')', continPars)
        } else if (continentsFilter) qb.andWhere('continent.id = :continent', { continent: parseInt(continentsFilter) })

        /* hike in chosen mountains countries */
        const countryFilter = req.body.countryFilter
        if (countryFilter instanceof Array) {
          const countryConditions: ObjectLiteral = [],
            countryPars: ObjectLiteral = {}
          countryFilter.forEach(function (l, index) {
            countryConditions.push('country.id = :y' + index)
            countryPars['y' + index] = parseInt(l)
          })
          qb.andWhere('(' + countryConditions.join(' or ') + ')', countryPars)
        } else if (countryFilter) qb.andWhere('country.id = :country', { country: parseInt(countryFilter) })

        /* hike in chosen mountains ranges */
        const rangeFilter = req.body.rangeFilter
        if (rangeFilter instanceof Array) {
          const rangeConditions: ObjectLiteral = [],
            rangePars: ObjectLiteral = {}
          rangeFilter.forEach(function (l, index) {
            rangeConditions.push('range.id = :ra' + index)
            rangePars['ra' + index] = parseInt(l)
          })
          qb.andWhere('(' + rangeConditions.join(' or ') + ')', rangePars)
        } else if (rangeFilter) qb.andWhere('range.id = :range', { range: parseInt(rangeFilter) })

        /* hike in chosen mountains mountains */
        const mountainFilter = req.body.mountainFilter
        if (mountainFilter instanceof Array) {
          const mountainConditions: ObjectLiteral = [],
            mountainPars: ObjectLiteral = {}
          mountainFilter.forEach(function (l, index) {
            mountainConditions.push('mountain.id = :mo' + index)
            mountainPars['mo' + index] = parseInt(l)
          })
          qb.andWhere('(' + mountainConditions.join(' or ') + ')', mountainPars)
        } else if (mountainFilter) qb.andWhere('mountain.id = :mountain', { mountain: parseInt(mountainFilter) })
      }
    }

    if (extra) {
      /* route parameters filter */
      if (extra.creator) qb.andWhere('creator.id = :cr', { cr: extra.creator })
    }
    // console.log(qb.getSql(), qb.getParameters())

    return await qb
      .groupBy('hike.id')
      .orderBy('hike.start_date', 'ASC')
      .addOrderBy('hike.distance', 'ASC')
      .addOrderBy('hike.name', 'ASC')
      .getRawMany()
  }

  static async renderAll(req: Request, res: Response) {
    const items = await Rep.find()
    return res.status(200).json({
      data: items
    })
  }

  static async myHikes(req: Request, res: Response) {
    if (!req.isAuthenticated()) {
      req.session.originalUrl = req.originalUrl
      req.flash('danger', 'You need to login before checking your hikes.')
      return res.redirect('/login')
    }

    req.session.siteTitle = 'TrailMates | Plan your own hikes or join your dream ones'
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

    const extra =
      req.user && 'id' in req.user
        ? {
            creator: req.user.id
          }
        : null
    const items = await HikeController.serialize(req, extra)
    res.render('pages/my-hikes', {
      title: 'My hikes',
      back: 'dark',
      hikes: items,
      hikeLevels: req.hikeLevels,
      hikeTypes: types,
      continents: continents,
      countries: countries,
      ranges: ranges,
      user: req.user,
      mountains: mountains,
      query: req.body,
      page: 'my-hikes',
      moment: moment
    })
  }

  static async new(req: Request, res: Response) {
    if (!req.isAuthenticated()) {
      req.session.originalUrl = req.originalUrl
      req.flash('danger', 'You need to login before planning hikes.')
      return res.redirect('/login')
    }

    const hike = new Hike()
    /* fetch trail types */
    const types = await TrailTypeController.serialize()
    req.session.siteTitle = 'TrailMates | Plan a hike'
    res.locals.session = req.session
    res.render('pages/hike-new', {
      title: 'Hike planner',
      user: req.user,
      moment: moment,
      hike: hike,
      types: types,
      query: req.query,
      back: 'dark',
      page: 'hike-planner',
      layout: 'layout-back',
      backTo: '/hikes',
      csrfToken: generateToken(req, true) //regenerate csrf token
    })
  }

  /*
    import fetch from 'node-fetch'; // npm install node-fetch
import { APIKeyService } from '../../../services/apikey.service';

const response = await fetch(https://api.geoapify.com/v1/routing?waypoints=45.604131,24.618298|45.60314965773807,24.622159867718324|45.5975953,24.6774564|45.607835,24.717217|45.5995641,24.7361706&mode=hike&details=route_details,elevation&apiKey=YOUR_API_KEY);
const data = await response.json();

console.log(data);
     */

  static async create(req: Request, res: Response) {
    if (!req.isAuthenticated()) {
      req.flash('danger', 'You need to login before planning create hikes.')
      return res.redirect('/login')
    }
    const { name, start_date, end_date, hiking_level, hikeType, mountain, legs } = req.body
    // res.json(req.body)
    const user =
      req.user && 'id' in req.user
        ? await source.getRepository(User).findOne({
            where: { id: <number>req.user?.id }
          })
        : null
    const item = new Hike()
    item.name = name
    item.start_date = start_date
    item.end_date = end_date
    item.hiking_level = hiking_level
    item.created_by = user
    item.trail_type = await source.manager.getRepository(TrailType).findOneBy({ id: parseInt(hikeType) })

    const legsJson = JSON.parse(legs)
    item.distance = legsJson.distance
    item.avg_duration = Math.ceil((legsJson.time / 60) * 1.2)
    item.best_duration = Math.ceil(legsJson.time / 60) //estimated with no breaks
    item.worst_duration = Math.ceil((legsJson.time / 60) * 1.5)

    Rep.create(item)
    await Rep.insert(item)

    if (item instanceof Hike) {
      /* set the hike itinerary points & locations */
      const points = legsJson.waypoints
      /* the segments number between every 2 points succession: first leg will impact the second point */
      const segments = legsJson.legs
      const locations: ObjectLiteral = {}

      /* the location mountain parent */
      const m = await source.manager.getRepository(Mountain).findOneBy({ id: parseInt(mountain) })

      /* create hike points for each waypoint*/
      console.log(points, '---> points json')
      let count = 1
      for (const point of points) {
        console.log(points.length, '---> points.length', count)
        const i = point.original_index
        const prior = count > 1 ? locations[count - 1] : null

        console.log(point, '---> point and prior location: ', prior)
        const hikePoint = await HikePointController.findOrCreate(
          point.details, // point details to create locations from
          item, // parent hike
          m, //mountain object
          prior, // if the case, prior location info to store time, distance vs prior
          i + 1, // sorting hike points
          segments[i - 1] //when prior point, there are indicators to store: distance, time, elevation gain
        )
        if (hikePoint instanceof HikePoint) {
          console.log(hikePoint, '---> hikePoint found or created')
          if (count == 1) item.start_location = hikePoint.location
          if (count == points.length) item.start_location = hikePoint.location
          locations[count] = hikePoint.location
          count++
        }
      }

      console.log(locations, '---> hikePoint locations')

      let elevationGain = 0,
        elevationLoss = 0,
        maxAltitude = 0
      segments.forEach((leg: { steps: { elevation_gain: number; elevationLoss: number; elevation: number }[] }) => {
        leg.steps.forEach((s: { elevation_gain: number; elevationLoss: number; elevation: number }) => {
          if (s.elevation_gain > 0) elevationGain += s.elevation_gain
          if (s.elevationLoss < 0) elevationLoss += s.elevationLoss
          if (maxAltitude < s.elevation) maxAltitude = <number>s.elevation
        })
      })

      /* complete hike info */
      item.elevation = elevationGain
      item.elevation_loss = elevationLoss
      item.max_altitude = maxAltitude
      // console.log(hikePoints, '---> hikePoints')
      // item.points = hikePoints
      await Rep.save(item)
    }

    console.log(item, '--hike stored')

    //todo store me as first member & owner
    //todo highlight next steps: 1. add hike image, add hike description, change hike privacy settings by publishing it
    //todo send email confirmation on successfull hike publishing with link to share among friends
    req.flash('success', "Your hike has been saved. It's time to review and publish when you're ready.")
    res.redirect('/hikes/' + item.id)
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params
    const { name } = req.body
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    item.name = name
    await Rep.save(item)
    return res.status(200).json({ message: 'TrailType updated successfully', item })
  }

  static async one(req: Request, res: Response) {
    const { id } = req.params
    const item = await Rep.findOne({
      where: { id: parseInt(id) },
      relations: {
        trail_type: {
          hikes: false
        },
        created_by: {
          hikes: false
        },
        points: {
          location: true
        },
        members: {
          hike: false
        },
        start_location: {
          starting_hikes: false,
          mountain: {
            country: true
          }
        }
      }
    })

    if (!item || !(item instanceof Hike)) {
      req.flash('danger', 'Hike not found')
      res.redirect('/')
    }

    req.session.siteTitle = 'TrailMates | ' + item?.name
    res.locals.session = req.session

    // console.log(item.points)
    res.status(200).render('pages/hike', {
      hike: item,
      user: req.user,
      title: 'Hiking trail',
      back: 'light',
      page: 'hike',
      members: item?.members, //confirmed members for this hike, starting with its  owner
      itinerary: item?.points, //hike_points associated with this hike
      backTo: '/',
      moment: moment
    })
  }

  static async remove(req: Request, res: Response) {
    const { id } = req.params
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    await Rep.remove(item)
    return res.status(200).json({ message: 'TrailType deleted successfully', item })
  }
}
