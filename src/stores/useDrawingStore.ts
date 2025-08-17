import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

/**
 * 绘图模式枚举
 */
export enum DrawingMode {
  BRUSH = 'brush',
  ERASER = 'eraser'
}

/**
 * 绘图工具配置接口
 */
export interface DrawingTool {
  mode: DrawingMode
  color: string
  size: number
  opacity: number
}

/**
 * 画布配置接口
 */
export interface CanvasConfig {
  width: number
  height: number
  backgroundColor: string
}

/**
 * 绘图状态接口
 */
export interface DrawingState {
  // 绘图工具状态
  currentTool: DrawingTool
  
  // 画布配置
  canvasConfig: CanvasConfig
  
  // 绘图状态
  isDrawing: boolean
  
  // 历史记录
  canUndo: boolean
  canRedo: boolean
  
  // 手势控制
  gestureEnabled: boolean
  
  // 预设颜色
  presetColors: string[]
  
  // 预设画笔大小
  presetSizes: number[]
}

/**
 * 绘图操作接口
 */
export interface DrawingActions {
  // 工具操作
  setDrawingMode: (mode: DrawingMode) => void
  setBrushColor: (color: string) => void
  setBrushSize: (size: number) => void
  setBrushOpacity: (opacity: number) => void
  
  // 画布操作
  setCanvasSize: (width: number, height: number) => void
  setBackgroundColor: (color: string) => void
  
  // 绘图状态
  setIsDrawing: (drawing: boolean) => void
  
  // 历史记录
  setCanUndo: (canUndo: boolean) => void
  setCanRedo: (canRedo: boolean) => void
  
  // 手势控制
  toggleGesture: () => void
  setGestureEnabled: (enabled: boolean) => void
  
  // 预设管理
  addPresetColor: (color: string) => void
  removePresetColor: (color: string) => void
  
  // 重置状态
  resetDrawingState: () => void
  
  // 从本地存储加载设置
  loadSettings: () => void
  
  // 保存设置到本地存储
  saveSettings: () => void
}

/**
 * 绘图Store类型
 */
export type DrawingStore = DrawingState & DrawingActions

/**
 * 默认绘图状态
 */
const defaultState: DrawingState = {
  currentTool: {
    mode: DrawingMode.BRUSH,
    color: '#2563eb',
    size: 5,
    opacity: 1
  },
  canvasConfig: {
    width: 800,
    height: 600,
    backgroundColor: '#ffffff'
  },
  isDrawing: false,
  canUndo: false,
  canRedo: false,
  gestureEnabled: true,
  presetColors: [
    '#2563eb', // 蓝色
    '#dc2626', // 红色
    '#16a34a', // 绿色
    '#ca8a04', // 黄色
    '#9333ea', // 紫色
    '#ea580c', // 橙色
    '#0891b2', // 青色
    '#be185d', // 粉色
    '#000000', // 黑色
    '#6b7280'  // 灰色
  ],
  presetSizes: [1, 3, 5, 8, 12, 16, 20]
}

/**
 * 创建绘图状态管理Store
 */
export const useDrawingStore = create<DrawingStore>()(devtools(
  (set, get) => ({
    ...defaultState,

    // 工具操作
    setDrawingMode: (mode) => {
      set((state) => ({
        currentTool: { ...state.currentTool, mode }
      }), false, 'setDrawingMode')
    },

    setBrushColor: (color) => {
      set((state) => ({
        currentTool: { ...state.currentTool, color }
      }), false, 'setBrushColor')
    },

    setBrushSize: (size) => {
      set((state) => ({
        currentTool: { ...state.currentTool, size }
      }), false, 'setBrushSize')
    },

    setBrushOpacity: (opacity) => {
      set((state) => ({
        currentTool: { ...state.currentTool, opacity }
      }), false, 'setBrushOpacity')
    },

    // 画布操作
    setCanvasSize: (width, height) => {
      set((state) => ({
        canvasConfig: { ...state.canvasConfig, width, height }
      }), false, 'setCanvasSize')
    },

    setBackgroundColor: (backgroundColor) => {
      set((state) => ({
        canvasConfig: { ...state.canvasConfig, backgroundColor }
      }), false, 'setBackgroundColor')
    },

    // 绘图状态
    setIsDrawing: (isDrawing) => {
      set({ isDrawing }, false, 'setIsDrawing')
    },

    // 历史记录
    setCanUndo: (canUndo) => {
      set({ canUndo }, false, 'setCanUndo')
    },

    setCanRedo: (canRedo) => {
      set({ canRedo }, false, 'setCanRedo')
    },

    // 手势控制
    toggleGesture: () => {
      set((state) => ({ gestureEnabled: !state.gestureEnabled }), false, 'toggleGesture')
    },

    setGestureEnabled: (gestureEnabled) => {
      set({ gestureEnabled }, false, 'setGestureEnabled')
    },

    // 预设管理
    addPresetColor: (color) => {
      set((state) => {
        if (!state.presetColors.includes(color)) {
          return {
            presetColors: [...state.presetColors, color]
          }
        }
        return state
      }, false, 'addPresetColor')
    },

    removePresetColor: (color) => {
      set((state) => ({
        presetColors: state.presetColors.filter(c => c !== color)
      }), false, 'removePresetColor')
    },

    // 重置状态
    resetDrawingState: () => {
      set(defaultState, false, 'resetDrawingState')
    },

    // 从本地存储加载设置
    loadSettings: () => {
      try {
        const savedSettings = localStorage.getItem('fingerDrawSettings')
        if (savedSettings) {
          const settings = JSON.parse(savedSettings)
          
          if (settings.drawing) {
            set((state) => ({
              currentTool: {
                ...state.currentTool,
                color: settings.drawing.defaultBrushColor || state.currentTool.color,
                size: settings.drawing.defaultBrushSize || state.currentTool.size
              },
              canvasConfig: {
                ...state.canvasConfig,
                width: settings.drawing.canvasWidth || state.canvasConfig.width,
                height: settings.drawing.canvasHeight || state.canvasConfig.height,
                backgroundColor: settings.drawing.backgroundColor || state.canvasConfig.backgroundColor
              }
            }), false, 'loadSettings')
          }
        }
      } catch (error) {
        console.error('Failed to load settings:', error)
      }
    },

    // 保存设置到本地存储
    saveSettings: () => {
      try {
        const state = get()
        const settings = {
          drawing: {
            canvasWidth: state.canvasConfig.width,
            canvasHeight: state.canvasConfig.height,
            backgroundColor: state.canvasConfig.backgroundColor,
            defaultBrushSize: state.currentTool.size,
            defaultBrushColor: state.currentTool.color
          }
        }
        
        localStorage.setItem('fingerDrawSettings', JSON.stringify(settings))
      } catch (error) {
        console.error('Failed to save settings:', error)
      }
    }
  }),
  {
    name: 'drawing-store'
  }
))