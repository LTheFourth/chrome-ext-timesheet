export const mimicGetProjectInformation = async (verificationToken: string, sessionToken: string) => {
 const now = new Date()
  const date = now.toISOString().split('T')[0]

  return fetch("https://app4.projectorpsa.com/Time/Home/AjxMruProjects", {
    "headers": {
      "__requestverificationtoken": verificationToken,
      "accept": "application/json, text/javascript, */*; q=0.01",
      "accept-language": "en,en-US;q=0.9,la;q=0.8,vi;q=0.7",
      "content-type": "application/json; charset=UTF-8",
      "priority": "u=1, i",
      "sec-ch-ua": "\"Google Chrome\";v=\"141\", \"Not?A_Brand\";v=\"8\", \"Chromium\";v=\"141\"",
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": "\"Windows\"",
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-origin",
      "sessiontoken": sessionToken,
      "x-requested-with": "XMLHttpRequest"
    },
    "referrer": "https://app4.projectorpsa.com/timesheet",
    "body": `{"date":"${date}","availableProjectsOnlyFlag":false}`,
    "method": "POST",
    "mode": "cors",
    "credentials": "include"
  })
}

export const mimicSaveTimeCard = async (verificationToken: string, sessionToken: string, body: TimeEntry) => {
  return fetch("https://app4.projectorpsa.com/Time/Home/AjxSaveTimeCards", {
  "headers": {
    "__requestverificationtoken": verificationToken,
    "accept": "application/json, text/javascript, */*; q=0.01",
    "accept-language": "en,en-US;q=0.9,la;q=0.8,vi;q=0.7",
    "content-type": "application/json; charset=UTF-8",
    "priority": "u=1, i",
    "sec-ch-ua": "\"Google Chrome\";v=\"141\", \"Not?A_Brand\";v=\"8\", \"Chromium\";v=\"141\"",
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "\"Windows\"",
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    "sessiontoken": sessionToken,
    "x-requested-with": "XMLHttpRequest"
  },
  "referrer": "https://app4.projectorpsa.com/timesheet",
  "body": JSON.stringify(body),
  "method": "POST",
  "mode": "cors",
  "credentials": "include"
});
}

export const mimicGetTimeSheet = async (verificationToken: string, sessionToken: string, date : string) => {
 return fetch("https://app4.projectorpsa.com/Time/Home/AjxTimeSheet", {
  "headers": {
    "__requestverificationtoken": verificationToken,
    "accept": "application/json, text/javascript, */*; q=0.01",
    "accept-language": "en,en-US;q=0.9,la;q=0.8,vi;q=0.7",
    "content-type": "application/json; charset=UTF-8",
    "priority": "u=1, i",
    "sec-ch-ua": "\"Google Chrome\";v=\"141\", \"Not?A_Brand\";v=\"8\", \"Chromium\";v=\"141\"",
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "\"Windows\"",
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    "sessiontoken": sessionToken,
    "x-requested-with": "XMLHttpRequest"
  },
  "referrer": "https://app4.projectorpsa.com/timesheet",
  "body": `{"nestTasksFlag":true,"date":"${date}"}`,
  "method": "POST",
  "mode": "cors",
  "credentials": "include"
});
}

export const mimicSaveTimeSheet = async (verificationToken: string, sessionToken: string, body: any) => {
  return fetch("https://app4.projectorpsa.com/Time/Home/AjxSaveTimeCards", {
  "headers": {
    "__requestverificationtoken": verificationToken,
    "accept": "application/json, text/javascript, */*; q=0.01",
    "accept-language": "en,en-US;q=0.9,la;q=0.8,vi;q=0.7",
    "content-type": "application/json; charset=UTF-8",
    "priority": "u=1, i",
    "sec-ch-ua": "\"Google Chrome\";v=\"141\", \"Not?A_Brand\";v=\"8\", \"Chromium\";v=\"141\"",
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "\"Windows\"",
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    "sessiontoken": sessionToken,
    "x-requested-with": "XMLHttpRequest"
  },
  "referrer": "https://app4.projectorpsa.com/timesheet",
  "body": JSON.stringify(body),
  "method": "POST",
  "mode": "cors",
  "credentials": "include"
});
}