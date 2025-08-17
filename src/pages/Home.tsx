import { useEffect, useRef, useState } from 'react'
import { Camera, Settings, HelpCircle, Download, Brush, Eraser } from 'lucide-react'
import { useCamera } from '../hooks/useCamera'
import { useGestureRecognition, GestureType } from '../hooks/useGestureRecognition'
import { useDrawingStore, DrawingMode } from '../stores/useDrawingStore'
import { useAppSettings, downloadUtils } from '../hooks/useLocalStorage'
import { DrawingCanvas } from '../components/DrawingCanvas'

/**
 * 主页面组件
 * 集成摄像头视图、手势识别、绘图画布和工具栏
 */
export function Home() {
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const [isGestureEnabled, setIsGestureEnabled] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [gesturePosition, setGesturePosition] = useState<{x: number, y: number} | null>(null)
  
  // 摄像头Hook
  const {
    videoRef,
    canvasRef: cameraCanvasRef,
    status: cameraStatus,
    error: cameraError,
    startCamera,
    stopCamera,
    switchCamera
  } = useCamera()

  // 手势识别Hook
  const {
    initializeHands,
    startRecognition,
    stopRecognition,
    updateConfig: updateGestureConfig,
    isInitialized: isGestureInitialized
  } = useGestureRecognition()

  // 绘图状态管理
  const {
    currentTool,

    isDrawing,
    setDrawingMode,
    setBrushColor,
    setBrushSize,
    setBrushOpacity,
    setIsDrawing,
    presetColors,
    presetSizes
  } = useDrawingStore()

  // 应用设置
  const { settings } = useAppSettings()

  /**
   * 初始化摄像头和手势识别
   */
  useEffect(() => {
    const initializeCamera = async () => {
      try {
        await startCamera(settings.cameraConfig)
        console.log('Camera initialized successfully')
      } catch (error) {
        console.error('Failed to initialize camera:', error)
      }
    }

    initializeCamera()

    return () => {
      stopCamera()
      stopRecognition()
    }
  }, [])

  /**
   * 初始化和启动手势识别
   */
  useEffect(() => {
    const initAndStartGesture = async () => {
      if (cameraStatus === 'active' && videoRef.current && isGestureEnabled) {
        console.log('Initializing gesture recognition...')
        updateGestureConfig(settings.gestureConfig)
        
        // 先初始化MediaPipe Hands，传入videoRef.current
        await initializeHands(videoRef.current)
        
        // 等待一小段时间确保初始化完成
        setTimeout(() => {
          console.log('Starting gesture recognition...')
          startRecognition()
        }, 500)
      } else {
        console.log('Gesture recognition conditions not met:', {
          cameraStatus,
          hasVideo: !!videoRef.current,
          isGestureEnabled
        })
      }
    }

    initAndStartGesture()
  }, [cameraStatus, isGestureEnabled, settings.gestureConfig, initializeHands, startRecognition, updateGestureConfig])

  /**
   * 监听手势识别结果
   */
  useEffect(() => {
    const handleGestureDetected = (event: CustomEvent) => {
      const { type: gesture, confidence, position } = event.detail
      
      console.log('Gesture detected:', {
        gesture,
        confidence,
        position,
        timestamp: new Date().toISOString()
      })
      
      if (confidence < 0.7) {
        console.log('Gesture ignored due to low confidence:', confidence)
        return
      }

      // 更新手势位置
      if (position) {
        console.log('Updating gesture position:', position)
        setGesturePosition(position)
      }

      switch (gesture) {
        case GestureType.DRAW:
          console.log('DRAW gesture detected, setting drawing mode to BRUSH')
          // 移除!isDrawing条件，让DRAW手势能够持续触发绘图状态
          setIsDrawing(true)
          setDrawingMode(DrawingMode.BRUSH)
          console.log('Drawing state updated:', { isDrawing: true, mode: 'BRUSH' })
          break
        case GestureType.ERASE:
          console.log('ERASE gesture detected, setting drawing mode to ERASER')
          // 移除!isDrawing条件，让ERASE手势能够持续触发擦除状态
          setIsDrawing(true)
          setDrawingMode(DrawingMode.ERASER)
          console.log('Erasing state updated:', { isDrawing: true, mode: 'ERASER' })
          break
        case GestureType.PAUSE:
          console.log('PAUSE gesture detected, stopping drawing')
          setIsDrawing(false)
          setGesturePosition(null)
          console.log('Drawing paused')
          break
        case GestureType.CONFIRM:
          console.log('CONFIRM gesture detected')
          // 可以用于确认操作，如保存等
          break
        default:
          console.log('Unknown or NONE gesture, stopping drawing')
          setIsDrawing(false)
          setGesturePosition(null)
          console.log('Drawing stopped due to unknown gesture')
      }
    }

    console.log('Adding gestureDetected event listener')
    window.addEventListener('gestureDetected', handleGestureDetected as EventListener)
    
    return () => {
      console.log('Removing gestureDetected event listener')
      window.removeEventListener('gestureDetected', handleGestureDetected as EventListener)
    }
  }, [isDrawing, setIsDrawing, setDrawingMode])

  /**
   * 处理工具切换
   */
  const handleToolChange = (tool: 'brush' | 'eraser') => {
    setDrawingMode(tool === DrawingMode.BRUSH ? DrawingMode.BRUSH : DrawingMode.ERASER)
  }

  /**
   * 处理颜色选择
   */
  const handleColorChange = (color: string) => {
    setBrushColor(color)
  }

  /**
   * 处理画笔大小调整
   */
  const handleSizeChange = (size: number) => {
    setBrushSize(size)
  }

  /**
   * 处理透明度调整
   */
  const handleOpacityChange = (opacity: number) => {
    setBrushOpacity(opacity)
  }

  /**
   * 切换手势识别
   */
  const toggleGestureRecognition = () => {
    if (isGestureEnabled) {
      stopRecognition()
    } else if (videoRef.current) {
      startRecognition()
    }
    setIsGestureEnabled(!isGestureEnabled)
  }

  /**
   * 下载画布内容
   */
  const handleDownload = () => {
    const canvas = canvasContainerRef.current?.querySelector('canvas')
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/png')
      const filename = `drawing_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png`
      downloadUtils.downloadImage(dataUrl, filename)
    }
  }

  return (
    <div className="relative min-h-screen bg-gray-50 flex flex-col">
      {/* 全屏绘图画布 - 背景层 */}
      <div ref={canvasContainerRef} className="fixed inset-0 z-0">
        <DrawingCanvas 
          gesturePosition={gesturePosition}
          isDrawing={isDrawing}
          drawingMode={currentTool.mode}
          brushColor={currentTool.color}
          brushSize={currentTool.size}
          brushOpacity={currentTool.opacity}
          videoRef={videoRef}
        />
      </div>
      
      {/* 顶部工具栏 - 前景层 */}
      <header className="relative z-10 bg-white shadow-sm border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold text-gray-900">手势绘图</h1>
            
            {/* 摄像头状态指示器 */}
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                cameraStatus === 'active' ? 'bg-green-500' : 
                cameraStatus === 'error' ? 'bg-red-500' : 'bg-gray-400'
              }`} />
              <span className="text-sm text-gray-600">
                {cameraStatus === 'active' ? '摄像头已连接' : 
                 cameraStatus === 'error' ? '摄像头错误' : '摄像头未连接'}
              </span>
            </div>

            {/* 手势识别状态 */}
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                isGestureInitialized && isGestureEnabled ? 'bg-blue-500' : 'bg-gray-400'
              }`} />
              <span className="text-sm text-gray-600">
                {isGestureInitialized && isGestureEnabled ? '手势识别开启' : '手势识别关闭'}
              </span>
            </div>
          </div>

          {/* 右侧按钮组 */}
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleGestureRecognition}
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                isGestureEnabled 
                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isGestureEnabled ? '关闭手势' : '开启手势'}
            </button>
            
            <button
              onClick={switchCamera}
              disabled={cameraStatus !== 'active'}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              title="切换摄像头"
            >
              <Camera className="w-5 h-5" />
            </button>
            
            <button
              onClick={handleDownload}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md"
              title="下载图片"
            >
              <Download className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md"
              title="设置"
            >
              <Settings className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => window.open('/help', '_blank')}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md"
              title="帮助"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* 错误提示 */}
      {cameraError && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mx-4 mt-4">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-red-700">{cameraError}</p>
            </div>
          </div>
        </div>
      )}

      {/* 主要内容区域 - 前景层 */}
      <div className="relative z-10 flex-1 flex">
        {/* 左侧摄像头视图 */}
        <div className="w-80 bg-white bg-opacity-95 backdrop-blur-sm border-r border-gray-200 p-4">
          <div className="space-y-4">
            <h2 className="text-lg font-medium text-gray-900">摄像头视图</h2>
            
            {/* 视频预览 */}
            <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
                muted
              />
              
              {/* 手势识别画布覆盖层 */}
              <canvas
                ref={cameraCanvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ transform: 'scaleX(-1)' }} // 镜像显示
              />
              
              {cameraStatus !== 'active' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-white text-center">
                    <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm opacity-75">
                      {cameraStatus === 'requesting' ? '正在启动摄像头...' : '摄像头未启动'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 绘图工具栏 */}
            <div className="space-y-4">
              <h3 className="text-md font-medium text-gray-900">绘图工具</h3>
              
              {/* 工具选择 */}
              <div className="flex space-x-2">
                <button
                  onClick={() => handleToolChange('brush')}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium ${
                    currentTool.mode === DrawingMode.BRUSH
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Brush className="w-4 h-4" />
                  <span>画笔</span>
                </button>
                
                <button
                  onClick={() => handleToolChange('eraser')}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium ${
                    currentTool.mode === DrawingMode.ERASER
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Eraser className="w-4 h-4" />
                  <span>橡皮</span>
                </button>
              </div>

              {/* 颜色选择 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  颜色
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {presetColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => handleColorChange(color)}
                      className={`w-8 h-8 rounded-full border-2 ${
                        currentTool.color === color ? 'border-gray-400' : 'border-gray-200'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={currentTool.color}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="w-full h-8 rounded border border-gray-300"
                />
              </div>

              {/* 画笔大小 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  大小: {currentTool.size}px
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {presetSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => handleSizeChange(size)}
                      className={`px-2 py-1 text-xs rounded ${
                        currentTool.size === size
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={currentTool.size}
                  onChange={(e) => handleSizeChange(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* 透明度 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  透明度: {Math.round(currentTool.opacity * 100)}%
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={currentTool.opacity}
                  onChange={(e) => handleOpacityChange(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 右侧绘图区域提示 */}
        <div className="flex-1 p-4">
          <div className="h-full bg-white bg-opacity-80 backdrop-blur-sm rounded-lg shadow-sm border border-gray-200 flex items-center justify-center">
            <div className="text-center text-gray-600">
              <p className="text-lg font-medium mb-2">手势绘图画布</p>
              <p className="text-sm">画布已全屏显示在背景，请使用手势进行绘图</p>
              <p className="text-xs mt-2 text-gray-500">左侧摄像头显示手势识别状态</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}