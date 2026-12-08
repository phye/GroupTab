const lastActiveByWindow = new Map<number, number>()

chrome.tabs.onActivated.addListener(({ tabId, windowId }) => {
  lastActiveByWindow.set(windowId, tabId)
})

chrome.windows.onRemoved.addListener((windowId) => {
  lastActiveByWindow.delete(windowId)
})

chrome.tabs.onCreated.addListener(async (tab) => {
  if (tab.id === undefined || tab.windowId === undefined) return
  if (tab.groupId !== undefined && tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) return

  let sourceTabId: number | undefined = tab.openerTabId
  if (sourceTabId === undefined) {
    const lastId = lastActiveByWindow.get(tab.windowId)
    if (lastId !== undefined && lastId !== tab.id) sourceTabId = lastId
  }
  if (sourceTabId === undefined) return

  try {
    const sourceTab = await chrome.tabs.get(sourceTabId)
    if (
      sourceTab.groupId === undefined ||
      sourceTab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE ||
      sourceTab.windowId !== tab.windowId
    ) {
      return
    }
    await chrome.tabs.group({ groupId: sourceTab.groupId, tabIds: [tab.id] })
  } catch {
    // source tab may have been closed before we could read its group
  }
})

export {}
