import { Request, Response } from 'express'
import { source } from '../data-source'
import { Mountain } from '../database/entities/Mountain'
import { Location } from '../database/entities/Location'
import { MountainRange } from '../database/entities/MountainRange'

const Rep = source.getRepository(Mountain)

export class MountainController {
  static async all() {
    return await Rep.find()
  }

  static async findOrCreate(data: any, rangeId?: number | null) {
    /* check if exists */
    let item = await Rep.findOneBy({
      name: data.name
    })
    if (item instanceof Location) return item

    item = new Mountain()
    item.name = data.name
    /* create city if missing, create country from details.country, then a county from details.county and lastly assign the city */
    if (rangeId) item.range = await source.getRepository(MountainRange).findOneBy({ id: rangeId })

    Rep.create(item)
    return await Rep.save(item)
  }

  static async selectNames(query: any | null) {
    const qb = Rep.createQueryBuilder('mountain')
      .leftJoin('mountain.country', 'country')
      .leftJoin('mountain.range', 'range')
      .select('mountain.id', 'id')
      .addSelect('mountain.name', 'text')

    if (query) {
      if (query.q) qb.where('mountain.name like :q', { q: '%' + query.q + '%' })
    }

    return await qb.orderBy('mountain.name', 'ASC').getRawMany()
  }

  static async serialize(req: any | null = null) {
    const qb = Rep.createQueryBuilder('mountain')
      .leftJoin('mountain.country', 'country')
      .leftJoin('country.continent', 'continent')
      .leftJoin('mountain.range', 'range')
      .select('mountain.id', 'id')
      .addSelect('mountain.name', 'name')
      .addSelect('country.id', 'country')
      .addSelect('continent.id', 'continent')
      .addSelect('range.id', 'range')

    if (req) {
      if (req.query && req.query.q) qb.where('mountain.name like :q', { q: '%' + req.query.q + '%' })

      if (req.params.country) qb.andWhere('country.id = :co', { co: req.params.country })

      if (req.params.range) qb.andWhere('range.id = :ra', { ra: req.params.range })
    }

    return await qb.orderBy('mountain.name', 'ASC').getRawMany()
  }

  static async renderAll(req: Request, res: Response) {
    const items = await Rep.find()
    return res.status(200).json({
      data: items
    })
  }

  static async create(req: Request, res: Response) {
    const { name } = req.body
    const item = new Mountain()
    item.name = name
    await Rep.save(item)
    return res.status(200).json({ message: 'TrailType created successfully', item })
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

  static async remove(req: Request, res: Response) {
    const { id } = req.params
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    await Rep.remove(item)
    return res.status(200).json({ message: 'TrailType deleted successfully', item })
  }
}
