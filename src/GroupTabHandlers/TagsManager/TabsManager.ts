import {
  IAddToGroupInput,
  ICreateTabInGroupInput,
  IDeleteTas,
  IGroupCollapseInput,
  IGroupCollapseOutput,
  IMoveTabGroup,
  IMoveTabToGroupInput,
  INewTabInGroupInput,
  IRestoreTabGroupInput,
  ITabGroup,
  ITabGroupCollapse,
  ITabGroupInput,
  ITabGroupRemoveInput,
  ITabGroupRemoveOutput,
  ITabSearchInput,
  ITabSearchOutput,
  ITargetWindow,
  IUpdateGroupInput,
  IUpdateTab,
} from './TabsManager.types'
export class TabsManager {
  getCurrentTabQuery = { active: true, currentWindow: true }
  getHighlightedTabsQuery = { highlighted: true, currentWindow: true }
  getActiveTabQuery = { active: true }
  public async checkTabGroupExists({ tabGroupName }: IAddToGroupInput): Promise<boolean> {
    const groups: any = await new Promise((resolve) => {
      chrome.tabGroups.query({ title: tabGroupName }, (groups) => {
        resolve(groups)
      })
    })

    return groups.length > 0
  }

  public async getTabGroupMap(): Promise<Map<number, chrome.tabGroups.TabGroup>> {
    const tabGroupMap = new Map()
    const allTabGroups = await this.getTabGroups({})

    allTabGroups.forEach((group) => {
      tabGroupMap.set(group.id, group)
    })
    return tabGroupMap
  }

  public async getTabs(queryInfo: chrome.tabs.QueryInfo): Promise<chrome.tabs.Tab[]> {
    return new Promise((resolve) => {
      chrome.tabs.query(queryInfo, (tabs) => resolve(tabs))
    })
  }
  public async getTabGroups(
    queryInfo: chrome.tabs.QueryInfo,
  ): Promise<chrome.tabGroups.TabGroup[]> {
    return new Promise((resolve) => {
      chrome.tabGroups.query(queryInfo, (groups) => resolve(groups))
    })
  }

  public getTabIds(tabs: chrome.tabs.Tab[]): [number, ...number[]] {
    return tabs.map((tab) => tab.id || -1) as [number, ...number[]]
  }

  public async newGroup(tabs: chrome.tabs.Tab[]): Promise<number> {
    return new Promise((resolve) => {
      chrome.tabs.group({ tabIds: this.getTabIds(tabs) }, (groupId) => resolve(groupId))
    })
  }

  public restoreSavedTabGroup = async ({
    tabGroupName,
    serializedTabGroup,
  }: IRestoreTabGroupInput) => {
    const newTabs = await Promise.all(
      serializedTabGroup.map(
        async (tab, tabIndex) =>
          await chrome.tabs.create({ url: tab.url, index: tabIndex, active: false }),
      ),
    )
    console.log({ newTabs })
    const newGroupId = await this.newGroup(newTabs)
    console.log({ newGroupId })
    const newTabGrp = await this.updateTabGroup({ groupId: newGroupId, tabGroupName })
    console.log({ newTabGrp })
    return { err: '', msg: `restored tab group ${tabGroupName}` }
  }

  public async newEmptyTabGroup() {
    return chrome.tabs.group({ tabIds: [] as unknown as [number, ...number[]] })
  }

  public async moveTabsToGroup({ groupId, tabs }: IMoveTabToGroupInput): Promise<number> {
    return new Promise((resolve) => {
      chrome.tabs.group({ groupId, tabIds: this.getTabIds(tabs) }, (groupId) => resolve(groupId))
    })
  }

  public async createTabInGroup({ groupId }: ICreateTabInGroupInput): Promise<chrome.tabs.Tab> {
    const group = await chrome.tabGroups.get(groupId)
    const newTab = await chrome.tabs.create({ active: true, windowId: group.windowId })
    if (newTab.id === undefined) throw new Error('failed to create tab')
    await chrome.tabs.group({ groupId, tabIds: [newTab.id] })
    return newTab
  }

  public async newTabInGroup({ tabGroupName }: INewTabInGroupInput): Promise<ITabGroup> {
    if (tabGroupName) {
      const found = await this.getTabGroups({ title: tabGroupName })
      if (found.length > 0) {
        const group = await this.createTabInGroup({ groupId: found[0].id })
        const current = await chrome.tabGroups.get(found[0].id)
        return { id: current.id, title: current.title || '' }
      }
      const newTab = await chrome.tabs.create({ active: true })
      if (newTab.id === undefined) throw new Error('failed to create tab')
      const groupId = await this.newGroup([newTab])
      await this.updateTabGroup({ groupId, tabGroupName })
      return { id: groupId, title: tabGroupName }
    }
    const groupId = await this.getCurrentGroupId()
    if (groupId === null) throw new Error('current tab is not in a group')
    const tab = await this.createTabInGroup({ groupId })
    const group = await chrome.tabGroups.get(groupId)
    return { id: groupId, title: group.title || '' }
  }

