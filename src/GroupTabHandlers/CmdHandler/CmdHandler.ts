import { SavedTabGroupManager } from '../SavedTabGroupsManager/SavedTabGroupManager'
import { TabsManager } from '../TagsManager/TabsManager'
import {
  ICmdHandlerInput,
  ICmdHandlerOutput,
  ICmdParserInput,
  ICommand,
  IMinArgsInput,
} from './CmdHandler.types'

export enum Cmd {
  GROUP = 'group',
  TOGGLE = 'toggle',
  SEARCH = 'search',
  KILL = 'kill',
  SAVE = 'save',
  RESTORE = 'restore',
  COLLAPSE_ALL = 'collapse-all',
  UNGROUP = 'ungroup',
  UNGROUP_ALL = 'ungroup-all',
  RENAME = 'rename',
  MOVE_WINDOW = 'move-window',
  MOVE_TAB = 'move-tab',
  NEW_TAB = 'new-tab',
}

export interface ICmd {
  alias: string[]
  name: string
}

export default class CmdHandler {
  public cmds: ICmd[] = [
    {
      name: Cmd.GROUP,
      alias: ['group', 'g'],
    },
    {
      name: Cmd.TOGGLE,
      alias: ['toggle', 't'],
    },
    {
      name: Cmd.SEARCH,
      alias: ['search', 'sr'],
    },
    {
      name: Cmd.KILL,
      alias: ['kill', 'k'],
    },
    {
      name: Cmd.SAVE,
      alias: ['save', 'sv'],
    },
    {
      name: Cmd.RESTORE,
      alias: ['restore', 'rs', 'rt'],
    },
    {
      name: Cmd.COLLAPSE_ALL,
      alias: ['collapse-all', 'c'],
    },
    {
      name: Cmd.UNGROUP,
      alias: ['ungroup', 'ug'],
    },
    {
      name: Cmd.UNGROUP_ALL,
      alias: ['ungroup-all', 'uga'],
    },
    {
      name: Cmd.RENAME,
      alias: ['rename', 'rn'],
    },
    {
      name: Cmd.MOVE_WINDOW,
      alias: ['move-window', 'mvw'],
    },
    {
      name: Cmd.MOVE_TAB,
      alias: ['move-tab', 'mvt'],
    },
    {
      name: Cmd.NEW_TAB,
      alias: ['new-tab', 'nt'],
    },
  ]
  public tabManager = new TabsManager()
  public savedTabGroupManager = new SavedTabGroupManager({ tabManager: this.tabManager })

  public isValidCmd = (cmd: string): boolean => {
    return this.cmds.some((cmdObj) => cmdObj.alias.includes(cmd))
  }
  public parseCmd = ({ user_input }: ICmdParserInput): ICommand => {
    const cmdArr = user_input.map((item) => item.trim()).filter((item) => item !== '')

    const cmd = this.cmds.find((cmd) => cmd.alias.includes(cmdArr[0]))
    if (!cmd) {
      return {
        err: `invalid cmd: not valid cmd.\n ValidCmds: ${this.cmds
          .map((ele) => ele.alias)
          .flat()
          .join(' | ')}\n but got ${cmdArr[0]}`,
        cmd: '',
        args: [],
      }
    }
    return {
      err: '',
      cmd: cmd.name,
      args: cmdArr.slice(1),
    }
  }

  public checkMinArgsErr = ({ args, minArgs }: IMinArgsInput): ICmdHandlerOutput => {
    if (args.length < minArgs) {
      return {
        err: `invalid cmd: must have at least ${minArgs} args. Format: <cmd> <...args>`,
        msg: '',
      }
    } else {
      return {
        err: '',
        msg: '',
      }
    }
  }

