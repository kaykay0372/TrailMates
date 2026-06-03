import { Request, Response } from 'express'
import { source } from '../data-source'
import { HikePoint } from '../database/entities/HikePoint'

const Rep = source.getRepository(HikePoint)

export class HikeMemberController {
  static async all() {
    return await Rep.find()
  }

  static async serialize(req = null) {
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
