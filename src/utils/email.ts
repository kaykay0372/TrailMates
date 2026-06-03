import nodemailer from 'nodemailer'
import ejs from 'ejs'
import { join } from 'path'
import Logger from './logger'

// 1) Create a transporter
// Create a transporter object
const options: any = {
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: true,
  tls: {
    rejectUnauthorized: false
  },
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
}
const transport = nodemailer.createTransport(options)

// verify connection configuration
transport.verify(function (error: any) {
  if (error) {
    console.log(error)
  } else {
    console.log('Server is ready to send emails')
  }
})

export class Mailer {
  static async sendEmail(options: { to: any; subject: any; template: any; actions?: object }) {
    // 2) Define the email options
    ejs.renderFile(
      join(__dirname, '../views/emails/' + options.template),
      {
        user: options.to,
        actions: options.actions
      },
      (err: any, data: any) => {
        Logger.info('sendEmail err '+options.to.email+", "+options.subject)
        Logger.warn(err)

        if (err) {
          console.log(err)
        } else {
          const mailOptions = {
            from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
            to: options.to.email, // list of receivers
            subject: options.subject, // Subject line
            html: data, // html body
            attachments: [
              {
                cid: 'trailmates-logo.png',
                filename: 'trailmates-logo.png',
                path: join(__dirname, '../../public/images/branding/trailmates-logo.png')
              }
            ]
          }
          // console.log(mailOptions)

          transport.sendMail(mailOptions, (error: any, info: { response: any }) => {
            if (error) {
              Logger.info('sendMail err '+options.to.email+", "+options.subject)
              Logger.warn(error)
            }
            Logger.info('Message sent: %s', info?.response)
          })
        }
      }
    )
  }
}
