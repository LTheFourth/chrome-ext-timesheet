export default function useTabs(onTabSwitched: (tab: chrome.tabs.Tab) => void) {
    const [currentTabUrl, setCurrentTabUrl] = useState<string>('');
    const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);

    useEffect(() => {
        const handleTabActivated = async (activeInfo: { tabId: number; windowId: number }) => {
            try {
                const tab = await chrome.tabs.get(activeInfo.tabId);

                if (tab?.url) {
                    setCurrentTabUrl(tab.url);
                    onTabSwitched(tab);
                }
            } catch (error) {
            }
        };

        const handleTabUpdated = (tabId: number, changeInfo: any, tab: any) => {
            if (changeInfo.url) {
                setCurrentTabUrl(changeInfo.url);
            }
        };

        chrome.tabs.onActivated.addListener(handleTabActivated);
        chrome.tabs.onUpdated.addListener(handleTabUpdated);

        return () => {
            chrome.tabs.onActivated.removeListener(handleTabActivated);
            chrome.tabs.onUpdated.removeListener(handleTabUpdated);
        };
    }, [tabSwitchCount]);

    const getCurrentTabUrl = async () => {
        try {
            const [tab] = await chrome.tabs.query({
                active: true,
                currentWindow: true
            });

            if (tab?.url) {
                setCurrentTabUrl(tab.url);
            } else {
                setCurrentTabUrl('No active tab found');
            }
        } catch (error) {
        }
    };

    useEffect(() => {
        getCurrentTabUrl();
    }, []);

    return {
        currentTabUrl,
        tabSwitchCount,
        getCurrentTabUrl,
        setCurrentTabUrl,
        setTabSwitchCount
    };
}
