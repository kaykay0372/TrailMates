import express from 'express'

import {
  AlternativeValidationError,
  FieldValidationError,
  GroupedAlternativeValidationError,
  UnknownFieldsError
} from 'express-validator'


declare module 'express-session' { /* add extra fields used */
  interface SessionData {
    siteTitle: string;
    originalUrl: string;
  }
}

declare global {
  export interface Error {
    status?: number;
  }

  namespace Express {

    export interface Request {
      flash(
        type: string,
        message: (
          | AlternativeValidationError
          | GroupedAlternativeValidationError
          | UnknownFieldsError
          | FieldValidationError
          | any
        )[]
      ): number

      flash(type: string, format: string, ...args: any[]): number

      hikeLevels: ['beginner', 'intermediate', 'expert']

      user?: User | null
    }
  }
}

declare function flash(): express.RequestHandler

export = flash
