
const TARGET_HOSTS = [
  'app4.projectorpsa.com',
  // Add more hosts here as needed
];

function isTargetHost(url) {
  try {
    const urlObj = new URL(url);
    return TARGET_HOSTS.some(host => urlObj.hostname === host || urlObj.hostname.endsWith('.' + host));
  } catch {
    return false;
  }
}
const STORAGE_KEY = 'captured_fetch_requests';

(function () {
  // Storage key for captured requests
  // if (window._EXTENSION_REQUEST_INTERCEPT_INJECT_) return;
  // window._EXTENSION_REQUEST_INTERCEPT_INJECT_ = true;
  // const origOpen = XMLHttpRequest.prototype.open;
  // const origSend = XMLHttpRequest.prototype.send;
  // overrideXHR(origOpen, origSend);
  // window._EXTENSION_RESTORE_FETCH_ = () => {
  //   XMLHttpRequest.prototype.open = origOpen;
  //   XMLHttpRequest.prototype.send = origSend;
  //   window._EXTENSION_REQUEST_INTERCEPT_INJECT_ = false;
  // };

  // const data = { message: 'Hello from page context!', somePageVar: window.someGlobal };
  // console.log('doing something here')

  // // Dispatch the event
  // document.dispatchEvent(new CustomEvent('INJECTABLE_EVENT', {
  //   detail: data,
  //   bubbles: true  // Ensures it bubbles up
  // }));
})();

function test() {
  fetch("https://app4.projectorpsa.com/Time/Home/AjxSaveTimeCards", {
    "headers": {
      "__requestverificationtoken": "zxFSBPMnrZEaiG86PQHDBmjtTGJnrt-p4D4qboE0hfpDCpl0HOHdsoV_0eYHjICOm0B-XorzRK-DoI-Kn_XBVougOBVinY9oVnU5vNKSfoPyiXGN0",
      "accept": "application/json, text/javascript, */*; q=0.01",
      "accept-language": "en,en-US;q=0.9,la;q=0.8,vi;q=0.7",
      "content-type": "application/json; charset=UTF-8",
      "priority": "u=1, i",
      "sec-ch-ua": "\"Chromium\";v=\"140\", \"Not=A?Brand\";v=\"24\", \"Google Chrome\";v=\"140\"",
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": "\"Windows\"",
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-origin",
      "sessiontoken": "8201",
      "x-requested-with": "XMLHttpRequest"
    },
    "referrer": "https://app4.projectorpsa.com/timesheet",
    "body": JSON.stringify({
      "date": "2025-09-29",
      "saveTimeCards": [{
        "WorkMinutes": 200,
        "WorkDate": "2025-10-01",
        "TimecardId": 111350796,
        "Description": "test2",
        "LocationId": null,
        "Udf1": {
          "NumericValue": null,
          "TextValue": null,
          "BooleanValue": null,
          "DateValue": null,
          "RelationValue": null
        },
        "Udf2": {
          "NumericValue": null,
          "TextValue": null,
          "BooleanValue": null,
          "DateValue": null,
          "RelationValue": null
        },
        "ProjectId": 1499589,
        "ProjectRateTypeId": 2680222,
        "ProjectTaskId": 13301158,
        "ProjectRoleId": 6697292
      }],
      "deleteTimeCards": [],
      "saveTimeOffCards": [],
      "deleteTimeOffCards": [],
      "saveEstimates": [],
      "deleteEstimates": [],
      "projectTaskNotes": null,
      "administratorComments": "",
      "emailFlag": false,
      "submitFlag": false,
      "resourceId": 450021,
      "nestTasksFlag": true,
      "track": true
    }),
    "method": "POST",
    "mode": "cors",
    "credentials": "include"
  })
}

function overrideXHR(origOpen, origSend) {
  XMLHttpRequest.prototype.open = function (
    method,
    url,
    async,
    user,
    password
  ) {
    this._url = url; // save URL for later
    this._method = method; // save method for later
    this._requestHeaders = {}; // store request headers
    return origOpen.apply(this, arguments);
  };

  // Store original setRequestHeader
  const originalSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;

  XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
    // Store the header in our custom object
    this._requestHeaders[name] = value;
    // Call original method
    return originalSetRequestHeader.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function (body) {
    console.log('XHR send intercepted')
    const xhr = this;

    // Capture request headers
    const requestHeaders = [];
    if (xhr._requestHeaders) {
      Object.keys(xhr._requestHeaders).forEach(name => {
        requestHeaders.push({ name, value: xhr._requestHeaders[name] });
      });
    }

    // // Check for Cookie header specifically
    const cookieHeader = xhr._requestHeaders['Cookie'] || xhr._requestHeaders['cookie'];
    if (cookieHeader) {
      console.log('🍪 Cookie header found in XHR:', cookieHeader);
    } else {
      console.log('❌ No Cookie header in XHR request headers');
    }

    // Also check what cookies the browser would send
    console.log('📋 Available cookies via document.cookie:', document.cookie);

    // Check if this is a same-origin request that should include cookies
    try {
      const requestUrl = new URL(xhr._url);
      const currentDomain = window.location.hostname;
      console.log(`🌐 Request domain: ${requestUrl.hostname}, Current domain: ${currentDomain}`);
      console.log(`📍 Request path: ${requestUrl.pathname}`);
    } catch (e) {
      console.log('❌ Could not parse request URL');
    }

    console.log('XHR Request Headers:', requestHeaders)
    return origSend.apply(this, arguments);
  };
}

function logAllCookies() {
  try {
    const allCookies = document.cookie;
    if (allCookies) {
      console.log('🍪 All Cookies for current domain:');
      console.log(allCookies);

      // Parse individual cookies for better readability
      const cookiePairs = allCookies.split(';');
      const parsedCookies = {};

      cookiePairs.forEach(pair => {
        const trimmed = pair.trim();
        if (trimmed) {
          const [name, ...valueParts] = trimmed.split('=');
          const value = valueParts.join('=');
          parsedCookies[name] = decodeURIComponent(value);
        }
      });

      console.log('📋 Parsed Cookies:');
      console.table(parsedCookies);
    } else {
      console.log('🍪 No cookies found for current domain');
    }
  } catch (error) {
    console.error('Error logging cookies:', error);
  }
}
