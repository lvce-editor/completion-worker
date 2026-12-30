import * as EditorCompletionType from '../EditorCompletionType/EditorCompletionType.ts'
import * as SymbolName from '../SymbolName/SymbolName.ts'

export const getSymbolName = (kind: number): string => {
  switch (kind) {
    case EditorCompletionType.Class:
      return SymbolName.SymbolClass
    case EditorCompletionType.Color:
      return SymbolName.SymbolValue
    case EditorCompletionType.Constant:
      return SymbolName.SymbolConstant
    case EditorCompletionType.Enum:
      return SymbolName.SymbolEnum
    case EditorCompletionType.EnumMember:
      return SymbolName.SymbolEnumMember
    case EditorCompletionType.Field:
      return SymbolName.SymbolField
    case EditorCompletionType.File:
      return SymbolName.SymbolNone
    case EditorCompletionType.Function:
      return SymbolName.SymbolFunction
    case EditorCompletionType.Interface:
      return SymbolName.SymbolInterface
    case EditorCompletionType.Keyword:
      return SymbolName.SymbolKeyword
    case EditorCompletionType.Module:
      return SymbolName.SymbolModule
    case EditorCompletionType.Property:
      return SymbolName.SymbolProperty
    case EditorCompletionType.Struct:
      return SymbolName.SymbolStruct
    case EditorCompletionType.Value:
      return SymbolName.SymbolValue
    case EditorCompletionType.Variable:
      return SymbolName.SymbolVariable
    default:
      return SymbolName.SymbolDefault
  }
}