  public async updateTab({ tab, settings }: IUpdateTab): Promise<chrome.tabs.Tab | null> {
    return new Promise((resolve) => {
      chrome.tabs.update(tab.id || 0, settings, (tab) => resolve(tab || null))
    })
  }

  public async updateTabGroup({
    groupId,
    tabGroupName,
    collapsed = true,
  }: IUpdateGroupInput): Promise<chrome.tabGroups.TabGroup> {
    return new Promise((resolve) => {
      chrome.tabGroups.update(groupId, { title: tabGroupName, collapsed }, (group) =>
        resolve(group!),
      )
    })
  }

  public async moveTabGroup({ index, groupId }: IMoveTabGroup) {
    return new Promise<chrome.tabGroups.TabGroup | undefined>((resolve, reject) => {
      chrome.tabGroups.move(groupId, { index }, (group) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message))
          return
        }
        resolve(group)
      })
    })
  }

  public async addToGroup({ tabGroupName }: IAddToGroupInput): Promise<ITabGroup & { count: number }> {
    const tabGroups = await this.getTabGroups({ title: tabGroupName })
    let tabs = await this.getTabs(this.getHighlightedTabsQuery)
    if (tabs.length === 0) {
      tabs = await this.getTabs(this.getCurrentTabQuery)
    }
    if (tabs.length === 0) throw new Error('no tabs to group')
    if (tabGroups.length === 0) {
      //tab group does not exist
      const groupId = await this.newGroup(tabs)
      const group = await this.updateTabGroup({ groupId, tabGroupName })
      return { id: group.id, title: group.title || '', count: tabs.length }
    } else {
      //tab group exists
      const groupId = tabGroups[0].id
      await this.moveTabsToGroup({ groupId, tabs })
      return { id: groupId, title: tabGroupName, count: tabs.length }
    }
  }
  public async collapseGroup({
    groupId,
    collapsed,
  }: ITabGroupCollapse): Promise<chrome.tabGroups.TabGroup> {
    return new Promise((resolve) => {
      chrome.tabGroups.update(groupId, { collapsed: !collapsed }, (group) => resolve(group!))
    })
  }
  public async toggleGroupCollapse({
    tabGroupName,
  }: IGroupCollapseInput): Promise<IGroupCollapseOutput> {
    const tabGroups = await this.getTabGroups({ title: tabGroupName })
    if (tabGroups.length === 0) {
      return { err: 'tab group does not exist', collapsed: false, groupId: -1 }
    }
    const groupId = tabGroups[0].id
    const collapsed = tabGroups[0].collapsed
    await this.collapseGroup({ groupId, collapsed })
    return { err: '', collapsed: !collapsed, groupId }
  }

  public async ungroupTabs({ tabs }: ITabGroupRemoveInput): Promise<void> {
    return new Promise((resolve) => {
      chrome.tabs.ungroup(this.getTabIds(tabs), () => resolve())
    })
  }

  public async deleteTabs({ tabs }: IDeleteTas): Promise<void> {
    return new Promise((resolve) => {
      chrome.tabs.remove(this.getTabIds(tabs), () => resolve())
    })
  }
  public collapseAllTabGroups = async () => {
    const tabGroups = await this.getTabGroups({})
    tabGroups.forEach(async (tabGroup) => {
      await this.collapseGroup({ groupId: tabGroup.id, collapsed: false })
    })
  }
  public async ungroupCurrentTab(): Promise<ITabGroupRemoveOutput> {
    const tabs = await this.getTabs(this.getCurrentTabQuery)
    await this.ungroupTabs({ tabs })
    return { err: '', msg: 'ungrouped current tab' }
  }

  public async ungroupCurrentGroup(): Promise<ITabGroupRemoveOutput> {
    const groupId = await this.getCurrentGroupId()
    if (groupId === null) {
      return { err: 'current tab is not in a group', msg: '' }
    }
    const tabs = await this.getTabs({ groupId })
    const group = await chrome.tabGroups.get(groupId)
    await this.ungroupTabs({ tabs })
    return { err: '', msg: `ungrouped tab group ${group.title || groupId}` }
  }

  public async renameCurrentGroup({
    newTitle,
  }: {
    newTitle: string
  }): Promise<{ err: string; msg: string }> {
    const groupId = await this.getCurrentGroupId()
    if (groupId === null) {
      return { err: 'current tab is not in a group', msg: '' }
    }
    const group = await new Promise<chrome.tabGroups.TabGroup | undefined>((resolve) => {
      chrome.tabGroups.update(groupId, { title: newTitle }, (g) => resolve(g))
    })
    if (!group) {
      return { err: 'failed to rename tab group', msg: '' }
    }
    return { err: '', msg: `renamed tab group to ${group.title || newTitle}` }
  }

  public givenTabGroupDeleteTabGroup = async ({ tabGroupName }: ITabGroupInput) => {
    const tabGroup = await this.getTabGroups({ title: tabGroupName })
    if (!tabGroup || tabGroup.length === 0) {
      return { err: `tab group ${tabGroupName} does not exist`, msg: '' }
    }
    const tabs = await this.getTabs({ groupId: tabGroup[0].id })
    console.log({ tabs, groupId: tabGroup[0].id, delete: true })
    await this.deleteTabs({ tabs })
    return { err: '', msg: `deleted tab group ${tabGroupName}` }
  }

  public async switchToGroup({
    groupId,
  }: {
    groupId: number
  }): Promise<{ tab_id: number; title: string }> {
    const [group, tabsInGroup] = await Promise.all([
      chrome.tabGroups.get(groupId),
      this.getTabs({ groupId }),
    ])
    if (tabsInGroup.length === 0) {
      throw new Error(`group ${group.title || groupId} has no tabs`)
    }
    const target = tabsInGroup.find((t) => t.active) || tabsInGroup[0]
    await this.updateTab({ tab: target, settings: this.getActiveTabQuery })
    if (target.windowId !== undefined) {
      await chrome.windows.update(target.windowId, { focused: true })
    }
    return { tab_id: target.id || -1, title: group.title || '' }
  }

  public givenGroupNameSwitchToGroup = async ({
    groupName,
  }: ITabSearchInput): Promise<ITabSearchOutput> => {
    const needle = groupName.toLowerCase()
    const groups = await this.getTabGroups({})
    const group = groups.find((g) => (g.title || '').toLowerCase().includes(needle))
    if (!group) {
      return { found: false, tab_id: -1, title: '' }
    }
    try {
      const { tab_id, title } = await this.switchToGroup({ groupId: group.id })
      return { found: true, tab_id, title }
    } catch {
      return { found: false, tab_id: -1, title: group.title || '' }
    }
  }

  public async getCurrentGroupId(): Promise<number | null> {
    const [activeTab] = await this.getTabs(this.getCurrentTabQuery)
    if (!activeTab || activeTab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE) {
      return null
    }
    return activeTab.groupId
  }

  public async listTargetWindows(): Promise<ITargetWindow[]> {
    const [activeTab] = await this.getTabs(this.getCurrentTabQuery)
    const currentWindowId = activeTab?.windowId
    const allWindows = await chrome.windows.getAll({ populate: true })
    return allWindows
      .filter((w) => w.id !== undefined && w.id !== currentWindowId && w.type === 'normal')
      .map((w) => {
        const active = w.tabs?.find((t) => t.active)
        return { windowId: w.id as number, title: active?.title || `window ${w.id}` }
      })
  }

  public async listGroupsInCurrentWindow({
    exceptGroupId,
  }: {
    exceptGroupId?: number
  } = {}): Promise<{ groupId: number; title: string }[]> {
    const [activeTab] = await this.getTabs(this.getCurrentTabQuery)
    if (!activeTab || activeTab.windowId === undefined) return []
    const groups = await this.getTabGroups({ windowId: activeTab.windowId })
    return groups
      .filter((g) => g.id !== exceptGroupId)
      .map((g) => ({ groupId: g.id, title: g.title || `group ${g.id}` }))
  }

  public async moveGroupNextToGroup({
    sourceGroupId,
    targetGroupId,
  }: {
    sourceGroupId: number
    targetGroupId: number
  }): Promise<void> {
    const targetTabs = await this.getTabs({ groupId: targetGroupId })
    if (targetTabs.length === 0) throw new Error('target group has no tabs')
    const lastTargetIdx = Math.max(...targetTabs.map((t) => t.index))
    await chrome.tabGroups.move(sourceGroupId, { index: lastTargetIdx + 1 })
  }

  public async moveCurrentGroupToWindow({
    groupId,
    windowId,
  }: {
    groupId: number
    windowId: number
  }): Promise<void> {
    await chrome.tabGroups.move(groupId, { index: -1, windowId })
  }

  public async moveCurrentGroupToNewWindow({ groupId }: { groupId: number }): Promise<void> {
    const newWindow = await chrome.windows.create({})
    if (!newWindow || newWindow.id === undefined) throw new Error('failed to create new window')
    const newWindowId = newWindow.id
    await chrome.tabGroups.move(groupId, { index: -1, windowId: newWindowId })
    const stubs = (await chrome.tabs.query({ windowId: newWindowId })).filter(
      (t) => t.groupId !== groupId && t.id !== undefined,
    )
    if (stubs.length > 0) {
      await chrome.tabs.remove(stubs.map((t) => t.id as number))
    }
  }
}
