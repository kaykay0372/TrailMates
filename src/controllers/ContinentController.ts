import { Request, Response } from 'express'
import { source } from '../data-source'
import { Continent } from '../database/entities/Continent'
import { ParsedQs } from 'qs'

const Rep = source.getRepository(Continent)
export class ContinentController {
  static async all() {
    return await Rep.find()
  }

  static async serialize(query: ParsedQs | null = null) {
    const qb = Rep.createQueryBuilder('continent').select('continent.id', 'id').addSelect('continent.name', 'name')

    if (query) {
      if (query.q) qb.where('continent.name like :q', { q: '%' + query.q + '%' })
    }

    return await qb.orderBy('name', 'ASC').getRawMany()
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
    const item = new Continent()
    item.name = name
    await Rep.save(item)
    return res.status(200).json({ message: 'Continent created successfully', item })
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params
    const { name } = req.body
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    item.name = name
    await Rep.save(item)
    return res.status(200).json({ message: 'Continent updated successfully', item })
  }

  static async remove(req: Request, res: Response) {
    const { id } = req.params
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    await Rep.remove(item)
    return res.status(200).json({ message: 'Continent deleted successfully', item })
  }
}
