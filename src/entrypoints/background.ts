import { mimicSaveTimeSheet } from "./api/mimic-api-request";

export default defineBackground(() => {
  browser.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error) => console.error(error));
  setupMessageListener();
});

function setupMessageListener() {
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!sender.tab?.active) {
      return;
    }
    const {type, payload, target} = msg

    if (target !== MessageReceiverTarget.BACKGROUND) return;

    switch (type) {
      case MessageType.CHECK_CREDENTIAL:
        // (async () => {
        //   try {
        //     const hasCredentials = await checkProjectorAuthState();
        //     sendMessage({
        //       type: MessageType.CREDENTIAL_CHECKED,
        //       payload: {
        //         isLoggedIn: hasCredentials
        //       },
        //       target: MessageReceiverTarget.CONTENT
        //     })
        //     return true; // Keep channel open for async response
        //   } catch (error: any) {
        //     console.error('Error in credential check:', error);
        //     sendMessage({
        //       type: MessageType.CREDENTIAL_CHECKED,
        //       payload: false,
        //       target: MessageReceiverTarget.CONTENT
        //     })
        //     return true;
        //   }
        // })()
        break;
        case MessageType.SAVE_ALL_TIME_ENTRIES:
          // saveAllTimeCardTest(payload.token, payload.session, payload.request)
          // break
      default:
        break;
    }

  });
}

function saveAllTimeCardTest(token: string, session: string, request: any) {
  mimicSaveTimeSheet(token, session, request).then(res => res.json())
    .then(data => {
      alert('✅ Time sheet saved successfully');
    })
    .catch(error => {
      alert('❌ Error saving time sheet: ' + error);
    });
}

async function checkProjectorAuthState(): Promise<boolean> {
  try {
    const cookies = await new Promise<chrome.cookies.Cookie[]>((resolve) => {
      chrome.cookies.getAll({}, resolve);
    });

    const matchingCookies = cookies.filter((cookie) =>
      cookie.domain.includes('app4.projectorpsa.com')
    );

    const loginUserNameExist = !!matchingCookies.find((cookie) =>
      cookie.name === 'LoginUserName'
    )?.value;

    chrome.storage.local.set({
      loginUserNameExist
    })

    console.log('Login credential check result:', loginUserNameExist);
    return loginUserNameExist;
  } catch (error) {
    console.error('Error checking credentials:', error);
    return false;
  }
}

function sendMessage(msg: Message) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id!, msg, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Tab not found or inactive', chrome.runtime.lastError);
      }
    });
  });
}

