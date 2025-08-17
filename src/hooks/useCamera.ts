import { useState, useRef, useCallback } from 'react'

/**
 * 摄像头状态枚举
 */
export enum CameraStatus {
  IDLE = 'idle',
  REQUESTING = 'requesting',
  ACTIVE = 'active',
  ERROR = 'error'
}

/**
 * 摄像头配置接口
 */
export interface CameraConfig {
  width?: number
  height?: number
  frameRate?: number
  deviceId?: string
  facingMode?: 'user' | 'environment'
}

/**
 * 摄像头Hook返回值接口
 */
export interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>
  canvasRef: React.RefObject<HTMLCanvasElement>
  status: CameraStatus
  error: string | null
  stream: MediaStream | null
  startCamera: (config?: CameraConfig) => Promise<void>
  stopCamera: () => void
  switchCamera: () => Promise<void>
  takeSnapshot: () => string | null
  getAvailableDevices: () => Promise<MediaDeviceInfo[]>
}

/**
 * 摄像头Hook
 * 管理摄像头的启动、停止、切换等功能
 */
export function useCamera(): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  
  const [status, setStatus] = useState<CameraStatus>(CameraStatus.IDLE)
  const [error, setError] = useState<string | null>(null)
  const [currentDeviceId, setCurrentDeviceId] = useState<string | null>(null)

  /**
   * 获取可用的摄像头设备列表
   */
  const getAvailableDevices = useCallback(async (): Promise<MediaDeviceInfo[]> => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      return devices.filter(device => device.kind === 'videoinput')
    } catch (err) {
      console.error('Failed to get camera devices:', err)
      return []
    }
  }, [])

  /**
   * 启动摄像头
   */
  const startCamera = useCallback(async (config: CameraConfig = {}) => {
    if (status === CameraStatus.REQUESTING || status === CameraStatus.ACTIVE) {
      return
    }

    setStatus(CameraStatus.REQUESTING)
    setError(null)

    try {
      // 构建媒体约束
      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: config.width || 640 },
          height: { ideal: config.height || 480 },
          frameRate: { ideal: config.frameRate || 30 },
          facingMode: config.facingMode || 'user'
        },
        audio: false
      }

      // 如果指定了设备ID，使用精确匹配
      if (config.deviceId) {
        const videoConstraints = constraints.video as MediaTrackConstraints
        constraints.video = {
          ...videoConstraints,
          deviceId: { exact: config.deviceId }
        }
      }

      // 请求摄像头权限并获取媒体流
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        
        // 处理video.play()的Promise，避免AbortError
        try {
          await videoRef.current.play()
        } catch (playError) {
          // 忽略AbortError，这通常发生在快速切换流时
          if (playError instanceof Error && playError.name !== 'AbortError') {
            console.warn('Video play failed:', playError)
          }
        }
      }

      streamRef.current = stream
      setCurrentDeviceId(config.deviceId || null)
      setStatus(CameraStatus.ACTIVE)
      
      console.log('Camera started successfully')
    } catch (err) {
      console.error('Failed to start camera:', err)
      
      let errorMessage = '摄像头启动失败'
      
      if (err instanceof Error) {
        switch (err.name) {
          case 'NotAllowedError':
            errorMessage = '摄像头权限被拒绝，请在浏览器设置中允许访问摄像头'
            break
          case 'NotFoundError':
            errorMessage = '未找到摄像头设备'
            break
          case 'NotReadableError':
            errorMessage = '摄像头被其他应用占用'
            break
          case 'OverconstrainedError':
            errorMessage = '摄像头不支持指定的配置'
            break
          case 'SecurityError':
            errorMessage = '安全限制，请使用HTTPS访问'
            break
          default:
            errorMessage = `摄像头错误: ${err.message}`
        }
      }
      
      setError(errorMessage)
      setStatus(CameraStatus.ERROR)
    }
  }, [status])

  /**
   * 停止摄像头
   */
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop()
      })
      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }

    setStatus(CameraStatus.IDLE)
    setError(null)
    setCurrentDeviceId(null)
    
    console.log('Camera stopped')
  }, [])

  /**
   * 切换摄像头（前置/后置）
   */
  const switchCamera = useCallback(async () => {
    if (status !== CameraStatus.ACTIVE) {
      return
    }

    try {
      const devices = await getAvailableDevices()
      
      if (devices.length <= 1) {
        console.log('Only one camera available')
        return
      }

      // 找到当前设备的索引
      const currentIndex = devices.findIndex(device => device.deviceId === currentDeviceId)
      
      // 切换到下一个设备
      const nextIndex = (currentIndex + 1) % devices.length
      const nextDevice = devices[nextIndex]

      // 停止当前摄像头
      stopCamera()
      
      // 启动新摄像头
      await startCamera({ deviceId: nextDevice.deviceId })
      
      console.log('Camera switched to:', nextDevice.label || nextDevice.deviceId)
    } catch (err) {
      console.error('Failed to switch camera:', err)
      setError('切换摄像头失败')
    }
  }, [status, currentDeviceId, getAvailableDevices, stopCamera, startCamera])

  /**
   * 拍摄快照
   */
  const takeSnapshot = useCallback((): string | null => {
    if (!videoRef.current || !canvasRef.current || status !== CameraStatus.ACTIVE) {
      return null
    }

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')

    if (!context) {
      return null
    }

    // 设置画布尺寸
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // 绘制当前视频帧到画布
    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    // 返回base64编码的图片数据
    return canvas.toDataURL('image/png')
  }, [status])

  return {
    videoRef,
    canvasRef,
    status,
    error,
    stream: streamRef.current,
    startCamera,
    stopCamera,
    switchCamera,
    takeSnapshot,
    getAvailableDevices
  }
}