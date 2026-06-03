import { Request, Response } from 'express'
import { source } from '../data-source'
import { MountainRange } from '../database/entities/MountainRange'

const Rep = source.getRepository(MountainRange)

export class MountainRangeController {
  static async all() {
    return await Rep.find()
  }

  static async selectNames(query: any | null) {
    const qb = Rep.createQueryBuilder('range').select('range.id', 'id').addSelect('range.name', 'text')

    if (query) {
      if (query.q) qb.where('range.name like :q', { q: '%' + query.q + '%' })
    }
    return await qb.orderBy('name', 'ASC').getRawMany()
  }

  static async serialize(query: any = null) {
    const qb = Rep.createQueryBuilder('range')
      .leftJoin('range.mountains', 'mountain')
      .leftJoin('mountain.country', 'country')
      .leftJoin('country.continent', 'continent')
      .select('range.id', 'id')
      .addSelect('range.name', 'name')
      .addSelect('GROUP_CONCAT(distinct country.id)', 'countries')
      .addSelect('GROUP_CONCAT(distinct continent.id)', 'continents')
      .addSelect('GROUP_CONCAT(distinct mountain.id)', 'mountains')

    if (query) {
      if (query.q) qb.where('range.name like :q', { q: '%' + query.q + '%' })
    }
    return await qb.orderBy('name', 'ASC').groupBy('range.id').getRawMany()
  }

  static async renderAll(req: Request, res: Response) {
    console.log('serving from db')
    const items = await Rep.find()
    return res.status(200).json({
      data: items
    })
  }

  static async create(req: Request, res: Response) {
    const { name } = req.body
    const item = new MountainRange()
    item.name = name
    await Rep.save(item)
    return res.status(200).json({ message: 'MountainRange created successfully', item })
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params
    const { name } = req.body
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    item.name = name
    await Rep.save(item)
    return res.status(200).json({ message: 'MountainRange updated successfully', item })
  }

  static async remove(req: Request, res: Response) {
    const { id } = req.params
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    await Rep.remove(item)
    return res.status(200).json({ message: 'MountainRange deleted successfully', item })
  }
}
