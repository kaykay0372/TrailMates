import { Request, Response } from 'express'
import { source } from '../data-source'
import { HikePoint } from '../database/entities/HikePoint'
import { Location } from '../database/entities/Location'
import { Hike } from '../database/entities/Hike'
import { LocationController } from './LocationController'
import { Mountain } from '../database/entities/Mountain'

const Rep = source.getRepository(HikePoint)

export class HikePointController {
  static async all() {
    return await Rep.find()
  }

  static async findOrCreate(
    data: any,
    hike: Hike,
    mountain?: Mountain,
    prior?: Location,
    sort?: number,
    leg?: { time: number; distance: number; steps: any[] }
  ) {
    /* check if location exists */
    const location = await LocationController.findOrCreate(data, mountain)

    if (location instanceof Location) {
      /* check if country exists */
      if (prior) {
        const item = await Rep.createQueryBuilder('hp')
          .innerJoin('hp.hike', 'h')
          .innerJoin('hp.location', 'l')
          .innerJoin('hp.prior_location', 'pl')
          .where('l.id = :location', { location: location.id })
          .andWhere('pl.id = :prior', { prior: prior.id })
          .andWhere('h.id = :h', { h: hike.id })
          .getOne()

        if (item instanceof HikePoint) return item
      } else if ('id' in location) {
        const item = await Rep.createQueryBuilder('hp')
          .innerJoin('hp.hike', 'h')
          .innerJoin('hp.location', 'l')
          .where('l.id = :location', { location: location.id })
          .andWhere('hp.prior_location is null')
          .andWhere('h.id = :h', { h: hike.id })
          .getOne()

        console.log('--found hike point:', item)
        if (item instanceof HikePoint) return item
      }

      const hikePoint = new HikePoint()
      hikePoint.hike = hike
      if (prior) {
        console.log(location, location.elevation, '--location.elevation')
        console.log(prior, prior.elevation, '--prior location.elevation')

        hikePoint.prior_location = prior

        // if prior, we have route directions
        hikePoint.avg_duration_from_prior = leg.time / 60
        hikePoint.distance_from_prior = leg.distance //meters
        hikePoint.steps = leg.steps

        let elevationGain = 0
        const stepCount = 1
        leg.steps.forEach((s) => {
          elevationGain += s.elevation_gain

          if (stepCount == 1 && !prior.elevation) prior.elevation = s.elevation

          if (stepCount == leg.steps.length) location.elevation = s.elevation
        })
        hikePoint.elevation_gain_from_prior = elevationGain

        await source.manager.getRepository(Location).save(location)
        await source.manager.getRepository(Location).save(prior)
      }
      hikePoint.location = location
      hikePoint.sort_order = sort || 1
      /* create city if missing, create country from details.country, then a county from details.county and lastly assign the city */

      Rep.create(hikePoint)
      await Rep.insert(hikePoint)
      return hikePoint
    }
  }

  static async serialize(req: any = null) {
    const qb = Rep.createQueryBuilder('point')
      .innerJoin('point.hike', 'hike')
      .leftJoin('point.prior_location', 'prior_location')
      .leftJoin('point.location', 'location')
      .leftJoin('location.mountain', 'mountain')
      .select('point.id', 'id')
      .addSelect('point.sort_order', 'sort_order')
      .addSelect('point.avg_duration_from_prior', 'avg_duration_from_prior')
      .addSelect('point.distance_from_prior', 'distance_from_prior')
      .addSelect('point.is_start', 'is_start')
      .addSelect('point.is_end', 'is_end')
      .addSelect('prior_location.id', 'prior_location')
      .addSelect('location.id', 'location')

    if (req) {
      /* id param is only sent from the hike controller while showing one hike page */
      if (req.params.id) qb.andWhere('hike.id = :hi', { hi: req.params.id })

      if (req.params.location) qb.andWhere('location.id = :lo', { lo: req.params.location })

      if (req.params.prior_location) qb.andWhere('prior_location.id = :plo', { plo: req.params.prior_location })

      if (req.params.mountain) qb.andWhere('mountain.id = :mo', { mo: req.params.mountain })
    }

    return await qb.orderBy('point.name', 'ASC').getRawMany()
  }

  static async renderAll(req: Request, res: Response) {
    const items = await Rep.find()
    return res.status(200).json({
      data: items
    })
  }

  static async create(req: Request, res: Response) {
    const { hike } = req.body
    const item = new HikePoint()
    item.hike = hike
    await Rep.save(item)
    return res.status(200).json({ message: 'Hike point created successfully', item })
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params
    const { hike } = req.body
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    item.hike = hike
    await Rep.save(item)
    return res.status(200).json({ message: 'TrailType updated successfully', item })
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
