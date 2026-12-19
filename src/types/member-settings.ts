export type MemberLanguage = 'en' | 'fr' | 'yo' | 'ig' | 'ha' | 'pcm'

export type CheckInReminder = 'DAILY' | 'WEEKLY' | 'OFF'

export type ProfileVisibilitySetting = 'ALL_MEMBERS' | 'FOLLOWERS'

export type WhoCanMessage = 'EVERYONE' | 'PEOPLE_I_FOLLOW' | 'NOBODY'

export type MemberSettings = {
  language: MemberLanguage
  checkInReminder: CheckInReminder
  profileVisibility: ProfileVisibilitySetting
  showOnlineStatus: boolean
  readReceipts: boolean
  whoCanMessage: WhoCanMessage
}

export type MemberSettingsPatch = Partial<MemberSettings>

export type ProfileCompletenessItem = {
  id: string
  label: string
  done: boolean
}

export type ProfileCompleteness = {
  percent: number
  items: ProfileCompletenessItem[]
}