  private resolveGroupArg = async (
    arg: string,
  ): Promise<{ err: string; name: string }> => {
    if (!/^\d+$/.test(arg)) return { err: '', name: arg }
    const groups = await this.tabManager.getTabGroups({})
    const choice = parseInt(arg, 10)
    if (choice < 1 || choice > groups.length) {
      return { err: `invalid group number: ${arg}. pick 1..${groups.length}`, name: '' }
    }
    return { err: '', name: groups[choice - 1].title || '' }
  }
  public handleCmd = async ({ cmd, args }: ICmdHandlerInput): Promise<ICmdHandlerOutput> => {
    const noArgsCmds: string[] = [Cmd.COLLAPSE_ALL, Cmd.UNGROUP, Cmd.UNGROUP_ALL]
    if (!noArgsCmds.includes(cmd)) {
      const check = this.checkMinArgsErr({ args, minArgs: 1 })
      if (check.err !== '') return check
    }
    if (cmd === Cmd.GROUP) {
      const resolved = await this.resolveGroupArg(args[0])
      if (resolved.err) return { err: resolved.err, msg: '' }
      const { id, title, count } = await this.tabManager.addToGroup({
        tabGroupName: resolved.name,
      })
      return { err: '', msg: `added ${count} tab(s) to group ${title} (${id})` }
    }
    if (cmd === Cmd.TOGGLE) {
      const resolved = await this.resolveGroupArg(args[0])
      if (resolved.err) return { err: resolved.err, msg: '' }
      const { err, collapsed, groupId } = await this.tabManager.toggleGroupCollapse({
        tabGroupName: resolved.name,
      })
      return { err, msg: `toggled group ${groupId} to collapsed state: ${collapsed}` }
    }

    if (cmd === Cmd.UNGROUP) {
      const { err, msg } = await this.tabManager.ungroupCurrentTab()
      return { err, msg }
    }

    if (cmd === Cmd.UNGROUP_ALL) {
      const { err, msg } = await this.tabManager.ungroupCurrentGroup()
      return { err, msg }
    }

    if (cmd === Cmd.RENAME) {
      const { err, msg } = await this.tabManager.renameCurrentGroup({ newTitle: args[0] })
      return { err, msg }
    }

    if (cmd === Cmd.SEARCH) {
      const arg = args[0]
      if (/^\d+$/.test(arg)) {
        const groups = await this.tabManager.getTabGroups({})
        const choice = parseInt(arg, 10)
        if (choice < 1 || choice > groups.length) {
          return { err: `invalid group number: ${arg}. pick 1..${groups.length}`, msg: '' }
        }
        try {
          const { tab_id, title } = await this.tabManager.switchToGroup({
            groupId: groups[choice - 1].id,
          })
          return { err: '', msg: `switched to group ${title} (tab_id: ${tab_id})` }
        } catch (e) {
          return { err: `${(e as Error).message}`, msg: '' }
        }
      }
      const { found, tab_id, title } = await this.tabManager.givenGroupNameSwitchToGroup({
        groupName: arg,
      })
      return {
        err: !found ? `group not found` : '',
        msg: found ? `switched to group ${title} (tab_id: ${tab_id})` : `group ${arg} not found`,
      }
    }

    if (cmd === Cmd.KILL) {
      const resolved = await this.resolveGroupArg(args[0])
      if (resolved.err) return { err: resolved.err, msg: '' }
      const { err, msg } = await this.tabManager.givenTabGroupDeleteTabGroup({
        tabGroupName: resolved.name,
      })
      return { err, msg }
    }

    if (cmd === Cmd.SAVE) {
      const { err, msg } = await this.savedTabGroupManager.saveTabGroup({
        tabGroupName: args[0],
      })
      return { err, msg }
    }

    if (cmd === Cmd.RESTORE) {
      const { err, msg } = await this.savedTabGroupManager.restoreTabGroup({
        tabGroupName: args[0],
      })
      return { err, msg }
    }

    if (cmd === Cmd.COLLAPSE_ALL) {
      await this.tabManager.collapseAllTabGroups()
      return { err: '', msg: 'collapsed all tab groups' }
    }

    if (cmd === Cmd.MOVE_WINDOW) {
      const groupId = await this.tabManager.getCurrentGroupId()
      if (groupId === null) {
        return { err: 'current tab is not in a group', msg: '' }
      }
      const targets = await this.tabManager.listTargetWindows()
      const choice = parseInt(args[0], 10)
      if (isNaN(choice) || choice < 1 || choice > targets.length + 1) {
        return {
          err: `invalid window number: ${args[0]}. pick 1..${targets.length + 1}`,
          msg: '',
        }
      }
      if (choice === targets.length + 1) {
        await this.tabManager.moveCurrentGroupToNewWindow({ groupId })
        return { err: '', msg: 'moved group to new window' }
      }
      const target = targets[choice - 1]
      await this.tabManager.moveCurrentGroupToWindow({ groupId, windowId: target.windowId })
      return { err: '', msg: `moved group to window: ${target.title}` }
    }

    if (cmd === Cmd.MOVE_TAB) {
      const sourceGroupId = await this.tabManager.getCurrentGroupId()
      if (sourceGroupId === null) {
        return { err: 'current tab is not in a group', msg: '' }
      }
      const targets = await this.tabManager.listGroupsInCurrentWindow({
        exceptGroupId: sourceGroupId,
      })
      if (targets.length === 0) {
        return { err: 'no other groups in current window', msg: '' }
      }
      const choice = parseInt(args[0], 10)
      if (isNaN(choice) || choice < 1 || choice > targets.length) {
        return {
          err: `invalid group number: ${args[0]}. pick 1..${targets.length}`,
          msg: '',
        }
      }
      const target = targets[choice - 1]
      await this.tabManager.moveGroupNextToGroup({
        sourceGroupId,
        targetGroupId: target.groupId,
      })
      return { err: '', msg: `moved group next to: ${target.title}` }
    }

    if (cmd === Cmd.NEW_TAB) {
      const arg = args[0]
      if (/^\d+$/.test(arg)) {
        const groups = await this.tabManager.getTabGroups({})
        const currentGroupId = await this.tabManager.getCurrentGroupId()
        const hasCurrent = currentGroupId !== null
        const maxChoice = groups.length + (hasCurrent ? 1 : 0)
        const choice = parseInt(arg, 10)
        if (choice < 1 || choice > maxChoice) {
          return { err: `invalid group number: ${arg}. pick 1..${maxChoice}`, msg: '' }
        }
        const groupId =
          hasCurrent && choice === groups.length + 1
            ? (currentGroupId as number)
            : groups[choice - 1].id
        try {
          await this.tabManager.createTabInGroup({ groupId })
          const group = await chrome.tabGroups.get(groupId)
          return { err: '', msg: `opened new tab in group ${group.title || ''} (${groupId})` }
        } catch (e) {
          return { err: `${(e as Error).message}`, msg: '' }
        }
      }
      try {
        const { id, title } = await this.tabManager.newTabInGroup({ tabGroupName: arg })
        return { err: '', msg: `opened new tab in group ${title} (${id})` }
      } catch (e) {
        return { err: `${(e as Error).message}`, msg: '' }
      }
    }

    return { err: `No Handler for Cmd ${cmd} found`, msg: '' }
  }
}
