/**
 * 工具函数集合
 */

/**
 * 防抖函数
 * @param func 要防抖的函数
 * @param wait 等待时间（毫秒）
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: number | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout)
    }
    
    timeout = setTimeout(() => {
      func(...args)
    }, wait)
  }
}

/**
 * 节流函数
 * @param func 要节流的函数
 * @param wait 等待时间（毫秒）
 * @returns 节流后的函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let lastTime = 0
  
  return (...args: Parameters<T>) => {
    const now = Date.now()
    
    if (now - lastTime >= wait) {
      lastTime = now
      func(...args)
    }
  }
}

/**
 * 坐标转换：将相对坐标转换为画布坐标
 * @param relativeX 相对X坐标（0-1）
 * @param relativeY 相对Y坐标（0-1）
 * @param canvasWidth 画布宽度
 * @param canvasHeight 画布高度
 * @returns 画布坐标
 */
export function relativeToCanvas(
  relativeX: number,
  relativeY: number,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  return {
    x: relativeX * canvasWidth,
    y: relativeY * canvasHeight
  }
}

/**
 * 坐标转换：将画布坐标转换为相对坐标
 * @param canvasX 画布X坐标
 * @param canvasY 画布Y坐标
 * @param canvasWidth 画布宽度
 * @param canvasHeight 画布高度
 * @returns 相对坐标（0-1）
 */
export function canvasToRelative(
  canvasX: number,
  canvasY: number,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  return {
    x: canvasX / canvasWidth,
    y: canvasY / canvasHeight
  }
}

/**
 * 计算两点之间的距离
 * @param x1 第一个点的X坐标
 * @param y1 第一个点的Y坐标
 * @param x2 第二个点的X坐标
 * @param y2 第二个点的Y坐标
 * @returns 距离
 */
export function calculateDistance(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2))
}

/**
 * 限制数值在指定范围内
 * @param value 要限制的值
 * @param min 最小值
 * @param max 最大值
 * @returns 限制后的值
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * 生成随机ID
 * @param length ID长度
 * @returns 随机ID字符串
 */
export function generateId(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return result
}

/**
 * 格式化文件大小
 * @param bytes 字节数
 * @returns 格式化后的文件大小字符串
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * 格式化时间戳
 * @param timestamp 时间戳
 * @param format 格式字符串
 * @returns 格式化后的时间字符串
 */
export function formatTimestamp(
  timestamp: number,
  format: string = 'YYYY-MM-DD HH:mm:ss'
): string {
  const date = new Date(timestamp)
  
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  
  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

/**
 * 下载文件
 * @param data 文件数据（base64或blob）
 * @param filename 文件名
 * @param mimeType MIME类型
 */
export function downloadFile(
  data: string | Blob,
  filename: string,
  mimeType: string = 'application/octet-stream'
): void {
  let blob: Blob
  
  if (typeof data === 'string') {
    // 处理base64数据
    if (data.startsWith('data:')) {
      // 如果是data URL，直接创建链接下载
      const link = document.createElement('a')
      link.href = data
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      return
    } else {
      // 如果是普通字符串，转换为blob
      blob = new Blob([data], { type: mimeType })
    }
  } else {
    blob = data
  }
  
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * 检查浏览器是否支持某个API
 * @param api API名称
 * @returns 是否支持
 */
export function checkBrowserSupport(api: string): boolean {
  switch (api) {
    case 'getUserMedia':
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
    case 'canvas':
      return !!document.createElement('canvas').getContext
    case 'webgl':
      try {
        const canvas = document.createElement('canvas')
        return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
      } catch {
        return false
      }
    case 'localStorage':
      try {
        const test = '__localStorage_test__'
        localStorage.setItem(test, test)
        localStorage.removeItem(test)
        return true
      } catch {
        return false
      }
    default:
      return false
  }
}

/**
 * 深拷贝对象
 * @param obj 要拷贝的对象
 * @returns 拷贝后的对象
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as T
  }
  
  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as T
  }
  
  if (typeof obj === 'object') {
    const cloned = {} as T
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = deepClone(obj[key])
      }
    }
    return cloned
  }
  
  return obj
}

/**
 * 颜色转换：HEX转RGB
 * @param hex HEX颜色值
 * @returns RGB颜色对象
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null
}

/**
 * 颜色转换：RGB转HEX
 * @param r 红色值（0-255）
 * @param g 绿色值（0-255）
 * @param b 蓝色值（0-255）
 * @returns HEX颜色字符串
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('')
}