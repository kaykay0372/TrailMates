import { createWriteStream } from 'fs'
import { extension } from 'mime-types'
import axios from 'axios'
import sanitize from 'sanitize-filename'
import { randomUUID } from 'node:crypto'

import { basename, extname, join } from 'path'
import { UploadedFile } from 'express-fileupload'

const dest = join(__dirname, '../../public/images/uploads')

export class ImageHandlerController {
  static async imageFromUrl(url: string) {
    console.log(dest, '--dest')
    return await axios({
      url,
      responseType: 'stream'
    }).then((response) => {
      return new Promise((resolve, reject) => {
        /* adding an extra uuid unique string to the image is vital to make sure we don't override content with matching names */
        let name = randomUUID() + '-' + sanitize(basename(url))
        console.log(name)
        let fileName = join(dest, name)
        if (!extname(fileName)) {
          const contentType = response.headers['content-type']
          const ext = extension(contentType)

          if (ext) {
            name += `.${ext}`
            fileName += `.${ext}`
          } else {
            console.error('Cannot detect file extension!')
          }
        }

        response.data
          .pipe(createWriteStream(fileName))
          .on('finish', () => resolve(name))
          .on('error', (e: any) => reject(e))
      })
    })
  }

  /* store a file from a submitted form */
  static async create(file: UploadedFile | UploadedFile[]) {
    if ('name' in file) {
      const name = randomUUID() + '-' + sanitize(file.name)
      const fileName = join(dest, name)
      // placing the file on the server
      file.mv(fileName, function (err: any) {
        if (err) {
          console.log(err)
          return null
        }
      })
      return name
    }
    return null
  }
}
