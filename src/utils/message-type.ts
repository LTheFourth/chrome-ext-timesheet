export interface Message {
    type: string;
    payload?: any;
    target?: MessageReceiverTarget;
}

export interface TimeEntry {
    date: string;
    timeCards: TimeCard[];
}

export interface TimeCard {
    workMinutes: number;
    workDate: string;
    timecardId: number;
    description: string;
    timestamp: string;
    locationId: number;
    udf1: Udf;
    udf2: Udf;
    projectId: number;
    projectRateTypeId: number;
    projectTaskId: number;
    projectRoleId: number;
}

export interface Udf {
    numericValue: number;
    textValue: string;
    booleanValue: boolean;
    dateValue: string;
    relationValue: string;
}

export enum MessageType {
  CHECK_CREDENTIAL = 'CHECK_CREDENTIAL',
  CREDENTIAL_CHECKED = 'CREDENTIAL_CHECKED',
  CREDENTIAL_COLLECTED = 'CREDENTIAL_COLLECTED',
  TIME_ENTRY_SAVED = 'TIME_ENTRY_SAVED',
  SAVE_ALL_TIME_ENTRIES = 'SAVE_ALL_TIME_ENTRIES'
}

export enum MessageReceiverTarget {
  CONTENT = 'CONTENT',
  POPUP = 'POPUP',
  BACKGROUND = 'BACKGROUND'
}