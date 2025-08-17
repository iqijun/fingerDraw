import { useState, useCallback } from 'react'

/**
 * 本地存储Hook
 * 提供类型安全的localStorage操作
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void, () => void] {
  // 获取初始值
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  /**
   * 设置值到localStorage
   */
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        // 允许值是函数，用于基于前一个值更新
        const valueToStore = value instanceof Function ? value(storedValue) : value
        setStoredValue(valueToStore)
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error)
      }
    },
    [key, storedValue]
  )

  /**
   * 从localStorage删除值
   */
  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key)
      setStoredValue(initialValue)
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error)
    }
  }, [key, initialValue])

  return [storedValue, setValue, removeValue]
}

/**
 * 应用设置接口
 */
export interface AppSettings {
  theme: 'light' | 'dark'
  language: 'zh' | 'en'
  cameraConfig: {
    width: number
    height: number
    frameRate: number
    facingMode: 'user' | 'environment'
  }
  gestureConfig: {
    minDetectionConfidence: number
    minTrackingConfidence: number
    maxNumHands: number
  }
  drawingConfig: {
    defaultBrushSize: number
    defaultColor: string
    defaultOpacity: number
  }
  autoSave: boolean
  showTutorial: boolean
}

/**
 * 默认应用设置
 */
export const defaultAppSettings: AppSettings = {
  theme: 'light',
  language: 'zh',
  cameraConfig: {
    width: 640,
    height: 480,
    frameRate: 30,
    facingMode: 'user'
  },
  gestureConfig: {
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
    maxNumHands: 2
  },
  drawingConfig: {
    defaultBrushSize: 5,
    defaultColor: '#000000',
    defaultOpacity: 1
  },
  autoSave: true,
  showTutorial: true
}

/**
 * 应用设置Hook
 */
export function useAppSettings() {
  const [settings, setSettings, removeSettings] = useLocalStorage<AppSettings>(
    'fingerDraw_settings',
    defaultAppSettings
  )

  /**
   * 更新特定设置项
   */
  const updateSetting = useCallback(
    <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
      setSettings(prev => ({ ...prev, [key]: value }))
    },
    [setSettings]
  )

  /**
   * 重置所有设置
   */
  const resetSettings = useCallback(() => {
    setSettings(defaultAppSettings)
  }, [setSettings])

  return {
    settings,
    updateSetting,
    resetSettings,
    removeSettings
  }
}

/**
 * 绘图历史记录接口
 */
export interface DrawingHistory {
  id: string
  name: string
  thumbnail: string
  dataUrl: string
  createdAt: number
  updatedAt: number
  size: {
    width: number
    height: number
  }
}

/**
 * 绘图历史Hook
 */
export function useDrawingHistory() {
  const [history, setHistory, removeHistory] = useLocalStorage<DrawingHistory[]>(
    'fingerDraw_history',
    []
  )

  /**
   * 保存绘图
   */
  const saveDrawing = useCallback(
    (drawing: Omit<DrawingHistory, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newDrawing: DrawingHistory = {
        ...drawing,
        id: Date.now().toString(),
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
      
      setHistory(prev => [newDrawing, ...prev])
      return newDrawing.id
    },
    [setHistory]
  )

  /**
   * 更新绘图
   */
  const updateDrawing = useCallback(
    (id: string, updates: Partial<Omit<DrawingHistory, 'id' | 'createdAt'>>) => {
      setHistory(prev => 
        prev.map(item => 
          item.id === id 
            ? { ...item, ...updates, updatedAt: Date.now() }
            : item
        )
      )
    },
    [setHistory]
  )

  /**
   * 删除绘图
   */
  const deleteDrawing = useCallback(
    (id: string) => {
      setHistory(prev => prev.filter(item => item.id !== id))
    },
    [setHistory]
  )

  /**
   * 清空历史记录
   */
  const clearHistory = useCallback(() => {
    setHistory([])
  }, [setHistory])

  /**
   * 获取绘图
   */
  const getDrawing = useCallback(
    (id: string) => {
      return history.find(item => item.id === id)
    },
    [history]
  )

  return {
    history,
    saveDrawing,
    updateDrawing,
    deleteDrawing,
    clearHistory,
    getDrawing,
    removeHistory
  }
}

/**
 * 文件下载工具函数
 */
export const downloadUtils = {
  /**
   * 下载图片
   */
  downloadImage: (dataUrl: string, filename: string = 'drawing.png') => {
    try {
      const link = document.createElement('a')
      link.download = filename
      link.href = dataUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('Failed to download image:', error)
      throw new Error('图片下载失败')
    }
  },

  /**
   * 下载JSON数据
   */
  downloadJSON: (data: any, filename: string = 'data.json') => {
    try {
      const jsonString = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      
      const link = document.createElement('a')
      link.download = filename
      link.href = url
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to download JSON:', error)
      throw new Error('JSON下载失败')
    }
  },

  /**
   * 生成缩略图
   */
  generateThumbnail: (dataUrl: string, maxWidth: number = 200, maxHeight: number = 200): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        
        if (!ctx) {
          reject(new Error('无法创建canvas上下文'))
          return
        }

        // 计算缩略图尺寸
        const ratio = Math.min(maxWidth / img.width, maxHeight / img.height)
        canvas.width = img.width * ratio
        canvas.height = img.height * ratio

        // 绘制缩略图
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      
      img.onerror = () => {
        reject(new Error('图片加载失败'))
      }
      
      img.src = dataUrl
    })
  }
}