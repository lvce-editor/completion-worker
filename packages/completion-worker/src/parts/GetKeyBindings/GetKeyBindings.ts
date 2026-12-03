import { KeyCode } from '@lvce-editor/virtual-dom-worker'
import * as WhenExpression from '../WhenExpression/WhenExpression.ts'
import * as WidgetId from '../WidgetId/WidgetId.ts'

interface KeyCommand {
  readonly args: readonly [view: string, method: string, uid: number, widgetId: number]
  readonly command: string
}

export interface KeyBinding extends KeyCommand {
  readonly key: number
  readonly when: number
}

const getCommand = (shortId: string): KeyCommand => {
  return {
    args: ['Completions', `Completions.${shortId}`, 0, WidgetId.Completion],
    command: 'Editor.executeWidgetCommand',
  }
}

export const getKeyBindings = (): readonly KeyBinding[] => {
  return [
    {
      key: KeyCode.DownArrow,
      ...getCommand('focusNext'),
      when: WhenExpression.FocusEditorCompletions,
    },
    {
      key: KeyCode.UpArrow,
      ...getCommand('focusPrevious'),
      when: WhenExpression.FocusEditorCompletions,
    },
    {
      key: KeyCode.Enter,
      ...getCommand('selectCurrent'),
      when: WhenExpression.FocusEditorCompletions,
    },
    {
      key: KeyCode.End,
      ...getCommand('focusLast'),
      when: WhenExpression.FocusEditorCompletions,
    },
    {
      key: KeyCode.Home,
      ...getCommand('focusFirst'),
      when: WhenExpression.FocusEditorCompletions,
    },
    {
      key: KeyCode.Escape,
      ...getCommand('close'),
      when: WhenExpression.FocusEditorCompletions,
    },
  ]
}
