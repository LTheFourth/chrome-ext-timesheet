import { useCallback } from "react";

export default function useMessenger(onMessage: (msg : Message, sendResponse: any) => void) {
    chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
        onMessage(msg, sendResponse)
        return true;
    });

    const sendToActiveTab = useCallback((message: Message): Promise<any> => {
        return new Promise((resolve, reject) => {
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0] && tabs[0].id) {
                    chrome.tabs.sendMessage(tabs[0].id, {
                        type: message.type,
                        payload: message.payload,
                        target: message.target
                    }, (response) => {
                        if (chrome.runtime.lastError) {
                            return reject(chrome.runtime.lastError);
                        }
                        resolve(response);
                    });
                } else {
                    reject(new Error("No active tab found."));
                }
            });
        });
    }, []);

    return {
        sendToActiveTab
    }
};
