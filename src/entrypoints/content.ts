import { getUniqueMondays, TimeEntry } from "@/utils/model";
import { MessageType } from "../utils/message-type";
import { injectCustomScript } from "../utils/script-injector";
import { mimicGetProjectInformation, mimicGetTimeSheet, mimicSaveTimeSheet } from "./api/mimic-api-request";

export default defineContentScript({
  matches: ["<all_urls>"],
  runAt: "document_start",
  world: "MAIN",
  main() {
    setupListener();
    setupInjectableListener();
    prepareDataForInjected();
    // injectCustomScript('injectable-popup-icon.js', 'wxt-popup-icon')
    // const url = new URL(window.location.href);
    // const hostname = url.hostname;
    // if (!hostname.includes('app4.projectorpsa.com')) return;
    // sendMessage({
    //   type: MessageType.CHECK_CREDENTIAL,
    //   target: MessageReceiverTarget.BACKGROUND
    // })
  },
});

function prepareDataForInjected() {
  chrome.storage.local.get('project_informations').then((result) => {
    window.localStorage.setItem('project_informations', JSON.stringify(result))
  })
}



function setupInjectableListener() {
  document.addEventListener('INJECTABLE_EVENT', (event: any) => {
    const { type, payload } = event.detail
    switch (type) {
      case MessageType.CREDENTIAL_COLLECTED:
        onCredentialCollected(payload)
        break;
      case MessageType.TIME_ENTRY_SAVED:
        saveEntry(payload)
        break;
      default:
        break;
    }
  });
}

function onCredentialCollected(payload: { name: string, value: string }[]) {
  const token = payload.find(header => header.name.toLowerCase() === '__requestverificationtoken')?.value
  const session = payload.find(header => header.name.toLowerCase() === 'sessiontoken')?.value
  chrome.storage.local.get(['credentials'], (result) => {
    const credentials = { token, session };
    chrome.storage.local.set({ credentials });
    if (token && session) {
      getProjectInfos(token, session)
    }
  })
}

function getProjectInfos(token: string, session: string) {
  mimicGetProjectInformation(token, session).then(res => res.json())
    .then(data => {
      const projectInfos = data.Projects
      const projectInfo = projectInfos.map((e: any) => ({ id: e.ProjectId, name: e.ProjectName, code: e.ProjectCode }))

      chrome.storage.local.set({ project_informations: projectInfo });

    })
    .catch(error => {
      console.error('❌ Error fetching project information:', error);
    });
}

function saveEntry(timeEntry: TimeEntry) {
  chrome.storage.local.get(['time_entries'], (result) => {
    const timeEntries = result.time_entries || [];
    const updatedEntries = [timeEntry, ...timeEntries];
    chrome.storage.local.set({ time_entries: updatedEntries });
    sendMessage({
      type: MessageType.TIME_ENTRY_SAVED,
      target: MessageReceiverTarget.POPUP
    })
  });

}

function setupListener() {
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    const { type, payload, target } = msg
    if (target !== MessageReceiverTarget.CONTENT) return;
    switch (type) {
      // case MessageType.CREDENTIAL_CHECKED:
      //   if (payload.isLoggedIn) {
      //     injectCustomScript('injectable-credential-collector.js', 'wxt-credential-collector')
      //   }
      //   break;
      // case MessageType.SAVE_ALL_TIME_ENTRIES:
      //   saveAllTimeEntries()
      //   break;
      default:
        break;
    }
    // sendResponse({ processed: true });
  });
}

function saveAllTimeEntries() {
  chrome.storage.local.get(['time_entries'], (result) => {
    const timeEntries: TimeEntry[] = result.time_entries || [];


    const uniqueMondays = getUniqueMondays(timeEntries)
    uniqueMondays.forEach((date) => {
      callbackAfterGettingCredential((token, session) => {
        mimicGetTimeSheet(token, session, date).then(res =>
          res.json()
        ).then((res: any) => {
          const projects: ProjectTimeLine[] = []
          const data = res.TimeSheet.TimeLines

          data.filter((e: any) => ['Non-billable', 'Billable'].includes(e.Heading)).forEach((e: any) => {
            const filtered = extractProjectsFromTimeLines([e])
            filtered.forEach(e => {
              if (!projects.find(p => p.Project.Id === e.Project.Id)) projects.push(e)
            })
          })


          const request = {
            administratorComments: "",
            date: new Date().toISOString().split('T')[0],
            deleteEstimates: [],
            deleteTimeCards: [],
            deleteTimeOffCards: [],
            emailFlag: false,
            nestTasksFlag: true,
            projectTaskNotes: null,
            saveEstimates: [],
            saveTimeCards: timeEntries.filter((e: TimeEntry) => isDateInSameWeek(e.date, date)).map((timeCard: TimeEntry) => {
              const matchedProject = projects.find(p => p.Project.Id == timeCard.projectId)

              return {
                workMinutes: timeCard.hours * 60,
                workDate: new Date(timeCard.date).toISOString().split('T')[0],
                timecardId: timeCard.id,
                description: timeCard.description,
                timestamp: null,
                locationId: null,
                udf1: {
                  NumericValue: null,
                  TextValue: null,
                  BooleanValue: null,
                  DateValue: null,
                  RelationValue: null
                },
                udf2: {
                  NumericValue: null,
                  TextValue: null,
                  BooleanValue: null,
                  DateValue: null,
                  RelationValue: null
                },
                projectId: matchedProject?.Project.Id,
                projectRateTypeId: matchedProject?.ProjectTaskType.DefaultProjectRateTypeId,
                projectTaskId: matchedProject?.ProjectTask.Id,
                projectRoleId: matchedProject?.Role.Id
              }
            }),
            saveTimeOffCards: [],
            submitFlag: false,
            track: true,
          }

          sendMessage({
            type: MessageType.SAVE_ALL_TIME_ENTRIES,
            payload: {
              token,
              session,
              request
            },
            target: MessageReceiverTarget.BACKGROUND
          })

          // mimicSaveTimeSheet(token, session, request).then(res => res.json())
          //   .then(data => {
          //     alert('✅ Time sheet saved successfully');
          //   })
          //   .catch(error => {
          //     alert('❌ Error saving time sheet: ' + error);
          //   });

        })
      })
    })

  });
}

const callbackAfterGettingCredential = (func: (token: string, session: string) => void) => {
  chrome.storage.local.get(['credentials'], (result) => {
    const credentials = result.credentials;
    if (credentials) {
      func(credentials.token, credentials.session)
    }
  })
}



function sendMessage(msg: Message) {
  chrome.runtime.sendMessage(msg)
}