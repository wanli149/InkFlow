declare module '*.graphql' {
  import { DocumentNode } from 'graphql'
  const value: DocumentNode
  export = value
}

declare module '~/graphql/*.graphql' {
  import { DocumentNode } from 'graphql'
  const value: any
  export default value
  export const GET_RESOURCE_LINK: DocumentNode
  export const GET_RESOURCE_LINKS_BY_POST: DocumentNode
  export const CHECK_RESOURCE_ACCESS_PERMISSION: DocumentNode
  export const ACCESS_RESOURCE_WITH_POINTS: DocumentNode
  export const ACCESS_RESOURCE_WITH_AD: DocumentNode
  export const PURCHASE_RESOURCE_DIRECT: DocumentNode
  export const REPORT_INVALID_LINK: DocumentNode
  export const GET_MY_RESOURCE_ACCESS_RECORDS: DocumentNode
  export const GET_MY_INVITE_INFO: DocumentNode
  export const GET_INVITE_RECORDS: DocumentNode
  export const USE_INVITE_CODE: DocumentNode
  export const GET_INVITE_REWARD_CONFIG: DocumentNode
  export const GET_POST_DONATIONS: DocumentNode
  export const GET_DONATION_STATS: DocumentNode
  export const CREATE_DONATION: DocumentNode
  export const GET_SPONSORS: DocumentNode
}
